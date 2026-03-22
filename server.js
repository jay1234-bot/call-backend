const express = require("express");
const jwt = require("jsonwebtoken");

const app = express();
app.use(express.json());

const API_KEY = process.env.STREAM_VIDEO_API_KEY;
const API_SECRET = process.env.STREAM_VIDEO_API_SECRET;

if (!API_KEY || !API_SECRET) {
  console.error("Missing STREAM_VIDEO_API_KEY or STREAM_VIDEO_API_SECRET");
  process.exit(1);
}

// POST /video-token  { "userId": "abc123" }
app.post("/video-token", (req, res) => {
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: "userId is required" });

  const now = Math.floor(Date.now() / 1000);
  const payload = {
    user_id: userId,
    iss: "stream-video",
    sub: `user/${userId}`,
    iat: now,
    exp: now + 60 * 60 * 24, // 24 hours
  };

  const token = jwt.sign(payload, API_SECRET, {
    algorithm: "HS256",
    header: { alg: "HS256", typ: "JWT" },
  });

  res.json({ token });
});

// Health check — GET and HEAD both handled (UptimeRobot uses HEAD)
app.get("/", (req, res) => res.json({ status: "ok" }));
app.head("/", (req, res) => res.sendStatus(200));

// /ping endpoint — GET and HEAD
app.get("/ping", (req, res) => res.json({ status: "pong" }));
app.head("/ping", (req, res) => res.sendStatus(200));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Video token server running on port ${PORT}`));
