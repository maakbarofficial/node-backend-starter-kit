import fs from "fs";
import { promises as fsPromises } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const getCurrentTimestamp = () => {
  const now = new Date();
  return now.toISOString().replace('T', ' ').replace(/\..+/, '');
};

const generateRequestId = () => {
  return Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15);
};

const logEvents = async (message, logFileName) => {
  const timestamp = getCurrentTimestamp();
  const requestId = generateRequestId();
  const logItem = `${timestamp}\t${requestId}\t${message}\n`;

  try {
    const logsDir = path.join(__dirname, "..", "logs");
    if (!fs.existsSync(logsDir)) {
      await fsPromises.mkdir(logsDir, { recursive: true });
    }
    await fsPromises.appendFile(
      path.join(logsDir, logFileName),
      logItem
    );
  } catch (err) {
    console.error('Logging error:', err);
  }
};

const logger = (req, res, next) => {
  const start = Date.now();
  const { method, url, ip } = req;
  const userAgent = req.get('user-agent') || '';

  res.on('finish', () => {
    const duration = Date.now() - start;
    const { statusCode } = res;
    const timestamp = getCurrentTimestamp();
    
    // Detailed console log
    console.log(`[${timestamp}] ${method} ${url} ${statusCode} ${duration}ms - ${ip}`);
    
    // File log
    logEvents(`${method}\t${url}\t${ip}\t${statusCode}\t${duration}ms\t${userAgent}`, "reqLog.log");
  });

  next();
};

export { logEvents, logger };