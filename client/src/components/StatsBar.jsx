import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Database, Columns, Hash, TrendingUp } from "lucide-react";

function Counter({ target, suffix = "" }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!target) return;
    let start = 0;
    const step = Math.ceil(target / 40);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(start);
    }, 30);
    return () => clearInterval(timer);
  }, [target]);
  return <span>{count}{suffix}</span>;
}

const stats = (session) => [
  { icon: Database,  label: "Total Rows",     value: session?.rowCount, color: "#6366F1", glow: "glow-blue",  suffix: "" },
  { icon: Columns,   label: "Columns",        value: session?.colCount, color: "#06B6D4", glow: "glow-cyan",  suffix: "" },
  { icon: Hash,      label: "Numeric Fields", value: session?.columns?.filter(c => c.type === "numeric").length, color: "#10B981", glow: "glow-green", suffix: "" },
  { icon: TrendingUp,label: "Date Fields",    value: session?.columns?.filter(c => c.type === "date").length, color: "#F59E0B", glow: "glow-amber", suffix: "" },
];

export default function StatsBar({ session }) {
  if (!session) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6"
    >
      {stats(session).map(({ icon: Icon, label, value, color, glow, suffix }, i) => (
        <motion.div key={label}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.1 }}
          className={`glass chart-card ${glow} p-4 flex items-center gap-3`}
        >
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: `${color}20`, border: `1px solid ${color}40` }}>
            <Icon size={18} style={{ color }} />
          </div>
          <div>
            <p className="text-2xl font-bold" style={{ color }}>
              <Counter target={value || 0} suffix={suffix} />
            </p>
            <p className="text-xs" style={{ color: "var(--text-3)" }}>{label}</p>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}