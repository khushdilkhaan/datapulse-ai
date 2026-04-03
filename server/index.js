// index.js — DataPulse AI server entry point
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const compression = require("compression");

const { router: uploadRouter } = require("./routes/upload");
const analyseRouter = require("./routes/analyse");

const app = express();
const PORT = process.env.PORT || 3001;

// Compress responses (skip SSE — compression buffers and breaks streams)
app.use(
  compression({
    filter: (req, res) => {
      const accept = req.headers.accept || "";
      if (accept.includes("text/event-stream")) return false;
      return compression.filter(req, res);
    },
  })
);

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "20mb" }));

app.use("/api/upload", uploadRouter);
app.use("/api", analyseRouter);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "DataPulse AI server running" });
});

app.listen(PORT, () => {
  console.log(`\n🚀 DataPulse AI server running on http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/api/health\n`);
});
