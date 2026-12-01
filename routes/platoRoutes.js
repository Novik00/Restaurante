const express = require('express');
const router = express.Router();
const Plato = require('../models/Plato');
const verificarAdmin = require('../middleware/authAdmin');

router.post('/', verificarAdmin, async (req, res) => {
    try {
        const nuevoPlato = new Plato(req.body);

        await nuevoPlato.save();

        res.status(201).json({
            mensaje: 'Plato registrado correctamente',
            plato: nuevoPlato
        });

    } catch (error) {
        res.status(400).json({
            mensaje: 'Error al registrar el plato',
            error: error.message
        });
    }
});

router.get('/', async (req, res) => {
    try {
        const platos = await Plato.find();

        res.json({
            mensaje: 'Platos obtenidos correctamente',
            total: platos.length,
            platos: platos
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener los platos',
            error: error.message
        });
    }
});

router.put('/:id/disponibilidad', verificarAdmin, async (req, res) => {
    try {
        const { disponible } = req.body;

        if (typeof disponible !== 'boolean') {
            return res.status(400).json({
                mensaje: 'El campo disponible debe ser true o false'
            });
        }

        const plato = await Plato.findByIdAndUpdate(
            req.params.id,
            { disponible },
            { new: true, runValidators: true }
        );

        if (!plato) {
            return res.status(404).json({
                mensaje: 'Plato no encontrado'
            });
        }

        res.json({
            mensaje: 'Disponibilidad actualizada correctamente',
            plato: plato
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al actualizar disponibilidad',
            error: error.message
        });
    }
});

module.exports = router;
