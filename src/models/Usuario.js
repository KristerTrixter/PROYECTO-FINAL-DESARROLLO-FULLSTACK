const mongoose = require('mongoose');

const usuarioSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'El nombre de usuario es obligatorio'],
      unique: true,
      trim: true,
      minlength: [3, 'El usuario debe tener al menos 3 caracteres'],
      maxlength: [30, 'El usuario no puede superar 30 caracteres']
    },
    password: {
      type: String,
      required: [true, 'La contraseña es obligatoria'],
      minlength: [6, 'La contraseña debe tener al menos 6 caracteres']
    },
    rol: {
      type: String,
      enum: {
        values: ['admin', 'usuario'],
        message: 'El rol debe ser "admin" o "usuario"'
      },
      default: 'usuario'
    }
  },
  {
    timestamps: true
  }
);

// Nunca exponer el hash de la contraseña en respuestas JSON
usuarioSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Usuario', usuarioSchema);