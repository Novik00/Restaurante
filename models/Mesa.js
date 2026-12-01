const mongoose = require('mongoose');
const mesaSchema = new mongoose.Schema({

    codigo: {
        type: String,
        required: true,
        unique: true
    },

    piso: {
        type: Number,
        required: true
    },

    numero: {
        type: Number,
        required: true
    },

    estado: {
        type: String,
        enum: ['disponible', 'ocupada', 'reservada'],
        default: 'disponible'
    },

    qr: {
        type: String,
        required: true
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Mesa', mesaSchema);