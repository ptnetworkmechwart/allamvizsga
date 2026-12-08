import { createViewport, drawAxesAndGrid, drawArrow, drawPoint, drawLegendBox, eigenvalues2x2 } from '../math-helpers.js';

export function initT6Section3() {
  const canvas = document.getElementById('canvas-t6-s3');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t6-s3-telemetry');
  const playBtn = document.getElementById('t6-s3-play');
  const projBtn = document.getElementById('t6-s3-proj');
  const angleSlider = document.getElementById('t6-s3-angle');
  const angleVal = document.getElementById('t6-s3-angle-val');

  const vp = createViewport(canvas.width, canvas.height, -3.2, 3.2, -2.0, 2.0);

  // Fixed deterministic cloud in canonical frame so rotation is smooth
  const basePts = [];
  for (let i = 0; i < 42; i++) {
    const a = (i * 2.39996);
    const r1 = ((i % 7) - 3) * 0.42 + Math.cos(a) * 0.65;
    const r2 = Math.sin(a * 1.7) * 0.36;
    basePts.push([r1, r2]);
  }

  let thetaDeg = parseFloat(angleSlider.value);
  let playing = true;
  let projT = 0; // 0 = original points, 1 = projected onto PC1
  let dir = 1;

  angleSlider.addEventListener('input', () => {
    thetaDeg = parseFloat(angleSlider.value);
    angleVal.textContent = `${thetaDeg}°`;
  });

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  projBtn.addEventListener('click', () => {
    playing = false;
    playBtn.textContent = 'Indítás';
    projT = projT > 0.5 ? 0 : 1;
  });

  function getRotatedPts() {
    const rad = (thetaDeg * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    const pts = basePts.map(([u, v]) => [u * c - v * s, u * s + v * c]);
    // Center mean to 0
    const mx = pts.reduce((acc, p) => acc + p[0], 0) / pts.length;
    const my = pts.reduce((acc, p) => acc + p[1], 0) / pts.length;
    return pts.map(([x, y]) => [x - mx, y - my]);
  }

  function computePCA(pts) {
    const n = pts.length;
    let cxx = 0, cxy = 0, cyy = 0;
    for (const [x, y] of pts) {
      cxx += x * x;
      cxy += x * y;
      cyy += y * y;
    }
    cxx /= n - 1;
    cxy /= n - 1;
    cyy /= n - 1;

    const [l1, l2] = eigenvalues2x2(cxx, cxy, cxy, cyy);
    // Principal eigenvector for l1
    let v1x = cxy;
    let v1y = l1 - cxx;
    if (Math.hypot(v1x, v1y) < 1e-6) {
      v1x = 1;
      v1y = 0;
    }
    const norm1 = Math.hypot(v1x, v1y);
    v1x /= norm1;
    v1y /= norm1;
    // Orthogonal PC2
    const v2x = -v1y;
    const v2y = v1x;

    return { l1, l2, v1: [v1x, v1y], v2: [v2x, v2y] };
  }

  function draw(dt) {
    if (playing) {
      projT += dt * 0.42 * dir;
      if (projT >= 1.15) { projT = 1.15; dir = -1; }
      if (projT <= -0.15) { projT = -0.15; dir = 1; }
    }
    const blend = Math.max(0, Math.min(1, projT));

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawAxesAndGrid(ctx, vp);

    const pts = getRotatedPts();
    const { l1, l2, v1, v2 } = computePCA(pts);

    // Draw PC1 infinite line
    ctx.save();
    ctx.strokeStyle = 'rgba(29, 78, 216, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    const [lx1, ly1] = vp.toPx(-4 * v1[0], -4 * v1[1]);
    const [lx2, ly2] = vp.toPx(4 * v1[0], 4 * v1[1]);
    ctx.beginPath();
    ctx.moveTo(lx1, ly1);
    ctx.lineTo(lx2, ly2);
    ctx.stroke();
    ctx.restore();

    // Draw projection lines and points
    for (const [x, y] of pts) {
      const dot = x * v1[0] + y * v1[1];
      const pxProj = dot * v1[0];
      const pyProj = dot * v1[1];
      const curX = x + (pxProj - x) * blend;
      const curY = y + (pyProj - y) * blend;

      const [ox, oy] = vp.toPx(x, y);
      const [tx, ty] = vp.toPx(pxProj, pyProj);
      const [cx, cy] = vp.toPx(curX, curY);

      ctx.save();
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = 'rgba(100, 116, 139, 0.28)';
      ctx.beginPath();
      ctx.arc(ox, oy, 2.5, 0, Math.PI * 2);
      ctx.fill();

      drawPoint(ctx, cx, cy, blend > 0.5 ? '#1d4ed8' : '#0f172a', 3.8);
    }

    // Draw PC1 & PC2 eigenvectors scaled by 1.6*sqrt(lambda)
    const [zx, zy] = vp.toPx(0, 0);
    const s1 = 1.65 * Math.sqrt(Math.max(0.05, l1));
    const s2 = 1.65 * Math.sqrt(Math.max(0.05, l2));
    const [p1x, p1y] = vp.toPx(v1[0] * s1, v1[1] * s1);
    const [p2x, p2y] = vp.toPx(v2[0] * s2, v2[1] * s2);

    drawArrow(ctx, zx, zy, p1x, p1y, '#1d4ed8', 3, 9);
    drawArrow(ctx, zx, zy, p2x, p2y, '#dc2626', 2.4, 8);

    ctx.save();
    ctx.font = '700 12px -apple-system, sans-serif';
    ctx.fillStyle = '#1d4ed8';
    ctx.fillText('PC₁', p1x + 6, p1y - 4);
    ctx.fillStyle = '#dc2626';
    ctx.fillText('PC₂', p2x + 6, p2y - 4);
    ctx.restore();

    drawLegendBox(ctx, [
      { color: '#1d4ed8', text: '→ PC₁ (max variancia tengelye)' },
      { color: '#dc2626', text: '→ PC₂ (merőleges főkomponens)' }
    ], 228);

    const ratio = (l1 / (l1 + l2)) * 100;
    tel.innerHTML = `
      <span class="tel-badge">λ₁ = ${l1.toFixed(2)}, λ₂ = ${l2.toFixed(2)}</span>
      <span class="tel-badge tel-good">PC₁ megőrzött variancia: ${ratio.toFixed(1)}%</span>
      <span class="tel-badge">Vetítés: ${(blend * 100).toFixed(0)}%</span>
    `;
  }

  return { draw };
}
