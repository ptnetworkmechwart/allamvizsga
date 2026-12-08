import { createViewport, drawAxesAndGrid, drawPoint, drawLegendBox } from '../math-helpers.js';

export function initT3Section5() {
  const canvas = document.getElementById('canvas-t3-s5');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t3-s5-telemetry');
  const lamSlider = document.getElementById('t3-s5-lam');
  const lamVal = document.getElementById('t3-s5-lam-val');

  const vp = createViewport(canvas.width, canvas.height, -1.35, 1.35, -0.7, 1.5);

  // 8 noisy points around a smooth quadratic curve y = 0.7 x^2 - 0.1
  const pts = [
    [-1.05, 0.78], [-0.72, 0.15], [-0.42, 0.25], [-0.12, -0.22],
    [0.18, 0.14], [0.48, 0.05], [0.78, 0.56], [1.05, 0.62]
  ];

  let lambda = parseFloat(lamSlider.value);

  function fitRidge(lam) {
    // Degree 5 polynomial with L2 penalty lam on θ_1..θ_5
    const k = 6;
    const M = Array.from({ length: k }, () => new Float64Array(k + 1));
    for (const [x, y] of pts) {
      const row = [];
      let p = 1;
      for (let j = 0; j < k; j++) {
        row.push(p);
        p *= x;
      }
      for (let i = 0; i < k; i++) {
        for (let j = 0; j < k; j++) M[i][j] += row[i] * row[j];
        M[i][k] += row[i] * y;
      }
    }
    for (let i = 1; i < k; i++) M[i][i] += lam;
    M[0][0] += 1e-6;

    for (let i = 0; i < k; i++) {
      let piv = i;
      for (let r = i + 1; r < k; r++) {
        if (Math.abs(M[r][i]) > Math.abs(M[piv][i])) piv = r;
      }
      [M[i], M[piv]] = [M[piv], M[i]];
      const div = M[i][i] || 1e-9;
      for (let j = i; j <= k; j++) M[i][j] /= div;
      for (let r = 0; r < k; r++) {
        if (r === i) continue;
        const factor = M[r][i];
        for (let j = i; j <= k; j++) M[r][j] -= factor * M[i][j];
      }
    }
    return M.map((r) => r[k]);
  }

  let coeffs = fitRidge(lambda);

  lamSlider.addEventListener('input', () => {
    lambda = parseFloat(lamSlider.value);
    lamVal.textContent = lambda.toFixed(2);
    coeffs = fitRidge(lambda);
  });

  function evalPoly(x) {
    let s = 0, p = 1;
    for (let i = 0; i < coeffs.length; i++) {
      s += coeffs[i] * p;
      p *= x;
    }
    return s;
  }

  function draw() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawAxesAndGrid(ctx, vp);

    ctx.save();
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let px = 0; px <= canvas.width; px += 3) {
      const [wx] = vp.toWorld(px, 0);
      const wy = evalPoly(wx);
      const [, py] = vp.toPx(wx, wy);
      if (px === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    for (const [x, y] of pts) {
      const [px, py] = vp.toPx(x, y);
      drawPoint(ctx, px, py, '#0f172a', 5.2);
    }

    const wNorm = Math.sqrt(coeffs.slice(1).reduce((s, c) => s + c * c, 0));
    const status = lambda < 0.05
      ? '<span class="tel-bad">Túltanulás (Overfitting): hullámzik a zajra!</span>'
      : lambda > 8.0
      ? '<span class="tel-warn">Alultanulás (Underfitting): túl lapos!</span>'
      : '<span class="tel-good">Jó egyensúly (kisimított görbe)</span>';

    drawLegendBox(ctx, [
      { color: '#1d4ed8', text: `— 5. fokú polinom, L2 büntetés λ=${lambda.toFixed(2)}` },
      { color: '#0f172a', text: `‖θ‖₂ = ${wNorm.toFixed(2)} (súlyok nagysága)` }
    ], 258);

    tel.innerHTML = `
      <span class="tel-badge">λ = ${lambda.toFixed(2)}</span>
      <span class="tel-badge">‖θ₁..₅‖₂ = ${wNorm.toFixed(2)}</span>
      <span class="tel-badge">${status}</span>
    `;
  }

  return { draw };
}
