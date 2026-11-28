const request = require('supertest');
const { createApp } = require('../../src/app');
const { setupTestDB, clearTestDB, teardownTestDB } = require('../helpers/testDb');

const app = createApp();

beforeAll(async () => setupTestDB());
afterEach(async () => clearTestDB());
afterAll(async () => teardownTestDB());

async function registerUser(name, email) {
  const res = await request(app).post('/api/auth/register').send({
    name,
    email,
    password: 'password123'
  });
  return res.body.token;
}

describe('Items CRUD API (Integration Tests)', () => {
  test('supports full Create, Read/Filter, Update, and Delete lifecycle with auth checks', async () => {
    const ownerToken = await registerUser('Owner User', 'owner@test.com');
    const otherToken = await registerUser('Other User', 'other@test.com');

    // Create
    const createRes = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        title: 'Silver Keychain',
        type: 'found',
        category: 'Keys',
        location: 'North Gate',
        description: 'Three silver keys attached to a leather fob.'
      });
    expect(createRes.status).toBe(201);
    const itemId = createRes.body.item._id;

    // Read & Filter
    const listRes = await request(app).get('/api/items?type=found&category=Keys&search=Keychain');
    expect(listRes.status).toBe(200);
    expect(listRes.body.items).toHaveLength(1);

    // Ownership protection
    const forbiddenUpdate = await request(app)
      .put(`/api/items/${itemId}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ title: 'Hijacked Title' });
    expect(forbiddenUpdate.status).toBe(403);

    // Owner update
    const updateRes = await request(app)
      .put(`/api/items/${itemId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ status: 'resolved' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.item.status).toBe('resolved');

    // Stats endpoint
    const statsRes = await request(app).get('/api/items/stats');
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.totalFound).toBe(1);
    expect(statsRes.body.totalResolved).toBe(1);

    // Owner delete
    const delRes = await request(app)
      .delete(`/api/items/${itemId}`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(delRes.status).toBe(200);
  });
});
