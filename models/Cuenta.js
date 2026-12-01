const mongoose = require('mongoose');
const cuentaSchema = new mongoose.Schema({
    mesa: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Mesa',
        required: true
    },
    estado: {
        type: String,
        enum: ['abierta', 'cerrada'],
        default: 'abierta'
    },
    total: {
        type: Number,
        default: 0,
        min: 0
    },
    totalPagado: {
        type: Number,
        default: 0,
        min: 0
    },
    saldoPendiente: {
        type: Number,
        default: 0,
        min: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Cuenta', cuentaSchema);
