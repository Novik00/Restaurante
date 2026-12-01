const express = require('express');
const router = express.Router();

const Mesero = require('../models/Mesero');
const Mesa = require('../models/Mesa');
const bcrypt = require('bcryptjs');

const {obtenerPedidosMesero,obtenerPedidosListos,entregarPedido} = require('../controllers/meseroController');
const {iniciarSesionMesero} = require('../controllers/authMeseroController');
const verificarMesero = require('../middleware/authMesero');

router.post('/', async (req, res) => {
    try {
        const { nombre, apellido, usuario, password, mesasAsignadas } = req.body;

        if (!nombre || !apellido || !usuario || !password) {
            return res.status(400).json({
                mensaje: 'Todos los datos del mesero son obligatorios'
            });
        }

        if (!Array.isArray(mesasAsignadas) || mesasAsignadas.length !== 3) {
            return res.status(400).json({
                mensaje: 'Debes asignar exactamente 3 mesas al mesero'
            });
        }

        const codigosUnicos = [...new Set(mesasAsignadas)];

        if (codigosUnicos.length !== 3) {
            return res.status(400).json({
                mensaje: 'No puedes asignar la misma mesa más de una vez'
            });
        }

        const usuarioExiste = await Mesero.findOne({ usuario });

        if (usuarioExiste) {
            return res.status(400).json({
                mensaje: 'El nombre de usuario ya está registrado'
            });
        }

        const mesas = await Mesa.find({
            codigo: { $in: codigosUnicos }
        });

        if (mesas.length !== 3) {
            return res.status(404).json({
                mensaje: 'Una o más mesas no existen'
            });
        }

        const mesasOcupadas = await Mesero.find({
            activo: true,
            mesasAsignadas: { $in: mesas.map(mesa => mesa._id) }
        });

        if (mesasOcupadas.length > 0) {
            return res.status(400).json({
                mensaje: 'Una o más mesas ya están asignadas a otro mesero'
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const nuevoMesero = new Mesero({
            nombre,
            apellido,
            usuario,
            password: passwordHash,
            mesasAsignadas: mesas.map(mesa => mesa._id)
        });

        await nuevoMesero.save();

        const meseroRegistrado = await Mesero.findById(nuevoMesero._id)
            .populate('mesasAsignadas');

        res.status(201).json({
            mensaje: 'Mesero registrado correctamente',
            mesero: meseroRegistrado
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al registrar el mesero',
            error: error.message
        });
    }
});

router.get('/', async (req, res) => {
    try {
        const meseros = await Mesero.find()
            .select('-password')
            .populate('mesasAsignadas');

        res.json({
            mensaje: 'Meseros obtenidos correctamente',
            total: meseros.length,
            meseros
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener los meseros',
            error: error.message
        });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const mesero = await Mesero.findById(req.params.id)
            .select('-password')
            .populate('mesasAsignadas');

        if (!mesero) {
            return res.status(404).json({
                mensaje: 'Mesero no encontrado'
            });
        }

        res.json({
            mensaje: 'Mesero obtenido correctamente',
            mesero
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener el mesero',
            error: error.message
        });
    }
});

router.get('/:id/pedidos', verificarMesero, obtenerPedidosMesero);
router.get('/:id/pedidos/listos', verificarMesero, obtenerPedidosListos);
router.put('/:id/pedidos/:pedidoId/entregar', verificarMesero, entregarPedido);
router.post('/login', iniciarSesionMesero);

module.exports = router;
