import { createViewport, drawAxesAndGrid, drawPoint, drawLegendBox } from '../math-helpers.js';

export function initT6Section9() {
  const canvas = document.getElementById('canvas-t6-s9');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t6-s9-telemetry');
  const playBtn = document.getElementById('t6-s9-play');
  const scrambleBtn = document.getElementById('t6-s9-scramble');

  const vp = createViewport(canvas.width, canvas.height, -3.5, 3.5, -2.5, 2.5);

  // British cities inspired by page 9 of the PDF (approximate relative coords)
  const cities = [
    { name: 'Inverness', x: -0.25, y: 1.95 },
    { name: 'Glasgow', x: -0.55, y: 1.15 },
    { name: 'Newcastle', x: 0.35, y: 0.90 },
    { name: 'Leeds', x: 0.20, y: 0.15 },
    { name: 'Aberystwyth', x: -1.10, y: -0.35 },
    { name: 'Norwich', x: 1.30, y: -0.45 },
    { name: 'London', x: 0.70, y: -1.10 },
    { name: 'Exeter', x: -1.25, y: -1.45 }
  ];

  const n = cities.length;
  // Precompute pairwise target distances delta_ij (with mild non-Euclidean road factor)
  const delta = Array.from({ length: n }, () => new Float64Array(n));
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const d = Math.hypot(cities[i].x - cities[j].x, cities[i].y - cities[j].y);
      const jitter = 1 + 0.04 * Math.sin(i * 3 + j * 5);
      delta[i][j] = delta[j][i] = d * jitter;
    }
  }

  let pos = [];
  let iter = 0;
  let playing = true;
  let timer = 0;

  function scramble() {
    iter = 0;
    pos = cities.map((_, i) => [
      Math.cos(i * 2.1 + 0.4) * 2.1,
      Math.sin(i * 1.7 + 1.1) * 1.6
    ]);
  }
  scramble();

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  scrambleBtn.addEventListener('click', () => {
    scramble();
    playing = true;
    playBtn.textContent = 'Szünet';
  });

  function computeStress() {
    let num = 0, den = 0;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const d = Math.hypot(pos[i][0] - pos[j][0], pos[i][1] - pos[j][1]);
        num += (d - delta[i][j]) ** 2;
        den += delta[i][j] ** 2;
      }
    }
    return Math.sqrt(num / (den || 1));
  }

  function stepSMACOF() {
    if (iter >= 180) return;
    iter++;
    // Classic SMACOF majorization update
    const next = Array.from({ length: n }, () => [0, 0]);
    for (let i = 0; i < n; i++) {
      let sx = 0, sy = 0;
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const dx = pos[i][0] - pos[j][0];
        const dy = pos[i][1] - pos[j][1];
        const d = Math.hypot(dx, dy);
        if (d > 1e-6) {
          const factor = delta[i][j] / d;
          sx += pos[j][0] + factor * dx;
          sy += pos[j][1] + factor * dy;
        } else {
          sx += pos[j][0];
          sy += pos[j][1];
        }
      }
      next[i][0] = sx / (n - 1);
      next[i][1] = sy / (n - 1);
    }

    // Center centroid to (0,0)
    const cx = next.reduce((s, p) => s + p[0], 0) / n;
    const cy = next.reduce((s, p) => s + p[1], 0) / n;
    for (let i = 0; i < n; i++) {
      pos[i][0] += (next[i][0] - cx - pos[i][0]) * 0.45;
      pos[i][1] += (next[i][1] - cy - pos[i][1]) * 0.45;
    }
  }

  function draw(dt) {
    if (playing) {
      timer += dt;
      while (timer >= 0.045) {
        timer -= 0.045;
        stepSMACOF();
      }
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawAxesAndGrid(ctx, vp);

    // Draw subtle pairwise distance edges to London / Glasgow for visual clarity
    ctx.save();
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const d = Math.hypot(pos[i][0] - pos[j][0], pos[i][1] - pos[j][1]);
        const err = Math.abs(d - delta[i][j]);
        const [x1, y1] = vp.toPx(pos[i][0], pos[i][1]);
        const [x2, y2] = vp.toPx(pos[j][0], pos[j][1]);
        ctx.strokeStyle = err < 0.15 ? 'rgba(21, 128, 61, 0.18)' : 'rgba(220, 38, 38, 0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }
    ctx.restore();

    for (let i = 0; i < n; i++) {
      const [px, py] = vp.toPx(pos[i][0], pos[i][1]);
      drawPoint(ctx, px, py, '#1d4ed8', 5.5, cities[i].name);
    }

    const stress = computeStress();
    drawLegendBox(ctx, [
      { color: '#1d4ed8', text: '● Brit nagyvárosok rekonstruált helyzete' },
      { color: '#15803d', text: '— Zöld élek: pontosan illeszkedő távolságok' }
    ], 266);

    tel.innerHTML = `
      <span class="tel-badge">SMACOF iteráció: ${iter}</span>
      <span class="tel-badge">Párok száma: ${n * (n - 1) / 2}</span>
      <span class="tel-badge ${stress < 0.08 ? 'tel-good' : 'tel-warn'}">Stressz = ${stress.toFixed(4)}</span>
    `;
  }

  return { draw };
}
