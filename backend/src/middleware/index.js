const jwt = require('jsonwebtoken');
const { ZodError } = require('zod');
const config = require('../config');

class HttpError extends Error {
  constructor(status, message, details) { super(message); this.status = status; this.details = details; }
}
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function auth(req, _res, next) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return next(new HttpError(401, 'Login required'));
  try { req.userId = jwt.verify(token, config.jwtSecret).id; next(); }
  catch { next(new HttpError(401, 'Session expired, please login again')); }
}

const validate = (schema, src = 'body') => (req, _res, next) => {
  const r = schema.safeParse(req[src]);
  if (!r.success) return next(r.error);
  req[src] = r.data; next();
};

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({ error: 'Validation failed', details: err.errors.map((e) => ({ field: e.path.join('.'), message: e.message })) });
  }
  if (err.name === 'CastError') return res.status(400).json({ error: 'Invalid id' });
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 && !err.status ? 'Internal server error' : err.message, details: err.details });
}

module.exports = { HttpError, wrap, auth, validate, errorHandler };
