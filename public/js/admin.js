const token = sessionStorage.getItem('tokenAdmin');

if (!token) {
    window.location.href = '/acceso/admin';
}

document.getElementById('cerrarSesion').addEventListener('click', () => {
    sessionStorage.removeItem('tokenAdmin');
    window.location.href = '/acceso/admin';
});
