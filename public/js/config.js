export const API_URL = '/api';

export const sesion = {
  obtenerToken: () => localStorage.getItem('token_jwt'),
  obtenerUsuario: () => localStorage.getItem('usuario_nombre'),
  obtenerRol: () => localStorage.getItem('usuario_rol') || 'invitado',

  guardar({ token, username, rol = 'usuario' }) {
    localStorage.setItem('token_jwt', token);
    localStorage.setItem('usuario_nombre', username);
    localStorage.setItem('usuario_rol', rol);
  },

  limpiar() {
    localStorage.removeItem('token_jwt');
    localStorage.removeItem('usuario_nombre');
    localStorage.removeItem('usuario_rol');
  },

  estaActiva() {
    return Boolean(localStorage.getItem('token_jwt'));
  }
};