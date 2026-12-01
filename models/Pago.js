const mongoose = require('mongoose');
const pagoSchema = new mongoose.Schema({
    cuenta: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Cuenta',
        required: true
    },
    monto: {
        type: Number,
        required: true,
        min: 0.01
    },
    metodo: {
        type: String,
        enum: ['efectivo', 'yape', 'plin', 'tarjeta'],
        required: true
    },
    estado: {
        type: String,
        enum: ['pendiente', 'confirmado', 'rechazado'],
        default: 'pendiente'
    },
    referencia: {
        type: String
    },
    observacion: {
        type: String
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Pago', pagoSchema);
