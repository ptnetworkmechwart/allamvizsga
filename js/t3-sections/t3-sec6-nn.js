import { drawPoint } from '../math-helpers.js';

export function initT3Section6() {
  const canvas = document.getElementById('canvas-t3-s6');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t3-s6-telemetry');
  const dropoutBtn = document.getElementById('t3-s6-dropout');
  const playBtn = document.getElementById('t3-s6-play');

  let dropoutOn = false;
  let playing = true;
  let phase = 0;

  const layers = [
    { x: 95, n: 3, lbl: 'Bemeneti réteg', col: '#1d4ed8' },
    { x: 245, n: 4, lbl: '1. Rejtett réteg', col: '#475569' },
    { x: 395, n: 4, lbl: '2. Rejtett réteg', col: '#475569' },
    { x: 520, n: 2, lbl: 'Kimeneti réteg', col: '#15803d' }
  ];

  const dropped = new Set(['1-1', '1-3', '2-0']);

  dropoutBtn.addEventListener('click', () => {
    dropoutOn = !dropoutOn;
    dropoutBtn.classList.toggle('active', dropoutOn);
    dropoutBtn.textContent = dropoutOn ? 'Dropout: Be' : 'Dropout: Ki';
  });

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  function nodePos(lIdx, i, count) {
    const span = 210;
    const top = 165 - ((count - 1) * (span / 3)) / 2;
    return [layers[lIdx].x, top + i * (span / 3)];
  }

  function draw(dt) {
    if (playing) phase = (phase + dt * 0.65) % 1;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw bias nodes (+1) feeding hidden & output layers
    const biases = [
      { lTarget: 1, bx: 175, by: 36 },
      { lTarget: 2, bx: 325, by: 36 },
      { lTarget: 3, bx: 460, by: 36 }
    ];

    for (let l = 0; l < layers.length - 1; l++) {
      for (let i = 0; i < layers[l].n; i++) {
        const offA = dropoutOn && dropped.has(`${l}-${i}`);
        const [x1, y1] = nodePos(l, i, layers[l].n);
        for (let j = 0; j < layers[l + 1].n; j++) {
          const offB = dropoutOn && dropped.has(`${l + 1}-${j}`);
          const [x2, y2] = nodePos(l + 1, j, layers[l + 1].n);
          const inactive = offA || offB;

          ctx.strokeStyle = inactive ? 'rgba(203, 213, 225, 0.3)' : 'rgba(100, 116, 139, 0.42)';
          ctx.lineWidth = inactive ? 0.8 : 1.4;
          ctx.beginPath();
          ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
          ctx.stroke();

          if (!inactive) {
            const seg = phase * 3;
            if (seg >= l && seg <= l + 1) {
              const u = seg - l;
              ctx.fillStyle = '#1d4ed8';
              ctx.beginPath();
              ctx.arc(x1 + (x2 - x1) * u, y1 + (y2 - y1) * u, 2.5, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }
    }

    // Bias connections
    for (const b of biases) {
      for (let j = 0; j < layers[b.lTarget].n; j++) {
        const inactive = dropoutOn && dropped.has(`${b.lTarget}-${j}`);
        if (inactive) continue;
        const [tx, ty] = nodePos(b.lTarget, j, layers[b.lTarget].n);
        ctx.save();
        ctx.strokeStyle = 'rgba(180, 83, 9, 0.45)';
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(b.bx, b.by); ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.restore();
      }
      drawPoint(ctx, b.bx, b.by, '#b45309', 8, 'bias (+1)');
    }

    // Nodes
    layers.forEach((lay, lIdx) => {
      for (let i = 0; i < lay.n; i++) {
        const [nx, ny] = nodePos(lIdx, i, lay.n);
        const off = dropoutOn && dropped.has(`${lIdx}-${i}`);
        drawPoint(ctx, nx, ny, off ? '#cbd5e1' : lay.col, 11);
        if (off) {
          ctx.strokeStyle = '#dc2626';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(nx - 6, ny - 6); ctx.lineTo(nx + 6, ny + 6);
          ctx.moveTo(nx + 6, ny - 6); ctx.lineTo(nx - 6, ny + 6);
          ctx.stroke();
        }
      }
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 11.5px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(lay.lbl, lay.x, 326);
    });
    ctx.textAlign = 'left';

    tel.innerHTML = `
      <span class="tel-badge">3 → 4 → 4 → 2 rétegfelépítés + Bias</span>
      <span class="tel-badge ${dropoutOn ? 'tel-warn' : 'tel-good'}">
        ${dropoutOn ? 'Dropout aktív: 3 rejtett neuron kikapcsolva' : 'Minden neuron aktív (előrecsatolt háló)'}
      </span>
    `;
  }

  return { draw };
}
