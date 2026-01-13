// backend-functions/shared/cors.js
function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, x-ms-blob-type, x-ms-version",
    "Access-Control-Allow-Credentials": "true"
  };
}

module.exports = { corsHeaders };