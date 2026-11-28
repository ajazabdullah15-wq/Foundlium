const MongooseUser = require('./User');
const MongooseItem = require('./Item');
const MongooseClaim = require('./Claim');
const MongooseCommunityPost = require('./CommunityPost');
const { memoryModels } = require('../repositories/memoryModel');

function useMemory() {
  return process.env.USE_MEMORY_DB === 'true';
}

function getModels() {
  if (useMemory()) {
    return memoryModels;
  }
  return {
    User: MongooseUser,
    Item: MongooseItem,
    Claim: MongooseClaim,
    CommunityPost: MongooseCommunityPost
  };
}

module.exports = { getModels, useMemory };
