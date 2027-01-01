const mongoose = require("mongoose");
require("dotenv").config();

// Fail fast instead of buffering queries for ~10s on a cold start.
mongoose.set("bufferCommands", false);

// Cache the connection promise across warm serverless invocations.
let connectionPromise = global.__questMongoConnectionPromise || null;

// Log connection lifecycle without ever printing the URI/credentials.
// Registered once; after a drop Mongoose auto-reconnects and the next
// requireDb call retries via connectDB.
if (!global.__questMongoListenersAttached) {
  global.__questMongoListenersAttached = true;
  mongoose.connection.on("disconnected", () => {
    console.error("MongoDB disconnected");
  });
  mongoose.connection.on("reconnected", () => {
    console.log("MongoDB reconnected");
  });
  mongoose.connection.on("error", (error) => {
    console.error("MongoDB connection error:", error.message);
  });
}

const connectDB = () => {
  if (mongoose.connection.readyState === 1) {
    return Promise.resolve(mongoose.connection);
  }
  if (!connectionPromise) {
    if (!process.env.MONGO_URI) {
      return Promise.reject(new Error("MONGO_URI is not configured"));
    }
    connectionPromise = mongoose
      .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 })
      .then((m) => {
        console.log("MongoDB connected");
        return m.connection;
      })
      .catch((error) => {
        // Allow the next request to retry; never process.exit in serverless.
        connectionPromise = null;
        global.__questMongoConnectionPromise = null;
        console.error("Database connection error:", error.message);
        throw error;
      });
    global.__questMongoConnectionPromise = connectionPromise;
  }
  return connectionPromise;
};

// Await the DB before handling API requests; honest 503 if unavailable.
const requireDb = async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    res.status(503).json({
      success: false,
      message: "Database unavailable, please try again shortly",
    });
  }
};

module.exports = connectDB;
module.exports.requireDb = requireDb;
