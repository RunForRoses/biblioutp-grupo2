import { leerDB, guardarDB } from '../data/dbService.js';
import { validarDatosPrestamo, hayCruceDePrestamo } from '../core/validadores.js';

// Listado y filtro de préstamos
export const listarPrestamos = async (req, res, next) => {
  try {
    const db = await leerDB();
    let prestamos = db.prestamos;

    if (req.query.usuarioId) prestamos = prestamos.filter((p) => p.usuarioId === Number(req.query.usuarioId));
    if (req.query.libroId) prestamos = prestamos.filter((p) => p.libroId === Number(req.query.libroId));
    if (req.query.estado) prestamos = prestamos.filter((p) => p.estado === req.query.estado);
    if (req.query.codigo) {
      const cod = String(req.query.codigo).toUpperCase();
      prestamos = prestamos.filter((p) => p.codigo.toUpperCase() === cod);
    }

    res.json(prestamos);
  } catch (error) {
    next(error);
  }
};

// Creación de préstamo
export const crearPrestamo = async (req, res, next) => {
  try {
    const db = await leerDB();
    const usuario = db.usuarios.find((u) => u.id === req.usuario.id);
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado.' });

    // Validador de existencia y stock del libro
    const libroId = Number(req.body.libroId);
    const libro = db.libros.find((l) => l.id === libroId);
    if (!libro) return res.status(404).json({ mensaje: 'Libro no encontrado.' });
    if (libro.estado === 'agotado') return res.status(409).json({ mensaje: 'Este libro se encuentra agotado.' });

    // Validador de límite de 3 préstamos activos
    const activos = db.prestamos.filter(
      (p) => p.usuarioId === usuario.id && (p.estado === 'pendiente' || p.estado === 'aprobada')
    );
    if (activos.length >= 3) {
      return res.status(409).json({ mensaje: 'Has alcanzado el límite máximo de 3 préstamos activos.' });
    }

    // Validador de formato y cruce de horarios (core-js)
    const datosValidar = { ...req.body, libroId, correo: req.body.correo || usuario.correo, codigo: req.body.codigo || usuario.codigo };
    const prestamosActivos = db.prestamos.filter((p) => p.estado !== 'rechazada' && p.estado !== 'devuelto');
    const validacion = validarDatosPrestamo(datosValidar, prestamosActivos);

    if (!validacion.esValido) {
      const esCruce = hayCruceDePrestamo(datosValidar, prestamosActivos);
      return res.status(esCruce ? 409 : 400).json({ mensaje: validacion.errores[0], errores: validacion.errores });
    }

    // Registro del nuevo préstamo
    const nuevoId = db.prestamos.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1;
    const nuevoPrestamo = {
      id: nuevoId,
      codigo: `PRE-${String(nuevoId).padStart(4, '0')}`,
      libroId,
      usuarioId: usuario.id,
      nombreUsuario: usuario.nombre,
      libro: libro.nombre,
      formato: req.body.formato || 'Físico',
      fecha: req.body.fecha,
      horaInicio: req.body.horaInicio,
      horaFin: req.body.horaFin,
      motivo: req.body.motivo || 'Estudio universitario',
      estado: 'pendiente',
      creadoEn: new Date().toISOString(),
    };

    db.prestamos.push(nuevoPrestamo);
    await guardarDB(db);
    res.status(201).json(nuevoPrestamo);
  } catch (error) {
    next(error);
  }
};

// Cambio de estado del préstamo
export const cambiarEstadoPrestamo = async (req, res, next) => {
  try {
    const { estado } = req.body;
    if (!['aprobada', 'rechazada', 'devuelto'].includes(estado)) {
      return res.status(400).json({ mensaje: 'Estado inválido.' });
    }

    const db = await leerDB();
    const prestamo = db.prestamos.find((p) => p.id === Number(req.params.id));
    if (!prestamo) return res.status(404).json({ mensaje: 'Préstamo no encontrado.' });

    prestamo.estado = estado;
    await guardarDB(db);
    res.json(prestamo);
  } catch (error) {
    next(error);
  }
};

// Cancelación de préstamo
export const cancelarPrestamo = async (req, res, next) => {
  try {
    const db = await leerDB();
    const prestamo = db.prestamos.find((p) => p.id === Number(req.params.id));
    if (!prestamo) return res.status(404).json({ mensaje: 'Préstamo no encontrado.' });

    if (req.usuario.rol !== 'admin' && prestamo.usuarioId !== req.usuario.id) {
      return res.status(403).json({ mensaje: 'No puedes cancelar préstamos de otro usuario.' });
    }

    db.prestamos = db.prestamos.filter((p) => p.id !== prestamo.id);
    await guardarDB(db);
    res.json({ mensaje: 'Préstamo cancelado correctamente.' });
  } catch (error) {
    next(error);
  }
};
