import { Router } from 'express';
import {
  listarPrestamos,
  crearPrestamo,
  cambiarEstadoPrestamo,
  cancelarPrestamo,
} from '../controllers/prestamosController.js';
import { verificarToken, soloAdmin } from '../middlewares/authMiddleware.js';

const router = Router();

// Ruta pública de consulta
router.get('/', listarPrestamos);

// Rutas protegidas de usuario autenticado
router.post('/', verificarToken, crearPrestamo);
router.delete('/:id', verificarToken, cancelarPrestamo);

// Ruta protegida de administrador
router.patch('/:id', verificarToken, soloAdmin, cambiarEstadoPrestamo);

export default router;
