import {
  createViewport,
  renderContourBackground,
  drawPoint,
  drawTrail,
  drawLegendBox,
  getCanvasPointerPos
} from '../math-helpers.js';

export function initSection7() {
  const canvas = document.getElementById('canvas-s7');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('s7-telemetry');
  const playBtn = document.getElementById('s7-play');
  const resetBtn = document.getElementById('s7-reset');

  const vp = createViewport(canvas.width, canvas.height, -2.6, 2.6, -1.6, 1.6);

  const A = [
    [4.2, -2.8],
    [-2.8, 2.3]
  ];
  const matVec = (v) => [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]];
  const dot = (u, v) => u[0] * v[0] + u[1] * v[1];
  const fn = (x, y) => 0.5 * (A[0][0] * x * x + 2 * A[0][1] * x * y + A[1][1] * y * y);

  const bg = renderContourBackground(vp, fn, { levels: 18, logScale: true });

  let startPt = [-2.05, 0.95];
  let sdTrail = [];
  let cgTrail = [];
  let sdIdx = 1;
  let cgIdx = 1;
  let conjCheck = 0;
  let playing = true;
  let timer = 0;

  function computePaths() {
    sdTrail = [[...startPt]];
    let x = [...startPt];
    for (let k = 0; k < 35; k++) {
      const Ax = matVec(x);
      const r = [-Ax[0], -Ax[1]];
      const rTr = dot(r, r);
      if (Math.sqrt(rTr) < 1e-3) break;
      const Ar = matVec(r);
      const alpha = rTr / dot(r, Ar);
      x = [x[0] + alpha * r[0], x[1] + alpha * r[1]];
      sdTrail.push([...x]);
    }

    cgTrail = [[...startPt]];
    let xc = [...startPt];
    let rc = matVec(xc).map((v) => -v);
    let pc = [...rc];
    const pHistory = [];
    for (let k = 0; k < 4; k++) {
      const rTr = dot(rc, rc);
      if (Math.sqrt(rTr) < 1e-4) break;
      pHistory.push([...pc]);
      const Ap = matVec(pc);
      const alpha = rTr / dot(pc, Ap);
      xc = [xc[0] + alpha * pc[0], xc[1] + alpha * pc[1]];
      cgTrail.push([...xc]);
      const rNext = [rc[0] - alpha * Ap[0], rc[1] - alpha * Ap[1]];
      const beta = dot(rNext, rNext) / rTr;
      pc = [rNext[0] + beta * pc[0], rNext[1] + beta * pc[1]];
      rc = rNext;
    }

    if (pHistory.length >= 2) {
      const Ap1 = matVec(pHistory[1]);
      conjCheck = dot(pHistory[0], Ap1);
    } else {
      conjCheck = 0;
    }

    sdIdx = 1;
    cgIdx = 1;
    timer = 0;
  }

  computePaths();

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  resetBtn.addEventListener('click', () => {
    computePaths();
    playing = true;
    playBtn.textContent = 'Szünet';
  });

  canvas.addEventListener('pointerdown', (e) => {
    const [px, py] = getCanvasPointerPos(canvas, e);
    startPt = vp.toWorld(px, py);
    computePaths();
    playing = true;
    playBtn.textContent = 'Szünet';
  });

  function draw(dt) {
    if (playing) {
      timer += dt;
      if (timer >= 0.45) {
        timer = 0;
        if (sdIdx < sdTrail.length) sdIdx++;
        if (cgIdx < cgTrail.length) cgIdx++;
      }
    }

    ctx.drawImage(bg, 0, 0);

    const [ox, oy] = vp.toPx(0, 0);
    drawPoint(ctx, ox, oy, '#0f172a', 5.5, 'Pontos megoldás x*');

    const sdSlice = sdTrail.slice(0, sdIdx);
    drawTrail(ctx, vp, sdSlice, '#dc2626', 2.0, true);
    if (sdSlice.length) {
      const last = sdSlice[sdSlice.length - 1];
      const [px, py] = vp.toPx(last[0], last[1]);
      drawPoint(ctx, px, py, '#dc2626', 5);
    }

    const cgSlice = cgTrail.slice(0, cgIdx);
    drawTrail(ctx, vp, cgSlice, '#15803d', 2.8, true);
    if (cgSlice.length) {
      const last = cgSlice[cgSlice.length - 1];
      const [px, py] = vp.toPx(last[0], last[1]);
      drawPoint(ctx, px, py, '#15803d', 6);
    }

    drawLegendBox(ctx, [
      { color: '#dc2626', text: '— Sima gradiens (merőleges cikcakk)' },
      { color: '#15803d', text: '— Konjugált gradiens (max n=2 lépés)' }
    ], 246);

    const cgSteps = Math.max(0, cgSlice.length - 1);
    const sdSteps = Math.max(0, sdSlice.length - 1);
    tel.innerHTML = `
      <span class="tel-badge tel-bad">Sima gradiens: ${sdSteps} lépés</span>
      <span class="tel-badge tel-good">Konjugált gradiens: ${cgSteps} / 2 lépés</span>
      <span class="tel-badge">p₀ᵀ A p₁ = ${conjCheck.toFixed(6)}</span>
    `;
  }

  return { draw };
}
