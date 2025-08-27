import { pool } from "../database/index.js";
import { APIError } from "../utils/APIError.js";
import { handleMySQLError } from "../utils/handleMySQLError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { APIResponse } from "../utils/APIResponse.js";
import { systemLogs } from "../utils/systemLogs.js";
import Joi from "joi";

const clinicSchema = Joi.object({
  name: Joi.string().required(),
  code: Joi.string().required(),
  address: Joi.string().required(),
  is_active: Joi.boolean().required(),
});

export const getClinics = asyncHandler(async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT * FROM clinics ORDER BY id ASC");
    await systemLogs({
      req,
      action: "Read all clinics details",
    });
    APIResponse(res, rows, "All clinics fetched successfully");
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw handleMySQLError(error, "fetching all clinics");
  }
});

export const getClinic = asyncHandler(async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT * FROM clinics WHERE id = ?", [req.params.id]);
    if (rows.length === 0) {
      throw new APIError(404, "Clinic not found");
    }
    APIResponse(res, rows[0], "Clinic fetched successfully");
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw handleMySQLError(error, `fetching clinic with ID ${req.params.id}`);
  }
});

export const createClinic = asyncHandler(async (req, res) => {
  // Validate request body
  const { error } = clinicSchema.validate(req.body);
  if (error) throw new APIError(400, error.details[0].message);

  const { name, code, address, is_active } = req.body;

  try {
    const [result] = await pool.execute(
      "INSERT INTO clinics (name, code, address, is_active) VALUES (?, ?, ?, ?)",
      [name, code, address, is_active]
    );
    APIResponse(res, { id: result.insertId, name, code, address, is_active }, "Clinic created successfully", 201);
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw handleMySQLError(error, "Creating clinic", { field: "Clinic", value: code });
  }
});

export const updateClinic = asyncHandler(async (req, res) => {
  // Validate request body
  const { error } = clinicSchema.validate(req.body);
  if (error) throw new APIError(400, error.details[0].message);

  const { name, code, address, is_active } = req.body;

  try {
    const [result] = await pool.execute(
      `UPDATE clinics SET 
        name = COALESCE(?, name), 
        code = COALESCE(?, code), 
        address = COALESCE(?, address), 
        is_active = COALESCE(?, is_active)
       WHERE id = ?`,
      [name, code, address, is_active, req.params.id]
    );

    if (result.affectedRows === 0) {
      throw new APIError(404, "Clinic not found or not updated");
    }

    APIResponse(res, { id: Number(req.params.id), name, code, address, is_active }, "Clinic updated successfully");
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw handleMySQLError(error, "Updating clinic", { field: "Clinic", value: code });
  }
});

export const deleteClinic = asyncHandler(async (req, res) => {
  try {
    const [result] = await pool.execute("DELETE FROM clinics WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      throw new APIError(404, "Clinic not found or already deleted");
    }
    APIResponse(res, { id: req.params.id }, "Clinic deleted successfully");
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw handleMySQLError(error, `Deleting clinic with ID ${req.params.id}`);
  }
});
