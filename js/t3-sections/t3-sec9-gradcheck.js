import { createViewport, drawAxesAndGrid, drawPoint, drawLegendBox, getCanvasPointerPos } from '../math-helpers.js';

export function initT3Section9() {
  const canvas = document.getElementById('canvas-t3-s9');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t3-s9-telemetry');
  const epsSlider = document.getElementById('t3-s9-eps');
  const epsVal = document.getElementById('t3-s9-eps-val');

  const vp = createViewport(canvas.width, canvas.height, -1.0, 4.2, -0.5, 6.2);

  // J(theta) = 0.4 * theta^3 - 1.2 * theta^2 + 1.5 * theta + 0.5 (smooth non-quadratic curve so secant error is visible!)
  const J = (th) => 0.25 * th ** 3 - 0.6 * th ** 2 + 0.7 * th + 0.8;
  const dJ = (th) => 0.75 * th ** 2 - 1.2 * th + 0.7;

  let theta = 2.1;
  let eps = parseFloat(epsSlider.value);

  epsSlider.addEventListener('input', () => {
    eps = parseFloat(epsSlider.value);
    epsVal.textContent = eps.toFixed(2);
  });

  canvas.addEventListener('pointerdown', (e) => {
    const [px] = getCanvasPointerPos(canvas, e);
    const [wx] = vp.toWorld(px, 0);
    theta = Math.max(0.2, Math.min(3.5, wx));
  });

  function draw() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawAxesAndGrid(ctx, vp);

    // Curve J(theta)
    ctx.save();
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let px = 0; px <= canvas.width; px += 3) {
      const [wx] = vp.toWorld(px, 0);
      const [, py] = vp.toPx(wx, J(wx));
      if (px === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    const thL = theta - eps;
    const thR = theta + eps;
    const jC = J(theta);
    const jL = J(thL);
    const jR = J(thR);

    const exactSlope = dJ(theta);
    const numSlope = (jR - jL) / (2 * eps);

    // True tangent line at theta
    ctx.save();
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    const [t1x, t1y] = vp.toPx(theta - 1.1, jC - 1.1 * exactSlope);
    const [t2x, t2y] = vp.toPx(theta + 1.1, jC + 1.1 * exactSlope);
    ctx.beginPath(); ctx.moveTo(t1x, t1y); ctx.lineTo(t2x, t2y); ctx.stroke();
    ctx.restore();

    // Numerical secant line through (theta - eps, J(theta - eps)) and (theta + eps, J(theta + eps))
    ctx.save();
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2.2;
    const [s1x, s1y] = vp.toPx(thL - 0.5, jL - 0.5 * numSlope);
    const [s2x, s2y] = vp.toPx(thR + 0.5, jR + 0.5 * numSlope);
    ctx.beginPath(); ctx.moveTo(s1x, s1y); ctx.lineTo(s2x, s2y); ctx.stroke();
    ctx.restore();

    const [pLx, pLy] = vp.toPx(thL, jL);
    const [pRx, pRy] = vp.toPx(thR, jR);
    const [pCx, pCy] = vp.toPx(theta, jC);
    drawPoint(ctx, pLx, pLy, '#dc2626', 5, 'θ−ε');
    drawPoint(ctx, pRx, pRy, '#dc2626', 5, 'θ+ε');
    drawPoint(ctx, pCx, pCy, '#0f172a', 5.5, 'θ');

    drawLegendBox(ctx, [
      { color: '#dc2626', text: '— Numerikus szelő: (J(θ+ε) − J(θ−ε)) / (2ε)' },
      { color: '#15803d', text: '--- Analitikus érintő (Backprop gradiens)' }
    ], 282);

    const diff = Math.abs(exactSlope - numSlope);
    tel.innerHTML = `
      <span class="tel-badge">ε = ${eps.toFixed(2)}</span>
      <span class="tel-badge">Numerikus ≈ ${numSlope.toFixed(4)}</span>
      <span class="tel-badge">Analitikus = ${exactSlope.toFixed(4)}</span>
      <span class="tel-badge ${diff < 0.05 ? 'tel-good' : 'tel-warn'}">Eltérés: ${diff.toFixed(4)}</span>
    `;
  }

  return { draw };
}
