
const codigoMesa = document.getElementById('codigoMesa').textContent.trim();

const listaCarta = document.getElementById('listaCarta');
const listaMenuDia = document.getElementById('listaMenuDia');
const listaCarrito = document.getElementById('listaCarrito');
const totalCarrito = document.getElementById('totalCarrito');
const btnConfirmarPedido = document.getElementById('btnConfirmarPedido');

let carrito = [];

function agregarAlCarrito(plato, seccion) {
    const existente = carrito.find(item =>
        item.id === plato._id && item.seccion === seccion
    );

    if (existente) {
        existente.cantidad++;
    } else {
        carrito.push({
            id: plato._id,
            nombre: plato.nombre,
            precio: Number(plato.precio),
            cantidad: 1,
            seccion
        });
    }

    mostrarCarrito();
}

function mostrarCarrito() {
    listaCarrito.innerHTML = '';

    if (carrito.length === 0) {
        listaCarrito.textContent = 'Tu carrito está vacío.';
    }

    carrito.forEach((item, index) => {
        const fila = document.createElement('div');
        fila.className = 'item-carrito';

        const informacion = document.createElement('div');

        const nombre = document.createElement('strong');
        nombre.textContent = item.nombre;

        const precio = document.createElement('p');
        precio.textContent = `S/ ${(item.precio * item.cantidad).toFixed(2)}`;

        informacion.append(nombre, precio);

        const controles = document.createElement('div');
        controles.className = 'cantidad-carrito';

        const disminuir = document.createElement('button');
        disminuir.textContent = '-';
        disminuir.onclick = () => cambiarCantidad(index, -1);

        const cantidad = document.createElement('span');
        cantidad.textContent = item.cantidad;

        const aumentar = document.createElement('button');
        aumentar.textContent = '+';
        aumentar.onclick = () => cambiarCantidad(index, 1);

        const eliminar = document.createElement('button');
        eliminar.className = 'eliminar-plato';
        eliminar.textContent = 'Eliminar';
        eliminar.onclick = () => eliminarDelCarrito(index);

        controles.append(disminuir, cantidad, aumentar, eliminar);
        fila.append(informacion, controles);

        listaCarrito.appendChild(fila);
    });

    const total = carrito.reduce(
        (suma, item) => suma + item.precio * item.cantidad,
        0
    );

    totalCarrito.textContent = total.toFixed(2);
    btnConfirmarPedido.disabled = carrito.length === 0;
}

function cambiarCantidad(index, cambio) {
    carrito[index].cantidad += cambio;

    if (carrito[index].cantidad <= 0) {
        carrito.splice(index, 1);
    }

    mostrarCarrito();
}

function eliminarDelCarrito(index) {
    carrito.splice(index, 1);
    mostrarCarrito();
}

function crearTarjeta(plato, seccion) {
    const item = document.createElement('div');
    item.className = 'plato-comensal';

    const nombre = document.createElement('h3');
    nombre.textContent = plato.nombre;

    const descripcion = document.createElement('p');
    descripcion.textContent = plato.descripcion || '';

    const precio = document.createElement('strong');
    precio.textContent = `S/ ${Number(plato.precio).toFixed(2)}`;

    const boton = document.createElement('button');
    boton.className = 'btn-agregar';
    boton.textContent = 'Agregar al pedido';

    boton.addEventListener('click', () => {
        agregarAlCarrito(plato, seccion);
    });

    item.append(nombre, descripcion, precio, boton);

    return item;
}

async function cargarCarta() {
    try {
        const respuesta = await fetch('/api/platos');
        const datos = await respuesta.json();

        const platos = Array.isArray(datos) ? datos : datos.platos;

        if (!Array.isArray(platos)) {
            throw new Error('Formato de carta inesperado');
        }

        listaCarta.innerHTML = '';

        const disponibles = platos.filter(plato => plato.disponible);

        if (disponibles.length === 0) {
            listaCarta.textContent = 'No hay platos disponibles por el momento.';
            return;
        }

        disponibles.forEach(plato => {
            listaCarta.appendChild(crearTarjeta(plato, 'carta'));
        });

    } catch (error) {
        listaCarta.textContent = 'No se pudo cargar la carta.';
        console.error(error);
    }
}

async function cargarMenuDia() {
    try {
        const respuesta = await fetch('/api/menu-del-dia');
        const datos = await respuesta.json();

        const menus = Array.isArray(datos) ? datos : datos.menus;

        if (!Array.isArray(menus)) {
            throw new Error('Formato de menú inesperado');
        }

        listaMenuDia.innerHTML = '';

        const fechaHoy = new Date().toLocaleDateString('en-CA', {
            timeZone: 'America/Lima'
        });

        const menuActual = menus.find(menu => {
            const fechaMenu = new Date(menu.fecha).toLocaleDateString('en-CA', {
                timeZone: 'UTC'
            });

            return fechaMenu === fechaHoy;
        });

        if (!menuActual) {
            listaMenuDia.textContent = 'Hoy no tenemos un menú del día registrado.';
            return;
        }

        const disponibles = menuActual.platos.filter(plato => plato.disponible);

        if (disponibles.length === 0) {
            listaMenuDia.textContent = 'El menú del día está agotado.';
            return;
        }

        disponibles.forEach(plato => {
            listaMenuDia.appendChild(crearTarjeta(plato, 'menu'));
        });

    } catch (error) {
        listaMenuDia.textContent = 'No se pudo cargar el menú del día.';
        console.error(error);
    }
}

btnConfirmarPedido.addEventListener('click', async () => {

    if (carrito.length === 0) {
        alert('Tu carrito está vacío.');
        return;
    }

    const confirmar = confirm(
        `¿Deseas confirmar tu pedido por S/ ${totalCarrito.textContent}?`
    );

    if (!confirmar) return;

    btnConfirmarPedido.disabled = true;
    btnConfirmarPedido.textContent = 'Enviando pedido...';

    const platos = carrito.map(item => ({
        platoId: item.id,
        seccion: item.seccion === 'menu'
            ? 'menu-del-dia'
            : 'carta',
        cantidad: item.cantidad
    }));

    try {
        const respuesta = await fetch('/api/pedidos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                codigoMesa,
                platos
            })
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            alert(datos.mensaje || 'No se pudo registrar el pedido.');
            return;
        }

        alert(
            `¡Pedido registrado correctamente!\nMesa: ${codigoMesa}\nTotal: S/ ${Number(datos.pedido.total).toFixed(2)}`
        );

        carrito = [];
        mostrarCarrito();

    } catch (error) {
        console.error(error);
        alert('Error de conexión con el servidor.');

    } finally {
        btnConfirmarPedido.textContent = 'Confirmar pedido';
        btnConfirmarPedido.disabled = carrito.length === 0;
    }
});

cargarCarta();
cargarMenuDia();
mostrarCarrito();

const listaPedidos = document.getElementById('listaPedidos');

async function cargarPedidos() {
    try {
        const respuesta = await fetch(`/api/pedidos/mesa/${codigoMesa}`);
        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'Error al consultar pedidos');
        }

        listaPedidos.innerHTML = '';

        if (!datos.pedidos || datos.pedidos.length === 0) {
            listaPedidos.textContent = 'Todavía no tienes pedidos registrados.';
            return;
        }

        datos.pedidos.forEach(pedido => {
            const bloque = document.createElement('div');
            bloque.className = 'pedido-comensal';

            const titulo = document.createElement('h3');
            titulo.textContent = `Pedido #${pedido._id.slice(-6)}`;

            const platos = document.createElement('p');
            platos.textContent = pedido.platos
                .map(plato => `${plato.cantidad}x ${plato.nombre}`)
                .join(', ');

            const total = document.createElement('p');
            total.textContent = `Total: S/ ${Number(pedido.total).toFixed(2)}`;

            const estado = document.createElement('span');
            estado.className = 'estado-pedido';
            estado.textContent = pedido.estado;

            bloque.append(titulo, platos, total, estado);
            listaPedidos.appendChild(bloque);
        });

    } catch (error) {
        console.error('Error al cargar pedidos:', error);
        listaPedidos.textContent = 'No se pudo consultar el estado de tus pedidos.';
    }
}

cargarPedidos();
setInterval(cargarPedidos, 5000);


const informacionCuenta = document.getElementById('informacionCuenta');
const listaPagos = document.getElementById('listaPagos');
const montoPago = document.getElementById('montoPago');
const metodoPago = document.getElementById('metodoPago');
const referenciaPago = document.getElementById('referenciaPago');
const btnRealizarPago = document.getElementById('btnRealizarPago');

let cuentaActual = null;

async function cargarCuenta() {
    try {
        const respuesta = await fetch(`/api/cuentas/mesa/${codigoMesa}`);
        const datos = await respuesta.json();

        if (!respuesta.ok) {
            cuentaActual = null;
            informacionCuenta.textContent =
                'Todavía no tienes una cuenta abierta. Registra tu primer pedido.';
            formularioPago.style.display = 'none';
            return;
        }

        cuentaActual = datos.cuenta;

        informacionCuenta.innerHTML = `
            <p>Total consumido: S/ ${Number(cuentaActual.total).toFixed(2)}</p>
            <p>Total pagado: S/ ${Number(cuentaActual.totalPagado).toFixed(2)}</p>
            <p>Saldo pendiente: S/ ${Number(cuentaActual.saldoPendiente).toFixed(2)}</p>
            <p>Estado: ${cuentaActual.estado}</p>
        `;

        formularioPago.style.display =
            Number(cuentaActual.saldoPendiente) > 0 ? 'block' : 'none';

        montoPago.max = Number(cuentaActual.saldoPendiente);

        await cargarPagos();

    } catch (error) {
        console.error('Error al cargar cuenta:', error);
        informacionCuenta.textContent =
            'No se pudo consultar tu cuenta.';
    }
}

async function cargarPagos() {
    if (!cuentaActual) return;

    try {
        const respuesta = await fetch(
            `/api/pagos/cuenta/${cuentaActual._id}`
        );

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'Error al consultar pagos');
        }

        listaPagos.innerHTML = '';

        if (!datos.pagos || datos.pagos.length === 0) {
            listaPagos.textContent = 'Todavía no tienes pagos registrados.';
            return;
        }

        datos.pagos.forEach(pago => {
            const bloque = document.createElement('div');
            bloque.className = 'pago-comensal';

            const monto = document.createElement('p');
            monto.textContent = `Monto: S/ ${Number(pago.monto).toFixed(2)}`;

            const metodo = document.createElement('p');
            metodo.textContent = `Método: ${pago.metodo.toUpperCase()}`;

            const estado = document.createElement('p');
            estado.textContent = `Estado: ${pago.estado.toUpperCase()}`;

            const referencia = document.createElement('p');
            referencia.textContent =
                `Referencia: ${pago.referencia || 'No registrada'}`;

            bloque.append(monto, metodo, estado, referencia);
            listaPagos.appendChild(bloque);
        });

    } catch (error) {
        console.error('Error al cargar pagos:', error);
        listaPagos.textContent = 'No se pudo consultar el historial de pagos.';
    }
}

btnRealizarPago.addEventListener('click', async () => {
    if (!cuentaActual) {
        alert('No tienes una cuenta abierta.');
        return;
    }

    const monto = Number(montoPago.value);
    const saldo = Number(cuentaActual.saldoPendiente);
    const metodo = metodoPago.value;
    const referencia = referenciaPago.value.trim();

    if (!Number.isFinite(monto) || monto <= 0) {
        alert('Ingresa un monto válido.');
        return;
    }

    if (monto > saldo) {
        alert('El monto supera tu saldo pendiente.');
        return;
    }

    if (!referencia) {
        alert('Ingresa el número de operación o referencia.');
        return;
    }

    const confirmar = confirm(
        `¿Deseas registrar un pago de S/ ${monto.toFixed(2)} mediante ${metodo.toUpperCase()}?`
    );

    if (!confirmar) return;

    btnRealizarPago.disabled = true;
    btnRealizarPago.textContent = 'Registrando pago...';

    try {
        const respuesta = await fetch('/api/pagos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                cuentaId: cuentaActual._id,
                monto,
                metodo,
                referencia
            })
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'No se pudo registrar el pago.');
        }

        alert('Solicitud de pago registrada. Caja debe confirmar el pago.');

        montoPago.value = '';
        referenciaPago.value = '';

        await cargarCuenta();

    } catch (error) {
        console.error('Error al registrar pago:', error);
        alert(error.message);

    } finally {
        btnRealizarPago.disabled = false;
        btnRealizarPago.textContent = 'Registrar pago';
    }
});

cargarCuenta();
setInterval(cargarCuenta, 5000);


