const Mesa = require('../models/Mesa');

const crearMesas = async () => {
    try {
        const mesas = [];

        const baseUrl = (process.env.BASE_URL || 'http://localhost:3000')
            .replace(/\/$/, '');

        for (let piso = 1; piso <= 3; piso++) {
            for (let numero = 1; numero <= 6; numero++) {

                const codigo = `M${String((piso - 1) * 6 + numero).padStart(2, '0')}`;

                mesas.push({
                    codigo,
                    piso,
                    numero,
                    estado: 'disponible',
                    qr: `${baseUrl}/menu/${codigo}`
                });
            }
        }

        const existentes = await Mesa.find(
            { codigo: { $in: mesas.map(m => m.codigo) } }
        ).select('codigo');

        const codigosExistentes = existentes.map(m => m.codigo);

        const nuevasMesas = mesas.filter(
            mesa => !codigosExistentes.includes(mesa.codigo)
        );

        if (nuevasMesas.length > 0) {
            await Mesa.insertMany(nuevasMesas);
        }

        await Mesa.bulkWrite(
            mesas.map(mesa => ({
                updateOne: {
                    filter: { codigo: mesa.codigo },
                    update: {
                        $set: { qr: mesa.qr }
                    }
                }
            }))
        );

        console.log(`Mesas registradas: ${mesas.length}`);
        console.log(`Mesas nuevas: ${nuevasMesas.length}`);
        console.log('Enlaces QR actualizados correctamente');

    } catch (error) {
        console.error('Error al crear las mesas:', error.message);
    }
};

module.exports = crearMesas;
