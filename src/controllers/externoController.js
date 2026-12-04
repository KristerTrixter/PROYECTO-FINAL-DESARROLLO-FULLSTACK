const env = require('../config/env');

const MONEDAS_SOPORTADAS = ['MXN', 'EUR', 'CAD', 'USD'];

async function obtenerTipoCambio(req, res, next) {
  try {
    const moneda = (req.query.moneda || 'MXN').toUpperCase().trim();

    if (!MONEDAS_SOPORTADAS.includes(moneda)) {
      return res.status(400).json({
        ok: false,
        mensaje: `Moneda no soportada. Usa una de: ${MONEDAS_SOPORTADAS.join(', ')}`
      });
    }

    const respuesta = await fetch(env.exchangeApiUrl, {
      signal: AbortSignal.timeout(8000)
    });

    if (!respuesta.ok) {
      return res.status(502).json({
        ok: false,
        mensaje: `Error al consultar la API externa (HTTP ${respuesta.status})`
      });
    }

    const datos = await respuesta.json();

    if (datos.result !== 'success' || !datos.rates || !datos.rates[moneda]) {
      return res.status(502).json({
        ok: false,
        mensaje: 'La API externa devolvió una respuesta inválida o incompleta'
      });
    }

    res.status(200).json({
      ok: true,
      fuente: 'ExchangeRate-API',
      monedaBase: datos.base_code || 'USD',
      monedaDestino: moneda,
      tasa: datos.rates[moneda],
      ultimaActualizacion: datos.time_last_update_utc,
      tasasDisponibles: {
        MXN: datos.rates.MXN,
        EUR: datos.rates.EUR,
        CAD: datos.rates.CAD,
        USD: datos.rates.USD
      }
    });
  } catch (error) {
    if (error.name === 'TimeoutError' || error.name === 'AbortError') {
      return res.status(504).json({
        ok: false,
        mensaje: 'La API externa tardó demasiado en responder (timeout)'
      });
    }
    if (error.cause?.code === 'ENOTFOUND' || error.name === 'TypeError') {
      return res.status(503).json({
        ok: false,
        mensaje: 'No se pudo conectar con el servicio externo de tipo de cambio'
      });
    }
    next(error);
  }
}

module.exports = {
  obtenerTipoCambio,
  MONEDAS_SOPORTADAS
};