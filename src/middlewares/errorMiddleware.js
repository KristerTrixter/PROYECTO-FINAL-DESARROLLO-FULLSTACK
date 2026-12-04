function rutaNoEncontrada(req, res) {
  res.status(404).json({
    ok: false,
    mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}`
  });
}

function manejadorErrores(err, req, res, _next) {
  // JSON mal formado en el body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      ok: false,
      mensaje: 'El cuerpo de la solicitud contiene JSON inválido'
    });
  }

  // Errores de validación de Mongoose
  if (err.name === 'ValidationError') {
    const errores = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      ok: false,
      mensaje: 'Error de validación en la base de datos',
      errores
    });
  }

  // ID inválido de MongoDB
  if (err.name === 'CastError') {
    return res.status(400).json({
      ok: false,
      mensaje: 'Identificador inválido'
    });
  }

  // Clave duplicada (ej. username ya registrado)
  if (err.code === 11000) {
    const campo = Object.keys(err.keyValue || {})[0] || 'campo';
    return res.status(409).json({
      ok: false,
      mensaje: `Ya existe un registro con ese ${campo}`
    });
  }

  console.error('Error interno del servidor:', err.message);

  res.status(err.statusCode || 500).json({
    ok: false,
    mensaje: err.message || 'Error interno del servidor'
  });
}

module.exports = {
  rutaNoEncontrada,
  manejadorErrores
};