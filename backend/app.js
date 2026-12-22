/**
 * Legacy entry point kept for compatibility (some hosts/tools point at
 * backend/app.js). The single source of truth for the Express app is
 * src/server.js, which Vercel (backend/vercel.json) and local-dev.js use.
 * Importing this file must not start a second, divergent server.
 */
const app = require("./src/server");

if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
