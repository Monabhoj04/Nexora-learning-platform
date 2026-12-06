import { fileURLToPath } from 'node:url';

export const CATEGORY_CATALOG = [
  { name: 'Artificial Intelligence & Machine Learning', icon: 'cpu', accent: 'purple' },
  { name: 'Web Development', icon: 'code', accent: 'cyan' },
  { name: 'Data Science', icon: 'bar-chart', accent: 'purple' },
  { name: 'Programming', icon: 'terminal', accent: 'cyan' },
  { name: 'Graphic Designing', icon: 'layers', accent: 'purple' },
  { name: 'Cybersecurity', icon: 'shield', accent: 'cyan' },
  { name: 'Business & Management', icon: 'briefcase', accent: 'purple' },
  { name: 'Personal Development', icon: 'compass', accent: 'cyan' },
];

export const SAMPLE_COURSES = [
  {
    slug: 'python-programming-beginners',
    title: 'Python Programming for Beginners',
    instructor_name: 'Dr. Vikram Sethi',
    instructor_role: 'Principal Software Architect, Ex-Flipkart',
    instructor_bio: 'Dr. Vikram Sethi has taught foundational programming to over 42,000 undergraduate engineering students and led backend platform teams for 12 years.',
    description: 'Master Python 3 from zero prior coding experience. Build clean algorithms, manipulate files and APIs, and write modular object-oriented programs with real engineering exercises.',
    category: 'Programming',
    duration: '18 Hours',
    level: 'Beginner',
    rating: 4.9,
    reviews_count: 1420,
    price: 0,
    thumbnail: '/images/course-python.svg',
    is_featured: 1,
    objectives: [
      'Write clean Python syntax using variables, loops, functions, and comprehensions',
      'Organize data with lists, dictionaries, sets, and tuples',
      'Design reusable Object-Oriented classes and handle runtime exceptions safely',
      'Build a CLI expense analyzer and automated JSON report generator',
    ],
    lessons: [
      { title: 'Setting Up Python & Understanding Variables', duration: '22 min', summary: 'Install Python 3, explore REPL, primitive types, and clean naming conventions.', content: 'In this module, you configure your Python environment and examine how dynamic typing binds names to objects in memory. Practice exercises walk through numeric types, f-strings, and type casting.' },
      { title: 'Control Flow: Conditionals & Loops', duration: '34 min', summary: 'Branch logic with if/elif/else and iterate cleanly using for and while loops.', content: 'Learn to avoid deeply nested conditionals with early returns, use range() and enumerate(), and write deterministic loop invariants for search and aggregation tasks.' },
      { title: 'Functions, Scope & Modular Code', duration: '38 min', summary: 'Encapsulate logic into pure functions with type hints and docstrings.', content: 'Explore positional vs keyword arguments, default parameters, LEGB variable scope rules, and splitting programs across clean Python modules.' },
      { title: 'Core Data Structures in Practice', duration: '42 min', summary: 'Select the right structure among lists, tuples, dictionaries, and sets.', content: 'Compare O(1) dictionary lookups against O(n) list scans. Build an in-memory frequency counter and student grade index using nested dictionaries.' },
      { title: 'Object-Oriented Programming & File I/O', duration: '46 min', summary: 'Model domain entities with classes and persist structured JSON/CSV files.', content: 'Implement constructors, methods, inheritance, and context managers (with open(...)) so resources close safely even when errors occur.' },
    ],
    reviews: [
      { reviewer_name: 'Karthik Nair', reviewer_role: '1st Year B.Tech CSE', rating: 5, comment: 'Crystal clear explanations. The dictionary lookup breakdown helped me ace my first-semester lab exam.' },
      { reviewer_name: 'Meera Deshmukh', reviewer_role: 'BCA Student', rating: 5, comment: 'No fluff—every lesson ends with a practical pattern I could actually run in VS Code.' },
    ],
  },
  {
    slug: 'complete-web-development',
    title: 'Complete Web Development',
    instructor_name: 'Ananya Krishnan',
    instructor_role: 'Staff Full-Stack Engineer',
    instructor_bio: 'Ananya Krishnan architects high-traffic web applications and mentors early-career developers on semantic HTML, modern CSS layout systems, and Node.js APIs.',
    description: 'Go from static HTML5 and responsive CSS Grid layouts to building full-stack Node.js, Express, and SQLite web applications deployed cleanly for real users.',
    category: 'Web Development',
    duration: '36 Hours',
    level: 'Beginner',
    rating: 4.9,
    reviews_count: 1980,
    price: 799,
    thumbnail: '/images/course-web.jpg',
    is_featured: 1,
    objectives: [
      'Structure accessible, semantic HTML5 documents with proper landmarks and forms',
      'Architect responsive multi-column interfaces using CSS Grid, Flexbox, and CSS variables',
      'Build interactive client applications with Fetch API and DOM state management',
      'Develop RESTful Express.js backends connected to relational SQLite databases',
    ],
    lessons: [
      { title: 'Semantic HTML5 & Document Accessibility', duration: '28 min', summary: 'Build keyboard-accessible forms, landmarks, and clean document hierarchies.', content: 'Understand why semantic tags (<main>, <nav>, <article>, <label>) improve both screen-reader accessibility and search engine indexing.' },
      { title: 'Modern CSS Grid, Flexbox & Design Tokens', duration: '45 min', summary: 'Create fluid layouts across desktop, tablet, and mobile viewports.', content: 'Use CSS custom properties for cohesive dark themes, minmax() responsive grids without media-query hacks, and accessible contrast ratios.' },
      { title: 'Asynchronous JavaScript & REST Integration', duration: '44 min', summary: 'Connect frontend forms and dynamic filters to live backend endpoints.', content: 'Handle async/await cleanly, parse JSON payloads, surface field-level validation errors, and prevent duplicate form submissions.' },
      { title: 'Node.js & Express Routing Architecture', duration: '52 min', summary: 'Design modular route handlers, middleware, and structured JSON responses.', content: 'Separate authentication middleware, input validation, and route controllers so your backend stays maintainable as features grow.' },
      { title: 'SQLite Persistence & Production Checklist', duration: '48 min', summary: 'Model relational tables with foreign keys and parameterized queries.', content: 'Write safe prepared SQL statements, handle constraint errors gracefully, and verify end-to-end user journeys before launch.' },
    ],
    reviews: [
      { reviewer_name: 'Siddharth Rao', reviewer_role: '2nd Year IT Student', rating: 5, comment: 'Built my entire college project backend following the Express + SQLite architecture taught in module 4.' },
      { reviewer_name: 'Nisha Verma', reviewer_role: 'Junior Frontend Dev', rating: 5, comment: 'Finally understood CSS Grid alignment and REST API error handling without relying on heavy frameworks.' },
    ],
  },
  {
    slug: 'introduction-to-artificial-intelligence',
    title: 'Introduction to Artificial Intelligence',
    instructor_name: 'Prof. Arjun Menon',
    instructor_role: 'AI Research Scientist & Faculty Lead',
    instructor_bio: 'Prof. Arjun Menon leads applied AI research in intelligent search, probabilistic reasoning, and modern foundation model systems.',
    description: 'Understand the mathematical and algorithmic foundations of AI—from state-space search and heuristic planning to neural architectures and responsible deployment.',
    category: 'Artificial Intelligence & Machine Learning',
    duration: '24 Hours',
    level: 'Beginner',
    rating: 4.8,
    reviews_count: 1150,
    price: 999,
    thumbnail: '/images/course-ai.jpg',
    is_featured: 1,
    objectives: [
      'Formulate real-world decision problems as state-space graphs and search trees',
      'Implement BFS, DFS, and A* heuristic search with admissibility proofs',
      'Reason under uncertainty using Bayes theorem and Markov decision processes',
      'Evaluate modern neural networks, attention mechanisms, and AI safety boundaries',
    ],
    lessons: [
      { title: 'Intelligent Agents & Problem Formulation', duration: '30 min', summary: 'Define environments, percepts, actions, and rational agent architectures.', content: 'Break down deterministic vs stochastic environments and formalize pathfinding and scheduling tasks into states, transitions, and goal tests.' },
      { title: 'Uninformed vs Heuristic Search (A*)', duration: '42 min', summary: 'Compare breadth-first exploration with admissible heuristic-guided A* search.', content: 'Trace open and closed priority queues step by step and understand why consistent heuristics guarantee optimal shortest paths.' },
      { title: 'Constraint Satisfaction & Game Playing', duration: '36 min', summary: 'Solve scheduling puzzles with backtracking and minimax alpha-beta pruning.', content: 'Apply arc consistency (AC-3) to prune search spaces dramatically before exploring branches.' },
      { title: 'Probabilistic Reasoning & Bayesian Networks', duration: '40 min', summary: 'Quantify uncertainty using conditional probability and Bayes rule.', content: 'Model diagnostic inference networks and compute posterior probabilities given partial sensor observations.' },
      { title: 'From Perceptrons to Modern Transformers', duration: '45 min', summary: 'Bridge classical symbolic AI with representation learning and attention.', content: 'Examine how multilayer perceptrons learn non-linear decision boundaries and how self-attention scales sequence understanding.' },
    ],
    reviews: [
      { reviewer_name: 'Aarav Sharma', reviewer_role: 'B.Tech CSE (AI/ML)', rating: 5, comment: 'The A* search walkthrough and Bayesian inference examples made my AI/ML specialization feel intuitive from week one.' },
      { reviewer_name: 'Tanvi Kulkarni', reviewer_role: 'Software Engineer', rating: 5, comment: 'Balanced theory with concrete Python pseudocode—perfect bridge into machine learning.' },
    ],
  },
  {
    slug: 'machine-learning-fundamentals',
    title: 'Machine Learning Fundamentals',
    instructor_name: 'Dr. Kavita Iyer',
    instructor_role: 'Lead ML Engineer, HealthTech AI',
    instructor_bio: 'Dr. Kavita Iyer specializes in tabular ML pipelines, gradient-boosted ensembles, and rigorous model validation in production healthcare systems.',
    description: 'Learn supervised and unsupervised learning from first principles: gradient descent, regularization, decision trees, cross-validation, and feature engineering.',
    category: 'Artificial Intelligence & Machine Learning',
    duration: '28 Hours',
    level: 'Intermediate',
    rating: 4.9,
    reviews_count: 1340,
    price: 1299,
    thumbnail: '/images/course-ml.svg',
    is_featured: 1,
    objectives: [
      'Derive and implement linear and logistic regression using gradient descent',
      'Prevent overfitting with L1/L2 regularization and k-fold cross-validation',
      'Train Random Forests, Gradient Boosted Trees, and K-Means clustering models',
      'Measure model performance using precision-recall curves, ROC-AUC, and confusion matrices',
    ],
    lessons: [
      { title: 'The ML Workflow & Train/Validation/Test Splits', duration: '28 min', summary: 'Eliminate data leakage and establish honest evaluation baselines.', content: 'Learn why fitting scalers on the full dataset leaks validation distributions, and structure reproducible sklearn-style pipelines.' },
      { title: 'Linear Regression & Gradient Descent Optimization', duration: '44 min', summary: 'Minimize MSE loss iteratively and tune learning rates effectively.', content: 'Visualize convex loss surfaces, compute partial derivatives cleanly, and diagnose diverging vs slow-converging learning rates.' },
      { title: 'Classification, Logistic Loss & Decision Boundaries', duration: '42 min', summary: 'Predict calibrated probabilities and tune classification thresholds.', content: 'Derive binary cross-entropy loss and evaluate imbalanced datasets where accuracy alone misleads.' },
      { title: 'Decision Trees & Ensemble Methods', duration: '48 min', summary: 'Combine weak learners using bagging (Random Forest) and boosting.', content: 'Compare Gini impurity vs entropy splits, control tree depth, and inspect feature importance responsibly.' },
      { title: 'Unsupervised Clustering & Dimensionality Reduction', duration: '38 min', summary: 'Discover latent structure using K-Means and Principal Component Analysis.', content: 'Choose cluster counts via silhouette scores and project high-dimensional datasets onto orthogonal variance axes.' },
    ],
    reviews: [
      { reviewer_name: 'Devansh Joshi', reviewer_role: 'ML Intern', rating: 5, comment: 'Best explanation of data leakage and bias-variance trade-off I have ever watched.' },
      { reviewer_name: 'Shruti Patel', reviewer_role: 'Data Analyst', rating: 5, comment: 'Helped me transition from SQL dashboards to deploying predictive churn models.' },
    ],
  },
  {
    slug: 'data-science-with-python',
    title: 'Data Science with Python',
    instructor_name: 'Rohan Malhotra',
    instructor_role: 'Senior Data Scientist',
    instructor_bio: 'Rohan Malhotra has led analytics and experimentation teams across fintech startups, turning raw event streams into clear executive metrics.',
    description: 'Clean messy real-world datasets, run vectorized numerical computation, craft publication-grade visual analysis, and perform hypothesis testing with Python.',
    category: 'Data Science',
    duration: '26 Hours',
    level: 'Intermediate',
    rating: 4.8,
    reviews_count: 980,
    price: 899,
    thumbnail: '/images/course-datascience.svg',
    is_featured: 1,
    objectives: [
      'Perform high-speed vectorized array operations using NumPy broadcasting',
      'Clean, join, group, and pivot tabular datasets with Pandas DataFrames',
      'Build clear exploratory charts that communicate trends without visual distortion',
      'Design statistically valid A/B experiments with p-values and confidence intervals',
    ],
    lessons: [
      { title: 'Vectorized Computing with NumPy', duration: '32 min', summary: 'Replace slow Python loops with contiguous memory arrays and broadcasting.', content: 'Master array slicing, boolean masking, axis aggregations, and matrix multiplication performance patterns.' },
      { title: 'Data Wrangling & Cleaning in Pandas', duration: '46 min', summary: 'Handle missing values, malformed dates, duplicates, and string normalization.', content: 'Build repeatable cleaning pipelines that audit null percentages and verify schema constraints before analysis.' },
      { title: 'Grouping, Merging & Time-Series Resampling', duration: '40 min', summary: 'Aggregate multi-table transactional data across rolling time windows.', content: 'Execute inner/left merges safely without accidental row explosion and compute 7-day rolling retention cohorts.' },
      { title: 'Exploratory Visualization & Storytelling', duration: '36 min', summary: 'Choose histograms, box plots, and scatter comparisons tailored to distributions.', content: 'Avoid truncated axes and dual-axis confusion; annotate key inflection points with clear captions.' },
      { title: 'Statistical Inference & A/B Testing', duration: '44 min', summary: 'Test product hypotheses rigorously using t-tests and bootstrap intervals.', content: 'Calculate required sample sizes before launching experiments and interpret statistical vs practical significance.' },
    ],
    reviews: [
      { reviewer_name: 'Rohan Kulkarni', reviewer_role: 'Data Engineer', rating: 5, comment: 'The Pandas cohort analysis lesson directly helped me solve a take-home assignment and land my internship.' },
      { reviewer_name: 'Aditi Sen', reviewer_role: 'B.Tech 3rd Year', rating: 5, comment: 'Clear, structured, and focused on real messy CSVs rather than toy datasets.' },
    ],
  },
  {
    slug: 'ui-ux-design-systems',
    title: 'UI/UX Design',
    instructor_name: 'Priya Nair',
    instructor_role: 'Design Systems Lead',
    instructor_bio: 'Priya Nair designs accessible B2B SaaS interfaces and component libraries, bridging Figma wireframes with production CSS architecture.',
    description: 'Master human-centered product design: user research, information architecture, typography hierarchy, color contrast systems, and high-fidelity interactive prototypes.',
    category: 'Graphic Designing',
    duration: '20 Hours',
    level: 'Beginner',
    rating: 4.9,
    reviews_count: 860,
    price: 699,
    thumbnail: '/images/course-uiux.svg',
    is_featured: 1,
    objectives: [
      'Conduct structured user interviews and translate findings into clear user flows',
      'Apply typographic scale, spatial rhythm, and WCAG AA color contrast ratios',
      'Build reusable component tokens for buttons, forms, cards, and navigation',
      'Create interactive clickable prototypes and run usability validation sessions',
    ],
    lessons: [
      { title: 'Foundations of Usability & User Flows', duration: '28 min', summary: 'Map user goals and remove friction before drawing visual screens.', content: 'Learn Jakob Nielsen heuristics, task-completion mapping, and why clear visual hierarchy beats decorative clutter.' },
      { title: 'Grid Systems, Spacing & Visual Rhythm', duration: '34 min', summary: 'Use an 8px spatial scale and disciplined alignment across breakpoints.', content: 'Apply container padding rules, card elevation restraint, and responsive grid columns for desktop and mobile.' },
      { title: 'Typography & Dark-Theme Color Craft', duration: '38 min', summary: 'Pair expressive display fonts with readable body faces and balanced contrast.', content: 'Design dark interfaces using layered charcoal/navy surfaces and focused accent budgets without neon fatigue.' },
      { title: 'Component Architecture & Accessible Forms', duration: '40 min', summary: 'Design states (default, hover, focus-visible, error, disabled) systematically.', content: 'Ensure every input has explicit labels, clear validation messaging, and 44px mobile touch targets.' },
      { title: 'Interactive Prototyping & Portfolio Case Study', duration: '36 min', summary: 'Present your design decisions with measurable usability outcomes.', content: 'Document before/after iterations and prepare a crisp portfolio walkthrough ready for design reviews.' },
    ],
    reviews: [
      { reviewer_name: 'Priya Nair (Student)', reviewer_role: 'Product Designer', rating: 5, comment: 'Changed how I think about spacing, dark mode contrast, and component states.' },
      { reviewer_name: 'Ishan Gupta', reviewer_role: 'Frontend Developer', rating: 5, comment: 'As a developer, this gave me a concrete checklist for making my apps look genuinely commercial.' },
    ],
  },
  {
    slug: 'cybersecurity-essentials',
    title: 'Cybersecurity Essentials',
    instructor_name: 'Col. Samir Deshpande',
    instructor_role: 'Principal Security Engineer & OSCP',
    instructor_bio: 'Samir Deshpande leads application security audits and cloud infrastructure defense, focusing on practical threat modeling and OWASP mitigation.',
    description: 'Learn how modern systems are attacked and defended. Cover network security, cryptography, OWASP Top 10 web vulnerabilities, and secure authentication design.',
    category: 'Cybersecurity',
    duration: '22 Hours',
    level: 'Intermediate',
    rating: 4.8,
    reviews_count: 740,
    price: 999,
    thumbnail: '/images/course-cybersecurity.svg',
    is_featured: 1,
    objectives: [
      'Identify and mitigate SQL injection, XSS, CSRF, and broken access control',
      'Implement secure password hashing (scrypt/argon2) and signed session tokens',
      'Analyze TCP/IP traffic, TLS handshakes, and firewall segmentation rules',
      'Perform structured threat modeling on web APIs and databases',
    ],
    lessons: [
      { title: 'Threat Modeling & Attack Surfaces', duration: '30 min', summary: 'Map trust boundaries, untrusted inputs, and high-value data assets.', content: 'Apply STRIDE threat modeling to a standard three-tier web application to prioritize defenses before writing code.' },
      { title: 'Applied Cryptography & Password Storage', duration: '38 min', summary: 'Understand symmetric encryption, HMAC integrity, and salted key derivation.', content: 'See why plain hashes fail against rainbow tables and implement scrypt with constant-time comparison.' },
      { title: 'Web Security: SQL Injection & XSS Defense', duration: '44 min', summary: 'Eliminate injection flaws using parameterized queries and safe escaping.', content: 'Inspect real vulnerable code snippets and refactor them into parameterized prepared statements.' },
      { title: 'Session Security, Cookies & Access Control', duration: '40 min', summary: 'Enforce server-side authorization and protect session cookies properly.', content: 'Compare HttpOnly cookie flags, SameSite policies, and object-level authorization checks against IDOR.' },
      { title: 'Network Defense & Incident Response Basics', duration: '35 min', summary: 'Monitor logs, detect anomalous traffic, and contain credential leaks.', content: 'Walk through TLS certificates, rate limiting, and structured post-incident remediation playbooks.' },
    ],
    reviews: [
      { reviewer_name: 'Yashvardhan Singh', reviewer_role: 'Security Analyst Trainee', rating: 5, comment: 'Practical, hands-on defense patterns. I immediately fixed two IDOR issues in my hackathon app.' },
      { reviewer_name: 'Neha Kapoor', reviewer_role: 'Backend Engineer', rating: 5, comment: 'Clear breakdown of scrypt, HMAC tokens, and parameterized SQL without overwhelming jargon.' },
    ],
  },
  {
    slug: 'advanced-java-programming',
    title: 'Advanced Java Programming',
    instructor_name: 'Sandeep Chatterjee',
    instructor_role: 'Principal JVM Engineer',
    instructor_bio: 'Sandeep Chatterjee builds low-latency distributed services on the JVM and mentors engineers on concurrency, memory tuning, and clean design patterns.',
    description: 'Level up your Java engineering skills with generics, Streams API, multithreading, JVM memory internals, and clean backend design patterns.',
    category: 'Programming',
    duration: '30 Hours',
    level: 'Advanced',
    rating: 4.9,
    reviews_count: 890,
    price: 1199,
    thumbnail: '/images/course-java.svg',
    is_featured: 1,
    objectives: [
      'Write type-safe generic abstractions and functional pipelines with Java Streams',
      'Build thread-safe concurrent services using ExecutorService and CompletableFuture',
      'Diagnose heap allocation, garbage collection behavior, and thread deadlocks',
      'Apply SOLID principles and factory, strategy, and builder patterns cleanly',
    ],
    lessons: [
      { title: 'Generics, Wildcards & Type Erasure', duration: '36 min', summary: 'Design flexible generic APIs using PECS (Producer Extends, Consumer Super).', content: 'Understand bounded type parameters, compile-time type safety, and how JVM erasure works under the hood.' },
      { title: 'Lambda Expressions & Streams API', duration: '42 min', summary: 'Transform collections declaratively with filter, map, flatMap, and collectors.', content: 'Avoid side-effects inside parallel streams and write custom downstream collectors for grouped reports.' },
      { title: 'Multithreading, Locks & Concurrent Collections', duration: '50 min', summary: 'Eliminate race conditions using ConcurrentHashMap and atomic primitives.', content: 'Examine the Java Memory Model, happens-before guarantees, and deadlock prevention strategies.' },
      { title: 'Asynchronous Pipelines with CompletableFuture', duration: '44 min', summary: 'Compose non-blocking I/O tasks and handle timeouts gracefully.', content: 'Chain dependent async stages, combine parallel service calls, and provide resilient fallback handlers.' },
      { title: 'JVM Internals & Enterprise Design Patterns', duration: '46 min', summary: 'Optimize memory footprint and structure extensible modular services.', content: 'Tour stack vs heap frames, G1GC basics, and practical Strategy and Builder implementations.' },
    ],
    reviews: [
      { reviewer_name: 'Pranav Menon', reviewer_role: 'SDE-1', rating: 5, comment: 'Concurrency and CompletableFuture finally clicked. Worth every hour.' },
      { reviewer_name: 'Ritika Bose', reviewer_role: 'Final Year B.Tech', rating: 5, comment: 'Helped me crack two Java backend technical interviews with confidence.' },
    ],
  },
  {
    slug: 'product-tech-management',
    title: 'Product & Tech Management',
    instructor_name: 'Anirudh Deshmukh',
    instructor_role: 'VP of Product',
    instructor_bio: 'Anirudh Deshmukh has scaled B2B SaaS products from initial prototype to 500k+ monthly active users across India and Southeast Asia.',
    description: 'Bridge engineering execution and business strategy. Learn product discovery, roadmapping, prioritization frameworks, agile delivery, and metrics-driven iteration.',
    category: 'Business & Management',
    duration: '16 Hours',
    level: 'Intermediate',
    rating: 4.8,
    reviews_count: 510,
    price: 599,
    thumbnail: '/images/course-business.svg',
    is_featured: 0,
    objectives: [
      'Translate ambiguous customer problems into crisp PRDs and acceptance criteria',
      'Prioritize engineering roadmaps objectively using RICE and opportunity scoring',
      'Define North Star metrics, retention cohorts, and funnel diagnostics',
      'Collaborate seamlessly across engineering, design, and stakeholder teams',
    ],
    lessons: [
      { title: 'Product Discovery & Problem Framing', duration: '30 min', summary: 'Validate user demand before committing engineering sprints.', content: 'Run structured discovery interviews and distinguish feature requests from underlying workflow bottlenecks.' },
      { title: 'Prioritization & Roadmapping Systems', duration: '35 min', summary: 'Balance quick wins, technical debt, and strategic bets transparently.', content: 'Apply RICE scoring and write outcome-oriented quarterly roadmaps.' },
      { title: 'Writing Effective PRDs & User Stories', duration: '32 min', summary: 'Give engineering and design teams unambiguous edge cases and goals.', content: 'Structure scope, non-goals, success metrics, and rollout checklists concisely.' },
      { title: 'Product Metrics & Growth Loops', duration: '36 min', summary: 'Measure activation, retention, and unit economics accurately.', content: 'Avoid vanity metrics and diagnose drop-off stages in onboarding funnels.' },
    ],
    reviews: [
      { reviewer_name: 'Kunal Mehta', reviewer_role: 'Associate PM', rating: 5, comment: 'Practical frameworks I used the very next day in sprint planning.' },
    ],
  },
  {
    slug: 'technical-communication-career-readiness',
    title: 'Technical Communication & Career Readiness',
    instructor_name: 'Dr. Shalini Rao',
    instructor_role: 'Engineering Career Coach & Faculty Advisor',
    instructor_bio: 'Dr. Shalini Rao has mentored over 3,000 engineering graduates on technical writing, project presentations, and structured interview communication.',
    description: 'Stand out in project vivas, hackathons, and technical interviews. Master clear engineering documentation, structured problem articulation, and portfolio storytelling.',
    category: 'Personal Development',
    duration: '12 Hours',
    level: 'Beginner',
    rating: 4.9,
    reviews_count: 640,
    price: 0,
    thumbnail: '/images/course-personal.svg',
    is_featured: 0,
    objectives: [
      'Present technical architecture and capstone projects persuasively under time limits',
      'Write clean READMEs, architecture notes, and concise engineering summaries',
      'Articulate algorithmic trade-offs clearly during live coding interviews',
      'Build an authentic GitHub and project portfolio for internships',
    ],
    lessons: [
      { title: 'Structuring Technical Explanations', duration: '24 min', summary: 'Explain complex systems from high-level architecture down to trade-offs.', content: 'Use the Context-Mechanism-Outcome pattern during college project evaluations and interviews.' },
      { title: 'Writing Engineering Documentation That Helps', duration: '28 min', summary: 'Craft READMEs, setup guides, and API references anyone can follow.', content: 'Structure quickstart commands, environment variables, and architecture diagrams clearly.' },
      { title: 'Live Interview & Viva Communication', duration: '32 min', summary: 'Think aloud productively and handle unfamiliar follow-up questions.', content: 'Practice clarifying constraints, walking through edge cases, and analyzing time/space complexity.' },
      { title: 'Building a High-Signal Student Portfolio', duration: '30 min', summary: 'Showcase real deployed projects with measurable engineering decisions.', content: 'Curate 3 strong projects rather than 15 cloned tutorials and write clear case notes.' },
    ],
    reviews: [
      { reviewer_name: 'Tanya Verma', reviewer_role: '1st Year B.Tech Student', rating: 5, comment: 'Super helpful for preparing my capstone presentation and internship resume.' },
    ],
  },
];

export function seedDatabase(db) {
  const existingCount = db.prepare('SELECT COUNT(*) AS count FROM courses').get().count;
  if (existingCount > 0) {
    return { seeded: false, coursesCount: existingCount };
  }

  const insertCourse = db.prepare(`
    INSERT INTO courses (
      slug, title, instructor_name, instructor_role, instructor_bio,
      description, category, duration, level, rating, reviews_count,
      price, thumbnail, objectives_json, is_featured
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertLesson = db.prepare(`
    INSERT INTO lessons (course_id, lesson_order, title, duration, summary, content)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const insertReview = db.prepare(`
    INSERT INTO course_reviews (course_id, reviewer_name, reviewer_role, rating, comment)
    VALUES (?, ?, ?, ?, ?)
  `);

  db.exec('BEGIN');
  try {
    for (const course of SAMPLE_COURSES) {
      const result = insertCourse.run(
        course.slug,
        course.title,
        course.instructor_name,
        course.instructor_role,
        course.instructor_bio,
        course.description,
        course.category,
        course.duration,
        course.level,
        course.rating,
        course.reviews_count,
        course.price,
        course.thumbnail,
        JSON.stringify(course.objectives),
        course.is_featured
      );
      const courseId = Number(result.lastInsertRowid);

      course.lessons.forEach((lesson, idx) => {
        insertLesson.run(
          courseId,
          idx + 1,
          lesson.title,
          lesson.duration,
          lesson.summary,
          lesson.content
        );
      });

      course.reviews.forEach((review) => {
        insertReview.run(
          courseId,
          review.reviewer_name,
          review.reviewer_role,
          review.rating,
          review.comment
        );
      });
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }

  return { seeded: true, coursesCount: SAMPLE_COURSES.length };
}

// Allow running directly via `node database/seed.js`
const currentFile = fileURLToPath(import.meta.url);
if (process.argv[1] === currentFile) {
  const { getDb } = await import('./db.js');
  const db = getDb();
  const res = seedDatabase(db);
  console.log(`NEXORA Database Seed: seeded=${res.seeded}, totalCourses=${res.coursesCount}`);
}
