import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { leerDB } from '../data/dbService.js';

const SECRET = process.env.JWT_SECRET || 'clave_secreta_proyecto';

// Inicio de sesión con JWT
export const login = async (req, res, next) => {
  try {
    const { identificador, email, correo, codigo, password } = req.body;
    const datoLogin = (identificador || email || correo || codigo || '').trim().toLowerCase();
    const db = await leerDB();

    // Búsqueda de usuario
    const usuario = db.usuarios.find(
      (u) =>
        u.email?.toLowerCase() === datoLogin ||
        u.correo?.toLowerCase() === datoLogin ||
        u.codigo?.toLowerCase() === datoLogin
    );

    // Validación de contraseña encriptada
    if (!usuario || !bcrypt.compareSync(password, usuario.password)) {
      return res.status(401).json({ mensaje: 'Credenciales incorrectas' });
    }

    // Generación de token JWT
    const token = jwt.sign({ id: usuario.id, rol: usuario.rol }, SECRET, { expiresIn: '2h' });

    res.json({
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        codigo: usuario.codigo,
        rol: usuario.rol
      }
    });
  } catch (error) {
    next(error);
  }
};
