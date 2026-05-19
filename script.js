const TAU = Math.PI * 2;
const BASE = {
  rms: 220,
  vm: 311,
  freq: 50,
  r: 10,
  l: 0.1,
  e: 200,
};
BASE.omega = TAU * BASE.freq;

const CASES = [
  {
    id: "half-r",
    title: "Rectificador de media onda carga R",
    short: "Media onda R",
    meta: "D1 conduce en el semiciclo positivo",
    kicker: "Caso 1",
    formulaTitle: "Media onda con carga R",
    formula:
      "vout = vin cuando vin > 0. En el semiciclo negativo el diodo queda en corte: vout = 0 e iR = vout / R.",
    topology: "half",
    load: "R",
    window: 0.04,
  },
  {
    id: "half-rl",
    title: "Rectificador de media onda carga RL",
    short: "Media onda RL",
    meta: "Extinción β por energía en L",
    kicker: "Caso 2",
    formulaTitle: "Media onda con carga RL",
    formula:
      "i(t) = (Vm / Z) sen(wt - phi) + (Vm / Z) sen(phi) e^(-Rt/L). La bobina mantiene conducción más allá de 180 grados hasta β.",
    topology: "half",
    load: "RL",
    window: 0.04,
  },
  {
    id: "half-rle",
    title: "Rectificador de media onda carga RLE",
    short: "Media onda RLE",
    meta: "R + L + fuente E = 200 V",
    kicker: "Caso 3",
    formulaTitle: "Media onda con carga RLE",
    formula:
      "El diodo arranca cuando vin supera E. Durante conducción: L di/dt = vin - E - Ri; fuera de conducción la carga queda en E.",
    topology: "half",
    load: "RLE",
    window: 0.04,
  },
  {
    id: "full-r",
    title: "Rectificador de onda completa con carga R",
    short: "Onda completa R",
    meta: "Puente de 4 diodos",
    kicker: "Caso 4",
    formulaTitle: "Onda completa con carga R",
    formula:
      "vout = |vin|. Dos diodos conducen por semiciclo y la corriente de línea cambia de signo con la fuente.",
    topology: "bridge",
    load: "R",
    window: 0.04,
  },
  {
    id: "full-rl",
    title: "Rectificador onda completa carga RL (100 mH)",
    short: "Onda completa RL",
    meta: "Corriente casi continua en L = 100 mH",
    kicker: "Caso 5",
    formulaTitle: "Onda completa con carga RL",
    formula:
      "vout = |vin| y L di/dt = vout - Ri. La inductancia suaviza la corriente de salida; la corriente de línea alterna de polaridad.",
    topology: "bridge",
    load: "RL",
    window: 0.04,
    settle: 0.42,
  },
];

const CHANNELS = {
  "half-r": [
    { key: "vin", label: "Tensión en la fuente V1", unit: "V", color: "#ff4d3d", min: -340, max: 340 },
    { key: "vout", label: "Tensión en la carga R", unit: "V", color: "#31d0aa", min: -60, max: 340 },
    { key: "iLoad", label: "Corriente por la carga R", unit: "A", color: "#1aa7ec", min: -5, max: 35 },
    { key: "vak", label: "Tensión ánodo-cátodo en D1", unit: "V", color: "#f5b84b", min: -340, max: 120 },
  ],
  "half-rl": [
    { key: "vin", label: "Tensión en la fuente V1", unit: "V", color: "#ff4d3d", min: -340, max: 340 },
    { key: "vout", label: "Tensión en la carga R-L", unit: "V", color: "#31d0aa", min: -340, max: 340 },
    { key: "iLoad", label: "Corriente por la carga R-L", unit: "A", color: "#1aa7ec", min: -3, max: 16 },
    { key: "vak", label: "Tensión ánodo-cátodo en D1", unit: "V", color: "#f5b84b", min: -340, max: 120 },
  ],
  "half-rle": [
    { key: "vin", label: "Tensión en la fuente V1", unit: "V", color: "#ff4d3d", min: -340, max: 340 },
    { key: "vout", label: "Tensión en la carga R-L-E", unit: "V", color: "#31d0aa", min: -60, max: 340 },
    { key: "iLoad", label: "Corriente por la carga R-L-E", unit: "A", color: "#1aa7ec", min: -1, max: 4.5 },
    { key: "vak", label: "Tensión ánodo-cátodo en D1", unit: "V", color: "#f5b84b", min: -540, max: 140 },
  ],
  "full-r": [
    { key: "vin", label: "Tensión en la fuente V1", unit: "V", color: "#ff4d3d", min: -340, max: 340 },
    { key: "vout", label: "Tensión salida rectificador", unit: "V", color: "#31d0aa", min: -40, max: 340 },
    { key: "iLoad", label: "Corriente salida rectificador", unit: "A", color: "#1aa7ec", min: -4, max: 35 },
    { key: "iLine", label: "Corriente por la línea", unit: "A", color: "#d9a441", min: -35, max: 35 },
    { key: "vak", label: "Tensión ánodo-cátodo en D3", unit: "V", color: "#9c7cff", min: -340, max: 120 },
  ],
  "full-rl": [
    { key: "vin", label: "Tensión en la fuente V1", unit: "V", color: "#ff4d3d", min: -340, max: 340 },
    { key: "vout", label: "Tensión salida rectificador", unit: "V", color: "#31d0aa", min: -40, max: 340 },
    { key: "iLoad", label: "Corriente salida rectificador", unit: "A", color: "#1aa7ec", min: 0, max: 30 },
    { key: "iLine", label: "Corriente por la línea", unit: "A", color: "#d9a441", min: -30, max: 30 },
    { key: "vak", label: "Tensión ánodo-cátodo en D3", unit: "V", color: "#9c7cff", min: -340, max: 120 },
  ],
};

const state = {
  caseIndex: 0,
  running: true,
  speed: 0.55,
  start: performance.now(),
  pausedAt: 0,
  data: new Map(),
  lastFrame: 0,
};

const els = {
  caseList: document.getElementById("caseList"),
  caseKicker: document.getElementById("caseKicker"),
  caseTitle: document.getElementById("caseTitle"),
  formulaTitle: document.getElementById("formulaTitle"),
  formulaText: document.getElementById("formulaText"),
  playButton: document.getElementById("playButton"),
  playIcon: document.getElementById("playIcon"),
  speedRange: document.getElementById("speedRange"),
  circuitCanvas: document.getElementById("circuitCanvas"),
  scopeCanvas: document.getElementById("scopeCanvas"),
  conductBadge: document.getElementById("conductBadge"),
  scopeTime: document.getElementById("scopeTime"),
  vinRead: document.getElementById("vinRead"),
  voutRead: document.getElementById("voutRead"),
  loadRead: document.getElementById("loadRead"),
  lineRead: document.getElementById("lineRead"),
  diodeRead: document.getElementById("diodeRead"),
};

function generateWaveform(mode) {
  const dt = 0.00004;
  const settle = mode.settle || 0;
  const total = settle + mode.window;
  const count = Math.ceil(total / dt) + 1;
  let conducting = false;
  let i = mode.id === "full-rl" ? 18 : 0;
  const points = [];

  for (let n = 0; n < count; n += 1) {
    const t = n * dt;
    const vin = BASE.vm * Math.sin(BASE.omega * t);
    const sign = vin >= 0 ? 1 : -1;
    let vout = 0;
    let iLoad = 0;
    let iLine = 0;
    let vak = 0;
    let active = false;
    let bridgePair = sign >= 0 ? "D1-D4" : "D2-D3";

    if (mode.id === "half-r") {
      active = vin > 0;
      vout = active ? vin : 0;
      iLoad = active ? vout / BASE.r : 0;
      iLine = iLoad;
      vak = active ? 0 : vin;
    }

    if (mode.id === "half-rl") {
      if (!conducting && vin > 0) conducting = true;
      if (conducting) {
        i += ((vin - BASE.r * i) / BASE.l) * dt;
        if (i <= 0 && vin < 0) {
          i = 0;
          conducting = false;
        }
      }
      active = conducting && i > 0.0001;
      vout = active ? vin : 0;
      iLoad = active ? i : 0;
      iLine = iLoad;
      vak = active ? 0 : vin;
    }

    if (mode.id === "half-rle") {
      if (!conducting && vin > BASE.e) conducting = true;
      if (conducting) {
        i += ((vin - BASE.e - BASE.r * i) / BASE.l) * dt;
        if (i <= 0 && vin < BASE.e) {
          i = 0;
          conducting = false;
        }
      }
      active = conducting && i > 0.0001;
      vout = active ? vin : BASE.e;
      iLoad = active ? i : 0;
      iLine = iLoad;
      vak = active ? 0 : vin - BASE.e;
    }

    if (mode.id === "full-r") {
      vout = Math.abs(vin);
      iLoad = vout / BASE.r;
      iLine = sign * iLoad;
      active = iLoad > 0.0001;
      vak = vin > 0 ? -vin : 0;
    }

    if (mode.id === "full-rl") {
      vout = Math.abs(vin);
      i += ((vout - BASE.r * i) / BASE.l) * dt;
      if (i < 0) i = 0;
      iLoad = i;
      iLine = sign * iLoad;
      active = iLoad > 0.0001;
      vak = vin > 0 ? -vin : 0;
    }

    if (t >= settle) {
      points.push({
        t: t - settle,
        vin,
        vout,
        iLoad,
        iLine,
        vak,
        active,
        bridgePair,
      });
    }
  }

  return points;
}

function buildCaseList() {
  els.caseList.innerHTML = "";
  CASES.forEach((item, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "case-button";
    button.dataset.index = String(index);
    button.innerHTML = `
      <span class="case-index">${index + 1}</span>
      <span>
        <span class="case-name">${item.short}</span>
        <span class="case-meta">${item.meta}</span>
      </span>
    `;
    button.addEventListener("click", () => selectCase(index, true));
    els.caseList.appendChild(button);
  });
}

function selectCase(index, updateUrl = false) {
  state.caseIndex = index;
  const mode = CASES[index];
  els.caseKicker.textContent = mode.kicker;
  els.caseTitle.textContent = mode.title;
  els.formulaTitle.textContent = mode.formulaTitle;
  els.formulaText.textContent = mode.formula;
  document.querySelectorAll(".case-button").forEach((button, n) => {
    button.classList.toggle("is-active", n === index);
  });
  if (updateUrl) {
    const url = new URL(window.location.href);
    url.searchParams.set("case", mode.id);
    window.history.replaceState({}, "", url);
  }
}

function initialCaseIndex() {
  const raw = new URLSearchParams(window.location.search).get("case");
  if (!raw) return 0;
  const byId = CASES.findIndex((item) => item.id === raw);
  if (byId >= 0) return byId;
  const byNumber = Number(raw);
  if (Number.isInteger(byNumber) && byNumber >= 1 && byNumber <= CASES.length) {
    return byNumber - 1;
  }
  return 0;
}

function resizeCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const ratio = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
  const w = Math.max(1, Math.round(rect.width * ratio));
  const h = Math.max(1, Math.round(rect.height * ratio));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width: rect.width, height: rect.height };
}

function dataFor(mode) {
  if (!state.data.has(mode.id)) {
    state.data.set(mode.id, generateWaveform(mode));
  }
  return state.data.get(mode.id);
}

function sampleAt(points, t) {
  if (!points.length) return null;
  const windowLength = points[points.length - 1].t || 0.04;
  const wrapped = ((t % windowLength) + windowLength) % windowLength;
  let lo = 0;
  let hi = points.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (points[mid].t < wrapped) lo = mid + 1;
    else hi = mid;
  }
  return points[Math.min(points.length - 1, lo)];
}

function roundValue(value, digits = 1) {
  if (Math.abs(value) < 0.005) return (0).toFixed(digits);
  return value.toFixed(digits);
}

function updateReadouts(point, mode, cursorTime) {
  els.vinRead.textContent = `${roundValue(point.vin, 1)} V`;
  els.voutRead.textContent = `${roundValue(point.vout, 1)} V`;
  els.loadRead.textContent = `${roundValue(point.iLoad, 2)} A`;
  els.lineRead.textContent = `${roundValue(point.iLine, 2)} A`;
  els.diodeRead.textContent = `${roundValue(point.vak, 1)} V`;
  els.scopeTime.textContent = `t = ${(cursorTime * 1000).toFixed(2)} ms`;

  const diodeText =
    mode.topology === "bridge"
      ? point.active
        ? `${point.bridgePair} conduciendo`
        : "Puente en cruce"
      : point.active
        ? "D1 conduciendo"
        : "D1 en corte";
  els.conductBadge.textContent = diodeText;
  els.conductBadge.classList.toggle("is-on", point.active);
}

function withShadow(ctx, color, blur, draw) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  draw();
  ctx.restore();
}

function line(ctx, a, b, options = {}) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = options.color || "#2d3340";
  ctx.lineWidth = options.width || 4;
  if (options.dash) ctx.setLineDash(options.dash);
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  ctx.restore();
}

function polyline(ctx, pts, options = {}) {
  if (pts.length < 2) return;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = options.color || "#2d3340";
  ctx.lineWidth = options.width || 4;
  if (options.dash) ctx.setLineDash(options.dash);
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();
  ctx.restore();
}

function drawNode(ctx, x, y, active = false) {
  ctx.save();
  ctx.fillStyle = active ? "#12b76a" : "#14161d";
  ctx.strokeStyle = active ? "rgba(18,183,106,0.25)" : "rgba(20,22,29,0.12)";
  ctx.lineWidth = active ? 10 : 6;
  ctx.beginPath();
  ctx.arc(x, y, 4.5, 0, TAU);
  ctx.stroke();
  ctx.fill();
  ctx.restore();
}

function drawSource(ctx, x, y, active) {
  ctx.save();
  ctx.strokeStyle = active ? "#12b76a" : "#2d3340";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, 34, 0, TAU);
  ctx.stroke();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = "#f04438";
  ctx.beginPath();
  for (let i = 0; i <= 56; i += 1) {
    const px = x - 22 + (44 * i) / 56;
    const py = y + Math.sin((i / 56) * TAU * 1.5) * 9;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

function drawResistor(ctx, x, y1, y2, label) {
  const height = y2 - y1;
  const steps = 7;
  const step = height / steps;
  ctx.save();
  ctx.strokeStyle = "#435060";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y1);
  for (let i = 1; i < steps; i += 1) {
    const offset = i % 2 === 0 ? -13 : 13;
    ctx.lineTo(x + offset, y1 + i * step);
  }
  ctx.lineTo(x, y2);
  ctx.stroke();
  drawLabel(ctx, label, x + 34, (y1 + y2) / 2 + 5, "#313744");
  ctx.restore();
}

function drawInductor(ctx, x, y1, y2, label) {
  const coils = 5;
  const pitch = (y2 - y1) / coils;
  ctx.save();
  ctx.strokeStyle = "#435060";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y1);
  for (let i = 0; i < coils; i += 1) {
    const cy = y1 + pitch * i + pitch / 2;
    ctx.arc(x, cy, pitch / 2, -Math.PI / 2, Math.PI / 2, false);
  }
  ctx.lineTo(x, y2);
  ctx.stroke();
  if (label) drawLabel(ctx, label, x + 36, (y1 + y2) / 2 + 5, "#313744");
  ctx.restore();
}

function drawBattery(ctx, x, y, label) {
  ctx.save();
  ctx.strokeStyle = "#435060";
  ctx.lineWidth = 3;
  line(ctx, { x, y: y - 28 }, { x, y: y - 10 }, { width: 3, color: "#435060" });
  line(ctx, { x, y: y + 10 }, { x, y: y + 28 }, { width: 3, color: "#435060" });
  line(ctx, { x: x - 16, y: y - 10 }, { x: x + 16, y: y - 10 }, { width: 3, color: "#435060" });
  line(ctx, { x: x - 9, y: y + 10 }, { x: x + 9, y: y + 10 }, { width: 3, color: "#435060" });
  drawLabel(ctx, label, x + 40, y + 5, "#313744");
  ctx.restore();
}

function drawDiode(ctx, x1, y1, x2, y2, label, active = false) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  ctx.save();
  ctx.translate(midX, midY);
  ctx.rotate(angle);
  ctx.strokeStyle = active ? "#12b76a" : "#2446ff";
  ctx.fillStyle = active ? "rgba(18,183,106,0.16)" : "rgba(36,70,255,0.08)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, -15);
  ctx.lineTo(-14, 15);
  ctx.lineTo(13, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(16, -17);
  ctx.lineTo(16, 17);
  ctx.stroke();
  ctx.restore();
  drawLabel(ctx, label, midX, midY - 30, active ? "#087443" : "#2446ff", "center");
}

function drawMeter(ctx, x, y, label, active = false) {
  ctx.save();
  ctx.fillStyle = "#fff";
  ctx.strokeStyle = active ? "#12b76a" : "#596579";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 22, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = active ? "#087443" : "#475467";
  ctx.font = "900 16px ui-sans-serif, system-ui";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x, y + 1);
  ctx.restore();
}

function drawGround(ctx, x, y) {
  ctx.save();
  ctx.strokeStyle = "#2446ff";
  ctx.lineWidth = 2.4;
  line(ctx, { x, y }, { x, y: y + 10 }, { width: 2.4, color: "#2446ff" });
  line(ctx, { x: x - 15, y: y + 10 }, { x: x + 15, y: y + 10 }, { width: 2.4, color: "#2446ff" });
  line(ctx, { x: x - 10, y: y + 16 }, { x: x + 10, y: y + 16 }, { width: 2.4, color: "#2446ff" });
  line(ctx, { x: x - 5, y: y + 22 }, { x: x + 5, y: y + 22 }, { width: 2.4, color: "#2446ff" });
  ctx.restore();
}

function drawLabel(ctx, text, x, y, color = "#14161d", align = "left") {
  ctx.save();
  ctx.font = "800 18px ui-sans-serif, system-ui";
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  const metrics = ctx.measureText(text);
  const padX = 7;
  const padY = 4;
  const left =
    align === "center" ? x - metrics.width / 2 - padX : align === "right" ? x - metrics.width - padX : x - padX;
  const top = y - 9 - padY;
  ctx.fillStyle = "rgba(251, 252, 255, 0.88)";
  ctx.beginPath();
  ctx.roundRect(left, top, metrics.width + padX * 2, 18 + padY * 2, 6);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function pathLength(path) {
  let length = 0;
  for (let i = 1; i < path.length; i += 1) {
    length += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
  }
  return length;
}

function pointAlong(path, distance) {
  let remaining = distance;
  for (let i = 1; i < path.length; i += 1) {
    const a = path[i - 1];
    const b = path[i];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (remaining <= len) {
      const p = len === 0 ? 0 : remaining / len;
      return { x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p };
    }
    remaining -= len;
  }
  return path[path.length - 1];
}

function pointAndAngleAlong(path, distance) {
  let remaining = distance;
  for (let i = 1; i < path.length; i += 1) {
    const a = path[i - 1];
    const b = path[i];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (remaining <= len) {
      const p = len === 0 ? 0 : remaining / len;
      return {
        x: a.x + (b.x - a.x) * p,
        y: a.y + (b.y - a.y) * p,
        angle: Math.atan2(b.y - a.y, b.x - a.x),
      };
    }
    remaining -= len;
  }
  const a = path[Math.max(0, path.length - 2)];
  const b = path[path.length - 1];
  return { x: b.x, y: b.y, angle: Math.atan2(b.y - a.y, b.x - a.x) };
}

function drawParticles(ctx, path, t, intensity, color = "#12b76a") {
  const len = pathLength(path);
  if (len <= 0 || intensity <= 0) return;
  const count = Math.max(8, Math.min(28, Math.round(9 + intensity * 22)));
  const speed = 150 + intensity * 230;
  withShadow(ctx, color, 18, () => {
    ctx.fillStyle = color;
    for (let i = 0; i < count; i += 1) {
      const offset = (i / count) * len;
      const d = (offset + t * speed) % len;
      const p = pointAlong(path, d);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4.5, 0, TAU);
      ctx.fill();
    }
  });
}

function drawFlowArrows(ctx, path, t, intensity, color = "#087443") {
  const len = pathLength(path);
  if (len <= 0 || intensity <= 0) return;
  const count = 7;
  const speed = 105 + intensity * 165;
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = "rgba(255,255,255,0.84)";
  ctx.lineWidth = 1.2;
  ctx.shadowColor = "rgba(18,183,106,0.7)";
  ctx.shadowBlur = 10;
  for (let i = 0; i < count; i += 1) {
    const d = ((i + 0.25) / count) * len + t * speed;
    const p = pointAndAngleAlong(path, d % len);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-7, -6);
    ctx.lineTo(-5, 0);
    ctx.lineTo(-7, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawActivePath(ctx, path, active) {
  if (!active) return;
  withShadow(ctx, "#12b76a", 16, () => {
    polyline(ctx, path, { color: "rgba(18, 183, 106, 0.72)", width: 9 });
  });
}

function circuitFrame(ctx, width, height, draw) {
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  const baseW = 780;
  const baseH = 520;
  const scale = Math.min(width / baseW, height / baseH);
  const ox = (width - baseW * scale) / 2;
  const oy = (height - baseH * scale) / 2;
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);
  draw();
  ctx.restore();
}

function drawHalfCircuit(ctx, mode, point, time) {
  const active = point.active;
  const intensity = Math.min(1, Math.max(0.08, Math.abs(point.iLoad) / 31));
  const top = 170;
  const bottom = 430;
  const xSource = 124;
  const xD1a = 284;
  const xD1b = 376;
  const xMeter = 444;
  const xLoad = 665;
  const rTop = mode.load === "R" ? 244 : 220;
  const rBottom = mode.load === "R" ? 368 : 315;
  const loadTop = { x: xLoad, y: top };
  const loadBottom = { x: xLoad, y: bottom };
  const sourceTop = { x: xSource, y: top };
  const sourceBottom = { x: xSource, y: bottom };
  const currentPath = [
    { x: xSource, y: top },
    { x: xD1a, y: top },
    { x: xD1b, y: top },
    { x: xMeter, y: top },
    { x: xLoad, y: top },
    { x: xLoad, y: bottom },
    { x: xSource, y: bottom },
    { x: xSource, y: top },
  ];

  line(ctx, sourceTop, { x: xD1a, y: top });
  line(ctx, { x: xD1b, y: top }, { x: xMeter - 22, y: top });
  line(ctx, { x: xMeter + 22, y: top }, loadTop);
  line(ctx, loadBottom, sourceBottom);
  line(ctx, sourceTop, { x: xSource, y: 250 });
  line(ctx, { x: xSource, y: 330 }, sourceBottom);
  drawActivePath(ctx, currentPath, active);

  drawSource(ctx, xSource, 290, active);
  drawDiode(ctx, xD1a, top, xD1b, top, "D1", active);
  drawMeter(ctx, xMeter, top, "A", active);
  drawMeter(ctx, xD1a + 46, top - 58, "V", false);
  drawMeter(ctx, xLoad, top - 58, "V", false);

  line(ctx, { x: xLoad, y: top }, { x: xLoad, y: rTop }, { width: 3 });
  drawResistor(ctx, xLoad, rTop, rBottom, "10 Ω");
  if (mode.load !== "R") {
    line(ctx, { x: xLoad, y: rBottom }, { x: xLoad, y: rBottom + 10 }, { width: 3 });
    drawInductor(ctx, xLoad, rBottom + 10, rBottom + 96, "");
    drawLabel(ctx, "100 mH", xLoad - 28, rBottom + 58, "#313744", "right");
    if (mode.load === "RLE") {
      line(ctx, { x: xLoad, y: rBottom + 96 }, { x: xLoad, y: rBottom + 115 }, { width: 3 });
      drawBattery(ctx, xLoad, rBottom + 142, "200 V");
      line(ctx, { x: xLoad, y: rBottom + 170 }, loadBottom, { width: 3 });
    } else {
      line(ctx, { x: xLoad, y: rBottom + 96 }, loadBottom, { width: 3 });
    }
  } else {
    line(ctx, { x: xLoad, y: rBottom }, loadBottom, { width: 3 });
  }

  drawNode(ctx, xSource, top, active);
  drawNode(ctx, xSource, bottom, active);
  drawNode(ctx, xLoad, top, active);
  drawNode(ctx, xLoad, bottom, active);
  drawGround(ctx, 360, bottom);

  drawLabel(ctx, "220 VAC", 76, 478, "#14161d");
  drawLabel(ctx, "50 Hz", 88, 506, "#14161d");
  drawLabel(ctx, `VAK = ${roundValue(point.vak, 0)} V`, 252, 70, "#475467");
  drawLabel(ctx, `I = ${roundValue(point.iLoad, 2)} A`, 416, 84, active ? "#087443" : "#475467");

  drawParticles(ctx, currentPath, time, active ? intensity : 0);
  drawFlowArrows(ctx, currentPath, time, active ? intensity : 0);
}

function drawBridgeCircuit(ctx, mode, point, time) {
  const active = point.active;
  const intensity = Math.min(1, Math.max(0.08, Math.abs(point.iLoad) / 31));
  const sourceTop = { x: 105, y: 220 };
  const sourceBottom = { x: 105, y: 410 };
  const acA = { x: 290, y: 315 };
  const acB = { x: 480, y: 315 };
  const dcTop = { x: 385, y: 178 };
  const dcBottom = { x: 385, y: 452 };
  const xLoad = 680;
  const pairPositive = point.vin >= 0;
  const posPath = [
    sourceTop,
    { x: 210, y: 220 },
    acA,
    dcTop,
    { x: xLoad, y: dcTop.y },
    { x: xLoad, y: dcBottom.y },
    dcBottom,
    acB,
    { x: 210, y: 410 },
    sourceBottom,
    sourceTop,
  ];
  const negPath = [
    sourceBottom,
    { x: 210, y: 410 },
    acB,
    dcTop,
    { x: xLoad, y: dcTop.y },
    { x: xLoad, y: dcBottom.y },
    dcBottom,
    acA,
    { x: 210, y: 220 },
    sourceTop,
    sourceBottom,
  ];
  const currentPath = pairPositive ? posPath : negPath;

  line(ctx, sourceTop, { x: 210, y: sourceTop.y });
  line(ctx, sourceBottom, { x: 210, y: sourceBottom.y });
  line(ctx, { x: 210, y: sourceTop.y }, acA);
  line(ctx, { x: 210, y: sourceBottom.y }, acB);
  line(ctx, dcTop, { x: xLoad, y: dcTop.y });
  line(ctx, dcBottom, { x: xLoad, y: dcBottom.y });
  line(ctx, { x: xLoad, y: dcBottom.y }, dcBottom);

  drawActivePath(ctx, currentPath, active);

  drawSource(ctx, 105, 315, active);
  drawMeter(ctx, 210, 220, "A", active);
  drawMeter(ctx, 520, 178, "V", false);
  drawMeter(ctx, 300, 452, "V", false);

  drawDiode(ctx, acA.x, acA.y, dcTop.x, dcTop.y, "D1", active && pairPositive);
  drawDiode(ctx, acB.x, acB.y, dcTop.x, dcTop.y, "D2", active && !pairPositive);
  drawDiode(ctx, dcBottom.x, dcBottom.y, acA.x, acA.y, "D3", active && !pairPositive);
  drawDiode(ctx, dcBottom.x, dcBottom.y, acB.x, acB.y, "D4", active && pairPositive);

  line(ctx, { x: xLoad, y: dcTop.y }, { x: xLoad, y: 232 }, { width: 3 });
  drawResistor(ctx, xLoad, 232, mode.load === "RL" ? 326 : 390, "10 Ω");
  if (mode.load === "RL") {
    line(ctx, { x: xLoad, y: 326 }, { x: xLoad, y: 342 }, { width: 3 });
    drawInductor(ctx, xLoad, 342, 420, "");
    drawLabel(ctx, "100 mH", xLoad - 28, 385, "#313744", "right");
    line(ctx, { x: xLoad, y: 420 }, { x: xLoad, y: dcBottom.y }, { width: 3 });
  } else {
    line(ctx, { x: xLoad, y: 390 }, { x: xLoad, y: dcBottom.y }, { width: 3 });
  }

  drawGround(ctx, dcBottom.x, dcBottom.y);
  [sourceTop, sourceBottom, acA, acB, dcTop, dcBottom].forEach((p) => drawNode(ctx, p.x, p.y, active));
  drawNode(ctx, xLoad, dcTop.y, active);
  drawNode(ctx, xLoad, dcBottom.y, active);

  drawLabel(ctx, "Puente rectificador", 382, 96, "#313744", "center");
  drawLabel(ctx, "220 VAC", 56, 480, "#14161d");
  drawLabel(ctx, "50 Hz", 71, 508, "#14161d");
  drawLabel(ctx, `Par: ${point.bridgePair}`, 580, 96, active ? "#087443" : "#475467");
  drawLabel(ctx, `Iout = ${roundValue(point.iLoad, 2)} A`, 610, 130, active ? "#087443" : "#475467");

  drawParticles(ctx, currentPath, time, active ? intensity : 0, "#12b76a");
  drawFlowArrows(ctx, currentPath, time, active ? intensity : 0);
}

function drawCircuit(mode, point, elapsed) {
  const { ctx, width, height } = resizeCanvas(els.circuitCanvas);
  circuitFrame(ctx, width, height, () => {
    if (mode.topology === "bridge") drawBridgeCircuit(ctx, mode, point, elapsed);
    else drawHalfCircuit(ctx, mode, point, elapsed);
  });
}

function drawScope(mode, points, cursorTime) {
  const { ctx, width, height } = resizeCanvas(els.scopeCanvas);
  const channels = CHANNELS[mode.id];
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#101318";
  ctx.fillRect(0, 0, width, height);

  const padX = Math.max(42, width * 0.055);
  const padRight = Math.max(24, width * 0.025);
  const top = 24;
  const gap = 18;
  const plotW = width - padX - padRight;
  const laneH = (height - top * 2 - gap * (channels.length - 1)) / channels.length;
  const windowLength = points[points.length - 1].t || mode.window;
  const cursorX = padX + (cursorTime / windowLength) * plotW;
  const currentIndex = Math.max(
    1,
    Math.min(points.length - 1, Math.floor((cursorTime / windowLength) * points.length)),
  );

  channels.forEach((ch, channelIndex) => {
    const y = top + channelIndex * (laneH + gap);
    const zero = y + laneH - ((0 - ch.min) / (ch.max - ch.min)) * laneH;

    ctx.save();
    ctx.fillStyle = channelIndex % 2 === 0 ? "rgba(255,255,255,0.025)" : "rgba(255,255,255,0.045)";
    ctx.fillRect(padX, y, plotW, laneH);
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 1;
    ctx.strokeRect(padX, y, plotW, laneH);

    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 6; i += 1) {
      const gx = padX + (plotW * i) / 6;
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx, y + laneH);
      ctx.stroke();
    }
    for (let i = 1; i < 4; i += 1) {
      const gy = y + (laneH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padX, gy);
      ctx.lineTo(padX + plotW, gy);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(255,255,255,0.36)";
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(padX, zero);
    ctx.lineTo(padX + plotW, zero);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#dfe5ef";
    ctx.font = "800 14px ui-sans-serif, system-ui";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(ch.label, padX + 10, y + 8);
    ctx.fillStyle = "rgba(223,229,239,0.72)";
    ctx.font = "700 11px ui-sans-serif, system-ui";
    ctx.fillText(`${ch.max} ${ch.unit}`, 8, y + 2);
    ctx.fillText(`${ch.min} ${ch.unit}`, 8, y + laneH - 14);

    drawTrace(ctx, points, ch, padX, y, plotW, laneH, windowLength, currentIndex, ch.color, 2.6);
    drawTraceMarker(ctx, points[currentIndex], ch, padX, y, plotW, laneH, windowLength);

    const live = points[currentIndex][ch.key] || 0;
    ctx.fillStyle = ch.color;
    ctx.font = "900 13px ui-sans-serif, system-ui";
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    ctx.fillText(`${roundValue(live, ch.unit === "A" ? 2 : 1)} ${ch.unit}`, padX + plotW - 10, y + 8);
    ctx.restore();
  });

  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.8)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cursorX, 12);
  ctx.lineTo(cursorX, height - 12);
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(cursorX, 12, 4, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawTraceMarker(ctx, point, channel, x, y, w, h, windowLength) {
  if (!point) return;
  const px = x + (point.t / windowLength) * w;
  const normalized = (point[channel.key] - channel.min) / (channel.max - channel.min);
  const py = y + h - normalized * h;
  ctx.save();
  ctx.fillStyle = channel.color;
  ctx.strokeStyle = "#101318";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(px, py, 5, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawTrace(ctx, points, channel, x, y, w, h, windowLength, limit, color, lineWidth) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  const maxIndex = Math.max(1, Math.min(limit, points.length));
  for (let i = 0; i < maxIndex; i += 1) {
    const p = points[i];
    const px = x + (p.t / windowLength) * w;
    const normalized = (p[channel.key] - channel.min) / (channel.max - channel.min);
    const py = y + h - normalized * h;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

function animationTime(now) {
  if (!state.running) return state.pausedAt;
  return ((now - state.start) / 1000) * state.speed;
}

function tick(now) {
  const elapsed = animationTime(now);
  const mode = CASES[state.caseIndex];
  const points = dataFor(mode);
  const windowLength = points[points.length - 1].t || mode.window;
  const cursorTime = ((elapsed % windowLength) + windowLength) % windowLength;
  const point = sampleAt(points, cursorTime) || points[0];

  drawCircuit(mode, point, elapsed);
  drawScope(mode, points, cursorTime);
  updateReadouts(point, mode, cursorTime);
  requestAnimationFrame(tick);
}

function togglePlay() {
  const now = performance.now();
  if (state.running) {
    state.pausedAt = animationTime(now);
    state.running = false;
    els.playIcon.textContent = ">";
    els.playButton.setAttribute("aria-label", "Reproducir animación");
  } else {
    state.start = now - (state.pausedAt / state.speed) * 1000;
    state.running = true;
    els.playIcon.textContent = "II";
    els.playButton.setAttribute("aria-label", "Pausar animación");
  }
}

function applyFreezeParam() {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get("freeze");
  if (raw === null) return;
  const freezeTime = Number(raw);
  if (!Number.isFinite(freezeTime) || freezeTime < 0) return;
  state.pausedAt = freezeTime;
  state.running = false;
  els.playIcon.textContent = ">";
  els.playButton.setAttribute("aria-label", "Reproducir animación");
}

function init() {
  CASES.forEach((mode) => state.data.set(mode.id, generateWaveform(mode)));
  buildCaseList();
  selectCase(initialCaseIndex(), false);
  applyFreezeParam();
  els.playButton.addEventListener("click", togglePlay);
  els.speedRange.addEventListener("input", (event) => {
    const now = performance.now();
    const oldTime = animationTime(now);
    state.speed = Number(event.target.value);
    state.start = now - (oldTime / state.speed) * 1000;
  });
  window.addEventListener("resize", () => {
    const mode = CASES[state.caseIndex];
    const points = dataFor(mode);
    const point = sampleAt(points, 0) || points[0];
    drawCircuit(mode, point, 0);
    drawScope(mode, points, 0);
  });
  requestAnimationFrame(tick);
}

init();
