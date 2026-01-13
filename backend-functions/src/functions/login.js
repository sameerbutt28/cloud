// backend-functions/src/functions/login.js
const { app } = require("@azure/functions");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { connectDB } = require("../shared/db");
const { corsHeaders } = require("../shared/cors");

app.http("login", {
  methods: ["POST", "OPTIONS"],
  authLevel: "anonymous",
  handler: async (request, context) => {
    if (request.method === "OPTIONS") return { status: 204, headers: corsHeaders() };

    try {
      const body = await request.json();
      const { email, password } = body || {};

      if (!email || !password) {
        return {
          status: 400,
          headers: corsHeaders(),
          jsonBody: { message: "Email and password are required" },
        };
      }

      const db = await connectDB();
      const users = db.collection("users");

      const user = await users.findOne({ email: email.toLowerCase().trim() });
      if (!user) {
        return {
          status: 401,
          headers: corsHeaders(),
          jsonBody: { message: "Invalid credentials" },
        };
      }

      if (!user.passwordHash) {
        // For old users without bcrypt
        if (user.password === password) {
          // Migrate to bcrypt
          const passwordHash = await bcrypt.hash(password, 10);
          await users.updateOne(
            { _id: user._id },
            { $set: { passwordHash } }
          );
        } else {
          return {
            status: 401,
            headers: corsHeaders(),
            jsonBody: { message: "Invalid credentials" },
          };
        }
      } else {
        // Normal bcrypt check
        const ok = await bcrypt.compare(password, user.passwordHash);
        if (!ok) {
          return {
            status: 401,
            headers: corsHeaders(),
            jsonBody: { message: "Invalid credentials" },
          };
        }
      }

      const token = jwt.sign(
        { 
          userId: String(user._id), 
          email: user.email,
          role: user.role 
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      return {
        status: 200,
        headers: corsHeaders(),
        jsonBody: {
          token,
          user: {
            id: String(user._id),
            name: user.name,
            email: user.email,
            role: user.role,
          },
        },
      };
    } catch (err) {
      context.log("Login error:", err);
      return {
        status: 500,
        headers: corsHeaders(),
        jsonBody: { message: "Server error" },
      };
    }
  },
});