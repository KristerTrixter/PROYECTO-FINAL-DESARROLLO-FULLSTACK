const Vehiculo = require('../models/Vehiculo');
require('../models/Usuario');

// READ (todos, con filtros opcionales y paginación)
async function obtenerVehiculos(req, res, next) {
  try {
    const { marca, categoria, disponible, buscar, page = 1, limit = 10 } = req.query;
    const filtro = {};

    if (marca) {
      filtro.marca = { $regex: marca, $options: 'i' };
    }
    if (categoria) {
      filtro.categoria = categoria;
    }
    if (disponible !== undefined && disponible !== '') {
      filtro.disponible = disponible === 'true';
    }
    if (buscar) {
      filtro.$or = [
        { marca: { $regex: buscar, $options: 'i' } },
        { modelo: { $regex: buscar, $options: 'i' } },
        { color: { $regex: buscar, $options: 'i' } }
      ];
    }

    const paginaActual = Math.max(1, parseInt(page, 10) || 1);
    const limitePorPagina = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const saltar = (paginaActual - 1) * limitePorPagina;

    const [vehiculos, total] = await Promise.all([
      Vehiculo.find(filtro)
        .populate('creadoPor', 'username rol')
        .sort({ createdAt: -1 })
        .skip(saltar)
        .limit(limitePorPagina),
      Vehiculo.countDocuments(filtro)
    ]);

    res.status(200).json({
      ok: true,
      total,
      pagina: paginaActual,
      totalPaginas: Math.ceil(total / limitePorPagina) || 1,
      vehiculos
    });
  } catch (error) {
    next(error);
  }
}

// READ (por ID)
async function obtenerVehiculoPorId(req, res, next) {
  try {
    const vehiculo = await Vehiculo.findById(req.params.id).populate('creadoPor', 'username rol');

    if (!vehiculo) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Vehículo no encontrado'
      });
    }

    res.status(200).json({ ok: true, vehiculo });
  } catch (error) {
    next(error);
  }
}

// CREATE
async function crearVehiculo(req, res, next) {
  try {
    const { marca, modelo, anio, precio, color, categoria, disponible } = req.body;

    const nuevoVehiculo = await Vehiculo.create({
      marca,
      modelo,
      anio,
      precio,
      color,
      categoria,
      disponible,
      creadoPor: req.usuario ? req.usuario.id : null
    });

    res.status(201).json({
      ok: true,
      mensaje: 'Vehículo registrado correctamente',
      vehiculo: nuevoVehiculo
    });
  } catch (error) {
    next(error);
  }
}

// UPDATE
async function actualizarVehiculo(req, res, next) {
  try {
    const { marca, modelo, anio, precio, color, categoria, disponible } = req.body;

    const vehiculoActualizado = await Vehiculo.findByIdAndUpdate(
      req.params.id,
      { marca, modelo, anio, precio, color, categoria, disponible },
      { returnDocument: 'after', runValidators: true }
    );

    if (!vehiculoActualizado) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Vehículo no encontrado para actualizar'
      });
    }

    res.status(200).json({
      ok: true,
      mensaje: 'Vehículo actualizado correctamente',
      vehiculo: vehiculoActualizado
    });
  } catch (error) {
    next(error);
  }
}

// DELETE
async function eliminarVehiculo(req, res, next) {
  try {
    const vehiculoEliminado = await Vehiculo.findByIdAndDelete(req.params.id);

    if (!vehiculoEliminado) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Vehículo no encontrado para eliminar'
      });
    }

    res.status(200).json({
      ok: true,
      mensaje: 'Vehículo eliminado correctamente',
      vehiculo: vehiculoEliminado
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  obtenerVehiculos,
  obtenerVehiculoPorId,
  crearVehiculo,
  actualizarVehiculo,
  eliminarVehiculo
};