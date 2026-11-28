const request = require('supertest');
const { createApp } = require('../../src/app');
const { setupTestDB, clearTestDB, teardownTestDB } = require('../helpers/testDb');

const app = createApp();

beforeAll(async () => setupTestDB());
afterEach(async () => clearTestDB());
afterAll(async () => teardownTestDB());

describe('Auth API (Integration Tests)', () => {
  test('registers a new user, logs in, and accesses protected /me route', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Muhammad Abdullah Ajaz',
      email: 'ajazabdullah15@gmail.com',
      password: 'password123'
    });

    expect(regRes.status).toBe(201);
    expect(regRes.body.token).toBeDefined();
    expect(regRes.body.user.email).toBe('ajazabdullah15@gmail.com');

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'ajazabdullah15@gmail.com',
      password: 'password123'
    });
    expect(loginRes.status).toBe(200);

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.name).toBe('Muhammad Abdullah Ajaz');
  });

  test('rejects duplicate registration with 409 and wrong password with 401', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Sara Khan',
      email: 'sara@test.com',
      password: 'password123'
    });

    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'Sara Duplicate',
      email: 'sara@test.com',
      password: 'password123'
    });
    expect(dupRes.status).toBe(409);

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'sara@test.com',
      password: 'wrongpassword'
    });
    expect(badLogin.status).toBe(401);
  });

  test('blocks /api/auth/me without a Bearer token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});
