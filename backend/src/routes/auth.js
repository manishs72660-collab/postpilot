const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const { User } = require('../models');
const config = require('../config');
const { wrap, validate, HttpError, auth } = require('../middleware');

const sign = (u) => jwt.sign({ id: u._id }, config.jwtSecret, { expiresIn: '7d' });
const pub = (u) => ({ id: u._id, name: u.name, email: u.email });

router.post('/register', validate(z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().email(),
  password: z.string().min(6).max(100),
})), wrap(async (req, res) => {
  if (await User.findOne({ email: req.body.email.toLowerCase() })) throw new HttpError(409, 'Email already registered');
  const u = await User.create({ name: req.body.name, email: req.body.email, passwordHash: await bcrypt.hash(req.body.password, 10) });
  res.status(201).json({ token: sign(u), user: pub(u) });
}));

router.post('/login', validate(z.object({ email: z.string().email(), password: z.string().min(1) })), wrap(async (req, res) => {
  const u = await User.findOne({ email: req.body.email.toLowerCase() });
  if (!u || !(await bcrypt.compare(req.body.password, u.passwordHash))) throw new HttpError(401, 'Wrong email or password');
  res.json({ token: sign(u), user: pub(u) });
}));

router.get('/me', auth, wrap(async (req, res) => {
  const u = await User.findById(req.userId);
  if (!u) throw new HttpError(401, 'User not found');
  res.json({ user: pub(u) });
}));

module.exports = router;
