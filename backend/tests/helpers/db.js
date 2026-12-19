const path = require("path");
const mongoose = require(path.join(__dirname, "..", "..", "node_modules", "mongoose"));

const backendDir = path.resolve(__dirname, "..", "..");

function loadEnv() {
  const dotenv = require(path.join(backendDir, "node_modules", "dotenv"));
  dotenv.config({ path: path.join(backendDir, ".env") });
}

function makeIsolatedTestUri(baseUri, label = "studysync_test") {
  const u = new URL(baseUri);
  const safeLabel = String(label).replace(/[^a-zA-Z0-9_]/g, "_").slice(0, 40);
  const dbName = `${safeLabel}_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`;
  u.pathname = `/${dbName}`;
  return { uri: u.toString(), dbName };
}

function assertSafeTestDbName(dbName) {
  const name = String(dbName || "");
  if (!name || !/^studysync_.*test.*_/i.test(name)) {
    throw new Error(`Refusing to use unexpected test DB name: ${name || "<empty>"}`);
  }
  if (["admin", "local", "config", "test"].includes(name.toLowerCase())) {
    throw new Error(`Refusing to use protected DB name: ${name}`);
  }
}

async function connectIsolatedTestDb(label) {
  loadEnv();
  const baseUri = process.env.MONGO_URI;
  if (!baseUri) throw new Error("MONGO_URI is required for integration tests");
  const { uri, dbName } = makeIsolatedTestUri(baseUri, label);
  assertSafeTestDbName(dbName);
  await mongoose.connect(uri);
  return { dbName, uri };
}

async function cleanupAndDisconnect() {
  if (mongoose.connection.readyState) {
    const dbName = mongoose.connection.name || "";
    assertSafeTestDbName(dbName);
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
}

function mockRes() {
  const res = { headers: {} };
  res.statusCode = 200;
  res.body = null;
  res.status = function (code) { this.statusCode = code; return this; };
  res.json = function (payload) { this.body = payload; return this; };
  res.set = function (k, v) { this.headers[String(k).toLowerCase()] = String(v); return this; };
  return res;
}

module.exports = {
  backendDir,
  loadEnv,
  connectIsolatedTestDb,
  cleanupAndDisconnect,
  mockRes,
  mongoose,
};
