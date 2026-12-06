import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDb } from './database/db.js';
import { optionalAuth, requireAuthPage } from './middleware/authMiddleware.js';
import authRoutes from './routes/auth.js';
import coursesRoutes from './routes/courses.js';
import enrollmentRoutes from './routes/enrollment.js';
import contactRoutes from './routes/contact.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, 'public');

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  // Initialize SQLite database & seed sample courses on startup
  getDb();

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false }));
  app.use(optionalAuth);

  // Protected student dashboard page guard (blocks unauthenticated direct access)
  app.get(['/dashboard.html', '/dashboard'], requireAuthPage, (_req, res) => {
    res.sendFile(path.join(PUBLIC_DIR, 'dashboard.html'));
  });

  // API endpoints
  app.use('/api/auth', authRoutes);
  app.use('/api/courses', coursesRoutes);
  app.use('/api/enrollments', enrollmentRoutes);
  app.use('/api/contact', contactRoutes);

  // Clean route aliases for HTML pages
  app.get('/courses', (_req, res) => res.sendFile(path.join(PUBLIC_DIR, 'courses.html')));
  app.get('/course-details', (_req, res) => res.sendFile(path.join(PUBLIC_DIR, 'course-details.html')));
  app.get('/login', (_req, res) => res.sendFile(path.join(PUBLIC_DIR, 'login.html')));
  app.get('/signup', (_req, res) => res.sendFile(path.join(PUBLIC_DIR, 'signup.html')));
  app.get('/contact', (_req, res) => res.sendFile(path.join(PUBLIC_DIR, 'contact.html')));

  // Static frontend assets
  app.use(express.static(PUBLIC_DIR));

  // API 404 handler
  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Fallback for unknown HTML routes
  app.use((_req, res) => {
    res.status(404).sendFile(path.join(PUBLIC_DIR, 'index.html'));
  });

  // Global error handler
  app.use((err, _req, res, _next) => {
    console.error('Server error:', err);
    res.status(500).json({ error: 'An unexpected server error occurred. Please try again.' });
  });

  return app;
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isDirectRun) {
  const port = Number(process.env.PORT) || 3000;
  const app = createApp();
  app.listen(port, '0.0.0.0', () => {
    console.log(`NEXORA server running at http://localhost:${port}`);
  });
}
