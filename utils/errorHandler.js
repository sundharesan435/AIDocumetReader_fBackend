// utils/errorHandler.js
// ---------------------------------------------
// Express-oda global error handling middleware. server.js oda last-la mount pannuvom.
// ---------------------------------------------

function errorHandler(err, req, res, next) {
  console.error("🔥 Error:", err.message);

  const statusCode = res.statusCode !== 200 ? res.statusCode : 500;

  res.status(statusCode).json({
    message: err.message || "Something went wrong on the server.",
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
}

module.exports = errorHandler;
