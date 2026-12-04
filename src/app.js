const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const authRoutes = require('./routes/authRoutes');
const vehiculoRoutes = require('./routes/vehiculoRoutes');
const externoRoutes = require('./routes/externoRoutes');
const { rutaNoEncontrada, manejadorErrores } = require('./middlewares/errorMiddleware');

const app = express();

// Seguridad, logs y parseo de peticiones
app.use(helmet({ contentSecurityPolicy: false }));
app.use(morgan('dev'));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos del frontend
app.use(express.static(path.join(__dirname, '..', 'public')));

// Ruta de verificación del servidor
app.get('/api/estado', (req, res) => {
  res.status(200).json({
    ok: true,
    proyecto: 'AutoGest - API RESTful',
    mensaje: 'Servidor Node.js y Express.js funcionando correctamente'
  });
});

// Rutas de la API
app.use('/api/vehiculos', vehiculoRoutes);
app.use('/api/auth', authRoutes)
app.use('/api/externo', externoRoutes);

// Middlewares de manejo de rutas inexistentes y errores (siempre al final)
app.use('/api', rutaNoEncontrada);
app.use(manejadorErrores);

module.exports = app;