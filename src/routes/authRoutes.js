const express = require('express');
const {
  registrarUsuario,
  iniciarSesion,
  obtenerPerfil,
  cerrarSesion
} = require('../controllers/authController');
const { verificarToken } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/registro', registrarUsuario);
router.post('/login', iniciarSesion);
router.get('/perfil', verificarToken, obtenerPerfil);
router.post('/logout', verificarToken, cerrarSesion);

module.exports = router;