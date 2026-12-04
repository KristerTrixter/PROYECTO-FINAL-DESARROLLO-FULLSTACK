const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const conectarDB = require('../config/db');
const Usuario = require('../models/Usuario');
const Vehiculo = require('../models/Vehiculo');

async function ejecutarSeed() {
  try {
    await conectarDB();

    const cuentasDemo = [
      { username: 'admin', password: 'Admin123!', rol: 'admin' },
      { username: 'usuario', password: 'Usuario123!', rol: 'usuario' }
    ];

    let adminDoc = null;

    for (const cuenta of cuentasDemo) {
      let existe = await Usuario.findOne({ username: cuenta.username });
      if (!existe) {
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(cuenta.password, salt);
        existe = await Usuario.create({
          username: cuenta.username,
          password: passwordHash,
          rol: cuenta.rol
        });
        console.log(`Usuario creado: ${cuenta.username} (${cuenta.rol})`);
      } else {
        console.log(`Usuario ya existente: ${cuenta.username} (${existe.rol})`);
      }
      if (cuenta.rol === 'admin') adminDoc = existe;
    }

    const totalVehiculos = await Vehiculo.countDocuments();
    if (totalVehiculos === 0) {
      await Vehiculo.insertMany([
        { marca: 'Toyota', modelo: 'Corolla', anio: 2025, precio: 24500, color: 'Blanco', categoria: 'Sedán', disponible: true, creadoPor: adminDoc?._id },
        { marca: 'Honda', modelo: 'CR-V', anio: 2024, precio: 33200, color: 'Gris', categoria: 'SUV', disponible: true, creadoPor: adminDoc?._id },
        { marca: 'Ford', modelo: 'Ranger', anio: 2025, precio: 38900, color: 'Azul', categoria: 'Pickup', disponible: true, creadoPor: adminDoc?._id },
        { marca: 'Mazda', modelo: 'Mazda 3', anio: 2024, precio: 25800, color: 'Rojo', categoria: 'Hatchback', disponible: true, creadoPor: adminDoc?._id },
        { marca: 'Chevrolet', modelo: 'Camaro', anio: 2023, precio: 42000, color: 'Negro', categoria: 'Deportivo', disponible: false, creadoPor: adminDoc?._id }
      ]);
      console.log('5 vehículos iniciales cargados en MongoDB.');
    }

    console.log('Seed completado correctamente.');
  } catch (error) {
    console.error('Error al ejecutar seed:', error.message);
  } finally {
    await mongoose.connection.close();
  }
}

ejecutarSeed();