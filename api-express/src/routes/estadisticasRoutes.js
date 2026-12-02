import { Router } from 'express';
import { obtenerEstadisticas } from '../controllers/estadisticasController.js';
import { verificarToken, soloAdmin } from '../middlewares/authMiddleware.js';

const router = Router();

// Ruta protegida de estadísticas
router.get('/', verificarToken, soloAdmin, obtenerEstadisticas);

export default router;
