import crypto from 'node:crypto';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export function validateSignupInput({ name, email, password }) {
  const errors = {};
  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = normalizeEmail(email);
  const rawPassword = typeof password === 'string' ? password : '';

  if (cleanName.length < 2 || cleanName.length > 80) {
    errors.name = 'Full name must be between 2 and 80 characters.';
  }

  if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 160) {
    errors.email = 'Please enter a valid email address.';
  }

  if (rawPassword.length < 8 || rawPassword.length > 128) {
    errors.password = 'Password must be at least 8 characters long.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      name: cleanName,
      email: cleanEmail,
      password: rawPassword,
    },
  };
}

export function validateLoginInput({ email, password }) {
  const errors = {};
  const cleanEmail = normalizeEmail(email);
  const rawPassword = typeof password === 'string' ? password : '';

  if (!EMAIL_REGEX.test(cleanEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!rawPassword) {
    errors.password = 'Password is required.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      email: cleanEmail,
      password: rawPassword,
    },
  };
}

export function validateContactInput({ fullName, email, subject, message }) {
  const errors = {};
  const cleanName = typeof fullName === 'string' ? fullName.trim() : '';
  const cleanEmail = normalizeEmail(email);
  const cleanSubject = typeof subject === 'string' ? subject.trim() : '';
  const cleanMessage = typeof message === 'string' ? message.trim() : '';

  if (cleanName.length < 2 || cleanName.length > 100) {
    errors.fullName = 'Full name must be between 2 and 100 characters.';
  }

  if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 160) {
    errors.email = 'Please enter a valid email address.';
  }

  if (cleanSubject.length < 3 || cleanSubject.length > 150) {
    errors.subject = 'Subject must be between 3 and 150 characters.';
  }

  if (cleanMessage.length < 10 || cleanMessage.length > 3000) {
    errors.message = 'Message must be between 10 and 3000 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      fullName: cleanName,
      email: cleanEmail,
      subject: cleanSubject,
      message: cleanMessage,
    },
  };
}

export function calculateCourseProgress(totalLessons, completedLessons) {
  const total = Math.max(0, Number(totalLessons) || 0);
  const completed = Math.max(0, Math.min(total, Number(completedLessons) || 0));
  if (total === 0) {
    return { percentage: 0, isCompleted: false };
  }
  const percentage = Math.round((completed / total) * 100);
  return {
    percentage,
    isCompleted: completed === total,
  };
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

export function verifyPassword(password, storedHash) {
  if (typeof storedHash !== 'string' || !storedHash.includes(':')) {
    return false;
  }
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;

  const keyBuffer = Buffer.from(keyHex, 'hex');
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derivedBuffer.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
}

export function signSessionToken(payload, secret, ttlSeconds = 60 * 60 * 24 * 7) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const body = Buffer.from(JSON.stringify({ ...payload, exp })).toString('base64url');
  const data = `${header}.${body}`;
  const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

export function verifySessionToken(token, secret) {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const data = `${header}.${body}`;
  const expectedSig = crypto.createHmac('sha256', secret).update(data).digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!decoded || typeof decoded.exp !== 'number' || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}
