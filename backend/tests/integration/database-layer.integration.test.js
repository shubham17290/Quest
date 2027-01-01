const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");

const { backendDir, connectIsolatedTestDb, cleanupAndDisconnect, mockRes, mongoose } = require("../helpers/db");

process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret";
process.env.NODE_ENV = "test";

const models = require(path.join(backendDir, "models", "models"));
const { User, Group, StudyMaterial, Quiz, StudySession, Goal, Event } = models;
const controllers = require(path.join(backendDir, "controllers", "controllers"));

let userA, userB, tokenA;

test.before(async () => {
  await connectIsolatedTestDb("quest_db_layer_test");
  await mongoose.connection.dropDatabase();
  // Build declared indexes before exercising queries.
  await Promise.all(Object.values(models).map((m) => m.init()));
});

test.after(async () => {
  await cleanupAndDisconnect();
});

async function registerUser(name, email) {
  const res = mockRes();
  await controllers.register({ headers: {}, body: { name, email, password: "Password123!" } }, res);
  assert.equal(res.statusCode, 201, JSON.stringify(res.body));
  const profile = mockRes();
  const jwt = require(path.join(backendDir, "node_modules", "jsonwebtoken"));
  const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET);
  await controllers.getProfile({ params: {}, user: { id: decoded.id } }, profile);
  assert.equal(profile.statusCode, 200);
  return { user: profile.body.user, token: res.body.token };
}

test("setup: two users registered, passwords never exposed", async () => {
  const a = await registerUser("Alice", "alice@dblayer.test");
  const b = await registerUser("Bob", "bob@dblayer.test");
  userA = a.user;
  userB = b.user;
  tokenA = a.token;
  assert.equal(userA.password, undefined);
  assert.ok(userA.createdAt && userA.updatedAt);
  const stored = await User.findById(userA._id).select("+password");
  assert.match(stored.password, /^\$2[aby]\$/); // bcrypt hash at rest
});

test("study materials: CRUD + ownership + forged userId ignored", async () => {
  const created = mockRes();
  await controllers.createStudyMaterial(
    { user: { id: String(userA._id) }, body: { title: "Notes", category: "Math", tags: ["algebra"] } },
    created
  );
  assert.equal(created.statusCode, 201);
  const id = String(created.body.material._id);

  const got = mockRes();
  await controllers.getStudyMaterialById({ user: { id: String(userA._id) }, params: { id } }, got);
  assert.equal(got.statusCode, 200);
  assert.equal(got.body.material.title, "Notes");

  const other = mockRes();
  await controllers.getStudyMaterialById({ user: { id: String(userB._id) }, params: { id } }, other);
  assert.equal(other.statusCode, 404);

  const upd = mockRes();
  await controllers.updateStudyMaterial(
    { user: { id: String(userA._id) }, params: { id }, body: { title: "Notes v2", userId: String(userB._id) } },
    upd
  );
  assert.equal(upd.statusCode, 200);
  assert.equal(String(upd.body.material.userId), String(userA._id));

  const del = mockRes();
  await controllers.deleteStudyMaterial({ user: { id: String(userB._id) }, params: { id } }, del);
  assert.equal(del.statusCode, 404);
  assert.ok(await StudyMaterial.findById(id));
});

test("quizzes: answers hidden until server-scored attempt; update/delete", async () => {
  const created = mockRes();
  await controllers.createQuiz(
    {
      user: { id: String(userA._id) },
      body: {
        title: "Geo",
        questions: [
          { question: "Capital of France?", options: ["Berlin", "Paris"], correctAnswer: 1 },
          { question: "Capital of Japan?", options: ["Seoul", "Tokyo"], correctAnswer: 1 },
        ],
      },
    },
    created
  );
  assert.equal(created.statusCode, 201);
  assert.equal(created.body.quiz.questions[0].correctAnswer, undefined);
  const id = String(created.body.quiz._id);

  const list = mockRes();
  await controllers.getQuizzes({ user: { id: String(userA._id) }, query: {} }, list);
  assert.equal(list.statusCode, 200);
  assert.ok(list.body.quizzes.every((q) => q.questions.every((qq) => qq.correctAnswer === undefined)));

  const attempt = mockRes();
  await controllers.submitQuizAttempt(
    { user: { id: String(userA._id) }, params: { id }, body: { answers: [1, 0], score: 99 } },
    attempt
  );
  assert.equal(attempt.statusCode, 200);
  assert.equal(attempt.body.score, 1); // forged score ignored
  assert.deepEqual(attempt.body.result.correctAnswers, [1, 1]);

  const stored = await Quiz.findById(id);
  assert.equal(stored.attempts.length, 1);
  assert.ok(stored.attempts[0].attemptedAt);

  const upd = mockRes();
  await controllers.updateQuiz({ user: { id: String(userA._id) }, params: { id }, body: { title: "Geo v2" } }, upd);
  assert.equal(upd.statusCode, 200);
  assert.equal(upd.body.quiz.title, "Geo v2");

  const del = mockRes();
  await controllers.deleteQuiz({ user: { id: String(userB._id) }, params: { id } }, del);
  assert.equal(del.statusCode, 404);
});

test("study sessions: totalDuration, date filtering, update/delete", async () => {
  for (const [subject, duration] of [["Math", 30], ["CS", 45]]) {
    const res = mockRes();
    await controllers.logStudySession(
      { user: { id: String(userA._id) }, body: { subject, duration, productivity: 4 } },
      res
    );
    assert.equal(res.statusCode, 201);
    if (subject === "Math") var mathSessionId = String(res.body.session._id);
  }

  const list = mockRes();
  await controllers.getStudySessions(
    { user: { id: String(userA._id) }, query: { startDate: new Date(Date.now() - 86400000).toISOString() } },
    list
  );
  assert.equal(list.statusCode, 200);
  assert.equal(list.body.totalDuration, 75);

  const upd = mockRes();
  await controllers.updateStudySession(
    { user: { id: String(userA._id) }, params: { id: mathSessionId }, body: { duration: 60 } },
    upd
  );
  assert.equal(upd.statusCode, 200);
  assert.equal(upd.body.session.duration, 60);

  const del = mockRes();
  await controllers.deleteStudySession(
    { user: { id: String(userA._id) }, params: { id: mathSessionId } },
    del
  );
  assert.equal(del.statusCode, 200);
  assert.equal(await StudySession.findById(mathSessionId), null);
});

test("goals: progress validation, pagination meta, completion update", async () => {
  const bad = mockRes();
  await controllers.createGoal(
    { user: { id: String(userA._id) }, body: { title: "Bad", targetDate: new Date(), progress: 150 } },
    bad
  );
  assert.equal(bad.statusCode, 400);

  let goalId;
  for (const title of ["G1", "G2"]) {
    const res = mockRes();
    await controllers.createGoal(
      { user: { id: String(userA._id) }, body: { title, targetDate: new Date(Date.now() + 86400000), progress: 10 } },
      res
    );
    assert.equal(res.statusCode, 201);
    goalId = String(res.body.goal._id);
  }

  const page = mockRes();
  await controllers.getGoals({ user: { id: String(userA._id) }, query: { page: "1", limit: "1" } }, page);
  assert.equal(page.statusCode, 200);
  assert.equal(page.body.goals.length, 1);
  assert.equal(page.body.pagination.total, 2);

  const upd = mockRes();
  await controllers.updateGoal(
    { user: { id: String(userA._id) }, params: { id: goalId }, body: { progress: 100, completed: true } },
    upd
  );
  assert.equal(upd.statusCode, 200);
  assert.equal(upd.body.goal.completed, true);
});

test("events: merged date-range validation on update", async () => {
  const created = mockRes();
  await controllers.createEvent(
    {
      user: { id: String(userA._id) },
      body: { title: "Exam", startDate: "2027-02-10T09:00:00Z", endDate: "2027-02-10T11:00:00Z" },
    },
    created
  );
  assert.equal(created.statusCode, 201);
  const id = String(created.body.event._id);

  const badUpd = mockRes();
  await controllers.updateEvent(
    { user: { id: String(userA._id) }, params: { id }, body: { endDate: "2027-02-01T00:00:00Z" } },
    badUpd
  );
  assert.equal(badUpd.statusCode, 400);

  const got = mockRes();
  await controllers.getEventById({ user: { id: String(userA._id) }, params: { id } }, got);
  assert.equal(got.statusCode, 200);
  assert.equal(got.body.event.title, "Exam");
});

test("groups: membership lifecycle keeps User.groups consistent", async () => {
  const created = mockRes();
  await controllers.createGroup(
    { user: { id: String(userA._id) }, body: { course: "CS101", members: [String(userB._id)] } },
    created
  );
  assert.equal(created.statusCode, 201, JSON.stringify(created.body));
  const groupId = String(created.body.group._id);

  const bob = await User.findById(userB._id);
  assert.ok(bob.groups.map(String).includes(groupId));

  const dup = mockRes();
  await controllers.addGroupMember(
    { user: { id: String(userA._id) }, params: { groupId }, body: { userId: String(userB._id) } },
    dup
  );
  assert.equal(dup.statusCode, 409);

  const removed = mockRes();
  await controllers.removeGroupMember(
    { user: { id: String(userA._id) }, params: { groupId, userId: String(userB._id) } },
    removed
  );
  assert.equal(removed.statusCode, 200);
  const bobAfter = await User.findById(userB._id);
  assert.ok(!bobAfter.groups.map(String).includes(groupId));

  const outsider = mockRes();
  await controllers.getGroupById(
    { user: { id: String(userB._id) }, params: { groupId } },
    outsider
  );
  assert.equal(outsider.statusCode, 403);

  const del = mockRes();
  await controllers.deleteGroup({ user: { id: String(userA._id) }, params: { groupId } }, del);
  assert.equal(del.statusCode, 200);
  assert.equal(await Group.findById(groupId), null);
});
