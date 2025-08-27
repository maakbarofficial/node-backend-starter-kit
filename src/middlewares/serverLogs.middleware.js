import { pool } from "../database/index.js";

const generateRequestId = () => {
  return (
    Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15)
  );
};

export const serverLogs = async (req, res, next) => {
  const start = Date.now();
  const requestId = generateRequestId();
  res.setHeader("X-Request-ID", requestId);

  // Store original functions
  const originalSend = res.send;
  const originalJson = res.json;

  // Create response interceptors
  res.send = function (body) {
    captureLog(requestId, start, req, res, body);
    originalSend.call(this, body);
  };

  res.json = function (body) {
    captureLog(requestId, start, req, res, body);
    originalJson.call(this, body);
  };

  res.on("error", (error) => {
    captureErrorLog(requestId, start, req, error);
  });

  next();
};

async function captureLog(requestId, startTime, req, res, body) {
  const duration = Date.now() - startTime;
  const timestamp = new Date();

  try {
    await pool.execute(
      `INSERT INTO server_logs (
          request_id, timestamp, method, endpoint, status_code, 
          response_time_ms, ip_address, user_agent, request_body, 
          query_params, path_params, user_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        requestId,
        timestamp,
        req.method,
        req.originalUrl,
        res.statusCode,
        duration,
        req.ip || req.connection?.remoteAddress,
        req.get("user-agent") || null,
        req.body ? JSON.stringify(req.body) : null,
        req.query ? JSON.stringify(req.query) : null,
        req.params ? JSON.stringify(req.params) : null,
        req.user?.id || null, // Now properly populated
      ]
    );
  } catch (error) {
    console.error("Database logging error:", error);
  }
}

async function captureErrorLog(requestId, startTime, req, error) {
  const duration = Date.now() - startTime;
  const timestamp = new Date();

  try {
    await pool.execute(
      `INSERT INTO server_logs (
          request_id, timestamp, method, endpoint, status_code,
          response_time_ms, ip_address, user_agent, request_body,
          query_params, path_params, user_id, error_message, stack_trace
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        requestId,
        timestamp,
        req.method,
        req.originalUrl,
        error.statusCode || 500,
        duration,
        req.ip || req.connection?.remoteAddress,
        req.get("user-agent") || null,
        req.body ? JSON.stringify(req.body) : null,
        req.query ? JSON.stringify(req.query) : null,
        req.params ? JSON.stringify(req.params) : null,
        req.user?.id || null,
        error.message,
        error.stack,
      ]
    );
  } catch (dbError) {
    console.error("Error logging failed:", dbError);
  }
}
