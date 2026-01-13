// backend-functions/src/functions/health.js
const { app } = require('@azure/functions');
const { corsHeaders } = require("../shared/cors");

app.http('health', {
  methods: ['GET', 'OPTIONS'],
  authLevel: 'anonymous',
  handler: async (request, context) => {
    if (request.method === "OPTIONS") return { status: 204, headers: corsHeaders() };
    
    return {
      status: 200,
      headers: corsHeaders(),
      jsonBody: {
        status: 'ok',
        service: 'Cloud Media API',
        platform: 'Azure Functions',
        timestamp: new Date().toISOString()
      },
    };
  },
});