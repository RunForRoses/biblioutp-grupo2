import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { registrarPeticion } from './middlewares/authMiddleware.js';
import { errorHandler } from './middlewares/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import librosRoutes from './routes/librosRoutes.js';
import prestamosRoutes from './routes/prestamosRoutes.js';
import estadisticasRoutes from './routes/estadisticasRoutes.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globales
app.use(cors());
app.use(express.json());
app.use(registrarPeticion);

// Rutas del API
app.use('/auth', authRoutes);
app.use('/libros', librosRoutes);
app.use('/prestamos', prestamosRoutes);
app.use('/estadisticas', estadisticasRoutes);

// Manejador de errores centralizado
app.use(errorHandler);

// Inicio del servidor
app.listen(PORT, () => {
  console.log(`API Express escuchando en http://localhost:${PORT}`);
});
