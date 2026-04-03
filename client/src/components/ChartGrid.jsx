import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  LineElement, PointElement, ArcElement,
  Title, Tooltip, Legend, Filler
} from "chart.js";
import { Bar, Line, Doughnut, Scatter } from "react-chartjs-2";

ChartJS.register(
  CategoryScale, LinearScale, BarElement,
  LineElement, PointElement, ArcElement,
  Title, Tooltip, Legend, Filler
);

const BASE_OPTS = {
  responsive: true,
  maintainAspectRatio: true,
  animation: { duration: 1200, easing: "easeOutQuart" },
  plugins: {
    legend: { labels: { color: "#94A3B8", font: { size: 11 }, boxWidth: 12 } },
    tooltip: {
      backgroundColor: "#0a0a1f",
      borderColor: "rgba(255,255,255,0.1)",
      borderWidth: 1,
      titleColor: "#F1F5F9",
      bodyColor: "#94A3B8",
      padding: 12,
    },
  },
  scales: {
    x: {
      ticks: { color: "#475569", font: { size: 10 } },
      grid:  { color: "rgba(255,255,255,0.04)" },
    },
    y: {
      ticks: { color: "#475569", font: { size: 10 } },
      grid:  { color: "rgba(255,255,255,0.04)" },
    },
  },
};

const NO_SCALE = { ...BASE_OPTS, scales: undefined };

function ChartCard({ title, children, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className="chart-card"
    >
      <p className="text-sm font-medium mb-4" style={{ color: "var(--text-2)" }}>
        {title}
      </p>
      {children}
    </motion.div>
  );
}

export default function ChartGrid({ charts }) {
  if (!charts?.length) return null;

  const renderChart = (chart) => {
    const opts = chart.type === "doughnut" || chart.type === "pie"
      ? NO_SCALE : BASE_OPTS;

    switch (chart.type) {
      case "bar":      return <Bar      data={chart.data} options={opts} />;
      case "line":     return <Line     data={chart.data} options={opts} />;
      case "doughnut": return <Doughnut data={chart.data} options={opts} />;
      case "scatter":  return <Scatter  data={chart.data} options={opts} />;
      default:         return null;
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
      {charts.map((chart, i) => (
        <ChartCard key={chart.id} title={chart.title} delay={i * 0.15}>
          {renderChart(chart)}
        </ChartCard>
      ))}
    </div>
  );
}