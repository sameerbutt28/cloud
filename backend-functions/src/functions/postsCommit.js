// backend-functions/src/functions/postsCommit.js
const { app } = require("@azure/functions");
const jwt = require("jsonwebtoken");
const { MongoClient } = require("mongodb");
const { corsHeaders } = require("../shared/cors");

let cachedClient = null;
async function getDb() {
  if (!cachedClient) {
    cachedClient = new MongoClient(process.env.MONGO_URI);
    await cachedClient.connect();
  }
  const dbName = process.env.MONGO_DB_NAME || "cloudmedia";
  return cachedClient.db(dbName);
}

function getAuthPayload(req) {
  const auth = req.headers.get("authorization") || req.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return null;
  const token = auth.replace("Bearer ", "");
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
}

function getPublicMediaUrl(blobName) {
  const accountName = process.env.AZURE_STORAGE_ACCOUNT_NAME || "sameer1768228960";
  const containerName = process.env.BLOB_CONTAINER_NAME || "media";
  return `https://${accountName}.blob.core.windows.net/${containerName}/${blobName}`;
}

app.http("postsCommit", {
  methods: ["POST", "OPTIONS"],
  authLevel: "anonymous",
  route: "posts/commit",
  handler: async (req, context) => {
    try {
      if (req.method === "OPTIONS") return { status: 204, headers: corsHeaders() };

      const payload = getAuthPayload(req);
      if (!payload) return { status: 401, headers: corsHeaders(), jsonBody: { message: "Unauthorized" } };

      if (payload.role !== "creator") {
        return { status: 403, headers: corsHeaders(), jsonBody: { message: "Only creators can upload" } };
      }

      const body = await req.json();
      const { blobName, title = "", caption = "", location = "", mediaType = "" } = body || {};

      if (!blobName) {
        return { status: 400, headers: corsHeaders(), jsonBody: { message: "blobName is required" } };
      }

      const mediaUrl = getPublicMediaUrl(blobName);

      const db = await getDb();
      const postsCol = db.collection("posts");

      const doc = {
        userId: payload.userId,
        role: payload.role,
        title,
        caption,
        location,
        blobName,
        mediaUrl,
        mediaType,
        createdAt: new Date(),
        likes: [],
        comments: [],
      };

      const result = await postsCol.insertOne(doc);

      return {
        status: 201,
        headers: corsHeaders(),
        jsonBody: { message: "Post saved", post: { ...doc, _id: result.insertedId } },
      };
    } catch (err) {
      context.log("posts/commit error", err);
      return { status: 500, headers: corsHeaders(), jsonBody: { message: "Server error", error: err?.message } };
    }
  },
});