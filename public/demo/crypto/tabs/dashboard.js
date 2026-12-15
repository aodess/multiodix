// Dashboard tab: KPIs + equity-curve chart + open positions.

import { api, escape, pnlClass, sign, refreshTopbar } from "../app.js";

let chart = null;

export async function renderDashboard(root) {
  const d = await api("/api/dashboard");
  refreshTopbar(d);

  const modeChip = chipForMode(d);
  const engineChip = d.engine_enabled
    ? `<span class="chip green">engine on</span>`
    : `<span class="chip gray">engine off (no Binance key)</span>`;

  root.innerHTML = `
    <div class="card">
      <h3>Status</h3>
      <div class="row">${modeChip} ${engineChip}</div>
      ${d.emergency ? `<p class="empty"><span class="chip red">EMERGENCY: ${escape(d.emergency_reason || "—")}</span></p>` : ""}
    </div>

    <div class="card">
      <div class="kpi-grid">
        <div class="kpi">
          <div class="kpi-label">Equity</div>
          <div class="kpi-value">${d.equity_now.toFixed(2)}</div>
          <div class="kpi-sub">USDT</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Free</div>
          <div class="kpi-value">${d.balance_now.toFixed(2)}</div>
          <div class="kpi-sub">USDT</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">PnL today</div>
          <div class="kpi-value ${pnlClass(d.pnl_today_usdt)}">${sign(d.pnl_today_usdt)}${d.pnl_today_usdt.toFixed(2)}</div>
          <div class="kpi-sub ${pnlClass(d.pnl_today_pct)}">${sign(d.pnl_today_pct)}${d.pnl_today_pct.toFixed(2)}%</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">PnL total</div>
          <div class="kpi-value ${pnlClass(d.pnl_total_usdt)}">${sign(d.pnl_total_usdt)}${d.pnl_total_usdt.toFixed(2)}</div>
          <div class="kpi-sub ${pnlClass(d.pnl_total_pct)}">${sign(d.pnl_total_pct)}${d.pnl_total_pct.toFixed(2)}%</div>
        </div>
      </div>
    </div>

    <div class="card">
      <h3>Equity curve (last ${d.equity_curve.length} points)</h3>
      ${d.equity_curve.length === 0
        ? `<div class="empty">No data yet.</div>`
        : `<canvas id="equity-chart" height="160"></canvas>`}
    </div>

    <div class="card">
      <h3>Open positions (${d.open_positions.length} / ${d.max_open_trades})</h3>
      ${renderPositions(d.open_positions)}
    </div>

    <div class="card">
      <h3>Pairs in work</h3>
      <div class="row" style="flex-wrap: wrap; gap: 6px;">
        ${d.pairs.map(p => `<span class="chip gray">${escape(p)}</span>`).join(" ")}
      </div>
    </div>
  `;

  if (d.equity_curve.length > 0) {
    drawChart(d.equity_curve);
  }
}

function chipForMode(d) {
  if (d.emergency)        return `<span class="chip red">EMERGENCY STOP</span>`;
  if (d.paused)           return `<span class="chip yellow">PAUSED</span>`;
  if (d.mode === "live")  return `<span class="chip red">LIVE</span>`;
  return `<span class="chip green">DRY-RUN</span>`;
}

function renderPositions(positions) {
  if (positions.length === 0) {
    return `<div class="empty">No open positions.</div>`;
  }
  return `
    <table>
      <thead><tr><th>Pair</th><th>Size</th><th>Entry</th><th>SL / TP</th></tr></thead>
      <tbody>
        ${positions.map(p => `
          <tr>
            <td><b>${escape(p.symbol)}</b></td>
            <td>${Number(p.qty).toFixed(6)}</td>
            <td>${Number(p.entry_price).toFixed(4)}</td>
            <td>
              <span class="neg">${Number(p.stop_loss).toFixed(4)}</span> /
              <span class="pos">${Number(p.take_profit).toFixed(4)}</span>
            </td>
          </tr>`).join("")}
      </tbody>
    </table>
  `;
}

function drawChart(curve) {
  const canvas = document.getElementById("equity-chart");
  if (chart) { chart.destroy(); chart = null; }
  const labels = curve.map(p => p.ts.slice(5, 16));
  const data = curve.map(p => p.equity);
  chart = new Chart(canvas.getContext("2d"), {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: "Equity",
        data,
        borderColor: "#4aa3ff",
        backgroundColor: "rgba(74,163,255,0.15)",
        pointRadius: 0,
        borderWidth: 2,
        tension: 0.2,
        fill: true,
      }],
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: "#9aa4b2", maxRotation: 0, autoSkipPadding: 14 } },
        y: { ticks: { color: "#9aa4b2" }, grid: { color: "#2c3442" } },
      },
    },
  });
}
