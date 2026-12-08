import {
  createViewport,
  renderContourBackground,
  drawAxesAndGrid,
  drawArrow,
  drawPoint,
  drawTrail,
  getCanvasPointerPos,
  eigenvalues2x2
} from '../math-helpers.js';

export function initSection5() {
  const canvas = document.getElementById('canvas-s5');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('s5-telemetry');
  const playBtn = document.getElementById('s5-play');
  const resetBtn = document.getElementById('s5-reset');
  const badBtn = document.getElementById('s5-bad');
  const modeBtns = document.querySelectorAll('[data-s5-mode]');

  const vp2d = createViewport(canvas.width, canvas.height, -2.2, 2.2, -1.4, 1.4);
  const vp1d = createViewport(canvas.width, canvas.height, -0.5, 3.3, -2.0, 5.5);

  const fn2d = (x, y) => {
    const r2 = 0.7 * x * x + 1.5 * y * y;
    return 1.0 - Math.exp(-r2) + 0.04 * (x * x + y * y);
  };
  const grad2d = (x, y) => {
    const r2 = 0.7 * x * x + 1.5 * y * y;
    const e = Math.exp(-r2);
    return [1.4 * x * e + 0.08 * x, 3.0 * y * e + 0.08 * y];
  };
  const hess2d = (x, y) => {
    const r2 = 0.7 * x * x + 1.5 * y * y;
    const e = Math.exp(-r2);
    const h11 = 1.4 * e * (1 - 1.4 * x * x) + 0.08;
    const h12 = -4.2 * x * y * e;
    const h22 = 3.0 * e * (1 - 3.0 * y * y) + 0.08;
    return [h11, h12, h12, h22];
  };
  const bg2d = renderContourBackground(vp2d, fn2d, { levels: 18 });

  const fn1d = (x) => 0.5 * x * x - 1.5;
  const dfn1d = (x) => x;

  let mode = '2d';
  let playing = true;
  let timer = 0;

  let x2 = [0.65, 0.48];
  let trail2 = [[0.65, 0.48]];
  let x1 = 3.05;
  let hist1 = [3.05];

  function reset(bad = false) {
    timer = 0;
    if (mode === '2d') {
      x2 = bad ? [1.15, 0.75] : [0.62, 0.44];
      trail2 = [[...x2]];
    } else {
      x1 = 3.05;
      hist1 = [3.05];
    }
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      mode = btn.dataset.s5Mode;
      badBtn.style.display = mode === '2d' ? 'inline-block' : 'none';
      reset(false);
    });
  });

  badBtn.addEventListener('click', () => {
    mode = '2d';
    reset(true);
    playing = true;
    playBtn.textContent = 'Szünet';
  });

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  resetBtn.addEventListener('click', () => {
    reset(false);
    playing = true;
    playBtn.textContent = 'Szünet';
  });

  canvas.addEventListener('pointerdown', (e) => {
    const [px, py] = getCanvasPointerPos(canvas, e);
    if (mode === '2d') {
      x2 = vp2d.toWorld(px, py);
      trail2 = [[...x2]];
    } else {
      const [wx] = vp1d.toWorld(px, py);
      x1 = Math.abs(wx) < 0.15 ? 0.4 : wx;
      hist1 = [x1];
    }
    timer = 0;
  });

  function step() {
    if (mode === '2d') {
      if (trail2.length > 14) return;
      const g = grad2d(x2[0], x2[1]);
      if (Math.hypot(g[0], g[1]) < 1e-4) return;
      const [h11, h12, h21, h22] = hess2d(x2[0], x2[1]);
      const det = h11 * h22 - h12 * h21;
      if (Math.abs(det) < 1e-6) return;
      const dx = -(h22 * g[0] - h12 * g[1]) / det;
      const dy = -(-h21 * g[0] + h11 * g[1]) / det;
      const nx = Math.max(-2.15, Math.min(2.15, x2[0] + dx));
      const ny = Math.max(-1.35, Math.min(1.35, x2[1] + dy));
      x2 = [nx, ny];
      trail2.push([nx, ny]);
    } else {
      if (hist1.length > 8 || Math.abs(fn1d(x1)) < 1e-5) return;
      const df = dfn1d(x1);
      if (Math.abs(df) < 1e-5) return;
      x1 = x1 - fn1d(x1) / df;
      hist1.push(x1);
    }
  }

  function draw2D() {
    ctx.drawImage(bg2d, 0, 0);
    const [ox, oy] = vp2d.toPx(0, 0);
    drawPoint(ctx, ox, oy, '#15803d', 5.5, 'Optimum (0,0)');

    drawTrail(ctx, vp2d, trail2, '#b45309', 2.4, true);
    const [cx, cy] = vp2d.toPx(x2[0], x2[1]);

    const [h11, h12, h21, h22] = hess2d(x2[0], x2[1]);
    const [l1, l2] = eigenvalues2x2(h11, h12, h21, h22);

    const g = grad2d(x2[0], x2[1]);
    const det = h11 * h22 - h12 * h21;
    if (Math.abs(det) > 1e-6) {
      const dx = -(h22 * g[0] - h12 * g[1]) / det;
      const dy = -(-h21 * g[0] + h11 * g[1]) / det;
      const [nx, ny] = vp2d.toPx(
        Math.max(-2.15, Math.min(2.15, x2[0] + dx)),
        Math.max(-1.35, Math.min(1.35, x2[1] + dy))
      );
      drawArrow(ctx, cx, cy, nx, ny, l1 > 0 && l2 > 0 ? '#1d4ed8' : '#dc2626', 2.2, 8);
    }

    drawPoint(ctx, cx, cy, '#0f172a', 6, `x${trail2.length - 1}`);

    const posDef = l1 > 0 && l2 > 0;
    const badge = posDef
      ? `<span class="tel-good">H pozitív definit (λ₁=${l1.toFixed(2)}, λ₂=${l2.toFixed(2)})</span>`
      : `<span class="tel-bad">H NEM pozitív definit (λ₁=${l1.toFixed(2)}, λ₂=${l2.toFixed(2)}) → Rossz irány</span>`;
    tel.innerHTML = `
      <span class="tel-badge">Lépés k=${trail2.length - 1}</span>
      <span class="tel-badge">‖∇f‖ = ${Math.hypot(g[0], g[1]).toFixed(4)}</span>
      <span class="tel-badge">${badge}</span>
    `;
  }

  function draw1D() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawAxesAndGrid(ctx, vp1d);

    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let px = 0; px <= canvas.width; px += 3) {
      const [wx] = vp1d.toWorld(px, 0);
      const wy = fn1d(wx);
      const [, py] = vp1d.toPx(wx, wy);
      if (px === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    const [rx, ry] = vp1d.toPx(Math.sqrt(3), 0);
    drawPoint(ctx, rx, ry, '#15803d', 5.5, 'Gyök √3 ≈ 1.732');

    for (let i = 0; i < hist1.length; i++) {
      const xi = hist1[i];
      const yi = fn1d(xi);
      const [px, py] = vp1d.toPx(xi, yi);
      const [px0, py0] = vp1d.toPx(xi, 0);

      ctx.save();
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.55)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(px0, py0);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.restore();

      if (i + 1 < hist1.length) {
        const [nx0, ny0] = vp1d.toPx(hist1[i + 1], 0);
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(nx0, ny0);
        ctx.stroke();
      }
      drawPoint(ctx, px, py, '#b45309', 4.5);
      drawPoint(ctx, px0, py0, '#0f172a', 4.5, `x${i}`);
    }

    const err = Math.abs(x1 - Math.sqrt(3));
    tel.innerHTML = `
      <span class="tel-badge">f(x) = ½x² − 1.5</span>
      <span class="tel-badge">Iteráció k=${hist1.length - 1}</span>
      <span class="tel-badge">xₖ = ${x1.toFixed(6)}</span>
      <span class="tel-badge tel-good">Hiba |xₖ − √3| = ${err.toExponential(2)}</span>
    `;
  }

  function draw(dt) {
    if (playing) {
      timer += dt;
      if (timer >= 0.9) {
        timer = 0;
        step();
      }
    }
    if (mode === '2d') draw2D();
    else draw1D();
  }

  return { draw };
}
