import express from 'express';
import { isAuthenticatedUser, isAuthorizedRoles } from "../middlewares/auth.middleware.js";
import { createClinic, deleteClinic, getClinic, getClinics, updateClinic } from '../controllers/clinic.controller.js';

const router = express.Router();

router.get('/', isAuthenticatedUser, getClinics);
router.get('/:id', isAuthenticatedUser, getClinic);
router.post('/', isAuthenticatedUser, createClinic);
router.put('/:id', isAuthenticatedUser, updateClinic);
router.delete('/:id', isAuthenticatedUser, deleteClinic);

export default router;