import { createViewport, drawAxesAndGrid, drawPoint, getCanvasPointerPos } from '../math-helpers.js';

export function initSection8() {
  const canvas = document.getElementById('canvas-s8');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('s8-telemetry');
  const playBtn = document.getElementById('s8-play');
  const resetBtn = document.getElementById('s8-reset');
  const modeBtns = document.querySelectorAll('[data-s8-mode]');

  const vp = createViewport(canvas.width, canvas.height, 0, 6.2, 0, 6.5);

  const defaultLinearPts = [
    [0.7, 1.4],
    [1.4, 1.9],
    [2.1, 2.8],
    [2.9, 3.0],
    [3.8, 4.1],
    [4.6, 4.6],
    [5.4, 5.5]
  ];

  const defaultNonlinPts = [
    [0.5, 0.9],
    [1.3, 1.15],
    [2.1, 1.7],
    [2.9, 2.25],
    [3.7, 3.2],
    [4.5, 4.35],
    [5.2, 5.75]
  ];

  let mode = 'linear';
  let pts = defaultLinearPts.map((p) => [...p]);
  let params = [0.2, 0.5];
  let targetParams = [0.85, 0.8];
  let playing = true;

  function solveExactLinear() {
    let s11 = 0, s12 = 0, s22 = pts.length, b1 = 0, b2 = 0;
    for (const [ti, yi] of pts) {
      s11 += ti * ti;
      s12 += ti;
      b1 += ti * yi;
      b2 += yi;
    }
    const det = s11 * s22 - s12 * s12;
    if (Math.abs(det) < 1e-9) return [0, 1];
    const m = (b1 * s22 - b2 * s12) / det;
    const c = (s11 * b2 - s12 * b1) / det;
    return [m, c];
  }

  function stepGaussNewtonLM() {
    let [a, b] = targetParams;
    for (let iter = 0; iter < 8; iter++) {
      let j11 = 0, j12 = 0, j22 = 0, g1 = 0, g2 = 0;
      for (const [ti, yi] of pts) {
        const e = Math.exp(b * ti);
        const pred = a * e;
        const r = pred - yi;
        const ja = e;
        const jb = a * ti * e;
        j11 += ja * ja;
        j12 += ja * jb;
        j22 += jb * jb;
        g1 += ja * r;
        g2 += jb * r;
      }
      const damp = 0.05;
      j11 += damp;
      j22 += damp;
      const det = j11 * j22 - j12 * j12;
      if (Math.abs(det) < 1e-10) break;
      const da = -(j22 * g1 - j12 * g2) / det;
      const db = -(-j12 * g1 + j11 * g2) / det;
      a = Math.max(0.1, Math.min(5, a + 0.6 * da));
      b = Math.max(-0.5, Math.min(1.2, b + 0.6 * db));
    }
    targetParams = [a, b];
  }

  function recomputeTarget() {
    if (mode === 'linear') {
      targetParams = solveExactLinear();
    } else {
      targetParams = [0.65, 0.4];
      stepGaussNewtonLM();
    }
  }

  function reset() {
    pts = (mode === 'linear' ? defaultLinearPts : defaultNonlinPts).map((p) => [...p]);
    params = mode === 'linear' ? [0.1, 3.8] : [2.8, -0.15];
    recomputeTarget();
  }

  reset();

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      mode = btn.dataset.s8Mode;
      reset();
    });
  });

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  resetBtn.addEventListener('click', () => {
    reset();
    playing = true;
    playBtn.textContent = 'Szünet';
  });

  canvas.addEventListener('pointerdown', (e) => {
    const [px, py] = getCanvasPointerPos(canvas, e);
    const [wx, wy] = vp.toWorld(px, py);
    if (pts.length >= 16) pts.shift();
    pts.push([Math.max(0.2, Math.min(5.9, wx)), Math.max(0.2, Math.min(6.2, wy))]);
    recomputeTarget();
  });

  function evalModel(t) {
    if (mode === 'linear') return params[0] * t + params[1];
    return params[0] * Math.exp(params[1] * t);
  }

  function draw(dt) {
    if (playing) {
      const k = Math.min(1, dt * 1.9);
      params[0] += (targetParams[0] - params[0]) * k;
      params[1] += (targetParams[1] - params[1]) * k;
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawAxesAndGrid(ctx, vp);

    let sumSq = 0;
    for (const [ti, yi] of pts) {
      const pred = evalModel(ti);
      const r = pred - yi;
      sumSq += r * r;
      const [px, pyData] = vp.toPx(ti, yi);
      const [, pyMod] = vp.toPx(ti, pred);
      const side = Math.abs(pyData - pyMod);
      const topY = Math.min(pyData, pyMod);

      ctx.save();
      ctx.fillStyle = 'rgba(220, 38, 38, 0.14)';
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.fillRect(px, topY, side, side);
      ctx.strokeRect(px, topY, side, side);
      ctx.restore();
    }

    ctx.save();
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let px = 0; px <= canvas.width; px += 4) {
      const [wx] = vp.toWorld(px, 0);
      const wy = evalModel(wx);
      const [, py] = vp.toPx(wx, wy);
      if (px === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    for (const [ti, yi] of pts) {
      const [px, py] = vp.toPx(ti, yi);
      drawPoint(ctx, px, py, '#0f172a', 5);
    }

    const eqText =
      mode === 'linear'
        ? `y = ${params[0].toFixed(2)}·t + ${params[1].toFixed(2)}`
        : `y = ${params[0].toFixed(2)}·e^(${params[1].toFixed(2)}·t)`;

    tel.innerHTML = `
      <span class="tel-badge"><strong>${eqText}</strong></span>
      <span class="tel-badge">Pontok m=${pts.length}</span>
      <span class="tel-badge tel-warn">½‖r(x)‖₂² = ${(0.5 * sumSq).toFixed(3)}</span>
    `;
  }

  return { draw };
}
