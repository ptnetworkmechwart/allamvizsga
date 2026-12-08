import { createViewport, drawAxesAndGrid, drawPoint, drawLegendBox, getCanvasPointerPos } from '../math-helpers.js';

export function initT4Section7() {
  const canvas = document.getElementById('canvas-t4-s7');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t4-s7-telemetry');
  const zSlider = document.getElementById('t4-s7-z');
  const zVal = document.getElementById('t4-s7-z-val');
  const resetBtn = document.getElementById('t4-s7-reset');

  const vp = createViewport(canvas.width, canvas.height, -4.2, 4.2, -0.04, 0.46);
  const gauss = (z) => (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-0.5 * z * z);

  const defaultPts = [-1.4, -0.8, -0.3, 0.1, 0.5, 1.1, 1.8, -2.1, 3.35, -3.55];
  let pts = [...defaultPts];
  let zThresh = parseFloat(zSlider.value);

  zSlider.addEventListener('input', () => {
    zThresh = parseFloat(zSlider.value);
    zVal.textContent = zThresh.toFixed(1);
  });

  resetBtn.addEventListener('click', () => {
    pts = [...defaultPts];
  });

  canvas.addEventListener('pointerdown', (e) => {
    const [px] = getCanvasPointerPos(canvas, e);
    const [wx] = vp.toWorld(px, 0);
    if (pts.length >= 20) pts.shift();
    pts.push(Math.max(-4.0, Math.min(4.0, wx)));
  });

  function draw() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawAxesAndGrid(ctx, vp);

    // Shade normal vs anomaly tails
    const [lx] = vp.toPx(-zThresh, 0);
    const [rx] = vp.toPx(zThresh, 0);
    ctx.fillStyle = 'rgba(220, 38, 38, 0.08)';
    ctx.fillRect(0, 0, lx, canvas.height);
    ctx.fillRect(rx, 0, canvas.width - rx, canvas.height);

    // Bell curve
    ctx.save();
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let px = 0; px <= canvas.width; px += 3) {
      const [wx] = vp.toWorld(px, 0);
      const wy = gauss(wx);
      const [, py] = vp.toPx(wx, wy);
      if (px === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // Threshold lines
    ctx.save();
    ctx.strokeStyle = '#dc2626';
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(lx, 0); ctx.lineTo(lx, canvas.height);
    ctx.moveTo(rx, 0); ctx.lineTo(rx, canvas.height);
    ctx.stroke();
    ctx.restore();

    // Plot points on axis (y = 0)
    let anomCount = 0;
    for (const z of pts) {
      const isAnom = Math.abs(z) > zThresh;
      if (isAnom) anomCount++;
      const [px, py] = vp.toPx(z, 0);
      drawPoint(ctx, px, py, isAnom ? '#dc2626' : '#15803d', isAnom ? 6.5 : 4.8, isAnom ? `z=${z.toFixed(1)}` : '');
    }

    drawLegendBox(ctx, [
      { color: '#15803d', text: `● Normális adatok (|z| ≤ ${zThresh.toFixed(1)})` },
      { color: '#dc2626', text: `● Anomáliák (|z| > ${zThresh.toFixed(1)})` }
    ], 224);

    tel.innerHTML = `
      <span class="tel-badge">Küszöb: |z| &gt; ${zThresh.toFixed(1)}σ</span>
      <span class="tel-badge">Normális: ${pts.length - anomCount} db</span>
      <span class="tel-badge tel-bad">Anomália: ${anomCount} db</span>
    `;
  }

  return { draw };
}
