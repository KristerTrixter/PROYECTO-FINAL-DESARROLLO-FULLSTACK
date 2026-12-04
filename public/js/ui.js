import { sesion } from './config.js';

export function mostrarMensaje(elemento, texto, tipo = 'info') {
  if (!elemento) return;
  elemento.textContent = texto;
  elemento.style.color = tipo === 'error' ? '#dc2626' : '#16a34a';
}

export function actualizarVistaSesion() {
  const nombreUsuario = document.getElementById('nombre-usuario');
  const btnCerrarSesion = document.getElementById('btn-cerrar-sesion');
  const seccionAuth = document.getElementById('seccion-auth');
  const seccionFormulario = document.getElementById('seccion-formulario');

  if (sesion.estaActiva()) {
    const rol = sesion.obtenerRol();
    if (nombreUsuario) nombreUsuario.textContent = `${sesion.obtenerUsuario()} (${rol})`;
    if (btnCerrarSesion) btnCerrarSesion.style.display = 'inline-block';
    if (seccionAuth) seccionAuth.style.display = 'none';
    if (seccionFormulario) seccionFormulario.style.display = 'block';
  } else {
    if (nombreUsuario) nombreUsuario.textContent = 'Modo Invitado (Solo Lectura)';
    if (btnCerrarSesion) btnCerrarSesion.style.display = 'none';
    if (seccionAuth) seccionAuth.style.display = 'block';
    if (seccionFormulario) seccionFormulario.style.display = 'none';
  }
}

export function cargarVehiculoEnFormulario(vehiculo) {
  document.getElementById('v-id').value = vehiculo._id;
  document.getElementById('v-marca').value = vehiculo.marca;
  document.getElementById('v-modelo').value = vehiculo.modelo;
  document.getElementById('v-anio').value = vehiculo.anio;
  document.getElementById('v-precio').value = vehiculo.precio;
  document.getElementById('v-color').value = vehiculo.color || '';
  document.getElementById('v-categoria').value = vehiculo.categoria || 'Sedán';
  document.getElementById('v-disponible').checked = vehiculo.disponible !== false;

  const titulo = document.getElementById('titulo-form-vehiculo');
  const btnGuardar = document.getElementById('btn-guardar-vehiculo');
  const btnCancelar = document.getElementById('btn-cancelar-edicion');

  if (titulo) titulo.innerHTML = '<i class="bi bi-pencil-square"></i> Editar Vehículo';
  if (btnGuardar) btnGuardar.innerHTML = '<i class="bi bi-check-circle"></i> Actualizar Vehículo';
  if (btnCancelar) btnCancelar.style.display = 'inline-block';

  document.getElementById('seccion-formulario')?.scrollIntoView({ behavior: 'smooth' });
}

export function resetearFormularioVehiculo() {
  const form = document.getElementById('form-vehiculo');
  if (form) form.reset();
  const idInput = document.getElementById('v-id');
  if (idInput) idInput.value = '';
  const dispInput = document.getElementById('v-disponible');
  if (dispInput) dispInput.checked = true;

  const titulo = document.getElementById('titulo-form-vehiculo');
  const btnGuardar = document.getElementById('btn-guardar-vehiculo');
  const btnCancelar = document.getElementById('btn-cancelar-edicion');

  if (titulo) titulo.innerHTML = '<i class="bi bi-plus-circle"></i> Registrar Nuevo Vehículo';
  if (btnGuardar) btnGuardar.innerHTML = '<i class="bi bi-save"></i> Guardar Vehículo';
  if (btnCancelar) btnCancelar.style.display = 'none';
}

export function renderizarVehiculos(vehiculos, { onEditar, onEliminar, moneda = 'MXN', tasa = null }) {
  const contenedor = document.getElementById('lista-vehiculos');
  if (!contenedor) return;

  if (!vehiculos.length) {
    contenedor.innerHTML = '<p>No se encontraron vehículos con los criterios actuales.</p>';
    return;
  }

  const esAdmin = sesion.estaActiva() && sesion.obtenerRol() === 'admin';

  contenedor.innerHTML = vehiculos
    .map((v) => {
      const precioUSD = Number(v.precio);
      const precioConvertido =
        moneda !== 'USD' && tasa
          ? `<p class="precio-convertido" style="color:#16a34a; font-weight:600; margin-top:2px;">
               ≈ $${(precioUSD * tasa).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${moneda}
             </p>`
          : '';

      const badgeEstado =
        v.disponible !== false
          ? '<span style="display:inline-block; padding:2px 8px; border-radius:12px; font-size:0.78rem; background:#dcfce7; color:#166534; font-weight:600;">Disponible</span>'
          : '<span style="display:inline-block; padding:2px 8px; border-radius:12px; font-size:0.78rem; background:#fee2e2; color:#991b1b; font-weight:600;">No disponible</span>';

      return `
      <article class="vehiculo-card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <h3 style="margin:0;">${v.marca} ${v.modelo}</h3>
          ${badgeEstado}
        </div>
        <p><strong>Año:</strong> ${v.anio} | <strong>Categoría:</strong> ${v.categoria || 'Sedán'}</p>
        <p><strong>Color:</strong> ${v.color || 'No especificado'}</p>
        <p class="precio">$${precioUSD.toLocaleString('en-US')} USD</p>
        ${precioConvertido}
        ${
          esAdmin
            ? `<div style="display:flex; gap:8px; margin-top:10px;">
                 <button class="btn-editar" data-id="${v._id}" style="background:#1e3a8a; color:#fff; border:none; padding:6px 10px; border-radius:6px; cursor:pointer;">
                   <i class="bi bi-pencil"></i> Editar
                 </button>
                 <button class="btn-eliminar" data-id="${v._id}">
                   <i class="bi bi-trash"></i> Eliminar
                 </button>
               </div>`
            : ''
        }
      </article>
    `;
    })
    .join('');

  if (esAdmin) {
    contenedor.querySelectorAll('.btn-editar').forEach((btn) => {
      btn.addEventListener('click', () => {
        const vehiculo = vehiculos.find((item) => item._id === btn.dataset.id);
        if (vehiculo && onEditar) onEditar(vehiculo);
      });
    });

    contenedor.querySelectorAll('.btn-eliminar').forEach((btn) => {
      btn.addEventListener('click', () => onEliminar(btn.dataset.id));
    });
  }
}