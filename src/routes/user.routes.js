import express from 'express';
import { isAuthenticatedUser } from "../middlewares/auth.middleware.js"
import { deleteUser, getUser, getUsers, loginUser, logoutUser, registerUser, updateUser } from '../controllers/user.controller.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/logout', isAuthenticatedUser, logoutUser);
router.get('/', isAuthenticatedUser, getUsers);
router.get('/:id', isAuthenticatedUser, getUser);
router.put('/:id', isAuthenticatedUser, updateUser);
router.delete('/:id', isAuthenticatedUser, deleteUser);

export default router;