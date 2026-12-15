import { api, escape, pnlClass, sign } from "../app.js";

export async function renderTrades(root) {
  const d = await api("/api/trades");
  const trades = d.trades || [];
  if (trades.length === 0) {
    root.innerHTML = `<div class="card"><h3>Trades</h3>
      <div class="empty">No closed trades yet.<br>Waiting for a setup (EMA + RSI + ATR + BTC-filter + F&G).</div>
    </div>`;
    return;
  }
  const totalPnl = trades.reduce((s, t) => s + Number(t.pnl_usdt), 0);
  const wins = trades.filter(t => Number(t.pnl_usdt) > 0).length;
  const winRate = (wins / trades.length * 100);

  root.innerHTML = `
    <div class="card">
      <h3>Total for ${trades.length} trades</h3>
      <div class="kpi-grid">
        <div class="kpi">
          <div class="kpi-label">P&L</div>
          <div class="kpi-value ${pnlClass(totalPnl)}">${sign(totalPnl)}${totalPnl.toFixed(2)}</div>
          <div class="kpi-sub">USDT</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Win-rate</div>
          <div class="kpi-value">${winRate.toFixed(1)}%</div>
          <div class="kpi-sub">${wins} of ${trades.length}</div>
        </div>
      </div>
    </div>

    <div class="card">
      <h3>Last ${trades.length} trades</h3>
      <table>
        <thead><tr><th>Pair</th><th>P&L</th><th>Reason</th><th>Closed</th></tr></thead>
        <tbody>
          ${trades.map(t => `
            <tr>
              <td><b>${escape(t.symbol)}</b><br><small>${Number(t.entry_price).toFixed(4)} → ${Number(t.exit_price).toFixed(4)}</small></td>
              <td class="${pnlClass(t.pnl_usdt)}">
                ${sign(t.pnl_usdt)}${Number(t.pnl_usdt).toFixed(2)}<br>
                <small>(${sign(t.pnl_pct)}${Number(t.pnl_pct).toFixed(2)}%)</small>
              </td>
              <td><span class="chip ${reasonChip(t.exit_reason)}">${escape(t.exit_reason)}</span></td>
              <td><small>${escape(t.closed_at).slice(0, 16).replace("T", " ")}</small></td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function reasonChip(r) {
  if (r === "tp") return "green";
  if (r === "sl") return "red";
  if (r === "trend_break") return "yellow";
  return "gray";
}
