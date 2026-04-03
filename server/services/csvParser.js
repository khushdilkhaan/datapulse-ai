// services/csvParser.js — parse CSV buffer into structured data
const { parse } = require("csv-parse/sync");

function parseCSV(buffer) {
  const text = buffer.toString("utf8");

  const records = parse(text, {
    columns:          true,
    skip_empty_lines: true,
    trim:             true,
    cast:             true,  // auto-convert numbers/booleans
  });

  if (!records || records.length === 0) {
    throw new Error("CSV file is empty or could not be parsed");
  }

  const columns    = Object.keys(records[0]);
  const colCount   = columns.length;
  const rowCount   = records.length;

  // Detect column types
  const columnMeta = columns.map(col => {
    const values  = records.map(r => r[col]).filter(v => v !== null && v !== "");
    const numeric = values.filter(v => typeof v === "number" || !isNaN(Number(v)));
    const isNum   = numeric.length / values.length > 0.8;

    // Detect date columns by name or value pattern
    const datePattern = /date|time|year|month|day/i;
    const isDate = datePattern.test(col) ||
      values.some(v => !isNaN(Date.parse(String(v))) && isNaN(Number(v)));

    return {
      name:    col,
      type:    isDate ? "date" : isNum ? "numeric" : "text",
      unique:  new Set(values.map(String)).size,
      sample:  values.slice(0, 3),
    };
  });

  // Build summary stats for numeric columns
  const numericCols = columnMeta.filter(c => c.type === "numeric");
  const stats = {};

  numericCols.forEach(col => {
    const vals = records
      .map(r => parseFloat(r[col.name]))
      .filter(v => !isNaN(v));

    const sum  = vals.reduce((a, b) => a + b, 0);
    const avg  = sum / vals.length;
    const min  = Math.min(...vals);
    const max  = Math.max(...vals);
    const sorted = [...vals].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];

    stats[col.name] = {
      sum:    parseFloat(sum.toFixed(2)),
      avg:    parseFloat(avg.toFixed(2)),
      min:    parseFloat(min.toFixed(2)),
      max:    parseFloat(max.toFixed(2)),
      median: parseFloat(median.toFixed(2)),
      count:  vals.length,
    };
  });

  return {
    records,
    columns,
    columnMeta,
    stats,
    rowCount,
    colCount,
    preview: records.slice(0, 10),  // first 10 rows for preview table
  };
}

module.exports = { parseCSV };