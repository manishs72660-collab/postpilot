require("dotenv").config();

require("node:dns/promises").setServers(["1.1.1.1", "8.8.8.8"]);
const config = require('./config');
const { connectDb } = require('./db');
const { createApp } = require('./app');
const { seedDemo } = require('./seed');

(async () => {
  await connectDb();
  if (config.seedDemo) await seedDemo();
  if (config.runWorkerInApi) require('./worker').startWorker();
  createApp().listen(config.port, () => console.log(`[api] listening on :${config.port}`));
})().catch((e) => { console.error('Startup failed:', e); process.exit(1); });
