import express from 'express';
import { getDb } from '../database/db.js';
import {
  hashPassword,
  signSessionToken,
  validateLoginInput,
  validateSignupInput,
  verifyPassword,
} from '../lib/validators.js';
import {
  clearSessionCookie,
  getSessionSecret,
  requireAuthApi,
  setSessionCookie,
  verifySameOrigin,
} from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', verifySameOrigin, (req, res) => {
  const { name, email, password } = req.body || {};
  const validation = validateSignupInput({ name, email, password });

  if (!validation.valid) {
    return res.status(400).json({
      error: Object.values(validation.errors)[0],
      errors: validation.errors,
    });
  }

  const db = getDb();
  const existing = db
    .prepare('SELECT id FROM users WHERE email = ?')
    .get(validation.sanitized.email);

  if (existing) {
    return res.status(409).json({
      error: 'An account with this email address already exists.',
      errors: { email: 'Email is already registered.' },
    });
  }

  const passwordHash = hashPassword(validation.sanitized.password);
  const result = db
    .prepare('INSERT INTO users (name, email, password_hash, plan) VALUES (?, ?, ?, ?)')
    .run(validation.sanitized.name, validation.sanitized.email, passwordHash, 'Basic');

  const userId = Number(result.lastInsertRowid);
  const user = db
    .prepare('SELECT id, name, email, plan, created_at FROM users WHERE id = ?')
    .get(userId);

  const token = signSessionToken({ userId: user.id, email: user.email }, getSessionSecret());
  setSessionCookie(req, res, token);

  return res.status(201).json({
    message: 'Account created successfully.',
    user,
  });
});

router.post('/login', verifySameOrigin, (req, res) => {
  const { email, password } = req.body || {};
  const validation = validateLoginInput({ email, password });

  if (!validation.valid) {
    return res.status(400).json({
      error: Object.values(validation.errors)[0],
      errors: validation.errors,
    });
  }

  const db = getDb();
  const userRow = db
    .prepare('SELECT id, name, email, password_hash, plan, created_at FROM users WHERE email = ?')
    .get(validation.sanitized.email);

  if (!userRow || !verifyPassword(validation.sanitized.password, userRow.password_hash)) {
    return res.status(401).json({
      error: 'Invalid email address or password.',
    });
  }

  const user = {
    id: userRow.id,
    name: userRow.name,
    email: userRow.email,
    plan: userRow.plan,
    created_at: userRow.created_at,
  };

  const token = signSessionToken({ userId: user.id, email: user.email }, getSessionSecret());
  setSessionCookie(req, res, token);

  return res.status(200).json({
    message: 'Logged in successfully.',
    user,
  });
});

router.post('/logout', verifySameOrigin, (req, res) => {
  clearSessionCookie(req, res);
  return res.status(200).json({ message: 'Logged out successfully.' });
});

router.get('/me', (req, res) => {
  if (!req.user) {
    return res.status(200).json({ authenticated: false, user: null });
  }
  return res.status(200).json({ authenticated: true, user: req.user });
});

router.post('/plan', requireAuthApi, verifySameOrigin, (req, res) => {
  const allowedPlans = ['Basic', 'Pro', 'Premium'];
  const plan = typeof req.body?.plan === 'string' ? req.body.plan.trim() : '';
  if (!allowedPlans.includes(plan)) {
    return res.status(400).json({ error: 'Invalid subscription plan selected.' });
  }

  const db = getDb();
  db.prepare('UPDATE users SET plan = ? WHERE id = ?').run(plan, req.user.id);
  const updatedUser = db
    .prepare('SELECT id, name, email, plan, created_at FROM users WHERE id = ?')
    .get(req.user.id);

  return res.status(200).json({
    message: `Your learning plan has been updated to ${plan}.`,
    user: updatedUser,
  });
});

export default router;
