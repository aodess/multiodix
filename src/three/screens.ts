/**
 * Live phone screens drawn with the 2D canvas API. Each painter draws one frame for time `t`
 * (seconds) into a canvas whose size matches the phone's screen aspect.
 */

export type ScreenPainter = (ctx: CanvasRenderingContext2D, t: number) => void;

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      out.push(line);
      line = word;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}

function statusBar(ctx: CanvasRenderingContext2D, W: number, font: string, color: string) {
  ctx.fillStyle = "#000";
  roundRect(ctx, W / 2 - W * 0.16, W * 0.035, W * 0.32, W * 0.085, W * 0.045);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.font = `600 ${W * 0.042}px ${font}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("9:41", W * 0.09, W * 0.078);
  ctx.globalAlpha = 0.9;
  roundRect(ctx, W * 0.82, W * 0.062, W * 0.075, W * 0.034, W * 0.01);
  ctx.fill();
  ctx.globalAlpha = 1;
}

const smooth = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));

const CHUYOU_PHRASES: [string, string, string][] = [
  ["ES", "¿Dónde está la estación de tren?", "Where is the train station?"],
  ["DE", "Wie viel kostet das hier?", "How much is this one?"],
  ["FR", "Je voudrais un café, s'il vous plaît", "I'd like a coffee, please"],
  ["HE", "אפשר לקבל את החשבון?", "Can I have the bill?"],
  ["IT", "A che ora parte l'autobus?", "What time does the bus leave?"],
];

/** CHUYOU: the app listens around you and speaks the translation into your headphones. */
export function chuyouPainter(icon: HTMLImageElement, font: string): ScreenPainter {
  return (ctx, t) => {
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;
    const bg = ctx.createRadialGradient(W / 2, H * 0.3, 0, W / 2, H * 0.3, H * 0.85);
    bg.addColorStop(0, "#2a4bff");
    bg.addColorStop(0.42, "#1238ff");
    bg.addColorStop(1, "#060d40");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    statusBar(ctx, W, font, "#fff");

    // listening rings around the icon
    const cx = W / 2;
    const cy = H * 0.3;
    for (let i = 0; i < 4; i++) {
      const k = (t * 0.45 + i / 4) % 1;
      ctx.strokeStyle = `rgba(244,255,26,${(1 - k) * 0.7})`;
      ctx.lineWidth = W * 0.008 * (1 - k * 0.6);
      ctx.beginPath();
      ctx.arc(cx, cy, W * (0.17 + k * 0.33), 0, Math.PI * 2);
      ctx.stroke();
    }
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, W * 0.3);
    glow.addColorStop(0, "rgba(244,255,26,0.35)");
    glow.addColorStop(1, "rgba(244,255,26,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(cx - W * 0.3, cy - W * 0.3, W * 0.6, W * 0.6);
    const s = W * 0.3 * (1 + Math.sin(t * 3) * 0.02);
    ctx.save();
    roundRect(ctx, cx - s / 2, cy - s / 2, s, s, s * 0.23);
    ctx.clip();
    if (icon.complete && icon.naturalWidth) ctx.drawImage(icon, cx - s / 2, cy - s / 2, s, s);
    ctx.restore();

    // live sound bars
    const bars = 30;
    const bw = (W * 0.76) / bars;
    for (let i = 0; i < bars; i++) {
      const x = W * 0.12 + i * bw;
      const env = Math.sin((i / (bars - 1)) * Math.PI);
      const v = 0.15 + env * (0.5 + 0.5 * Math.sin(t * 7 + i * 0.7) * Math.sin(t * 2.3 + i * 0.31));
      const h = W * 0.16 * Math.abs(v);
      ctx.fillStyle = i % 2 ? "rgba(255,255,255,0.85)" : "rgba(244,255,26,0.9)";
      roundRect(ctx, x + bw * 0.2, H * 0.535 - h / 2, bw * 0.6, h, bw * 0.3);
      ctx.fill();
    }

    // captions: heard phrase, then the translation typed out
    const cycle = 4.2;
    const [lang, heard, said] = CHUYOU_PHRASES[Math.floor(t / cycle) % CHUYOU_PHRASES.length];
    const local = t % cycle;
    const appear = smooth(local / 0.35) * (1 - smooth((local - cycle + 0.35) / 0.35));
    const cardX = W * 0.07;
    const cardY = H * 0.63;
    const cardW = W * 0.86;
    const cardH = H * 0.28;
    ctx.globalAlpha = appear;
    ctx.fillStyle = "rgba(3,8,48,0.62)";
    roundRect(ctx, cardX, cardY + (1 - appear) * 20, cardW, cardH, W * 0.06);
    ctx.fill();
    ctx.strokeStyle = "rgba(244,255,26,0.25)";
    ctx.lineWidth = 2;
    ctx.stroke();

    const pad = W * 0.06;
    ctx.textBaseline = "top";
    const rtl = lang === "HE";
    ctx.font = `700 ${W * 0.036}px ${font}`;
    ctx.fillStyle = "#f4ff1a";
    ctx.textAlign = "left";
    ctx.fillText(`${lang} → EN`, cardX + pad, cardY + pad * 0.8);
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.textAlign = "right";
    ctx.fillText("LIVE", cardX + cardW - pad, cardY + pad * 0.8);
    ctx.beginPath();
    ctx.arc(cardX + cardW - pad - W * 0.12, cardY + pad * 0.8 + W * 0.018, W * 0.012, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,80,80,${0.5 + 0.5 * Math.sin(t * 6)})`;
    ctx.fill();

    ctx.font = `500 ${W * 0.045}px ${font}`;
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.textAlign = rtl ? "right" : "left";
    ctx.direction = rtl ? "rtl" : "ltr";
    let y = cardY + pad * 1.9;
    for (const l of wrap(ctx, heard, cardW - pad * 2)) {
      ctx.fillText(l, rtl ? cardX + cardW - pad : cardX + pad, y);
      y += W * 0.058;
    }
    ctx.direction = "ltr";
    y += W * 0.02;
    const typed = Math.floor(said.length * smooth((local - 0.6) / 1.4));
    ctx.font = `800 ${W * 0.058}px ${font}`;
    ctx.fillStyle = "#f4ff1a";
    ctx.textAlign = "left";
    const lines = wrap(ctx, said.slice(0, typed), cardW - pad * 2);
    lines.forEach((l, i) => ctx.fillText(l, cardX + pad, y + i * W * 0.072));
    if (typed < said.length && Math.sin(t * 12) > 0) {
      const last = lines[lines.length - 1] ?? "";
      const cx2 = cardX + pad + ctx.measureText(last).width + 4;
      ctx.fillRect(cx2, y + Math.max(0, lines.length - 1) * W * 0.072, W * 0.008, W * 0.06);
    }
    ctx.globalAlpha = 1;
  };
}

interface Msg { right: boolean; text: string; tr: string }
const WT_MESSAGES: Msg[] = [
  { right: false, text: "Hola, ¿cómo estás?", tr: "Hi, how are you?" },
  { right: true, text: "Great, thanks! And you?", tr: "¡Genial, gracias! ¿Y tú?" },
  { right: false, text: "¿Vamos al mar mañana?", tr: "Shall we go to the sea tomorrow?" },
  { right: true, text: "Sure! At ten?", tr: "¡Claro! ¿A las diez?" },
];

/** WorldTalk: a two-person voice chat where each line arrives with its translation. */
export function worldtalkPainter(icon: HTMLImageElement, font: string): ScreenPainter {
  return (ctx, t) => {
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;
    const bg = ctx.createRadialGradient(W / 2, H * 0.25, 0, W / 2, H * 0.25, H * 0.9);
    bg.addColorStop(0, "#26343e");
    bg.addColorStop(0.5, "#141a22");
    bg.addColorStop(1, "#0a0e13");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    statusBar(ctx, W, font, "#e9f2ee");

    // header with both speakers
    const hy = W * 0.24;
    const avatar = (x: number, code: string, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, hy, W * 0.055, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#141a22";
      ctx.font = `800 ${W * 0.04}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(code, x, hy + 1);
    };
    avatar(W * 0.14, "ES", "#c6f2dc");
    avatar(W * 0.86, "EN", "#f5c4a8");
    ctx.fillStyle = "rgba(233,242,238,0.9)";
    ctx.font = `700 ${W * 0.048}px ${font}`;
    ctx.fillText("WorldTalk", W / 2, hy);
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.beginPath();
    ctx.moveTo(W * 0.06, hy + W * 0.1);
    ctx.lineTo(W * 0.94, hy + W * 0.1);
    ctx.stroke();

    // conversation
    const step = 2.6;
    const cycle = WT_MESSAGES.length * step + 2.2;
    const local = t % cycle;
    const fadeAll = 1 - smooth((local - cycle + 0.6) / 0.6);
    let y = hy + W * 0.16;
    const maxW = W * 0.68;
    WT_MESSAGES.forEach((m, i) => {
      const k = smooth((local - i * step) / 0.45);
      if (k <= 0) return;
      const kt = smooth((local - i * step - 0.8) / 0.45);
      ctx.font = `600 ${W * 0.046}px ${font}`;
      const main = wrap(ctx, m.text, maxW - W * 0.08);
      ctx.font = `italic 500 ${W * 0.04}px ${font}`;
      const tr = wrap(ctx, m.tr, maxW - W * 0.08);
      const lineMain = W * 0.058;
      const lineTr = W * 0.052;
      ctx.font = `600 ${W * 0.046}px ${font}`;
      const widest = Math.max(
        ...main.map((l) => ctx.measureText(l).width),
        ...tr.map((l) => ctx.measureText(l).width * 0.9),
      );
      const bw = Math.min(maxW, widest + W * 0.09);
      const bh = W * 0.05 + main.length * lineMain + (kt > 0 ? W * 0.03 + tr.length * lineTr * kt : 0);
      const x = m.right ? W * 0.94 - bw : W * 0.06;
      ctx.globalAlpha = k * fadeAll;
      ctx.fillStyle = m.right ? "#f5c4a8" : "#c6f2dc";
      roundRect(ctx, x, y + (1 - k) * 24, bw, bh, W * 0.05);
      ctx.fill();
      ctx.fillStyle = "#141a22";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.font = `600 ${W * 0.046}px ${font}`;
      main.forEach((l, j) => ctx.fillText(l, x + W * 0.045, y + (1 - k) * 24 + W * 0.028 + j * lineMain));
      if (kt > 0) {
        const ty = y + (1 - k) * 24 + W * 0.028 + main.length * lineMain + W * 0.012;
        ctx.globalAlpha = k * kt * fadeAll;
        ctx.strokeStyle = "rgba(20,26,34,0.25)";
        ctx.beginPath();
        ctx.moveTo(x + W * 0.045, ty);
        ctx.lineTo(x + bw - W * 0.045, ty);
        ctx.stroke();
        ctx.fillStyle = "rgba(20,26,34,0.72)";
        ctx.font = `italic 500 ${W * 0.04}px ${font}`;
        tr.forEach((l, j) => ctx.fillText(l, x + W * 0.045, ty + W * 0.014 + j * lineTr));
      }
      y += bh + W * 0.04;
    });
    ctx.globalAlpha = 1;

    // microphone with voice rings and side waveform
    const my = H * 0.875;
    const mr = W * 0.1;
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.7 + i / 3) % 1;
      ctx.strokeStyle = `rgba(198,242,220,${(1 - k) * 0.55})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(W / 2, my, mr * (1.05 + k * 0.9), 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const v = 0.3 + 0.7 * Math.abs(Math.sin(t * 6 + i * 0.9) * Math.sin(t * 1.7 + i));
      const h = W * 0.09 * v;
      const off = W * 0.2 + i * W * 0.028;
      ctx.fillStyle = "rgba(198,242,220,0.75)";
      roundRect(ctx, W / 2 - off - W * 0.008, my - h / 2, W * 0.016, h, W * 0.008);
      ctx.fill();
      ctx.fillStyle = "rgba(245,196,168,0.75)";
      roundRect(ctx, W / 2 + off - W * 0.008, my - h / 2, W * 0.016, h, W * 0.008);
      ctx.fill();
    }
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, my, mr, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "#141a22";
    ctx.fillRect(W / 2 - mr, my - mr, mr * 2, mr * 2);
    if (icon.complete && icon.naturalWidth) ctx.drawImage(icon, W / 2 - mr, my - mr, mr * 2, mr * 2);
    ctx.restore();
  };
}
