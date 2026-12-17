const express = require("express");
const bcrypt = require("bcryptjs");
const passport = require("passport");
const { rateLimit } = require("express-rate-limit");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const db = require("./db");

const router = express.Router();

const findById = db.prepare("SELECT * FROM users WHERE id = ?");
const findByEmail = db.prepare("SELECT * FROM users WHERE email = ?");
const findByGoogle = db.prepare("SELECT * FROM users WHERE google_id = ?");

/** The user fields that are safe to send to the browser. */
function publicUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    avatarUrl: u.avatar_url,
    hasPassword: !!u.password_hash,
    hasGoogle: !!u.google_id,
    createdAt: u.created_at,
  };
}

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser((id, done) => done(null, findById.get(id) || false));

const googleEnabled = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

if (googleEnabled) {
  const baseUrl = (process.env.BASE_URL || process.env.RENDER_EXTERNAL_URL || `http://localhost:${process.env.PORT || 3000}`).replace(/\/$/, "");
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: `${baseUrl}/auth/google/callback`,
      },
      (_accessToken, _refreshToken, profile, done) => {
        try {
          const email = profile.emails?.find((e) => e.verified !== false)?.value?.toLowerCase();
          const avatar = profile.photos?.[0]?.value || null;
          const name = profile.displayName || email || "Learner";

          let user = findByGoogle.get(profile.id);
          if (!user && email) {
            // Link Google to an existing email/password account with the same verified address.
            user = findByEmail.get(email);
            if (user) {
              db.prepare("UPDATE users SET google_id = ?, avatar_url = COALESCE(avatar_url, ?) WHERE id = ?")
                .run(profile.id, avatar, user.id);
              user = findById.get(user.id);
            }
          }
          if (!user) {
            if (!email) return done(null, false, { message: "Your Google account has no verified email." });
            const id = db.prepare("INSERT INTO users (email, name, google_id, avatar_url) VALUES (?, ?, ?, ?)")
              .run(email, name, profile.id, avatar).lastInsertRowid;
            user = findById.get(id);
          }
          done(null, user);
        } catch (err) {
          done(err);
        }
      }
    )
  );

  router.get("/auth/google", passport.authenticate("google", { scope: ["profile", "email"], prompt: "select_account" }));
  router.get(
    "/auth/google/callback",
    passport.authenticate("google", { failureRedirect: "/#/login?error=google" }),
    (_req, res) => res.redirect("/#/dashboard")
  );
} else {
  router.get("/auth/google", (_req, res) => res.redirect("/#/login?error=google-disabled"));
}

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false,
  message: { error: "Too many attempts. Please wait a few minutes and try again." } });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post("/api/auth/signup", authLimiter, async (req, res, next) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  if (name.length < 2 || name.length > 80) return res.status(400).json({ error: "Please enter your name (2–80 characters)." });
  if (!EMAIL_RE.test(email) || email.length > 254) return res.status(400).json({ error: "Please enter a valid email address." });
  if (password.length < 8 || password.length > 128) return res.status(400).json({ error: "Password must be at least 8 characters." });

  const existing = findByEmail.get(email);
  if (existing) {
    const hint = existing.google_id && !existing.password_hash ? " Try “Continue with Google”." : "";
    return res.status(409).json({ error: "An account with this email already exists." + hint });
  }

  const hash = await bcrypt.hash(password, 12);
  const id = db.prepare("INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)").run(email, name, hash).lastInsertRowid;
  const user = findById.get(id);
  req.login(user, (err) => (err ? next(err) : res.status(201).json({ user: publicUser(user) })));
});

router.post("/api/auth/login", authLimiter, async (req, res, next) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const user = findByEmail.get(email);

  const ok = user && user.password_hash && (await bcrypt.compare(password, user.password_hash));
  if (!ok) {
    const hint = user && !user.password_hash ? " This account uses Google sign-in." : "";
    return res.status(401).json({ error: "Incorrect email or password." + hint });
  }
  req.login(user, (err) => (err ? next(err) : res.json({ user: publicUser(user) })));
});

router.post("/api/auth/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.session.destroy(() => {
      res.clearCookie("agrilearn.sid");
      res.json({ ok: true });
    });
  });
});

router.get("/api/me", (req, res) => res.json({ user: publicUser(req.user) }));

router.put("/api/me", (req, res) => {
  if (!req.user) return res.status(401).json({ error: "Please sign in." });
  const name = String(req.body.name || "").trim();
  if (name.length < 2 || name.length > 80) return res.status(400).json({ error: "Name must be 2–80 characters." });
  db.prepare("UPDATE users SET name = ? WHERE id = ?").run(name, req.user.id);
  res.json({ user: publicUser(findById.get(req.user.id)) });
});

router.put("/api/me/password", authLimiter, async (req, res) => {
  if (!req.user) return res.status(401).json({ error: "Please sign in." });
  const { currentPassword = "", newPassword = "" } = req.body;
  if (String(newPassword).length < 8) return res.status(400).json({ error: "New password must be at least 8 characters." });
  if (req.user.password_hash && !(await bcrypt.compare(String(currentPassword), req.user.password_hash))) {
    return res.status(401).json({ error: "Current password is incorrect." });
  }
  db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(await bcrypt.hash(String(newPassword), 12), req.user.id);
  res.json({ ok: true });
});

module.exports = { router, publicUser, googleEnabled };
