import { motion } from "framer-motion";
import { Table2, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

export default function DataPreview({ session }) {
  const [expanded, setExpanded] = useState(false);
  if (!session?.preview?.length) return null;

  const rows    = expanded ? session.preview : session.preview.slice(0, 5);
  const columns = session.columns.map(c => c.name);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl overflow-hidden mb-6"
    >
      <div className="flex items-center justify-between p-4"
        style={{ borderBottom: "1px solid var(--border)" }}>
        <div className="flex items-center gap-2">
          <Table2 size={16} style={{ color: "var(--primary)" }} />
          <span className="font-medium text-sm">{session.filename}</span>
          <span className="px-2 py-0.5 rounded-full text-xs"
            style={{ background: "rgba(99,102,241,0.15)", color: "var(--primary-l)" }}>
            {session.rowCount} rows × {session.colCount} cols
          </span>
        </div>
        <button onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-xs transition-colors"
          style={{ color: "var(--text-2)" }}>
          {expanded ? <><ChevronUp size={14}/> Less</> : <><ChevronDown size={14}/> More</>}
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="preview-table">
          <thead>
            <tr>{columns.map(c => <th key={c}>{c}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {columns.map(c => (
                  <td key={c} title={String(row[c] ?? "")}>
                    {String(row[c] ?? "—")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}