const Mesero = require('../models/Mesero');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const iniciarSesionMesero = async (req, res) => {
    try {
        const { usuario, password } = req.body;

        if (!usuario || !password) {
            return res.status(400).json({
                mensaje: 'Debes ingresar usuario y contraseña'
            });
        }

        const mesero = await Mesero.findOne({ usuario });

        if (!mesero || !mesero.activo) {
            return res.status(401).json({
                mensaje: 'Usuario o contraseña incorrectos'
            });
        }

        const passwordValido = await bcrypt.compare(
            password,
            mesero.password
        );

        if (!passwordValido) {
            return res.status(401).json({
                mensaje: 'Usuario o contraseña incorrectos'
            });
        }

        const token = jwt.sign(
            {
                id: mesero._id,
                rol: 'mesero'
            },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.json({
            mensaje: 'Inicio de sesión correcto',
            token,
            mesero: {
                id: mesero._id,
                nombre: mesero.nombre,
                apellido: mesero.apellido,
                usuario: mesero.usuario,
                mesasAsignadas: mesero.mesasAsignadas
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
    iniciarSesionMesero
};
