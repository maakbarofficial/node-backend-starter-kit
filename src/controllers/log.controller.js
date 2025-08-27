import { pool } from "../database/index.js";
import { asyncHandler } from "../utils/asyncHandler.js"
import { APIResponse } from "../utils/APIResponse.js"
import { APIError } from "../utils/APIError.js";
import { handleMySQLError } from "../utils/handleMySQLError.js";

export const getAllSystemLogs = asyncHandler(async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        id,
        user_id,
        username,
        action,
        ip_address,
        created_at,
        CONCAT(
          username, ' ', 
          action, 
          ' from ', 
          ip_address
        ) as log_message
      FROM system_logs
      ORDER BY created_at DESC
    `);

    const logs = rows.map(row => ({
      log_message: row.log_message,
      timestamp: row.created_at
    }));

    console.log("logs", logs);
    

    APIResponse(res, logs, "All system logs fetched successfully");
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw handleMySQLError(error, "fetching all system logs");
  }
});

export const getSystemLogsByUserId = asyncHandler(async (req, res) => {
  try {
    const userId = req.params.id;
    
    const [rows] = await pool.execute(`
      SELECT 
        id,
        username,
        action,
        ip_address,
        created_at,
        CONCAT(
          username, ' ', 
          action, 
          ' from ', 
          ip_address
        ) as log_message
      FROM system_logs
      WHERE user_id = ?
      ORDER BY created_at DESC
    `, [userId]);

    const logs = rows.map(row => ({
      log_message: row.log_message,
      timestamp: row.created_at
    }));

    APIResponse(res, logs, `System logs for user ${userId} fetched successfully`);
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw handleMySQLError(error, `fetching system logs for user ID ${userId}`);
  }
});
