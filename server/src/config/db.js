const mongoose = require('mongoose');

async function connectDB(uri) {
  if (process.env.USE_MEMORY_DB === 'true') {
    console.log('Using in-memory repository mode (USE_MEMORY_DB=true)');
    return 'memory://foundlium';
  }

  const connectionUri = uri || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/foundlium';
  await mongoose.connect(connectionUri);
  console.log(`Connected to MongoDB at ${connectionUri}`);
  return connectionUri;
}

async function disconnectDB() {
  if (process.env.USE_MEMORY_DB === 'true') return;
  await mongoose.disconnect();
}

module.exports = { connectDB, disconnectDB };
