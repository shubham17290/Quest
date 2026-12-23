const express = require("express");
const bodyParser = require("body-parser");
const connectDB = require("../config/db");
const { requireDb } = require("../config/db");
const { corsOptions } = require("../services/cors");
const routes = require("../routes/routes");
const cors = require("cors");
const path = require("path");

require("dotenv").config();

const app = express();
app.disable("x-powered-by");

// Warm the DB connection without blocking module load (serverless).
// API routes await it via requireDb and return 503 if unavailable.
if (process.env.MONGO_URI) connectDB().catch(() => {});

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});

app.use(cors(corsOptions()));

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
    res.json(swaggerSpec);
  } catch (error) {
    console.error("Error loading swagger spec:", error);
    res.status(500).json({ error: "Failed to load API specification" });
  }
});

app.use("/api", requireDb, routes);

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
    vercelUrl: process.env.VERCEL_URL || "not-set",
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

module.exports = app;
