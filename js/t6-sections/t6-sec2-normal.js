import { createViewport, drawAxesAndGrid, drawPoint, drawLegendBox, getCanvasPointerPos } from '../math-helpers.js';

export function initT6Section2() {
  const canvas = document.getElementById('canvas-t6-s2');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t6-s2-telemetry');
  const rhoSlider = document.getElementById('t6-s2-rho');
  const rhoVal = document.getElementById('t6-s2-rho-val');
  const playBtn = document.getElementById('t6-s2-play');
  const resetBtn = document.getElementById('t6-s2-reset');

  const vp = createViewport(canvas.width, canvas.height, -3.5, 3.5, -2.2, 2.2);

  let rho = parseFloat(rhoSlider.value);
  const s1 = 1.15;
  const s2 = 0.72;
  let samples = [];
  let testPt = [1.55, 0.95];
  let playing = true;
  let timer = 0;

  function randn() {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }

  function addSample() {
    if (samples.length >= 160) samples.shift();
    const z1 = randn();
    const z2 = randn();
    const x = s1 * z1;
    const y = s2 * (rho * z1 + Math.sqrt(Math.max(0.01, 1 - rho * rho)) * z2);
    samples.push([x, y]);
  }

  for (let i = 0; i < 65; i++) addSample();

  rhoSlider.addEventListener('input', () => {
    rho = parseFloat(rhoSlider.value);
    rhoVal.textContent = rho.toFixed(2);
    samples = [];
    for (let i = 0; i < 65; i++) addSample();
  });

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  resetBtn.addEventListener('click', () => {
    samples = [];
    for (let i = 0; i < 40; i++) addSample();
    testPt = [1.55, 0.95];
  });

  canvas.addEventListener('pointerdown', (e) => {
    const [px, py] = getCanvasPointerPos(canvas, e);
    testPt = vp.toWorld(px, py);
  });

  function mahalanobisSq(x, y) {
    const u = x / s1;
    const v = y / s2;
    return (u * u - 2 * rho * u * v + v * v) / Math.max(0.02, 1 - rho * rho);
  }

  function drawEllipseLevel(c2, color, dash = []) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.setLineDash(dash);
    ctx.beginPath();
    const detFactor = Math.sqrt(Math.max(0.02, 1 - rho * rho));
    for (let i = 0; i <= 90; i++) {
      const th = (i / 90) * Math.PI * 2;
      const z1 = Math.sqrt(c2) * Math.cos(th);
      const z2 = Math.sqrt(c2) * Math.sin(th);
      const x = s1 * z1;
      const y = s2 * (rho * z1 + detFactor * z2);
      const [px, py] = vp.toPx(x, y);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  function draw(dt) {
    if (playing) {
      timer += dt;
      if (timer >= 0.14) {
        timer = 0;
        addSample();
      }
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawAxesAndGrid(ctx, vp);

    // 1σ, 2σ, 3σ Mahalanobis contours
    drawEllipseLevel(1, 'rgba(29, 78, 216, 0.85)');
    drawEllipseLevel(4, 'rgba(29, 78, 216, 0.48)', [6, 4]);
    drawEllipseLevel(9, 'rgba(29, 78, 216, 0.28)', [3, 4]);

    // Samples
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    for (const [x, y] of samples) {
      const [px, py] = vp.toPx(x, y);
      ctx.beginPath();
      ctx.arc(px, py, 2.7, 0, Math.PI * 2);
      ctx.fill();
    }

    const [mx, my] = vp.toPx(0, 0);
    drawPoint(ctx, mx, my, '#15803d', 5.5, 'μ = (0,0)');

    const [tx, ty] = vp.toPx(testPt[0], testPt[1]);
    drawPoint(ctx, tx, ty, '#dc2626', 6.5, 'x (kattints bárhová)');

    drawLegendBox(ctx, [
      { color: '#1d4ed8', text: '— 1σ, 2σ, 3σ Mahalanobis-ellipszisek' },
      { color: '#dc2626', text: '● Vizsgált pont x (kattintással mozgatható)' }
    ], 256);

    const m2 = mahalanobisSq(testPt[0], testPt[1]);
    const mDist = Math.sqrt(m2);
    const eDist = Math.hypot(testPt[0], testPt[1]);
    const status = mDist <= 2.0 ? 'tel-good' : mDist <= 3.0 ? 'tel-warn' : 'tel-bad';

    tel.innerHTML = `
      <span class="tel-badge">Σ = [[${(s1 * s1).toFixed(2)}, ${(rho * s1 * s2).toFixed(2)}], [${(rho * s1 * s2).toFixed(2)}, ${(s2 * s2).toFixed(2)}]]</span>
      <span class="tel-badge">Euklideszi ‖x−μ‖ = ${eDist.toFixed(2)}</span>
      <span class="tel-badge ${status}">Mahalanobis = ${mDist.toFixed(2)}σ</span>
    `;
  }

  return { draw };
}
