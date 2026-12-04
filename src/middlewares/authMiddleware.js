const jwt = require('jsonwebtoken');
const env = require('../config/env');

function generarToken(usuario) {
  if (!env.jwtSecret) {
    throw new Error('La variable de entorno JWT_SECRET no está configurada');
  }

  return jwt.sign(
    {
      id: usuario._id,
      username: usuario.username,
      rol: usuario.rol
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

function verificarToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      ok: false,
      mensaje: 'Acceso denegado: token no proporcionado'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.usuario = payload;
    next();
  } catch (error) {
    return res.status(401).json({
      ok: false,
      mensaje: 'Token inválido o expirado'
    });
  }
}

module.exports = {
  generarToken,
  verificarToken
};