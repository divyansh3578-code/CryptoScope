require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const authRoutes = require('./routes/auth');

const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

// API routes
app.use('/api/auth', authRoutes);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// Pages that require a logged-in session
const PROTECTED_PAGES = [
  '/index.html',
  '/crypto_portfolio_tracker.html',
  '/learning-section (1).html',
];

function hasValidSession(req) {
  const token = req.cookies && req.cookies.cs_token;
  if (!token) return false;
  try {
    jwt.verify(token, process.env.JWT_SECRET);
    return true;
  } catch (err) {
    return false;
  }
}

// Page access control
app.use((req, res, next) => {
  const pagePath = decodeURIComponent(req.path);

  // Opening the site root goes to login, or to the dashboard if already logged in
  if (pagePath === '/') {
    return res.redirect(hasValidSession(req) ? '/index.html' : '/Login.html');
  }

  if (PROTECTED_PAGES.includes(pagePath) && !hasValidSession(req)) {
    return res.redirect('/Login.html');
  }

  next();
});

// Static frontend (HTML, CSS, JS, images)
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON' });
  }
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cryptoscope';

async function start() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not set. Add it to your .env file.');
  }
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');
  app.listen(PORT, () => console.log(`CryptoScope running on http://localhost:${PORT}`));
}

start().catch((err) => {
  console.error('Startup failed:', err.message);
  process.exit(1);
});