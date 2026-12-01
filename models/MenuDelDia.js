const mongoose = require('mongoose');
const menuDelDiaSchema = new mongoose.Schema({
    fecha: {
        type: Date,
        required: true
    },
    platos: {
        type: [{
            nombre: {
                type: String,
                required: true
            },
            descripcion: String,
            precio: {
                type: Number,
                required: true
            },
            imagen: String,
            disponible: {
                type: Boolean,
                default: true
            }
        }],
        validate: {
            validator: function(platos) {
                return platos.length === 4;
            },
            message: 'El menú del día debe tener exactamente 4 platos'
        }
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('MenuDelDia', menuDelDiaSchema);
