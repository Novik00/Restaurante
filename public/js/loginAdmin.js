const formulario = document.getElementById('formLogin');
const mensaje = document.getElementById('mensaje');

formulario.addEventListener('submit', async (e) => {
    e.preventDefault();

    const usuario = document.getElementById('usuario').value;
    const password = document.getElementById('password').value;

    try {
        const respuesta = await fetch('/api/admin/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ usuario, password })
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            mensaje.style.color = 'red';
            mensaje.textContent = datos.mensaje;
            return;
        }

        sessionStorage.setItem('tokenAdmin', datos.token);

        window.location.href = '/admin';

    } catch (error) {
        mensaje.style.color = 'red';
        mensaje.textContent = 'No se pudo conectar con el servidor';
    }
});
