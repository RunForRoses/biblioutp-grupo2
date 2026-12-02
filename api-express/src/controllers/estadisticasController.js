import { leerDB } from '../data/dbService.js';
import {
  contarPrestamosPorEstado,
  obtenerSedesUnicas,
  rankingLibrosMasPrestados,
} from '../core/estadisticas.js';

// Cálculo de estadísticas globales (core-js)
export const obtenerEstadisticas = async (req, res, next) => {
  try {
    const db = await leerDB();
    res.json({
      totalLibros: db.libros.length,
      totalPrestamos: db.prestamos.length,
      porEstado: contarPrestamosPorEstado(db.prestamos),
      sedes: obtenerSedesUnicas(db.libros),
      ranking: rankingLibrosMasPrestados(db.prestamos, db.libros),
    });
  } catch (error) {
    next(error);
  }
};
