const Cajero = require('../models/Cajero');
const bcrypt = require('bcryptjs');

const registrarCajero = async (req, res) => {
    try {
        const { nombre, apellido, usuario, password } = req.body;

        if (!nombre || !apellido || !usuario || !password) {
            return res.status(400).json({
                mensaje: 'Todos los campos son obligatorios'
            });
        }

        const cajeroExistente = await Cajero.findOne({ usuario });

        if (cajeroExistente) {
            return res.status(400).json({
                mensaje: 'El usuario ya está registrado'
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const nuevoCajero = new Cajero({
            nombre,
            apellido,
            usuario,
            password: passwordHash
        });

        await nuevoCajero.save();

        res.status(201).json({
            mensaje: 'Cajero registrado correctamente',
            cajero: {
                id: nuevoCajero._id,
                nombre: nuevoCajero.nombre,
                apellido: nuevoCajero.apellido,
                usuario: nuevoCajero.usuario,
                activo: nuevoCajero.activo
            }
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al registrar el cajero',
            error: error.message
        });
    }
};

const obtenerCajeros = async (req, res) => {
    try {
        const cajeros = await Cajero.find().select('-password');

        res.json({
            mensaje: 'Cajeros obtenidos correctamente',
            total: cajeros.length,
            cajeros
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener los cajeros',
            error: error.message
        });
    }
};

module.exports = {
    registrarCajero,
    obtenerCajeros
};
