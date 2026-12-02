
const Mesero = require('../models/Mesero');
const Mesa = require('../models/Mesa');
const bcrypt = require('bcryptjs');

// CAMBIAR ESTADO DEL MESERO
const cambiarEstadoMesero = async (req, res) => {
    try {
        const { id } = req.params;
        const { activo } = req.body;

        if (typeof activo !== 'boolean') {
            return res.status(400).json({
                mensaje: 'Debes indicar si el mesero está activo o inactivo'
            });
        }

        const mesero = await Mesero.findById(id);

        if (!mesero) {
            return res.status(404).json({
                mensaje: 'Mesero no encontrado'
            });
        }

        mesero.activo = activo;
        await mesero.save();

        res.json({
            mensaje: 'Estado del mesero actualizado correctamente'
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al cambiar el estado del mesero',
            error: error.message
        });
    }
};

// ACTUALIZAR MESAS DEL MESERO
const actualizarMesasMesero = async (req, res) => {
    try {
        const { id } = req.params;
        const { mesasAsignadas } = req.body;

        if (!Array.isArray(mesasAsignadas) || mesasAsignadas.length !== 3) {
            return res.status(400).json({
                mensaje: 'Debes asignar exactamente 3 mesas'
            });
        }

        const codigosUnicos = [...new Set(mesasAsignadas)];

        if (codigosUnicos.length !== 3) {
            return res.status(400).json({
                mensaje: 'No puedes repetir mesas'
            });
        }

        const mesero = await Mesero.findById(id);

        if (!mesero) {
            return res.status(404).json({
                mensaje: 'Mesero no encontrado'
            });
        }

        const mesas = await Mesa.find({
            codigo: { $in: codigosUnicos }
        });

        if (mesas.length !== 3) {
            return res.status(404).json({
                mensaje: 'Una o más mesas no existen'
            });
        }

        const mesasOcupadas = await Mesero.find({
            _id: { $ne: id },
            activo: true,
            mesasAsignadas: { $in: mesas.map(mesa => mesa._id) }
        });

        if (mesasOcupadas.length > 0) {
            return res.status(400).json({
                mensaje: 'Una o más mesas ya están asignadas a otro mesero'
            });
        }

        mesero.mesasAsignadas = mesas.map(mesa => mesa._id);

        await mesero.save();
        await mesero.populate('mesasAsignadas');

        res.json({
            mensaje: 'Mesas del mesero actualizadas correctamente',
            mesero
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al actualizar las mesas del mesero',
            error: error.message
        });
    }
};

// EDITAR DATOS DEL MESERO
const editarMesero = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, apellido, usuario } = req.body;

        if (!nombre?.trim() || !apellido?.trim() || !usuario?.trim()) {
            return res.status(400).json({
                mensaje: 'Nombre, apellido y usuario son obligatorios'
            });
        }

        const mesero = await Mesero.findById(id);

        if (!mesero) {
            return res.status(404).json({
                mensaje: 'Mesero no encontrado'
            });
        }

        const usuarioExistente = await Mesero.findOne({
            usuario: usuario.trim(),
            _id: { $ne: id }
        });

        if (usuarioExistente) {
            return res.status(400).json({
                mensaje: 'Ese nombre de usuario ya está registrado'
            });
        }

        mesero.nombre = nombre.trim();
        mesero.apellido = apellido.trim();
        mesero.usuario = usuario.trim();

        await mesero.save();

        res.json({
            mensaje: 'Datos del mesero actualizados correctamente'
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al editar el mesero',
            error: error.message
        });
    }
};

// CAMBIAR CONTRASEÑA DEL MESERO
const cambiarPasswordMesero = async (req, res) => {
    try {
        const { id } = req.params;
        const { password } = req.body;

        if (!password || password.length < 6) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener al menos 6 caracteres'
            });
        }

        const mesero = await Mesero.findById(id);

        if (!mesero) {
            return res.status(404).json({
                mensaje: 'Mesero no encontrado'
            });
        }

        mesero.password = await bcrypt.hash(password, 10);

        await mesero.save();

        res.json({
            mensaje: 'Contraseña del mesero actualizada correctamente'
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al cambiar la contraseña',
            error: error.message
        });
    }
};

module.exports = {
    cambiarEstadoMesero,
    actualizarMesasMesero,
    editarMesero,
    cambiarPasswordMesero
};
