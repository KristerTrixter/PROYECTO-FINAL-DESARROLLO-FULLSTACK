const express = require('express');
const {
  obtenerVehiculos,
  obtenerVehiculoPorId,
  crearVehiculo,
  actualizarVehiculo,
  eliminarVehiculo
} = require('../controllers/vehiculoController');
const { verificarToken } = require('../middlewares/authMiddleware');
const { requerirRol } = require('../middlewares/rolMiddleware');
const { validarObjectId, validarVehiculo } = require('../middlewares/validacionMiddleware');

const router = express.Router();

// Rutas públicas (lectura del catálogo)
router.get('/', obtenerVehiculos);
router.get('/:id', validarObjectId, obtenerVehiculoPorId);

// Ruta protegida: usuarios autenticados (admin o usuario)
router.post(
  '/',
  verificarToken,
  requerirRol('admin', 'usuario'),
  validarVehiculo,
  crearVehiculo
);

// Rutas restringidas: solo administrador
router.put(
  '/:id',
  verificarToken,
  requerirRol('admin'),
  validarObjectId,
  validarVehiculo,
  actualizarVehiculo
);

router.delete(
  '/:id',
  verificarToken,
  requerirRol('admin'),
  validarObjectId,
  eliminarVehiculo
);

module.exports = router;