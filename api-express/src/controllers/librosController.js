import { leerDB, guardarDB } from '../data/dbService.js';

// Validador de campos del libro
function validarLibro(body) {
  const errores = [];
  const cap = Number(body.capacidad);

  if (!body.nombre?.trim()) errores.push('El nombre es obligatorio.');
  if (!body.sede?.trim()) errores.push('La sede es obligatoria.');
  if (!Number.isInteger(cap) || cap < 1 || cap > 60) errores.push('La capacidad debe ser entre 1 y 60.');
  if (!['disponible', 'agotado'].includes(body.estado)) errores.push('Estado inválido.');

  return errores;
}

// Listado y filtro de libros
export const listarLibros = async (req, res, next) => {
  try {
    const db = await leerDB();
    let libros = db.libros;

    if (req.query.sede) {
      libros = libros.filter((l) => l.sede.toLowerCase() === String(req.query.sede).toLowerCase());
    }
    if (req.query.q) {
      const texto = String(req.query.q).toLowerCase();
      libros = libros.filter((l) => l.nombre.toLowerCase().includes(texto));
    }

    res.json(libros);
  } catch (error) {
    next(error);
  }
};

// Detalle de libro por ID
export const obtenerLibro = async (req, res, next) => {
  try {
    const db = await leerDB();
    const libro = db.libros.find((l) => l.id === Number(req.params.id));
    if (!libro) return res.status(404).json({ mensaje: 'Libro no encontrado.' });
    res.json(libro);
  } catch (error) {
    next(error);
  }
};

// Creación de libro
export const crearLibro = async (req, res, next) => {
  try {
    const errores = validarLibro(req.body);
    if (errores.length > 0) return res.status(400).json({ mensaje: errores[0], errores });

    const db = await leerDB();
    const nuevoId = db.libros.reduce((max, l) => Math.max(max, Number(l.id) || 0), 0) + 1;
    const nuevoLibro = {
      id: nuevoId,
      nombre: req.body.nombre.trim(),
      sede: req.body.sede.trim(),
      capacidad: Number(req.body.capacidad),
      formatos: Array.isArray(req.body.formatos) ? req.body.formatos : ['Físico'],
      estado: req.body.estado,
    };

    db.libros.push(nuevoLibro);
    await guardarDB(db);
    res.status(201).json(nuevoLibro);
  } catch (error) {
    next(error);
  }
};

// Actualización de libro
export const actualizarLibro = async (req, res, next) => {
  try {
    const errores = validarLibro(req.body);
    if (errores.length > 0) return res.status(400).json({ mensaje: errores[0], errores });

    const db = await leerDB();
    const idx = db.libros.findIndex((l) => l.id === Number(req.params.id));
    if (idx === -1) return res.status(404).json({ mensaje: 'Libro no encontrado.' });

    db.libros[idx] = {
      ...db.libros[idx],
      nombre: req.body.nombre.trim(),
      sede: req.body.sede.trim(),
      capacidad: Number(req.body.capacidad),
      formatos: Array.isArray(req.body.formatos) ? req.body.formatos : db.libros[idx].formatos,
      estado: req.body.estado,
    };

    await guardarDB(db);
    res.json(db.libros[idx]);
  } catch (error) {
    next(error);
  }
};

// Eliminación de libro
export const eliminarLibro = async (req, res, next) => {
  try {
    const db = await leerDB();
    const existe = db.libros.some((l) => l.id === Number(req.params.id));
    if (!existe) return res.status(404).json({ mensaje: 'Libro no encontrado.' });

    db.libros = db.libros.filter((l) => l.id !== Number(req.params.id));
    await guardarDB(db);
    res.json({ mensaje: 'Libro eliminado correctamente.' });
  } catch (error) {
    next(error);
  }
};
