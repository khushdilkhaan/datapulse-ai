// routes/upload.js — POST /api/upload
const express = require("express");
const router = express.Router();
const multer = require("multer");
const { v4: uuidv4 } = require("uuid");
const db = require("../db");
const { parseCSV } = require("../services/csvParser");
const { buildChartConfigs } = require("../services/chartBuilder");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "text/csv" || file.originalname.endsWith(".csv")) {
      cb(null, true);
    } else {
      cb(new Error("Only CSV files are allowed"), false);
    }
  },
});

const PREVIEW_ROWS = 10;

function handleMulter(req, res, next) {
  upload.single("csv")(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || "Upload failed" });
    }
    next();
  });
}

router.post("/", handleMulter, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const sessionId = uuidv4();
    const filename = req.file.originalname;

    const parsed = parseCSV(req.file.buffer);
    const charts = buildChartConfigs(parsed.records, parsed.columnMeta);

    await db.execute(
      `INSERT INTO sessions (id, filename, row_count, col_count, columns)
       VALUES (?, ?, ?, ?, ?)`,
      [
        sessionId,
        filename,
        parsed.rowCount,
        parsed.colCount,
        JSON.stringify(parsed.columnMeta),
      ]
    );

    sessionCache.set(sessionId, {
      records: parsed.records,
      columnMeta: parsed.columnMeta,
      stats: parsed.stats,
      filename,
    });

    const preview = (parsed.preview || []).slice(0, PREVIEW_ROWS);

    res.json({
      success: true,
      sessionId,
      filename,
      rowCount: parsed.rowCount,
      colCount: parsed.colCount,
      columns: parsed.columnMeta,
      stats: parsed.stats,
      preview,
      charts,
    });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: err.message });
  }
});

const sessionCache = new Map();
module.exports = { router, sessionCache };
