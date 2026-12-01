const express = require('express');
const router = express.Router();
const MenuDelDia = require('../models/MenuDelDia');
const verificarAdmin = require('../middleware/authAdmin');

router.post('/', verificarAdmin, async (req, res) => {
    try {
        const nuevoMenu = new MenuDelDia(req.body);

        await nuevoMenu.save();

        res.status(201).json({
            mensaje: 'Menú del día registrado correctamente',
            menu: nuevoMenu
        });

    } catch (error) {
        res.status(400).json({
            mensaje: 'Error al registrar el menú del día',
            error: error.message
        });
    }
});

router.get('/', async (req, res) => {
    try {
        const menus = await MenuDelDia.find().sort({ fecha: -1 });

        res.json({
            mensaje: 'Menús del día obtenidos correctamente',
            total: menus.length,
            menus: menus
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener los menús del día',
            error: error.message
        });
    }
});

router.put('/:menuId/platos/:platoId/disponibilidad', verificarAdmin, async (req, res) => {
    try {
        const { menuId, platoId } = req.params;
        const { disponible } = req.body;

        if (typeof disponible !== 'boolean') {
            return res.status(400).json({
                mensaje: 'El campo disponible debe ser true o false'
            });
        }

        const menu = await MenuDelDia.findById(menuId);

        if (!menu) {
            return res.status(404).json({
                mensaje: 'Menú del día no encontrado'
            });
        }

        const plato = menu.platos.id(platoId);

        if (!plato) {
            return res.status(404).json({
                mensaje: 'Plato no encontrado'
            });
        }

        plato.disponible = disponible;

        await menu.save();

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
