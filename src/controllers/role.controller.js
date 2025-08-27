import { pool } from "../database/index.js";
import { APIError } from "../utils/APIError.js";
import { handleMySQLError } from "../utils/handleMySQLError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { APIResponse } from "../utils/APIResponse.js";
import Joi from "joi";

const roleSchema = Joi.object({
  id: Joi.number().required(),
  name: Joi.string().required(),
});

export const getRoles = asyncHandler(async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT * FROM roles ORDER BY id ASC");
    APIResponse(res, rows, "All roles fetched successfully");
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw handleMySQLError(error, "fetching all roles");
  }
});

export const getRole = asyncHandler(async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT * FROM roles WHERE id = ?", [req.params.id]);

    if (rows.length === 0) {
      throw new APIError(404, "Role not found");
    }

    APIResponse(res, rows[0], "Role fetched successfully");
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw handleMySQLError(error, `fetching role with ID ${req.params.id}`);
  }
});

export const createRole = asyncHandler(async (req, res) => {
  // Validate request body
  const { error } = roleSchema.validate(req.body);
  if (error) throw new APIError(400, error.details[0].message);

  const { name } = req.body;

  try {
    const [result] = await pool.execute("INSERT INTO roles (name) VALUES (?)", [name]);
    APIResponse(res, { id: result.insertId, name }, "Role created successfully", 201);
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw handleMySQLError(error, "Creating role", { field: "Role", value: name });
  }
});

export const updateRole = asyncHandler(async (req, res) => {
  // Validate request body
  const { error } = roleSchema.validate(req.body);
  if (error) throw new APIError(400, error.details[0].message);

  const { id } = req.params;
  const { name } = req.body;

  try {
    const [result] = await pool.execute("UPDATE roles SET name = ? WHERE id = ?", [name, req.params.id]);

    if (result.affectedRows === 0) {
      throw new APIError(404, "Role not found or not updated");
    }

    APIResponse(res, { id: Number(req.params.id), name }, "Role updated successfully");
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw handleMySQLError(error, "Updating role", { field: "Role", value: name });
  }
});

export const deleteRole = asyncHandler(async (req, res) => {
  try {
    const [result] = await pool.execute("DELETE FROM roles WHERE id = ?", [req.params.id]);

    if (result.affectedRows === 0) {
      throw new APIError(404, "Role not found or already deleted");
    }

    APIResponse(res, { id: req.params.id }, "Role deleted successfully");
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw handleMySQLError(error, `Deleting role with ID ${req.params.id}`);
  }
});
