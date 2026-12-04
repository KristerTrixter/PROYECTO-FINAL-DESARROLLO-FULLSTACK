const mongoose = require('mongoose');

const CATEGORIAS_VALIDAS = ['Sedán', 'SUV', 'Pickup', 'Hatchback', 'Deportivo', 'Otro'];

function validarObjectId(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({
      ok: false,
      mensaje: 'El ID proporcionado no tiene un formato válido'
    });
  }
  next();
}

function validarVehiculo(req, res, next) {
  const { marca, modelo, anio, precio, categoria } = req.body;
  const errores = [];

  if (!marca || typeof marca !== 'string' || marca.trim().length < 2) {
    errores.push('La marca es obligatoria y debe tener al menos 2 caracteres.');
  }

  if (!modelo || typeof modelo !== 'string' || modelo.trim().length < 1) {
    errores.push('El modelo es obligatorio.');
  }

  const anioNum = Number(anio);
  if (!Number.isInteger(anioNum) || anioNum < 1990 || anioNum > 2027) {
    errores.push('El año debe ser un número entero entre 1990 y 2027.');
  }

  const precioNum = Number(precio);
  if (Number.isNaN(precioNum) || precioNum <= 0) {
    errores.push('El precio debe ser un número mayor a 0.');
  }

  if (categoria !== undefined && !CATEGORIAS_VALIDAS.includes(categoria)) {
    errores.push(`La categoría debe ser una de: ${CATEGORIAS_VALIDAS.join(', ')}.`);
  }

  if (errores.length > 0) {
    return res.status(400).json({
      ok: false,
      mensaje: 'Error de validación en los datos del vehículo',
      errores
    });
  }

  next();
}

module.exports = {
  validarObjectId,
  validarVehiculo
};