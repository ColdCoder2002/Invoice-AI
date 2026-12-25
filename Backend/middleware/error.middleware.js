import ApiError from "../utils/ApiError.js";
import logger from "../utils/logger.js";

const isProduction = () => process.env.NODE_ENV === "production";

// Library errors ko sahi status code mein badlo
const normalize = (err) => {
  if (err.name === "CastError") return { statusCode: 400, message: "Invalid ID format" };
  if (err.name === "ValidationError") {
    const first = Object.values(err.errors ?? {})[0];
    return { statusCode: 400, message: first?.message ?? "Validation failed" };
  }
  if (err.code === 11000) return { statusCode: 409, message: "This record already exists" };
  if (err.type === "entity.parse.failed") return { statusCode: 400, message: "Invalid JSON body" };
  if (err.type === "entity.too.large") return { statusCode: 413, message: "Request body is too large" };

  const statusCode = err.statusCode || 500;
  const hideDetails = isProduction() && !(err instanceof ApiError);
  return { statusCode, message: hideDetails ? "Internal Server Error" : err.message };
};

const notFound = (req, res, next) => next(new ApiError(404, "Route not found"));

const errorMiddleware = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  const { statusCode, message } = normalize(err);
  if (statusCode >= 500) {
    logger.error(`${req.method} ${req.path} - ${err.message}`, {
      stack: err.stack,
      cause: err.cause?.message,
    });
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

export { errorMiddleware, notFound };
