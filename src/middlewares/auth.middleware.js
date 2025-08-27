import jwt from "jsonwebtoken";
import { pool } from "../database/index.js";
import { APIError } from "../utils/APIError.js";

const ADMIN_ROLE_NAME = "Super Admin";

export const isAuthenticatedUser = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    throw new APIError(401, "Unauthorized - Please login to access this resource");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new APIError(401, "Invalid or expired token");
  }

  const [rows] = await pool.execute(
    `SELECT users.*, roles.name AS role 
     FROM users 
     LEFT JOIN roles ON users.role_id = roles.id 
     WHERE users.id = ?`,
    [decoded.id]
  );

  if (!rows.length) {
    throw new APIError(401, "Unauthorized - User not found");
  }

  const user = rows[0];
  delete user.password;
  req.user = user;

  next();
};

export const isAuthenticatedAdmin = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      throw new APIError(401, "Unauthorized - Please login to access this resource");
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      throw new APIError(401, "Invalid or expired token");
    }

    // Fetch user with role name
    const [rows] = await pool.execute(
      `SELECT users.*, roles.name AS role 
       FROM users 
       LEFT JOIN roles ON users.role_id = roles.id 
       WHERE users.id = ?`,
      [decoded.id]
    );

    if (!rows.length) {
      throw new APIError(401, "Unauthorized - User not found");
    }

    const user = rows[0];

    if (user.role !== ADMIN_ROLE_NAME) {
      throw new APIError(
        403,
        `Forbidden - Admin access required (Your role: '${user.role || "Unknown"}')`
      );
    }

    delete user.password;
    req.user = user;

    next();
  } catch (error) {
    next(error);
  }
};

export const isAuthorizedRoles = (...allowedRoles) => {
  return (req, res, next) => {
    console.log("req.user", req.user);
    
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(
        new APIError(
          403,
          `Role '${req.user?.role || "Unauthorized"}' is not allowed to access this resource`
        )
      );
    }

    next();
  };
};

export const attachUserIfAuthenticated = async (req, res, next) => {
  try {
    const token =
      req.cookies.token || req.header("Authorization")?.replace("Bearer ", "");
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id);
    }
    next();
  } catch (error) {
    // Don't throw error, just continue without user
    next();
  }
};