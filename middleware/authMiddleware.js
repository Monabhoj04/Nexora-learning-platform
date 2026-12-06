import crypto from 'node:crypto';
import { verifySessionToken } from '../lib/validators.js';
import { getDb } from '../database/db.js';

const SESSION_COOKIE_NAME = 'nexora_session';
const FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

export function getSessionSecret() {
  return process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : FALLBACK_SECRET;
}

export function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return cookies;

  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    const value = pair.slice(idx + 1).trim();
    if (key) {
      try {
        cookies[key] = decodeURIComponent(value);
      } catch {
        cookies[key] = value;
      }
    }
  }
  return cookies;
}

export function isSecureRequest(req) {
  if (req.secure) return true;
  const forwardedProto = req.headers['x-forwarded-proto'];
  if (typeof forwardedProto === 'string' && forwardedProto.split(',')[0].trim() === 'https') {
    return true;
  }
  return false;
}

export function setSessionCookie(req, res, token) {
  const maxAgeSeconds = 60 * 60 * 24 * 7;
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${maxAgeSeconds}`,
  ];

  if (isSecureRequest(req)) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }

  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(req, res) {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
  ];

  if (isSecureRequest(req)) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }

  res.setHeader('Set-Cookie', parts.join('; '));
}

export function getAuthenticatedUser(req) {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;

  const payload = verifySessionToken(token, getSessionSecret());
  if (!payload || !payload.userId) return null;

  const db = getDb();
  const user = db
    .prepare('SELECT id, name, email, plan, created_at FROM users WHERE id = ?')
    .get(payload.userId);

  return user || null;
}

export function optionalAuth(req, _res, next) {
  req.user = getAuthenticatedUser(req);
  next();
}

export function requireAuthApi(req, res, next) {
  const user = getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Authentication required. Please log in to continue.' });
  }
  req.user = user;
  next();
}

export function requireAuthPage(req, res, next) {
  const user = getAuthenticatedUser(req);
  if (!user) {
    const target = encodeURIComponent(req.originalUrl || '/dashboard.html');
    return res.redirect(302, `/login.html?redirect=${target}`);
  }
  req.user = user;
  next();
}

export function verifySameOrigin(req, res, next) {
  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const customHeader = req.headers['x-requested-with'];

  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        return res.status(403).json({ error: 'Cross-origin request rejected.' });
      }
      return next();
    } catch {
      return res.status(403).json({ error: 'Invalid request origin.' });
    }
  }

  if (customHeader === 'XMLHttpRequest' || req.headers['content-type']?.includes('application/json')) {
    return next();
  }

  return res.status(403).json({ error: 'Missing required request verification.' });
}
