/* AgriLearn single-page app (no build step). Routes live in the URL hash. */
(() => {
  "use strict";

  const $app = document.getElementById("app");
  const state = { user: null, config: { googleEnabled: false }, outline: null };

  // ───────────────────────────────────────────── utilities

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const initials = (name) => esc((name || "?").trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase());
  const fmtDate = (s) => (s ? new Date(s.includes("T") ? s : s.replace(" ", "T") + "Z").toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "");
  const LETTERS = "ABCDEFGH";

  async function api(path, { method = "GET", body } = {}) {
    const res = await fetch(path, {
      method,
      credentials: "same-origin",
      headers: body !== undefined ? { "Content-Type": "application/json" } : {},
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      err.code = data.code;
      throw err;
    }
    return data;
  }

  let toastTimer;
  function toast(msg, type = "") {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.className = `show ${type}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.className = ""), 3200);
  }

  function confetti() {
    const bits = ["🌾", "🌱", "🌽", "🍅", "🎉", "⭐", "🥕"];
    for (let i = 0; i < 40; i++) {
      const s = document.createElement("span");
      s.className = "confetti";
      s.textContent = bits[i % bits.length];
      s.style.left = Math.random() * 100 + "vw";
      s.style.animationDuration = 1.8 + Math.random() * 1.8 + "s";
      s.style.animationDelay = Math.random() * 0.4 + "s";
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 4200);
    }
  }

  const render = (html) => { $app.innerHTML = html; window.scrollTo(0, 0); };
  const loading = () => render(`<div class="loader"><div class="spinner"></div></div>`);
  const progressBar = (p, label = true) => `
    ${label ? `<div class="progress-label"><span>${p}% complete</span></div>` : ""}
    <div class="progress" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><span style="width:${p}%"></span></div>`;

  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  function requireLogin(next) {
    if (state.user) return true;
    go(`#/login?next=${encodeURIComponent(next || location.hash)}`);
    return false;
  }

  function errorPage(err) {
    if (err.status === 401) return requireLogin();
    render(`<div class="container empty"><div class="big">🥀</div><h2>${esc(err.message)}</h2><a class="btn btn-primary" href="#/courses">Browse courses</a></div>`);
  }

  // ───────────────────────────────────────────── nav

  function renderNav() {
    document.querySelectorAll(".auth-only").forEach((el) => el.classList.toggle("hidden", !state.user));
    const nu = document.getElementById("nav-user");
    if (!state.user) {
      nu.innerHTML = `<a class="btn btn-ghost btn-sm" href="#/login">Log in</a><a class="btn btn-primary btn-sm" href="#/signup">Join for free</a>`;
      return;
    }
    const u = state.user;
    const av = u.avatarUrl ? `<img src="${esc(u.avatarUrl)}" alt="" referrerpolicy="no-referrer">` : initials(u.name);
    nu.innerHTML = `
      <div class="menu" id="user-menu">
        <button class="menu-btn" aria-haspopup="true" aria-label="Account menu"><span class="avatar">${av}</span></button>
        <div class="menu-list">
          <div class="menu-head"><strong>${esc(u.name)}</strong><div class="muted small">${esc(u.email)}</div></div>
          <a href="#/dashboard">My learning</a>
          <a href="#/account">Account settings</a>
          <button id="logout-btn">Log out</button>
        </div>
      </div>`;
    const menu = document.getElementById("user-menu");
    menu.querySelector(".menu-btn").onclick = (e) => { e.stopPropagation(); menu.classList.toggle("open"); };
    document.getElementById("logout-btn").onclick = async () => {
      await api("/api/auth/logout", { method: "POST", body: {} });
      state.user = null;
      renderNav();
      toast("You have been logged out.");
      go("#/");
    };
  }
  document.addEventListener("click", () => document.getElementById("user-menu")?.classList.remove("open"));

  function setActiveNav(name) {
    document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === name));
  }

  // ───────────────────────────────────────────── shared pieces

  function courseCard(c) {
    const footer = c.enrolled
      ? `<div style="margin-top:auto">${progressBar(c.progress.percent)}</div>`
      : `<div class="card-meta"><span>📚 ${c.lessonCount} lessons</span><span>⏱ ${c.hours} h</span><span>👩‍🌾 ${c.learners} learners</span></div>`;
    return `
      <a class="card" href="#/course/${esc(c.slug)}">
        <div class="card-cover" style="background:linear-gradient(135deg, ${esc(c.color)}22, ${esc(c.color)}55)">
          <span class="badge">${esc(c.category)}</span>${esc(c.icon)}
        </div>
        <div class="card-body">
          <div class="muted small">${esc(c.level)} · ${esc(c.instructor)}</div>
          <h3>${esc(c.title)}</h3>
          <div class="muted small">${esc(c.subtitle)}</div>
          ${footer}
        </div>
      </a>`;
  }

  // ───────────────────────────────────────────── pages

  async function pageHome() {
    setActiveNav("");
    const { courses, categories } = await api("/api/courses");
    const totalLessons = courses.reduce((n, c) => n + c.lessonCount, 0);
    const catIcon = { Soil: "🌱", Crops: "🌾", Water: "💧", "Plant Protection": "🐞", Livestock: "🐄" };
    render(`
      <section class="hero">
        <div class="container">
          <h1>Learn modern agriculture from the ground up.</h1>
          <p>Free, self-paced courses in soil science, crop production, irrigation, pest management and livestock care — with graded exams and certificates.</p>
          <div class="hero-actions">
            ${state.user
              ? `<a class="btn btn-primary btn-lg" href="#/dashboard">Continue learning</a>`
              : `<a class="btn btn-primary btn-lg" href="#/signup">Start learning — it's free</a>`}
            <a class="btn btn-outline btn-lg" href="#/courses">Browse courses</a>
          </div>
        </div>
      </section>
      <div class="container">
        <div class="stats-band">
          <div class="stat-pill"><strong>${courses.length}</strong>expert-led courses</div>
          <div class="stat-pill"><strong>${totalLessons}</strong>interactive lessons</div>
          <div class="stat-pill"><strong>${categories.length}</strong>subject areas</div>
          <div class="stat-pill"><strong>100%</strong>free certificates</div>
        </div>
        <section class="section">
          <div class="section-head"><h2>Explore by topic</h2></div>
          <div class="cat-chips">
            ${categories.map((c) => `<a class="chip" href="#/courses?category=${encodeURIComponent(c)}">${catIcon[c] || "🌿"} ${esc(c)}</a>`).join("")}
          </div>
        </section>
        <section class="section" style="padding-top:0">
          <div class="section-head"><h2>Popular courses</h2><a href="#/courses">View all →</a></div>
          <div class="grid">${courses.slice(0, 4).map(courseCard).join("")}</div>
        </section>
        <section class="section">
          <div class="section-head"><h2>How AgriLearn works</h2></div>
          <div class="features">
            <div class="feature"><div class="ico">📖</div><h3>Learn by doing</h3><p>Short lessons with worked examples and instant “quick check” questions.</p></div>
            <div class="feature"><div class="ico">📝</div><h3>Graded quizzes &amp; exams</h3><p>Module quizzes and a final exam are graded instantly with explanations for every answer.</p></div>
            <div class="feature"><div class="ico">📈</div><h3>Track your progress</h3><p>Your progress, notes and scores are saved — pick up exactly where you left off on any device.</p></div>
            <div class="feature"><div class="ico">🎓</div><h3>Earn certificates</h3><p>Finish every lesson and pass every assessment to earn a printable certificate.</p></div>
          </div>
        </section>
      </div>`);
  }

  async function pageCatalog(params) {
    setActiveNav("courses");
    const q = params.get("q") || "", category = params.get("category") || "", level = params.get("level") || "";
    const qs = new URLSearchParams({ q, category, level }).toString();
    const data = await api(`/api/courses?${qs}`);
    const all = await api("/api/courses"); // unfiltered lists for the selects
    render(`
      <div class="container" style="padding-top:36px; padding-bottom:60px">
        <h1 style="margin:0">Explore agriculture courses</h1>
        <p class="muted">From soil to harvest to herd — build practical farming knowledge at your own pace.</p>
        <form class="filters" id="filters">
          <input type="search" name="q" placeholder="Search courses, e.g. irrigation, soil pH, cattle…" value="${esc(q)}" aria-label="Search courses">
          <select name="category" aria-label="Category"><option value="">All topics</option>
            ${all.categories.map((c) => `<option ${c === category ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>
          <select name="level" aria-label="Level"><option value="">All levels</option>
            ${all.levels.map((l) => `<option ${l === level ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>
        </form>
        <div class="muted small" style="margin-bottom:14px">${data.courses.length} course${data.courses.length === 1 ? "" : "s"}</div>
        ${data.courses.length
          ? `<div class="grid">${data.courses.map(courseCard).join("")}</div>`
          : `<div class="empty"><div class="big">🔎</div><h3>No courses match your search.</h3><a href="#/courses">Clear filters</a></div>`}
      </div>`);
    const form = document.getElementById("filters");
    const apply = () => {
      const fd = new FormData(form);
      const p = new URLSearchParams();
      for (const [k, v] of fd) if (v) p.set(k, v);
      history.replaceState(null, "", `#/courses${p.toString() ? "?" + p : ""}`);
      route();
    };
    let t;
    form.q.addEventListener("input", () => { clearTimeout(t); t = setTimeout(apply, 350); });
    form.category.onchange = form.level.onchange = apply;
    form.onsubmit = (e) => { e.preventDefault(); apply(); };
    if (q) { form.q.focus(); form.q.setSelectionRange(q.length, q.length); }
  }

  async function pageCourse(slug) {
    setActiveNav("courses");
    const d = await api(`/api/courses/${encodeURIComponent(slug)}`);
    const c = d.course, e = d.enrollment;
    const firstLesson = d.modules[0]?.lessons[0];
    const resumeId = e?.lastLessonId || firstLesson?.id;

    const cta = !e
      ? `<button class="btn btn-primary btn-lg btn-block" id="enroll-btn">Enroll for free</button>
         <p class="muted small" style="text-align:center">Full access to lessons, quizzes and the final exam.</p>`
      : e.completedAt
        ? `<a class="btn btn-primary btn-lg btn-block" href="#/certificate/${esc(c.slug)}">🎓 View certificate</a>
           <a class="btn btn-ghost btn-block" style="margin-top:10px" href="#/learn/${esc(c.slug)}/lesson/${resumeId}">Review course</a>`
        : `<a class="btn btn-primary btn-lg btn-block" href="#/learn/${esc(c.slug)}/lesson/${resumeId}">${e.progress.percent ? "Resume learning" : "Start course"}</a>`;

    const item = (href, done, title, right, locked) =>
      locked ? `<div class="item locked"><span class="dot">🔒</span>${title}<span class="right">${right}</span></div>`
             : `<a class="item ${done ? "done" : ""}" href="${href}"><span class="dot">${done ? "✓" : ""}</span>${title}<span class="right">${right}</span></a>`;
    const quizRight = (qz) => qz.bestScore !== null ? `${qz.passed ? "✅" : "❌"} Best ${qz.bestScore}%` : `${qz.questionCount} questions`;

    render(`
      <section class="course-hero" style="background:linear-gradient(135deg, ${esc(c.color)}, #1d3b24)">
        <div class="container">
          <a href="#/courses" style="color:#fff;opacity:.85;text-decoration:none">← All courses</a>
          <div style="margin-top:14px"><span class="badge">${esc(c.category)}</span> <span class="badge">${esc(c.level)}</span></div>
          <h1>${esc(c.icon)} ${esc(c.title)}</h1>
          <p>${esc(c.description)}</p>
          <div class="meta"><span>👩‍🏫 ${esc(c.instructor)}</span><span>⏱ ~${c.hours} hours</span><span>📚 ${c.lessonCount} lessons</span><span>👩‍🌾 ${c.learners} enrolled</span></div>
        </div>
      </section>
      <div class="container course-layout">
        <div>
          <div class="panel" style="margin-bottom:24px">
            <h2 style="margin-top:0">What you'll learn</h2>
            <ul class="outcomes">${c.outcomes.map((o) => `<li>${esc(o)}</li>`).join("")}</ul>
          </div>
          <h2>Course content</h2>
          ${d.modules.map((m, i) => `
            <details class="module" ${i === 0 || e ? "open" : ""}>
              <summary><span class="module-num">Module ${m.position}</span>${esc(m.title)}</summary>
              ${m.lessons.map((l) => item(`#/learn/${esc(c.slug)}/lesson/${l.id}`, l.completed, `📄 ${esc(l.title)}`, `${l.minutes} min`, !e)).join("")}
              ${m.quiz ? item(`#/learn/${esc(c.slug)}/quiz/${m.quiz.id}`, m.quiz.passed, `📝 ${esc(m.quiz.title)}`, quizRight(m.quiz), !e) : ""}
            </details>`).join("")}
          ${d.finalExam ? `
            <details class="module" open>
              <summary><span class="module-num">Final</span>Final Exam</summary>
              ${item(`#/learn/${esc(c.slug)}/quiz/${d.finalExam.id}`, d.finalExam.passed, `🎓 ${esc(d.finalExam.title)} · pass mark ${d.finalExam.passScore}%`, quizRight(d.finalExam), !e)}
            </details>` : ""}
        </div>
        <aside class="panel sticky">
          ${e ? `<h3 style="margin-top:0">Your progress</h3>${progressBar(e.progress.percent)}
                 <p class="muted small">${e.progress.lessonsDone}/${e.progress.lessonsTotal} lessons · ${e.progress.quizzesPassed}/${e.progress.quizzesTotal} assessments passed</p>`
              : `<h3 style="margin-top:0">Free course</h3>`}
          ${cta}
          ${e ? `<button class="btn btn-danger btn-sm btn-block" style="margin-top:18px" id="unenroll-btn">Leave course</button>` : ""}
        </aside>
      </div>`);

    document.getElementById("enroll-btn")?.addEventListener("click", async () => {
      if (!requireLogin(`#/course/${slug}`)) return;
      try {
        await api(`/api/courses/${encodeURIComponent(slug)}/enroll`, { method: "POST", body: {} });
        toast("You're enrolled! Let's get started 🌱");
        go(`#/learn/${slug}/lesson/${firstLesson.id}`);
      } catch (err) { toast(err.message, "error"); }
    });
    document.getElementById("unenroll-btn")?.addEventListener("click", async () => {
      if (!confirm("Leave this course? Your enrollment will be removed (lesson history is kept if you re-enroll).")) return;
      await api(`/api/courses/${encodeURIComponent(slug)}/enroll`, { method: "DELETE", body: {} });
      toast("You left the course.");
      route();
    });
  }

  // ── learning view (sidebar + lesson or quiz)

  async function loadOutline(slug) {
    state.outline = await api(`/api/courses/${encodeURIComponent(slug)}`);
    return state.outline;
  }

  function learnShell(slug, current) {
    const d = state.outline, c = d.course;
    const link = (type, id, done, title) =>
      `<a class="item ${done ? "done" : ""} ${current.type === type && current.id === id ? "current" : ""}" href="#/learn/${esc(slug)}/${type}/${id}"><span class="dot">${done ? "✓" : ""}</span>${title}</a>`;
    return `
      <div class="read-bar" id="read-bar"></div>
      <div class="learn" id="learn">
        <aside class="learn-side">
          <div class="side-head">
            <a href="#/course/${esc(slug)}">← Course overview</a>
            <h2>${esc(c.icon)} ${esc(c.title)}</h2>
            <div id="side-progress">${progressBar(d.enrollment.progress.percent)}</div>
          </div>
          ${d.modules.map((m) => `
            <div class="side-module">Module ${m.position}: ${esc(m.title)}</div>
            ${m.lessons.map((l) => link("lesson", l.id, l.completed, esc(l.title))).join("")}
            ${m.quiz ? link("quiz", m.quiz.id, m.quiz.passed, "📝 Module quiz") : ""}`).join("")}
          ${d.finalExam ? `<div class="side-module">Final</div>${link("quiz", d.finalExam.id, d.finalExam.passed, "🎓 Final exam")}` : ""}
          <div style="height:30px"></div>
        </aside>
        <div class="learn-main" id="learn-main">
          <button class="btn btn-ghost btn-sm side-toggle" id="side-toggle">☰ Course outline</button>
          <div id="learn-content"></div>
        </div>
      </div>`;
  }

  function bindShell() {
    document.getElementById("side-toggle").onclick = () => document.getElementById("learn").classList.toggle("side-open");
  }

  function markOutline(type, id, done) {
    const el = document.querySelector(`.learn-side a[href$="/${type}/${id}"]`);
    if (el) { el.classList.toggle("done", done); el.querySelector(".dot").textContent = done ? "✓" : ""; }
  }
  function updateSideProgress(p) {
    const el = document.getElementById("side-progress");
    if (el) el.innerHTML = progressBar(p.percent);
  }
  function navHref(slug, step) { return step ? `#/learn/${esc(slug)}/${step.type}/${step.id}` : null; }

  async function pageLesson(slug, lessonId) {
    if (!requireLogin()) return;
    setActiveNav("dashboard");
    let d;
    try {
      await loadOutline(slug);
      if (!state.outline.enrollment) return go(`#/course/${slug}`);
      d = await api(`/api/lessons/${lessonId}`);
    } catch (err) {
      if (err.code === "NOT_ENROLLED") return go(`#/course/${slug}`);
      throw err;
    }
    const l = d.lesson;
    render(learnShell(slug, { type: "lesson", id: l.id }));
    bindShell();

    const nextHref = navHref(slug, d.next), prevHref = navHref(slug, d.prev);
    const check = l.check ? `
      <div class="check" id="check">
        <h4>💡 Quick check</h4>
        <p style="margin-top:0">${esc(l.check.q)}</p>
        ${l.check.options.map((o, i) => `<button class="option" data-i="${i}"><span class="key">${LETTERS[i]}</span>${esc(o)}</button>`).join("")}
        <div id="check-fb"></div>
      </div>` : "";
    const video = l.videoUrl ? `<iframe class="video" src="${esc(l.videoUrl)}" title="Lesson video" allowfullscreen loading="lazy"></iframe>` : "";

    document.getElementById("learn-content").innerHTML = `
      <div class="crumbs">Module ${l.modulePosition} · ${esc(l.moduleTitle)}</div>
      <h1 class="lesson-title">${esc(l.title)}</h1>
      <div class="muted small">⏱ ${l.minutes} min read ${l.completed ? ' · <span class="badge badge-green">Completed</span>' : ""}</div>
      ${video}
      <article class="lesson-body">${l.content}</article>
      ${check}
      <div class="notes panel">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <strong>🗒️ My notes</strong><span class="save-state" id="note-state">${d.note ? `Saved ${fmtDate(d.note.updatedAt)}` : "Private to you · saves automatically"}</span>
        </div>
        <textarea id="note" placeholder="Write down key ideas, questions, or how this applies to your farm…" aria-label="Lesson notes">${esc(d.note?.body || "")}</textarea>
      </div>
      <div class="lesson-actions">
        ${prevHref ? `<a class="btn btn-ghost" href="${prevHref}">← Previous</a>` : "<span></span>"}
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn ${l.completed ? "btn-ghost" : "btn-outline"}" id="toggle-done">${l.completed ? "↺ Mark as not done" : "✓ Mark as complete"}</button>
          ${nextHref ? `<button class="btn btn-primary" id="next-btn">${l.completed ? "Next" : "Complete & continue"} →</button>` : ""}
        </div>
      </div>`;

    // quick check (practice only — not graded)
    document.querySelectorAll("#check .option").forEach((btn) => {
      btn.onclick = () => {
        const i = Number(btn.dataset.i), ok = i === l.check.answer;
        document.querySelectorAll("#check .option").forEach((b) => {
          const bi = Number(b.dataset.i);
          b.disabled = true;
          if (bi === l.check.answer) b.classList.add("correct");
          else if (bi === i) b.classList.add("wrong");
        });
        document.getElementById("check-fb").innerHTML =
          `<div class="feedback ${ok ? "ok" : "bad"}"><strong>${ok ? "Correct! " : "Not quite. "}</strong>${esc(l.check.why || "")}
           <div><button class="btn btn-ghost btn-sm" style="margin-top:8px" id="check-retry">Try again</button></div></div>`;
        document.getElementById("check-retry").onclick = () => {
          document.querySelectorAll("#check .option").forEach((b) => { b.disabled = false; b.classList.remove("correct", "wrong"); });
          document.getElementById("check-fb").innerHTML = "";
        };
      };
    });

    // auto-saving notes
    const note = document.getElementById("note"), noteState = document.getElementById("note-state");
    let noteTimer, lastSaved = note.value;
    const saveNote = async () => {
      if (note.value === lastSaved) return;
      noteState.textContent = "Saving…";
      try {
        await api(`/api/lessons/${l.id}/note`, { method: "PUT", body: { body: note.value } });
        lastSaved = note.value;
        noteState.textContent = "Saved ✓";
      } catch { noteState.textContent = "Couldn't save — will retry"; }
    };
    note.addEventListener("input", () => { noteState.textContent = "Editing…"; clearTimeout(noteTimer); noteTimer = setTimeout(saveNote, 800); });
    note.addEventListener("blur", saveNote);

    // completion
    let completed = l.completed;
    const setDone = async (done) => {
      const r = await api(`/api/lessons/${l.id}/complete`, { method: done ? "POST" : "DELETE", body: {} });
      completed = done;
      markOutline("lesson", l.id, done);
      updateSideProgress(r.progress);
      return r.progress;
    };
    document.getElementById("toggle-done").onclick = async (ev) => {
      const p = await setDone(!completed);
      ev.target.textContent = completed ? "↺ Mark as not done" : "✓ Mark as complete";
      ev.target.className = `btn ${completed ? "btn-ghost" : "btn-outline"}`;
      toast(completed ? "Lesson completed ✓" : "Marked as not done");
      if (p.complete) celebrateCompletion(slug);
    };
    document.getElementById("next-btn")?.addEventListener("click", async () => {
      clearTimeout(noteTimer); await saveNote();
      if (!completed) { const p = await setDone(true); if (p.complete) return celebrateCompletion(slug); }
      go(nextHref);
    });

    // reading progress bar
    const bar = document.getElementById("read-bar");
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.width = (h > 0 ? Math.min(100, (scrollY / h) * 100) : 100) + "%";
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    cleanup.push(() => window.removeEventListener("scroll", onScroll));
  }

  function celebrateCompletion(slug) {
    confetti();
    toast("🎓 Course complete! Your certificate is ready.");
    setTimeout(() => go(`#/certificate/${slug}`), 1600);
  }

  async function pageQuiz(slug, quizId) {
    if (!requireLogin()) return;
    setActiveNav("dashboard");
    let d;
    try {
      await loadOutline(slug);
      if (!state.outline.enrollment) return go(`#/course/${slug}`);
      d = await api(`/api/quizzes/${quizId}`);
    } catch (err) {
      if (err.code === "NOT_ENROLLED") return go(`#/course/${slug}`);
      throw err;
    }
    render(learnShell(slug, { type: "quiz", id: d.quiz.id }));
    bindShell();
    const $c = document.getElementById("learn-content");
    const answers = {};
    // Restore an in-progress attempt (saved locally so a refresh doesn't lose answers).
    const draftKey = `agrilearn:quiz:${state.user.id}:${d.quiz.id}`;
    try { Object.assign(answers, JSON.parse(localStorage.getItem(draftKey) || "{}")); } catch {}

    const best = d.attempts.reduce((m, a) => Math.max(m, a.score), -1);
    const history = d.attempts.length ? `
      <div class="panel" style="margin-top:28px">
        <h3 style="margin-top:0">Your attempts</h3>
        <table><thead><tr><th>Date</th><th>Score</th><th>Result</th></tr></thead><tbody>
          ${d.attempts.map((a) => `<tr><td>${fmtDate(a.created_at)}</td><td>${a.score}% (${a.correct}/${a.total})</td>
            <td>${a.passed ? '<span class="badge badge-green">Passed</span>' : '<span class="badge badge-red">Not passed</span>'}</td></tr>`).join("")}
        </tbody></table>
      </div>` : "";

    const draw = () => {
      const answered = d.questions.filter((x) => Number.isInteger(answers[x.id])).length;
      $c.innerHTML = `
        <div class="crumbs">${d.quiz.isFinal ? "Final assessment" : "Module assessment"}</div>
        <h1 class="lesson-title">${d.quiz.isFinal ? "🎓" : "📝"} ${esc(d.quiz.title)}</h1>
        <p class="muted">${d.questions.length} questions · Pass mark ${d.quiz.passScore}% · Unlimited attempts, best score counts
          ${best >= 0 ? ` · <strong>Your best: ${best}%</strong>` : ""}</p>
        <form id="quiz-form">
          ${d.questions.map((x, qi) => `
            <div class="quiz-q">
              <div class="num">Question ${qi + 1} of ${d.questions.length}</div>
              <h3>${esc(x.prompt)}</h3>
              ${x.options.map((o, oi) => `<button type="button" class="option ${answers[x.id] === oi ? "selected" : ""}" data-q="${x.id}" data-i="${oi}">
                <span class="key">${LETTERS[oi]}</span>${esc(o)}</button>`).join("")}
            </div>`).join("")}
          <div class="quiz-bar">
            <span class="muted"><strong id="answered">${answered}</strong> of ${d.questions.length} answered</span>
            <button class="btn btn-primary" type="submit" id="submit-quiz" ${answered < d.questions.length ? "disabled" : ""}>Submit for grading</button>
          </div>
        </form>
        ${history}`;
      $c.querySelectorAll(".option").forEach((b) => {
        b.onclick = () => {
          const qid = Number(b.dataset.q);
          answers[qid] = Number(b.dataset.i);
          localStorage.setItem(draftKey, JSON.stringify(answers));
          $c.querySelectorAll(`.option[data-q="${qid}"]`).forEach((o) => o.classList.toggle("selected", o === b));
          const n = d.questions.filter((x) => Number.isInteger(answers[x.id])).length;
          document.getElementById("answered").textContent = n;
          document.getElementById("submit-quiz").disabled = n < d.questions.length;
        };
      });
      document.getElementById("quiz-form").onsubmit = async (e) => {
        e.preventDefault();
        const btn = document.getElementById("submit-quiz");
        btn.disabled = true; btn.textContent = "Grading…";
        try {
          const r = await api(`/api/quizzes/${d.quiz.id}/submit`, { method: "POST", body: { answers } });
          localStorage.removeItem(draftKey);
          showResult(r);
        } catch (err) { toast(err.message, "error"); btn.disabled = false; btn.textContent = "Submit for grading"; }
      };
    };

    const showResult = (r) => {
      if (r.passed) { markOutline("quiz", d.quiz.id, true); confetti(); }
      updateSideProgress(r.progress);
      const byId = new Map(r.results.map((x) => [x.questionId, x]));
      const nextStep = findNextStep(d.quiz.id);
      $c.innerHTML = `
        <div class="crumbs">Results</div>
        <h1 class="lesson-title">${esc(d.quiz.title)}</h1>
        <div class="result ${r.passed ? "pass" : "fail"}">
          <div class="ring" style="--p:${r.score};--c:${r.passed ? "var(--green-600)" : "var(--red)"}"><div class="ring-inner">${r.score}%</div></div>
          <div>
            <h2 style="margin:0 0 6px">${r.passed ? "🎉 You passed!" : "Not quite there yet"}</h2>
            <p style="margin:0 0 14px">You answered <strong>${r.correct} of ${r.total}</strong> correctly. Pass mark: ${r.passScore}%.
              ${r.passed ? "" : "Review the explanations below and try again — only your best score counts."}</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              ${r.progress.complete ? `<a class="btn btn-primary" href="#/certificate/${esc(slug)}">🎓 Get your certificate</a>`
                : r.passed && nextStep ? `<a class="btn btn-primary" href="${navHref(slug, nextStep)}">Continue →</a>` : ""}
              <button class="btn btn-ghost" id="retake">↺ Retake</button>
            </div>
          </div>
        </div>
        <h2>Review answers</h2>
        ${d.questions.map((x, qi) => {
          const res = byId.get(x.id);
          return `<div class="quiz-q">
            <div class="num">Question ${qi + 1} · ${res.isCorrect ? "✅ Correct" : "❌ Incorrect"}</div>
            <h3>${esc(x.prompt)}</h3>
            ${x.options.map((o, oi) => `<button type="button" disabled class="option ${oi === res.correctIndex ? "correct" : oi === res.chosen ? "wrong" : ""}">
              <span class="key">${LETTERS[oi]}</span>${esc(o)}</button>`).join("")}
            ${res.explanation ? `<div class="feedback ${res.isCorrect ? "ok" : "bad"}">💡 ${esc(res.explanation)}</div>` : ""}
          </div>`;
        }).join("")}`;
      window.scrollTo({ top: 0, behavior: "smooth" });
      document.getElementById("retake").onclick = () => route();
      if (r.progress.complete) setTimeout(() => toast("🎓 Course complete! Your certificate is ready."), 600);
    };

    draw();
  }

  function findNextStep(quizId) {
    const seq = [];
    for (const m of state.outline.modules) {
      m.lessons.forEach((l) => seq.push({ type: "lesson", id: l.id }));
      if (m.quiz) seq.push({ type: "quiz", id: m.quiz.id });
    }
    if (state.outline.finalExam) seq.push({ type: "quiz", id: state.outline.finalExam.id });
    const i = seq.findIndex((s) => s.type === "quiz" && s.id === quizId);
    return seq[i + 1] || null;
  }

  async function pageDashboard() {
    if (!requireLogin()) return;
    setActiveNav("dashboard");
    const d = await api("/api/dashboard");
    const u = state.user;
    const inProgress = d.courses.filter((c) => !c.completedAt);
    const done = d.courses.filter((c) => c.completedAt);
    const row = (c) => `
      <div class="learning-row">
        <div class="thumb" style="background:${esc(c.color)}22">${esc(c.icon)}</div>
        <div>
          <h3><a href="#/course/${esc(c.slug)}">${esc(c.title)}</a></h3>
          <div class="muted small" style="margin-bottom:8px">${c.progress.lessonsDone}/${c.progress.lessonsTotal} lessons · ${c.progress.quizzesPassed}/${c.progress.quizzesTotal} assessments passed
            ${c.resume && !c.completedAt ? ` · Up next: ${esc(c.resume.title)}` : ""}</div>
          ${progressBar(c.progress.percent, false)}
        </div>
        <div>${c.completedAt
          ? `<a class="btn btn-outline btn-sm" href="#/certificate/${esc(c.slug)}">🎓 Certificate</a>`
          : `<a class="btn btn-primary btn-sm" href="#/learn/${esc(c.slug)}/lesson/${c.resume?.id}">${c.progress.percent ? "Resume" : "Start"}</a>`}</div>
      </div>`;

    render(`
      <div class="container" style="padding-bottom:60px">
        <div class="dash-head">
          <span class="avatar">${u.avatarUrl ? `<img src="${esc(u.avatarUrl)}" alt="" referrerpolicy="no-referrer">` : initials(u.name)}</span>
          <div><h1>Welcome back, ${esc(u.name.split(" ")[0])} 👋</h1><div class="muted">Keep growing — every lesson counts.</div></div>
        </div>
        <div class="tiles">
          <div class="tile"><div class="v">${d.stats.enrolled}</div><div class="l">Courses enrolled</div></div>
          <div class="tile"><div class="v">${d.stats.lessonsDone}</div><div class="l">Lessons completed</div></div>
          <div class="tile"><div class="v">${d.stats.avgScore ?? "—"}${d.stats.avgScore != null ? "%" : ""}</div><div class="l">Average best quiz score</div></div>
          <div class="tile"><div class="v">${d.stats.completed}</div><div class="l">Certificates earned</div></div>
          <div class="tile"><div class="v">${d.stats.studyDays}</div><div class="l">Days of study</div></div>
        </div>
        <div class="two-col">
          <div>
            <h2>In progress</h2>
            ${inProgress.length ? inProgress.map(row).join("")
              : `<div class="panel empty" style="padding:36px"><div class="big">🌱</div><p>${d.courses.length ? "You've finished everything you're enrolled in!" : "You haven't enrolled in any courses yet."}</p><a class="btn btn-primary" href="#/courses">Find a course</a></div>`}
            ${done.length ? `<h2 style="margin-top:32px">Completed</h2>${done.map(row).join("")}` : ""}
          </div>
          <div class="panel">
            <h3 style="margin-top:0">Recent grades</h3>
            ${d.recentAttempts.length ? `<table><tbody>
              ${d.recentAttempts.map((a) => `<tr>
                <td><a href="#/learn/${esc(a.course_slug)}/quiz/${a.quiz_id}">${esc(a.quiz_title)}</a><div class="muted small">${esc(a.course_title)} · ${fmtDate(a.created_at)}</div></td>
                <td style="text-align:right"><span class="badge ${a.passed ? "badge-green" : "badge-red"}">${a.score}%</span></td></tr>`).join("")}
              </tbody></table>` : `<p class="muted">Your quiz and exam scores will appear here.</p>`}
          </div>
        </div>
      </div>`);
  }

  async function pageCertificate(slug) {
    if (!requireLogin()) return;
    const { certificate: c } = await api(`/api/certificates/${encodeURIComponent(slug)}`);
    render(`
      <div class="container">
        <div class="no-print" style="display:flex;justify-content:space-between;margin-top:24px;gap:12px;flex-wrap:wrap">
          <a href="#/dashboard">← My learning</a>
          <button class="btn btn-primary" onclick="window.print()">🖨️ Print / Save as PDF</button>
        </div>
        <div class="cert">
          <div class="seal">🌾</div>
          <div class="muted" style="letter-spacing:.2em;text-transform:uppercase">AgriLearn</div>
          <h1>Certificate of Completion</h1>
          <div class="muted">This certifies that</div>
          <div class="name">${esc(c.name)}</div>
          <div class="muted">has successfully completed all lessons and assessments of</div>
          <div class="course" style="margin-top:10px">${esc(c.courseTitle)}</div>
          <div class="muted" style="margin-top:10px">Approx. ${c.hours} hours of study${c.finalScore != null ? ` · Final exam score: ${c.finalScore}%` : ""}</div>
          <div class="cert-foot">
            <div><strong>${esc(c.instructor)}</strong><br>Course instructor</div>
            <div><strong>${fmtDate(c.completedAt)}</strong><br>Date completed</div>
            <div><strong>${esc(c.id)}</strong><br>Certificate ID</div>
          </div>
        </div>
      </div>`);
  }

  function googleButton() {
    return `<a class="btn btn-google btn-block ${state.config.googleEnabled ? "" : "disabled"}" href="/auth/google"
      ${state.config.googleEnabled ? "" : 'aria-disabled="true" title="Google sign-in is not configured on this server"'}>
      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
      Continue with Google</a>
      ${state.config.googleEnabled ? "" : `<p class="muted small" style="margin:6px 0 0">Google sign-in needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in <code>.env</code>.</p>`}`;
  }

  function pageAuth(mode, params) {
    setActiveNav("");
    if (state.user) return go(params.get("next") || "#/dashboard");
    const isSignup = mode === "signup";
    const errMap = { google: "Google sign-in failed. Please try again.", "google-disabled": "Google sign-in is not configured on this server yet." };
    const initialErr = errMap[params.get("error")] || "";
    const next = params.get("next") || "#/dashboard";
    render(`
      <div class="auth-wrap">
        <div class="auth-card">
          <h1>${isSignup ? "Create your free account" : "Welcome back"}</h1>
          <p class="muted" style="margin-top:0">${isSignup ? "Join AgriLearn and start growing your skills." : "Log in to continue learning."}</p>
          ${googleButton()}
          <div class="divider">or with email</div>
          <form id="auth-form" novalidate>
            ${isSignup ? `<label for="name">Full name</label><input id="name" name="name" type="text" autocomplete="name" required>` : ""}
            <label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required>
            <label for="password">Password</label>
            <input id="password" name="password" type="password" autocomplete="${isSignup ? "new-password" : "current-password"}" minlength="8" required>
            ${isSignup ? `<div class="muted small" style="margin-top:6px">At least 8 characters.</div>` : ""}
            <div class="form-error ${initialErr ? "" : "hidden"}" id="auth-error">${esc(initialErr)}</div>
            <button class="btn btn-primary btn-block btn-lg" style="margin-top:20px" type="submit">${isSignup ? "Create account" : "Log in"}</button>
          </form>
          <p class="muted small" style="text-align:center;margin-top:18px">
            ${isSignup ? `Already have an account? <a href="#/login?next=${encodeURIComponent(next)}">Log in</a>`
                       : `New to AgriLearn? <a href="#/signup?next=${encodeURIComponent(next)}">Create an account</a>`}
          </p>
        </div>
      </div>`);
    document.querySelector(".btn-google.disabled")?.addEventListener("click", (e) => { e.preventDefault(); toast("Google sign-in is not configured on this server.", "error"); });
    const form = document.getElementById("auth-form"), errEl = document.getElementById("auth-error");
    form.onsubmit = async (e) => {
      e.preventDefault();
      const body = Object.fromEntries(new FormData(form));
      const btn = form.querySelector("button[type=submit]");
      btn.disabled = true;
      try {
        const r = await api(isSignup ? "/api/auth/signup" : "/api/auth/login", { method: "POST", body });
        state.user = r.user;
        renderNav();
        toast(isSignup ? `Welcome to AgriLearn, ${r.user.name.split(" ")[0]}! 🌱` : "Logged in.");
        go(next.startsWith("#/") ? next : "#/dashboard");
      } catch (err) {
        errEl.textContent = err.message;
        errEl.classList.remove("hidden");
        btn.disabled = false;
      }
    };
    form.querySelector("input").focus();
  }

  function pageAccount() {
    if (!requireLogin()) return;
    setActiveNav("");
    const u = state.user;
    render(`
      <div class="container" style="max-width:640px;padding:36px 20px 60px">
        <h1>Account settings</h1>
        <div class="panel" style="margin-bottom:20px">
          <h3 style="margin-top:0">Profile</h3>
          <form id="profile-form">
            <label for="pname">Name</label><input id="pname" name="name" type="text" value="${esc(u.name)}" required>
            <label>Email</label><input type="email" value="${esc(u.email)}" disabled>
            <p class="muted small">Sign-in methods: ${[u.hasPassword && "Email & password", u.hasGoogle && "Google"].filter(Boolean).join(", ")}</p>
            <button class="btn btn-primary" type="submit">Save profile</button>
          </form>
        </div>
        <div class="panel">
          <h3 style="margin-top:0">${u.hasPassword ? "Change password" : "Set a password"}</h3>
          ${u.hasPassword ? "" : `<p class="muted small">You signed up with Google. Set a password to also log in with your email.</p>`}
          <form id="pw-form">
            ${u.hasPassword ? `<label for="cur">Current password</label><input id="cur" name="currentPassword" type="password" autocomplete="current-password" required>` : ""}
            <label for="newpw">New password</label><input id="newpw" name="newPassword" type="password" autocomplete="new-password" minlength="8" required>
            <button class="btn btn-primary" style="margin-top:16px" type="submit">Update password</button>
          </form>
        </div>
      </div>`);
    document.getElementById("profile-form").onsubmit = async (e) => {
      e.preventDefault();
      try {
        const r = await api("/api/me", { method: "PUT", body: { name: e.target.name.value } });
        state.user = r.user; renderNav(); toast("Profile saved.");
      } catch (err) { toast(err.message, "error"); }
    };
    document.getElementById("pw-form").onsubmit = async (e) => {
      e.preventDefault();
      try {
        await api("/api/me/password", { method: "PUT", body: Object.fromEntries(new FormData(e.target)) });
        state.user.hasPassword = true; toast("Password updated."); pageAccount();
      } catch (err) { toast(err.message, "error"); }
    };
  }

  // ───────────────────────────────────────────── router

  let cleanup = [];
  async function route() {
    cleanup.forEach((fn) => fn());
    cleanup = [];
    const raw = location.hash.slice(1) || "/";
    const [path, query = ""] = raw.split("?");
    const params = new URLSearchParams(query);
    const parts = path.split("/").filter(Boolean);
    try {
      if (parts.length === 0) { loading(); return await pageHome(); }
      switch (parts[0]) {
        case "courses": return await pageCatalog(params);
        case "course": loading(); return await pageCourse(parts[1]);
        case "learn":
          loading();
          if (parts[2] === "quiz") return await pageQuiz(parts[1], Number(parts[3]));
          return await pageLesson(parts[1], Number(parts[3]));
        case "dashboard": loading(); return await pageDashboard();
        case "certificate": loading(); return await pageCertificate(parts[1]);
        case "login": return pageAuth("login", params);
        case "signup": return pageAuth("signup", params);
        case "account": return pageAccount();
        default: render(`<div class="container empty"><div class="big">🌵</div><h2>Page not found</h2><a class="btn btn-primary" href="#/">Go home</a></div>`);
      }
    } catch (err) {
      errorPage(err);
    }
  }

  window.addEventListener("hashchange", route);

  (async function init() {
    loading();
    try {
      const [me, config] = await Promise.all([api("/api/me"), api("/api/config")]);
      state.user = me.user;
      state.config = config;
    } catch { /* offline or server error — continue as guest */ }
    renderNav();
    route();
  })();
})();
