import express from 'express';
import { getDb } from '../database/db.js';
import { calculateCourseProgress } from '../lib/validators.js';
import { requireAuthApi, verifySameOrigin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/my', requireAuthApi, (req, res) => {
  const db = getDb();

  const enrolledRows = db.prepare(`
    SELECT
      e.id AS enrollment_id,
      e.enrolled_at,
      e.last_accessed_at,
      c.id AS course_id,
      c.slug,
      c.title,
      c.instructor_name,
      c.category,
      c.duration,
      c.level,
      c.thumbnail,
      c.price,
      (SELECT COUNT(*) FROM lessons l WHERE l.course_id = c.id) AS total_lessons,
      (SELECT COUNT(*) FROM progress p WHERE p.user_id = e.user_id AND p.course_id = c.id AND p.completed = 1) AS completed_lessons
    FROM enrollments e
    INNER JOIN courses c ON c.id = e.course_id
    WHERE e.user_id = ?
    ORDER BY datetime(e.last_accessed_at) DESC, e.id DESC
  `).all(req.user.id);

  const enrolledCourses = enrolledRows.map((row) => {
    const { percentage, isCompleted } = calculateCourseProgress(row.total_lessons, row.completed_lessons);

    const nextLesson = db.prepare(`
      SELECT l.id, l.lesson_order, l.title, l.duration
      FROM lessons l
      WHERE l.course_id = ?
        AND l.id NOT IN (
          SELECT lesson_id FROM progress WHERE user_id = ? AND course_id = ? AND completed = 1
        )
      ORDER BY l.lesson_order ASC
      LIMIT 1
    `).get(row.course_id, req.user.id, row.course_id);

    const firstLesson = nextLesson || db.prepare(`
      SELECT id, lesson_order, title, duration
      FROM lessons
      WHERE course_id = ?
      ORDER BY lesson_order ASC
      LIMIT 1
    `).get(row.course_id);

    return {
      enrollmentId: row.enrollment_id,
      courseId: row.course_id,
      slug: row.slug,
      title: row.title,
      instructorName: row.instructor_name,
      category: row.category,
      duration: row.duration,
      level: row.level,
      thumbnail: row.thumbnail,
      enrolledAt: row.enrolled_at,
      lastAccessedAt: row.last_accessed_at,
      totalLessons: Number(row.total_lessons),
      completedLessons: Number(row.completed_lessons),
      progressPercentage: percentage,
      isCompleted,
      nextLesson: firstLesson || null,
    };
  });

  const completedCourses = enrolledCourses.filter((c) => c.isCompleted);
  const inProgressCourses = enrolledCourses.filter((c) => !c.isCompleted);
  const recentlyAccessed = enrolledCourses.slice(0, 3);

  const completedLessonsCount = enrolledCourses.reduce((acc, c) => acc + c.completedLessons, 0);
  const totalLessonsCount = enrolledCourses.reduce((acc, c) => acc + c.totalLessons, 0);
  const averageProgress = enrolledCourses.length > 0
    ? Math.round(enrolledCourses.reduce((acc, c) => acc + c.progressPercentage, 0) / enrolledCourses.length)
    : 0;

  return res.status(200).json({
    user: req.user,
    stats: {
      enrolledCount: enrolledCourses.length,
      completedCoursesCount: completedCourses.length,
      inProgressCount: inProgressCourses.length,
      completedLessonsCount,
      totalLessonsCount,
      averageProgress,
    },
    enrolledCourses,
    completedCourses,
    recentlyAccessed,
  });
});

router.post('/', requireAuthApi, verifySameOrigin, (req, res) => {
  const courseId = Number(req.body?.courseId);
  if (!Number.isInteger(courseId) || courseId <= 0) {
    return res.status(400).json({ error: 'A valid course ID is required.' });
  }

  const db = getDb();
  const course = db.prepare('SELECT id, title FROM courses WHERE id = ?').get(courseId);
  if (!course) {
    return res.status(404).json({ error: 'Course not found.' });
  }

  const existing = db
    .prepare('SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?')
    .get(req.user.id, courseId);

  if (existing) {
    return res.status(409).json({
      error: 'You are already enrolled in this course.',
      alreadyEnrolled: true,
    });
  }

  const result = db
    .prepare('INSERT INTO enrollments (user_id, course_id) VALUES (?, ?)')
    .run(req.user.id, courseId);

  return res.status(201).json({
    message: `Successfully enrolled in ${course.title}.`,
    enrollment: {
      id: Number(result.lastInsertRowid),
      courseId,
      courseTitle: course.title,
    },
  });
});

router.post('/progress', requireAuthApi, verifySameOrigin, (req, res) => {
  const courseId = Number(req.body?.courseId);
  const lessonId = Number(req.body?.lessonId);
  const completed = req.body?.completed !== false;

  if (!Number.isInteger(courseId) || courseId <= 0 || !Number.isInteger(lessonId) || lessonId <= 0) {
    return res.status(400).json({ error: 'Valid courseId and lessonId are required.' });
  }

  const db = getDb();
  const enrollment = db
    .prepare('SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?')
    .get(req.user.id, courseId);

  if (!enrollment) {
    return res.status(403).json({ error: 'Please enroll in this course before tracking lesson progress.' });
  }

  const lesson = db
    .prepare('SELECT id FROM lessons WHERE id = ? AND course_id = ?')
    .get(lessonId, courseId);

  if (!lesson) {
    return res.status(404).json({ error: 'Lesson not found for this course.' });
  }

  if (completed) {
    db.prepare(`
      INSERT INTO progress (user_id, course_id, lesson_id, completed, completed_at)
      VALUES (?, ?, ?, 1, datetime('now'))
      ON CONFLICT(user_id, lesson_id) DO UPDATE SET completed = 1, completed_at = datetime('now')
    `).run(req.user.id, courseId, lessonId);
  } else {
    db.prepare('DELETE FROM progress WHERE user_id = ? AND lesson_id = ?')
      .run(req.user.id, lessonId);
  }

  db.prepare("UPDATE enrollments SET last_accessed_at = datetime('now') WHERE id = ?")
    .run(enrollment.id);

  const totalLessons = db
    .prepare('SELECT COUNT(*) AS count FROM lessons WHERE course_id = ?')
    .get(courseId).count;

  const progressRows = db
    .prepare('SELECT lesson_id FROM progress WHERE user_id = ? AND course_id = ? AND completed = 1')
    .all(req.user.id, courseId);

  const completedLessonIds = progressRows.map((r) => r.lesson_id);
  const { percentage, isCompleted } = calculateCourseProgress(totalLessons, completedLessonIds.length);

  return res.status(200).json({
    message: completed ? 'Lesson marked as completed.' : 'Lesson marked as incomplete.',
    completedLessonIds,
    progressPercentage: percentage,
    isCompleted,
  });
});

router.post('/access', requireAuthApi, verifySameOrigin, (req, res) => {
  const courseId = Number(req.body?.courseId);
  if (!Number.isInteger(courseId) || courseId <= 0) {
    return res.status(400).json({ error: 'Valid courseId is required.' });
  }

  const db = getDb();
  const result = db
    .prepare("UPDATE enrollments SET last_accessed_at = datetime('now') WHERE user_id = ? AND course_id = ?")
    .run(req.user.id, courseId);

  return res.status(200).json({ updated: result.changes > 0 });
});

router.post('/reviews', requireAuthApi, verifySameOrigin, (req, res) => {
  const courseId = Number(req.body?.courseId);
  const rating = Number(req.body?.rating);
  const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim() : '';

  if (!Number.isInteger(courseId) || courseId <= 0) {
    return res.status(400).json({ error: 'Valid courseId is required.' });
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Please select a star rating between 1 and 5.' });
  }
  if (comment.length < 8 || comment.length > 800) {
    return res.status(400).json({ error: 'Review comment must be between 8 and 800 characters.' });
  }

  const db = getDb();
  const enrollment = db
    .prepare('SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?')
    .get(req.user.id, courseId);

  if (!enrollment) {
    return res.status(403).json({ error: 'Enroll in the course to submit a student review.' });
  }

  const insertResult = db
    .prepare('INSERT INTO course_reviews (course_id, reviewer_name, reviewer_role, rating, comment) VALUES (?, ?, ?, ?, ?)')
    .run(courseId, req.user.name, 'Verified NEXORA Student', rating, comment);

  const avgRow = db
    .prepare('SELECT ROUND(AVG(rating), 1) AS avgRating FROM course_reviews WHERE course_id = ?')
    .get(courseId);

  db.prepare('UPDATE courses SET reviews_count = reviews_count + 1, rating = ? WHERE id = ?')
    .run(avgRow.avgRating || rating, courseId);

  const review = db
    .prepare('SELECT id, reviewer_name, reviewer_role, rating, comment, created_at FROM course_reviews WHERE id = ?')
    .get(Number(insertResult.lastInsertRowid));

  return res.status(201).json({
    message: 'Thank you! Your review has been published.',
    review,
  });
});

export default router;
