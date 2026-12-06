import express from 'express';
import { getDb } from '../database/db.js';
import { validateContactInput } from '../lib/validators.js';
import { verifySameOrigin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', verifySameOrigin, (req, res) => {
  const { fullName, email, subject, message } = req.body || {};
  const validation = validateContactInput({ fullName, email, subject, message });

  if (!validation.valid) {
    return res.status(400).json({
      error: Object.values(validation.errors)[0],
      errors: validation.errors,
    });
  }

  const db = getDb();
  const result = db
    .prepare('INSERT INTO contact_messages (full_name, email, subject, message) VALUES (?, ?, ?, ?)')
    .run(
      validation.sanitized.fullName,
      validation.sanitized.email,
      validation.sanitized.subject,
      validation.sanitized.message
    );

  return res.status(201).json({
    message: 'Your message has been received. Our academic support team will reply within 24 hours.',
    ticketId: Number(result.lastInsertRowid),
  });
});

export default router;
