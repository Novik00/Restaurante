const express = require('express');
const router = express.Router();
const Mesa = require('../models/Mesa');

router.get('/', async (req, res) => {
    try {
        const mesas = await Mesa.find().sort({ piso: 1, numero: 1 });

        res.json({
            mensaje: 'Mesas obtenidas correctamente',
            total: mesas.length,
            mesas: mesas
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener las mesas',
            error: error.message
        });
    }
});

router.put('/:codigo/estado', async (req, res) => {
    try {
        const { estado } = req.body;

        const estadosPermitidos = [
            'disponible',
            'ocupada',
            'reservada'
        ];

        if (!estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensaje: 'Estado no válido'
            });
        }

        const mesa = await Mesa.findOneAndUpdate(
            { codigo: req.params.codigo },
            { estado: estado },
            { new: true, runValidators: true }
        );

        if (!mesa) {
            return res.status(404).json({
                mensaje: 'Mesa no encontrada'
            });
        }

        res.json({
            mensaje: 'Estado actualizado correctamente',
            mesa: mesa
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al actualizar la mesa',
            error: error.message
        });
    }
});


module.exports = router;
