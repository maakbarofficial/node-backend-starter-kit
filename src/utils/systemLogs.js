import { pool } from "../database/index.js";

export const systemLogs = async (options) => {
  const { req, action } = options;
  
  try {
    const user = req.user || null;
    const ipAddress = req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    
    await pool.execute(
      `INSERT INTO system_logs 
       (user_id, username, action, ip_address)
       VALUES (?, ?, ?, ?)`,
      [
        user?.id || null,
        user?.full_name || user?.email || 'System',
        action,
        ipAddress,
      ]
    );
  } catch (error) {
    console.log('Failed to log system event:', error);
  }
};