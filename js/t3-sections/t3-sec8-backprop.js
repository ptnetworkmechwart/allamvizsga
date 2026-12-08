import { drawArrow, drawPoint } from '../math-helpers.js';

export function initT3Section8() {
  const canvas = document.getElementById('canvas-t3-s8');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t3-s8-telemetry');
  const playBtn = document.getElementById('t3-s8-play');
  const stepBtn = document.getElementById('t3-s8-step');
  const resetBtn = document.getElementById('t3-s8-reset');

  // Simple 1 -> 1 -> 1 chain: x=1.0 -> w1 -> sig(z1)=a1 -> w2 -> sig(z2)=yHat -> Loss = 0.5*(yHat - target)^2
  const x = 1.0;
  const target = 1.0;
  let w1 = 0.4;
  let w2 = -0.6;
  let stepCount = 0;
  let phase = 'forward'; // 'forward' or 'backward'
  let timer = 0;
  let playing = true;

  const sig = (z) => 1 / (1 + Math.exp(-z));

  function forward() {
    const z1 = w1 * x;
    const a1 = sig(z1);
    const z2 = w2 * a1;
    const yHat = sig(z2);
    const loss = 0.5 * (yHat - target) ** 2;
    return { z1, a1, z2, yHat, loss };
  }

  function stepBackprop() {
    const { a1, yHat } = forward();
    const dL_dyHat = yHat - target;
    const dL_dz2 = dL_dyHat * yHat * (1 - yHat);
    const dL_dw2 = dL_dz2 * a1;
    const dL_da1 = dL_dz2 * w2;
    const dL_dz1 = dL_da1 * a1 * (1 - a1);
    const dL_dw1 = dL_dz1 * x;

    const lr = 0.85;
    w1 -= lr * dL_dw1;
    w2 -= lr * dL_dw2;
    stepCount++;
    return { dL_dw1, dL_dw2 };
  }

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  stepBtn.addEventListener('click', () => {
    playing = false;
    playBtn.textContent = 'Indítás';
    if (phase === 'forward') phase = 'backward';
    else {
      stepBackprop();
      phase = 'forward';
    }
  });

  resetBtn.addEventListener('click', () => {
    w1 = 0.4;
    w2 = -0.6;
    stepCount = 0;
    phase = 'forward';
    timer = 0;
    playing = true;
    playBtn.textContent = 'Szünet';
  });

  function draw(dt) {
    if (playing) {
      timer += dt;
      if (timer >= 0.65) {
        timer = 0;
        if (phase === 'forward') {
          phase = 'backward';
        } else {
          stepBackprop();
          phase = 'forward';
        }
      }
    }

    const { a1, yHat, loss } = forward();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const nodes = [
      { x: 95, y: 170, lbl: 'Bemenet x', val: x.toFixed(2), col: '#1d4ed8' },
      { x: 245, y: 170, lbl: 'Rejtett a₁', val: a1.toFixed(2), col: '#475569' },
      { x: 395, y: 170, lbl: 'Kimenet ŷ', val: yHat.toFixed(2), col: '#15803d' },
      { x: 525, y: 170, lbl: 'Hiba L (cél=1)', val: loss.toFixed(3), col: '#dc2626' }
    ];

    // Forward arrows (top arc) & Backward arrows (bottom arc)
    const isFwd = phase === 'forward';
    for (let i = 0; i < 3; i++) {
      const a = nodes[i], b = nodes[i + 1];
      drawArrow(ctx, a.x + 24, a.y - 16, b.x - 24, b.y - 16, isFwd ? '#1d4ed8' : '#cbd5e1', isFwd ? 2.6 : 1.4, 8);
      if (i < 2) {
        drawArrow(ctx, b.x - 24, b.y + 18, a.x + 24, a.y + 18, !isFwd ? '#dc2626' : '#cbd5e1', !isFwd ? 2.6 : 1.4, 8);
      }
    }

    // Weight labels on edges
    ctx.font = '700 12px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.fillText(`w₁ = ${w1.toFixed(2)}`, 170, 134);
    ctx.fillText(`w₂ = ${w2.toFixed(2)}`, 320, 134);
    ctx.fillStyle = isFwd ? '#1d4ed8' : '#dc2626';
    ctx.fillText(
      isFwd ? '1. Előrehaladás (Forward): predikció számítása →' : '← 2. Visszaterjesztés (Backprop): gradiensek visszaosztása és súlyfrissítés',
      canvas.width / 2,
      42
    );

    // Draw nodes
    for (const n of nodes) {
      drawPoint(ctx, n.x, n.y, n.col, 22);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 12px ui-monospace, monospace';
      ctx.fillText(n.val, n.x, n.y + 4);
      ctx.fillStyle = '#0f172a';
      ctx.font = '600 11.5px -apple-system, sans-serif';
      ctx.fillText(n.lbl, n.x, n.y + 42);
    }
    ctx.textAlign = 'left';

    // Loss bar at bottom
    const barW = 460;
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(70, 275, barW, 18);
    ctx.fillStyle = loss < 0.02 ? '#15803d' : '#dc2626';
    ctx.fillRect(70, 275, Math.min(barW, barW * (loss / 0.25)), 18);
    ctx.strokeStyle = '#cbd5e1';
    ctx.strokeRect(70, 275, barW, 18);
    ctx.fillStyle = '#475569';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(`Veszteség L = ½(ŷ − 1)² = ${loss.toFixed(4)}`, 70, 312);

    tel.innerHTML = `
      <span class="tel-badge">Iteráció: ${stepCount}</span>
      <span class="tel-badge">ŷ = ${yHat.toFixed(3)} (cél: 1.000)</span>
      <span class="tel-badge ${loss < 0.02 ? 'tel-good' : 'tel-warn'}">L = ${loss.toFixed(4)}</span>
    `;
  }

  return { draw };
}
