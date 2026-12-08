import {
  createViewport,
  renderContourBackground,
  drawArrow,
  drawPoint,
  drawTrail,
  drawLegendBox,
  getCanvasPointerPos
} from '../math-helpers.js';

export function initSection6() {
  const canvas = document.getElementById('canvas-s6');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('s6-telemetry');
  const playBtn = document.getElementById('s6-play');
  const stepBtn = document.getElementById('s6-step');
  const resetBtn = document.getElementById('s6-reset');
  const algBtns = document.querySelectorAll('[data-s6-alg]');

  const vp = createViewport(canvas.width, canvas.height, -2.5, 2.5, -1.5, 1.5);

  const A11 = 3.2, A12 = -1.7, A22 = 1.5;
  const fn = (x, y) =>
    0.5 * (A11 * x * x + 2 * A12 * x * y + A22 * y * y) + 0.08 * (x ** 4 + y ** 4);
  const grad = (x, y) => [
    A11 * x + A12 * y + 0.32 * x ** 3,
    A12 * x + A22 * y + 0.32 * y ** 3
  ];

  const bg = renderContourBackground(vp, fn, { levels: 18, logScale: true });

  let alg = 'bfgs';
  let xk = [-1.95, -0.75];
  let trail = [[-1.95, -0.75]];
  let Hk = [1, 0, 0, 1];
  let Bk = [1, 0, 0, 1];
  let lastInfo = null;
  let playing = true;
  let timer = 0;

  function inv2(M) {
    const det = M[0] * M[3] - M[1] * M[2];
    if (Math.abs(det) < 1e-10) return [1, 0, 0, 1];
    return [M[3] / det, -M[1] / det, -M[2] / det, M[0] / det];
  }

  function matVec(M, v) {
    return [M[0] * v[0] + M[1] * v[1], M[2] * v[0] + M[3] * v[1]];
  }

  function reset(start = [-1.95, -0.75]) {
    xk = [...start];
    trail = [[...xk]];
    Hk = [1, 0, 0, 1];
    Bk = [1, 0, 0, 1];
    lastInfo = null;
    timer = 0;
  }

  algBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      algBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      alg = btn.dataset.s6Alg;
      reset();
    });
  });

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  stepBtn.addEventListener('click', () => {
    playing = false;
    playBtn.textContent = 'Indítás';
    step();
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

  function step() {
    const g = grad(xk[0], xk[1]);
    if (Math.hypot(g[0], g[1]) < 1e-3 || trail.length > 15) return;

    const invB = alg === 'bfgs' ? inv2(Bk) : Hk;
    let p = matVec(invB, [-g[0], -g[1]]);

    let alpha = 1.0;
    const f0 = fn(xk[0], xk[1]);
    const slope = g[0] * p[0] + g[1] * p[1];
    for (let i = 0; i < 20; i++) {
      const nx = xk[0] + alpha * p[0];
      const ny = xk[1] + alpha * p[1];
      if (fn(nx, ny) <= f0 + 1e-4 * alpha * slope) break;
      alpha *= 0.5;
    }

    const nextX = [xk[0] + alpha * p[0], xk[1] + alpha * p[1]];
    const s = [nextX[0] - xk[0], nextX[1] - xk[1]];
    const gNext = grad(nextX[0], nextX[1]);
    const y = [gNext[0] - g[0], gNext[1] - g[1]];
    const yTs = y[0] * s[0] + y[1] * s[1];

    if (yTs > 1e-9) {
      if (alg === 'bfgs') {
        const Bs = matVec(Bk, s);
        const sBs = s[0] * Bs[0] + s[1] * Bs[1];
        Bk = [
          Bk[0] - (Bs[0] * Bs[0]) / sBs + (y[0] * y[0]) / yTs,
          Bk[1] - (Bs[0] * Bs[1]) / sBs + (y[0] * y[1]) / yTs,
          Bk[2] - (Bs[1] * Bs[0]) / sBs + (y[1] * y[0]) / yTs,
          Bk[3] - (Bs[1] * Bs[1]) / sBs + (y[1] * y[1]) / yTs
        ];
        Hk = inv2(Bk);
      } else {
        const Hy = matVec(Hk, y);
        const yHy = y[0] * Hy[0] + y[1] * Hy[1];
        Hk = [
          Hk[0] - (Hy[0] * Hy[0]) / yHy + (s[0] * s[0]) / yTs,
          Hk[1] - (Hy[0] * Hy[1]) / yHy + (s[0] * s[1]) / yTs,
          Hk[2] - (Hy[1] * Hy[0]) / yHy + (s[1] * s[0]) / yTs,
          Hk[3] - (Hy[1] * Hy[1]) / yHy + (s[1] * s[1]) / yTs
        ];
        Bk = inv2(Hk);
      }
    }

    lastInfo = { prev: [...xk], s, y };
    xk = nextX;
    trail.push([...xk]);
  }

  function drawCurvatureEllipse() {
    const [cx, cy] = vp.toPx(xk[0], xk[1]);
    ctx.save();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2.0;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    const C = 0.55;
    for (let i = 0; i <= 72; i++) {
      const th = (i / 72) * Math.PI * 2;
      const ux = Math.cos(th);
      const uy = Math.sin(th);
      const quad = Bk[0] * ux * ux + 2 * Bk[1] * ux * uy + Bk[3] * uy * uy;
      const r = Math.sqrt(C / Math.max(0.05, quad));
      const [px, py] = vp.toPx(xk[0] + r * ux, xk[1] + r * uy);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
    return [cx, cy];
  }

  function draw(dt) {
    if (playing) {
      timer += dt;
      if (timer >= 0.9) {
        timer = 0;
        step();
      }
    }

    ctx.drawImage(bg, 0, 0);

    const [ox, oy] = vp.toPx(0, 0);
    drawPoint(ctx, ox, oy, '#15803d', 5.5, 'Optimum (0,0)');

    drawTrail(ctx, vp, trail, '#1d4ed8', 2.2, true);
    const [cx, cy] = drawCurvatureEllipse();

    if (lastInfo) {
      const [px0, py0] = vp.toPx(lastInfo.prev[0], lastInfo.prev[1]);
      drawArrow(ctx, px0, py0, cx, cy, '#1d4ed8', 2.2, 8);
    }

    drawPoint(ctx, cx, cy, '#0f172a', 6, `x${trail.length - 1}`);

    drawLegendBox(ctx, [
      { color: '#b45309', text: '--- Bₖ közelített görbületi ellipszis' },
      { color: '#1d4ed8', text: '→ sₖ = xₖ₊₁ − xₖ (lépésvektor)' }
    ], 246);

    const trueErr = Math.hypot(Bk[0] - A11, Bk[1] - A12, Bk[3] - A22);
    const g = grad(xk[0], xk[1]);
    tel.innerHTML = `
      <span class="tel-badge"><strong>${alg.toUpperCase()}</strong> (k=${trail.length - 1})</span>
      <span class="tel-badge">Bₖ ≈ [[${Bk[0].toFixed(2)}, ${Bk[1].toFixed(2)}], [${Bk[2].toFixed(2)}, ${Bk[3].toFixed(2)}]]</span>
      <span class="tel-badge ${trueErr < 0.8 ? 'tel-good' : 'tel-warn'}">H-hiba: ${trueErr.toFixed(2)}</span>
      <span class="tel-badge">‖∇f‖ = ${Math.hypot(g[0], g[1]).toFixed(3)}</span>
    `;
  }

  return { draw };
}
