import { Router } from 'express';
import {
  listarLibros,
  obtenerLibro,
  crearLibro,
  actualizarLibro,
  eliminarLibro,
} from '../controllers/librosController.js';
import { verificarToken, soloAdmin } from '../middlewares/authMiddleware.js';

const router = Router();

// Rutas públicas de consulta
router.get('/', listarLibros);
router.get('/:id', obtenerLibro);

// Rutas protegidas de administrador
router.post('/', verificarToken, soloAdmin, crearLibro);
router.put('/:id', verificarToken, soloAdmin, actualizarLibro);
router.delete('/:id', verificarToken, soloAdmin, eliminarLibro);

export default router;
