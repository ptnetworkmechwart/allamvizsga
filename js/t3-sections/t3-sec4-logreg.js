import { createViewport, drawAxesAndGrid, drawPoint, drawLegendBox, getCanvasPointerPos } from '../math-helpers.js';

export function initT3Section4() {
  const canvas = document.getElementById('canvas-t3-s4');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t3-s4-telemetry');
  const wSlider = document.getElementById('t3-s4-w');
  const wVal = document.getElementById('t3-s4-w-val');
  const bSlider = document.getElementById('t3-s4-b');
  const bVal = document.getElementById('t3-s4-b-val');

  const vp = createViewport(canvas.width, canvas.height, -5.0, 5.0, -0.15, 1.18);

  const negPts = [-4.2, -3.5, -2.8, -2.1, -1.5, -0.9];
  const posPts = [0.6, 1.3, 2.0, 2.7, 3.4, 4.1];

  let w = parseFloat(wSlider.value);
  let b = parseFloat(bSlider.value);
  let xQuery = 0.4;

  const sigmoid = (z) => 1 / (1 + Math.exp(-z));

  wSlider.addEventListener('input', () => {
    w = parseFloat(wSlider.value);
    wVal.textContent = w.toFixed(1);
  });
  bSlider.addEventListener('input', () => {
    b = parseFloat(bSlider.value);
    bVal.textContent = b.toFixed(1);
  });

  canvas.addEventListener('pointerdown', (e) => {
    const [px] = getCanvasPointerPos(canvas, e);
    const [wx] = vp.toWorld(px, 0);
    xQuery = Math.max(-4.8, Math.min(4.8, wx));
  });

  function draw() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawAxesAndGrid(ctx, vp);

    // 0.5 threshold line & decision boundary x = -b/w
    const [, pyHalf] = vp.toPx(0, 0.5);
    const xBound = -b / (w || 1e-6);
    const [bx] = vp.toPx(xBound, 0);

    ctx.fillStyle = 'rgba(29, 78, 216, 0.04)';
    ctx.fillRect(0, 0, bx, canvas.height);
    ctx.fillStyle = 'rgba(21, 128, 61, 0.05)';
    ctx.fillRect(bx, 0, canvas.width - bx, canvas.height);

    ctx.save();
    ctx.strokeStyle = '#94a3b8';
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(0, pyHalf); ctx.lineTo(canvas.width, pyHalf);
    ctx.stroke();

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(bx, 0); ctx.lineTo(bx, canvas.height);
    ctx.stroke();
    ctx.restore();

    // Sigmoid curve
    ctx.save();
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    for (let px = 0; px <= canvas.width; px += 3) {
      const [wx] = vp.toWorld(px, 0);
      const wy = sigmoid(w * wx + b);
      const [, py] = vp.toPx(wx, wy);
      if (px === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    for (const x of negPts) {
      const [px, py] = vp.toPx(x, 0);
      drawPoint(ctx, px, py, '#dc2626', 4.8);
    }
    for (const x of posPts) {
      const [px, py] = vp.toPx(x, 1);
      drawPoint(ctx, px, py, '#15803d', 4.8);
    }

    const pQuery = sigmoid(w * xQuery + b);
    const [qx, qy] = vp.toPx(xQuery, pQuery);
    drawPoint(ctx, qx, qy, '#b45309', 6.5, `h=${pQuery.toFixed(2)}`);

    drawLegendBox(ctx, [
      { color: '#1d4ed8', text: '— σ(θᵀx) = 1 / (1 + e⁻ᶻ)' },
      { color: '#0f172a', text: `--- Döntési határ: x = ${xBound.toFixed(2)} (h=0.5)` }
    ], 246);

    const cls = pQuery >= 0.5 ? 'y = 1 (Pozitív)' : 'y = 0 (Negatív)';
    tel.innerHTML = `
      <span class="tel-badge">x = ${xQuery.toFixed(2)}</span>
      <span class="tel-badge">P(y=1|x) = ${(pQuery * 100).toFixed(1)}%</span>
      <span class="tel-badge ${pQuery >= 0.5 ? 'tel-good' : 'tel-bad'}">Osztályozás: ${cls}</span>
    `;
  }

  return { draw };
}
