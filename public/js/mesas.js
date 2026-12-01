const token = sessionStorage.getItem('tokenAdmin');

if (!token) {
    window.location.href = '/acceso/admin';
}

const contenedor = document.getElementById('contenedorPisos');

async function cambiarEstado(codigo, nuevoEstado) {
    try {
        const respuesta = await fetch(`/api/mesas/${codigo}/estado`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                estado: nuevoEstado
            })
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || 'No se pudo actualizar la mesa');
        }

        await cargarMesas();

    } catch (error) {
        alert(error.message);
        cargarMesas();
    }
}

async function cargarMesas() {
    try {
        const respuesta = await fetch('/api/mesas');
        const datos = await respuesta.json();

        const mesas = Array.isArray(datos) ? datos : datos.mesas;

        if (!Array.isArray(mesas)) {
            throw new Error('Formato de respuesta inesperado');
        }

        document.getElementById('totalMesas').textContent = mesas.length;

        document.getElementById('mesasDisponibles').textContent =
            mesas.filter(m => m.estado === 'disponible').length;

        document.getElementById('mesasOcupadas').textContent =
            mesas.filter(m => m.estado === 'ocupada').length;

        document.getElementById('mesasReservadas').textContent =
            mesas.filter(m => m.estado === 'reservada').length;

        contenedor.innerHTML = '';

        for (let piso = 1; piso <= 3; piso++) {
            const seccion = document.createElement('section');
            seccion.className = 'piso';

            const titulo = document.createElement('h2');
            titulo.textContent = `Piso ${piso}`;

            const grid = document.createElement('div');
            grid.className = 'mesas-grid';

            mesas
                .filter(mesa => Number(mesa.piso) === piso)
                .sort((a, b) => a.numero - b.numero)
                .forEach(mesa => {
                    const tarjeta = document.createElement('div');
                    tarjeta.className = `mesa ${mesa.estado}`;

                    const nombre = document.createElement('h3');
                    nombre.textContent = mesa.codigo;

                    const estado = document.createElement('p');
                    estado.textContent = mesa.estado.toUpperCase();

                    const selector = document.createElement('select');

                    const opciones = [
                        { valor: 'disponible', texto: 'Disponible' },
                        { valor: 'ocupada', texto: 'Ocupada' },
                        { valor: 'reservada', texto: 'Reservada' }
                    ];

                    opciones.forEach(opcion => {
                        const elemento = document.createElement('option');
                        elemento.value = opcion.valor;
                        elemento.textContent = opcion.texto;

                        if (mesa.estado === opcion.valor) {
                            elemento.selected = true;
                        }

                        selector.appendChild(elemento);
                    });

                    selector.addEventListener('change', () => {
                        cambiarEstado(mesa.codigo, selector.value);
                    });

                    tarjeta.append(nombre, estado, selector);
                    grid.appendChild(tarjeta);
                });

            seccion.append(titulo, grid);
            contenedor.appendChild(seccion);
        }

    } catch (error) {
        contenedor.textContent = 'No se pudieron cargar las mesas.';
        console.error(error);
    }
}

document.getElementById('cerrarSesion').addEventListener('click', () => {
    sessionStorage.removeItem('tokenAdmin');
    window.location.href = '/acceso/admin';
});

cargarMesas();
