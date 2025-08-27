import { asyncHandler } from "../utils/asyncHandler.js";
import { APIResponse } from "../utils/APIResponse.js";
import { pool } from "../database/index.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { APIError } from "../utils/APIError.js";
import { handleMySQLError } from "../utils/handleMySQLError.js";
import Joi from "joi";

const registerUserSchema = Joi.object({
  full_name: Joi.string().min(2).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  clinic_id: Joi.number().required(),
  role_id: Joi.number().required(),
});

const loginUserSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const updateUserSchema = Joi.object({
  full_name: Joi.string().min(2).allow(null, ""),
  email: Joi.string().email().allow(null, ""),
  password: Joi.string().min(6).allow(null, ""),
  clinic_id: Joi.number().allow(null),
  role_id: Joi.number().allow(null),
});

export const registerUser = asyncHandler(async (req, res) => {
  // Validate request body
  const { error } = registerUserSchema.validate(req.body);
  if (error) throw new APIError(400, error.details[0].message);

  const { full_name, email, password, clinic_id, role_id } = req.body;

  // Check if user with email already exists
  const [existingUsers] = await pool.execute(
    "SELECT id FROM users WHERE email = ?",
    [email]
  );

  if (existingUsers.length > 0) {
    throw new APIError(409, "Email already registered");
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Insert new user
  try {
    const [result] = await pool.execute(
      "INSERT INTO users (full_name, email, password, clinic_id, role_id) VALUES (?, ?, ?, ?, ?)",
      [full_name, email, hashedPassword, clinic_id, role_id]
    );
    APIResponse(
      res,
      { id: result.insertId, email, full_name },
      "User registered successfully",
      201
    );
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw handleMySQLError(error, "user registration");
  }
});

export const loginUser = asyncHandler(async (req, res) => {
  try {
    // Validate request body
    const { error } = loginUserSchema.validate(req.body);
    if (error) throw new APIError(400, error.details[0].message);

    const { email, password } = req.body;

    const [rows] = await pool.execute("SELECT * FROM users WHERE email = ?", [
      email,
    ]);

    const user = rows[0];
    if (!user) throw new APIError(401, "Invalid email or password");

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new APIError(401, "Invalid email or password");

    // Set user as online
    await pool.execute("UPDATE users SET is_online = TRUE WHERE id = ?", [
      user.id,
    ]);

    // Create JWT token
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    delete user.password;

    APIResponse(
      res,
      { token, user: { ...user, is_online: true } },
      "Login successfully"
    );
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw handleMySQLError(error, "user login");
  }
});

export const logoutUser = asyncHandler(async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) throw new APIError(400, "User ID is required for logout");

    await pool.execute("UPDATE users SET is_online = FALSE WHERE id = ?", [
      userId,
    ]);
    APIResponse(res, { userId }, "Logout successfully");
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw handleMySQLError(error, "user logout");
  }
});

export const getUsers = asyncHandler(async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        u.id, u.full_name, u.email, u.clinic_id, u.role_id, u.is_online,
        c.name AS clinic_name,
        r.name AS role_name
      FROM users u
      LEFT JOIN clinics c ON u.clinic_id = c.id
      LEFT JOIN roles r ON u.role_id = r.id
      ORDER BY u.id ASC
    `);
    APIResponse(res, rows, "All users fetched successfully");
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw handleMySQLError(error, "getting users");
  }
});

export const getUser = asyncHandler(async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, full_name, email, clinic_id, role_id, is_online FROM users WHERE id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) {
      throw new APIError(404, "User not found");
    }
    APIResponse(res, rows[0], "User fetched successfully");
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw handleMySQLError(error, "getting user");
  }
});

export const updateUser = asyncHandler(async (req, res) => {
  try {
    // Validate request body
    const { error } = updateUserSchema.validate(req.body);
    if (error) throw new APIError(400, error.details[0].message);

    const { full_name, email, password, clinic_id, role_id } = req.body;
    let hashedPassword = null;

    if (password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    const [result] = await pool.execute(
      `UPDATE users SET
        full_name = COALESCE(?, full_name),
        email = COALESCE(?, email),
        password = COALESCE(?, password),
        clinic_id = COALESCE(?, clinic_id),
        role_id = COALESCE(?, role_id)
      WHERE id = ?`,
      [full_name, email, hashedPassword, clinic_id, role_id, req.params.id]
    );

    if (result.affectedRows === 0) {
      throw new APIError(404, "User not found or not updated");
    }

    // Fetch the updated user details
    const [updatedUserRows] = await pool.execute(
      `SELECT id, full_name, email, clinic_id, role_id, is_online FROM users WHERE id = ?`,
      [req.params.id]
    );

    const updatedUser = updatedUserRows[0];
    if (!updatedUser) {
      throw new APIError(404, "User not found after update");
    }

    APIResponse(res, updatedUser, "User updated successfully");
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw handleMySQLError(error, "updating users");
  }
});

export const deleteUser = asyncHandler(async (req, res) => {
  try {
    const [result] = await pool.execute("DELETE FROM users WHERE id = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      throw new APIError(404, "User not found or already deleted");
    }
    APIResponse(res, { id: req.params.id }, "User deleted successfully");
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw handleMySQLError(error, "deleting users");
  }
});
