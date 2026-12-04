const mongoose = require('mongoose');
const env = require('./env');

async function conectarDB() {
  if (!env.mongoUri) {
    throw new Error('La variable de entorno MONGO_URI no está definida en .env');
  }

  try {
    const conexion = await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 10000
    });
    console.log(`MongoDB conectado correctamente: ${conexion.connection.host}`);
    return conexion;
  } catch (error) {
    console.error('Error al conectar con MongoDB Atlas:', error.message);
    throw error;
  }
}

module.exports = conectarDB;
