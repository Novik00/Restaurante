const token = sessionStorage.getItem('tokenCocinero');
const cocineroGuardado = sessionStorage.getItem('cocinero');

if (!token || !cocineroGuardado) {
    window.location.href = '/acceso/cocina';
}

const cocinero = JSON.parse(cocineroGuardado);

document.getElementById('nombreCocinero').textContent =
    `${cocinero.nombre} ${cocinero.apellido}`;

const contenedor = document.getElementById('contenedorPedidos');

async function cargarPedidos() {
    try {
        const respuesta = await fetch('/api/pedidos/cocina', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || 'Error al obtener pedidos');
        }

        const pedidos = resultado.pedidos;

        document.getElementById('totalPendientes').textContent =
            pedidos.filter(p => p.estado === 'Pendiente').length;

        document.getElementById('totalPreparacion').textContent =
            pedidos.filter(p => p.estado === 'En preparación').length;

        contenedor.innerHTML = '';

        if (pedidos.length === 0) {
            contenedor.innerHTML = '<p>No hay pedidos pendientes por atender.</p>';
            return;
        }

        pedidos.forEach(pedido => {
            const tarjeta = document.createElement('article');
            tarjeta.className = 'pedido';

            const titulo = document.createElement('h3');
            titulo.textContent = `Pedido - Mesa ${pedido.mesa?.codigo || 'Sin mesa'}`;

            const estado = document.createElement('span');
            estado.className = pedido.estado === 'En preparación'
                ? 'estado preparacion'
                : 'estado';
            estado.textContent = pedido.estado;

            const fecha = document.createElement('p');
            fecha.textContent = `Fecha: ${new Date(pedido.createdAt).toLocaleString('es-PE')}`;

            const lista = document.createElement('ul');

            pedido.platos.forEach(plato => {
                const elemento = document.createElement('li');
                elemento.textContent =
                    `${plato.cantidad} x ${plato.nombre}`;
                lista.appendChild(elemento);
            });

            const total = document.createElement('p');
            total.textContent = `Total: S/ ${pedido.total.toFixed(2)}`;

            tarjeta.append(titulo, estado, fecha, lista, total);

            const boton = document.createElement('button');
            boton.className = 'boton-estado';

            if (pedido.estado === 'Pendiente') {
                boton.textContent = 'Comenzar preparación';
                boton.addEventListener('click', () => {
                    cambiarEstado(pedido._id, 'En preparación');
                });
            } else {
                boton.textContent = 'Marcar como listo';
                boton.addEventListener('click', () => {
                    cambiarEstado(pedido._id, 'Listo');
                });
            }

            tarjeta.appendChild(boton);
            contenedor.appendChild(tarjeta);
        });

    } catch (error) {
        contenedor.textContent = error.message;
        console.error(error);
    }
}

async function cambiarEstado(id, estado) {
    try {
        const respuesta = await fetch(`/api/pedidos/${id}/estado`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ estado })
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || 'No se pudo actualizar el pedido');
        }

        await cargarPedidos();

    } catch (error) {
        alert(error.message);
    }
}

document.getElementById('actualizarPedidos').addEventListener('click', cargarPedidos);

document.getElementById('cerrarSesion').addEventListener('click', () => {
    sessionStorage.removeItem('tokenCocinero');
    sessionStorage.removeItem('cocinero');
    window.location.href = '/acceso/cocina';
});

cargarPedidos();
