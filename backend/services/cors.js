// CORS allowlist. Override with CORS_ORIGINS="https://a.example,https://b.example".
// Default: known production frontends + local dev. Final domain list is the
// project owner's decision; unknown origins simply get no CORS headers.
const DEFAULT_ORIGINS = [
  "https://study-sync-app.vercel.app",
  "https://quest.vercel.app",
  "http://localhost:8080",
  "http://127.0.0.1:8080",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];

function allowedOrigins(env = process.env) {
  const fromEnv = String(env.CORS_ORIGINS || "")
    .split(",")
    .map((o) => o.trim().replace(/\/$/, ""))
    .filter(Boolean);
  return fromEnv.length ? fromEnv : DEFAULT_ORIGINS;
}

function isOriginAllowed(origin, env = process.env) {
  if (!origin) return true; // non-browser clients (curl, health checks)
  return allowedOrigins(env).includes(String(origin).replace(/\/$/, ""));
}

function corsOptions(env = process.env) {
  return {
    origin(origin, callback) {
      callback(null, isOriginAllowed(origin, env));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  };
}

module.exports = { DEFAULT_ORIGINS, allowedOrigins, isOriginAllowed, corsOptions };
