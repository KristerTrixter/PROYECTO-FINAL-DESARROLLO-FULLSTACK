const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const conectarDB = require('../src/config/db');

let tokenAdmin = '';
let tokenUsuario = '';
let vehiculoCreadoId = '';

beforeAll(async () => {
  await conectarDB();

  const resAdmin = await request(app)
    .post('/api/auth/login')
    .send({ username: 'admin', password: 'Admin123!' });
  tokenAdmin = resAdmin.body.token;

  const resUsuario = await request(app)
    .post('/api/auth/login')
    .send({ username: 'usuario', password: 'Usuario123!' });
  tokenUsuario = resUsuario.body.token;
}, 15000);

afterAll(async () => {
  await mongoose.connection.close();
});

describe('Pruebas Funcionales - API AutoGest FullStack', () => {
  test('GET /api/estado responde 200 OK', async () => {
    const res = await request(app).get('/api/estado');
    expect(res.statusCode).toBe(200);
    expect(res.body.ok).toBe(true);
  });

  test('GET /api/auth/perfil devuelve perfil autenticado sin exponer password', async () => {
    const res = await request(app)
      .get('/api/auth/perfil')
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.usuario.rol).toBe('admin');
    expect(res.body.usuario.password).toBeUndefined();
  });

  test('POST /api/vehiculos sin token devuelve 401 Unauthorized', async () => {
    const res = await request(app)
      .post('/api/vehiculos')
      .send({ marca: 'Nissan', modelo: 'Sentra', anio: 2024, precio: 21000 });
    expect(res.statusCode).toBe(401);
  });

  test('CRUD completo: crear (201), consultar/filtrar (200), actualizar (200) y eliminar (200)', async () => {
    // CREATE
    const resCreate = await request(app)
      .post('/api/vehiculos')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        marca: 'Nissan',
        modelo: 'Versa Test',
        anio: 2025,
        precio: 19500,
        color: 'Plata',
        categoria: 'Sedán',
        disponible: true
      });
    expect(resCreate.statusCode).toBe(201);
    vehiculoCreadoId = resCreate.body.vehiculo._id;

    // READ con filtros y paginación
    const resGet = await request(app).get('/api/vehiculos?buscar=Versa&page=1&limit=3');
    expect(resGet.statusCode).toBe(200);
    expect(resGet.body.vehiculos.length).toBeGreaterThanOrEqual(1);

    // BLOQUEO POR ROL: usuario regular intenta eliminar (403)
    const resForbidden = await request(app)
      .delete(`/api/vehiculos/${vehiculoCreadoId}`)
      .set('Authorization', `Bearer ${tokenUsuario}`);
    expect(resForbidden.statusCode).toBe(403);

    // UPDATE (admin)
    const resUpdate = await request(app)
      .put(`/api/vehiculos/${vehiculoCreadoId}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({
        marca: 'Nissan',
        modelo: 'Versa Test',
        anio: 2025,
        precio: 20500,
        color: 'Azul',
        categoria: 'Sedán',
        disponible: true
      });
    expect(resUpdate.statusCode).toBe(200);
    expect(resUpdate.body.vehiculo.precio).toBe(20500);

    // DELETE (admin)
    const resDelete = await request(app)
      .delete(`/api/vehiculos/${vehiculoCreadoId}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(resDelete.statusCode).toBe(200);
  });

  test('API Externa: devuelve tipo de cambio MXN (200) y rechaza moneda inválida (400)', async () => {
    const resOk = await request(app).get('/api/externo/tipo-cambio?moneda=MXN');
    expect(resOk.statusCode).toBe(200);
    expect(typeof resOk.body.tasa).toBe('number');

    const resBad = await request(app).get('/api/externo/tipo-cambio?moneda=XYZ');
    expect(resBad.statusCode).toBe(400);
  });

  test('API Externa: maneja error de red devolviendo 503 controlado', async () => {
    const spyFetch = jest.spyOn(global, 'fetch').mockRejectedValueOnce(new TypeError('fetch failed'));
    const res = await request(app).get('/api/externo/tipo-cambio?moneda=MXN');
    expect(res.statusCode).toBe(503);
    expect(res.body.ok).toBe(false);
    spyFetch.mockRestore();
  });
});