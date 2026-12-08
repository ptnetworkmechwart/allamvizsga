import { createViewport, drawAxesAndGrid, drawArrow, drawPoint, drawLegendBox } from '../math-helpers.js';

export function initT6Section4() {
  const canvas = document.getElementById('canvas-t6-s4');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t6-s4-telemetry');
  const playBtn = document.getElementById('t6-s4-play');
  const rotSlider = document.getElementById('t6-s4-rot');
  const rotVal = document.getElementById('t6-s4-rot-val');

  const vp = createViewport(canvas.width, canvas.height, -1.5, 1.5, -1.25, 1.25);

  // Two natural clusters of variables (e.g. 3 Math/Physics subjects + 3 Language/History subjects)
  // Positioned at ~34° and ~124° initially so rotating axes by ~34° (Varimax!) aligns them cleanly!
  const vars = [
    { name: 'Matematika', a: 0.76, b: 0.50, grp: '#1d4ed8' },
    { name: 'Fizika', a: 0.72, b: 0.44, grp: '#1d4ed8' },
    { name: 'Informatika', a: 0.68, b: 0.52, grp: '#1d4ed8' },
    { name: 'Irodalom', a: -0.46, b: 0.74, grp: '#15803d' },
    { name: 'Történelem', a: -0.50, b: 0.70, grp: '#15803d' },
    { name: 'Idegen nyelv', a: -0.42, b: 0.66, grp: '#15803d' }
  ];

  let angleDeg = parseFloat(rotSlider.value);
  let playing = true;
  let dir = 1;

  rotSlider.addEventListener('input', () => {
    playing = false;
    playBtn.textContent = 'Indítás';
    angleDeg = parseFloat(rotSlider.value);
    rotVal.textContent = `${angleDeg.toFixed(0)}°`;
  });

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  function draw(dt) {
    if (playing) {
      angleDeg += dt * 16 * dir;
      if (angleDeg >= 36) { angleDeg = 36; dir = -1; }
      if (angleDeg <= 0) { angleDeg = 0; dir = 1; }
      rotSlider.value = angleDeg.toFixed(1);
      rotVal.textContent = `${angleDeg.toFixed(0)}°`;
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawAxesAndGrid(ctx, vp);

    const rad = (angleDeg * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);

    // Draw rotated factor axes F1', F2'
    const [ox, oy] = vp.toPx(0, 0);
    const [f1x, f1y] = vp.toPx(c * 1.12, s * 1.12);
    const [f1nx, f1ny] = vp.toPx(-c * 1.12, -s * 1.12);
    const [f2x, f2y] = vp.toPx(-s * 1.12, c * 1.12);
    const [f2nx, f2ny] = vp.toPx(s * 1.12, -c * 1.12);

    ctx.save();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(f1nx, f1ny);
    ctx.lineTo(f1x, f1y);
    ctx.moveTo(f2nx, f2ny);
    ctx.lineTo(f2x, f2y);
    ctx.stroke();
    ctx.restore();

    drawArrow(ctx, ox, oy, f1x, f1y, '#b45309', 2.4, 8);
    drawArrow(ctx, ox, oy, f2x, f2y, '#b45309', 2.4, 8);
    ctx.save();
    ctx.font = '700 12px -apple-system, sans-serif';
    ctx.fillStyle = '#b45309';
    ctx.fillText("F₁' (Reál)", f1x + 6, f1y + 4);
    ctx.fillText("F₂' (Humán)", f2x + 6, f2y - 4);
    ctx.restore();

    // Compute rotated loadings & Varimax simplicity criterion
    let varimaxSum = 0;
    let avgCross = 0;
    for (const v of vars) {
      const [px, py] = vp.toPx(v.a, v.b);
      drawArrow(ctx, ox, oy, px, py, v.grp, 2.0, 7);
      drawPoint(ctx, px, py, v.grp, 4.8, v.name);

      // Coordinates in rotated basis
      const l1 = v.a * c + v.b * s;
      const l2 = -v.a * s + v.b * c;
      varimaxSum += l1 ** 4 + l2 ** 4;
      avgCross += Math.min(Math.abs(l1), Math.abs(l2));
    }
    avgCross /= vars.length;

    drawLegendBox(ctx, [
      { color: '#1d4ed8', text: '→ Reál tárgyak (faktor-súlyvektorok)' },
      { color: '#15803d', text: '→ Humán tárgyak (faktor-súlyvektorok)' },
      { color: '#b45309', text: '--- Forgatott faktortengelyek (Varimax)' }
    ], 252);

    const aligned = avgCross < 0.14;
    tel.innerHTML = `
      <span class="tel-badge">Forgatás szöge θ = ${angleDeg.toFixed(0)}°</span>
      <span class="tel-badge">Kereszt-terhelés átlaga = ${avgCross.toFixed(3)}</span>
      <span class="tel-badge ${aligned ? 'tel-good' : 'tel-warn'}">${aligned ? 'Tiszta Varimax-struktúra!' : 'Forgasd ~34° felé az értelmezhetőséghez'}</span>
    `;
  }

  return { draw };
}
