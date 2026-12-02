import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);
const API_URL = 'http://localhost:3000';

export function AuthProvider({ children }) {
    // Estado de sesión desde localStorage
    const [usuario, setUsuario] = useState(() => {
        const guardado = localStorage.getItem('biblio_usuario');
        return guardado ? JSON.parse(guardado) : null;
    });

    // Sincronización con localStorage
    useEffect(() => {
        if (usuario) {
            localStorage.setItem('biblio_usuario', JSON.stringify(usuario));
        } else {
            localStorage.removeItem('biblio_usuario');
            localStorage.removeItem('biblio_token');
        }
    }, [usuario]);

    // Inicio de sesión contra Express (POST /auth/login)
    const login = async (codigoOCorreo, password) => {
        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ identificador: codigoOCorreo.trim(), password })
            });

            const data = await response.json();
            if (!response.ok) {
                return { exito: false, mensaje: data.mensaje || data.error || 'Credenciales incorrectas.' };
            }

            // Validación de rol estudiante
            if (data.usuario.rol !== 'estudiante') {
                return {
                    exito: false,
                    esAdmin: true,
                    mensaje: 'Esta cuenta es de Administrador. Ingresa por Angular (puerto 4200).'
                };
            }

            localStorage.setItem('biblio_token', data.token);
            setUsuario(data.usuario);
            return { exito: true, usuario: data.usuario };
        } catch {
            return { exito: false, mensaje: 'Error de conexión con api-express (puerto 3000).' };
        }
    };

    // Cierre de sesión
    const logout = () => {
        localStorage.removeItem('biblio_token');
        setUsuario(null);
    };

    return (
        <AuthContext.Provider value={{ usuario, estaAutenticado: Boolean(usuario), login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe ser utilizado dentro de un AuthProvider');
    }
    return context;
}
