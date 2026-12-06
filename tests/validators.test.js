import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCourseProgress,
  hashPassword,
  signSessionToken,
  validateContactInput,
  validateLoginInput,
  validateSignupInput,
  verifyPassword,
  verifySessionToken,
} from '../lib/validators.js';
import { createTestDb } from '../database/db.js';

test('validateSignupInput accepts valid registration fields and normalizes email', () => {
  const res = validateSignupInput({
    name: '  Ananya Rao  ',
    email: '  Ananya.Rao@Example.COM ',
    password: 'securePassword123',
  });
  assert.equal(res.valid, true);
  assert.equal(res.sanitized.name, 'Ananya Rao');
  assert.equal(res.sanitized.email, 'ananya.rao@example.com');
});

test('validateSignupInput rejects short password and invalid email', () => {
  const res = validateSignupInput({
    name: 'A',
    email: 'not-an-email',
    password: '123',
  });
  assert.equal(res.valid, false);
  assert.ok(res.errors.name);
  assert.ok(res.errors.email);
  assert.ok(res.errors.password);
});

test('validateLoginInput checks email and non-empty password', () => {
  const bad = validateLoginInput({ email: 'bad', password: '' });
  assert.equal(bad.valid, false);
  const good = validateLoginInput({ email: 'student@nexora.edu', password: 'password123' });
  assert.equal(good.valid, true);
});

test('validateContactInput validates all fields', () => {
  const bad = validateContactInput({
    fullName: 'X',
    email: 'invalid',
    subject: 'Hi',
    message: 'Short',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.fullName);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.subject);
  assert.ok(bad.errors.message);

  const good = validateContactInput({
    fullName: 'Rohan Kulkarni',
    email: 'rohan@nexora.edu',
    subject: 'Course Syllabus Question',
    message: 'Could you share the prerequisites for Machine Learning Fundamentals?',
  });
  assert.equal(good.valid, true);
});

test('hashPassword and verifyPassword securely validate scrypt hashes', () => {
  const hash = hashPassword('MySecretPass#2026');
  assert.ok(hash.includes(':'));
  assert.equal(verifyPassword('MySecretPass#2026', hash), true);
  assert.equal(verifyPassword('WrongPass', hash), false);
});

test('signSessionToken and verifySessionToken validate HMAC integrity and expiry', () => {
  const secret = 'test-secret-key-at-least-32-chars-long';
  const token = signSessionToken({ userId: 42, email: 'student@nexora.edu' }, secret, 600);
  const verified = verifySessionToken(token, secret);
  assert.equal(verified.userId, 42);
  assert.equal(verified.email, 'student@nexora.edu');

  const tampered = token.slice(0, -4) + 'ABCD';
  assert.equal(verifySessionToken(tampered, secret), null);

  const expired = signSessionToken({ userId: 42 }, secret, -10);
  assert.equal(verifySessionToken(expired, secret), null);
});

test('calculateCourseProgress computes percentage and completion state accurately', () => {
  assert.deepEqual(calculateCourseProgress(0, 0), { percentage: 0, isCompleted: false });
  assert.deepEqual(calculateCourseProgress(5, 2), { percentage: 40, isCompleted: false });
  assert.deepEqual(calculateCourseProgress(5, 5), { percentage: 100, isCompleted: true });
});

test('createTestDb initializes SQLite schema and seeds sample courses and lessons', () => {
  const db = createTestDb();
  const courseCount = db.prepare('SELECT COUNT(*) AS c FROM courses').get().c;
  const lessonCount = db.prepare('SELECT COUNT(*) AS c FROM lessons').get().c;
  const reviewCount = db.prepare('SELECT COUNT(*) AS c FROM course_reviews').get().c;
  assert.equal(courseCount, 10);
  assert.ok(lessonCount >= 40);
  assert.ok(reviewCount >= 10);
  db.close();
});
