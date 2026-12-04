import { sesion } from './config.js';

const RUTAS_VALIDAS = ['catalogo', 'gestion', 'acceso'];

export function obtenerRutaActual() {
  const hash = window.location.hash.replace('#', '').trim();
  return RUTAS_VALIDAS.includes(hash) ? hash : 'catalogo';
}

export function navegarA(ruta) {
  window.location.hash = `#${ruta}`;
}

export function aplicarRuta() {
  let ruta = obtenerRutaActual();

  // Protección de ruta en frontend: #gestion requiere sesión iniciada
  if (ruta === 'gestion' && !sesion.estaActiva()) {
    const authMsg = document.getElementById('auth-mensaje');
    if (authMsg) {
      authMsg.textContent = 'Inicia sesión para acceder a la gestión de vehículos.';
      authMsg.style.color = '#dc2626';
    }
    ruta = 'acceso';
    window.history.replaceState(null, '', '#acceso');
  }

  const seccionAuth = document.getElementById('seccion-auth');
  const seccionCuenta = document.getElementById('seccion-cuenta');
  const seccionFormulario = document.getElementById('seccion-formulario');
  const seccionCatalogo = document.getElementById('seccion-catalogo');

  if (seccionAuth) seccionAuth.style.display = 'none';
  if (seccionCuenta) seccionCuenta.style.display = 'none';
  if (seccionFormulario) seccionFormulario.style.display = 'none';
  if (seccionCatalogo) seccionCatalogo.style.display = 'none';

  if (ruta === 'catalogo' && seccionCatalogo) {
    seccionCatalogo.style.display = 'block';
  } else if (ruta === 'gestion' && seccionFormulario) {
    seccionFormulario.style.display = 'block';
  } else if (ruta === 'acceso') {
    if (sesion.estaActiva() && seccionCuenta) {
      seccionCuenta.style.display = 'block';
      const cuentaUsuario = document.getElementById('cuenta-usuario');
      const cuentaRol = document.getElementById('cuenta-rol');
      const cuentaPermisos = document.getElementById('cuenta-permisos');
      const rol = sesion.obtenerRol();
      if (cuentaUsuario) cuentaUsuario.textContent = sesion.obtenerUsuario();
      if (cuentaRol) cuentaRol.textContent = rol;
      if (cuentaPermisos) {
        cuentaPermisos.textContent =
          rol === 'admin'
            ? 'Consultar catálogo, crear, editar y eliminar vehículos.'
            : 'Consultar catálogo y registrar nuevos vehículos.';
      }
    } else if (seccionAuth) {
      seccionAuth.style.display = 'block';
    }
  }

  // Resaltar pestaña activa en la barra de navegación
  document.querySelectorAll('.nav-link').forEach((enlace) => {
    const activo = enlace.dataset.ruta === ruta;
    enlace.style.background = activo ? 'rgba(255,255,255,0.22)' : 'transparent';
    enlace.style.fontWeight = activo ? '700' : '500';
  });
}

export function iniciarRouter() {
  window.addEventListener('hashchange', aplicarRuta);
  aplicarRuta();
}