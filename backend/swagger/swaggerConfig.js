const path = require("path");
const swaggerJSDoc = require("swagger-jsdoc");

// Prefer an explicit, stable backend URL. Never use VERCEL_URL: it is the
// per-deployment host, which changes on every deploy and may sit behind
// deployment protection, breaking "Try it out" in Swagger UI.
const serverUrl = (
  process.env.BACKEND_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://studysync-backend-api.vercel.app"
    : "http://localhost:5000")
).replace(/\/$/, "");

const swaggerDefinition = {
  openapi: "3.0.0",
  info: {
    title: "StudySync API",
    version: "1.0.0",
    description:
      "API documentation for the StudySync app - A comprehensive study management platform with materials, quizzes, progress tracking, goals, and planner.",
    contact: {
      name: "Shubham Maurya",
      url: "https://github.com/shubham17290/StudySync",
    },
    license: {
      name: "MIT",
      url: "https://opensource.org/licenses/MIT",
    },
  },
  servers: [
    {
      url: serverUrl,
      description:
        process.env.NODE_ENV === "production"
          ? "Production Server"
          : "Development Server",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
  },
  security: [
    {
      bearerAuth: [],
    },
  ],
};

const options = {
  swaggerDefinition,
  apis: [
    path.join(__dirname, "../routes/routes.js"),
    path.join(__dirname, "../controllers/controllers.js"),
  ],
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
