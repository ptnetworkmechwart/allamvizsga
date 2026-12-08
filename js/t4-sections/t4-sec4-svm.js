import { createViewport, drawAxesAndGrid, drawPoint, drawLegendBox, getCanvasPointerPos } from '../math-helpers.js';

export function initT4Section4() {
  const canvas = document.getElementById('canvas-t4-s4');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t4-s4-telemetry');
  const modeBtns = document.querySelectorAll('[data-t4-s4-mode]');
  const sigmaSlider = document.getElementById('t4-s4-sigma');
  const sigmaVal = document.getElementById('t4-s4-sigma-val');

  const vp = createViewport(canvas.width, canvas.height, -3.0, 3.0, -1.9, 1.9);

  // Linearly separable dataset (plus support vectors on x - y = ±1.0 -> margin boundary!)
  const linPts = [
    { x: -1.6, y: 0.9, yLbl: 1 }, { x: -2.1, y: 0.2, yLbl: 1 }, { x: -1.3, y: 1.3, yLbl: 1 },
    { x: -0.9, y: 0.8, yLbl: 1 }, { x: -1.8, y: -0.3, yLbl: 1 },
    { x: -0.6, y: 0.4, yLbl: 1, sv: true }, { x: 0.3, y: 1.3, yLbl: 1, sv: true }, // on x - y = -1
    { x: 1.4, y: -0.9, yLbl: -1 }, { x: 2.0, y: -0.2, yLbl: -1 }, { x: 1.6, y: -1.3, yLbl: -1 },
    { x: 0.9, y: -0.7, yLbl: -1 }, { x: 1.9, y: 0.4, yLbl: -1 },
    { x: 0.6, y: -0.4, yLbl: -1, sv: true }, { x: -0.2, y: -1.2, yLbl: -1, sv: true } // on x - y = +1
  ];

  // Concentric circular dataset for RBF kernel
  const rbfPts = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const r = 0.55 + 0.15 * Math.sin(i * 2.1);
    rbfPts.push({ x: r * Math.cos(a), y: r * Math.sin(a), yLbl: 1 });
  }
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.2;
    const r = 1.48 + 0.18 * Math.cos(i * 1.7);
    rbfPts.push({ x: r * Math.cos(a), y: r * Math.sin(a), yLbl: -1 });
  }

  let mode = 'linear';
  let sigma = parseFloat(sigmaSlider.value);
  let rbfBg = null;

  function evalRBFScore(x, y) {
    // Simple kernel weighted score against class prototypes
    let score = 0;
    const denom = 2 * sigma * sigma;
    for (const p of rbfPts) {
      const d2 = (x - p.x) ** 2 + (y - p.y) ** 2;
      const k = Math.exp(-d2 / denom);
      score += p.yLbl * (p.yLbl === 1 ? 1.35 : 0.95) * k;
    }
    return score;
  }

  function buildRBFBg() {
    const off = document.createElement('canvas');
    off.width = vp.width;
    off.height = vp.height;
    const octx = off.getContext('2d');
    const img = octx.createImageData(vp.width, vp.height);
    const d = img.data;
    const vals = new Float32Array(vp.width * vp.height);

    for (let py = 0; py < vp.height; py += 2) {
      const y = vp.yMin + ((vp.height - py) / vp.height) * (vp.yMax - vp.yMin);
      for (let px = 0; px < vp.width; px += 2) {
        const x = vp.xMin + (px / vp.width) * (vp.xMax - vp.xMin);
        const s = evalRBFScore(x, y);
        vals[py * vp.width + px] = s;
        if (px + 1 < vp.width) vals[py * vp.width + px + 1] = s;
        if (py + 1 < vp.height) {
          vals[(py + 1) * vp.width + px] = s;
          if (px + 1 < vp.width) vals[(py + 1) * vp.width + px + 1] = s;
        }
      }
    }

    for (let py = 0; py < vp.height; py++) {
      for (let px = 0; px < vp.width; px++) {
        const idx = py * vp.width + px;
        const s = vals[idx];
        const cls = s >= 0 ? 1 : -1;
        const isEdge =
          (px > 1 && (vals[idx - 2] >= 0 ? 1 : -1) !== cls) ||
          (py > 1 && (vals[idx - 2 * vp.width] >= 0 ? 1 : -1) !== cls);
        const p = idx * 4;
        if (isEdge) {
          d[p] = 15; d[p + 1] = 23; d[p + 2] = 42; d[p + 3] = 255;
        } else if (cls === 1) {
          d[p] = 232; d[p + 1] = 240; d[p + 2] = 254; d[p + 3] = 255;
        } else {
          d[p] = 254; d[p + 1] = 236; d[p + 2] = 236; d[p + 3] = 255;
        }
      }
    }
    octx.putImageData(img, 0, 0);
    drawAxesAndGrid(octx, vp);
    rbfBg = off;
  }

  modeBtns.forEach((b) => {
    b.addEventListener('click', () => {
      modeBtns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      mode = b.dataset.t4S4Mode;
      sigmaSlider.disabled = mode === 'linear';
      if (mode === 'rbf' && !rbfBg) buildRBFBg();
    });
  });

  sigmaSlider.addEventListener('input', () => {
    sigma = parseFloat(sigmaSlider.value);
    sigmaVal.textContent = sigma.toFixed(2);
    rbfBg = null;
    if (mode === 'rbf') buildRBFBg();
  });

  function draw() {
    if (mode === 'linear') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Shade margin street (-1 <= x - y <= +1)
      ctx.save();
      ctx.fillStyle = 'rgba(29, 78, 216, 0.06)';
      ctx.beginPath();
      const [a1, b1] = vp.toPx(-2.9, -1.9); // x - y = -1 -> y = x + 1
      const [a2, b2] = vp.toPx(0.9, 1.9);
      const [c1, d1] = vp.toPx(2.9, 1.9); // x - y = +1 -> y = x - 1
      const [c2, d2] = vp.toPx(-0.9, -1.9);
      ctx.moveTo(a1, b1);
      ctx.lineTo(a2, b2);
      ctx.lineTo(c1, d1);
      ctx.lineTo(c2, d2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      drawAxesAndGrid(ctx, vp);

      // Decision line x - y = 0
      const [lx1, ly1] = vp.toPx(-2.2, -2.2);
      const [lx2, ly2] = vp.toPx(2.2, 2.2);
      ctx.save();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(lx1, ly1); ctx.lineTo(lx2, ly2);
      ctx.stroke();

      // Margin lines y = x + 1 and y = x - 1
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 4]);
      const [m1a, m1b] = vp.toPx(-2.9, -1.9);
      const [m1c, m1d] = vp.toPx(0.9, 1.9);
      ctx.beginPath(); ctx.moveTo(m1a, m1b); ctx.lineTo(m1c, m1d); ctx.stroke();

      const [m2a, m2b] = vp.toPx(-0.9, -1.9);
      const [m2c, m2d] = vp.toPx(2.9, 1.9);
      ctx.beginPath(); ctx.moveTo(m2a, m2b); ctx.lineTo(m2c, m2d); ctx.stroke();
      ctx.restore();

      for (const p of linPts) {
        const [px, py] = vp.toPx(p.x, p.y);
        if (p.sv) {
          ctx.save();
          ctx.strokeStyle = '#b45309';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(px, py, 9.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        drawPoint(ctx, px, py, p.yLbl === 1 ? '#1d4ed8' : '#dc2626', 5.2);
      }

      drawLegendBox(ctx, [
        { color: '#0f172a', text: '— Elválasztó hipersík (θᵀx + b = 0)' },
        { color: '#b45309', text: '○ Támasztóvektorok (margin határán)' }
      ], 248);

      tel.innerHTML = `
        <span class="tel-badge"><strong>Lineáris SVM</strong></span>
        <span class="tel-badge">Támasztóvektorok: 4 db</span>
        <span class="tel-badge tel-good">Maximális margin = √2 ≈ 1.414</span>
      `;
    } else {
      if (!rbfBg) buildRBFBg();
      ctx.drawImage(rbfBg, 0, 0);

      for (const p of rbfPts) {
        const [px, py] = vp.toPx(p.x, p.y);
        drawPoint(ctx, px, py, p.yLbl === 1 ? '#1d4ed8' : '#dc2626', 5.2);
      }

      drawLegendBox(ctx, [
        { color: '#0f172a', text: '— Nemlineáris RBF-határ' },
        { color: '#1d4ed8', text: 'K(x,l) = exp(−‖x−l‖² / 2σ²)' }
      ], 228);

      tel.innerHTML = `
        <span class="tel-badge"><strong>RBF (Gauss) Kernel</strong></span>
        <span class="tel-badge">σ = ${sigma.toFixed(2)}</span>
        <span class="tel-badge tel-good">Körkörösen elválasztva magasabb dimenzióban</span>
      `;
    }
  }

  return { draw };
}
