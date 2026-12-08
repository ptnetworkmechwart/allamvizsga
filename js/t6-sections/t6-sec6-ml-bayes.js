import { createViewport, drawAxesAndGrid, drawPoint, drawLegendBox, getCanvasPointerPos } from '../math-helpers.js';

export function initT6Section6() {
  const canvas = document.getElementById('canvas-t6-s6');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t6-s6-telemetry');
  const modeBtns = document.querySelectorAll('[data-t6-s6-mode]');
  const piSlider = document.getElementById('t6-s6-pi');
  const piVal = document.getElementById('t6-s6-pi-val');
  const playBtn = document.getElementById('t6-s6-play');

  const vp = createViewport(canvas.width, canvas.height, -3.5, 4.5, -0.04, 0.52);

  const gauss = (x, mu, sd) =>
    (1 / (sd * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * ((x - mu) / sd) ** 2);

  const mu1 = -0.6, sd1 = 0.85;
  const mu2 = 1.6, sd2 = 1.05;

  let mode = 'bayes';
  let pi1 = parseFloat(piSlider.value);
  let xQuery = 0.45;
  let playing = true;
  let dir = 1;

  modeBtns.forEach((b) => {
    b.addEventListener('click', () => {
      modeBtns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      mode = b.dataset.t6S6Mode;
      piSlider.disabled = mode === 'ml';
    });
  });

  piSlider.addEventListener('input', () => {
    pi1 = parseFloat(piSlider.value);
    piVal.textContent = `${pi1.toFixed(2)} / ${(1 - pi1).toFixed(2)}`;
  });

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  canvas.addEventListener('pointerdown', (e) => {
    playing = false;
    playBtn.textContent = 'Indítás';
    const [px] = getCanvasPointerPos(canvas, e);
    const [wx] = vp.toWorld(px, 0);
    xQuery = Math.max(-3.2, Math.min(4.2, wx));
  });

  function drawCurve(fn, color, fill) {
    ctx.save();
    ctx.beginPath();
    for (let px = 0; px <= canvas.width; px += 3) {
      const [wx] = vp.toWorld(px, 0);
      const wy = fn(wx);
      const [, py] = vp.toPx(wx, wy);
      if (px === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const [, baseY] = vp.toPx(0, 0);
    ctx.lineTo(canvas.width, baseY);
    ctx.lineTo(0, baseY);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
  }

  function draw(dt) {
    if (playing) {
      xQuery += dt * 0.85 * dir;
      if (xQuery > 2.8) { xQuery = 2.8; dir = -1; }
      if (xQuery < -1.8) { xQuery = -1.8; dir = 1; }
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawAxesAndGrid(ctx, vp);

    const w1 = mode === 'ml' ? 1.0 : pi1;
    const w2 = mode === 'ml' ? 1.0 : (1 - pi1);

    const f1 = (x) => w1 * gauss(x, mu1, sd1);
    const f2 = (x) => w2 * gauss(x, mu2, sd2);

    // Find decision boundary where f1(x) == f2(x)
    let boundary = 0;
    let minDiff = Infinity;
    for (let x = -2.5; x <= 3.5; x += 0.01) {
      const d = Math.abs(f1(x) - f2(x));
      if (d < minDiff) { minDiff = d; boundary = x; }
    }

    // Shade decision regions subtly
    const [bx] = vp.toPx(boundary, 0);
    ctx.fillStyle = 'rgba(29, 78, 216, 0.05)';
    ctx.fillRect(0, 0, bx, canvas.height);
    ctx.fillStyle = 'rgba(220, 38, 38, 0.05)';
    ctx.fillRect(bx, 0, canvas.width - bx, canvas.height);

    drawCurve(f1, '#1d4ed8', 'rgba(29, 78, 216, 0.14)');
    drawCurve(f2, '#dc2626', 'rgba(220, 38, 38, 0.14)');

    // Decision boundary line
    ctx.save();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(bx, 0);
    ctx.lineTo(bx, canvas.height);
    ctx.stroke();
    ctx.restore();

    // Query line & heights
    const [qx, qy0] = vp.toPx(xQuery, 0);
    const v1 = f1(xQuery);
    const v2 = f2(xQuery);
    const [, qy1] = vp.toPx(xQuery, v1);
    const [, qy2] = vp.toPx(xQuery, v2);

    ctx.save();
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(qx, qy0);
    ctx.lineTo(qx, Math.min(qy1, qy2));
    ctx.stroke();
    ctx.restore();

    drawPoint(ctx, qx, qy1, '#1d4ed8', 5);
    drawPoint(ctx, qx, qy2, '#dc2626', 5);
    drawPoint(ctx, qx, qy0, '#15803d', 6, `x=${xQuery.toFixed(2)}`);

    const prefix = mode === 'ml' ? 'L' : 'π·L';
    drawLegendBox(ctx, [
      { color: '#1d4ed8', text: `— Π₁ osztály: ${prefix}₁(x)` },
      { color: '#dc2626', text: `— Π₂ osztály: ${prefix}₂(x)` },
      { color: '#0f172a', text: `--- Döntési határ: x = ${boundary.toFixed(2)}` }
    ], 215);

    const winner = v1 >= v2 ? 'Π₁ (kék)' : 'Π₂ (piros)';
    tel.innerHTML = `
      <span class="tel-badge">Mód: <strong>${mode === 'ml' ? 'Maximum Likelihood' : 'Bayes'}</strong></span>
      <span class="tel-badge">${prefix}₁(x) = ${v1.toFixed(3)}</span>
      <span class="tel-badge">${prefix}₂(x) = ${v2.toFixed(3)}</span>
      <span class="tel-badge tel-good">Döntés d(x) → ${winner}</span>
    `;
  }

  return { draw };
}
