// backend-functions/shared/jwt.js
const jwt = require("jsonwebtoken");

const JWT_SECRET = "my_super_secret_cloudmedia_key_12345";

function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

module.exports = { signToken, verifyToken };