import express from 'express';
import { getDb } from '../database/db.js';
import { CATEGORY_CATALOG } from '../database/seed.js';
import { calculateCourseProgress } from '../lib/validators.js';

const router = express.Router();

router.get('/categories', (_req, res) => {
  const db = getDb();
  const rows = db
    .prepare('SELECT category, COUNT(*) AS count FROM courses GROUP BY category')
    .all();

  const countMap = new Map(rows.map((r) => [r.category, Number(r.count)]));
  const categories = CATEGORY_CATALOG.map((cat) => ({
    ...cat,
    courseCount: countMap.get(cat.name) || 0,
  }));

  return res.status(200).json({ categories });
});

router.get('/', (req, res) => {
  const db = getDb();
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const level = typeof req.query.level === 'string' ? req.query.level.trim() : '';
  const featured = req.query.featured === '1';

  const whereClauses = [];
  const params = [];

  if (q) {
    whereClauses.push('(c.title LIKE ? OR c.description LIKE ? OR c.category LIKE ? OR c.instructor_name LIKE ?)');
    const pattern = `%${q}%`;
    params.push(pattern, pattern, pattern, pattern);
  }

  if (category && category !== 'All') {
    whereClauses.push('c.category = ?');
    params.push(category);
  }

  if (level && level !== 'All') {
    whereClauses.push('c.level = ?');
    params.push(level);
  }

  if (featured) {
    whereClauses.push('c.is_featured = 1');
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
  const sql = `
    SELECT
      c.id, c.slug, c.title, c.instructor_name, c.instructor_role,
      c.description, c.category, c.duration, c.level,
      c.rating, c.reviews_count, c.price, c.thumbnail, c.is_featured,
      (SELECT COUNT(*) FROM lessons l WHERE l.course_id = c.id) AS lesson_count
    FROM courses c
    ${whereSql}
    ORDER BY c.is_featured DESC, c.id ASC
  `;

  const courses = db.prepare(sql).all(...params);

  const statsRow = db.prepare(`
    SELECT
      (SELECT COUNT(*) FROM courses) AS totalCourses,
      (SELECT COUNT(DISTINCT instructor_name) FROM courses) AS totalInstructors,
      (SELECT COUNT(*) FROM users) AS registeredUsers,
      (SELECT COUNT(*) FROM enrollments) AS totalEnrollments
  `).get();

  return res.status(200).json({
    courses,
    total: courses.length,
    stats: {
      courses: Number(statsRow.totalCourses),
      instructors: Number(statsRow.totalInstructors),
      learners: 18400 + Number(statsRow.registeredUsers),
      enrollments: Number(statsRow.totalEnrollments),
    },
  });
});

router.get('/:id', (req, res) => {
  const db = getDb();
  const idOrSlug = String(req.params.id || '').trim();
  const numericId = Number(idOrSlug);

  const courseRow = Number.isInteger(numericId) && numericId > 0
    ? db.prepare('SELECT * FROM courses WHERE id = ?').get(numericId)
    : db.prepare('SELECT * FROM courses WHERE slug = ?').get(idOrSlug);

  if (!courseRow) {
    return res.status(404).json({ error: 'Course not found.' });
  }

  const lessons = db
    .prepare('SELECT id, course_id, lesson_order, title, duration, summary, content FROM lessons WHERE course_id = ? ORDER BY lesson_order ASC')
    .all(courseRow.id);

  const reviews = db
    .prepare('SELECT id, reviewer_name, reviewer_role, rating, comment, created_at FROM course_reviews WHERE course_id = ? ORDER BY id DESC')
    .all(courseRow.id);

  let isEnrolled = false;
  let completedLessonIds = [];
  let progressPercentage = 0;
  let isCompleted = false;

  if (req.user) {
    const enrollment = db
      .prepare('SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?')
      .get(req.user.id, courseRow.id);

    if (enrollment) {
      isEnrolled = true;
      const progressRows = db
        .prepare('SELECT lesson_id FROM progress WHERE user_id = ? AND course_id = ? AND completed = 1')
        .all(req.user.id, courseRow.id);
      completedLessonIds = progressRows.map((row) => row.lesson_id);
      const calc = calculateCourseProgress(lessons.length, completedLessonIds.length);
      progressPercentage = calc.percentage;
      isCompleted = calc.isCompleted;
    }
  }

  let objectives = [];
  try {
    objectives = JSON.parse(courseRow.objectives_json);
  } catch {
    objectives = [];
  }

  return res.status(200).json({
    course: {
      id: courseRow.id,
      slug: courseRow.slug,
      title: courseRow.title,
      instructor_name: courseRow.instructor_name,
      instructor_role: courseRow.instructor_role,
      instructor_bio: courseRow.instructor_bio,
      description: courseRow.description,
      category: courseRow.category,
      duration: courseRow.duration,
      level: courseRow.level,
      rating: courseRow.rating,
      reviews_count: courseRow.reviews_count,
      price: courseRow.price,
      thumbnail: courseRow.thumbnail,
      objectives,
    },
    lessons,
    reviews,
    enrollment: {
      isEnrolled,
      completedLessonIds,
      progressPercentage,
      isCompleted,
    },
  });
});

export default router;
