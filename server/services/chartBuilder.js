// services/chartBuilder.js — auto-generate chart configs from CSV data
function buildChartConfigs(records, columnMeta) {
    const charts = [];
    const numericCols = columnMeta.filter(c => c.type === "numeric");
    const textCols    = columnMeta.filter(c => c.type === "text");
    const dateCols    = columnMeta.filter(c => c.type === "date");
  
    const COLORS = [
      "#6366F1", "#06B6D4", "#10B981",
      "#F59E0B", "#EF4444", "#8B5CF6",
      "#EC4899", "#14B8A6",
    ];
  
    // Bar chart — text column vs numeric column
    if (textCols.length > 0 && numericCols.length > 0) {
      const labelCol  = textCols[0].name;
      const valueCol  = numericCols[0].name;
  
      // Group by label column, sum value column
      const grouped = {};
      records.forEach(row => {
        const key = String(row[labelCol] || "Unknown").slice(0, 20);
        const val = parseFloat(row[valueCol]) || 0;
        grouped[key] = (grouped[key] || 0) + val;
      });
  
      const sorted = Object.entries(grouped)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);
  
      charts.push({
        id:    "bar-1",
        type:  "bar",
        title: `${valueCol} by ${labelCol}`,
        data: {
          labels:   sorted.map(([k]) => k),
          datasets: [{
            label:           valueCol,
            data:            sorted.map(([, v]) => parseFloat(v.toFixed(2))),
            backgroundColor: sorted.map((_, i) => COLORS[i % COLORS.length] + "CC"),
            borderColor:     sorted.map((_, i) => COLORS[i % COLORS.length]),
            borderWidth:     1,
            borderRadius:    6,
          }],
        },
      });
    }
  
    // Line chart — date/index vs numeric
    if (numericCols.length > 0) {
      const valueCol = numericCols[0].name;
      const hasDate  = dateCols.length > 0;
      const labelCol = hasDate ? dateCols[0].name : null;
  
      const dataPoints = records.slice(0, 50).map((row, i) => ({
        x: labelCol ? String(row[labelCol]) : `Row ${i + 1}`,
        y: parseFloat(row[valueCol]) || 0,
      }));
  
      charts.push({
        id:    "line-1",
        type:  "line",
        title: `${valueCol} over ${labelCol || "time"}`,
        data: {
          labels:   dataPoints.map(p => p.x),
          datasets: [{
            label:           valueCol,
            data:            dataPoints.map(p => p.y),
            borderColor:     "#06B6D4",
            backgroundColor: "#06B6D420",
            borderWidth:     2,
            pointRadius:     3,
            pointHoverRadius: 6,
            fill:            true,
            tension:         0.4,
          }],
        },
      });
    }
  
    // Pie/doughnut — distribution of text column
    if (textCols.length > 0) {
      const labelCol = textCols[0].name;
      const counts   = {};
      records.forEach(row => {
        const key = String(row[labelCol] || "Unknown").slice(0, 25);
        counts[key] = (counts[key] || 0) + 1;
      });
  
      const sorted = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8);
  
      charts.push({
        id:    "doughnut-1",
        type:  "doughnut",
        title: `Distribution of ${labelCol}`,
        data: {
          labels:   sorted.map(([k]) => k),
          datasets: [{
            data:            sorted.map(([, v]) => v),
            backgroundColor: sorted.map((_, i) => COLORS[i % COLORS.length] + "CC"),
            borderColor:     sorted.map((_, i) => COLORS[i % COLORS.length]),
            borderWidth:     2,
          }],
        },
      });
    }
  
    // Scatter — two numeric columns
    if (numericCols.length >= 2) {
      const xCol = numericCols[0].name;
      const yCol = numericCols[1].name;
  
      charts.push({
        id:    "scatter-1",
        type:  "scatter",
        title: `${xCol} vs ${yCol}`,
        data: {
          datasets: [{
            label:           `${xCol} vs ${yCol}`,
            data:            records.slice(0, 200).map(row => ({
              x: parseFloat(row[xCol]) || 0,
              y: parseFloat(row[yCol]) || 0,
            })),
            backgroundColor: "#6366F180",
            borderColor:     "#6366F1",
            pointRadius:     4,
            pointHoverRadius: 7,
          }],
        },
      });
    }
  
    return charts;
  }
  
  module.exports = { buildChartConfigs };