// backend-functions/src/functions/uploadUrl.js
const { app } = require("@azure/functions");
const jwt = require("jsonwebtoken");
const {
  StorageSharedKeyCredential,
  generateBlobSASQueryParameters,
  BlobSASPermissions,
} = require("@azure/storage-blob");
const { corsHeaders } = require("../shared/cors");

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

app.http("uploadUrl", {
  methods: ["POST", "OPTIONS"],
  authLevel: "anonymous",
  route: "upload-url",
  handler: async (req, context) => {
    try {
      if (req.method === "OPTIONS") return { status: 204, headers: corsHeaders() };

      const payload = getAuthPayload(req);
      if (!payload) return { status: 401, headers: corsHeaders(), jsonBody: { message: "Unauthorized" } };

      if (payload.role !== "creator") {
        return { status: 403, headers: corsHeaders(), jsonBody: { message: "Only creators can upload" } };
      }

      const body = await req.json().catch(() => null);
      const filename = body?.filename;
      if (!filename) {
        return { status: 400, headers: corsHeaders(), jsonBody: { message: "filename is required" } };
      }

      const accountName = process.env.AZURE_STORAGE_ACCOUNT_NAME || "sameer1768228960";
      const accountKey = process.env.AZURE_STORAGE_ACCOUNT_KEY;
      const containerName = process.env.BLOB_CONTAINER_NAME || "media";

      if (!accountKey) {
        return {
          status: 500,
          headers: corsHeaders(),
          jsonBody: { message: "Missing AZURE_STORAGE_ACCOUNT_KEY in environment" },
        };
      }

      const safeName = String(filename).replace(/[^a-zA-Z0-9.\-_]/g, "_");
      const blobName = `${Date.now()}-${payload.userId}-${safeName}`;

      const credential = new StorageSharedKeyCredential(accountName, accountKey);

      const startsOn = new Date(Date.now() - 2 * 60 * 1000);
      const expiresOn = new Date(Date.now() + 15 * 60 * 1000);

      const sas = generateBlobSASQueryParameters(
        {
          containerName,
          blobName,
          permissions: BlobSASPermissions.parse("cw"),
          startsOn,
          expiresOn,
        },
        credential
      ).toString();

      const uploadUrl = `https://${accountName}.blob.core.windows.net/${containerName}/${blobName}?${sas}`;

      return {
        status: 200,
        headers: corsHeaders(),
        jsonBody: {
          uploadUrl,
          blobName,
          contentType: body?.contentType || "application/octet-stream",
        },
      };
    } catch (err) {
      context.log("upload-url error:", err);
      return {
        status: 500,
        headers: corsHeaders(),
        jsonBody: { message: "Server error in upload-url", error: err?.message || String(err) },
      };
    }
  },
});