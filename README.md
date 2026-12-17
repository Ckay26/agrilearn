# 🌾 AgriLearn — online agriculture courses

A Coursera-style learning platform for agriculture students. Students can sign up with email or Google, enroll in courses, work through interactive lessons, take graded quizzes and exams, and track and save their progress. Finishing a course earns a printable certificate.

## Features

- **Accounts:** sign up and log in with email and password (bcrypt-hashed), or **Continue with Google** (OAuth 2.0). Sessions are stored in the database and last 30 days. Users can rename themselves and set or change a password.
- **Course catalog:** 5 courses (Soil Science, Sustainable Crop Production, Irrigation & Water Management, Integrated Pest Management, Livestock Management), with search and filters by topic and level.
- **Interactive lessons:** each lesson has a "quick check" practice question with instant feedback, a reading-progress bar, and personal **notes that save automatically**.
- **Graded assessments:** a quiz for every module plus a final exam. **Grading happens on the server**, so correct answers are never sent to the browser before you submit. Results show your score, pass or fail, and an explanation for every question. Retakes are unlimited, every attempt is stored, and your best score counts. Unsubmitted answers survive a page refresh.
- **Progress tracking:** per-course percentage (lessons done plus assessments passed) and resume-where-you-left-off. The dashboard shows stats (lessons completed, average score, study days, certificates) and recent grades.
- **Certificates:** awarded when every lesson is done and every assessment is passed. You can print it or save it as a PDF.
- Responsive layout for phones and tablets.

## Tech stack

| Layer    | Choice |
|----------|--------|
| Server   | Node.js 18+, Express 5 |
| Database | SQLite (`better-sqlite3`), file at `data/agrilearn.db` |
| Auth     | `express-session` with a SQLite session store, Passport (Google OAuth 2.0), `bcryptjs` |
| Frontend | A single-page app in plain HTML, CSS and JavaScript. No build step. |

## Getting started

```bash
npm install
cp .env.example .env     # then edit SESSION_SECRET (and the Google keys if you want them)
npm start                # http://localhost:3000
```

The first time it starts, the database is created and filled with the course catalog.

### Enabling Google sign-in

1. Go to [Google Cloud Console → APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials).
2. Create an **OAuth client ID** of type *Web application*.
3. Add the authorized redirect URI `http://localhost:3000/auth/google/callback`. In production, use `https://your-domain/auth/google/callback`.
4. Put the client ID and secret into `.env` as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, set `BASE_URL`, and restart.

If those keys are missing, the Google button is shown as unavailable and email sign-up still works.

## Adding or editing courses

All course content is in [`content/courses.js`](content/courses.js): modules, lessons (HTML), quick checks, quizzes and final exams. `answer` is the index of the correct option. After editing, reload the content:

```bash
npm run seed:reset   # replaces courses; also clears progress tied to them
```

Lessons can include a video: add `video: "https://www.youtube.com/embed/<id>"` to a lesson.

Pass marks are set in `src/seed.js`: 60% for module quizzes and 70% for final exams.

## Tests

```bash
npm test
```

This starts the server against a temporary database. It then runs a full student journey: sign up, log in, enroll, notes, failing and passing quizzes, final exam, certificate and dashboard. It also checks the security behaviour: answers are not leaked, enrollment is enforced, and non-JSON posts are rejected.

## Project structure

```
server.js            Express app: sessions, security headers, routing
src/db.js            SQLite schema
src/auth.js          Email/password + Google OAuth routes
src/api.js           Courses, lessons, notes, quizzes/grading, dashboard, certificates
src/seed.js          Loads content/courses.js into the database
content/courses.js   Course content
public/              Frontend (index.html, styles.css, app.js)
test/smoke.js        End-to-end API test
```

## Deploying (put the site online)

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Ckay26/agrilearn)

1. Click the button above and sign in to Render with your GitHub account.
2. Confirm the settings Render reads from [`render.yaml`](render.yaml), then click **Deploy Blueprint**. You can leave the Google keys empty for now.
3. After a few minutes your site is live at an address like `https://agrilearn.onrender.com`. Render shows the exact link on the service page.

Every push to `main` redeploys the site automatically.

**Free plan limits:** the site sleeps after 15 minutes without visitors, so the first visit after that takes about a minute to load. The free plan also has no permanent disk, so **accounts and progress are erased whenever the site restarts or redeploys**. To keep data, switch the service to the paid Starter plan with a disk (see the comments in `render.yaml`).

**Google sign-in on the live site:** add the redirect URI `https://<your-site>.onrender.com/auth/google/callback` to your Google OAuth client, then set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` under the service's **Environment** tab on Render.

### Other hosts

- Set `NODE_ENV=production`, a strong `SESSION_SECRET` and the public `BASE_URL`, and serve over HTTPS. Cookies are marked `secure` in production.
- Keep `data/` on persistent storage, because it holds the database.
- Possible next steps: email verification and password reset (these need an email provider such as SendGrid or SES), an instructor or admin course editor, and discussion forums.
