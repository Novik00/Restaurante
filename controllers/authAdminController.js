const Administrador = require('../models/Administrador');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const iniciarSesionAdmin = async (req, res) => {
    try {
        const { usuario, password } = req.body;

        if (!usuario || !password) {
            return res.status(400).json({
                mensaje: 'Debes ingresar usuario y contraseña'
            });
        }

        const administrador = await Administrador.findOne({ usuario });

        if (!administrador || !administrador.activo) {
            return res.status(401).json({
                mensaje: 'Usuario o contraseña incorrectos'
            });
        }

        const passwordValido = await bcrypt.compare(
            password,
            administrador.password
        );

        if (!passwordValido) {
            return res.status(401).json({
                mensaje: 'Usuario o contraseña incorrectos'
            });
        }

        const token = jwt.sign(
            {
                id: administrador._id,
                rol: 'administrador'
            },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.json({
            mensaje: 'Inicio de sesión correcto',
            token,
            administrador: {
                id: administrador._id,
                nombre: administrador.nombre,
                usuario: administrador.usuario,
                rol: 'administrador'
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
    iniciarSesionAdmin
};
