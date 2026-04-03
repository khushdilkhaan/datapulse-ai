// routes/analyse.js — GET /api/analyse (SSE), POST /api/chat, GET /api/sessions, GET /api/history/:id
const express = require("express");
const router = express.Router();
const db = require("../db");
const { streamAnalysis, streamChat } = require("../services/claudeService");
const { sessionCache } = require("./upload");

function buildContext(sessionData) {
  const { records, columnMeta, stats, filename } = sessionData;

  let ctx = `File: ${filename}\n`;
  ctx += `Rows: ${records.length} | Columns: ${columnMeta.length}\n\n`;

  ctx += "COLUMNS:\n";
  columnMeta.forEach((col) => {
    ctx += `- ${col.name} (${col.type})`;
    if (stats[col.name]) {
      const s = stats[col.name];
      ctx += ` | avg: ${s.avg}, min: ${s.min}, max: ${s.max}, sum: ${s.sum}`;
    }
    ctx += "\n";
  });

  ctx += "\nSAMPLE DATA (first 5 rows):\n";
  ctx += JSON.stringify(records.slice(0, 5), null, 2);

  return ctx;
}

router.get("/sessions", async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 100);
    const [rows] = await db.execute(
      `SELECT id, filename, row_count, col_count, created_at
       FROM sessions
       ORDER BY created_at DESC
       LIMIT ?`,
      [limit]
    );
    res.json({ sessions: rows });
  } catch (err) {
    console.error("Sessions list error:", err);
    res.status(500).json({ error: err.message });
  }
});

router.get("/analyse", async (req, res) => {
  const { sessionId } = req.query;

  if (!sessionId || !sessionCache.has(sessionId)) {
    return res.status(400).json({ error: "Invalid or expired session" });
  }

  const sessionData = sessionCache.get(sessionId);
  const context = buildContext(sessionData);
  const prompt =
    "Provide a comprehensive business intelligence analysis of this dataset. Cover: key trends, notable statistics, data quality observations, and your top 3 actionable recommendations.";

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  try {
    await streamAnalysis(
      prompt,
      context,
      (token) => res.write(`data: ${JSON.stringify({ token })}\n\n`),
      async (complete) => {
        try {
          await db.execute(
            `INSERT INTO analyses (session_id, question, answer) VALUES (?, ?, ?)`,
            [sessionId, prompt, complete]
          );
        } catch (e) {
          console.error("DB save error:", e.message);
        }
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();
      }
    );
  } catch (err) {
    console.error("Analyse error:", err);
    try {
      res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
    } catch (_) {
      /* headers may be closed */
    }
    res.end();
  }
});

router.post("/chat", async (req, res) => {
  const { sessionId, question } = req.body || {};

  if (!sessionId || !sessionCache.has(sessionId)) {
    return res.status(400).json({ error: "Invalid or expired session" });
  }

  const q = question != null ? String(question).trim() : "";
  if (!q) {
    return res.status(400).json({ error: "Question is required" });
  }

  const sessionData = sessionCache.get(sessionId);
  const context = buildContext(sessionData);

  let rows;
  try {
    const [historyRows] = await db.execute(
      `SELECT role, content FROM chat_messages
       WHERE session_id = ? ORDER BY created_at ASC LIMIT 20`,
      [sessionId]
    );
    rows = historyRows;

    await db.execute(
      `INSERT INTO chat_messages (session_id, role, content)
       VALUES (?, 'user', ?)`,
      [sessionId, q]
    );
  } catch (err) {
    console.error("Chat DB error:", err);
    return res.status(500).json({ error: err.message || "Database error" });
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  try {
    await streamChat(
      q,
      context,
      rows,
      (token) => {
        res.write(`data: ${JSON.stringify({ token })}\n\n`);
      },
      async (complete) => {
        try {
          await db.execute(
            `INSERT INTO chat_messages (session_id, role, content)
             VALUES (?, 'assistant', ?)`,
            [sessionId, complete]
          );
        } catch (e) {
          console.error("Chat save assistant error:", e.message);
        }
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();
      }
    );
  } catch (err) {
    console.error("Chat error:", err);
    try {
      res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
    } catch (_) {}
    res.end();
  }
});

router.get("/history/:sessionId", async (req, res) => {
  try {
    const [historyRows] = await db.execute(
      `SELECT role, content, created_at FROM chat_messages
       WHERE session_id = ? ORDER BY created_at ASC`,
      [req.params.sessionId]
    );
    res.json({ messages: historyRows });
  } catch (err) {
    console.error("History error:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
