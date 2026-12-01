const token = sessionStorage.getItem('tokenAdmin');

if (!token) {
    window.location.href = '/acceso/admin';
}

const formulario = document.getElementById('formMenu');
const mensaje = document.getElementById('mensaje');
const platosFormulario = document.getElementById('platosFormulario');
const contenedorMenus = document.getElementById('contenedorMenus');

for (let i = 1; i <= 4; i++) {
    const bloque = document.createElement('div');
    bloque.className = 'plato-formulario';

    bloque.innerHTML = `
        <h3>Plato ${i}</h3>

        <label>Nombre</label>
        <input type="text" class="nombre" required>

        <label>Descripción</label>
        <input type="text" class="descripcion">

        <label>Imagen</label>
        <input type="text" class="imagen" placeholder="ejemplo.jpg">

        <label>Precio</label>
        <input type="number" class="precio" value="12" min="0.01" step="0.01" required>
    `;

    platosFormulario.appendChild(bloque);
}

formulario.addEventListener('submit', async (e) => {
    e.preventDefault();

    const bloques = document.querySelectorAll('.plato-formulario');

    const platos = Array.from(bloques).map(bloque => ({
        nombre: bloque.querySelector('.nombre').value,
        descripcion: bloque.querySelector('.descripcion').value,
        imagen: bloque.querySelector('.imagen').value,
        precio: Number(bloque.querySelector('.precio').value),
        disponible: true
    }));

    if (platos.some(plato => plato.precio !== 12)) {
        mensaje.textContent = 'Cada plato del menú debe costar S/12.';
        mensaje.style.color = 'red';
        return;
    }

    const fecha = document.getElementById('fecha').value;

    const [anio, mes, dia] = fecha.split('-');
    const fechaISO = `${anio}-${mes}-${dia}T00:00:00.000Z`;

    try {
        const respuesta = await fetch('/api/menu-del-dia', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                fecha: fechaISO,
                platos
            })
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            mensaje.textContent = datos.mensaje || 'No se pudo registrar el menú.';
            mensaje.style.color = 'red';
            return;
        }

        mensaje.textContent = 'Menú registrado correctamente.';
        mensaje.style.color = 'green';

        formulario.reset();

        document.querySelectorAll('.precio').forEach(input => {
            input.value = 12;
        });

        cargarMenus();

    } catch (error) {
        mensaje.textContent = 'Error de conexión con el servidor.';
    }
});

async function cargarMenus() {
    try {
        const respuesta = await fetch('/api/menu-del-dia');
        const menus = await respuesta.json();

        const lista = Array.isArray(menus) ? menus : menus.menus;

        if (!Array.isArray(lista)) {
            throw new Error('Formato de respuesta inesperado');
        }

        contenedorMenus.innerHTML = '';

        if (lista.length === 0) {
            contenedorMenus.textContent = 'No hay menús registrados.';
            return;
        }

        lista.forEach(menu => {
            const bloque = document.createElement('div');
            bloque.className = 'menu-item';

            const titulo = document.createElement('h3');
            titulo.textContent =
                `Menú del ${new Date(menu.fecha).toLocaleDateString('es-PE', { timeZone: 'UTC' })}`;

            bloque.appendChild(titulo);

            menu.platos.forEach(plato => {
                const fila = document.createElement('div');
                fila.className = 'menu-plato';

                const informacion = document.createElement('div');

                const nombre = document.createElement('strong');
                nombre.textContent = plato.nombre;

                const detalle = document.createElement('p');
                detalle.textContent =
                    `S/ ${Number(plato.precio).toFixed(2)} · ${
                        plato.disponible ? 'Disponible' : 'Agotado'
                    }`;

                informacion.append(nombre, detalle);

                const boton = document.createElement('button');
                boton.textContent = plato.disponible
                    ? 'Marcar agotado'
                    : 'Habilitar';

                boton.addEventListener('click', () => {
                    cambiarDisponibilidad(menu._id, plato._id, !plato.disponible);
                });

                fila.append(informacion, boton);
                bloque.appendChild(fila);
            });

            contenedorMenus.appendChild(bloque);
        });

    } catch (error) {
        contenedorMenus.textContent = 'Error al cargar los menús.';
        console.error(error);
    }
}

async function cambiarDisponibilidad(menuId, platoId, disponible) {
    try {
        const respuesta = await fetch(
            `/api/menu-del-dia/${menuId}/platos/${platoId}/disponibilidad`,
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ disponible })
            }
        );

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            alert(datos.mensaje || 'No se pudo actualizar la disponibilidad.');
            return;
        }

        cargarMenus();

    } catch (error) {
        alert('Error de conexión con el servidor.');
    }
}

document.getElementById('cerrarSesion').addEventListener('click', () => {
    sessionStorage.removeItem('tokenAdmin');
    window.location.href = '/acceso/admin';
});

cargarMenus();
