const token = sessionStorage.getItem('tokenMesero');
const meseroGuardado = sessionStorage.getItem('mesero');

if (!token || !meseroGuardado) {
    window.location.href = '/acceso/mesero';
}

const mesero = JSON.parse(meseroGuardado);

document.getElementById('nombreMesero').textContent =
    `${mesero.nombre} ${mesero.apellido}`;

const contenedor = document.getElementById('contenedorPedidos');

let pedidosActuales = [];
let filtroActual = 'todos';

async function cargarPedidos() {
    try {
        const respuesta = await fetch(`/api/meseros/${mesero.id}/pedidos`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || 'Error al obtener pedidos');
        }

        pedidosActuales = resultado.pedidos;

        document.getElementById('totalPedidos').textContent =
            pedidosActuales.length;

        document.getElementById('pedidosListos').textContent =
            pedidosActuales.filter(p => p.estado === 'Listo').length;

        document.getElementById('pedidosEntregados').textContent =
            pedidosActuales.filter(p => p.estado === 'Entregado').length;

        mostrarPedidos();

    } catch (error) {
        contenedor.textContent = error.message;
        console.error(error);
    }
}

function mostrarPedidos() {
    contenedor.innerHTML = '';

    let pedidosFiltrados = pedidosActuales;

    if (filtroActual === 'listos') {
        pedidosFiltrados = pedidosActuales.filter(
            pedido => pedido.estado === 'Listo'
        );
    }

    if (pedidosFiltrados.length === 0) {
        contenedor.innerHTML = '<p>No hay pedidos para mostrar.</p>';
        return;
    }

    pedidosFiltrados.forEach(pedido => {
        const tarjeta = document.createElement('article');
        tarjeta.className = 'pedido';

        const titulo = document.createElement('h3');
        titulo.textContent = `Pedido - Mesa ${pedido.mesa?.codigo || 'Sin mesa'}`;

        const estado = document.createElement('span');
        estado.className = 'estado';

        if (pedido.estado === 'Listo') {
            estado.classList.add('listo');
        }

        if (pedido.estado === 'Entregado') {
            estado.classList.add('entregado');
        }

        estado.textContent = pedido.estado;

        const fecha = document.createElement('p');
        fecha.textContent =
            `Fecha: ${new Date(pedido.createdAt).toLocaleString('es-PE')}`;

        const lista = document.createElement('ul');

        pedido.platos.forEach(plato => {
            const elemento = document.createElement('li');
            elemento.textContent = `${plato.cantidad} x ${plato.nombre}`;
            lista.appendChild(elemento);
        });

        const total = document.createElement('p');
        total.textContent = `Total: S/ ${Number(pedido.total).toFixed(2)}`;

        tarjeta.append(titulo, estado, fecha, lista, total);

        if (pedido.estado === 'Listo') {
            const boton = document.createElement('button');
            boton.className = 'boton-entregar';
            boton.textContent = 'Marcar como entregado';

            boton.addEventListener('click', () => {
                entregarPedido(pedido._id);
            });

            tarjeta.appendChild(boton);
        }

        contenedor.appendChild(tarjeta);
    });
}

async function entregarPedido(pedidoId) {
    try {
        const respuesta = await fetch(
            `/api/meseros/${mesero.id}/pedidos/${pedidoId}/entregar`,
            {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || 'No se pudo entregar el pedido');
        }

        alert('Pedido marcado como entregado correctamente.');

        await cargarPedidos();

    } catch (error) {
        alert(error.message);
    }
}

document.querySelectorAll('.filtro').forEach(boton => {
    boton.addEventListener('click', () => {
        document.querySelectorAll('.filtro').forEach(b => {
            b.classList.remove('activo');
        });

        boton.classList.add('activo');
        filtroActual = boton.dataset.filtro;

        mostrarPedidos();
    });
});

document.getElementById('actualizarPedidos')
    .addEventListener('click', cargarPedidos);

document.getElementById('cerrarSesion').addEventListener('click', () => {
    sessionStorage.removeItem('tokenMesero');
    sessionStorage.removeItem('mesero');

    window.location.href = '/acceso/mesero';
});

cargarPedidos();
