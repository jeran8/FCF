// app.js
const path = require("path");
const fs = require("fs");
const express = require("express");

// --- NEW: auth deps
const bcrypt = require("bcrypt");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");
const Database = require("better-sqlite3");

// --- NEW: simple settings
const JWT_SECRET = process.env.JWT_SECRET || "change-me-in-prod";
const COOKIE_NAME = "fcf_token";
const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: "lax",
  secure: false, // set true if you serve over HTTPS in production
  maxAge: 1000 * 60 * 60 * 24 * 30, // 30 days
};

// --- NEW: ensure a data folder and open DB
fs.mkdirSync(path.join(__dirname, "data"), { recursive: true });
const db = new Database(path.join(__dirname, "data", "fcf.db"));
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

const app = express();

// Body & cookies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static files
app.use(express.static(path.join(__dirname, "public")));

// ---------- VIEWS (keep these as your current routes) ----------
app.get("/", (_req, res) =>
  res.sendFile(path.join(__dirname, "views", "index.html"))
);

app.get("/contact", (_req, res) =>
  res.sendFile(path.join(__dirname, "views", "contact.html"))
);

app.get("/find-a-coach", (_req, res) =>
  res.sendFile(path.join(__dirname, "views", "find-a-coach.html"))
);

app.get("/get-started", (_req, res) =>
  res.sendFile(path.join(__dirname, "views", "get-started.html"))
);

app.get("/privacy", (_req, res) =>
  res.sendFile(path.join(__dirname, "views", "privacy.html"))
);

app.get("/terms", (_req, res) =>
  res.sendFile(path.join(__dirname, "views", "terms.html"))
);

// ---------- AUTH HELPERS (NEW) ----------
function issueToken(res, user) {
  const token = jwt.sign(
    { uid: user.id, email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: "30d" }
  );
  res.cookie(COOKIE_NAME, token, COOKIE_OPTS);
}

function readUserFromCookie(req) {
  try {
    const token = req.cookies[COOKIE_NAME];
    if (!token) return null;
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

// ---------- AUTH ROUTES (NEW) ----------

// Create account
app.post("/api/signup", async (req, res) => {
  const { email, password, name } = req.body || {};
  const emailOk = typeof email === "string" && /\S+@\S+\.\S+/.test(email);
  const pwdOk = typeof password === "string" && password.length >= 8;
  const nameOk =
    typeof name === "string" && name.trim().length >= 2 && name.trim().length <= 50;

  if (!emailOk) return res.status(400).json({ ok: false, message: "Enter a valid email." });
  if (!pwdOk) return res.status(400).json({ ok: false, message: "Password must be 8+ chars." });
  if (!nameOk) return res.status(400).json({ ok: false, message: "Enter your name (2–50 chars)." });

  try {
    const hash = await bcrypt.hash(password, 12);
    const stmt = db.prepare(
      "INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)"
    );
    const info = stmt.run(email.trim().toLowerCase(), name.trim(), hash);
    const user = { id: info.lastInsertRowid, email: email.trim().toLowerCase(), name: name.trim() };
    issueToken(res, user);
    return res.status(201).json({ ok: true, user: { email: user.email, name: user.name } });
  } catch (err) {
    if (err && err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({ ok: false, message: "Email is already registered." });
    }
    console.error(err);
    return res.status(500).json({ ok: false, message: "Server error." });
  }
});

// Login
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ ok: false, message: "Missing fields." });

  try {
    const row = db.prepare("SELECT * FROM users WHERE email = ?").get(email.trim().toLowerCase());
    if (!row) return res.status(401).json({ ok: false, message: "Invalid email or password." });

    const match = await bcrypt.compare(password, row.password_hash);
    if (!match) return res.status(401).json({ ok: false, message: "Invalid email or password." });

    issueToken(res, row);
    return res.json({ ok: true, user: { email: row.email, name: row.name } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, message: "Server error." });
  }
});

// Logout
app.post("/api/logout", (req, res) => {
  res.clearCookie(COOKIE_NAME, { ...COOKIE_OPTS, maxAge: 0 });
  return res.json({ ok: true });
});

// Current user
app.get("/api/me", (req, res) => {
  const user = readUserFromCookie(req);
  if (!user) return res.json({ ok: false, user: null });
  return res.json({ ok: true, user: { email: user.email, name: user.name } });
});

// ---------- 404 ----------
app.use((_req, res) => res.status(404).send("Not found"));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`FCF server running on http://localhost:${PORT}`));
