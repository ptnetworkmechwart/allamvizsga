import { createViewport, drawAxesAndGrid, drawArrow, drawPoint } from '../math-helpers.js';

export function initT4Section6() {
  const canvas = document.getElementById('canvas-t4-s6');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t4-s6-telemetry');
  const modeBtns = document.querySelectorAll('[data-t4-s6-mode]');
  const playBtn = document.getElementById('t4-s6-play');

  let mode = 'autoencoder';
  let playing = true;
  let phase = 0;

  modeBtns.forEach((b) => {
    b.addEventListener('click', () => {
      modeBtns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      mode = b.dataset.t4S6Mode;
    });
  });

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  function drawAutoencoder(dt) {
    if (playing) phase = (phase + dt * 0.55) % 1;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Layers: Input (5) -> Hidden (3) -> Bottleneck z (2) -> Hidden (3) -> Output (5)
    const layers = [
      { x: 85, n: 5, col: '#1d4ed8', lbl: 'Bemenet (x ∈ ℝ⁵)' },
      { x: 195, n: 3, col: '#475569', lbl: 'Encoder' },
      { x: 300, n: 2, col: '#b45309', lbl: 'Szűk réteg (z ∈ ℝ²)' },
      { x: 405, n: 3, col: '#475569', lbl: 'Decoder' },
      { x: 515, n: 5, col: '#15803d', lbl: 'Rekonstruált (x̂)' }
    ];

    const nodePos = (layerIdx, i, count) => {
      const span = 220;
      const top = 175 - ((count - 1) * (span / 4)) / 2;
      return [layers[layerIdx].x, top + i * (span / 4)];
    };

    // Draw edges
    for (let l = 0; l < layers.length - 1; l++) {
      for (let i = 0; i < layers[l].n; i++) {
        const [x1, y1] = nodePos(l, i, layers[l].n);
        for (let j = 0; j < layers[l + 1].n; j++) {
          const [x2, y2] = nodePos(l + 1, j, layers[l + 1].n);
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
          ctx.stroke();

          // Signal pulse along phase
          const seg = phase * 4;
          if (seg >= l && seg <= l + 1) {
            const u = seg - l;
            const px = x1 + (x2 - x1) * u;
            const py = y1 + (y2 - y1) * u;
            ctx.fillStyle = l < 2 ? '#1d4ed8' : '#15803d';
            ctx.beginPath();
            ctx.arc(px, py, 2.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }

    // Draw nodes and labels
    layers.forEach((lay, lIdx) => {
      for (let i = 0; i < lay.n; i++) {
        const [nx, ny] = nodePos(lIdx, i, lay.n);
        drawPoint(ctx, nx, ny, lay.col, lIdx === 2 ? 11 : 9);
      }
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 11px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(lay.lbl, lay.x, 326);
    });
    ctx.textAlign = 'left';

    tel.innerHTML = `
      <span class="tel-badge"><strong>Autoencoder</strong>: ℝ⁵ → ℝ² → ℝ⁵</span>
      <span class="tel-badge tel-good">Nemlineáris tömörítés szűk keresztmetszeten át</span>
    `;
  }

  function drawPCAvsLDA(dt) {
    if (playing) phase = (phase + dt * 0.4) % 1;
    const vp = createViewport(canvas.width, canvas.height, -3.0, 3.0, -1.8, 1.8);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawAxesAndGrid(ctx, vp);

    // Two parallel elongated classes: PCA picks diagonal along clouds; LDA picks perpendicular separating axis!
    const c1 = [[-1.3, 0.7], [-0.8, 1.0], [-0.3, 1.2], [-1.6, 0.4], [-0.5, 0.8], [-1.0, 0.6]];
    const c2 = [[0.4, -0.7], [0.9, -0.4], [1.4, -0.2], [0.2, -1.0], [1.1, -0.8], [0.7, -0.5]];

    for (const [x, y] of c1) {
      const [px, py] = vp.toPx(x, y);
      drawPoint(ctx, px, py, '#1d4ed8', 5);
    }
    for (const [x, y] of c2) {
      const [px, py] = vp.toPx(x, y);
      drawPoint(ctx, px, py, '#dc2626', 5);
    }

    const [ox, oy] = vp.toPx(0, 0);
    // PCA axis (max global variance)
    const [p1x, p1y] = vp.toPx(1.8, 1.1);
    drawArrow(ctx, ox, oy, p1x, p1y, '#b45309', 2.6, 8);
    // LDA axis (max class separation)
    const [l1x, l1y] = vp.toPx(-1.0, 1.5);
    drawArrow(ctx, ox, oy, l1x, l1y, '#15803d', 2.6, 8);

    ctx.font = '700 11.5px sans-serif';
    ctx.fillStyle = '#b45309';
    ctx.fillText('PCA₁ (max variancia)', p1x - 10, p1y - 8);
    ctx.fillStyle = '#15803d';
    ctx.fillText('LDA (osztály-szétválasztás)', l1x + 8, l1y);

    tel.innerHTML = `
      <span class="tel-badge"><strong>PCA vs. LDA</strong></span>
      <span class="tel-badge" style="color:#b45309">PCA: felügyeletlen (variancia)</span>
      <span class="tel-badge tel-good">LDA: felügyelt (osztálykülönbség)</span>
    `;
  }

  function draw(dt) {
    if (mode === 'autoencoder') drawAutoencoder(dt);
    else drawPCAvsLDA(dt);
  }

  return { draw };
}
