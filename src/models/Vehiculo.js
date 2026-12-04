const mongoose = require('mongoose');

const CATEGORIAS_VALIDAS = ['Sedán', 'SUV', 'Pickup', 'Hatchback', 'Deportivo', 'Otro'];

const vehiculoSchema = new mongoose.Schema(
  {
    marca: {
      type: String,
      required: [true, 'La marca es obligatoria'],
      trim: true,
      minlength: [2, 'La marca debe tener al menos 2 caracteres']
    },
    modelo: {
      type: String,
      required: [true, 'El modelo es obligatorio'],
      trim: true,
      minlength: [1, 'El modelo es obligatorio']
    },
    anio: {
      type: Number,
      required: [true, 'El año es obligatorio'],
      min: [1990, 'El año mínimo permitido es 1990'],
      max: [2027, 'El año máximo permitido es 2027']
    },
    precio: {
      type: Number,
      required: [true, 'El precio es obligatorio'],
      min: [1, 'El precio debe ser mayor a 0']
    },
    color: {
      type: String,
      trim: true,
      default: 'No especificado'
    },
    categoria: {
      type: String,
      enum: {
        values: CATEGORIAS_VALIDAS,
        message: `La categoría debe ser una de: ${CATEGORIAS_VALIDAS.join(', ')}`
      },
      default: 'Sedán'
    },
    disponible: {
      type: Boolean,
      default: true
    },
    creadoPor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      default: null
    }
  },
  {
    timestamps: true
  }
);

vehiculoSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Vehiculo', vehiculoSchema);