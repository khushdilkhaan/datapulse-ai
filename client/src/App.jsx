import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import ReactMarkdown from "react-markdown";
import {
  BarChart3,
  Upload,
  Sparkles,
  Send,
  Trash2,
  Bot,
  User,
  Database,
  Columns,
  Hash,
  TrendingUp,
  Table2,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Zap,
  Brain,
  FileText,
  PieChart,
  Activity,
  Download,
} from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Bar, Line, Doughnut, Scatter } from "react-chartjs-2";
import { useCSV } from "./hooks/useCSV";
import { useAI } from "./hooks/useAI";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const CHART_OPTS = {
  responsive: true,
  maintainAspectRatio: true,
  animation: { duration: 900, easing: "easeOutQuart" },
  plugins: {
    legend: {
      labels: { color: "#94a3b8", font: { size: 10 }, boxWidth: 10 },
    },
    tooltip: {
      backgroundColor: "#0d0d24",
      borderColor: "rgba(255,255,255,0.1)",
      borderWidth: 1,
      titleColor: "#f1f5f9",
      bodyColor: "#94a3b8",
      padding: 10,
    },
  },
  scales: {
    x: {
      ticks: { color: "#475569", font: { size: 9 } },
      grid: { color: "rgba(255,255,255,0.04)" },
    },
    y: {
      ticks: { color: "#475569", font: { size: 9 } },
      grid: { color: "rgba(255,255,255,0.04)" },
    },
  },
};
const NO_SCALE = { ...CHART_OPTS, scales: undefined };

function columnTypeLabel(type) {
  if (type === "numeric") return "NUM";
  if (type === "date") return "DATE";
  return "TXT";
}

function Counter({ target }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!target) return undefined;
    let c = 0;
    const step = Math.max(1, Math.ceil(target / 45));
    const t = setInterval(() => {
      c = Math.min(c + step, target);
      setN(c);
      if (c >= target) clearInterval(t);
    }, 22);
    return () => clearInterval(t);
  }, [target]);
  return <>{n.toLocaleString()}</>;
}

function Particles() {
  const pts = useRef(
    Array.from({ length: 22 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 22}s`,
      dur: `${14 + Math.random() * 18}s`,
      sz: `${1 + Math.random() * 2.5}px`,
      op: 0.15 + Math.random() * 0.45,
    }))
  ).current;
  return (
    <div className="particles">
      {pts.map((p) => (
        <div
          key={p.id}
          className="p"
          style={{
            left: p.left,
            width: p.sz,
            height: p.sz,
            opacity: p.op,
            animationDelay: p.delay,
            animationDuration: p.dur,
          }}
        />
      ))}
    </div>
  );
}

function ChartView({ chart }) {
  const ns = chart.type === "doughnut" || chart.type === "pie";
  switch (chart.type) {
    case "bar":
      return <Bar data={chart.data} options={ns ? NO_SCALE : CHART_OPTS} />;
    case "line":
      return <Line data={chart.data} options={ns ? NO_SCALE : CHART_OPTS} />;
    case "doughnut":
      return <Doughnut data={chart.data} options={NO_SCALE} />;
    case "scatter":
      return <Scatter data={chart.data} options={ns ? NO_SCALE : CHART_OPTS} />;
    default:
      return null;
  }
}

function ChartsSkeleton() {
  return (
    <div className="charts-skeleton-grid" aria-hidden>
      {[0, 1, 2].map((i) => (
        <div key={i} className="chart-skeleton-card">
          <div className="chart-skeleton-title" />
          <div className="chart-skeleton-body" />
        </div>
      ))}
    </div>
  );
}

const FEATS = [
  { dot: "#6366f1", icon: PieChart, text: "Auto-generated charts" },
  { dot: "#06b6d4", icon: Brain, text: "AI business analysis" },
  { dot: "#10b981", icon: Database, text: "Smart column detection" },
  { dot: "#f59e0b", icon: Sparkles, text: "Follow-up Q&A" },
  { dot: "#8b5cf6", icon: Activity, text: "Live streaming insights" },
  { dot: "#ef4444", icon: FileText, text: "CSV files up to 20MB" },
];

export default function App() {
  const {
    session,
    uploading,
    uploadError,
    fileName,
    handleUpload,
    resetSession,
  } = useCSV();

  const {
    messages,
    isStreaming,
    analysed,
    runAnalysis,
    sendQuestion,
    clearChat,
  } = useAI(session?.sessionId);

  const [expanded, setExpanded] = useState(false);
  const [input, setInput] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const downloadReport = useCallback(() => {
    const body = messages
      .filter(
        (m) =>
          m.role === "assistant" &&
          m.content &&
          !String(m.content).startsWith("Error:")
      )
      .map((m) => m.content.trim())
      .join("\n\n---\n\n");
    if (!body) return;
    const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const base = (fileName || "report").replace(/\.csv$/i, "");
    a.download = `datapulse-${base}-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [messages, fileName]);

  const canDownloadReport =
    !isStreaming &&
    messages.some(
      (m) =>
        m.role === "assistant" &&
        m.content &&
        !String(m.content).startsWith("Error:")
    );

  const onDrop = useCallback(
    (files) => {
      if (files[0]) handleUpload(files[0]);
    },
    [handleUpload]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "text/csv": [".csv"] },
    multiple: false,
  });

  const send = () => {
    if (!input.trim() || isStreaming) return;
    sendQuestion(input.trim());
    setInput("");
  };

  const numericCount =
    session?.columns?.filter((c) => c.type === "numeric").length ?? 0;
  const dateCount =
    session?.columns?.filter((c) => c.type === "date").length ?? 0;

  const STATS = session
    ? [
        {
          lbl: "Total Rows",
          val: session.rowCount,
          color: "#6366f1",
          bg: "rgba(99,102,241,0.12)",
          Icon: Database,
          cls: "c-blue",
        },
        {
          lbl: "Columns",
          val: session.colCount,
          color: "#06b6d4",
          bg: "rgba(6,182,212,0.12)",
          Icon: Columns,
          cls: "c-cyan",
        },
        {
          lbl: "Numeric Fields",
          val: numericCount,
          color: "#10b981",
          bg: "rgba(16,185,129,0.12)",
          Icon: Hash,
          cls: "c-green",
        },
        {
          lbl: "Date Fields",
          val: dateCount,
          color: "#f59e0b",
          bg: "rgba(245,158,11,0.12)",
          Icon: TrendingUp,
          cls: "c-amber",
        },
      ]
    : [];

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <div className="bg-grid" />
      <div className="bg-radial" />
      <Particles />
      <div className="orb orb1" />
      <div className="orb orb2" />
      <div className="orb orb3" />
      <div className="orb orb4" />
      <div className="scanlines" />

      <header className="app-header">
        <div className="header-left">
          <div className="logo-mark">
            <BarChart3 size={20} color="#fff" />
          </div>
          <div>
            <div className="logo-name">DataPulse AI</div>
            <div className="logo-sub">CSV Analytics · AI Insights</div>
          </div>
        </div>
        <div className="header-right">
          {session && (
            <div className="header-badge">
              <div className="pulse-dot" />
              {session.filename}
            </div>
          )}
          {session && (
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                resetSession();
                clearChat();
              }}
            >
              <RefreshCw size={13} /> New File
            </button>
          )}
        </div>
      </header>

      <AnimatePresence mode="wait">
        {!session && (
          <motion.div
            key="hero"
            className="hero"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="hero-top"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65 }}
            >
              <div className="hero-eyebrow">
                <Zap size={12} /> AI-Powered Data Intelligence
              </div>
              <h1 className="hero-title">
                <span>
                  Turn Raw CSV
                  <br />
                  Into Insights
                </span>
              </h1>
              <p className="hero-sub">
                Upload any spreadsheet and get instant interactive charts,
                statistical analysis, and AI-written business intelligence —
                in seconds.
              </p>
            </motion.div>

            <motion.div
              className="feature-row"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              {FEATS.map((f) => (
                <div key={f.text} className="feat">
                  <div className="feat-dot" style={{ background: f.dot }} />
                  <f.icon size={13} style={{ color: f.dot }} />
                  {f.text}
                </div>
              ))}
            </motion.div>

            <motion.div
              style={{ width: "100%", maxWidth: 600 }}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.35 }}
            >
              <div
                {...getRootProps()}
                className={`drop-zone ${isDragActive ? "active" : ""} ${
                  uploading ? "uploading" : ""
                }`}
              >
                <input {...getInputProps()} />

                {uploading ? (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 16,
                    }}
                  >
                    <div
                      className="drop-icon"
                      style={{ animation: "none" }}
                    >
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{
                          duration: 1.2,
                          repeat: Infinity,
                          ease: "linear",
                        }}
                      >
                        <Sparkles size={34} color="#6366f1" />
                      </motion.div>
                    </div>
                    <p className="drop-title">Parsing your data…</p>
                    <p className="drop-sub">Detecting columns, building charts</p>
                    <div className="progress-bar">
                      <div className="progress-fill" />
                    </div>
                  </div>
                ) : fileName ? (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 14,
                    }}
                  >
                    <div
                      className="drop-icon"
                      style={{
                        background: "rgba(16,185,129,0.1)",
                        border: "2px solid #10b981",
                        animation: "none",
                      }}
                    >
                      <FileText size={34} color="#10b981" />
                    </div>
                    <p className="drop-title">{fileName}</p>
                    <p className="drop-sub">Drop another CSV to replace</p>
                  </div>
                ) : (
                  <>
                    <div className="drop-icon">
                      <Upload size={36} color="#6366f1" />
                    </div>
                    <p className="drop-title">
                      {isDragActive
                        ? "Release to analyse"
                        : "Drop your CSV file here"}
                    </p>
                    <p className="drop-sub">
                      or click to browse — any spreadsheet up to 20MB
                    </p>
                    <div className="drop-tags">
                      {[
                        "Sales data",
                        "Customer lists",
                        "Analytics",
                        "Inventory",
                        "Finance",
                        "Any spreadsheet",
                      ].map((t) => (
                        <span key={t} className="drop-tag">
                          {t}
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {uploading && (
                <motion.div
                  className="charts-skeleton-wrap"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <p className="charts-skeleton-label">Preparing charts…</p>
                  <ChartsSkeleton />
                </motion.div>
              )}

              {uploadError && (
                <motion.p
                  className="err-msg"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  {uploadError}
                </motion.p>
              )}
            </motion.div>
          </motion.div>
        )}

        {session && (
          <motion.div
            key="dash"
            className="dashboard"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="stats-row">
              {STATS.map(({ lbl, val, color, bg, Icon, cls }, i) => (
                <motion.div
                  key={lbl}
                  className={`stat-card ${cls}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                >
                  <div
                    className="stat-icon-wrap"
                    style={{ background: bg }}
                  >
                    <Icon size={22} style={{ color }} />
                  </div>
                  <div>
                    <div className="stat-val" style={{ color }}>
                      <Counter target={val} />
                    </div>
                    <div className="stat-lbl">{lbl}</div>
                  </div>
                </motion.div>
              ))}
            </div>

            {session.preview?.length > 0 && (
              <motion.div
                className="preview-box"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.25 }}
              >
                <div className="preview-hdr">
                  <div className="preview-hdr-left">
                    <Table2 size={14} style={{ color: "var(--primary)" }} />
                    <span>{session.filename}</span>
                    <span className="f-badge">
                      {session.rowCount.toLocaleString()} rows ×{" "}
                      {session.colCount} cols
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn-toggle"
                    onClick={() => setExpanded((e) => !e)}
                  >
                    {expanded ? (
                      <>
                        <ChevronUp size={12} /> Less
                      </>
                    ) : (
                      <>
                        <ChevronDown size={12} /> More rows
                      </>
                    )}
                  </button>
                </div>
                <div className="tbl-wrap">
                  <table className="data-tbl">
                    <thead>
                      <tr>
                        {session.columns.map((c) => (
                          <th key={c.name}>
                            <span className="th-inner">
                              <span className="th-name">{c.name}</span>
                              <span
                                className={`col-type-pill col-type-${c.type}`}
                              >
                                {columnTypeLabel(c.type)}
                              </span>
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(expanded
                        ? session.preview
                        : session.preview.slice(0, 5)
                      ).map((row, i) => (
                        <tr key={i}>
                          {session.columns.map((c) => (
                            <td
                              key={c.name}
                              title={String(row[c.name] ?? "")}
                            >
                              {String(row[c.name] ?? "—")}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            <div className="main-grid">
              <motion.div
                className="charts-grid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                {session.charts?.map((ch, i) => (
                  <motion.div
                    key={ch.id}
                    className="chart-card"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + i * 0.1 }}
                  >
                    <div className="chart-title">
                      <BarChart3
                        size={12}
                        style={{ color: "var(--primary)" }}
                      />
                      {ch.title}
                    </div>
                    <ChartView chart={ch} />
                  </motion.div>
                ))}
              </motion.div>

              <motion.div
                className="ai-panel"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
              >
                <div className="ai-panel-hdr">
                  <div className="ai-hdr-left">
                    <div className="ai-avatar">
                      <Sparkles
                        size={16}
                        style={{ color: "var(--primary)" }}
                      />
                    </div>
                    <div>
                      <div className="ai-name">AI Analysis</div>
                      <div className="ai-by">Powered by Gemini</div>
                    </div>
                  </div>
                  <div className="ai-hdr-right">
                    {!analysed && (
                      <button
                        type="button"
                        className="btn-analyse"
                        onClick={runAnalysis}
                        disabled={isStreaming}
                      >
                        <Sparkles size={13} /> Analyse Data
                      </button>
                    )}
                    {canDownloadReport && (
                      <button
                        type="button"
                        className="btn-download"
                        onClick={downloadReport}
                        title="Export analysis as .txt"
                      >
                        <Download size={14} /> Report
                      </button>
                    )}
                    {messages.length > 0 && (
                      <button
                        type="button"
                        className="btn-clear"
                        onClick={clearChat}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="msgs">
                  {messages.length === 0 ? (
                    <div className="empty-ai">
                      <div className="empty-ai-icon">
                        <Bot size={26} style={{ color: "var(--primary)" }} />
                      </div>
                      <div className="empty-ai-title">Ready to analyse</div>
                      <div className="empty-ai-sub">
                        Click <strong>Analyse Data</strong> for a full business
                        report, or type a specific question below
                      </div>
                    </div>
                  ) : (
                    <AnimatePresence initial={false}>
                      {messages.map((msg) => (
                        <motion.div
                          key={msg.id}
                          className={`msg-row ${msg.role}`}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                        >
                          <div
                            className="msg-av"
                            style={{
                              background:
                                msg.role === "user"
                                  ? "rgba(99,102,241,0.18)"
                                  : "rgba(6,182,212,0.18)",
                            }}
                          >
                            {msg.role === "user" ? (
                              <User
                                size={12}
                                style={{ color: "var(--primary)" }}
                              />
                            ) : (
                              <Sparkles
                                size={12}
                                style={{ color: "var(--cyan)" }}
                              />
                            )}
                          </div>
                          <div className="msg-content">
                            <div
                              className={`bubble ${
                                msg.role === "user" ? "user" : "ai"
                              }`}
                            >
                              {msg.role === "assistant" ? (
                                <ReactMarkdown>{msg.content || ""}</ReactMarkdown>
                              ) : (
                                msg.content
                              )}
                              {msg.streaming && msg.content === "" && (
                                <div className="t-dots">
                                  <div className="t-dot" />
                                  <div className="t-dot" />
                                  <div className="t-dot" />
                                </div>
                              )}
                              {msg.streaming && msg.content !== "" && (
                                <span className="cursor-blink" />
                              )}
                            </div>
                            <div className="msg-time">{msg.timestamp}</div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  )}
                  <div ref={endRef} />
                </div>

                <div className="chat-foot">
                  <div className="chat-row">
                    <input
                      className="chat-in"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && send()}
                      placeholder="Ask about your data…"
                      disabled={isStreaming}
                    />
                    <button
                      type="button"
                      className="btn-send"
                      onClick={send}
                      disabled={isStreaming || !input.trim()}
                    >
                      <Send size={14} />
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
