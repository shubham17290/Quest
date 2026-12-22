process.env.NODE_ENV = "production";
process.env.MONGO_URI = "";
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret";

const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");

const app = require("../../src/server");

function request(server, { path, headers = {} }) {
  return new Promise((resolve, reject) => {
    const { port } = server.address();
    http
      .get({ host: "127.0.0.1", port, path, headers }, (res) => {
        let body = "";
        res.on("data", (chunk) => {
          body += chunk;
        });
        res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body }));
      })
      .on("error", reject);
  });
}

test("server: health, JSON 404, no debug in production, CORS allowlist", async (t) => {
  const server = app.listen(0);
  t.after(() => server.close());

  const health = await request(server, { path: "/health" });
  assert.equal(health.status, 200);
  assert.equal(JSON.parse(health.body).status, "ok");
  assert.equal(JSON.parse(health.body).database, "disconnected");

  const missing = await request(server, { path: "/api/does-not-exist" });
  assert.equal(missing.status, 404);
  assert.equal(JSON.parse(missing.body).success, false);

  const debug = await request(server, { path: "/api/debug" });
  assert.equal(debug.status, 404);

  const allowed = await request(server, {
    path: "/health",
    headers: { Origin: "https://study-sync-app.vercel.app" },
  });
  assert.equal(
    allowed.headers["access-control-allow-origin"],
    "https://study-sync-app.vercel.app",
  );

  const denied = await request(server, {
    path: "/health",
    headers: { Origin: "https://evil.example.com" },
  });
  assert.equal(denied.headers["access-control-allow-origin"], undefined);
});
