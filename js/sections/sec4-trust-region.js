import {
  createViewport,
  renderContourBackground,
  drawArrow,
  drawPoint,
  drawTrail,
  drawLegendBox,
  getCanvasPointerPos
} from '../math-helpers.js';

export function initSection4() {
  const canvas = document.getElementById('canvas-s4');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('s4-telemetry');
  const playBtn = document.getElementById('s4-play');
  const stepBtn = document.getElementById('s4-step');
  const resetBtn = document.getElementById('s4-reset');

  const vp = createViewport(canvas.width, canvas.height, -1.8, 1.8, -0.7, 1.8);

  const fn = (x, y) => 0.4 * (1 - x) ** 2 + 2.4 * (y - x * x) ** 2;
  const grad = (x, y) => [
    -0.8 * (1 - x) - 9.6 * x * (y - x * x),
    4.8 * (y - x * x)
  ];
  const hess = (x, y) => [
    0.8 - 9.6 * (y - 3 * x * x),
    -9.6 * x,
    -9.6 * x,
    4.8
  ];

  const bg = renderContourBackground(vp, fn, { levels: 20, logScale: true });

  let xk = [-1.15, 1.1];
  let delta = 0.85;
  let trail = [[-1.15, 1.1]];
  let lastTrial = null;
  let playing = true;
  let timer = 0;

  function solveSubproblem(g, B, rad) {
    const evalM = (px, py) =>
      g[0] * px + g[1] * py + 0.5 * (B[0] * px * px + 2 * B[1] * px * py + B[3] * py * py);

    const det = B[0] * B[3] - B[1] * B[2];
    const tr = B[0] + B[3];
    if (det > 1e-6 && tr > 0 && B[0] > 0) {
      const pnx = -(B[3] * g[0] - B[1] * g[1]) / det;
      const pny = -(-B[2] * g[0] + B[0] * g[1]) / det;
      if (Math.hypot(pnx, pny) <= rad) {
        return [pnx, pny, evalM(pnx, pny)];
      }
    }

    let bestP = [0, 0];
    let bestM = 0;
    const dirs = 72;
    const rings = 8;
    for (let rIdx = 1; rIdx <= rings; rIdx++) {
      const r = (rad * rIdx) / rings;
      for (let i = 0; i < dirs; i++) {
        const ang = (i / dirs) * Math.PI * 2;
        const px = r * Math.cos(ang);
        const py = r * Math.sin(ang);
        const m = evalM(px, py);
        if (m < bestM) {
          bestM = m;
          bestP = [px, py];
        }
      }
    }
    return [bestP[0], bestP[1], bestM];
  }

  function doStep() {
    const g = grad(xk[0], xk[1]);
    if (Math.hypot(g[0], g[1]) < 0.015) return;

    const B = hess(xk[0], xk[1]);
    const [px, py, mDelta] = solveSubproblem(g, B, delta);
    const cand = [xk[0] + px, xk[1] + py];
    const actRed = fn(xk[0], xk[1]) - fn(cand[0], cand[1]);
    const predRed = -mDelta;
    const rho = predRed > 1e-9 ? actRed / predRed : 0;

    let accepted = false;
    let nextDelta = delta;
    if (rho < 0.25) {
      accepted = false;
      nextDelta = Math.max(0.08, delta * 0.45);
    } else {
      accepted = true;
      xk = cand;
      trail.push([...xk]);
      if (rho > 0.75 && Math.abs(Math.hypot(px, py) - delta) < 0.06) {
        nextDelta = Math.min(1.1, delta * 1.45);
      }
    }

    lastTrial = { p: [px, py], cand, rho, accepted, actRed, predRed, oldDelta: delta, B };
    delta = nextDelta;
  }

  function reset(start = [-1.15, 1.1]) {
    xk = [...start];
    delta = 0.85;
    trail = [[...xk]];
    lastTrial = null;
    timer = 0;
  }

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  stepBtn.addEventListener('click', () => {
    playing = false;
    playBtn.textContent = 'Indítás';
    doStep();
  });

  resetBtn.addEventListener('click', () => {
    reset();
    playing = true;
    playBtn.textContent = 'Szünet';
  });

  canvas.addEventListener('pointerdown', (e) => {
    const [px, py] = getCanvasPointerPos(canvas, e);
    reset(vp.toWorld(px, py));
  });

  function draw(dt) {
    if (playing) {
      timer += dt;
      if (timer >= 0.95) {
        timer = 0;
        doStep();
      }
    }

    ctx.drawImage(bg, 0, 0);

    const [ox, oy] = vp.toPx(1, 1);
    drawPoint(ctx, ox, oy, '#15803d', 5.5, 'Optimum (1,1)');

    drawTrail(ctx, vp, trail, '#1d4ed8', 2.4, true);

    const [cx, cy] = vp.toPx(xk[0], xk[1]);
    const rx = vp.scaleX(delta);
    const ry = vp.scaleY(delta);

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(29, 78, 216, 0.1)';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#1d4ed8';
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.restore();

    if (lastTrial && !lastTrial.accepted) {
      const [tx, ty] = vp.toPx(lastTrial.cand[0], lastTrial.cand[1]);
      drawArrow(ctx, cx, cy, tx, ty, '#dc2626', 2.2, 8);
      drawPoint(ctx, tx, ty, '#dc2626', 5, 'Elvetve');
    }

    drawPoint(ctx, cx, cy, '#0f172a', 6, 'xₖ');

    drawLegendBox(ctx, [
      { color: '#1d4ed8', text: '○ Δₖ sugarú megbízhatósági kör' },
      { color: '#dc2626', text: '→ Elvetett lépés (Δₖ csökken)' }
    ], 228);

    if (lastTrial) {
      const badge = lastTrial.accepted
        ? `<span class="tel-good">Elfogadva (ρₖ=${lastTrial.rho.toFixed(2)})</span>`
        : `<span class="tel-bad">Elvetve (ρₖ=${lastTrial.rho.toFixed(2)}) → Δₖ csökkent</span>`;
      tel.innerHTML = `
        <span class="tel-badge">Δₖ = ${delta.toFixed(3)}</span>
        <span class="tel-badge">f(xₖ) = ${fn(xk[0], xk[1]).toFixed(3)}</span>
        <span class="tel-badge">${badge}</span>
      `;
    } else {
      tel.innerHTML = `
        <span class="tel-badge">Δ₀ = ${delta.toFixed(3)}</span>
        <span class="tel-badge">f(x₀) = ${fn(xk[0], xk[1]).toFixed(3)}</span>
        <span class="tel-badge">Kattints bárhová új kezdőpontért</span>
      `;
    }
  }

  return { draw };
}
