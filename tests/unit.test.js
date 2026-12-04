const { validarObjectId, validarVehiculo } = require('../src/middlewares/validacionMiddleware');
const { generarToken, verificarToken } = require('../src/middlewares/authMiddleware');
const { requerirRol } = require('../src/middlewares/rolMiddleware');

function crearMockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe('Pruebas Unitarias - Middlewares de Validación y Seguridad', () => {
  test('validarObjectId permite un ObjectId válido de MongoDB', () => {
    const req = { params: { id: '65f1a2b3c4d5e6f7a8b9c0d1' } };
    const res = crearMockRes();
    const next = jest.fn();

    validarObjectId(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
  });

  test('validarObjectId rechaza un ID con formato inválido (400)', () => {
    const req = { params: { id: 'id-invalido-123' } };
    const res = crearMockRes();
    const next = jest.fn();

    validarObjectId(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });

  test('validarVehiculo rechaza año fuera de rango y precio negativo (400)', () => {
    const req = { body: { marca: 'A', modelo: '', anio: 1800, precio: -10 } };
    const res = crearMockRes();
    const next = jest.fn();

    validarVehiculo(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ ok: false, errores: expect.any(Array) })
    );
    expect(next).not.toHaveBeenCalled();
  });

  test('verificarToken valida correctamente un JWT firmado por generarToken', () => {
    const token = generarToken({ _id: '65f1a2b3c4d5e6f7a8b9c0d1', username: 'admin', rol: 'admin' });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = crearMockRes();
    const next = jest.fn();

    verificarToken(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(req.usuario.username).toBe('admin');
    expect(req.usuario.rol).toBe('admin');
  });

  test('requerirRol bloquea con 403 a un usuario regular en rutas de admin', () => {
    const middleware = requerirRol('admin');
    const req = { usuario: { id: '1', username: 'usuario', rol: 'usuario' } };
    const res = crearMockRes();
    const next = jest.fn();

    middleware(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});