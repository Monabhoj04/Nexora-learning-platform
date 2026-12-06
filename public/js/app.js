'use strict';

(function () {
  const CATEGORY_ICONS = {
    cpu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>',
    code: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    'bar-chart': '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg>',
    terminal: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>',
    layers: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    shield: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    briefcase: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
    compass: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
  };

  let currentUser = null;

  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatPrice(price) {
    const amount = Number(price) || 0;
    return amount === 0 ? 'Free' : `₹${amount.toLocaleString('en-IN')}`;
  }

  function sanitizeLocalRedirect(rawUrl, fallback = '/dashboard.html') {
    if (typeof rawUrl !== 'string') return fallback;
    const trimmed = rawUrl.trim();
    if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
      return fallback;
    }
    return trimmed;
  }

  async function apiFetch(url, options = {}) {
    const headers = {
      'X-Requested-With': 'XMLHttpRequest',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}),
    };

    const response = await fetch(url, {
      credentials: 'same-origin',
      ...options,
      headers,
    });

    let data = {};
    try {
      data = await response.json();
    } catch {
      data = {};
    }

    return { ok: response.ok, status: response.status, data };
  }

  function showAlert(element, message, type = 'error') {
    if (!element) return;
    element.className = `form-alert form-alert--${type} visible`;
    element.textContent = message;
  }

  function clearAlert(element) {
    if (!element) return;
    element.className = 'form-alert';
    element.textContent = '';
  }

  function clearFieldErrors(form) {
    if (!form) return;
    form.querySelectorAll('[data-error-for]').forEach((el) => {
      el.textContent = '';
    });
  }

  function setFieldErrors(form, errors) {
    if (!form || !errors) return;
    Object.entries(errors).forEach(([field, msg]) => {
      const target = form.querySelector(`[data-error-for="${field}"]`);
      if (target) {
        target.textContent = msg;
      }
    });
  }

  function initMobileNav() {
    const toggleBtn = document.getElementById('mobileNavToggle');
    const drawer = document.getElementById('mobileDrawer');
    if (!toggleBtn || !drawer) return;

    toggleBtn.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      drawer.setAttribute('aria-hidden', String(!isOpen));
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        toggleBtn.setAttribute('aria-expanded', 'false');
        drawer.setAttribute('aria-hidden', 'true');
      });
    });
  }

  function initPasswordToggles() {
    document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const inputId = btn.getAttribute('data-toggle-password');
        const input = document.getElementById(inputId);
        if (!input) return;
        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';
        btn.textContent = isPassword ? 'Hide' : 'Show';
      });
    });
  }

  async function handleLogout() {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/index.html';
  }

  async function syncAuthNavigation() {
    const res = await apiFetch('/api/auth/me');
    currentUser = res.ok && res.data?.user ? res.data.user : null;

    const desktopActions = document.querySelector('[data-auth-actions]');
    const mobileActions = document.querySelector('[data-auth-actions-mobile]');

    if (currentUser) {
      if (desktopActions) {
        desktopActions.innerHTML = `
          <a href="/dashboard.html" class="btn btn-secondary btn-sm">Dashboard</a>
          <button type="button" class="btn btn-ghost btn-sm" data-logout-trigger>Logout</button>
        `;
      }
      if (mobileActions) {
        mobileActions.innerHTML = `
          <a href="/dashboard.html" class="btn btn-primary btn-full">Dashboard</a>
          <button type="button" class="btn btn-secondary btn-full" data-logout-trigger>Logout</button>
        `;
      }
      const startBtn = document.getElementById('heroStartLearningBtn');
      if (startBtn) {
        startBtn.href = '/dashboard.html';
        startBtn.textContent = 'Go to Dashboard';
      }
    } else {
      if (desktopActions) {
        desktopActions.innerHTML = `
          <a href="/login.html" class="btn btn-ghost btn-sm">Login</a>
          <a href="/signup.html" class="btn btn-primary btn-sm">Sign Up</a>
        `;
      }
      if (mobileActions) {
        mobileActions.innerHTML = `
          <a href="/login.html" class="btn btn-secondary btn-full">Login</a>
          <a href="/signup.html" class="btn btn-primary btn-full">Sign Up</a>
        `;
      }
    }

    document.querySelectorAll('[data-logout-trigger]').forEach((btn) => {
      btn.addEventListener('click', handleLogout);
    });

    return currentUser;
  }

  function renderCourseCard(course) {
    const thumb = escapeHtml(course.thumbnail);
    const title = escapeHtml(course.title);
    const category = escapeHtml(course.category);
    const level = escapeHtml(course.level);
    const duration = escapeHtml(course.duration);
    const desc = escapeHtml(course.description);
    const instructor = escapeHtml(course.instructor_name);
    const rating = Number(course.rating || 4.8).toFixed(1);
    const reviews = Number(course.reviews_count || 0).toLocaleString('en-IN');
    const price = formatPrice(course.price);

    return `
      <article class="course-card">
        <div class="course-thumb">
          <img src="${thumb}" alt="${title} course illustration" referrerpolicy="no-referrer" loading="lazy" />
        </div>
        <div class="course-body">
          <div class="course-meta-line">${category} · ${level} · ${duration}</div>
          <h3 class="course-title">${title}</h3>
          <p class="course-desc">${desc}</p>
          <div class="course-instructor">Instructor: ${instructor}</div>
          <div class="course-footer">
            <div class="course-stats">
              <div class="course-rating tabular-nums"><span class="star" aria-hidden="true">★</span> ${rating} (${reviews})</div>
              <div class="course-price tabular-nums">${price}</div>
            </div>
            <a href="/course-details.html?id=${encodeURIComponent(course.id)}" class="btn btn-secondary btn-sm">View Course</a>
          </div>
        </div>
      </article>
    `;
  }

  function renderCoursesGrid(container, courses, onReset) {
    if (!container) return;
    if (!courses || courses.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <h3>No Matching Courses Found</h3>
          <p>Try clearing your search keyword or switching to All Categories.</p>
          <button type="button" class="btn btn-secondary btn-sm" id="emptyResetCoursesBtn">Reset Filters</button>
        </div>
      `;
      const btn = document.getElementById('emptyResetCoursesBtn');
      if (btn && onReset) {
        btn.addEventListener('click', onReset);
      }
      return;
    }

    container.innerHTML = courses.map(renderCourseCard).join('');
  }

  async function loadCategoriesIntoUI(gridEl, selectEl) {
    const res = await apiFetch('/api/courses/categories');
    if (!res.ok || !Array.isArray(res.data?.categories)) return;

    const categories = res.data.categories;
    if (gridEl) {
      gridEl.innerHTML = categories
        .map((cat) => {
          const iconSvg = CATEGORY_ICONS[cat.icon] || CATEGORY_ICONS.code;
          const iconClass = cat.accent === 'cyan' ? 'category-icon category-icon--cyan' : 'category-icon';
          const countText = `${cat.courseCount} ${cat.courseCount === 1 ? 'Course' : 'Courses'} Available`;
          return `
            <a href="/courses.html?category=${encodeURIComponent(cat.name)}" class="category-card">
              <div class="${iconClass}" aria-hidden="true">${iconSvg}</div>
              <h3 class="category-title">${escapeHtml(cat.name)}</h3>
              <div class="category-count tabular-nums">${countText}</div>
            </a>
          `;
        })
        .join('');
    }

    if (selectEl) {
      const existing = selectEl.value;
      selectEl.innerHTML =
        '<option value="All">All Categories</option>' +
        categories
          .map((cat) => `<option value="${escapeHtml(cat.name)}">${escapeHtml(cat.name)}</option>`)
          .join('');
      if (existing) selectEl.value = existing;
    }
  }

  function bindContactForm(formId, alertId) {
    const form = document.getElementById(formId);
    const alertEl = document.getElementById(alertId);
    if (!form) return;

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearAlert(alertEl);
      clearFieldErrors(form);

      const payload = {
        fullName: form.fullName.value.trim(),
        email: form.email.value.trim(),
        subject: form.subject.value.trim(),
        message: form.message.value.trim(),
      };

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      const res = await apiFetch('/api/contact', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (submitBtn) submitBtn.disabled = false;

      if (!res.ok) {
        setFieldErrors(form, res.data?.errors);
        showAlert(alertEl, res.data?.error || 'Please check the highlighted fields.', 'error');
        return;
      }

      form.reset();
      showAlert(alertEl, res.data?.message || 'Message submitted successfully.', 'success');
    });
  }

  async function initHomePage() {
    const heroSearchForm = document.getElementById('heroSearchForm');
    if (heroSearchForm) {
      heroSearchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = document.getElementById('heroSearchInput')?.value.trim() || '';
        window.location.href = q ? `/courses.html?q=${encodeURIComponent(q)}` : '/courses.html';
      });
    }

    const categoriesGrid = document.getElementById('categoriesGrid');
    const categorySelect = document.getElementById('homeCategoryFilter');
    await loadCategoriesIntoUI(categoriesGrid, categorySelect);

    const searchInput = document.getElementById('homeSearchInput');
    const levelSelect = document.getElementById('homeLevelFilter');
    const resetBtn = document.getElementById('homeResetFiltersBtn');
    const coursesGrid = document.getElementById('featuredCoursesGrid');

    async function fetchHomeCourses() {
      const q = searchInput?.value.trim() || '';
      const category = categorySelect?.value || 'All';
      const level = levelSelect?.value || 'All';

      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (category !== 'All') params.set('category', category);
      if (level !== 'All') params.set('level', level);
      if (!q && category === 'All' && level === 'All') {
        params.set('featured', '1');
      }

      const res = await apiFetch(`/api/courses?${params.toString()}`);
      if (!res.ok) return;

      if (res.data?.stats) {
        const sc = document.getElementById('statCoursesCount');
        const sl = document.getElementById('statLearnersCount');
        const si = document.getElementById('statInstructorsCount');
        if (sc) sc.textContent = `${res.data.stats.courses}+`;
        if (sl) sl.textContent = `${Number(res.data.stats.learners).toLocaleString('en-IN')}+`;
        if (si) si.textContent = String(res.data.stats.instructors);
      }

      renderCoursesGrid(coursesGrid, res.data.courses || [], resetHomeFilters);
    }

    function resetHomeFilters() {
      if (searchInput) searchInput.value = '';
      if (categorySelect) categorySelect.value = 'All';
      if (levelSelect) levelSelect.value = 'All';
      fetchHomeCourses();
    }

    if (searchInput) {
      let timer;
      searchInput.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(fetchHomeCourses, 180);
      });
    }
    categorySelect?.addEventListener('change', fetchHomeCourses);
    levelSelect?.addEventListener('change', fetchHomeCourses);
    resetBtn?.addEventListener('click', resetHomeFilters);
    document.getElementById('homeFilterForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      fetchHomeCourses();
    });

    await fetchHomeCourses();

    // Pricing plan selection
    const pricingAlert = document.getElementById('pricingStatusAlert');
    document.querySelectorAll('.select-plan-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const plan = btn.getAttribute('data-plan');
        if (!currentUser) {
          window.location.href = `/signup.html?plan=${encodeURIComponent(plan)}`;
          return;
        }
        const res = await apiFetch('/api/auth/plan', {
          method: 'POST',
          body: JSON.stringify({ plan }),
        });
        if (res.ok) {
          showAlert(pricingAlert, res.data.message, 'success');
        } else {
          showAlert(pricingAlert, res.data?.error || 'Could not update plan.', 'error');
        }
      });
    });

    bindContactForm('homeContactForm', 'homeContactAlert');
  }

  async function initCoursesPage() {
    const searchInput = document.getElementById('catalogSearchInput');
    const categorySelect = document.getElementById('catalogCategoryFilter');
    const levelSelect = document.getElementById('catalogLevelFilter');
    const resetBtn = document.getElementById('catalogResetBtn');
    const coursesGrid = document.getElementById('catalogCoursesGrid');
    const countLabel = document.getElementById('coursesResultCount');

    await loadCategoriesIntoUI(null, categorySelect);

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('q') && searchInput) searchInput.value = urlParams.get('q');
    if (urlParams.get('category') && categorySelect) categorySelect.value = urlParams.get('category');
    if (urlParams.get('level') && levelSelect) levelSelect.value = urlParams.get('level');

    async function fetchCatalog() {
      const q = searchInput?.value.trim() || '';
      const category = categorySelect?.value || 'All';
      const level = levelSelect?.value || 'All';

      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (category !== 'All') params.set('category', category);
      if (level !== 'All') params.set('level', level);

      const newUrl = params.toString() ? `${window.location.pathname}?${params.toString()}` : window.location.pathname;
      window.history.replaceState({}, '', newUrl);

      const res = await apiFetch(`/api/courses?${params.toString()}`);
      if (!res.ok) {
        if (countLabel) countLabel.textContent = 'Unable to load courses';
        return;
      }

      const courses = res.data.courses || [];
      if (countLabel) {
        countLabel.textContent = `${courses.length} ${courses.length === 1 ? 'course' : 'courses'} found`;
      }
      renderCoursesGrid(coursesGrid, courses, resetCatalog);
    }

    function resetCatalog() {
      if (searchInput) searchInput.value = '';
      if (categorySelect) categorySelect.value = 'All';
      if (levelSelect) levelSelect.value = 'All';
      fetchCatalog();
    }

    if (searchInput) {
      let timer;
      searchInput.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(fetchCatalog, 180);
      });
    }
    categorySelect?.addEventListener('change', fetchCatalog);
    levelSelect?.addEventListener('change', fetchCatalog);
    resetBtn?.addEventListener('click', resetCatalog);
    document.getElementById('catalogFilterForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      fetchCatalog();
    });

    await fetchCatalog();
  }

  async function initCourseDetailsPage() {
    const root = document.getElementById('courseDetailsRoot');
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const courseIdParam = params.get('id') || '1';

    const res = await apiFetch(`/api/courses/${encodeURIComponent(courseIdParam)}`);
    if (!res.ok || !res.data?.course) {
      root.innerHTML = `
        <section class="section">
          <div class="container">
            <div class="empty-state">
              <h1>Course Not Found</h1>
              <p>The course you requested does not exist or may have been moved.</p>
              <a href="/courses.html" class="btn btn-primary btn-sm">Browse All Courses</a>
            </div>
          </div>
        </section>
      `;
      return;
    }

    const { course, lessons, reviews } = res.data;
    let enrollmentState = res.data.enrollment || {
      isEnrolled: false,
      completedLessonIds: [],
      progressPercentage: 0,
      isCompleted: false,
    };

    document.title = `${course.title} — NEXORA`;

    if (currentUser && enrollmentState.isEnrolled) {
      apiFetch('/api/enrollments/access', {
        method: 'POST',
        body: JSON.stringify({ courseId: course.id }),
      });
    }

    let activeLessonId = lessons[0]?.id || null;
    if (window.location.hash.startsWith('#lesson-')) {
      const hashLesson = Number(window.location.hash.replace('#lesson-', ''));
      if (lessons.some((l) => l.id === hashLesson)) {
        activeLessonId = hashLesson;
      }
    }

    function renderDetailView(alertMsg = null, alertType = 'success') {
      const completedSet = new Set(enrollmentState.completedLessonIds || []);
      const priceLabel = formatPrice(course.price);

      const actionHtml = enrollmentState.isEnrolled
        ? `
          <div style="margin-bottom: 16px;">
            <div style="display:flex; justify-content:space-between; font-size:0.88rem; margin-bottom:8px;">
              <span style="color: var(--accent-emerald); font-weight:600;">Enrolled</span>
              <span class="font-mono" id="detailProgressLabel">${enrollmentState.progressPercentage}% Complete</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" id="detailProgressFill" style="width: ${enrollmentState.progressPercentage}%"></div>
            </div>
          </div>
          <a href="#curriculumSection" class="btn btn-primary btn-full" id="resumeLessonsBtn">
            ${enrollmentState.isCompleted ? 'Review Completed Lessons' : 'Continue Learning'}
          </a>
          <a href="/dashboard.html" class="btn btn-secondary btn-full" style="margin-top: 10px;">Go to Dashboard</a>
        `
        : `
          <button type="button" class="btn btn-primary btn-full" id="enrollNowBtn">Enroll Now</button>
          <p style="font-size: 0.82rem; color: var(--text-secondary); margin-top: 12px; text-align: center;">
            Instant access to all ${lessons.length} lessons and progress tracking.
          </p>
        `;

      const objectivesHtml = (course.objectives || [])
        .map((obj) => `<li><span>${escapeHtml(obj)}</span></li>`)
        .join('');

      const lessonsHtml = lessons
        .map((lesson) => {
          const isOpen = lesson.id === activeLessonId;
          const isDone = completedSet.has(lesson.id);

          let toggleBtnHtml = '';
          if (enrollmentState.isEnrolled) {
            toggleBtnHtml = `
              <button
                type="button"
                class="btn btn-sm ${isDone ? 'btn-secondary' : 'btn-primary'}"
                data-toggle-lesson="${lesson.id}"
                data-completed="${isDone ? '1' : '0'}"
              >
                ${isDone ? 'Completed ✓' : 'Mark Lesson Completed'}
              </button>
            `;
          } else {
            toggleBtnHtml = `<span style="font-size:0.84rem; color: var(--accent-cyan);">Enroll in this course to mark lessons completed.</span>`;
          }

          return `
            <article class="lesson-item ${isOpen ? 'active' : ''}" id="lesson-${lesson.id}">
              <button
                type="button"
                class="lesson-header"
                data-open-lesson="${lesson.id}"
                aria-expanded="${isOpen ? 'true' : 'false'}"
              >
                <span class="lesson-title-wrap">
                  <span class="lesson-index">0${lesson.lesson_order}</span>
                  <span class="lesson-title-text">${escapeHtml(lesson.title)}</span>
                </span>
                <span class="lesson-meta-right">
                  ${isDone ? '<span class="lesson-status-text">Done</span>' : ''}
                  <span class="font-mono">${escapeHtml(lesson.duration)}</span>
                </span>
              </button>
              ${
                isOpen
                  ? `
                <div class="lesson-content-box">
                  <p><strong>Module Overview:</strong> ${escapeHtml(lesson.summary)}</p>
                  <p>${escapeHtml(lesson.content)}</p>
                  <div class="lesson-actions">
                    ${toggleBtnHtml}
                  </div>
                </div>
              `
                  : ''
              }
            </article>
          `;
        })
        .join('');

      const reviewsHtml = reviews.length
        ? reviews
            .map(
              (r) => `
            <article style="padding: 18px 0; border-bottom: 1px solid var(--border-hairline);">
              <div style="display:flex; justify-content:space-between; gap:12px; margin-bottom:6px;">
                <div>
                  <strong>${escapeHtml(r.reviewer_name)}</strong>
                  <span style="color: var(--text-secondary); font-size:0.84rem;"> · ${escapeHtml(r.reviewer_role)}</span>
                </div>
                <div style="color: var(--accent-amber);" aria-label="${r.rating} stars">${'★'.repeat(r.rating)}</div>
              </div>
              <p style="color: var(--text-secondary); font-size:0.93rem;">${escapeHtml(r.comment)}</p>
            </article>
          `
            )
            .join('')
        : '<p style="color: var(--text-secondary);">No student reviews yet.</p>';

      const reviewFormHtml = enrollmentState.isEnrolled
        ? `
          <form id="courseReviewForm" style="margin-top: 24px; padding-top: 20px; border-top: 1px solid var(--border-hairline);" novalidate>
            <h3 style="font-size: 1.08rem; margin-bottom: 12px;">Add Your Student Review</h3>
            <div id="reviewFormAlert" class="form-alert"></div>
            <div class="form-group">
              <label for="reviewRating" class="form-label">Rating</label>
              <select id="reviewRating" name="rating" class="select-control">
                <option value="5">5 Stars — Excellent</option>
                <option value="4">4 Stars — Very Good</option>
                <option value="3">3 Stars — Helpful</option>
                <option value="2">2 Stars — Fair</option>
                <option value="1">1 Star — Needs Improvement</option>
              </select>
            </div>
            <div class="form-group">
              <label for="reviewComment" class="form-label">Your Review</label>
              <textarea id="reviewComment" name="comment" rows="3" class="textarea-control" placeholder="Share what you learned from this course..." required></textarea>
            </div>
            <button type="submit" class="btn btn-secondary btn-sm">Post Review</button>
          </form>
        `
        : '';

      root.innerHTML = `
        <section class="course-hero">
          <div class="container">
            <div class="course-hero-grid">
              <div>
                <div class="course-detail-meta">${escapeHtml(course.category)} · ${escapeHtml(course.level)} · ${escapeHtml(course.duration)}</div>
                <h1 class="course-detail-title">${escapeHtml(course.title)}</h1>
                <p class="course-detail-desc">${escapeHtml(course.description)}</p>
                <div class="course-detail-stats">
                  <span>Instructor: <strong>${escapeHtml(course.instructor_name)}</strong></span>
                  <span class="tabular-nums"><span style="color: var(--accent-amber);">★</span> ${Number(course.rating).toFixed(1)} (${Number(course.reviews_count).toLocaleString('en-IN')} ratings)</span>
                  <span class="tabular-nums">${lessons.length} Lessons</span>
                </div>
              </div>

              <aside class="course-enroll-card">
                <div class="course-enroll-thumb">
                  <img src="${escapeHtml(course.thumbnail)}" alt="${escapeHtml(course.title)}" referrerpolicy="no-referrer" />
                </div>
                <div class="course-enroll-body">
                  <div class="course-enroll-price tabular-nums">${priceLabel}</div>
                  <div id="enrollAlert" class="form-alert ${alertMsg ? `form-alert--${alertType} visible` : ''}" role="status">${alertMsg ? escapeHtml(alertMsg) : ''}</div>
                  ${actionHtml}
                </div>
              </aside>
            </div>
          </div>
        </section>

        <section class="section">
          <div class="container">
            <div class="detail-layout">
              <div>
                <div class="detail-panel">
                  <h2>Learning Objectives</h2>
                  <ul class="objectives-list">${objectivesHtml}</ul>
                </div>

                <div class="detail-panel" id="curriculumSection">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:18px; flex-wrap:wrap;">
                    <h2 style="margin-bottom:0;">Course Curriculum</h2>
                    <span class="font-mono" style="font-size:0.86rem; color: var(--text-secondary);">${lessons.length} Modules · ${escapeHtml(course.duration)}</span>
                  </div>
                  <div class="lessons-list">${lessonsHtml}</div>
                </div>

                <div class="detail-panel">
                  <h2>Student Reviews</h2>
                  <div id="courseReviewsList">${reviewsHtml}</div>
                  ${reviewFormHtml}
                </div>
              </div>

              <aside>
                <div class="detail-panel">
                  <h2>Instructor</h2>
                  <h3 style="font-size: 1.15rem; margin-bottom: 4px;">${escapeHtml(course.instructor_name)}</h3>
                  <p style="font-size: 0.88rem; color: var(--accent-cyan); margin-bottom: 14px;">${escapeHtml(course.instructor_role)}</p>
                  <p style="font-size: 0.94rem; color: var(--text-secondary);">${escapeHtml(course.instructor_bio)}</p>
                </div>

                <div class="detail-panel">
                  <h2>Course Overview</h2>
                  <ul class="objectives-list" style="grid-template-columns: 1fr;">
                    <li><span>Difficulty: <strong>${escapeHtml(course.level)}</strong></span></li>
                    <li><span>Duration: <strong>${escapeHtml(course.duration)}</strong> across ${lessons.length} modules</span></li>
                    <li><span>Progress tracking saved automatically</span></li>
                    <li><span>Certificate of completion on 100% progress</span></li>
                  </ul>
                </div>
              </aside>
            </div>
          </div>
        </section>
      `;

      // Bind Enroll Now button
      const enrollBtn = document.getElementById('enrollNowBtn');
      if (enrollBtn) {
        enrollBtn.addEventListener('click', async () => {
          if (!currentUser) {
            const redirectTarget = encodeURIComponent(window.location.pathname + window.location.search);
            window.location.href = `/login.html?redirect=${redirectTarget}`;
            return;
          }

          enrollBtn.disabled = true;
          const enrollRes = await apiFetch('/api/enrollments', {
            method: 'POST',
            body: JSON.stringify({ courseId: course.id }),
          });

          if (!enrollRes.ok) {
            enrollBtn.disabled = false;
            if (enrollRes.data?.alreadyEnrolled) {
              enrollmentState.isEnrolled = true;
              renderDetailView('You are already enrolled in this course.', 'info');
            } else {
              showAlert(document.getElementById('enrollAlert'), enrollRes.data?.error || 'Enrollment failed.', 'error');
            }
            return;
          }

          enrollmentState.isEnrolled = true;
          enrollmentState.completedLessonIds = [];
          enrollmentState.progressPercentage = 0;
          enrollmentState.isCompleted = false;
          renderDetailView(enrollRes.data.message || 'Enrolled successfully!', 'success');
        });
      }

      // Bind Lesson Expand/Collapse
      root.querySelectorAll('[data-open-lesson]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const clickedId = Number(btn.getAttribute('data-open-lesson'));
          activeLessonId = activeLessonId === clickedId ? null : clickedId;
          renderDetailView();
        });
      });

      // Bind Lesson Completion Toggle
      root.querySelectorAll('[data-toggle-lesson]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const lessonId = Number(btn.getAttribute('data-toggle-lesson'));
          const currentlyCompleted = btn.getAttribute('data-completed') === '1';
          btn.disabled = true;

          const progRes = await apiFetch('/api/enrollments/progress', {
            method: 'POST',
            body: JSON.stringify({
              courseId: course.id,
              lessonId,
              completed: !currentlyCompleted,
            }),
          });

          if (progRes.ok) {
            const savedY = window.scrollY;
            enrollmentState.completedLessonIds = progRes.data.completedLessonIds;
            enrollmentState.progressPercentage = progRes.data.progressPercentage;
            enrollmentState.isCompleted = progRes.data.isCompleted;
            renderDetailView(progRes.data.message, 'success');
            window.scrollTo({ top: savedY, behavior: 'instant' });
          } else {
            btn.disabled = false;
            showAlert(document.getElementById('enrollAlert'), progRes.data?.error || 'Could not save progress.', 'error');
          }
        });
      });

      // Bind Review Submit
      const reviewForm = document.getElementById('courseReviewForm');
      if (reviewForm) {
        reviewForm.addEventListener('submit', async (e) => {
          e.preventDefault();
          const reviewAlert = document.getElementById('reviewFormAlert');
          clearAlert(reviewAlert);

          const rating = Number(document.getElementById('reviewRating').value);
          const comment = document.getElementById('reviewComment').value.trim();

          const revRes = await apiFetch('/api/enrollments/reviews', {
            method: 'POST',
            body: JSON.stringify({ courseId: course.id, rating, comment }),
          });

          if (!revRes.ok) {
            showAlert(reviewAlert, revRes.data?.error || 'Could not submit review.', 'error');
            return;
          }

          reviews.unshift(revRes.data.review);
          course.reviews_count = Number(course.reviews_count) + 1;
          renderDetailView('Thank you! Your review has been published.', 'success');
        });
      }
    }

    renderDetailView();
  }

  function initLoginPage() {
    const form = document.getElementById('loginForm');
    const alertEl = document.getElementById('loginAlert');
    if (!form) return;

    const params = new URLSearchParams(window.location.search);
    const redirectTo = sanitizeLocalRedirect(params.get('redirect'), '/dashboard.html');

    if (currentUser) {
      window.location.href = redirectTo;
      return;
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearAlert(alertEl);
      clearFieldErrors(form);

      const email = form.email.value.trim();
      const password = form.password.value;

      const submitBtn = document.getElementById('loginSubmitBtn');
      if (submitBtn) submitBtn.disabled = true;

      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        if (submitBtn) submitBtn.disabled = false;
        setFieldErrors(form, res.data?.errors);
        showAlert(alertEl, res.data?.error || 'Invalid login credentials.', 'error');
        return;
      }

      window.location.href = redirectTo;
    });
  }

  function initSignupPage() {
    const form = document.getElementById('signupForm');
    const alertEl = document.getElementById('signupAlert');
    if (!form) return;

    const params = new URLSearchParams(window.location.search);
    const selectedPlan = params.get('plan');

    if (currentUser) {
      window.location.href = '/dashboard.html';
      return;
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearAlert(alertEl);
      clearFieldErrors(form);

      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const password = form.password.value;

      const submitBtn = document.getElementById('signupSubmitBtn');
      if (submitBtn) submitBtn.disabled = true;

      const res = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });

      if (!res.ok) {
        if (submitBtn) submitBtn.disabled = false;
        setFieldErrors(form, res.data?.errors);
        showAlert(alertEl, res.data?.error || 'Registration failed.', 'error');
        return;
      }

      if (selectedPlan && ['Basic', 'Pro', 'Premium'].includes(selectedPlan)) {
        await apiFetch('/api/auth/plan', {
          method: 'POST',
          body: JSON.stringify({ plan: selectedPlan }),
        });
      }

      window.location.href = '/dashboard.html';
    });
  }

  async function initDashboardPage() {
    document.getElementById('dashLogoutBtn')?.addEventListener('click', handleLogout);

    const res = await apiFetch('/api/enrollments/my');
    if (res.status === 401 || !res.ok) {
      window.location.href = '/login.html?redirect=%2Fdashboard.html';
      return;
    }

    const { user, stats, enrolledCourses, completedCourses, recentlyAccessed } = res.data;

    document.getElementById('dashWelcomeTitle').textContent = `Welcome back, ${user.name}`;
    document.getElementById('dashPlanText').textContent = `NEXORA Student Workspace · ${user.plan || 'Basic'} Plan`;
    document.getElementById('dashSubtitle').textContent =
      enrolledCourses.length > 0
        ? `You are tracking ${stats.enrolledCount} active ${stats.enrolledCount === 1 ? 'course' : 'courses'} (${stats.completedLessonsCount}/${stats.totalLessonsCount} lessons completed).`
        : 'You have not enrolled in any courses yet. Explore our catalog to start learning.';

    document.getElementById('dashStatEnrolled').textContent = String(stats.enrolledCount);
    document.getElementById('dashStatCompleted').textContent = String(stats.completedCoursesCount);
    document.getElementById('dashStatLessons').textContent = `${stats.completedLessonsCount}/${stats.totalLessonsCount}`;
    document.getElementById('dashStatAvgProgress').textContent = `${stats.averageProgress}%`;

    // Continue Learning Spotlight
    const continueEl = document.getElementById('continueLearningSection');
    const activeCourse = enrolledCourses.find((c) => !c.isCompleted) || enrolledCourses[0];
    if (continueEl) {
      if (activeCourse) {
        const nextLessonHref = activeCourse.nextLesson
          ? `/course-details.html?id=${activeCourse.courseId}#lesson-${activeCourse.nextLesson.id}`
          : `/course-details.html?id=${activeCourse.courseId}`;
        const nextLessonLabel = activeCourse.nextLesson
          ? `Next Lesson: ${escapeHtml(activeCourse.nextLesson.title)} (${escapeHtml(activeCourse.nextLesson.duration)})`
          : 'All lessons completed';

        continueEl.innerHTML = `
          <div class="continue-banner">
            <div>
              <p class="section-kicker" style="margin-bottom:6px;">Continue Learning</p>
              <h2 style="font-size:1.55rem; margin-bottom:8px;">${escapeHtml(activeCourse.title)}</h2>
              <p style="color:var(--text-secondary); font-size:0.94rem; margin-bottom:14px;">${nextLessonLabel}</p>
              <div style="display:flex; align-items:center; gap:14px; max-width:420px;">
                <div class="progress-track">
                  <div class="progress-fill" style="width: ${activeCourse.progressPercentage}%"></div>
                </div>
                <span class="font-mono" style="font-size:0.86rem; white-space:nowrap;">${activeCourse.progressPercentage}%</span>
              </div>
            </div>
            <div>
              <a href="${nextLessonHref}" class="btn btn-primary">Resume Course</a>
            </div>
          </div>
        `;
      } else {
        continueEl.innerHTML = '';
      }
    }

    // Enrolled Courses Grid
    const enrolledContainer = document.getElementById('enrolledCoursesContainer');
    if (enrolledContainer) {
      if (enrolledCourses.length === 0) {
        enrolledContainer.innerHTML = `
          <div class="empty-state">
            <h3>No Enrolled Courses Yet</h3>
            <p>Browse our catalog across AI, Web Development, Python, and Cybersecurity to enroll in your first course.</p>
            <a href="/courses.html" class="btn btn-primary btn-sm">Explore Courses</a>
          </div>
        `;
      } else {
        enrolledContainer.innerHTML = `
          <div class="enrolled-grid">
            ${enrolledCourses
              .map(
                (c) => `
              <article class="enrolled-card">
                <div class="course-thumb" style="aspect-ratio: 16/9;">
                  <img src="${escapeHtml(c.thumbnail)}" alt="${escapeHtml(c.title)}" referrerpolicy="no-referrer" />
                </div>
                <div class="enrolled-card-body">
                  <div class="course-meta-line">${escapeHtml(c.category)} · ${escapeHtml(c.level)}</div>
                  <h3 style="font-size:1.1rem;">${escapeHtml(c.title)}</h3>
                  <div style="font-size:0.84rem; color:var(--text-secondary);">Instructor: ${escapeHtml(c.instructorName)}</div>
                  <div>
                    <div style="display:flex; justify-content:space-between; font-size:0.84rem; margin-bottom:6px;">
                      <span class="tabular-nums">${c.completedLessons} of ${c.totalLessons} lessons</span>
                      <span class="font-mono">${c.progressPercentage}%</span>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill" style="width:${c.progressPercentage}%"></div>
                    </div>
                  </div>
                  <a href="/course-details.html?id=${c.courseId}" class="btn btn-secondary btn-sm btn-full" style="margin-top:auto;">
                    ${c.isCompleted ? 'Review Course' : 'Open Course'}
                  </a>
                </div>
              </article>
            `
              )
              .join('')}
          </div>
        `;
      }
    }

    // Recently Accessed
    const recentEl = document.getElementById('recentCoursesContainer');
    if (recentEl) {
      if (recentlyAccessed.length === 0) {
        recentEl.innerHTML = '<p style="color:var(--text-secondary); font-size:0.9rem;">Courses you open will appear here.</p>';
      } else {
        recentEl.innerHTML = `
          <div class="recent-list">
            ${recentlyAccessed
              .map(
                (c) => `
              <a href="/course-details.html?id=${c.courseId}" class="recent-item">
                <div>
                  <div style="font-weight:600; font-size:0.94rem;">${escapeHtml(c.title)}</div>
                  <div style="font-size:0.82rem; color:var(--text-secondary);">${c.completedLessons}/${c.totalLessons} lessons · ${c.progressPercentage}%</div>
                </div>
                <span class="font-mono" style="font-size:0.82rem; color:var(--accent-cyan);">Open</span>
              </a>
            `
              )
              .join('')}
          </div>
        `;
      }
    }

    // Completed Courses
    const completedEl = document.getElementById('completedCoursesContainer');
    if (completedEl) {
      if (completedCourses.length === 0) {
        completedEl.innerHTML = '<p style="color:var(--text-secondary); font-size:0.9rem;">Complete 100% of a course’s lessons to earn your completion certificate.</p>';
      } else {
        completedEl.innerHTML = `
          <div class="recent-list">
            ${completedCourses
              .map(
                (c) => `
              <div class="recent-item" style="border-color: rgba(16, 185, 129, 0.35);">
                <div>
                  <div style="font-weight:600; font-size:0.94rem;">${escapeHtml(c.title)}</div>
                  <div style="font-size:0.82rem; color:var(--accent-emerald);">Certificate Unlocked · 100% Complete</div>
                </div>
                <a href="/course-details.html?id=${c.courseId}" class="btn btn-ghost btn-sm">View</a>
              </div>
            `
              )
              .join('')}
          </div>
        `;
      }
    }
  }

  function initContactPage() {
    bindContactForm('pageContactForm', 'pageContactAlert');
  }

  document.addEventListener('DOMContentLoaded', async () => {
    initMobileNav();
    initPasswordToggles();
    await syncAuthNavigation();

    const page = document.body.getAttribute('data-page');
    if (page === 'home') await initHomePage();
    else if (page === 'courses') await initCoursesPage();
    else if (page === 'course-details') await initCourseDetailsPage();
    else if (page === 'login') initLoginPage();
    else if (page === 'signup') initSignupPage();
    else if (page === 'dashboard') await initDashboardPage();
    else if (page === 'contact') initContactPage();
  });
})();
