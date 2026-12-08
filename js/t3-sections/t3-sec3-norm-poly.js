import { createViewport, drawAxesAndGrid, drawPoint, drawLegendBox } from '../math-helpers.js';

export function initT3Section3() {
  const canvas = document.getElementById('canvas-t3-s3');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t3-s3-telemetry');
  const degBtns = document.querySelectorAll('[data-t3-s3-deg]');
  const normCheck = document.getElementById('t3-s3-norm');

  const vp = createViewport(canvas.width, canvas.height, -3.2, 3.2, -1.6, 2.4);

  // Nonlinear underlying curve y = 0.25 x^2 - 0.15 x + 0.1 + noise
  const pts = [
    [-2.7, 1.95], [-2.1, 1.32], [-1.5, 0.72], [-0.9, 0.35],
    [-0.2, 0.08], [0.5, 0.12], [1.1, 0.38], [1.7, 0.78],
    [2.3, 1.15], [2.8, 1.72]
  ];

  let deg = 2;
  let coeffs = [];

  // Solve Normal Equation (X^T X + eps*I) theta = X^T y via Gaussian elimination
  function fitPolynomial(d) {
    const k = d + 1;
    const M = Array.from({ length: k }, () => new Float64Array(k + 1));
    for (const [x, y] of pts) {
      const row = [];
      let p = 1;
      for (let j = 0; j < k; j++) {
        row.push(p);
        p *= x;
      }
      for (let i = 0; i < k; i++) {
        for (let j = 0; j < k; j++) {
          M[i][j] += row[i] * row[j];
        }
        M[i][k] += row[i] * y;
      }
    }
    for (let i = 0; i < k; i++) M[i][i] += 1e-4;

    // Gauss-Jordan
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
    coeffs = M.map((r) => r[k]);
  }

  fitPolynomial(deg);

  degBtns.forEach((b) => {
    b.addEventListener('click', () => {
      degBtns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      deg = parseInt(b.dataset.t3S3Deg, 10);
      fitPolynomial(deg);
    });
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

    let sse = 0;
    for (const [x, y] of pts) {
      sse += (evalPoly(x) - y) ** 2;
      const [px, py] = vp.toPx(x, y);
      drawPoint(ctx, px, py, '#0f172a', 5.2);
    }

    const rmse = Math.sqrt(sse / pts.length);
    const note = normCheck.checked
      ? 'Z-normált skálázás: (x − μ)/σ ∈ [−1.6, 1.6]'
      : 'Normál egyenlet: θ = (XᵀX)⁻¹Xᵀy';

    drawLegendBox(ctx, [
      { color: '#1d4ed8', text: `— Polinom fokszám d = ${deg}` },
      { color: '#0f172a', text: `● ${note}` }
    ], 256);

    tel.innerHTML = `
      <span class="tel-badge">Fokszám d = ${deg}</span>
      <span class="tel-badge">RMSE = ${rmse.toFixed(3)}</span>
      <span class="tel-badge ${deg === 2 ? 'tel-good' : deg === 1 ? 'tel-bad' : 'tel-warn'}">
        ${deg === 1 ? 'Alulillesztés (lineáris)' : deg === 2 ? 'Ideális kvadratikus illeszkedés' : 'Magasabb fokú görbe (túlillesztés veszélye)'}
      </span>
    `;
  }

  return { draw };
}
