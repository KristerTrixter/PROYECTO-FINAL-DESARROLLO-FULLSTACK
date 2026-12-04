import { API_URL, sesion } from './config.js';

async function peticion(endpoint, opciones = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(opciones.headers || {})
  };

  const token = sesion.obtenerToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const respuesta = await fetch(`${API_URL}${endpoint}`, {
    ...opciones,
    headers
  });

  const datos = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    const mensajeError = datos.mensaje || datos.error || `Error HTTP ${respuesta.status}`;
    throw new Error(mensajeError);
  }

  return datos;
}

export const authAPI = {
  registro: (credenciales) =>
    peticion('/auth/registro', {
      method: 'POST',
      body: JSON.stringify(credenciales)
    }),
  login: (credenciales) =>
    peticion('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credenciales)
    }),
  perfil: () => peticion('/auth/perfil'),
  logout: () =>
    peticion('/auth/logout', {
      method: 'POST'
    })
};

export const vehiculosAPI = {
  listar: (query = '') => peticion(`/vehiculos${query}`),
  crear: (vehiculo) =>
    peticion('/vehiculos', {
      method: 'POST',
      body: JSON.stringify(vehiculo)
    }),
  actualizar: (id, vehiculo) =>
    peticion(`/vehiculos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(vehiculo)
    }),
  eliminar: (id) =>
    peticion(`/vehiculos/${id}`, {
      method: 'DELETE'
    })
};

export const externoAPI = {
  obtenerTipoCambio: (moneda = 'MXN') =>
    peticion(`/externo/tipo-cambio?moneda=${encodeURIComponent(moneda)}`)
};