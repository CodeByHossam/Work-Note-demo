const { isProduction } = require("../config/env");

//Error handler
const errorHandler = (err, req, res, next) => {
  // Some controllers do `res.status(400); throw new Error(...)`.
  // Use that status instead of always returning 500.
  const statusCode =
    res.statusCode && res.statusCode >= 400
      ? res.statusCode
      : err.statusCode || 500;

  if (!isProduction) {
    console.error("ERROR:", err);
  }

  res.status(statusCode).json({
    isSuccess: false,
    message: err.message || "Something went wrong with the server",
    ...(isProduction ? {} : { stack: err.stack }),
  });
};
module.exports = errorHandler;
