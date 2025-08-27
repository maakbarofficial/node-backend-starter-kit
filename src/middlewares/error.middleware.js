import { logEvents } from "./logger.middleware.js";

export const errorHandler = (err, req, res, next) => {
  logEvents(`${err.name}: ${err.message}\t${req.method}\t${req.url}\t${req.headers.origin}`, 'errLog.log')
  console.log(err.stack)
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error - Something went wrong";

  res.status(statusCode).json({
    success: false,
    message,
    data: null,
    errors: err.errors || [],
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
};