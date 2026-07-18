import app from "./app.js";

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`🚀 Gender Prediction API running on port ${PORT}`);
  console.log(`📚 Endpoints:`);
  console.log(`   GET /api/gender?name=<name>  - Predict gender`);
  console.log(`   GET /health                  - Health check`);
  console.log(`   GET /stats                   - Server statistics`);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM received, shutting down gracefully");
  server.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("SIGINT received, shutting down gracefully");
  server.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
});
