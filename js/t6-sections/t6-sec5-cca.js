import { createViewport, drawAxesAndGrid, drawArrow, drawPoint } from '../math-helpers.js';

export function initT6Section5() {
  const canvas = document.getElementById('canvas-t6-s5');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t6-s5-telemetry');
  const playBtn = document.getElementById('t6-s5-play');
  const optBtn = document.getElementById('t6-s5-opt');
  const gSlider = document.getElementById('t6-s5-g');
  const hSlider = document.getElementById('t6-s5-h');

  // Generate coupled dataset X (2D) and Y (2D) sharing a strong latent signal along 35° (X) and -50° (Y)
  const N = 36;
  const X = [];
  const Y = [];
  const optG = 35;
  const optH = -50;
  const gRadOpt = (optG * Math.PI) / 180;
  const hRadOpt = (optH * Math.PI) / 180;

  for (let i = 0; i < N; i++) {
    const t = ((i / (N - 1)) - 0.5) * 2.4;
    const n1 = Math.sin(i * 1.9) * 0.48;
    const n2 = Math.cos(i * 2.7) * 0.48;
    const n3 = Math.sin(i * 3.1) * 0.16;
    const x1 = t * Math.cos(gRadOpt) - n1 * Math.sin(gRadOpt);
    const x2 = t * Math.sin(gRadOpt) + n1 * Math.cos(gRadOpt);
    const y1 = (t + n3) * Math.cos(hRadOpt) - n2 * Math.sin(hRadOpt);
    const y2 = (t + n3) * Math.sin(hRadOpt) + n2 * Math.cos(hRadOpt);
    X.push([x1, x2]);
    Y.push([y1, y2]);
  }

  let angG = parseFloat(gSlider.value);
  let angH = parseFloat(hSlider.value);
  let playing = true;

  gSlider.addEventListener('input', () => {
    playing = false;
    playBtn.textContent = 'Indítás';
    angG = parseFloat(gSlider.value);
  });
  hSlider.addEventListener('input', () => {
    playing = false;
    playBtn.textContent = 'Indítás';
    angH = parseFloat(hSlider.value);
  });

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  optBtn.addEventListener('click', () => {
    playing = false;
    playBtn.textContent = 'Indítás';
    angG = optG;
    angH = optH;
    gSlider.value = angG;
    hSlider.value = angH;
  });

  function drawSubPanel(x0, y0, w, h, title, pts, vecAngDeg, color) {
    ctx.save();
    ctx.translate(x0, y0);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#cbd5e1';
    ctx.strokeRect(0, 0, w, h);

    const vp = createViewport(w, h, -1.8, 1.8, -1.8, 1.8);
    drawAxesAndGrid(ctx, vp);

    const rad = (vecAngDeg * Math.PI) / 180;
    const gx = Math.cos(rad);
    const gy = Math.sin(rad);

    for (const [px, py] of pts) {
      const [cx, cy] = vp.toPx(px, py);
      drawPoint(ctx, cx, cy, '#475569', 3.2);
    }

    const [ox, oy] = vp.toPx(0, 0);
    const [ax, ay] = vp.toPx(gx * 1.4, gy * 1.4);
    drawArrow(ctx, ox, oy, ax, ay, color, 2.6, 8);

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 12px -apple-system, sans-serif';
    ctx.fillText(title, 8, 18);
    ctx.restore();
  }

  function computeCorr(gDeg, hDeg) {
    const gr = (gDeg * Math.PI) / 180;
    const hr = (hDeg * Math.PI) / 180;
    const u = X.map(([x1, x2]) => x1 * Math.cos(gr) + x2 * Math.sin(gr));
    const v = Y.map(([y1, y2]) => y1 * Math.cos(hr) + y2 * Math.sin(hr));
    const mu = u.reduce((a, b) => a + b, 0) / N;
    const mv = v.reduce((a, b) => a + b, 0) / N;
    let num = 0, du = 0, dv = 0;
    for (let i = 0; i < N; i++) {
      const a = u[i] - mu;
      const b = v[i] - mv;
      num += a * b;
      du += a * a;
      dv += b * b;
    }
    const corr = num / (Math.sqrt(du * dv) || 1);
    return { u, v, corr };
  }

  function draw(dt) {
    if (playing) {
      // Smoothly move toward optimal CCA angles, or cycle gently
      angG += (optG - angG) * Math.min(1, dt * 1.4);
      angH += (optH - angH) * Math.min(1, dt * 1.4);
      if (Math.abs(angG - optG) < 0.2 && Math.abs(angH - optH) < 0.2) {
        playing = false;
        playBtn.textContent = 'Indítás';
      }
      gSlider.value = angG.toFixed(1);
      hSlider.value = angH.toFixed(1);
    }

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawSubPanel(8, 12, 186, 336, 'X tér (g irány)', X, angG, '#1d4ed8');
    drawSubPanel(204, 12, 186, 336, 'Y tér (h irány)', Y, angH, '#15803d');

    // Right panel: scatter of (U = g^T X, V = h^T Y)
    const { u, v, corr } = computeCorr(angG, angH);
    ctx.save();
    ctx.translate(400, 12);
    const rw = 192, rh = 336;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, rw, rh);
    ctx.strokeStyle = '#cbd5e1';
    ctx.strokeRect(0, 0, rw, rh);

    const vp3 = createViewport(rw, rh, -1.7, 1.7, -1.7, 1.7);
    drawAxesAndGrid(ctx, vp3);

    for (let i = 0; i < N; i++) {
      const [px, py] = vp3.toPx(u[i], v[i]);
      drawPoint(ctx, px, py, '#b45309', 3.4);
    }

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 12px -apple-system, sans-serif';
    ctx.fillText('Kanonikus (U, V)', 8, 18);
    ctx.restore();

    const absCorr = Math.abs(corr);
    const badge = absCorr > 0.9 ? 'tel-good' : absCorr > 0.5 ? 'tel-warn' : 'tel-bad';
    tel.innerHTML = `
      <span class="tel-badge">g szöge = ${angG.toFixed(0)}°</span>
      <span class="tel-badge">h szöge = ${angH.toFixed(0)}°</span>
      <span class="tel-badge ${badge}">Corr(gᵀX, hᵀY) = ${corr.toFixed(3)}</span>
    `;
  }

  return { draw };
}
