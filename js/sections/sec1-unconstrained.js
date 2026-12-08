import {
  createViewport,
  renderContourBackground,
  drawArrow,
  drawPoint,
  drawLegendBox,
  getCanvasPointerPos,
  eigenvalues2x2
} from '../math-helpers.js';

export function initSection1() {
  const canvas = document.getElementById('canvas-s1');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('s1-telemetry');
  const playBtn = document.getElementById('s1-play');
  const modeBtns = document.querySelectorAll('[data-s1-mode]');

  const vp = createViewport(canvas.width, canvas.height, -3.2, 3.2, -2.1, 2.1);

  const presets = {
    min: {
      eq: 'f(x,y) = x² + 2y²',
      fn: (x, y) => x * x + 2 * y * y,
      grad: (x, y) => [2 * x, 4 * y],
      hess: () => [2, 0, 0, 4],
      badge: 'tel-good',
      label: 'λ₁ > 0, λ₂ > 0 → Minimum'
    },
    max: {
      eq: 'f(x,y) = -x² - 2y²',
      fn: (x, y) => -(x * x + 2 * y * y),
      grad: (x, y) => [-2 * x, -4 * y],
      hess: () => [-2, 0, 0, -4],
      badge: 'tel-warn',
      label: 'λ₁ < 0, λ₂ < 0 → Maximum'
    },
    saddle: {
      eq: 'f(x,y) = x² - 1.5y²',
      fn: (x, y) => x * x - 1.5 * y * y,
      grad: (x, y) => [2 * x, -3 * y],
      hess: () => [2, 0, 0, -3],
      badge: 'tel-bad',
      label: 'λ₁ > 0, λ₂ < 0 → Nyeregpont'
    }
  };

  let mode = 'min';
  let playing = true;
  let dragging = false;
  let angle = 0.6;
  let probe = [1.4, 0.9];
  let bgCache = {};

  function getBg(m) {
    if (!bgCache[m]) {
      bgCache[m] = renderContourBackground(vp, presets[m].fn, { levels: 18 });
    }
    return bgCache[m];
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      mode = btn.dataset.s1Mode;
    });
  });

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  const updateProbeFromEvent = (e) => {
    const [px, py] = getCanvasPointerPos(canvas, e);
    probe = vp.toWorld(px, py);
  };

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    playing = false;
    playBtn.textContent = 'Indítás';
    updateProbeFromEvent(e);
  });
  window.addEventListener('pointermove', (e) => {
    if (dragging) updateProbeFromEvent(e);
  });
  window.addEventListener('pointerup', () => {
    dragging = false;
  });

  function draw(dt) {
    const p = presets[mode];
    if (playing) {
      angle += dt * 0.75;
      probe = [1.7 * Math.cos(angle), 1.05 * Math.sin(angle * 1.3)];
    }

    ctx.drawImage(getBg(mode), 0, 0);

    // Subtle gradient vector field grid
    for (let gx = -2.6; gx <= 2.61; gx += 0.65) {
      for (let gy = -1.6; gy <= 1.61; gy += 0.65) {
        const [vx, vy] = p.grad(gx, gy);
        const norm = Math.hypot(vx, vy) || 1;
        const scale = Math.min(18, norm * 4.5);
        const [px, py] = vp.toPx(gx, gy);
        const dx = (vx / norm) * scale;
        const dy = -(vy / norm) * scale;
        drawArrow(ctx, px, py, px + dx, py + dy, 'rgba(30, 41, 59, 0.28)', 1.2, 5);
      }
    }

    const [sx, sy] = vp.toPx(0, 0);
    drawPoint(ctx, sx, sy, '#b45309', 6.5, 'x* (∇f = 0)');

    const [px, py] = vp.toPx(probe[0], probe[1]);
    const [gx, gy] = p.grad(probe[0], probe[1]);
    const gNorm = Math.hypot(gx, gy);
    const arrowScale = 16;
    drawArrow(ctx, px, py, px + gx * arrowScale, py - gy * arrowScale, '#1d4ed8', 2.6, 8);
    drawArrow(ctx, px, py, px - gx * arrowScale, py + gy * arrowScale, '#15803d', 2.2, 7);
    drawPoint(ctx, px, py, '#0f172a', 6, 'x');

    drawLegendBox(ctx, [
      { color: '#1d4ed8', text: '→ ∇f(x) (legmeredekebb növekedés)' },
      { color: '#15803d', text: '→ −∇f(x) (csökkenés iránya)' }
    ], 242);

    const [h11, h12, h21, h22] = p.hess();
    const [l1, l2] = eigenvalues2x2(h11, h12, h21, h22);
    tel.innerHTML = `
      <span class="tel-badge"><strong>${p.eq}</strong></span>
      <span class="tel-badge">‖∇f(x)‖ = ${gNorm.toFixed(2)}</span>
      <span class="tel-badge">H = [[${h11}, ${h12}], [${h21}, ${h22}]]</span>
      <span class="tel-badge">λ₁=${l1.toFixed(1)}, λ₂=${l2.toFixed(1)}</span>
      <span class="tel-badge ${p.badge}">${p.label}</span>
    `;
  }

  return { draw };
}
