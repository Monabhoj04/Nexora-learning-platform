# NEXORA — Learn Beyond Limits

NEXORA is a full-stack online learning platform built with **HTML5**, **CSS3**, **Vanilla JavaScript**, **Node.js**, **Express.js**, and **SQLite**.

## Key Features

- **Dark-Themed Commercial EdTech UI**: Deep navy (`#080B16`), charcoal (`#111827`), and card surfaces (`#171F32`) with electric purple (`#8B5CF6`) and cyan (`#38BDF8`) accents, responsive CSS Grid/Flexbox layouts across desktop, tablet, and mobile.
- **Course Discovery & Live Filtering**: Search by keyword and filter by category or difficulty level across 10 curated courses and 8 learning categories.
- **Course Details & Lesson Player**: Full curriculum breakdown, learning objectives, instructor bio, student reviews, one-click enrollment, and interactive lesson completion tracking.
- **Real User Authentication**: Registration with duplicate-email protection, `scrypt` salted password hashing, signed `HttpOnly` session cookies, login/logout, and protected dashboard routes.
- **Student Dashboard**: Displays personalized greeting, active plan, enrolled courses, completion progress bars, recently accessed courses, completed courses, and a Continue Learning spotlight.
- **Contact Form Backend**: Server-validated enquiry form persisted in SQLite (`contact_messages`).

## Project Folder Structure

```
NEXORA/
├── public/
│   ├── index.html
│   ├── courses.html
│   ├── course-details.html
│   ├── login.html
│   ├── signup.html
│   ├── dashboard.html
│   ├── contact.html
│   ├── css/style.css
│   ├── js/app.js
│   └── images/
├── routes/
│   ├── auth.js
│   ├── courses.js
│   ├── enrollment.js
│   └── contact.js
├── database/
│   ├── db.js
│   ├── init.sql
│   └── seed.js
├── middleware/
│   └── authMiddleware.js
├── lib/
│   └── validators.js
├── tests/
│   └── validators.test.js
├── server.js
├── package.json
├── .env.example
└── README.md
```

## Prerequisites

- **Node.js v22.5+** (uses Node's built-in `node:sqlite` and `node:crypto` modules — no native C++ compilation required)
- **VS Code** (recommended editor)

## Local Setup Instructions (VS Code)

1. **Open the project folder in VS Code** and open the integrated terminal (`Ctrl + ~`).
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Configure environment variables (optional for local dev)**:
   Copy `.env.example` to `.env` if you wish to customize `PORT` or `SESSION_SECRET`:
   ```bash
   cp .env.example .env
   ```
4. **Initialize & seed the SQLite database**:
   ```bash
   npm run init-db
   ```
   *(The server also automatically initializes `database/nexora.sqlite` and seeds sample courses on first boot.)*
5. **Run unit tests**:
   ```bash
   npm test
   ```
6. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

## Testing Registration, Login & Enrollment

1. Visit `http://localhost:3000/signup.html` and create a student account (password minimum 8 characters).
2. You are automatically signed in and redirected to `/dashboard.html`.
3. Try registering again with the same email to verify duplicate-email rejection (`409 Conflict`).
4. Click **Explore Courses**, open any course (e.g., *Python Programming for Beginners*), and click **Enroll Now**.
5. Expand lessons inside **Course Curriculum** and click **Mark Lesson Completed** — watch the progress percentage update and persist after logging out and logging back in.
6. Visit `/dashboard.html` while logged out to verify automatic protection redirects unauthenticated users to `/login.html`.
