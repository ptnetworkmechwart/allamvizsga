import { createViewport, drawAxesAndGrid, drawArrow, drawPoint, drawLegendBox, getCanvasPointerPos } from '../math-helpers.js';

export function initT6Section1() {
  const canvas = document.getElementById('canvas-t6-s1');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t6-s1-telemetry');
  const metricBtns = document.querySelectorAll('[data-t6-s1-metric]');
  const resetBtn = document.getElementById('t6-s1-reset');

  const vp = createViewport(canvas.width, canvas.height, -1.0, 5.2, -0.8, 3.6);

  const defaultPts = [
    [1.1, 1.0], [1.6, 1.8], [2.0, 1.4], [2.4, 2.2],
    [2.8, 1.9], [3.2, 2.6], [1.9, 2.3], [3.5, 2.1]
  ];
  let pts = defaultPts.map((p) => [...p]);
  let ptA = [1.3, 1.1];
  let ptB = [3.8, 2.7];
  let metric = 'euclidean';
  let dragging = null;

  metricBtns.forEach((b) => {
    b.addEventListener('click', () => {
      metricBtns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      metric = b.dataset.t6S1Metric;
    });
  });

  resetBtn.addEventListener('click', () => {
    pts = defaultPts.map((p) => [...p]);
    ptA = [1.3, 1.1];
    ptB = [3.8, 2.7];
  });

  canvas.addEventListener('pointerdown', (e) => {
    const [px, py] = getCanvasPointerPos(canvas, e);
    const [ax, ay] = vp.toPx(ptA[0], ptA[1]);
    const [bx, by] = vp.toPx(ptB[0], ptB[1]);
    if (Math.hypot(px - ax, py - ay) < 18) dragging = 'A';
    else if (Math.hypot(px - bx, py - by) < 18) dragging = 'B';
    else {
      const [wx, wy] = vp.toWorld(px, py);
      if (pts.length >= 22) pts.shift();
      pts.push([wx, wy]);
    }
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const [px, py] = getCanvasPointerPos(canvas, e);
    const [wx, wy] = vp.toWorld(px, py);
    if (dragging === 'A') ptA = [wx, wy];
    else ptB = [wx, wy];
  });
  window.addEventListener('pointerup', () => { dragging = null; });

  function draw() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawAxesAndGrid(ctx, vp);

    // Sample mean
    const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    const my = pts.reduce((s, p) => s + p[1], 0) / pts.length;

    // Sample points
    for (const [x, y] of pts) {
      const [px, py] = vp.toPx(x, y);
      drawPoint(ctx, px, py, '#64748b', 4.2);
    }
    const [mpx, mpy] = vp.toPx(mx, my);
    drawPoint(ctx, mpx, mpy, '#15803d', 6, 'X̄ (mintaátlag)');

    const [ax, ay] = vp.toPx(ptA[0], ptA[1]);
    const [bx, by] = vp.toPx(ptB[0], ptB[1]);

    let distStr = '';
    if (metric === 'euclidean') {
      ctx.save();
      ctx.strokeStyle = '#1d4ed8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
      ctx.restore();
      const d = Math.hypot(ptB[0] - ptA[0], ptB[1] - ptA[1]);
      distStr = `Euklideszi d(A,B) = ${d.toFixed(3)}`;
    } else if (metric === 'manhattan') {
      const [cx, cy] = vp.toPx(ptB[0], ptA[1]);
      ctx.save();
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(cx, cy);
      ctx.lineTo(bx, by);
      ctx.stroke();
      ctx.restore();
      const d = Math.abs(ptB[0] - ptA[0]) + Math.abs(ptB[1] - ptA[1]);
      distStr = `Manhattan d₁(A,B) = ${d.toFixed(3)}`;
    } else {
      const [ox, oy] = vp.toPx(0, 0);
      drawArrow(ctx, ox, oy, ax, ay, '#7c3aed', 2.2, 8);
      drawArrow(ctx, ox, oy, bx, by, '#7c3aed', 2.2, 8);
      const a1 = Math.atan2(ptA[1], ptA[0]);
      const a2 = Math.atan2(ptB[1], ptB[0]);
      ctx.save();
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ox, oy, 48, -Math.max(a1, a2), -Math.min(a1, a2));
      ctx.stroke();
      ctx.restore();
      const dot = ptA[0] * ptB[0] + ptA[1] * ptB[1];
      const cosSim = dot / ((Math.hypot(ptA[0], ptA[1]) * Math.hypot(ptB[0], ptB[1])) || 1);
      distStr = `Cosinus távolság = ${(1 - cosSim).toFixed(3)} (cos θ = ${cosSim.toFixed(3)})`;
    }

    drawPoint(ctx, ax, ay, '#1d4ed8', 6.5, 'A (húzható)');
    drawPoint(ctx, bx, by, '#dc2626', 6.5, 'B (húzható)');

    drawLegendBox(ctx, [
      { color: '#15803d', text: '● X̄ = (1/n) ∑ Xᵢ (mintaátlag)' },
      { color: '#1d4ed8', text: '● A, B pontok húzhatók; kattints új ponthoz' }
    ], 266);

    tel.innerHTML = `
      <span class="tel-badge">n = ${pts.length} megfigyelés</span>
      <span class="tel-badge">X̄ = (${mx.toFixed(2)}, ${my.toFixed(2)})</span>
      <span class="tel-badge tel-good">${distStr}</span>
    `;
  }

  return { draw };
}
