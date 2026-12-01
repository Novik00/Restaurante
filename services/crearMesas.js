const Mesa = require('../models/Mesa');
const crearMesas = async () => {
    try {
        const mesas = [];

        for (let piso = 1; piso <= 3; piso++) {
            for (let numero = 1; numero <= 6; numero++) {

                const codigo = `M${String((piso - 1) * 6 + numero).padStart(2, '0')}`;

                mesas.push({
                    codigo,
                    piso,
                    numero,
                    estado: 'disponible',
                    qr: `http://localhost:3000/menu/${codigo}`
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

        console.log(`Mesas registradas: ${mesas.length}`);
        console.log(`Mesas nuevas: ${nuevasMesas.length}`);

    } catch (error) {
        console.error('Error al crear las mesas:', error.message);
    }
};

module.exports = crearMesas;
