const token = sessionStorage.getItem('tokenAdmin');

if (!token) {
    window.location.href = '/acceso/admin';
}

const formulario = document.getElementById('formCocinero');
const listaCocineros = document.getElementById('listaCocineros');
const mensaje = document.getElementById('mensaje');

function cerrarSesion() {
    sessionStorage.removeItem('tokenAdmin');
    window.location.href = '/acceso/admin';
}

async function cargarCocineros() {
    try {
        const respuesta = await fetch('/api/admin/cocineros', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje || 'Error al obtener cocineros');
        }

        const cocineros = datos.cocineros || [];

        listaCocineros.innerHTML = '';

        if (cocineros.length === 0) {
            listaCocineros.innerHTML =
                '<tr><td colspan="4">No hay cocineros registrados.</td></tr>';
            return;
        }

        cocineros.forEach(cocinero => {
            const fila = document.createElement('tr');

            const nombre = document.createElement('td');
            nombre.textContent = cocinero.nombre;

            const apellido = document.createElement('td');
            apellido.textContent = cocinero.apellido;

            const usuario = document.createElement('td');
            usuario.textContent = cocinero.usuario;

            const estado = document.createElement('td');
            estado.textContent = cocinero.activo ? 'Activo' : 'Inactivo';

            fila.append(nombre, apellido, usuario, estado);
            listaCocineros.appendChild(fila);
        });

    } catch (error) {
        listaCocineros.innerHTML =
            '<tr><td colspan="4">No se pudieron cargar los cocineros.</td></tr>';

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
        const respuesta = await fetch('/api/admin/cocineros', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(datos)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || 'No se pudo registrar el cocinero');
        }

        mensaje.textContent = resultado.mensaje;
        mensaje.style.color = 'green';

        formulario.reset();

        await cargarCocineros();

    } catch (error) {
        mensaje.textContent = error.message;
        mensaje.style.color = 'red';
    }
});

cargarCocineros();
