// Load env before requiring routes/services, which read process.env at
// module load time (e.g. the Gemini client).
require("dotenv").config();

const express = require("express");
const bodyParser = require("body-parser");
const connectDB = require("../config/db");
const routes = require("../routes/routes");
const cors = require("cors");
const path = require("path");

const app = express();
app.disable("x-powered-by");
// Behind Vercel's proxy, req.ip / protocol come from forwarded headers.
app.set("trust proxy", 1);

connectDB();

app.use(bodyParser.json({ limit: "1mb" }));
app.use(bodyParser.urlencoded({ extended: true, limit: "1mb" }));

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});

// CORS: allow the deployed frontend, local dev servers, and any origins
// listed in CORS_ORIGINS / FRONTEND_URL (comma-separated). Requests with
// no Origin header (curl, health checks, server-to-server) are allowed.
const allowedOrigins = new Set(
  [
    "https://study-sync-app.vercel.app",
    "http://localhost:8080",
    "http://localhost:8081",
    "http://localhost:5173",
    "http://127.0.0.1:8080",
    "http://127.0.0.1:8081",
    ...(process.env.CORS_ORIGINS || "").split(","),
    process.env.FRONTEND_URL || "",
    process.env.APP_URL || "",
  ]
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean),
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin.replace(/\/$/, ""))) {
        callback(null, true);
      } else {
        // Not an error: just omit CORS headers so browsers block it.
        callback(null, false);
      }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.static(path.join(__dirname, "../public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

app.get("/api-docs", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/swagger-inline.html"));
});

app.get("/swagger.json", (req, res) => {
  try {
    const swaggerSpec = require("../swagger/swaggerConfig");
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.json(swaggerSpec);
  } catch (error) {
    console.error("Error loading swagger spec:", error);
    res.status(500).json({ error: "Failed to load API specification" });
  }
});

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
    database: connectDB.isConnected() ? "connected" : "disconnected",
  });
});

// Debug details are for local development only; never expose runtime
// internals (Node version, platform, deployment host) in production.
if (process.env.NODE_ENV !== "production") {
  app.get("/api/debug", (req, res) => {
    res.json({
      environment: process.env.NODE_ENV || "development",
      nodeVersion: process.version,
      platform: process.platform,
      timestamp: new Date().toISOString(),
      database: connectDB.isConnected() ? "connected" : "disconnected",
      baseUrl: `${req.protocol}://${req.get("host")}`,
      swaggerUrl: `${req.protocol}://${req.get("host")}/swagger.json`,
    });
  });
}

app.use("/api", routes);

// JSON 404 for anything unmatched (instead of Express's HTML default).
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Not found" });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) {
    console.error(err.stack);
  }
  res.status(status).json({
    success: false,
    message:
      status === 400
        ? "Invalid request body"
        : status < 500
          ? err.message
          : "Internal server error",
    error:
      process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

module.exports = app;
