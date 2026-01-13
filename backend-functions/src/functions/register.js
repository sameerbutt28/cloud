// backend-functions/src/functions/register.js
const { app } = require("@azure/functions");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { connectDB } = require("../shared/db");
const { corsHeaders } = require("../shared/cors");

app.http("register", {
  methods: ["POST", "OPTIONS"],
  authLevel: "anonymous",
  handler: async (request, context) => {
    if (request.method === "OPTIONS") return { status: 204, headers: corsHeaders() };

    try {
      const body = await request.json();
      const { name, email, password, role = "consumer" } = body || {};

      if (!name || !email || !password) {
        return {
          status: 400,
          headers: corsHeaders(),
          jsonBody: { message: "Name, email, password are required" },
        };
      }

      if (password.length < 6) {
        return {
          status: 400,
          headers: corsHeaders(),
          jsonBody: { message: "Password must be at least 6 characters" },
        };
      }

      const db = await connectDB();
      const users = db.collection("users");

      const normalizedEmail = email.toLowerCase().trim();
      const exists = await users.findOne({ email: normalizedEmail });
      if (exists) {
        return {
          status: 409,
          headers: corsHeaders(),
          jsonBody: { message: "Email already registered" },
        };
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const userDoc = {
        name: name.trim(),
        email: normalizedEmail,
        role: role === "creator" ? "creator" : "consumer",
        passwordHash,
        createdAt: new Date(),
      };

      const result = await users.insertOne(userDoc);

      const token = jwt.sign(
        { 
          userId: String(result.insertedId), 
          email: userDoc.email,
          role: userDoc.role 
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      return {
        status: 201,
        headers: corsHeaders(),
        jsonBody: {
          message: "User registered successfully",
          token,
          user: {
            id: String(result.insertedId),
            name: userDoc.name,
            email: userDoc.email,
            role: userDoc.role,
          },
        },
      };
    } catch (err) {
      context.log("Register error:", err);
      return {
        status: 500,
        headers: corsHeaders(),
        jsonBody: { message: "Server error" },
      };
    }
  },
});