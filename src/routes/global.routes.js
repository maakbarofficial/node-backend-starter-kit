import express from 'express';
import { getRoles } from '../controllers/role.controller.js';
import { getClinics } from '../controllers/clinic.controller.js';

const router = express.Router();

router.get('/clinics', getClinics);
router.get('/roles', getRoles);

export default router;