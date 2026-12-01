const token = sessionStorage.getItem('tokenAdmin');

if (!token) {
    window.location.href = '/acceso/admin';
}

const contenedorMesas = document.getElementById('mesasDisponibles');
const listaMeseros = document.getElementById('listaMeseros');
const contadorMesas = document.getElementById('contadorMesas');
const formulario = document.getElementById('formMesero');
const mensaje = document.getElementById('mensaje');

let mesas = [];
let meseros = [];

function cerrarSesion() {
    sessionStorage.removeItem('tokenAdmin');
    window.location.href = '/acceso/admin';
}

async function cargarDatos() {
    try {
        const [respuestaMesas, respuestaMeseros] = await Promise.all([
            fetch('/api/mesas'),
            fetch('/api/meseros')
        ]);

        if (!respuestaMesas.ok || !respuestaMeseros.ok) {
            throw new Error('No se pudieron obtener los datos');
        }

        const datosMesas = await respuestaMesas.json();
        const datosMeseros = await respuestaMeseros.json();

        mesas = Array.isArray(datosMesas)
            ? datosMesas
            : datosMesas.mesas || [];

        meseros = datosMeseros.meseros || [];

        mostrarMesas();
        mostrarMeseros();

    } catch (error) {
        contenedorMesas.textContent = error.message;
        listaMeseros.innerHTML =
            '<tr><td colspan="4">Error al cargar los meseros.</td></tr>';
    }
}

function obtenerMesasAsignadas() {
    const asignadas = new Set();

    meseros.forEach(mesero => {
        if (mesero.activo) {
            (mesero.mesasAsignadas || []).forEach(mesa => {
                if (mesa && mesa._id) {
                    asignadas.add(mesa._id);
                }
            });
        }
    });

    return asignadas;
}

function mostrarMesas() {
    const asignadas = obtenerMesasAsignadas();

    contenedorMesas.innerHTML = '';

    mesas.forEach(mesa => {
        const ocupada = asignadas.has(mesa._id);

        const etiqueta = document.createElement('label');
        etiqueta.className = 'mesa-opcion' + (ocupada ? ' bloqueada' : '');

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = mesa.codigo;
        checkbox.disabled = ocupada;

        checkbox.addEventListener('change', actualizarContador);

        etiqueta.appendChild(checkbox);
        etiqueta.append(
            ` ${mesa.codigo}${ocupada ? ' (Asignada)' : ''}`
        );

        contenedorMesas.appendChild(etiqueta);
    });
}

function actualizarContador() {
    const seleccionadas = document.querySelectorAll(
        '#mesasDisponibles input:checked'
    ).length;

    contadorMesas.textContent =
        `Mesas seleccionadas: ${seleccionadas} de 3`;

    document.querySelectorAll('#mesasDisponibles input').forEach(input => {
        if (!input.checked && seleccionadas >= 3) {
            input.disabled = true;
        } else if (!input.checked) {
            input.disabled = false;
        }
    });

    mostrarMesasAsignadas();
}

function mostrarMesasAsignadas() {
    const asignadas = obtenerMesasAsignadas();

    document.querySelectorAll('#mesasDisponibles label').forEach(etiqueta => {
        const input = etiqueta.querySelector('input');

        if (asignadas.has(mesas.find(m => m.codigo === input.value)?._id)) {
            input.disabled = true;
        }
    });
}

function mostrarMeseros() {
    listaMeseros.innerHTML = '';

    if (meseros.length === 0) {
        listaMeseros.innerHTML =
            '<tr><td colspan="4">No hay meseros registrados.</td></tr>';
        return;
    }

    meseros.forEach(mesero => {
        const fila = document.createElement('tr');

        const nombre = document.createElement('td');
        nombre.textContent = `${mesero.nombre} ${mesero.apellido}`;

        const usuario = document.createElement('td');
        usuario.textContent = mesero.usuario;

        const mesasAsignadas = document.createElement('td');
        mesasAsignadas.textContent = (mesero.mesasAsignadas || [])
            .map(mesa => mesa.codigo || '')
            .join(', ');

        const estado = document.createElement('td');
        estado.textContent = mesero.activo ? 'Activo' : 'Inactivo';

        fila.append(nombre, usuario, mesasAsignadas, estado);
        listaMeseros.appendChild(fila);
    });
}

formulario.addEventListener('submit', async (e) => {
    e.preventDefault();

    const mesasSeleccionadas = [
        ...document.querySelectorAll('#mesasDisponibles input:checked')
    ].map(input => input.value);

    if (mesasSeleccionadas.length !== 3) {
        mensaje.textContent = 'Debes seleccionar exactamente 3 mesas.';
        return;
    }

    const datos = {
        nombre: document.getElementById('nombre').value.trim(),
        apellido: document.getElementById('apellido').value.trim(),
        usuario: document.getElementById('usuario').value.trim(),
        password: document.getElementById('password').value,
        mesasAsignadas: mesasSeleccionadas
    };

    try {
        const respuesta = await fetch('/api/meseros', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(datos)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || 'No se pudo registrar el mesero');
        }

        mensaje.textContent = resultado.mensaje;
        formulario.reset();

        await cargarDatos();

        contadorMesas.textContent = 'Mesas seleccionadas: 0 de 3';

    } catch (error) {
        mensaje.textContent = error.message;
    }
});

cargarDatos();
