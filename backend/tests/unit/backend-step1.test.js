const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");

const backendDir = path.resolve(__dirname, "..", "..");
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret";
process.env.NODE_ENV = "test";

const { User, Group, Quiz } = require(path.join(backendDir, "models", "models"));
const controllers = require(path.join(backendDir, "controllers", "controllers"));

function mockRes() {
  const res = { headers: {}, statusCode: 200, body: null };
  res.status = function (c) { this.statusCode = c; return this; };
  res.json = function (p) { this.body = p; return this; };
  res.set = function (k, v) { this.headers[k] = v; return this; };
  return res;
}

test("getGroups returns only the caller's groups as an array", async () => {
  const orig = Group.find;
  let filter = null;
  Group.find = (f) => { filter = f; return Promise.resolve([{ _id: "g1", course: "Math" }]); };
  try {
    const res = mockRes();
    await controllers.getGroups({ user: { id: "u1" } }, res);
    assert.deepEqual(filter, { members: "u1" });
    assert.ok(Array.isArray(res.body));
    assert.equal(res.body[0].course, "Math");
  } finally { Group.find = orig; }
});

test("register rejects short password and malformed email with 400", async () => {
  let res = mockRes();
  await controllers.register(
    { headers: {}, body: { name: "A", email: "a@b.com", password: "short" } }, res);
  assert.equal(res.statusCode, 400);

  res = mockRes();
  await controllers.register(
    { headers: {}, body: { name: "A", email: { $gt: "" }, password: "longenough1" } }, res);
  assert.equal(res.statusCode, 400);
});

test("register normalizes email before duplicate check", async () => {
  const origFind = User.findOne;
  const origSave = User.prototype.save;
  let query = null;
  User.findOne = (q) => { query = q; return Promise.resolve(null); };
  User.prototype.save = async function () { this._id = "507f1f77bcf86cd799439011"; return this; };
  try {
    const res = mockRes();
    await controllers.register(
      { headers: {}, body: { name: " A ", email: "  Mixed@Example.COM ", password: "longenough1" } }, res);
    assert.equal(res.statusCode, 201);
    assert.match(String(query.email.$regex), /mixed@example/);
  } finally { User.findOne = origFind; User.prototype.save = origSave; }
});

test("searchProfiles with empty query returns 200 and empty list", async () => {
  const res = mockRes();
  await controllers.searchProfiles({ query: { q: "" } }, res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.profiles, []);
});

test("createSession maps frontend mood to schema musicMood", async () => {
  const orig = Group.findById;
  const group = {
    members: ["507f1f77bcf86cd799439011"],
    studySessions: [],
    save: async function () { return this; },
  };
  Group.findById = async () => group;
  try {
    const res = mockRes();
    await controllers.createSession(
      {
        params: { groupId: "507f1f77bcf86cd799439012" },
        user: { id: "507f1f77bcf86cd799439011" },
        body: { date: "2026-12-23T10:00", mood: "focus" },
      }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(group.studySessions[0].musicMood, "focus");
  } finally { Group.findById = orig; }
});

test("submitQuizAttempt rejects score above totalQuestions", async () => {
  const res = mockRes();
  await controllers.submitQuizAttempt(
    {
      params: { id: "507f1f77bcf86cd799439011" },
      user: { id: "u1" },
      body: { score: 11, totalQuestions: 10 },
    }, res);
  assert.equal(res.statusCode, 400);
});

test("createEvent rejects missing dates and end before start", async () => {
  let res = mockRes();
  await controllers.createEvent({ user: { id: "u1" }, body: { title: "X" } }, res);
  assert.equal(res.statusCode, 400);

  res = mockRes();
  await controllers.createEvent(
    {
      user: { id: "u1" },
      body: { title: "X", startDate: "2026-12-24", endDate: "2026-12-23" },
    }, res);
  assert.equal(res.statusCode, 400);
});
