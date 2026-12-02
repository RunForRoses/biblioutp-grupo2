import axios from 'axios';

// Instancia base de Axios
const axiosClient = axios.create({
  baseURL: 'http://localhost:3000',
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor de petición
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('biblio_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor de respuesta
const MENSAJES_ERROR = {
  400: 'Datos de préstamo inválidos. Verifica la información.',
  401: 'Tu sesión expiró o no estás autenticado.',
  403: 'No tienes permisos para realizar esta acción.',
  404: 'El recurso o préstamo no fue encontrado.',
  409: 'Este libro ya tiene un préstamo activo o alcanzaste el límite.',
};

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const mensajeServidor = error.response?.data?.mensaje || error.response?.data?.error;
    const mensaje = mensajeServidor || MENSAJES_ERROR[status] || 'Ocurrió un error inesperado de conexión.';
    return Promise.reject(new Error(mensaje));
  }
);

export default axiosClient;
