const express = require("express");
const db = require("./db");

const router = express.Router();

function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Please sign in to continue." });
  next();
}

const parseJSON = (s, fallback) => {
  try { return JSON.parse(s); } catch { return fallback; }
};

// ───────────────────────────────────────────── progress helpers

const stmt = {
  courseBySlug: db.prepare("SELECT * FROM courses WHERE slug = ?"),
  enrollment: db.prepare("SELECT * FROM enrollments WHERE user_id = ? AND course_id = ?"),
  lessonsTotal: db.prepare(`SELECT COUNT(*) n FROM lessons l JOIN modules m ON m.id = l.module_id WHERE m.course_id = ?`),
  lessonsDone: db.prepare(`SELECT COUNT(*) n FROM lessons l JOIN modules m ON m.id = l.module_id
      JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ? WHERE m.course_id = ?`),
  quizzesTotal: db.prepare("SELECT COUNT(*) n FROM quizzes WHERE course_id = ?"),
  quizzesPassed: db.prepare(`SELECT COUNT(DISTINCT a.quiz_id) n FROM quiz_attempts a JOIN quizzes q ON q.id = a.quiz_id
      WHERE a.user_id = ? AND q.course_id = ? AND a.passed = 1`),
  lessonWithCourse: db.prepare(`SELECT l.*, m.course_id, m.title AS module_title, m.position AS module_position
      FROM lessons l JOIN modules m ON m.id = l.module_id WHERE l.id = ?`),
  quizById: db.prepare("SELECT * FROM quizzes WHERE id = ?"),
  touchEnrollment: db.prepare(`UPDATE enrollments SET last_active_at = datetime('now') WHERE user_id = ? AND course_id = ?`),
};

function computeProgress(userId, courseId) {
  const lessonsTotal = stmt.lessonsTotal.get(courseId).n;
  const lessonsDone = stmt.lessonsDone.get(userId, courseId).n;
  const quizzesTotal = stmt.quizzesTotal.get(courseId).n;
  const quizzesPassed = stmt.quizzesPassed.get(userId, courseId).n;
  const total = lessonsTotal + quizzesTotal;
  const done = lessonsDone + quizzesPassed;
  return {
    lessonsTotal, lessonsDone, quizzesTotal, quizzesPassed,
    percent: total ? Math.round((done / total) * 100) : 0,
    complete: total > 0 && done === total,
  };
}

/** Recomputes progress and stamps (or clears) the completion date. */
function refreshCompletion(userId, courseId) {
  const p = computeProgress(userId, courseId);
  if (p.complete) {
    db.prepare(`UPDATE enrollments SET completed_at = COALESCE(completed_at, datetime('now'))
      WHERE user_id = ? AND course_id = ?`).run(userId, courseId);
  }
  return p;
}

function requireEnrollment(req, res, courseId) {
  const e = stmt.enrollment.get(req.user.id, courseId);
  if (!e) {
    res.status(403).json({ error: "Enroll in this course to access its content.", code: "NOT_ENROLLED" });
    return null;
  }
  return e;
}

function courseCard(c, userId) {
  const card = {
    id: c.id, slug: c.slug, title: c.title, subtitle: c.subtitle, description: c.description,
    category: c.category, level: c.level, hours: c.hours, instructor: c.instructor, icon: c.icon, color: c.color,
    lessonCount: stmt.lessonsTotal.get(c.id).n,
    learners: db.prepare("SELECT COUNT(*) n FROM enrollments WHERE course_id = ?").get(c.id).n,
  };
  if (userId) {
    const e = stmt.enrollment.get(userId, c.id);
    card.enrolled = !!e;
    if (e) card.progress = computeProgress(userId, c.id);
  }
  return card;
}

// ───────────────────────────────────────────── catalog

router.get("/courses", (req, res) => {
  const { q = "", category = "", level = "" } = req.query;
  let sql = "SELECT * FROM courses WHERE 1=1";
  const args = [];
  if (q) {
    sql += " AND (title LIKE ? OR subtitle LIKE ? OR description LIKE ? OR category LIKE ?)";
    const like = `%${String(q).slice(0, 100)}%`;
    args.push(like, like, like, like);
  }
  if (category) { sql += " AND category = ?"; args.push(String(category)); }
  if (level) { sql += " AND level = ?"; args.push(String(level)); }
  sql += " ORDER BY id";
  const courses = db.prepare(sql).all(...args).map((c) => courseCard(c, req.user?.id));
  const categories = db.prepare("SELECT DISTINCT category FROM courses ORDER BY category").all().map((r) => r.category);
  const levels = db.prepare("SELECT DISTINCT level FROM courses ORDER BY level").all().map((r) => r.level);
  res.json({ courses, categories, levels });
});

router.get("/courses/:slug", (req, res) => {
  const c = stmt.courseBySlug.get(req.params.slug);
  if (!c) return res.status(404).json({ error: "Course not found." });
  const userId = req.user?.id;
  const enrollment = userId ? stmt.enrollment.get(userId, c.id) : null;

  const doneLessons = new Set(
    enrollment ? db.prepare("SELECT lesson_id FROM lesson_progress WHERE user_id = ?").all(userId).map((r) => r.lesson_id) : []
  );
  const bestScores = new Map(
    enrollment
      ? db.prepare(`SELECT quiz_id, MAX(score) best, MAX(passed) passed, COUNT(*) attempts FROM quiz_attempts
          WHERE user_id = ? GROUP BY quiz_id`).all(userId).map((r) => [r.quiz_id, r])
      : []
  );
  const quizInfo = (qz) => {
    const s = bestScores.get(qz.id);
    return {
      id: qz.id, title: qz.title, passScore: qz.pass_score,
      questionCount: db.prepare("SELECT COUNT(*) n FROM questions WHERE quiz_id = ?").get(qz.id).n,
      bestScore: s ? s.best : null, passed: s ? !!s.passed : false, attempts: s ? s.attempts : 0,
    };
  };

  const modules = db.prepare("SELECT * FROM modules WHERE course_id = ? ORDER BY position").all(c.id).map((m) => {
    const quiz = db.prepare("SELECT * FROM quizzes WHERE module_id = ?").get(m.id);
    return {
      id: m.id, position: m.position, title: m.title,
      lessons: db.prepare("SELECT id, position, title, minutes FROM lessons WHERE module_id = ? ORDER BY position").all(m.id)
        .map((l) => ({ ...l, completed: doneLessons.has(l.id) })),
      quiz: quiz ? quizInfo(quiz) : null,
    };
  });
  const finalQuiz = db.prepare("SELECT * FROM quizzes WHERE course_id = ? AND module_id IS NULL").get(c.id);

  res.json({
    course: { ...courseCard(c, userId), outcomes: parseJSON(c.outcomes, []) },
    modules,
    finalExam: finalQuiz ? quizInfo(finalQuiz) : null,
    enrollment: enrollment
      ? { enrolledAt: enrollment.enrolled_at, lastLessonId: enrollment.last_lesson_id, completedAt: enrollment.completed_at,
          progress: computeProgress(userId, c.id) }
      : null,
  });
});

router.post("/courses/:slug/enroll", requireAuth, (req, res) => {
  const c = stmt.courseBySlug.get(req.params.slug);
  if (!c) return res.status(404).json({ error: "Course not found." });
  db.prepare("INSERT OR IGNORE INTO enrollments (user_id, course_id) VALUES (?, ?)").run(req.user.id, c.id);
  res.json({ ok: true });
});

router.delete("/courses/:slug/enroll", requireAuth, (req, res) => {
  const c = stmt.courseBySlug.get(req.params.slug);
  if (!c) return res.status(404).json({ error: "Course not found." });
  db.prepare("DELETE FROM enrollments WHERE user_id = ? AND course_id = ?").run(req.user.id, c.id);
  res.json({ ok: true });
});

// ───────────────────────────────────────────── lessons

router.get("/lessons/:id", requireAuth, (req, res) => {
  const l = stmt.lessonWithCourse.get(req.params.id);
  if (!l) return res.status(404).json({ error: "Lesson not found." });
  if (!requireEnrollment(req, res, l.course_id)) return;

  db.prepare(`UPDATE enrollments SET last_lesson_id = ?, last_active_at = datetime('now') WHERE user_id = ? AND course_id = ?`)
    .run(l.id, req.user.id, l.course_id);

  // Course order of all lessons + quizzes, for previous / next navigation.
  const sequence = [];
  for (const m of db.prepare("SELECT * FROM modules WHERE course_id = ? ORDER BY position").all(l.course_id)) {
    for (const x of db.prepare("SELECT id FROM lessons WHERE module_id = ? ORDER BY position").all(m.id)) sequence.push({ type: "lesson", id: x.id });
    const qz = db.prepare("SELECT id FROM quizzes WHERE module_id = ?").get(m.id);
    if (qz) sequence.push({ type: "quiz", id: qz.id });
  }
  const fin = db.prepare("SELECT id FROM quizzes WHERE course_id = ? AND module_id IS NULL").get(l.course_id);
  if (fin) sequence.push({ type: "quiz", id: fin.id });
  const idx = sequence.findIndex((s) => s.type === "lesson" && s.id === l.id);

  const note = db.prepare("SELECT body, updated_at FROM notes WHERE user_id = ? AND lesson_id = ?").get(req.user.id, l.id);
  const done = db.prepare("SELECT completed_at FROM lesson_progress WHERE user_id = ? AND lesson_id = ?").get(req.user.id, l.id);

  res.json({
    lesson: {
      id: l.id, title: l.title, minutes: l.minutes, content: l.content, videoUrl: l.video_url,
      moduleTitle: l.module_title, modulePosition: l.module_position,
      check: parseJSON(l.check_json, null),
      completed: !!done,
    },
    note: note ? { body: note.body, updatedAt: note.updated_at } : null,
    prev: sequence[idx - 1] || null,
    next: sequence[idx + 1] || null,
  });
});

router.post("/lessons/:id/complete", requireAuth, (req, res) => {
  const l = stmt.lessonWithCourse.get(req.params.id);
  if (!l) return res.status(404).json({ error: "Lesson not found." });
  if (!requireEnrollment(req, res, l.course_id)) return;
  db.prepare("INSERT OR IGNORE INTO lesson_progress (user_id, lesson_id) VALUES (?, ?)").run(req.user.id, l.id);
  stmt.touchEnrollment.run(req.user.id, l.course_id);
  res.json({ progress: refreshCompletion(req.user.id, l.course_id) });
});

router.delete("/lessons/:id/complete", requireAuth, (req, res) => {
  const l = stmt.lessonWithCourse.get(req.params.id);
  if (!l) return res.status(404).json({ error: "Lesson not found." });
  if (!requireEnrollment(req, res, l.course_id)) return;
  db.prepare("DELETE FROM lesson_progress WHERE user_id = ? AND lesson_id = ?").run(req.user.id, l.id);
  res.json({ progress: computeProgress(req.user.id, l.course_id) });
});

router.put("/lessons/:id/note", requireAuth, (req, res) => {
  const l = stmt.lessonWithCourse.get(req.params.id);
  if (!l) return res.status(404).json({ error: "Lesson not found." });
  if (!requireEnrollment(req, res, l.course_id)) return;
  const body = String(req.body.body || "").slice(0, 10000);
  if (!body.trim()) {
    db.prepare("DELETE FROM notes WHERE user_id = ? AND lesson_id = ?").run(req.user.id, l.id);
    return res.json({ note: null });
  }
  db.prepare(`INSERT INTO notes (user_id, lesson_id, body) VALUES (?, ?, ?)
    ON CONFLICT(user_id, lesson_id) DO UPDATE SET body = excluded.body, updated_at = datetime('now')`).run(req.user.id, l.id, body);
  res.json({ note: { body, updatedAt: new Date().toISOString() } });
});

// ───────────────────────────────────────────── quizzes & exams

router.get("/quizzes/:id", requireAuth, (req, res) => {
  const qz = stmt.quizById.get(req.params.id);
  if (!qz) return res.status(404).json({ error: "Quiz not found." });
  if (!requireEnrollment(req, res, qz.course_id)) return;
  const course = db.prepare("SELECT slug, title FROM courses WHERE id = ?").get(qz.course_id);

  // Correct answers are never sent before submission.
  const questions = db.prepare("SELECT id, prompt, options FROM questions WHERE quiz_id = ? ORDER BY position").all(qz.id)
    .map((x) => ({ id: x.id, prompt: x.prompt, options: parseJSON(x.options, []) }));
  const attempts = db.prepare(`SELECT id, score, correct, total, passed, created_at FROM quiz_attempts
      WHERE user_id = ? AND quiz_id = ? ORDER BY id DESC LIMIT 10`).all(req.user.id, qz.id)
    .map((a) => ({ ...a, passed: !!a.passed }));

  res.json({
    quiz: { id: qz.id, title: qz.title, passScore: qz.pass_score, isFinal: qz.module_id === null, course },
    questions,
    attempts,
  });
});

router.post("/quizzes/:id/submit", requireAuth, (req, res) => {
  const qz = stmt.quizById.get(req.params.id);
  if (!qz) return res.status(404).json({ error: "Quiz not found." });
  if (!requireEnrollment(req, res, qz.course_id)) return;

  const answers = req.body.answers && typeof req.body.answers === "object" ? req.body.answers : {};
  const questions = db.prepare("SELECT * FROM questions WHERE quiz_id = ? ORDER BY position").all(qz.id);

  let correct = 0;
  const results = questions.map((x) => {
    const chosen = Number.isInteger(answers[x.id]) ? answers[x.id] : null;
    const isCorrect = chosen === x.correct_index;
    if (isCorrect) correct++;
    return { questionId: x.id, chosen, correctIndex: x.correct_index, isCorrect, explanation: x.explanation };
  });
  const total = questions.length;
  const score = total ? Math.round((correct / total) * 100) : 0;
  const passed = score >= qz.pass_score;

  db.prepare(`INSERT INTO quiz_attempts (user_id, quiz_id, score, correct, total, passed, answers)
    VALUES (?, ?, ?, ?, ?, ?, ?)`).run(req.user.id, qz.id, score, correct, total, passed ? 1 : 0, JSON.stringify(answers));
  stmt.touchEnrollment.run(req.user.id, qz.course_id);

  res.json({ score, correct, total, passed, passScore: qz.pass_score, results, progress: refreshCompletion(req.user.id, qz.course_id) });
});

// ───────────────────────────────────────────── dashboard & certificates

router.get("/dashboard", requireAuth, (req, res) => {
  const rows = db.prepare(`SELECT c.*, e.enrolled_at, e.last_lesson_id, e.last_active_at, e.completed_at
      FROM enrollments e JOIN courses c ON c.id = e.course_id WHERE e.user_id = ? ORDER BY e.last_active_at DESC`).all(req.user.id);

  const courses = rows.map((r) => {
    let resume = null;
    if (r.last_lesson_id) {
      const l = db.prepare("SELECT id, title FROM lessons WHERE id = ?").get(r.last_lesson_id);
      if (l) resume = l;
    }
    if (!resume) {
      resume = db.prepare(`SELECT l.id, l.title FROM lessons l JOIN modules m ON m.id = l.module_id
          WHERE m.course_id = ? ORDER BY m.position, l.position LIMIT 1`).get(r.id) || null;
    }
    return { ...courseCard(r, req.user.id), enrolledAt: r.enrolled_at, lastActiveAt: r.last_active_at, completedAt: r.completed_at, resume };
  });

  const recentAttempts = db.prepare(`SELECT a.id, a.score, a.passed, a.created_at, q.id quiz_id, q.title quiz_title, c.title course_title, c.slug course_slug
      FROM quiz_attempts a JOIN quizzes q ON q.id = a.quiz_id JOIN courses c ON c.id = q.course_id
      WHERE a.user_id = ? ORDER BY a.id DESC LIMIT 8`).all(req.user.id).map((a) => ({ ...a, passed: !!a.passed }));

  const stats = {
    enrolled: courses.length,
    completed: courses.filter((c) => c.completedAt).length,
    lessonsDone: db.prepare("SELECT COUNT(*) n FROM lesson_progress WHERE user_id = ?").get(req.user.id).n,
    avgScore: db.prepare(`SELECT ROUND(AVG(best)) avg FROM (SELECT MAX(score) best FROM quiz_attempts WHERE user_id = ? GROUP BY quiz_id)`)
      .get(req.user.id).avg,
    studyDays: db.prepare(`SELECT COUNT(DISTINCT d) n FROM (
        SELECT date(completed_at) d FROM lesson_progress WHERE user_id = ?
        UNION SELECT date(created_at) FROM quiz_attempts WHERE user_id = ?)`).get(req.user.id, req.user.id).n,
  };

  res.json({ courses, recentAttempts, stats });
});

router.get("/certificates/:slug", requireAuth, (req, res) => {
  const c = stmt.courseBySlug.get(req.params.slug);
  if (!c) return res.status(404).json({ error: "Course not found." });
  const e = stmt.enrollment.get(req.user.id, c.id);
  if (!e || !e.completed_at) return res.status(403).json({ error: "Complete every lesson and pass every quiz to earn the certificate." });
  const finalScore = db.prepare(`SELECT MAX(a.score) s FROM quiz_attempts a JOIN quizzes q ON q.id = a.quiz_id
      WHERE a.user_id = ? AND q.course_id = ? AND q.module_id IS NULL`).get(req.user.id, c.id).s;
  res.json({
    certificate: {
      id: `AGL-${String(c.id).padStart(3, "0")}-${String(req.user.id).padStart(6, "0")}`,
      name: req.user.name, courseTitle: c.title, instructor: c.instructor, hours: c.hours,
      completedAt: e.completed_at, finalScore,
    },
  });
});

module.exports = router;
