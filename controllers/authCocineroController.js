const Cocinero = require('../models/Cocinero');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const iniciarSesionCocinero = async (req, res) => {
    try {
        const { usuario, password } = req.body;

        if (!usuario || !password) {
            return res.status(400).json({
                mensaje: 'Debes ingresar usuario y contraseña'
            });
        }

        const cocinero = await Cocinero.findOne({ usuario });

        if (!cocinero || !cocinero.activo) {
            return res.status(401).json({
                mensaje: 'Usuario o contraseña incorrectos'
            });
        }

        const passwordValido = await bcrypt.compare(
            password,
            cocinero.password
        );

        if (!passwordValido) {
            return res.status(401).json({
                mensaje: 'Usuario o contraseña incorrectos'
            });
        }

        const token = jwt.sign(
            {
                id: cocinero._id,
                rol: 'cocinero'
            },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.json({
            mensaje: 'Inicio de sesión correcto',
            token,
            cocinero: {
                id: cocinero._id,
                nombre: cocinero.nombre,
                apellido: cocinero.apellido,
                usuario: cocinero.usuario,
                rol: 'cocinero'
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
    iniciarSesionCocinero
};
