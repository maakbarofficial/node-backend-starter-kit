import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middlewares/error.middleware.js";
import { corsOptions } from "./middlewares/cors.middleware.js";
import { logger } from "./middlewares/logger.middleware.js";
import routes from "./routes/index.js"
import { rateLimiter } from "./middlewares/ratelimit.middleware.js";
// import { serverLogs } from "./middlewares/serverLogs.middleware.js";
// import { attachUserIfAuthenticated } from "./middlewares/auth.middleware.js";

const app = express();

dotenv.config({
  path: "./.env",
});

app.use(cors(corsOptions));
app.use(rateLimiter);

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());

app.use(logger);

app.use(express.static("public"));

// app.use(attachUserIfAuthenticated);
// app.use(serverLogs);
app.use('/api/v1', routes);

app.use(errorHandler);

export { app };
