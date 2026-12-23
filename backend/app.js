// Legacy entrypoint kept for compatibility only.
// The real app is src/server.js (Vercel: vercel.json, local: local-dev.js).
// Requiring this file must not listen or connect to the DB.
module.exports = require("./src/server");
