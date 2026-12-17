require("dotenv").config({ quiet: true });

const path = require("path");
const crypto = require("crypto");
const express = require("express");
const session = require("express-session");
const passport = require("passport");
const SqliteStore = require("better-sqlite3-session-store")(session);

const db = require("./src/db");
const { seedIfEmpty } = require("./src/seed");
const auth = require("./src/auth");
const api = require("./src/api");

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

let secret = process.env.SESSION_SECRET;
if (!secret) {
  if (isProd) throw new Error("SESSION_SECRET must be set in production.");
  secret = crypto.randomBytes(32).toString("hex");
  console.warn("⚠  SESSION_SECRET not set — using a random one; sessions will reset when the server restarts.");
}

if (seedIfEmpty()) console.log("Seeded course catalog.");

const app = express();
if (isProd) app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

app.use(express.json({ limit: "100kb" }));
app.use(
  session({
    name: "agrilearn.sid",
    secret,
    resave: false,
    saveUninitialized: false,
    store: new SqliteStore({ client: db, expired: { clear: true, intervalMs: 15 * 60 * 1000 } }),
    cookie: { httpOnly: true, sameSite: "lax", secure: isProd, maxAge: 30 * 24 * 60 * 60 * 1000 },
  })
);
app.use(passport.initialize());
app.use(passport.session());

// Basic CSRF defence: state-changing API calls must be JSON (forms on other sites can't send that).
app.use("/api", (req, res, next) => {
  if (["POST", "PUT", "DELETE", "PATCH"].includes(req.method) && !req.is("application/json")) {
    return res.status(415).json({ error: "Requests must be JSON." });
  }
  next();
});

app.get("/api/config", (_req, res) => res.json({ googleEnabled: auth.googleEnabled }));
app.use(auth.router);
app.use("/api", api);
app.use("/api", (_req, res) => res.status(404).json({ error: "Not found." }));

app.use(express.static(path.join(__dirname, "public")));
app.get(/^\/(?!api\/|auth\/).*/, (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on our side." });
});

app.listen(PORT, () => {
  console.log(`🌾 AgriLearn running at http://localhost:${PORT}`);
  console.log(`   Google sign-in: ${auth.googleEnabled ? "enabled" : "disabled (set GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET)"}`);
});
