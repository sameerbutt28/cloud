// backend-functions/src/functions/dbtest.js
const { app } = require("@azure/functions");
const { connectDB } = require("../shared/db");
const { corsHeaders } = require("../shared/cors");

app.http("dbtest", {
  methods: ["GET", "OPTIONS"],
  authLevel: "anonymous",
  handler: async (request, context) => {
    if (request.method === "OPTIONS") return { status: 204, headers: corsHeaders() };
    
    try {
      const db = await connectDB();
      const collections = await db.listCollections().toArray();
      
      return {
        status: 200,
        headers: corsHeaders(),
        jsonBody: {
          status: "ok",
          collections: collections.map(c => c.name),
        },
      };
    } catch (err) {
      return {
        status: 500,
        headers: corsHeaders(),
        jsonBody: {
          error: err.message,
        },
      };
    }
  },
});