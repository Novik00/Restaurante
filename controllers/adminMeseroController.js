const Mesero = require('../models/Mesero');
const Mesa = require('../models/Mesa');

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
            mensaje: 'Estado del mesero actualizado correctamente',
            mesero: {
                id: mesero._id,
                nombre: mesero.nombre,
                apellido: mesero.apellido,
                activo: mesero.activo
            }
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al cambiar el estado del mesero',
            error: error.message
        });
    }
};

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

module.exports = {
    cambiarEstadoMesero,
    actualizarMesasMesero
};
