import { sesion } from './config.js';
import { authAPI, vehiculosAPI, externoAPI } from './api.js';
import { iniciarRouter, aplicarRuta, navegarA } from './router.js';
import {
  actualizarVistaSesion,
  mostrarMensaje,
  renderizarVehiculos,
  cargarVehiculoEnFormulario,
  resetearFormularioVehiculo
} from './ui.js';


const authMensaje = document.getElementById('auth-mensaje');
const vehiculoMensaje = document.getElementById('vehiculo-mensaje');
const selectorMoneda = document.getElementById('selector-moneda');
const infoTipoCambio = document.getElementById('info-tipo-cambio');

let vehiculosActuales = [];
let estadoDivisa = { moneda: 'MXN', tasa: null };
let estadoFiltros = {
  buscar: '',
  categoria: '',
  disponible: '',
  page: 1,
  limit: 3,
  totalPaginas: 1
};

function dibujarCatalogo() {
  renderizarVehiculos(vehiculosActuales, {
    onEditar: (vehiculo) => {
      mostrarMensaje(vehiculoMensaje, '', 'info');
      cargarVehiculoEnFormulario(vehiculo);
      navegarA('gestion');
    },
    onEliminar: manejarEliminar,
    moneda: estadoDivisa.moneda,
    tasa: estadoDivisa.tasa
  });
}

async function cargarTipoCambio(moneda = 'MXN') {
  if (infoTipoCambio) infoTipoCambio.textContent = 'Consultando API externa...';
  try {
    const data = await externoAPI.obtenerTipoCambio(moneda);
    estadoDivisa = { moneda: data.monedaDestino, tasa: data.tasa };
    if (infoTipoCambio) {
      infoTipoCambio.style.color = '#475569';
      infoTipoCambio.textContent = `1 USD = ${Number(data.tasa).toFixed(2)} ${data.monedaDestino} (${data.fuente})`;
    }
  } catch (error) {
    estadoDivisa = { moneda: 'USD', tasa: null };
    if (infoTipoCambio) {
      infoTipoCambio.style.color = '#dc2626';
      infoTipoCambio.textContent = `Tipo de cambio no disponible (${error.message}). Mostrando precios en USD.`;
    }
  }
  dibujarCatalogo();
}

async function cargarVehiculos() {
  try {
    const params = new URLSearchParams();
    params.set('page', estadoFiltros.page);
    params.set('limit', estadoFiltros.limit);
    if (estadoFiltros.buscar) params.set('buscar', estadoFiltros.buscar);
    if (estadoFiltros.categoria) params.set('categoria', estadoFiltros.categoria);
    if (estadoFiltros.disponible !== '') params.set('disponible', estadoFiltros.disponible);

    const respuesta = await vehiculosAPI.listar(`?${params.toString()}`);
    vehiculosActuales = Array.isArray(respuesta) ? respuesta : respuesta.vehiculos || [];
    estadoFiltros.page = respuesta.pagina || 1;
    estadoFiltros.totalPaginas = respuesta.totalPaginas || 1;

    const infoPag = document.getElementById('info-paginacion');
    const btnAnt = document.getElementById('btn-pagina-anterior');
    const btnSig = document.getElementById('btn-pagina-siguiente');

    if (infoPag) {
      infoPag.textContent = `Página ${estadoFiltros.page} de ${estadoFiltros.totalPaginas} (${respuesta.total ?? vehiculosActuales.length} vehículos)`;
    }
    if (btnAnt) btnAnt.disabled = estadoFiltros.page <= 1;
    if (btnSig) btnSig.disabled = estadoFiltros.page >= estadoFiltros.totalPaginas;

    dibujarCatalogo();
  } catch (error) {
    console.error('Error al cargar vehículos:', error.message);
  }
}

async function manejarEliminar(id) {
  if (!confirm('¿Deseas eliminar este vehículo del inventario?')) return;
  try {
    await vehiculosAPI.eliminar(id);
    mostrarMensaje(vehiculoMensaje, 'Vehículo eliminado correctamente.', 'exito');
    await cargarVehiculos();
  } catch (error) {
    mostrarMensaje(vehiculoMensaje, `No se pudo eliminar: ${error.message}`, 'error');
  }
}

async function manejarAuth(tipo) {
  const username = document.getElementById('auth-username').value.trim();
  const password = document.getElementById('auth-password').value.trim();

  if (!username || !password) {
    mostrarMensaje(authMensaje, 'Completa usuario y contraseña.', 'error');
    return;
  }

  try {
    if (tipo === 'registro') {
      const data = await authAPI.registro({ username, password });
      mostrarMensaje(authMensaje, data.mensaje || 'Usuario registrado. Ahora inicia sesión.', 'exito');
    } else {
      const data = await authAPI.login({ username, password });
      sesion.guardar({ token: data.token, username: data.username, rol: data.rol });
      mostrarMensaje(authMensaje, '', 'info');
      actualizarVistaSesion();
      navegarA('catalogo');
      aplicarRuta();
      await cargarVehiculos();
    }
  } catch (error) {
    mostrarMensaje(authMensaje, error.message, 'error');
  }
}

document.getElementById('btn-login')?.addEventListener('click', (e) => {
  e.preventDefault();
  manejarAuth('login');
});

document.getElementById('btn-registro')?.addEventListener('click', (e) => {
  e.preventDefault();
  manejarAuth('registro');
});

document.getElementById('btn-cerrar-sesion')?.addEventListener('click', async () => {
  try {
    if (sesion.estaActiva()) {
      await authAPI.logout();
    }
  } catch {
    // Si el token ya expiró, igualmente limpiamos la sesión local
  } finally {
    sesion.limpiar();
    resetearFormularioVehiculo();
    document.getElementById('form-auth')?.reset();
    mostrarMensaje(authMensaje, 'Sesión cerrada correctamente.', 'exito');
    actualizarVistaSesion();
    navegarA('acceso');
    aplicarRuta();
    dibujarCatalogo();
  }
});

document.getElementById('btn-cancelar-edicion')?.addEventListener('click', () => {
  resetearFormularioVehiculo();
  mostrarMensaje(vehiculoMensaje, '', 'info');
});

document.getElementById('form-vehiculo')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const idEdicion = document.getElementById('v-id').value;
  const payload = {
    marca: document.getElementById('v-marca').value.trim(),
    modelo: document.getElementById('v-modelo').value.trim(),
    anio: Number(document.getElementById('v-anio').value),
    precio: Number(document.getElementById('v-precio').value),
    color: document.getElementById('v-color').value.trim() || 'No especificado',
    categoria: document.getElementById('v-categoria').value,
    disponible: document.getElementById('v-disponible').checked
  };

  try {
    if (idEdicion) {
      await vehiculosAPI.actualizar(idEdicion, payload);
      mostrarMensaje(vehiculoMensaje, 'Vehículo actualizado correctamente.', 'exito');
    } else {
      await vehiculosAPI.crear(payload);
      mostrarMensaje(vehiculoMensaje, 'Vehículo registrado correctamente.', 'exito');
    }
    resetearFormularioVehiculo();
    await cargarVehiculos();
  } catch (error) {
    mostrarMensaje(vehiculoMensaje, error.message, 'error');
  }
});

document.getElementById('btn-recargar')?.addEventListener('click', cargarVehiculos);

selectorMoneda?.addEventListener('change', (e) => {
  cargarTipoCambio(e.target.value);
});

// Inicialización
function aplicarFiltros() {
  estadoFiltros.buscar = document.getElementById('filtro-buscar')?.value.trim() || '';
  estadoFiltros.categoria = document.getElementById('filtro-categoria')?.value || '';
  estadoFiltros.disponible = document.getElementById('filtro-disponible')?.value || '';
  estadoFiltros.page = 1;
  cargarVehiculos();
}

document.getElementById('btn-filtrar')?.addEventListener('click', aplicarFiltros);
document.getElementById('filtro-categoria')?.addEventListener('change', aplicarFiltros);
document.getElementById('filtro-disponible')?.addEventListener('change', aplicarFiltros);
document.getElementById('filtro-buscar')?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') aplicarFiltros();
});

document.getElementById('btn-limpiar-filtros')?.addEventListener('click', () => {
  document.getElementById('filtro-buscar').value = '';
  document.getElementById('filtro-categoria').value = '';
  document.getElementById('filtro-disponible').value = '';
  aplicarFiltros();
});

document.getElementById('btn-pagina-anterior')?.addEventListener('click', () => {
  if (estadoFiltros.page > 1) {
    estadoFiltros.page -= 1;
    cargarVehiculos();
  }
});

document.getElementById('btn-pagina-siguiente')?.addEventListener('click', () => {
  if (estadoFiltros.page < estadoFiltros.totalPaginas) {
    estadoFiltros.page += 1;
    cargarVehiculos();
  }
});

async function validarSesionInicial() {
  if (!sesion.estaActiva()) {
    actualizarVistaSesion();
    return;
  }

  try {
    const data = await authAPI.perfil();
    sesion.guardar({
      token: sesion.obtenerToken(),
      username: data.usuario.username,
      rol: data.usuario.rol
    });
  } catch {
    sesion.limpiar();
    mostrarMensaje(authMensaje, 'Tu sesión expiró. Inicia sesión nuevamente.', 'error');
  }
  actualizarVistaSesion();
}

// Inicialización
validarSesionInicial().then(() => {
  iniciarRouter();
  cargarVehiculos();
  cargarTipoCambio(selectorMoneda?.value || 'MXN');
});