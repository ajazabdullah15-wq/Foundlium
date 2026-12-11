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

describe('Claims & Community API (Integration Tests)', () => {
  test('allows claimant to submit claim, owner to approve and mark returned', async () => {
    const finderToken = await registerUser('Finder', 'finder@test.com');
    const claimantToken = await registerUser('Claimant', 'claimant@test.com');

    const itemRes = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${finderToken}`)
      .send({
        title: 'Sony Headphones',
        type: 'found',
        category: 'Electronics',
        location: 'Library',
        description: 'Black over-ear wireless headphones in grey case.'
      });
    const itemId = itemRes.body.item._id;

    const claimRes = await request(app)
      .post('/api/claims')
      .set('Authorization', `Bearer ${claimantToken}`)
      .send({
        itemId,
        proofDetails: 'Small scratch on the left earcup and sticker inside case.',
        contactInfo: 'claimant@test.com'
      });
    expect(claimRes.status).toBe(201);
    const claimId = claimRes.body.claim._id;

    const approveRes = await request(app)
      .put(`/api/claims/${claimId}`)
      .set('Authorization', `Bearer ${finderToken}`)
      .send({ status: 'approved', resolutionNote: 'Proof matched' });
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.claim.status).toBe('approved');

    const itemCheck = await request(app).get(`/api/items/${itemId}`);
    expect(itemCheck.body.item.status).toBe('claimed');
  });

  test('supports Community Post CRUD and replies', async () => {
    const token = await registerUser('Community User', 'comm@test.com');

    const createRes = await request(app)
      .post('/api/community')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Found glasses near Cafe',
        tag: 'Sighting',
        location: 'Campus Cafe',
        content: 'Handed black-framed glasses to the cafe cashier.'
      });
    expect(createRes.status).toBe(201);
    const postId = createRes.body.post._id;

    const replyRes = await request(app)
      .post(`/api/community/${postId}/replies`)
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'Thank you for letting everyone know!' });
    expect(replyRes.status).toBe(201);
    expect(replyRes.body.post.replies).toHaveLength(1);

    const editRes = await request(app)
      .put(`/api/community/${postId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Found glasses at Campus Cafe Desk' });
    expect(editRes.status).toBe(200);
    expect(editRes.body.post.title).toBe('Found glasses at Campus Cafe Desk');

    const delRes = await request(app)
      .delete(`/api/community/${postId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.status).toBe(200);
  });

  test('lists claims for users, blocks non-owner approval, and allows claimant withdrawal', async () => {
    const finderToken = await registerUser('Finder Two', 'finder2@test.com');
    const claimantToken = await registerUser('Claimant Two', 'claimant2@test.com');

    const itemRes = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${finderToken}`)
      .send({
        title: 'Silver Keychain',
        type: 'found',
        category: 'Keys',
        location: 'Central Park Gate',
        description: 'Three silver keys attached to a blue fabric lanyard.'
      });
    const itemId = itemRes.body.item._id;

    const claimRes = await request(app)
      .post('/api/claims')
      .set('Authorization', `Bearer ${claimantToken}`)
      .send({
        itemId,
        proofDetails: 'Brass tag has initials M.A. and apartment 4B engraved.',
        contactInfo: 'claimant2@test.com'
      });
    expect(claimRes.status).toBe(201);
    const claimId = claimRes.body.claim._id;

    const listRes = await request(app)
      .get('/api/claims')
      .set('Authorization', `Bearer ${claimantToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.claims).toHaveLength(1);

    const forbiddenApprove = await request(app)
      .put(`/api/claims/${claimId}`)
      .set('Authorization', `Bearer ${claimantToken}`)
      .send({ status: 'approved' });
    expect(forbiddenApprove.status).toBe(403);

    const withdrawRes = await request(app)
      .delete(`/api/claims/${claimId}`)
      .set('Authorization', `Bearer ${claimantToken}`);
    expect(withdrawRes.status).toBe(200);
  });

  test('filters community posts by tag and blocks non-author edits', async () => {
    const authorToken = await registerUser('Author User', 'author@test.com');
    const otherToken = await registerUser('Other User', 'other@test.com');

    const postRes = await request(app)
      .post('/api/community')
      .set('Authorization', `Bearer ${authorToken}`)
      .send({
        title: 'Safety tip for library handovers',
        tag: 'Tip',
        location: 'Main Library',
        content: 'Always meet at the reception desk when returning lost items.'
      });
    expect(postRes.status).toBe(201);
    const postId = postRes.body.post._id;

    const filteredRes = await request(app).get('/api/community?tag=Tip');
    expect(filteredRes.status).toBe(200);
    expect(filteredRes.body.posts).toHaveLength(1);

    const forbiddenEdit = await request(app)
      .put(`/api/community/${postId}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ title: 'Unauthorised Edit Attempt' });
    expect(forbiddenEdit.status).toBe(403);
  });
});
