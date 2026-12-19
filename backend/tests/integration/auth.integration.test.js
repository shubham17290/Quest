const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const path = require("node:path");

const { backendDir, connectIsolatedTestDb, cleanupAndDisconnect, mockRes, mongoose } = require("../helpers/db");

process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret";
process.env.NODE_ENV = "test";

const { User, StudyMaterial, Quiz, Goal, Event, Group } = require(path.join(backendDir, "models", "models"));
const emailService = require(path.join(backendDir, "services", "emailService"));
const { createRateLimiter } = require(path.join(backendDir, "services", "rateLimit"));

const sentEmails = [];
emailService.sendPasswordResetEmail = async (args) => { sentEmails.push(args); return { delivered: true, mocked: true }; };
emailService.isEmailConfigured = () => true;

delete require.cache[require.resolve(path.join(backendDir, "controllers", "controllers"))];
const controllers = require(path.join(backendDir, "controllers", "controllers"));
const middleware = require(path.join(backendDir, "middleware", "middleware"));

test.before(async () => {
  await connectIsolatedTestDb("studysync_phase06_test");
  await mongoose.connection.dropDatabase();
});

test.after(async () => {
  await cleanupAndDisconnect();
});

test("registration: success, duplicate, invalid input", async () => {
  const good = mockRes();
  await controllers.register({ body: { name: "Alice", email: "alice@example.com", password: "Password123!" } }, good);
  assert.equal(good.statusCode, 201);
  assert.ok(good.body.token);
  assert.equal(good.body.password, undefined);

  const dup = mockRes();
  await controllers.register({ body: { name: "Alice2", email: "alice@example.com", password: "Password123!" } }, dup);
  assert.equal(dup.statusCode, 409);

  const bad = mockRes();
  await controllers.register({ body: { name: "", email: "x@example.com" } }, bad);
  assert.equal(bad.statusCode, 400);
});

test("login: success, wrong password, unknown email, missing credentials", async () => {
  const ok = mockRes();
  await controllers.login({ body: { email: "alice@example.com", password: "Password123!" }, ip: "10.10.0.1", headers: {} }, ok);
  assert.equal(ok.statusCode, 200);
  assert.ok(ok.body.token);
  assert.equal(ok.body.password, undefined);

  const wrong = mockRes();
  await controllers.login({ body: { email: "alice@example.com", password: "WrongPass123!" }, ip: "10.10.0.2", headers: {} }, wrong);
  assert.equal(wrong.statusCode, 401);

  const unknown = mockRes();
  await controllers.login({ body: { email: "nobody@example.com", password: "Password123!" }, ip: "10.10.0.3", headers: {} }, unknown);
  assert.equal(unknown.statusCode, 401);

  const missing = mockRes();
  await controllers.login({ body: { email: "alice@example.com" }, ip: "10.10.0.4", headers: {} }, missing);
  assert.equal(missing.statusCode, 401);
});

test("protected endpoint access requires valid auth; deleted-user JWT is rejected", async () => {
  const noToken = mockRes();
  let next = false;
  await middleware({ headers: {} }, noToken, () => { next = true; });
  assert.equal(next, false);
  assert.equal(noToken.statusCode, 401);

  const user = await new User({ name: "Temp", email: "temp@example.com", password: "hashed" }).save();
  const jwt = require(path.join(backendDir, "node_modules", "jsonwebtoken"));
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
  await User.deleteOne({ _id: user._id });
  const req = { headers: { authorization: "Bearer " + token } };
  const res = mockRes(); next = false;
  await middleware(req, res, () => { next = true; });
  assert.equal(next, false);
  assert.equal(res.statusCode, 401);
});

test("password reset: existing/nonexistent generic response, invalid/expired/reused token, success, old rejected/new accepted, email-only rejected", async () => {
  const bcrypt = require(path.join(backendDir, "node_modules", "bcryptjs"));
  const oldPassword = "OldPass123!";
  await new User({ name: "Reset", email: "reset@example.com", password: await bcrypt.hash(oldPassword, 10) }).save();

  sentEmails.length = 0;
  const existing = mockRes();
  await controllers.verifyEmail({ body: { email: "reset@example.com" }, ip: "10.20.0.1", headers: {} }, existing);
  assert.equal(existing.statusCode, 200);
  assert.equal(existing.body.success, true);
  assert.equal(existing.body.exists, undefined);
  assert.equal(sentEmails.length, 1);
  const rawToken = new URL(sentEmails[0].resetUrl).searchParams.get("token");
  assert.ok(rawToken);
  const dbAfterRequest = await User.findOne({ email: "reset@example.com" }).select("+passwordResetTokenHash +passwordResetExpires");
  assert.ok(dbAfterRequest.passwordResetTokenHash);
  assert.notEqual(dbAfterRequest.passwordResetTokenHash, rawToken);

  const missing = mockRes();
  sentEmails.length = 0;
  await controllers.verifyEmail({ body: { email: "missing@example.com" }, ip: "10.20.0.2", headers: {} }, missing);
  assert.equal(missing.statusCode, 200);
  assert.equal(missing.body.message, existing.body.message);
  assert.equal(sentEmails.length, 0);

  const invalid = mockRes();
  await controllers.resetPassword({ body: { token: "invalid", newPassword: "NewPass123!" } }, invalid);
  assert.equal(invalid.statusCode, 400);

  const expiredToken = crypto.randomBytes(32).toString("hex");
  const expiredHash = crypto.createHash("sha256").update(expiredToken).digest("hex");
  await User.findOneAndUpdate({ email: "reset@example.com" }, { passwordResetTokenHash: expiredHash, passwordResetExpires: new Date(Date.now() - 1000) });
  const expired = mockRes();
  await controllers.resetPassword({ body: { token: expiredToken, newPassword: "NewPass123!" } }, expired);
  assert.equal(expired.statusCode, 400);

  const freshToken = crypto.randomBytes(32).toString("hex");
  const freshHash = crypto.createHash("sha256").update(freshToken).digest("hex");
  await User.findOneAndUpdate({ email: "reset@example.com" }, { passwordResetTokenHash: freshHash, passwordResetExpires: new Date(Date.now() + 15 * 60 * 1000) });
  const success = mockRes();
  await controllers.resetPassword({ body: { token: freshToken, newPassword: "BrandNewPass123!" } }, success);
  assert.equal(success.statusCode, 200);

  const reused = mockRes();
  await controllers.resetPassword({ body: { token: freshToken, newPassword: "AnotherPass123!" } }, reused);
  assert.equal(reused.statusCode, 400);

  const oldLogin = mockRes();
  await controllers.login({ body: { email: "reset@example.com", password: oldPassword }, ip: "10.20.0.3", headers: {} }, oldLogin);
  assert.equal(oldLogin.statusCode, 401);

  const newLogin = mockRes();
  await controllers.login({ body: { email: "reset@example.com", password: "BrandNewPass123!" }, ip: "10.20.0.4", headers: {} }, newLogin);
  assert.equal(newLogin.statusCode, 200);
  assert.ok(newLogin.body.token);

  const emailOnly = mockRes();
  await controllers.resetPassword({ body: { email: "reset@example.com", newPassword: "HackedPass123!" } }, emailOnly);
  assert.equal(emailOnly.statusCode, 400);
});

test("rate limiting: login throttling, reset throttling, 429 + Retry-After, success after window", async () => {
  const bcrypt = require(path.join(backendDir, "node_modules", "bcryptjs"));
  await new User({ name: "Rate", email: "rate@example.com", password: await bcrypt.hash("RatePass123!", 10) }).save();

  let last = null;
  for (let i = 0; i < 12; i++) {
    last = mockRes();
    await controllers.login({ body: { email: "rate@example.com", password: "WrongPass123!" }, ip: "10.30.0.1", headers: {} }, last);
  }
  assert.equal(last.statusCode, 429);
  assert.ok(Number(last.headers["retry-after"]) >= 1);

  let resetLast = null;
  for (let i = 0; i < 7; i++) {
    resetLast = mockRes();
    await controllers.verifyEmail({ body: { email: "rate-reset@example.com" }, ip: "10.30.0.2", headers: {} }, resetLast);
  }
  assert.equal(resetLast.statusCode, 429);
  assert.ok(Number(resetLast.headers["retry-after"]) >= 1);

  const limiter = createRateLimiter({ windowMs: 1000, max: 1, blockMs: 1000 });
  const now = 1000;
  assert.equal(limiter.consume("x", now).allowed, true);
  assert.equal(limiter.consume("x", now).allowed, false);
  assert.equal(limiter.check("x", now + 1001).allowed, true);
});

test("authorization/ownership: users cannot access or mutate others' resources; invalid ObjectIds handled safely", async () => {
  const bcrypt = require(path.join(backendDir, "node_modules", "bcryptjs"));
  const a = await new User({ name: "A", email: "owna@example.com", password: await bcrypt.hash("PassA123!", 10) }).save();
  const b = await new User({ name: "B", email: "ownb@example.com", password: await bcrypt.hash("PassB123!", 10) }).save();

  const matA = await new StudyMaterial({ userId: a._id, title: "A mat" }).save();
  const quizA = await new Quiz({ userId: a._id, title: "A quiz", questions: [] }).save();
  const goalA = await new Goal({ userId: a._id, title: "A goal", targetDate: new Date(Date.now() + 86400000) }).save();
  const eventA = await new Event({ userId: a._id, title: "A event", startDate: new Date(), endDate: new Date(Date.now() + 3600000) }).save();
  const groupA = await new Group({ members: [a._id], course: "CS101" }).save();

  const profile = mockRes();
  await controllers.getProfile({ params: { userId: String(a._id) }, user: { id: String(b._id) } }, profile);
  assert.equal(profile.statusCode, 403);

  const list = mockRes();
  await controllers.getStudyMaterials({ user: { id: String(b._id) }, query: {} }, list);
  assert.equal(list.statusCode, 200);
  assert.ok(list.body.materials.every((m) => String(m.userId) === String(b._id)));

  const upd = mockRes();
  await controllers.updateStudyMaterial({ params: { id: String(matA._id) }, user: { id: String(b._id) }, body: { title: "hack" } }, upd);
  assert.equal(upd.statusCode, 404);

  const del = mockRes();
  await controllers.deleteGoal({ params: { id: String(goalA._id) }, user: { id: String(b._id) } }, del);
  assert.equal(del.statusCode, 404);
  assert.ok(await Goal.findById(goalA._id));

  const quizAttempt = mockRes();
  await controllers.submitQuizAttempt({ params: { id: String(quizA._id) }, user: { id: String(b._id) }, body: { score: 1, totalQuestions: 1 } }, quizAttempt);
  assert.equal(quizAttempt.statusCode, 404);

  const nonMember = mockRes();
  await controllers.createSession({ params: { groupId: String(groupA._id) }, body: { date: new Date(), mood: "focus" }, user: { id: String(b._id) } }, nonMember);
  assert.equal(nonMember.statusCode, 403);

  const bad = mockRes();
  await controllers.updateEvent({ params: { id: "u1" }, user: { id: String(a._id) }, body: { title: "x" } }, bad);
  assert.equal(bad.statusCode, 400);
});

test("profile security: allowlist enforced, mass assignment rejected, sensitive fields never exposed", async () => {
  const bcrypt = require(path.join(backendDir, "node_modules", "bcryptjs"));
  const user = await new User({ name: "Prof", email: "prof@example.com", password: await bcrypt.hash("ProfPass123!", 10) }).save();

  const upd = mockRes();
  await controllers.updateProfile({
    user: { id: String(user._id) },
    body: { name: "Safe", email: "evil@example.com", password: "plaintext", role: "admin", passwordResetTokenHash: "x", groups: [String(user._id)] }
  }, upd);
  assert.equal(upd.statusCode, 200);
  assert.equal(upd.body.user.password, undefined);
  assert.equal(upd.body.user.passwordResetTokenHash, undefined);

  const db = await User.findById(user._id).select("+password +passwordResetTokenHash");
  assert.equal(db.name, "Safe");
  assert.equal(db.email, "prof@example.com");
  assert.ok(await bcrypt.compare("ProfPass123!", db.password));
  assert.equal(db.passwordResetTokenHash, null);
  assert.equal(db.role, undefined);

  const profile = mockRes();
  await controllers.getProfile({ params: {}, user: { id: String(user._id) } }, profile);
  assert.equal(profile.statusCode, 200);
  assert.equal(profile.body.user.password, undefined);
  assert.equal(profile.body.user.passwordResetTokenHash, undefined);
});
