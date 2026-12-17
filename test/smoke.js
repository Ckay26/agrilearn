/* End-to-end API smoke test: signup → enroll → lessons → quizzes → certificate.
 * Runs the real server against a throwaway database. Usage: npm test */
const { spawn } = require("child_process");
const path = require("path");
const os = require("os");
const fs = require("fs");
const assert = require("assert/strict");

const PORT = 3900 + Math.floor(Math.random() * 90);
const BASE = `http://127.0.0.1:${PORT}`;
const dbFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "agrilearn-")), "test.db");

const server = spawn(process.execPath, [path.join(__dirname, "..", "server.js")], {
  env: { ...process.env, PORT: String(PORT), DATABASE_FILE: dbFile, SESSION_SECRET: "test-secret",
    GOOGLE_CLIENT_ID: "", GOOGLE_CLIENT_SECRET: "", NODE_ENV: "test" },
  stdio: ["ignore", "pipe", "inherit"],
});

let cookie = "";
async function call(method, url, body) {
  const res = await fetch(BASE + url, {
    method,
    headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    redirect: "manual",
  });
  const set = res.headers.get("set-cookie");
  if (set) cookie = set.split(";")[0];
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

const correctAnswers = (quizId) => {
  const Database = require("better-sqlite3");
  const db = new Database(dbFile, { readonly: true });
  const rows = db.prepare("SELECT id, correct_index FROM questions WHERE quiz_id = ?").all(quizId);
  db.close();
  return Object.fromEntries(rows.map((r) => [r.id, r.correct_index]));
};

async function main() {
  await new Promise((resolve, reject) => {
    server.stdout.on("data", (d) => d.toString().includes("running at") && resolve());
    server.on("exit", (c) => reject(new Error("server exited " + c)));
  });

  let r = await call("GET", "/api/courses");
  assert.equal(r.status, 200);
  assert.equal(r.data.courses.length, 5, "5 seeded courses");
  const slug = r.data.courses[0].slug;

  r = await call("GET", "/api/courses?q=irrigation");
  assert.equal(r.data.courses.length, 1, "search works");

  // Unauthenticated access is refused
  r = await call("POST", `/api/courses/${slug}/enroll`, {});
  assert.equal(r.status, 401);

  // Form-encoded (cross-site style) posts are rejected
  const form = await fetch(BASE + "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "a=b" });
  assert.equal(form.status, 415);

  // Signup validation and success
  r = await call("POST", "/api/auth/signup", { name: "Test Farmer", email: "bad", password: "x" });
  assert.equal(r.status, 400);
  r = await call("POST", "/api/auth/signup", { name: "Test Farmer", email: "Farmer@Example.com", password: "harvest123" });
  assert.equal(r.status, 201, JSON.stringify(r.data));
  assert.equal(r.data.user.email, "farmer@example.com");
  r = await call("POST", "/api/auth/signup", { name: "Dup", email: "farmer@example.com", password: "harvest123" });
  assert.equal(r.status, 409, "duplicate email rejected");

  // Logout / login
  await call("POST", "/api/auth/logout", {});
  cookie = "";
  r = await call("GET", "/api/me");
  assert.equal(r.data.user, null);
  r = await call("POST", "/api/auth/login", { email: "farmer@example.com", password: "wrong-pass" });
  assert.equal(r.status, 401);
  r = await call("POST", "/api/auth/login", { email: "farmer@example.com", password: "harvest123" });
  assert.equal(r.status, 200);

  // Course content requires enrollment
  r = await call("GET", `/api/courses/${slug}`);
  const outline = r.data;
  const firstLesson = outline.modules[0].lessons[0].id;
  r = await call("GET", `/api/lessons/${firstLesson}`);
  assert.equal(r.status, 403);

  r = await call("POST", `/api/courses/${slug}/enroll`, {});
  assert.equal(r.status, 200);

  // Lesson view records resume point; note saving works
  r = await call("GET", `/api/lessons/${firstLesson}`);
  assert.equal(r.status, 200);
  assert.ok(r.data.next, "has next step");
  r = await call("PUT", `/api/lessons/${firstLesson}/note`, { body: "Soil = minerals + water + air + OM" });
  assert.equal(r.status, 200);
  r = await call("GET", `/api/lessons/${firstLesson}`);
  assert.equal(r.data.note.body, "Soil = minerals + water + air + OM");

  // Quiz: answers hidden before submission; wrong answers fail
  const quizId = outline.modules[0].quiz.id;
  r = await call("GET", `/api/quizzes/${quizId}`);
  assert.equal(r.status, 200);
  assert.ok(!JSON.stringify(r.data.questions).includes("correct"), "correct answers not leaked");
  const right = correctAnswers(quizId);
  const wrong = Object.fromEntries(Object.entries(right).map(([k, v]) => [k, (v + 1) % 4]));
  r = await call("POST", `/api/quizzes/${quizId}/submit`, { answers: wrong });
  assert.equal(r.data.score, 0);
  assert.equal(r.data.passed, false);

  // Complete everything
  let progress;
  for (const m of outline.modules) {
    for (const l of m.lessons) progress = (await call("POST", `/api/lessons/${l.id}/complete`, {})).data.progress;
    progress = (await call("POST", `/api/quizzes/${m.quiz.id}/submit`, { answers: correctAnswers(m.quiz.id) })).data.progress;
  }
  assert.equal(progress.complete, false, "not complete before final exam");
  r = await call("GET", `/api/certificates/${slug}`);
  assert.equal(r.status, 403, "no certificate yet");

  r = await call("POST", `/api/quizzes/${outline.finalExam.id}/submit`, { answers: correctAnswers(outline.finalExam.id) });
  assert.equal(r.data.score, 100);
  assert.equal(r.data.progress.percent, 100);
  assert.equal(r.data.progress.complete, true);

  r = await call("GET", `/api/certificates/${slug}`);
  assert.equal(r.status, 200);
  assert.equal(r.data.certificate.name, "Test Farmer");
  assert.equal(r.data.certificate.finalScore, 100);

  r = await call("GET", "/api/dashboard");
  assert.equal(r.data.stats.enrolled, 1);
  assert.equal(r.data.stats.completed, 1);
  assert.ok(r.data.recentAttempts.length >= 4);

  // Session persists in the DB-backed store
  r = await call("GET", "/api/me");
  assert.equal(r.data.user.name, "Test Farmer");

  // Google route degrades gracefully when not configured
  const g = await fetch(BASE + "/auth/google", { redirect: "manual" });
  assert.equal(g.status, 302);
  assert.match(g.headers.get("location"), /google-disabled/);

  console.log("✅ All smoke tests passed");
}

main()
  .catch((e) => { console.error("❌", e); process.exitCode = 1; })
  .finally(() => server.kill());
