import {
  createViewport,
  renderContourBackground,
  drawPoint,
  drawTrail
} from '../math-helpers.js';

export function initSection9() {
  const canvas = document.getElementById('canvas-s9');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('s9-telemetry');
  const playBtn = document.getElementById('s9-play');
  const resetBtn = document.getElementById('s9-reset');
  const modeBtns = document.querySelectorAll('[data-s9-mode]');

  const vp = createViewport(canvas.width, canvas.height, -3.0, 3.0, -1.8, 1.8);

  const fn = (x, y) => {
    const bowl = 0.16 * ((x + 0.5) ** 2 + (y + 0.2) ** 2);
    const globalDip = -1.65 * Math.exp(-((x + 1.25) ** 2 + (y + 0.7) ** 2) / 0.42);
    const localTrap1 = -1.05 * Math.exp(-((x - 1.55) ** 2 + (y - 0.65) ** 2) / 0.38);
    const localTrap2 = -0.85 * Math.exp(-((x - 0.5) ** 2 + (y + 0.9) ** 2) / 0.35);
    const ripples = 0.25 * Math.sin(2.5 * x) * Math.cos(2.5 * y);
    return bowl + globalDip + localTrap1 + localTrap2 + ripples + 2.0;
  };

  const bg = renderContourBackground(vp, fn, { levels: 20 });

  let mode = 'sa';
  let playing = true;
  let timer = 0;

  let saCur = [1.55, 0.65];
  let saBest = [1.55, 0.65];
  let saBestVal = fn(1.55, 0.65);
  let saTemp = 1.4;
  let saTrail = [[1.55, 0.65]];
  let saUphillAccepted = 0;
  let saStep = 0;

  let psoParticles = [];
  let psoGBest = [0, 0];
  let psoGBestVal = Infinity;
  let psoIter = 0;

  let samples = [];
  let randBest = [1.55, 0.65];
  let randBestVal = fn(1.55, 0.65);
  let mcSum = 0;

  const clampPt = (x, y) => [
    Math.max(-2.85, Math.min(2.85, x)),
    Math.max(-1.68, Math.min(1.68, y))
  ];

  function reset() {
    timer = 0;
    saCur = [1.55, 0.65];
    saBest = [1.55, 0.65];
    saBestVal = fn(1.55, 0.65);
    saTemp = 1.5;
    saTrail = [[...saCur]];
    saUphillAccepted = 0;
    saStep = 0;

    psoParticles = [];
    psoGBestVal = Infinity;
    psoIter = 0;
    for (let i = 0; i < 24; i++) {
      const x = -2.7 + Math.random() * 5.4;
      const y = -1.6 + Math.random() * 3.2;
      const val = fn(x, y);
      const p = {
        x,
        y,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        px: x,
        py: y,
        pVal: val
      };
      if (val < psoGBestVal) {
        psoGBestVal = val;
        psoGBest = [x, y];
      }
      psoParticles.push(p);
    }

    samples = [];
    randBest = [1.55, 0.65];
    randBestVal = fn(1.55, 0.65);
    mcSum = 0;
  }

  reset();

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      mode = btn.dataset.s9Mode;
      reset();
    });
  });

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  resetBtn.addEventListener('click', () => {
    reset();
    playing = true;
    playBtn.textContent = 'Szünet';
  });

  function stepMode() {
    if (mode === 'sa') {
      if (saStep >= 220) return;
      saStep++;
      const stepScale = 0.45 + 0.65 * (saTemp / 1.5);
      const [nx, ny] = clampPt(
        saCur[0] + (Math.random() - 0.5) * 2.2 * stepScale,
        saCur[1] + (Math.random() - 0.5) * 1.8 * stepScale
      );
      const curVal = fn(saCur[0], saCur[1]);
      const newVal = fn(nx, ny);
      const dE = newVal - curVal;
      if (dE < 0 || Math.random() < Math.exp(-dE / Math.max(0.02, saTemp))) {
        if (dE > 0) saUphillAccepted++;
        saCur = [nx, ny];
        saTrail.push([nx, ny]);
        if (saTrail.length > 55) saTrail.shift();
        if (newVal < saBestVal) {
          saBestVal = newVal;
          saBest = [nx, ny];
        }
      }
      saTemp *= 0.978;
    } else if (mode === 'pso') {
      if (psoIter >= 120) return;
      psoIter++;
      const w = 0.72, c1 = 1.35, c2 = 1.65;
      for (const p of psoParticles) {
        const r1 = Math.random(), r2 = Math.random();
        p.vx = w * p.vx + c1 * r1 * (p.px - p.x) + c2 * r2 * (psoGBest[0] - p.x);
        p.vy = w * p.vy + c1 * r1 * (p.py - p.y) + c2 * r2 * (psoGBest[1] - p.y);
        p.vx = Math.max(-0.55, Math.min(0.55, p.vx));
        p.vy = Math.max(-0.55, Math.min(0.55, p.vy));
        const [nx, ny] = clampPt(p.x + p.vx, p.y + p.vy);
        p.x = nx;
        p.y = ny;
        const val = fn(nx, ny);
        if (val < p.pVal) {
          p.pVal = val;
          p.px = nx;
          p.py = ny;
        }
        if (val < psoGBestVal) {
          psoGBestVal = val;
          psoGBest = [nx, ny];
        }
      }
    } else if (mode === 'random') {
      if (samples.length >= 220) return;
      const local = samples.length > 15 && Math.random() < 0.6;
      const [rx, ry] = local
        ? clampPt(randBest[0] + (Math.random() - 0.5) * 1.1, randBest[1] + (Math.random() - 0.5) * 0.9)
        : [-2.8 + Math.random() * 5.6, -1.65 + Math.random() * 3.3];
      const val = fn(rx, ry);
      const isBest = val < randBestVal;
      if (isBest) {
        randBestVal = val;
        randBest = [rx, ry];
      }
      samples.push({ x: rx, y: ry, val, isBest });
    } else if (mode === 'mc') {
      if (samples.length >= 350) return;
      for (let i = 0; i < 3; i++) {
        const rx = -2.8 + Math.random() * 5.6;
        const ry = -1.65 + Math.random() * 3.3;
        const val = fn(rx, ry);
        mcSum += val;
        if (val < randBestVal) {
          randBestVal = val;
          randBest = [rx, ry];
        }
        samples.push({ x: rx, y: ry, val });
      }
    }
  }

  function draw(dt) {
    if (playing) {
      timer += dt;
      const interval = mode === 'pso' ? 0.08 : 0.055;
      while (timer >= interval) {
        timer -= interval;
        stepMode();
      }
    }

    ctx.drawImage(bg, 0, 0);

    const [gx, gy] = vp.toPx(-1.25, -0.7);
    drawPoint(ctx, gx, gy, '#15803d', 5.5, 'Globális min');
    const [lx, ly] = vp.toPx(1.55, 0.65);
    drawPoint(ctx, lx, ly, '#dc2626', 4.5, 'Lokális csapda');

    if (mode === 'sa') {
      drawTrail(ctx, vp, saTrail, 'rgba(180, 83, 9, 0.72)', 1.8, false);
      const [bx, by] = vp.toPx(saBest[0], saBest[1]);
      drawPoint(ctx, bx, by, '#1d4ed8', 5, 'Legjobb');
      const [cx, cy] = vp.toPx(saCur[0], saCur[1]);
      drawPoint(ctx, cx, cy, '#0f172a', 6, 'Aktuális');

      tel.innerHTML = `
        <span class="tel-badge">Lépés: ${saStep}</span>
        <span class="tel-badge tel-warn">Hőmérséklet T = ${saTemp.toFixed(3)}</span>
        <span class="tel-badge">Felfelé ugrások: ${saUphillAccepted}</span>
        <span class="tel-badge tel-good">Legjobb f = ${saBestVal.toFixed(3)}</span>
      `;
    } else if (mode === 'pso') {
      for (const p of psoParticles) {
        const [px, py] = vp.toPx(p.x, p.y);
        drawPoint(ctx, px, py, '#1d4ed8', 4.2);
      }
      const [gbx, gby] = vp.toPx(psoGBest[0], psoGBest[1]);
      drawPoint(ctx, gbx, gby, '#0f172a', 6.5, 'gBest');

      tel.innerHTML = `
        <span class="tel-badge">Iteráció: ${psoIter}</span>
        <span class="tel-badge">Részecskék: ${psoParticles.length}</span>
        <span class="tel-badge tel-good">Raj legjobb (gBest): f = ${psoGBestVal.toFixed(3)}</span>
      `;
    } else if (mode === 'random') {
      for (const s of samples) {
        const [px, py] = vp.toPx(s.x, s.y);
        ctx.fillStyle = s.isBest ? '#b45309' : 'rgba(15, 23, 42, 0.35)';
        ctx.beginPath();
        ctx.arc(px, py, s.isBest ? 4.5 : 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      const [bx, by] = vp.toPx(randBest[0], randBest[1]);
      drawPoint(ctx, bx, by, '#0f172a', 6, 'Legjobb');

      tel.innerHTML = `
        <span class="tel-badge">Minták: ${samples.length}</span>
        <span class="tel-badge tel-good">Eddigi legjobb f = ${randBestVal.toFixed(3)}</span>
      `;
    } else {
      for (const s of samples) {
        const [px, py] = vp.toPx(s.x, s.y);
        ctx.fillStyle = s.val < 1.2 ? 'rgba(21, 128, 61, 0.72)' : 'rgba(29, 78, 216, 0.38)';
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      const meanVal = samples.length ? mcSum / samples.length : 0;
      tel.innerHTML = `
        <span class="tel-badge">Monte Carlo minták N = ${samples.length}</span>
        <span class="tel-badge">Becsült E[f(x)] = ${meanVal.toFixed(3)}</span>
        <span class="tel-badge tel-good">Min minta = ${randBestVal.toFixed(3)}</span>
      `;
    }
  }

  return { draw };
}
