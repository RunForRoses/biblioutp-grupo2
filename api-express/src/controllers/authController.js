import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { leerDB } from '../data/dbService.js';

const SECRET = process.env.JWT_SECRET || 'clave_secreta_proyecto';

export const login = async (req, res, next) => {
  try {
    const { identificador, email, password } = req.body;
    const datoLogin = identificador || email;

    const db = await leerDB();
    
    // Busca coincidencia por correo O por código/usuario en db.json
    const usuario = db.usuarios.find(
      u => u.email === datoLogin || u.correo === datoLogin || u.codigo === datoLogin
    );

    if (!usuario || !bcrypt.compareSync(password, usuario.password)) {
      return res.status(401).json({ mensaje: 'Credenciales incorrectas' });
    }

    const token = jwt.sign(
      { id: usuario.id, rol: usuario.rol },
      SECRET,
      { expiresIn: '2h' }
    );

    res.json({
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        rol: usuario.rol
      }
    });
  } catch (error) {
    next(error);
  }
};
