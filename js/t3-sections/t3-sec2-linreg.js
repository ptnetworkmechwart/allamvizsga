import { createViewport, drawAxesAndGrid, drawPoint, drawLegendBox, getCanvasPointerPos } from '../math-helpers.js';

export function initT3Section2() {
  const canvas = document.getElementById('canvas-t3-s2');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t3-s2-telemetry');
  const algBtns = document.querySelectorAll('[data-t3-s2-alg]');
  const alphaSlider = document.getElementById('t3-s2-alpha');
  const alphaVal = document.getElementById('t3-s2-alpha-val');
  const playBtn = document.getElementById('t3-s2-play');
  const resetBtn = document.getElementById('t3-s2-reset');

  const vp = createViewport(canvas.width, canvas.height, 0, 7, 0, 7);

  const defaultPts = [
    [1.0, 1.5], [1.6, 2.1], [2.2, 2.3], [2.8, 3.1],
    [3.5, 3.3], [4.1, 4.2], [4.8, 4.4], [5.5, 5.3], [6.1, 5.6]
  ];

  let pts = defaultPts.map((p) => [...p]);
  let alg = 'batch';
  let alpha = parseFloat(alphaSlider.value);
  let t0 = 4.2;
  let t1 = -0.3;
  let iter = 0;
  let playing = true;
  let timer = 0;

  function reset() {
    t0 = 4.2;
    t1 = -0.3;
    iter = 0;
  }

  algBtns.forEach((b) => {
    b.addEventListener('click', () => {
      algBtns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      alg = b.dataset.t3S2Alg;
      reset();
    });
  });

  alphaSlider.addEventListener('input', () => {
    alpha = parseFloat(alphaSlider.value);
    alphaVal.textContent = alpha.toFixed(3);
  });

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  resetBtn.addEventListener('click', () => {
    pts = defaultPts.map((p) => [...p]);
    reset();
    playing = true;
    playBtn.textContent = 'Szünet';
  });

  canvas.addEventListener('pointerdown', (e) => {
    const [px, py] = getCanvasPointerPos(canvas, e);
    const [wx, wy] = vp.toWorld(px, py);
    if (pts.length >= 16) pts.shift();
    pts.push([Math.max(0.3, Math.min(6.7, wx)), Math.max(0.3, Math.min(6.7, wy))]);
  });

  function loss() {
    let s = 0;
    for (const [x, y] of pts) {
      const e = t0 + t1 * x - y;
      s += e * e;
    }
    return s / (2 * pts.length);
  }

  function step() {
    if (iter >= 300) return;
    iter++;
    let batch = pts;
    if (alg === 'sgd') {
      batch = [pts[Math.floor(Math.random() * pts.length)]];
    } else if (alg === 'minibatch') {
      batch = [];
      for (let i = 0; i < 3; i++) {
        batch.push(pts[Math.floor(Math.random() * pts.length)]);
      }
    }

    let g0 = 0, g1 = 0;
    for (const [x, y] of batch) {
      const err = t0 + t1 * x - y;
      g0 += err;
      g1 += err * x;
    }
    g0 /= batch.length;
    g1 /= batch.length;

    t0 = Math.max(-10, Math.min(10, t0 - alpha * g0));
    t1 = Math.max(-5, Math.min(5, t1 - alpha * g1));
  }

  function draw(dt) {
    if (playing) {
      timer += dt;
      while (timer >= 0.045) {
        timer -= 0.045;
        step();
      }
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawAxesAndGrid(ctx, vp);

    // Draw regression line h_theta(x) = t0 + t1 * x
    const [lx1, ly1] = vp.toPx(0, t0);
    const [lx2, ly2] = vp.toPx(7, t0 + 7 * t1);
    ctx.save();
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(lx1, ly1); ctx.lineTo(lx2, ly2);
    ctx.stroke();
    ctx.restore();

    // Residual lines + points
    for (const [x, y] of pts) {
      const [px, py] = vp.toPx(x, y);
      const [, pyHat] = vp.toPx(x, t0 + t1 * x);
      ctx.save();
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.45)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(px, py); ctx.lineTo(px, pyHat);
      ctx.stroke();
      ctx.restore();
      drawPoint(ctx, px, py, '#0f172a', 5);
    }

    drawLegendBox(ctx, [
      { color: '#1d4ed8', text: `— h_θ(x) = ${t0.toFixed(2)} + ${t1.toFixed(2)}x` },
      { color: '#dc2626', text: '--- Eltérések h_θ(x⁽ⁱ⁾) − y⁽ⁱ⁾' }
    ], 228);

    const j = loss();
    tel.innerHTML = `
      <span class="tel-badge">Mód: <strong>${alg.toUpperCase()}</strong> (iter=${iter})</span>
      <span class="tel-badge">θ₀=${t0.toFixed(2)}, θ₁=${t1.toFixed(2)}</span>
      <span class="tel-badge ${j < 0.1 ? 'tel-good' : 'tel-warn'}">J(θ) = ${j.toFixed(3)}</span>
    `;
  }

  return { draw };
}
