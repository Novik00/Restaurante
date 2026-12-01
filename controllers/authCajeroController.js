const Cajero = require('../models/Cajero');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const iniciarSesionCajero = async (req, res) => {
    try {
        const { usuario, password } = req.body;

        if (!usuario || !password) {
            return res.status(400).json({
                mensaje: 'Debes ingresar usuario y contraseña'
            });
        }

        const cajero = await Cajero.findOne({ usuario });

        if (!cajero || !cajero.activo) {
            return res.status(401).json({
                mensaje: 'Usuario o contraseña incorrectos'
            });
        }

        const passwordValido = await bcrypt.compare(
            password,
            cajero.password
        );

        if (!passwordValido) {
            return res.status(401).json({
                mensaje: 'Usuario o contraseña incorrectos'
            });
        }

        const token = jwt.sign(
            {
                id: cajero._id,
                rol: 'cajero'
            },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.json({
            mensaje: 'Inicio de sesión correcto',
            token,
            cajero: {
                id: cajero._id,
                nombre: cajero.nombre,
                apellido: cajero.apellido,
                usuario: cajero.usuario,
                rol: 'cajero'
            }
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al iniciar sesión',
            error: error.message
        });
    }
};

module.exports = {
    iniciarSesionCajero
};
