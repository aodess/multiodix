// Demo of the Crypto Bot Mini App with sample data, for the Multiodix website.
// No requests leave the page: api() returns the sample data below.
import { renderDashboard } from "./tabs/dashboard.js";
import { renderTrades } from "./tabs/trades.js";

function curve() {
  const out = [];
  let eq = 1000;
  const start = Date.UTC(2026, 11, 1);
  for (let i = 0; i < 60; i++) {
    eq += Math.sin(i / 4) * 3.2 + 1.1;
    const ts = new Date(start + i * 6 * 3600e3).toISOString();
    out.push({ ts, equity: Math.round(eq * 100) / 100 });
  }
  return out;
}
const EQ = curve();
const SAMPLE = {
  "/api/dashboard": {
    mode: "dry-run", emergency: false, paused: false, engine_enabled: true,
    equity_now: EQ[EQ.length - 1].equity, balance_now: 812.4,
    pnl_today_usdt: 4.18, pnl_today_pct: 0.39,
    pnl_total_usdt: EQ[EQ.length - 1].equity - 1000, pnl_total_pct: (EQ[EQ.length - 1].equity - 1000) / 10,
    equity_curve: EQ, max_open_trades: 3,
    open_positions: [
      { symbol: "BTCUSDT", qty: 0.0021, entry_price: 87412.5, stop_loss: 85660, take_profit: 91780 },
      { symbol: "SOLUSDT", qty: 0.62, entry_price: 128.44, stop_loss: 124.6, take_profit: 136.2 },
    ],
    pairs: ["BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT", "XRPUSDT"],
  },
  "/api/trades": {
    trades: [
      { symbol: "ETHUSDT", entry_price: 2931.2, exit_price: 3047.6, pnl_usdt: 11.62, pnl_pct: 3.97, exit_reason: "tp", closed_at: "2026-12-14T18:05:00" },
      { symbol: "BNBUSDT", entry_price: 612.3, exit_price: 601.1, pnl_usdt: -5.48, pnl_pct: -1.83, exit_reason: "sl", closed_at: "2026-12-13T09:40:00" },
      { symbol: "XRPUSDT", entry_price: 2.041, exit_price: 2.118, pnl_usdt: 7.21, pnl_pct: 3.77, exit_reason: "tp", closed_at: "2026-12-11T21:15:00" },
      { symbol: "SOLUSDT", entry_price: 131.9, exit_price: 133.2, pnl_usdt: 1.97, pnl_pct: 0.99, exit_reason: "trend_break", closed_at: "2026-12-10T14:30:00" },
      { symbol: "BTCUSDT", entry_price: 89120, exit_price: 92310, pnl_usdt: 9.84, pnl_pct: 3.58, exit_reason: "tp", closed_at: "2026-12-08T07:55:00" },
    ],
  },
};

export async function api(path) {
  return structuredClone(SAMPLE[path] || {});
}
export function escape(s) {
  return String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
export function pnlClass(v) { return Number(v) >= 0 ? "pos" : "neg"; }
export function sign(v) { return Number(v) >= 0 ? "+" : ""; }

export async function refreshTopbar(data) {
  document.getElementById("mode-badge").textContent = `${data.mode} ▶️`;
  document.getElementById("topbar-meta").innerHTML = `eq <b>${data.equity_now.toFixed(2)}</b> · pnl ` +
    `<span class="${pnlClass(data.pnl_today_usdt)}">${sign(data.pnl_today_usdt)}${data.pnl_today_usdt.toFixed(2)}</span> today`;
}

function renderChat(root) {
  root.innerHTML = `
    <div class="card">
      <h3>AI chat</h3>
      <p class="empty" style="text-align:left"><b>You:</b> Why did the bot close SOL early?</p>
      <p style="text-align:left"><b>Bot:</b> The price fell below the trend line, so the bot locked in +0.99% instead of waiting for the stop. The protective stop order on the exchange stays in place for every open position.</p>
      <p class="empty" style="text-align:left"><b>You:</b> What is it waiting for now?</p>
      <p style="text-align:left"><b>Bot:</b> A pullback on ETH while BTC holds its trend and the market mood stays neutral.</p>
    </div>`;
}

const TABS = { dashboard: ["Dashboard", renderDashboard], trades: ["Trades", renderTrades], chat: ["AI chat", renderChat] };
const tabsEl = document.getElementById("tabs");
const contentEl = document.getElementById("content");
tabsEl.innerHTML = Object.entries(TABS)
  .map(([k, [label]], i) => `<button data-tab="${k}" class="tab${i === 0 ? " active" : ""}">${label}</button>`).join("");
async function activate(name) {
  for (const b of tabsEl.querySelectorAll(".tab")) b.classList.toggle("active", b.dataset.tab === name);
  await TABS[name][1](contentEl);
}
tabsEl.addEventListener("click", (e) => { const b = e.target.closest(".tab"); if (b) activate(b.dataset.tab); });
const first = new URLSearchParams(location.search).get("tab");
activate(TABS[first] ? first : "dashboard");
