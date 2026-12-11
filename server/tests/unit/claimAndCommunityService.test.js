const { ClaimService } = require('../../src/services/claimService');
const { CommunityService } = require('../../src/services/communityService');

describe('ClaimService & CommunityService (Unit Tests)', () => {
  test('createClaim rejects when a user attempts to claim their own item', async () => {
    const mockItemModel = {
      findById: jest.fn(async () => ({ _id: 'item1', reportedBy: { toString: () => 'user1' } }))
    };
    const service = new ClaimService({}, mockItemModel);

    await expect(
      service.createClaim(
        { itemId: 'item1', proofDetails: 'My initials are engraved on the back.', contactInfo: 'u@test.com' },
        { id: 'user1', name: 'Owner', role: 'member' }
      )
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  test('updateClaimStatus rejects invalid status and unauthorised users', async () => {
    const mockClaim = {
      _id: 'claim1',
      itemId: { _id: 'item1', reportedBy: { toString: () => 'owner1' } }
    };
    const mockClaimModel = {
      findById: jest.fn(() => ({ populate: jest.fn(async () => mockClaim) }))
    };
    const service = new ClaimService(mockClaimModel, {});

    await expect(
      service.updateClaimStatus('claim1', { status: 'invalid_state' }, { id: 'owner1', role: 'member' })
    ).rejects.toMatchObject({ statusCode: 400 });

    await expect(
      service.updateClaimStatus('claim1', { status: 'approved' }, { id: 'stranger', role: 'member' })
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  test('deleteClaim throws 403 when non-claimant member tries to withdraw', async () => {
    const mockClaimModel = {
      findById: jest.fn(async () => ({ _id: 'claim1', claimantId: { toString: () => 'claimant1' } }))
    };
    const service = new ClaimService(mockClaimModel, {});

    await expect(
      service.deleteClaim('claim1', { id: 'other-user', role: 'member' })
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  test('CommunityService rejects short replies and unauthorised edits/deletes', async () => {
    const mockPost = { _id: 'post1', title: 'Lost Keys', content: 'Dropped near library entrance', authorId: { toString: () => 'author1' } };
    const mockPostModel = {
      findById: jest.fn(async () => mockPost)
    };
    const service = new CommunityService(mockPostModel);

    await expect(
      service.addReply('post1', 'a', { id: 'user2', name: 'Tester' })
    ).rejects.toMatchObject({ statusCode: 400 });

    await expect(
      service.updatePost('post1', { title: 'Edited Title' }, { id: 'user2', role: 'member' })
    ).rejects.toMatchObject({ statusCode: 403 });

    await expect(
      service.deletePost('post1', { id: 'user2', role: 'member' })
    ).rejects.toMatchObject({ statusCode: 403 });
  });
});
