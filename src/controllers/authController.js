const bcrypt = require('bcryptjs');
const Usuario = require('../models/Usuario');
const { generarToken } = require('../middlewares/authMiddleware');

// POST /api/auth/registro
async function registrarUsuario(req, res, next) {
  try {
    const username = req.body.username?.trim();
    const password = req.body.password;

    if (!username || username.length < 3) {
      return res.status(400).json({
        ok: false,
        mensaje: 'El nombre de usuario es obligatorio y debe tener al menos 3 caracteres'
      });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({
        ok: false,
        mensaje: 'La contraseña es obligatoria y debe tener al menos 6 caracteres'
      });
    }

    const existente = await Usuario.findOne({ username });
    if (existente) {
      return res.status(409).json({
        ok: false,
        mensaje: 'El nombre de usuario ya está registrado'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // El registro público siempre asigna el rol estándar 'usuario'
    const nuevoUsuario = await Usuario.create({
      username,
      password: passwordHash,
      rol: 'usuario'
    });

    res.status(201).json({
      ok: true,
      mensaje: 'Usuario registrado correctamente',
      usuario: nuevoUsuario
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/login
async function iniciarSesion(req, res, next) {
  try {
    const username = req.body.username?.trim();
    const password = req.body.password;

    if (!username || !password) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Debes proporcionar usuario y contraseña'
      });
    }

    const usuario = await Usuario.findOne({ username });
    if (!usuario) {
      return res.status(401).json({
        ok: false,
        mensaje: 'Credenciales inválidas'
      });
    }

    const passwordValido = await bcrypt.compare(password, usuario.password);
    if (!passwordValido) {
      return res.status(401).json({
        ok: false,
        mensaje: 'Credenciales inválidas'
      });
    }

    const token = generarToken(usuario);

    res.status(200).json({
      ok: true,
      mensaje: 'Inicio de sesión exitoso',
      token,
      username: usuario.username,
      rol: usuario.rol
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/perfil (valida identidad con JWT)
async function obtenerPerfil(req, res, next) {
  try {
    const usuario = await Usuario.findById(req.usuario.id);
    if (!usuario) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Usuario no encontrado'
      });
    }

    res.status(200).json({
      ok: true,
      usuario
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/logout
function cerrarSesion(req, res) {
  res.status(200).json({
    ok: true,
    mensaje: 'Sesión cerrada correctamente'
  });
}

module.exports = {
  registrarUsuario,
  iniciarSesion,
  obtenerPerfil,
  cerrarSesion
};