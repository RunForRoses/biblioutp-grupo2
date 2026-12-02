// Manejador de errores centralizado
export const errorHandler = (err, req, res, _next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    mensaje: err.message || 'Error interno del servidor',
    errores: err.errores || undefined
  });
};
