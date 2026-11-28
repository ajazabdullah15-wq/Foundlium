const request = require('supertest');
const { createApp } = require('../../src/app');
const { setupTestDB, clearTestDB, teardownTestDB } = require('../helpers/testDb');

const app = createApp();

beforeAll(async () => setupTestDB());
afterEach(async () => clearTestDB());
afterAll(async () => teardownTestDB());

describe('End-to-End Recovery Workflow (System Test)', () => {
  test('full recovery journey: report -> search -> claim -> verify -> return -> community story', async () => {
    // 1. Finder registers
    const finderReg = await request(app).post('/api/auth/register').send({
      name: 'Bilal Finder',
      email: 'bilal@e2e.test',
      password: 'password123'
    });
    const finderToken = finderReg.body.token;

    // 2. Finder reports a found wallet
    const reportRes = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${finderToken}`)
      .send({
        title: 'Brown Leather Wallet',
        type: 'found',
        category: 'Documents',
        location: 'Bus Stop 4',
        description: 'Found brown wallet containing a student transit card.'
      });
    expect(reportRes.status).toBe(201);

    // 3. Owner registers and searches Explore
    const ownerReg = await request(app).post('/api/auth/register').send({
      name: 'Abdullah Owner',
      email: 'abdullah@e2e.test',
      password: 'password123'
    });
    const ownerToken = ownerReg.body.token;

    const searchRes = await request(app).get('/api/items?type=found&search=Wallet');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.items).toHaveLength(1);
    const matchedItemId = searchRes.body.items[0]._id;

    // 4. Owner submits ownership claim
    const claimRes = await request(app)
      .post('/api/claims')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        itemId: matchedItemId,
        proofDetails: 'Student card ends in 4821 and holds a green library slip.',
        contactInfo: 'abdullah@e2e.test'
      });
    expect(claimRes.status).toBe(201);
    const claimId = claimRes.body.claim._id;

    // 5. Finder marks item returned after verification
    const returnRes = await request(app)
      .put(`/api/claims/${claimId}`)
      .set('Authorization', `Bearer ${finderToken}`)
      .send({ status: 'returned', resolutionNote: 'Handed over at Campus Reception' });
    expect(returnRes.status).toBe(200);

    // 6. Verify item is now marked resolved and platform stats reflect reunion
    const itemRes = await request(app).get(`/api/items/${matchedItemId}`);
    expect(itemRes.body.item.status).toBe('resolved');

    const statsRes = await request(app).get('/api/items/stats');
    expect(statsRes.body.totalResolved).toBe(1);

    // 7. Owner shares a Success Story in Community
    const storyRes = await request(app)
      .post('/api/community')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        title: 'Wallet returned safely!',
        tag: 'Success Story',
        location: 'Campus Reception',
        content: 'Recovered my wallet quickly using Foundlium claim verification.'
      });
    expect(storyRes.status).toBe(201);
  });
});
