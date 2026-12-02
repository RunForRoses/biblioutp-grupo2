import { Router } from 'express';
import { login } from '../controllers/authController.js';

const router = Router();

// Ruta pública de autenticación
router.post('/login', login);

export default router;
