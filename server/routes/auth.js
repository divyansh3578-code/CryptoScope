const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const User = require('../models/User');

const router = express.Router();

const COOKIE_NAME = 'cs_token';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-zA-Z0-9_]{3,30}$/;

// Limit login attempts per IP to slow down password guessing
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Try again in 15 minutes.' },
});

function issueSession(res, user) {
  const token = jwt.sign(
    { sub: user.id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,                 // JavaScript on the page can't read it
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

// POST /api/auth/signup
router.post('/signup', async (req, res, next) => {
  try {
    const firstName = String(req.body.first_name || '').trim();
    const lastName  = String(req.body.last_name || '').trim();
    const email     = String(req.body.email || '').trim().toLowerCase();
    const username  = String(req.body.username || '').trim().replace(/^@/, '').toLowerCase();
    const password  = String(req.body.password || '');
    const confirm   = String(req.body.confirm_password || '');

    if (!firstName || !lastName) return res.status(400).json({ error: 'First and last name are required' });
    if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Enter a valid email address' });
    if (!USERNAME_RE.test(username)) return res.status(400).json({ error: 'Username must be 3-30 letters, numbers or underscores' });
    if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters' });
    if (password.length > 72) return res.status(400).json({ error: 'Password is too long' });
    if (password !== confirm) return res.status(400).json({ error: 'Passwords do not match' });

    const exists = await User.findOne({ $or: [{ email }, { username }] }).lean();
    if (exists) return res.status(409).json({ error: 'Email or username already exists' });

    const hash = await bcrypt.hash(password, 12);
    const user = await User.create({ firstName, lastName, username, email, password: hash });

    res.status(201).json({ ok: true, user });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Email or username already exists' });
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

    const user = await User.findOne({ email });
    // Same message for "no such user" and "wrong password" so emails can't be probed
    const ok = user && (await bcrypt.compare(password, user.password));
    if (!ok) return res.status(401).json({ error: 'Incorrect email or password' });

    issueSession(res, user);
    res.json({ ok: true, username: user.username });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  res.clearCookie(COOKIE_NAME);
  res.json({ ok: true });
});

module.exports = router;
