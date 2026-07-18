/**
 * Centralized error handler middleware
 * Must have 4 parameters to be recognized as error handler
 */
export function errorHandler(err, req, res, next) {
  console.error("Error:", err);

  // Handle specific error types
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message || "An error occurred",
    });
  }

  // Default server error
  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}
