const Cuenta = require('../models/Cuenta');
const Pago = require('../models/Pago');

const obtenerCuentasAbiertas = async (req, res) => {
    try {
        const cuentas = await Cuenta.find({
            estado: 'abierta'
        })
        .populate('mesa', 'codigo piso numero estado')
        .sort({ createdAt: -1 });

        res.json({
            mensaje: 'Cuentas abiertas obtenidas correctamente',
            total: cuentas.length,
            cuentas
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener las cuentas abiertas',
            error: error.message
        });
    }
};

const obtenerHistorialPagos = async (req, res) => {
    try {
        const pagos = await Pago.find()
            .populate({
                path: 'cuenta',
                populate: {
                    path: 'mesa',
                    select: 'codigo piso numero'
                }
            })
            .sort({ createdAt: -1 });

        res.json({
            mensaje: 'Historial de pagos obtenido correctamente',
            total: pagos.length,
            pagos
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener el historial de pagos',
            error: error.message
        });
    }
};

module.exports = {
    obtenerCuentasAbiertas,
    obtenerHistorialPagos
};
