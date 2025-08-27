import express from 'express';
import { getAllSystemLogs, getSystemLogsByUserId } from '../controllers/log.controller.js';

const router = express.Router();

router.get('/', getAllSystemLogs);
router.get('/:id', getSystemLogsByUserId);

export default router;