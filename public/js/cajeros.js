const token = sessionStorage.getItem('tokenAdmin');

if (!token) {
    window.location.href = '/acceso/admin';
}

const formulario = document.getElementById('formCajero');
const listaCajeros = document.getElementById('listaCajeros');
const mensaje = document.getElementById('mensaje');

function cerrarSesion() {
    sessionStorage.removeItem('tokenAdmin');
    window.location.href = '/acceso/admin';
}

async function cargarCajeros() {
    try {
        const respuesta = await fetch('/api/admin/cajeros', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'Error al obtener cajeros');
        }

        const cajeros = datos.cajeros || [];

        listaCajeros.innerHTML = '';

        if (cajeros.length === 0) {
            listaCajeros.innerHTML =
                '<tr><td colspan="4">No hay cajeros registrados.</td></tr>';
            return;
        }

        cajeros.forEach(cajero => {
            const fila = document.createElement('tr');

            const nombre = document.createElement('td');
            nombre.textContent = cajero.nombre;

            const apellido = document.createElement('td');
            apellido.textContent = cajero.apellido;

            const usuario = document.createElement('td');
            usuario.textContent = cajero.usuario;

            const estado = document.createElement('td');
            estado.textContent = cajero.activo ? 'Activo' : 'Inactivo';

            fila.append(nombre, apellido, usuario, estado);
            listaCajeros.appendChild(fila);
        });

    } catch (error) {
        listaCajeros.innerHTML =
            '<tr><td colspan="4">No se pudieron cargar los cajeros.</td></tr>';

        console.error(error);
    }
}

formulario.addEventListener('submit', async (e) => {
    e.preventDefault();

    const datos = {
        nombre: document.getElementById('nombre').value.trim(),
        apellido: document.getElementById('apellido').value.trim(),
        usuario: document.getElementById('usuario').value.trim(),
        password: document.getElementById('password').value
    };

    try {
        const respuesta = await fetch('/api/admin/cajeros', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(datos)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || 'No se pudo registrar el cajero');
        }

        mensaje.textContent = resultado.mensaje;
        mensaje.style.color = 'green';

        formulario.reset();

        await cargarCajeros();

    } catch (error) {
        mensaje.textContent = error.message;
        mensaje.style.color = 'red';
    }
});

cargarCajeros();
