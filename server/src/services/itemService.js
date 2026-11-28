const { getModels } = require('../models/registry');
const { sanitizeText, validateItemPayload } = require('../utils/validationUtils');

class ItemService {
  constructor(itemModel = null) {
    this._itemModel = itemModel;
  }

  get Item() {
    return this._itemModel || getModels().Item;
  }

  async listItems(filters = {}) {
    const query = {};
    if (filters.type && ['lost', 'found'].includes(filters.type)) {
      query.type = filters.type;
    }
    if (filters.category && filters.category !== 'All') {
      query.category = filters.category;
    }
    if (filters.status && filters.status !== 'All') {
      query.status = filters.status;
    }
    if (filters.reportedBy) {
      query.reportedBy = filters.reportedBy;
    }
    if (filters.search && filters.search.trim()) {
      const escaped = filters.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [{ title: regex }, { description: regex }, { location: regex }];
    }

    return this.Item.find(query).sort({ createdAt: -1 });
  }

  async getStats() {
    const [totalLost, totalFound, totalResolved] = await Promise.all([
      this.Item.countDocuments({ type: 'lost' }),
      this.Item.countDocuments({ type: 'found' }),
      this.Item.countDocuments({ status: 'resolved' })
    ]);
    return { totalLost, totalFound, totalResolved };
  }

  async getItemById(id) {
    const item = await this.Item.findById(id);
    if (!item) {
      const err = new Error('Item not found');
      err.statusCode = 404;
      throw err;
    }
    return item;
  }

  async createItem(payload, user) {
    const check = validateItemPayload(payload);
    if (!check.valid) {
      const err = new Error('Item validation failed');
      err.statusCode = 400;
      err.errors = check.errors;
      throw err;
    }

    return this.Item.create({
      title: sanitizeText(payload.title, 120),
      type: payload.type,
      category: payload.category,
      location: sanitizeText(payload.location, 150),
      dateOccurred: payload.dateOccurred ? new Date(payload.dateOccurred) : new Date(),
      description: sanitizeText(payload.description, 1000),
      contactHint: sanitizeText(payload.contactHint || 'Message via Foundlium Claims', 150),
      imageUrl: sanitizeText(payload.imageUrl || '', 400),
      status: 'open',
      reportedBy: user.id,
      reporterName: user.name
    });
  }

  async updateItem(id, payload, user) {
    const item = await this.getItemById(id);
    const isOwner = item.reportedBy.toString() === user.id;
    if (!isOwner && user.role !== 'admin') {
      const err = new Error('You do not have permission to edit this item');
      err.statusCode = 403;
      throw err;
    }

    const merged = {
      title: payload.title !== undefined ? payload.title : item.title,
      type: payload.type !== undefined ? payload.type : item.type,
      category: payload.category !== undefined ? payload.category : item.category,
      location: payload.location !== undefined ? payload.location : item.location,
      description: payload.description !== undefined ? payload.description : item.description,
      status: payload.status !== undefined ? payload.status : item.status
    };

    const check = validateItemPayload(merged);
    if (!check.valid) {
      const err = new Error('Item validation failed');
      err.statusCode = 400;
      err.errors = check.errors;
      throw err;
    }

    item.title = sanitizeText(merged.title, 120);
    item.type = merged.type;
    item.category = merged.category;
    item.location = sanitizeText(merged.location, 150);
    item.description = sanitizeText(merged.description, 1000);
    item.status = merged.status;
    if (payload.contactHint !== undefined) {
      item.contactHint = sanitizeText(payload.contactHint, 150);
    }
    if (payload.imageUrl !== undefined) {
      item.imageUrl = sanitizeText(payload.imageUrl, 400);
    }

    return item.save();
  }

  async deleteItem(id, user) {
    const item = await this.getItemById(id);
    const isOwner = item.reportedBy.toString() === user.id;
    if (!isOwner && user.role !== 'admin') {
      const err = new Error('You do not have permission to delete this item');
      err.statusCode = 403;
      throw err;
    }
    await this.Item.findByIdAndDelete(id);
    return item;
  }
}

module.exports = { ItemService, itemService: new ItemService() };
