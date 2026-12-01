const mongoose = require('mongoose');
const pedidoSchema = new mongoose.Schema({
    cuenta: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Cuenta',
        required: true
    },
    mesa: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Mesa',
        required: true
    },
    platos: {
        type: [{
            platoId: {
                type: mongoose.Schema.Types.ObjectId,
                required: true
            },
            nombre: {
                type: String,
                required: true
            },
            seccion: {
                type: String,
                enum: ['carta', 'menu-del-dia'],
                required: true
            },
            cantidad: {
                type: Number,
                required: true,
                min: 1
            },
            precio: {
                type: Number,
                required: true,
                min: 0
            },
            subtotal: {
                type: Number,
                required: true,
                min: 0
            }
        }],
        validate: {
            validator: function(platos) {
                return platos.length > 0;
            },
            message: 'El pedido debe contener al menos un plato'
        }
    },
    total: {
        type: Number,
        required: true,
        min: 0
    },
    estado: {
        type: String,
        enum: [
            'Pendiente',
            'En preparación',
            'Listo',
            'Entregado'
        ],
        default: 'Pendiente'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Pedido', pedidoSchema);
