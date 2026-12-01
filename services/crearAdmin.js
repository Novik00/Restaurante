const Administrador = require('../models/Administrador');
const bcrypt = require('bcryptjs');

const crearAdmin = async () => {
    try {
        const adminExistente = await Administrador.findOne({
            usuario: process.env.ADMIN_USUARIO
        });

        if (adminExistente) {
            console.log('El administrador ya está registrado');
            return;
        }

        const passwordHash = await bcrypt.hash(
            process.env.ADMIN_PASSWORD,
            10
        );

        const nuevoAdmin = new Administrador({
            nombre: process.env.ADMIN_NOMBRE,
            usuario: process.env.ADMIN_USUARIO,
            password: passwordHash
        });

        await nuevoAdmin.save();

        console.log('Administrador creado correctamente');

    } catch (error) {
        console.error('Error al crear administrador:', error.message);
    }
};

module.exports = crearAdmin;
