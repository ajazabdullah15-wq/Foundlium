const mongoose = require('mongoose');
const { clearMemoryModels } = require('../../src/repositories/memoryModel');

async function setupTestDB() {
  if (process.env.MONGO_URI) {
    process.env.USE_MEMORY_DB = 'false';
    await mongoose.connect(process.env.MONGO_URI);
  } else {
    process.env.USE_MEMORY_DB = 'true';
    clearMemoryModels();
  }
}

async function clearTestDB() {
  if (process.env.USE_MEMORY_DB === 'true') {
    clearMemoryModels();
    return;
  }
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
}

async function teardownTestDB() {
  if (process.env.USE_MEMORY_DB === 'true') {
    clearMemoryModels();
    return;
  }
  await mongoose.disconnect();
}

module.exports = { setupTestDB, clearTestDB, teardownTestDB };
