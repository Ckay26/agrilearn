const db = require("./db");
const courses = require("../content/courses");

const MODULE_QUIZ_PASS = 60;
const FINAL_EXAM_PASS = 70;

/** Inserts the course catalog if the database has no courses yet. */
function seedIfEmpty() {
  const { n } = db.prepare("SELECT COUNT(*) AS n FROM courses").get();
  if (n > 0) return false;

  const insCourse = db.prepare(`INSERT INTO courses
    (slug, title, subtitle, description, category, level, hours, instructor, icon, color, outcomes)
    VALUES (@slug, @title, @subtitle, @description, @category, @level, @hours, @instructor, @icon, @color, @outcomes)`);
  const insModule = db.prepare("INSERT INTO modules (course_id, position, title) VALUES (?, ?, ?)");
  const insLesson = db.prepare(`INSERT INTO lessons (module_id, position, title, minutes, content, video_url, check_json)
    VALUES (?, ?, ?, ?, ?, ?, ?)`);
  const insQuiz = db.prepare("INSERT INTO quizzes (course_id, module_id, title, pass_score) VALUES (?, ?, ?, ?)");
  const insQuestion = db.prepare(`INSERT INTO questions (quiz_id, position, prompt, options, correct_index, explanation)
    VALUES (?, ?, ?, ?, ?, ?)`);

  const addQuestions = (quizId, qs) =>
    qs.forEach((q, i) => insQuestion.run(quizId, i + 1, q.q, JSON.stringify(q.options), q.answer, q.why || ""));

  db.transaction(() => {
    for (const c of courses) {
      const courseId = insCourse.run({ ...c, outcomes: JSON.stringify(c.outcomes || []) }).lastInsertRowid;
      c.modules.forEach((m, mi) => {
        const moduleId = insModule.run(courseId, mi + 1, m.title).lastInsertRowid;
        m.lessons.forEach((l, li) =>
          insLesson.run(moduleId, li + 1, l.title, l.minutes || 10, l.content, l.video || null,
            l.check ? JSON.stringify(l.check) : null)
        );
        if (m.quiz && m.quiz.length) {
          const quizId = insQuiz.run(courseId, moduleId, `${m.title} — Quiz`, MODULE_QUIZ_PASS).lastInsertRowid;
          addQuestions(quizId, m.quiz);
        }
      });
      if (c.finalExam && c.finalExam.length) {
        const quizId = insQuiz.run(courseId, null, "Final Exam", FINAL_EXAM_PASS).lastInsertRowid;
        addQuestions(quizId, c.finalExam);
      }
    }
  })();
  return true;
}

module.exports = { seedIfEmpty };

if (require.main === module) {
  if (process.argv.includes("--reset")) {
    db.exec("DELETE FROM courses");
    console.log("Removed existing courses (and their progress).");
  }
  console.log(seedIfEmpty() ? `Seeded ${courses.length} courses.` : "Courses already present; nothing to do.");
}
