import express from 'express';
import { isAuthenticatedUser, isAuthorizedRoles } from "../middlewares/auth.middleware.js"
import { createRole, deleteRole, getRole, getRoles, updateRole } from '../controllers/role.controller.js';

const router = express.Router();

router.get('/', isAuthenticatedUser, getRoles);
router.get('/:id', isAuthenticatedUser, getRole);
router.post('/', isAuthenticatedUser, isAuthorizedRoles("Super Admin"), createRole);
router.put('/:id', isAuthenticatedUser, updateRole);
router.delete('/:id', isAuthenticatedUser, deleteRole);

export default router;