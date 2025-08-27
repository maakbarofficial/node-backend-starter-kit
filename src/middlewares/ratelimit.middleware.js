import { rateLimit } from "express-rate-limit";
import { logEvents } from "./logger.middleware.js";

const rateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes (converted to milliseconds)
  max: 100, // Limit each IP to 100 requests per window
  message: {
    message:
      "Too many login attempts from this IP, please try again after a 60 second pause",
  },
  handler: (req, res, next, options) => {
    logEvents(
      `Too Many Requests: ${options.message.message}\t${req.method}\t${req.url}\t${req.headers.origin}`,
      "errLog.log"
    );
    res.status(options.statusCode).send(options.message);
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

export { rateLimiter };