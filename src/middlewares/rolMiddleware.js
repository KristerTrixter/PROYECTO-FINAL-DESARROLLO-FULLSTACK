function requerirRol(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({
        ok: false,
        mensaje: 'No autenticado: debes iniciar sesión primero'
      });
    }

    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        ok: false,
        mensaje: `Acceso prohibido: esta operación requiere rol ${rolesPermitidos.join(' o ')}`
      });
    }

    next();
  };
}

module.exports = { requerirRol };