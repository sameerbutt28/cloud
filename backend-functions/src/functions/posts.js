const { app } = require("@azure/functions");
const jwt = require("jsonwebtoken");
const { MongoClient } = require("mongodb");
const { corsHeaders } = require("../shared/cors");
const { getPublicMediaUrl } = require("../shared/blob"); // ✅ IMPORT FROM BLOB.JS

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
  const auth = req.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ")) return null;
  const token = auth.slice("Bearer ".length);
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
}

app.http("posts", {
  methods: ["GET", "POST", "OPTIONS"],
  authLevel: "anonymous",
  route: "posts/{*rest}",
  handler: async (req, context) => {
    try {
      if (req.method === "OPTIONS") return { status: 204, headers: corsHeaders() };

      if (req.method === "GET") {
        const db = await getDb();
        const postsCol = db.collection("posts");
        const posts = await postsCol.find({}).sort({ createdAt: -1 }).limit(100).toArray();
        
        // ✅ FIXED: Use getPublicMediaUrl from blob.js (includes SAS token)
        const postsWithPublicUrls = posts.map(post => ({
          ...post,
          mediaUrl: getPublicMediaUrl(post.blobName)
        }));
        
        return { 
          status: 200, 
          headers: corsHeaders(), 
          jsonBody: postsWithPublicUrls 
        };
      }

      const payload = getAuthPayload(req);
      if (!payload) return { 
        status: 401, 
        headers: corsHeaders(), 
        jsonBody: { message: "Unauthorized" } 
      };

      const db = await getDb();
      const postsCol = db.collection("posts");
      const rest = (req.params?.rest || "").replace(/^\/+/, "");

      if (req.method === "POST" && rest === "commit") {
        if (payload.role !== "creator") {
          return { 
            status: 403, 
            headers: corsHeaders(), 
            jsonBody: { message: "Only creators can upload" } 
          };
        }

        const body = await req.json().catch(() => null);
        if (!body?.blobName) {
          return { 
            status: 400, 
            headers: corsHeaders(), 
            jsonBody: { message: "blobName is required" } 
          };
        }

        const title = String(body.title || "");
        const caption = String(body.caption || "");
        const location = String(body.location || "");
        const mediaType = String(body.mediaType || "application/octet-stream");

        // ✅ FIXED: Use getPublicMediaUrl from blob.js
        const mediaUrl = getPublicMediaUrl(body.blobName);

        const doc = {
          userId: payload.userId,
          role: payload.role,
          title,
          caption,
          location,
          blobName: body.blobName,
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
          jsonBody: { 
            message: "Saved", 
            post: { ...doc, _id: result.insertedId } 
          },
        };
      }

      return {
        status: 400,
        headers: corsHeaders(),
        jsonBody: { message: "Use POST /api/posts/commit after uploading to blob" },
      };
    } catch (err) {
      context.log("posts error:", err);
      return {
        status: 500,
        headers: corsHeaders(),
        jsonBody: { message: "Server error", error: err?.message || String(err) },
      };
    }
  },
});