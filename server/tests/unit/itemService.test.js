const { ItemService } = require('../../src/services/itemService');

describe('ItemService (Unit Tests with Mocked Model)', () => {
  test('createItem sanitizes input and attaches reporter details', async () => {
    const mockModel = {
      create: jest.fn(async (doc) => ({ _id: 'item1', ...doc }))
    };
    const service = new ItemService(mockModel);

    const created = await service.createItem(
      {
        title: '  Blue Umbrella  ',
        type: 'found',
        category: 'Other',
        location: 'Student Union',
        description: 'Found leaning against the main entrance bench.'
      },
      { id: 'u1', name: 'Sara Khan' }
    );

    expect(mockModel.create).toHaveBeenCalledTimes(1);
    expect(created.title).toBe('Blue Umbrella');
    expect(created.reportedBy).toBe('u1');
    expect(created.status).toBe('open');
  });

  test('updateItem throws 403 when non-owner member attempts to edit', async () => {
    const mockItem = {
      _id: 'item1',
      title: 'Existing Title',
      reportedBy: { toString: () => 'owner-id' }
    };
    const mockModel = {
      findById: jest.fn(async () => mockItem)
    };
    const service = new ItemService(mockModel);

    await expect(
      service.updateItem('item1', { title: 'Changed Title' }, { id: 'other-user', role: 'member' })
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  test('getItemById throws 404 when item does not exist', async () => {
    const mockModel = {
      findById: jest.fn(async () => null)
    };
    const service = new ItemService(mockModel);

    await expect(service.getItemById('missing-id')).rejects.toMatchObject({ statusCode: 404 });
  });
});
