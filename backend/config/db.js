const mongoose = require("mongoose");
require("dotenv").config();

let connectionPromise = null;

/**
 * Connect to MongoDB without taking the whole process down.
 * On serverless (Vercel) a failed DB connection must not kill /health
 * or the Swagger docs; API routes that need the DB will surface errors
 * until MONGO_URI is fixed. The promise is cached so warm invocations
 * reuse a single connection attempt.
 */
const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return true;
  }
  if (connectionPromise) {
    return connectionPromise;
  }
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is not configured; database features are unavailable.");
    return false;
  }

  connectionPromise = mongoose
    .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 })
    .then(() => {
      console.log("MongoDB connected");
      return true;
    })
    .catch((error) => {
      console.error("Database connection error:", error.message);
      connectionPromise = null;
      return false;
    });

  return connectionPromise;
};

connectDB.isConnected = () => mongoose.connection.readyState === 1;

module.exports = connectDB;
