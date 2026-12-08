import {
  createViewport,
  renderContourBackground,
  drawArrow,
  drawPoint,
  drawLegendBox,
  getCanvasPointerPos
} from '../math-helpers.js';

export function initSection2() {
  const canvas = document.getElementById('canvas-s2');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('s2-telemetry');
  const playBtn = document.getElementById('s2-play');
  const snapBtn = document.getElementById('s2-snap');
  const caseBtns = document.querySelectorAll('[data-s2-case]');

  const vp = createViewport(canvas.width, canvas.height, -2.8, 3.2, -2.0, 2.2);

  const cases = {
    circle: {
      fn: (x, y) => (x - 1.6) ** 2 + (y - 1.2) ** 2,
      gradF: (x, y) => [2 * (x - 1.6), 2 * (y - 1.2)],
      gradG: (x, y) => [2 * x, 2 * y],
      paramPoint: (t) => [1.2 * Math.cos(t), 1.2 * Math.sin(t)],
      optT: Math.atan2(1.2, 1.6),
      optPt: [0.96, 0.72],
      gText: 'g(x,y) = x² + y² − 1.44 = 0',
      projectT: (wx, wy) => Math.atan2(wy, wx)
    },
    line: {
      fn: (x, y) => x * x + 1.5 * y * y,
      gradF: (x, y) => [2 * x, 3 * y],
      gradG: () => [1, 1],
      paramPoint: (t) => [t, 1.6 - t],
      optT: 0.96,
      optPt: [0.96, 0.64],
      gText: 'g(x,y) = x + y − 1.6 = 0',
      projectT: (wx, wy) => Math.max(-0.5, Math.min(2.3, (wx + (1.6 - wy)) / 2))
    }
  };

  let curCase = 'circle';
  let playing = true;
  let dragging = false;
  let t = 0.0;
  let bgCache = {};

  function getBg(c) {
    if (!bgCache[c]) {
      bgCache[c] = renderContourBackground(vp, cases[c].fn, { levels: 18 });
    }
    return bgCache[c];
  }

  caseBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      caseBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      curCase = btn.dataset.s2Case;
      t = curCase === 'circle' ? 2.1 : -0.2;
    });
  });

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  snapBtn.addEventListener('click', () => {
    playing = false;
    playBtn.textContent = 'Indítás';
    t = cases[curCase].optT;
  });

  const dragTo = (e) => {
    const [px, py] = getCanvasPointerPos(canvas, e);
    const [wx, wy] = vp.toWorld(px, py);
    t = cases[curCase].projectT(wx, wy);
  };

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    playing = false;
    playBtn.textContent = 'Indítás';
    dragTo(e);
  });
  window.addEventListener('pointermove', (e) => {
    if (dragging) dragTo(e);
  });
  window.addEventListener('pointerup', () => {
    dragging = false;
  });

  function draw(dt) {
    const c = cases[curCase];
    if (playing) {
      if (curCase === 'circle') {
        t = (t + dt * 0.65) % (Math.PI * 2);
      } else {
        t += dt * 0.55;
        if (t > 2.2) t = -0.4;
      }
    }

    ctx.drawImage(getBg(curCase), 0, 0);

    // Draw constraint curve g(x,y)=0
    ctx.save();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    if (curCase === 'circle') {
      const [cx, cy] = vp.toPx(0, 0);
      const rx = vp.scaleX(1.2);
      const ry = vp.scaleY(1.2);
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    } else {
      const [p1x, p1y] = vp.toPx(-0.6, 2.2);
      const [p2x, p2y] = vp.toPx(2.4, -0.8);
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
    }
    ctx.stroke();
    ctx.restore();

    if (curCase === 'circle') {
      const [ux, uy] = vp.toPx(1.6, 1.2);
      drawPoint(ctx, ux, uy, '#64748b', 4.5, 'Feltétel nélküli min');
    } else {
      const [ux, uy] = vp.toPx(0, 0);
      drawPoint(ctx, ux, uy, '#64748b', 4.5, 'Feltétel nélküli min');
    }

    const [ox, oy] = vp.toPx(c.optPt[0], c.optPt[1]);
    drawPoint(ctx, ox, oy, '#15803d', 5.5, 'x* (optimum)');

    const [x, y] = c.paramPoint(t);
    const [px, py] = vp.toPx(x, y);
    const [fx, fy] = c.gradF(x, y);
    const [gx, gy] = c.gradG(x, y);

    const nf = Math.hypot(fx, fy) || 1;
    const ng = Math.hypot(gx, gy) || 1;
    const cosSim = (fx * gx + fy * gy) / (nf * ng);
    const isCollinear = Math.abs(Math.abs(cosSim) - 1) < 0.015;

    if (isCollinear) {
      ctx.save();
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(px, py, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const scale = 30;
    drawArrow(ctx, px, py, px + (fx / nf) * scale, py - (fy / nf) * scale, '#dc2626', 2.6, 8);
    drawArrow(ctx, px, py, px + (gx / ng) * scale, py - (gy / ng) * scale, '#1d4ed8', 2.6, 8);
    drawPoint(ctx, px, py, '#0f172a', 6, 'x');

    drawLegendBox(ctx, [
      { color: '#b45309', text: '— g(x,y) = 0 (korlát görbe)' },
      { color: '#dc2626', text: '→ ∇f(x) (célfüggvény gradiens)' },
      { color: '#1d4ed8', text: '→ ∇g(x) (korlát normálvektora)' }
    ], 222);

    const lambdaEst = -(fx * gx + fy * gy) / (gx * gx + gy * gy + 1e-9);
    const status = isCollinear
      ? `<span class="tel-good">PÁRHUZAMOSAK (∇ₓL = 0, λ ≈ ${lambdaEst.toFixed(2)})</span>`
      : `<span class="tel-warn">|cos θ| = ${Math.abs(cosSim).toFixed(3)} (még nem érintő)</span>`;

    tel.innerHTML = `
      <span class="tel-badge">${c.gText}</span>
      <span class="tel-badge">f(x) = ${c.fn(x, y).toFixed(2)}</span>
      <span class="tel-badge">${status}</span>
    `;
  }

  return { draw };
}
