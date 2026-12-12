const IORedis = require('ioredis');
const config = require('./config');
// BullMQ needs maxRetriesPerRequest=null; Upstash needs TLS (rediss://)
let conn;
function getRedis() {
  if (!conn) {
    conn = new IORedis(config.redisUrl, { maxRetriesPerRequest: null, enableReadyCheck: false });
    conn.on('error', (e) => console.error('[redis]', e.message));
  }
  return conn;
}
module.exports = { getRedis };
