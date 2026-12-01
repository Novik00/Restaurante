const Cocinero = require('../models/Cocinero');
const bcrypt = require('bcryptjs');

const registrarCocinero = async (req, res) => {
    try {
        const { nombre, apellido, usuario, password } = req.body;

        if (!nombre || !apellido || !usuario || !password) {
            return res.status(400).json({
                mensaje: 'Todos los campos son obligatorios'
            });
        }

        const existente = await Cocinero.findOne({ usuario });

        if (existente) {
            return res.status(400).json({
                mensaje: 'El usuario ya está registrado'
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const cocinero = new Cocinero({
            nombre,
            apellido,
            usuario,
            password: passwordHash
        });

        await cocinero.save();

        res.status(201).json({
            mensaje: 'Cocinero registrado correctamente',
            cocinero: {
                id: cocinero._id,
                nombre: cocinero.nombre,
                apellido: cocinero.apellido,
                usuario: cocinero.usuario,
                activo: cocinero.activo
            }
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al registrar cocinero',
            error: error.message
        });
    }
};

const obtenerCocineros = async (req, res) => {
    try {
        const cocineros = await Cocinero.find()
            .select('-password')
            .sort({ createdAt: -1 });

        res.json({
            mensaje: 'Cocineros obtenidos correctamente',
            total: cocineros.length,
            cocineros
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al obtener cocineros',
            error: error.message
        });
    }
};

module.exports = {
    registrarCocinero,
    obtenerCocineros
};
