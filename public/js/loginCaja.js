const formulario = document.getElementById('formLogin');
const mensaje = document.getElementById('mensaje');

formulario.addEventListener('submit', async (e) => {
    e.preventDefault();

    const usuario = document.getElementById('usuario').value.trim();
    const password = document.getElementById('password').value;

    try {
        const respuesta = await fetch('/api/cajeros/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ usuario, password })
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || 'Error al iniciar sesión');
        }

        sessionStorage.setItem('tokenCajero', resultado.token);
        sessionStorage.setItem('cajero', JSON.stringify(resultado.cajero));

        window.location.href = '/caja';

    } catch (error) {
        mensaje.textContent = error.message;
        mensaje.style.color = 'red';
    }
});
