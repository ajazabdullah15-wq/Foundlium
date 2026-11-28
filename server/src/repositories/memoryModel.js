const crypto = require('crypto');

function generateId() {
  return crypto.randomBytes(12).toString('hex');
}

function matchesQuery(doc, query = {}) {
  for (const [key, condition] of Object.entries(query)) {
    if (key === '$or' && Array.isArray(condition)) {
      const anyMatch = condition.some((subQuery) => matchesQuery(doc, subQuery));
      if (!anyMatch) return false;
      continue;
    }

    const val = doc[key];
    if (condition instanceof RegExp) {
      if (typeof val !== 'string' || !condition.test(val)) return false;
    } else if (condition && typeof condition === 'object' && Array.isArray(condition.$in)) {
      const strVal = val ? String(val) : '';
      const allowed = condition.$in.map((v) => String(v));
      if (!allowed.includes(strVal)) return false;
    } else {
      const left = val && val._id ? String(val._id) : String(val ?? '');
      const right = condition && condition._id ? String(condition._id) : String(condition ?? '');
      if (left !== right) return false;
    }
  }
  return true;
}

class MemoryQuery {
  constructor(items, populator) {
    this._items = items;
    this._populator = populator;
    this._populateField = null;
    this._sortSpec = null;
    this._selectField = null;
    this._single = false;
  }

  single() {
    this._single = true;
    return this;
  }

  populate(field) {
    this._populateField = field;
    return this;
  }

  sort(spec) {
    this._sortSpec = spec;
    return this;
  }

  select(field) {
    this._selectField = field;
    return this;
  }

  _execute() {
    let result = this._items.map((item) => item._clone());

    if (this._sortSpec && this._sortSpec.createdAt) {
      const dir = this._sortSpec.createdAt;
      result.sort((a, b) => (new Date(a.createdAt) - new Date(b.createdAt)) * dir);
    }

    if (this._populateField && this._populator) {
      result = result.map((doc) => this._populator(doc, this._populateField));
    }

    if (this._selectField === '_id') {
      result = result.map((doc) => ({ _id: doc._id }));
    }

    if (this._single) {
      return result[0] || null;
    }
    return result;
  }

  then(resolve, reject) {
    try {
      resolve(this._execute());
    } catch (err) {
      reject(err);
    }
  }
}

class MemoryCollection {
  constructor(name, options = {}) {
    this.name = name;
    this.store = new Map();
    this.populator = options.populator || null;
    this.defaults = options.defaults || {};
    this.isUser = Boolean(options.isUser);
  }

  _wrap(raw) {
    const self = this;
    const doc = {
      ...raw,
      async save() {
        doc.updatedAt = new Date();
        if (Array.isArray(doc.replies)) {
          doc.replies = doc.replies.map((r) => ({
            _id: r._id || generateId(),
            createdAt: r.createdAt || new Date(),
            ...r
          }));
        }
        const plain = { ...doc };
        delete plain.save;
        delete plain._clone;
        delete plain.toSafeJSON;
        self.store.set(plain._id, plain);
        return self._wrap(plain);
      },
      _clone() {
        return self._wrap({ ...raw, replies: raw.replies ? raw.replies.map((r) => ({ ...r })) : undefined });
      }
    };

    if (self.isUser) {
      doc.toSafeJSON = function toSafeJSON() {
        return {
          id: doc._id.toString(),
          name: doc.name,
          email: doc.email,
          role: doc.role,
          createdAt: doc.createdAt
        };
      };
    }

    return doc;
  }

  async create(input) {
    if (Array.isArray(input)) {
      const results = [];
      for (const item of input) {
        results.push(await this.create(item));
      }
      return results;
    }
    const now = new Date();
    const record = {
      ...this.defaults,
      ...input,
      _id: input._id || generateId(),
      createdAt: input.createdAt || now,
      updatedAt: now
    };
    if (Array.isArray(record.replies)) {
      record.replies = record.replies.map((r) => ({
        _id: r._id || generateId(),
        createdAt: r.createdAt || now,
        ...r
      }));
    }
    this.store.set(record._id, record);
    return this._wrap(record);
  }

  find(query = {}) {
    const matched = [];
    for (const raw of this.store.values()) {
      if (matchesQuery(raw, query)) {
        matched.push(this._wrap(raw));
      }
    }
    return new MemoryQuery(matched, this.populator);
  }

  async findOne(query = {}) {
    for (const raw of this.store.values()) {
      if (matchesQuery(raw, query)) {
        return this._wrap(raw);
      }
    }
    return null;
  }

  findById(id) {
    const raw = this.store.get(String(id));
    const list = raw ? [this._wrap(raw)] : [];
    return new MemoryQuery(list, this.populator).single();
  }

  async findByIdAndUpdate(id, update) {
    const raw = this.store.get(String(id));
    if (!raw) return null;
    const updated = { ...raw, ...update, updatedAt: new Date() };
    this.store.set(String(id), updated);
    return this._wrap(updated);
  }

  async findByIdAndDelete(id) {
    const raw = this.store.get(String(id));
    if (!raw) return null;
    this.store.delete(String(id));
    return this._wrap(raw);
  }

  async countDocuments(query = {}) {
    let count = 0;
    for (const raw of this.store.values()) {
      if (matchesQuery(raw, query)) count += 1;
    }
    return count;
  }

  async deleteMany() {
    this.store.clear();
  }
}

function createMemoryModels() {
  const User = new MemoryCollection('User', { isUser: true, defaults: { role: 'member' } });
  const Item = new MemoryCollection('Item', {
    defaults: { status: 'open', contactHint: 'Message via Foundlium Claims', imageUrl: '' }
  });
  const Claim = new MemoryCollection('Claim', {
    defaults: { status: 'pending', resolutionNote: '' },
    populator: (doc, field) => {
      if (field === 'itemId' && doc.itemId) {
        const refId = typeof doc.itemId === 'object' ? doc.itemId._id : doc.itemId;
        const found = Item.store.get(String(refId));
        if (found) {
          doc.itemId = { ...found };
        }
      }
      return doc;
    }
  });
  const CommunityPost = new MemoryCollection('CommunityPost', {
    defaults: { tag: 'Question', location: 'General', replies: [] }
  });

  return { User, Item, Claim, CommunityPost };
}

const memoryModels = createMemoryModels();

function clearMemoryModels() {
  memoryModels.User.store.clear();
  memoryModels.Item.store.clear();
  memoryModels.Claim.store.clear();
  memoryModels.CommunityPost.store.clear();
}

module.exports = { memoryModels, clearMemoryModels, createMemoryModels };
