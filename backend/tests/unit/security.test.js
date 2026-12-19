const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");
const jwt = require(path.join(__dirname, "..", "..", "node_modules", "jsonwebtoken"));

const backendDir = path.resolve(__dirname, "..", "..");
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret";
process.env.NODE_ENV = "test";

const { User } = require(path.join(backendDir, "models", "models"));
const middleware = require(path.join(backendDir, "middleware", "middleware"));
const { isValidObjectId, pickAllowedFields } = require(path.join(backendDir, "services", "security"));
const { createRateLimiter } = require(path.join(backendDir, "services", "rateLimit"));

function mockRes() {
  const res = { headers: {} };
  res.statusCode = 200; res.body = null;
  res.status = function (c) { this.statusCode = c; return this; };
  res.json = function (p) { this.body = p; return this; };
  res.set = function (k, v) { this.headers[String(k).toLowerCase()] = String(v); return this; };
  return res;
}
function mockQuery(result) {
  return { select() { return this; }, then(r, j) { return Promise.resolve(result).then(r, j); }, catch(j) { return Promise.resolve(result).catch(j); } };
}

test("middleware rejects missing token with 401", async () => {
  const res = mockRes(); let next = false;
  await middleware({ headers: {} }, res, () => { next = true; });
  assert.equal(next, false); assert.equal(res.statusCode, 401);
});
test("middleware rejects malformed token with 401", async () => {
  const res = mockRes(); let next = false;
  await middleware({ headers: { authorization: "Bearer bad" } }, res, () => { next = true; });
  assert.equal(next, false); assert.equal(res.statusCode, 401);
});
test("middleware rejects expired token with 401", async () => {
  const token = jwt.sign({ id: "507f1f77bcf86cd799439011" }, process.env.JWT_SECRET, { expiresIn: -1 });
  const res = mockRes(); let next = false;
  await middleware({ headers: { authorization: "Bearer " + token } }, res, () => { next = true; });
  assert.equal(next, false); assert.equal(res.statusCode, 401);
});
test("middleware rejects valid JWT for deleted user with 401", async () => {
  const token = jwt.sign({ id: "507f1f77bcf86cd799439011" }, process.env.JWT_SECRET, { expiresIn: "1h" });
  const orig = User.findById; User.findById = () => mockQuery(null);
  try {
    const res = mockRes(); let next = false;
    await middleware({ headers: { authorization: "Bearer " + token } }, res, () => { next = true; });
    assert.equal(next, false); assert.equal(res.statusCode, 401);
  } finally { User.findById = orig; }
});
test("middleware rejects token missing id claim with 401", async () => {
  const token = jwt.sign({ foo: "bar" }, process.env.JWT_SECRET, { expiresIn: "1h" });
  const res = mockRes(); let next = false;
  await middleware({ headers: { authorization: "Bearer " + token } }, res, () => { next = true; });
  assert.equal(next, false); assert.equal(res.statusCode, 401);
});
test("middleware attaches user without password for valid token", async () => {
  const token = jwt.sign({ id: "507f1f77bcf86cd799439011" }, process.env.JWT_SECRET, { expiresIn: "1h" });
  const orig = User.findById; let selected = null;
  User.findById = () => ({ select(v) { selected = v; return mockQuery({ _id: "507f1f77bcf86cd799439011", name: "A", email: "a@b.com" }); } });
  try {
    const req = { headers: { authorization: "Bearer " + token } }; const res = mockRes(); let next = false;
    await middleware(req, res, () => { next = true; });
    assert.equal(next, true); assert.equal(req.user.password, undefined); assert.equal(selected, "-password");
  } finally { User.findById = orig; }
});
test("security helpers validate ObjectIds and allowlist fields", () => {
  assert.equal(isValidObjectId("507f1f77bcf86cd799439011"), true);
  assert.equal(isValidObjectId("u1"), false);
  assert.deepEqual(pickAllowedFields({ name: "N", email: "e", role: "admin" }, ["name"]), { name: "N" });
});
test("rate limiter blocks after max, exposes retryAfter, and cleanup removes expired entries", () => {
  const limiter = createRateLimiter({ windowMs: 1000, max: 2, blockMs: 1000, cleanupIntervalMs: 60 * 60 * 1000, maxKeys: 1000 });
  const now = 100000;
  assert.equal(limiter.consume("k", now).allowed, true);
  assert.equal(limiter.consume("k", now).allowed, true);
  const blocked = limiter.consume("k", now);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 1);
  assert.equal(limiter.check("k", now + 1001).allowed, true);
  limiter.consume("a", 1000); limiter.consume("b", 1000);
  limiter.cleanup(3000);
  assert.equal(limiter._entries.has("a"), false);
  assert.equal(limiter._entries.has("b"), false);
});
