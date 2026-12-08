const mongoose = require("mongoose");

/**
 * Connect to MongoDB. Throws if the connection cannot be established so that
 * server.js can log the reason and exit instead of serving a half-broken API.
 */
async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error("MONGO_URI is not defined in the environment");
  }

  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
}

module.exports = connectDB;
