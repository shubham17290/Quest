const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");

const backendDir = path.resolve(__dirname, "..", "..");
process.env.JWT_SECRET = "test-secret";
process.env.NODE_ENV = "test";
delete process.env.MONGO_URI;

const { isOriginAllowed, allowedOrigins } = require(path.join(backendDir, "services", "cors"));
const services = require(path.join(backendDir, "services", "services"));
const { User, Group } = require(path.join(backendDir, "models", "models"));
const controllers = require(path.join(backendDir, "controllers", "controllers"));
const connectDB = require(path.join(backendDir, "config", "db"));

function mockRes() {
  const res = { headers: {}, statusCode: 200, body: null };
  res.status = function (c) { this.statusCode = c; return this; };
  res.json = function (p) { this.body = p; return this; };
  res.set = function (k, v) { this.headers[k] = v; return this; };
  return res;
}

test("CORS allows known frontends and localhost, rejects unknown origins", () => {
  assert.equal(isOriginAllowed("https://study-sync-app.vercel.app", {}), true);
  assert.equal(isOriginAllowed("https://quest.vercel.app", {}), true);
  assert.equal(isOriginAllowed("http://localhost:8080", {}), true);
  assert.equal(isOriginAllowed("https://evil.example", {}), false);
  assert.equal(isOriginAllowed(undefined, {}), true);
  assert.deepEqual(
    allowedOrigins({ CORS_ORIGINS: "https://a.example/, https://b.example" }),
    ["https://a.example", "https://b.example"],
  );
});

test("dead dangerous service functions are gone", () => {
  for (const name of ["registerUser", "loginUser", "updateUserProfile", "searchUserProfiles", "getUserProfile", "createGroup", "createStudySession", "getWeather"]) {
    assert.equal(services[name], undefined, name);
  }
  assert.equal(typeof services.getMusicRecommendation, "function");
  assert.equal(typeof services.chatWithAI, "function");
});

test("AI session history is capped, oldest evicted", () => {
  const { trimHistory, MAX_HISTORY_MESSAGES } = services._test;
  const history = Array.from({ length: MAX_HISTORY_MESSAGES + 25 }, (_, i) => i);
  trimHistory(history);
  assert.equal(history.length, MAX_HISTORY_MESSAGES);
  assert.equal(history[0], 25);
});

test("connectDB rejects honestly without MONGO_URI, no process.exit", async () => {
  await assert.rejects(() => connectDB(), /MONGO_URI/);
});

test("requireDb returns 503 when DB unavailable", async () => {
  const res = mockRes();
  let nextCalled = false;
  await connectDB.requireDb({}, res, () => { nextCalled = true; });
  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 503);
});

test("updateProfile rejects group names, accepts member group IDs", async () => {
  let res = mockRes();
  await controllers.updateProfile(
    { user: { id: "507f1f77bcf86cd799439011" }, body: { groups: ["Math Club"] } }, res);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /group IDs/);

  const origFind = Group.find;
  const origUpdate = User.findByIdAndUpdate;
  let saved = null;
  Group.find = () => ({ select: async () => [{ _id: "507f1f77bcf86cd799439012" }] });
  User.findByIdAndUpdate = (id, update) => {
    saved = update.$set;
    return { select: async () => ({ _id: id, groups: update.$set.groups }) };
  };
  try {
    res = mockRes();
    await controllers.updateProfile(
      { user: { id: "507f1f77bcf86cd799439011" }, body: { groups: ["507f1f77bcf86cd799439012", ""] } }, res);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(saved.groups, ["507f1f77bcf86cd799439012"]);
  } finally { Group.find = origFind; User.findByIdAndUpdate = origUpdate; }
});

test("updateProfile rejects groups the user does not belong to", async () => {
  const origFind = Group.find;
  Group.find = () => ({ select: async () => [] });
  try {
    const res = mockRes();
    await controllers.updateProfile(
      { user: { id: "507f1f77bcf86cd799439011" }, body: { groups: ["507f1f77bcf86cd799439012"] } }, res);
    assert.equal(res.statusCode, 400);
    assert.match(res.body.message, /belong to/);
  } finally { Group.find = origFind; }
});

test("music failure is honest 500, not masked success", async () => {
  const res = mockRes();
  await controllers.getMusic(
    { user: { id: "music-test-user" }, headers: {}, query: { searchTerm: "x" } }, res);
  assert.equal(res.statusCode, 500);
  assert.equal(res.body.success, false);
});
