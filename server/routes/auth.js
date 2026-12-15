import express from 'express';
import bcrypt from 'bcryptjs';
import db from '../db.js';
import { generateToken, requireAuth } from '../middleware/auth.js';

const router = express.Router();
const loginAttempts = new Map();

function checkRateLimit(email) {
  const now = Date.now();
  const record = loginAttempts.get(email);
  if (!record) {
    loginAttempts.set(email, { count: 1, firstAttempt: now });
    return true;
  }
  if (now - record.firstAttempt > 15 * 60 * 1000) {
    loginAttempts.set(email, { count: 1, firstAttempt: now });
    return true;
  }
  if (record.count >= 5) {
    return false;
  }
  record.count += 1;
  return true;
}

// POST /register
router.post('/register', (req, res) => {
  const { name, email, phone = '', password } = req.body;

  if (!name || name.trim().length < 2 || name.trim().length > 50) {
    return res.status(400).json({ error: 'Name must be between 2 and 50 characters.' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ error: 'A valid email is required.' });
  }

  // Mandatory Indian phone number validation
  const rawPhone = String(phone || '').trim();
  if (!rawPhone) {
    return res.status(400).json({ error: 'Phone number is mandatory.' });
  }

  const strippedPhone = rawPhone.replace(/[\s\-\(\)\.]/g, '');
  let normalizedDigits = '';

  if (strippedPhone.startsWith('+91') && strippedPhone.length === 13) {
    normalizedDigits = strippedPhone.slice(3);
  } else if (strippedPhone.startsWith('91') && strippedPhone.length === 12 && /^[6-9]/.test(strippedPhone.slice(2))) {
    normalizedDigits = strippedPhone.slice(2);
  } else if (strippedPhone.startsWith('0') && strippedPhone.length === 11) {
    normalizedDigits = strippedPhone.slice(1);
  } else if (strippedPhone.length === 10) {
    normalizedDigits = strippedPhone;
  }

  if (!normalizedDigits || !/^[6-9]\d{9}$/.test(normalizedDigits)) {
    return res.status(400).json({
      error: 'Please enter a valid 10-digit Indian mobile number (e.g. 9876543210 or +91 98765 43210).'
    });
  }

  const normalizedPhone = `+91 ${normalizedDigits.slice(0, 5)} ${normalizedDigits.slice(5)}`;

  if (!password || password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
  }

  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  if (!hasUpper || !hasLower || !hasNumber) {
    return res.status(400).json({ error: 'Password must include uppercase, lowercase, and numeric characters.' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase().trim());
  if (existing) {
    return res.status(400).json({ error: 'An account with this email already exists.' });
  }

  const password_hash = bcrypt.hashSync(password, 10);
  const verification_code = Math.floor(100000 + Math.random() * 900000).toString();

  const result = db.prepare(`
    INSERT INTO users (name, email, phone, password_hash, is_verified, verification_code)
    VALUES (?, ?, ?, ?, 0, ?)
  `).run(name.trim(), email.toLowerCase().trim(), normalizedPhone, password_hash, verification_code);

  return res.status(201).json({
    message: 'Registration successful. Use the verification code to verify your account.',
    verificationCode: verification_code,
    user: { id: result.lastInsertRowid, name: name.trim(), email: email.toLowerCase().trim(), phone: normalizedPhone }
  });
});

// POST /verify
router.post('/verify', (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) {
    return res.status(400).json({ error: 'Email and verification code are required.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase().trim());
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  if (user.verification_code !== code.trim()) {
    return res.status(400).json({ error: 'Invalid verification code.' });
  }

  db.prepare('UPDATE users SET is_verified = 1, verification_code = NULL WHERE id = ?').run(user.id);

  return res.json({ message: 'Email verified successfully. You can now log in.' });
});

// POST /login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const normalizedEmail = email.toLowerCase().trim();
  if (!checkRateLimit(normalizedEmail)) {
    return res.status(429).json({ error: 'Too many failed attempts. Please try again in 15 minutes.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail);
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const match = bcrypt.compareSync(password, user.password_hash);
  if (!match) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  if (user.is_verified !== 1) {
    return res.status(403).json({ error: 'Please verify your email before logging in.', email: user.email });
  }

  const token = generateToken(user);
  return res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      is_verified: user.is_verified,
      location: user.location
    }
  });
});

// GET /me
router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT id, name, email, phone, location, is_verified, created_at FROM users WHERE id = ?').get(req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }
  return res.json({ user });
});

export default router;
