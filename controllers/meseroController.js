const Mesero = require('../models/Mesero');
const Pedido = require('../models/Pedido');

const obtenerPedidosMesero = async (req, res) => {
    try {
        const { id } = req.params;

        const mesero = await Mesero.findById(id);

        if (!mesero || !mesero.activo) {
            return res.status(404).json({
                mensaje: 'Mesero no encontrado o inactivo'
            });
        }

        const pedidos = await Pedido.find({
            mesa: { $in: mesero.mesasAsignadas }
        })
        .populate('mesa', 'codigo piso numero')
        .populate('cuenta')
        .sort({ createdAt: -1 });

        res.json({
            mensaje: 'Pedidos del mesero obtenidos correctamente',
            mesero: `${mesero.nombre} ${mesero.apellido}`,
            total: pedidos.length,
            pedidos
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener los pedidos del mesero',
            error: error.message
        });
    }
};

const obtenerPedidosListos = async (req, res) => {
    try {
        const { id } = req.params;

        const mesero = await Mesero.findById(id);

        if (!mesero || !mesero.activo) {
            return res.status(404).json({
                mensaje: 'Mesero no encontrado o inactivo'
            });
        }

        const pedidos = await Pedido.find({
            mesa: { $in: mesero.mesasAsignadas },
            estado: 'Listo'
        })
        .populate('mesa', 'codigo piso numero')
        .sort({ createdAt: -1 });

        res.json({
            mensaje: 'Pedidos listos obtenidos correctamente',
            mesero: `${mesero.nombre} ${mesero.apellido}`,
            total: pedidos.length,
            pedidos
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener los pedidos listos',
            error: error.message
        });
    }
};

const entregarPedido = async (req, res) => {
    try {
        const { id, pedidoId } = req.params;

        const mesero = await Mesero.findById(id);

        if (!mesero || !mesero.activo) {
            return res.status(404).json({
                mensaje: 'Mesero no encontrado o inactivo'
            });
        }

        const pedido = await Pedido.findOne({
            _id: pedidoId,
            mesa: { $in: mesero.mesasAsignadas }
        });

        if (!pedido) {
            return res.status(404).json({
                mensaje: 'Pedido no encontrado en las mesas asignadas al mesero'
            });
        }

        if (pedido.estado !== 'Listo') {
            return res.status(400).json({
                mensaje: 'Solo se pueden entregar pedidos que estén listos'
            });
        }

        pedido.estado = 'Entregado';

        await pedido.save();

        res.json({
            mensaje: 'Pedido marcado como entregado correctamente',
            pedido
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al entregar el pedido',
            error: error.message
        });
    }
};

module.exports = {
    obtenerPedidosMesero,
    obtenerPedidosListos,
    entregarPedido
};
