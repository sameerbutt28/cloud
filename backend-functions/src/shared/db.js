// backend-functions/shared/db.js
const { MongoClient } = require("mongodb");

let cachedClient = null;

async function connectDB() {
  if (cachedClient) {
    return cachedClient.db("cloudmedia");
  }

  const uri = "mongodb+srv://buttopit001_db_user:BwvuxXASdqDwIhx5@cluster0.qxkyfjg.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
  
  try {
    cachedClient = new MongoClient(uri);
    await cachedClient.connect();
    return cachedClient.db("cloudmedia");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    throw error;
  }
}

module.exports = { connectDB };