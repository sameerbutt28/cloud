// backend-functions/shared/auth.js
const jwt = require("jsonwebtoken");

function getUserFromReq(req) {
  const auth = req.headers["authorization"] || req.headers["Authorization"];
  if (!auth) return null;

  const parts = auth.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") return null;

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("Missing JWT_SECRET");
    return jwt.verify(parts[1], secret);
  } catch {
    return null;
  }
}

module.exports = { getUserFromReq };