require("dotenv").config();

require("node:dns/promises").setServers(["1.1.1.1", "8.8.8.8"]);
const mongoose = require('mongoose');
const config = require('./config');
async function connectDb() {
  if (!config.mongoUri) throw new Error('MONGODB_URI missing');
  await mongoose.connect(config.mongoUri);
  console.log('[db] MongoDB connected');
}
module.exports = { connectDb };
