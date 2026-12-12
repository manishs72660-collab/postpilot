require("dotenv").config();

require("node:dns/promises").setServers(["1.1.1.1", "8.8.8.8"]);
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./config');
const { auth, errorHandler } = require('./middleware');

function createApp() {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: config.clientUrl === '*' ? true : config.clientUrl.split(',') }));
  app.use(express.json({ limit: '100kb' }));
  app.get('/api/health', (_req, res) => res.json({ ok: true, time: new Date().toISOString() }));
  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/posts', auth, require('./routes/posts'));
  app.use('/api/jobs', auth, require('./routes/jobs'));
  app.use('/api/dashboard', auth, require('./routes/dashboard'));
  app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));
  app.use(errorHandler);
  return app;
}
module.exports = { createApp };
