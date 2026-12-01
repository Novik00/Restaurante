const token = sessionStorage.getItem('tokenAdmin');

if (!token) {
    window.location.href = '/acceso/admin';
}

const formulario = document.getElementById('formPlato');
const mensaje = document.getElementById('mensaje');
const contenedor = document.getElementById('contenedorPlatos');

async function cargarPlatos() {
    try {
        const respuesta = await fetch('/api/platos');
        const datos = await respuesta.json();

        const platos = Array.isArray(datos) ? datos : datos.platos;

        if (!Array.isArray(platos)) {
            throw new Error('Formato de respuesta inesperado');
        }

        contenedor.innerHTML = '';

        if (platos.length === 0) {
            contenedor.textContent = 'Todavía no hay platos registrados.';
            return;
        }

        platos.forEach(plato => {
            const item = document.createElement('div');
            item.className = 'plato-item';

            const informacion = document.createElement('div');

            const nombre = document.createElement('h3');
            nombre.textContent = plato.nombre;

            const detalle = document.createElement('p');
            detalle.textContent =
                `${plato.categoria} | S/ ${Number(plato.precio).toFixed(2)}`;

            const estado = document.createElement('p');
            estado.className = plato.disponible
                ? 'estado-disponible'
                : 'estado-agotado';

            estado.textContent = plato.disponible
                ? 'Disponible'
                : 'Agotado';

            informacion.append(nombre, detalle, estado);

            const boton = document.createElement('button');
            boton.textContent = plato.disponible
                ? 'Marcar agotado'
                : 'Habilitar';

            boton.addEventListener('click', () => {
                cambiarDisponibilidad(plato._id, !plato.disponible);
            });

            item.append(informacion, boton);
            contenedor.appendChild(item);
        });

    } catch (error) {
        contenedor.textContent = 'Error al cargar los platos.';
        console.error(error);
    }
}

formulario.addEventListener('submit', async (e) => {
    e.preventDefault();

    const plato = {
        nombre: document.getElementById('nombre').value,
        descripcion: document.getElementById('descripcion').value,
        categoria: document.getElementById('categoria').value,
        precio: Number(document.getElementById('precio').value),
        imagen: document.getElementById('imagen').value
    };

    try {
        const respuesta = await fetch('/api/platos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(plato)
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            mensaje.textContent = datos.mensaje || 'No se pudo registrar el plato.';
            return;
        }

        mensaje.textContent = 'Plato registrado correctamente.';
        mensaje.style.color = 'green';

        formulario.reset();
        cargarPlatos();

    } catch (error) {
        mensaje.textContent = 'Error de conexión con el servidor.';
    }
});

async function cambiarDisponibilidad(id, disponible) {
    try {
        const respuesta = await fetch(`/api/platos/${id}/disponibilidad`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ disponible })
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            alert(datos.mensaje || 'No se pudo actualizar el plato.');
            return;
        }

        cargarPlatos();

    } catch (error) {
        alert('Error de conexión con el servidor.');
    }
}

document.getElementById('cerrarSesion').addEventListener('click', () => {
    sessionStorage.removeItem('tokenAdmin');
    window.location.href = '/acceso/admin';
});

cargarPlatos();
