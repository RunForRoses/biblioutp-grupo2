import jwt from 'jsonwebtoken';
const SECRET = process.env.JWT_SECRET || 'clave_secreta_proyecto';

export const registrarPeticion = (req, res, next) => {
  const inicio = Date.now();
  res.on('finish', () => {
    const duracion = Date.now() - inicio;
    console.log(`[${req.method}] ${req.originalUrl} - ${res.statusCode} (${duracion}ms)`);
  });
  next();
};

export const verificarToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ mensaje: 'Token no proporcionado o formato inválido' });
  }
  const token = authHeader.split(' ')[1];
  try {
    req.usuario = jwt.verify(token, SECRET); // Contiene { id, rol }
    next();
  } catch (error) {
    return res.status(401).json({ mensaje: 'Token inválido o expirado' });
  }
};

export const soloAdmin = (req, res, next) => {
  if (req.usuario?.rol !== 'admin') {
    return res.status(403).json({ mensaje: 'Acceso denegado: se requiere rol admin' });
  }
  next();
};
