export const fmtNum = (n, digits = 0) => {
  if (n === null || n === undefined || isNaN(n)) return "—";
  return Number(n).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
};

export const fmtMoney = (n) => {
  if (n === null || n === undefined || isNaN(n)) return "—";
  if (Math.abs(n) >= 1_000_000) return "$" + (n / 1_000_000).toFixed(2) + "M";
  if (Math.abs(n) >= 1_000) return "$" + (n / 1_000).toFixed(1) + "K";
  return "$" + Number(n).toFixed(0);
};

export const fmtPct = (n, digits = 1) => {
  if (n === null || n === undefined || isNaN(n)) return "—";
  return Number(n).toFixed(digits) + "%";
};

export const STATUS_COLORS = {
  Done: "#16A34A",
  "In Progress": "#002FA7",
  Todo: "#6B7280",
  Blocked: "#DC2626",
};

export const PRIORITY_COLORS = {
  Critical: "#DC2626",
  High: "#F59E0B",
  Medium: "#002FA7",
  Low: "#6B7280",
};

export const CHART_COLORS = ["#002FA7", "#0A0A0A", "#16A34A", "#F59E0B", "#DC2626", "#6B7280", "#9CA3AF"];
