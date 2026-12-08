import { createViewport, drawAxesAndGrid, drawPoint, drawLegendBox, getCanvasPointerPos } from '../math-helpers.js';

export function initT6Section8() {
  const canvas = document.getElementById('canvas-t6-s8');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t6-s8-telemetry');
  const kBtns = document.querySelectorAll('[data-t6-s8-k]');
  const playBtn = document.getElementById('t6-s8-play');

  const vp = createViewport(canvas.width, canvas.height, 0, 10, 0, 6);

  // Training points: Class A (blue circles) vs Class B (red triangles/dots)
  const train = [
    { x: 2.0, y: 1.4, cls: 0 }, { x: 2.6, y: 2.1, cls: 0 }, { x: 3.1, y: 1.2, cls: 0 },
    { x: 3.6, y: 2.5, cls: 0 }, { x: 1.7, y: 2.8, cls: 0 }, { x: 2.9, y: 3.4, cls: 0 },
    { x: 4.3, y: 1.9, cls: 0 }, { x: 4.9, y: 2.8, cls: 0 }, { x: 2.2, y: 4.2, cls: 0 },
    { x: 4.7, y: 3.9, cls: 1 }, { x: 5.5, y: 4.4, cls: 1 }, { x: 6.2, y: 3.3, cls: 1 },
    { x: 6.8, y: 4.6, cls: 1 }, { x: 7.4, y: 2.7, cls: 1 }, { x: 7.9, y: 4.1, cls: 1 },
    { x: 6.4, y: 1.8, cls: 1 }, { x: 5.4, y: 1.6, cls: 1 }, { x: 8.3, y: 3.2, cls: 1 },
    { x: 3.8, y: 4.5, cls: 1 } // borderline point to show k=1 vs k=3/5 difference!
  ];

  let k = 3;
  let query = [4.6, 3.3];
  let playing = true;
  let angle = 0;
  let bgCache = {};

  function getNeighbors(qx, qy, kk) {
    const sorted = train
      .map((p) => ({ ...p, d: Math.hypot(p.x - qx, p.y - qy) }))
      .sort((a, b) => a.d - b.d);
    return sorted.slice(0, kk);
  }

  function getBg(kk) {
    if (bgCache[kk]) return bgCache[kk];
    const off = document.createElement('canvas');
    off.width = vp.width;
    off.height = vp.height;
    const octx = off.getContext('2d');
    const img = octx.createImageData(vp.width, vp.height);
    const d = img.data;
    const labels = new Uint8Array(vp.width * vp.height);

    // Subsample 2x2 for instant caching
    for (let py = 0; py < vp.height; py += 2) {
      const y = vp.yMin + ((vp.height - py) / vp.height) * (vp.yMax - vp.yMin);
      for (let px = 0; px < vp.width; px += 2) {
        const x = vp.xMin + (px / vp.width) * (vp.xMax - vp.xMin);
        const nb = getNeighbors(x, y, kk);
        const c1 = nb.filter((n) => n.cls === 1).length;
        const lbl = c1 > kk / 2 ? 1 : 0;
        labels[py * vp.width + px] = lbl;
        if (px + 1 < vp.width) labels[py * vp.width + px + 1] = lbl;
        if (py + 1 < vp.height) {
          labels[(py + 1) * vp.width + px] = lbl;
          if (px + 1 < vp.width) labels[(py + 1) * vp.width + px + 1] = lbl;
        }
      }
    }

    for (let py = 0; py < vp.height; py++) {
      for (let px = 0; px < vp.width; px++) {
        const idx = py * vp.width + px;
        const lbl = labels[idx];
        const isEdge =
          (px > 1 && labels[idx - 2] !== lbl) ||
          (py > 1 && labels[idx - 2 * vp.width] !== lbl);
        const p = idx * 4;
        if (isEdge) {
          d[p] = 71; d[p + 1] = 85; d[p + 2] = 105; d[p + 3] = 255;
        } else if (lbl === 0) {
          d[p] = 232; d[p + 1] = 240; d[p + 2] = 254; d[p + 3] = 255;
        } else {
          d[p] = 254; d[p + 1] = 236; d[p + 2] = 236; d[p + 3] = 255;
        }
      }
    }
    octx.putImageData(img, 0, 0);
    drawAxesAndGrid(octx, vp);
    bgCache[kk] = off;
    return off;
  }

  kBtns.forEach((b) => {
    b.addEventListener('click', () => {
      kBtns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      k = parseInt(b.dataset.t6S8K, 10);
    });
  });

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  canvas.addEventListener('pointerdown', (e) => {
    playing = false;
    playBtn.textContent = 'Indítás';
    const [px, py] = getCanvasPointerPos(canvas, e);
    query = vp.toWorld(px, py);
  });

  function draw(dt) {
    if (playing) {
      angle += dt * 0.7;
      query = [4.7 + 1.45 * Math.cos(angle), 3.15 + 1.05 * Math.sin(angle * 1.3)];
    }

    ctx.drawImage(getBg(k), 0, 0);

    const neighbors = getNeighbors(query[0], query[1], k);
    const radius = neighbors[neighbors.length - 1].d;
    const [qx, qy] = vp.toPx(query[0], query[1]);

    // Neighbor circle
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(qx, qy, vp.scaleX(radius), vp.scaleY(radius), 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(21, 128, 61, 0.08)';
    ctx.fill();
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.restore();

    // Lines to k nearest neighbors
    for (const nb of neighbors) {
      const [nx, ny] = vp.toPx(nb.x, nb.y);
      ctx.save();
      ctx.strokeStyle = nb.cls === 0 ? '#1d4ed8' : '#dc2626';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(qx, qy);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      ctx.restore();
    }

    // All training points
    for (const p of train) {
      const [px, py] = vp.toPx(p.x, p.y);
      drawPoint(ctx, px, py, p.cls === 0 ? '#1d4ed8' : '#dc2626', 5);
    }

    const c0 = neighbors.filter((n) => n.cls === 0).length;
    const c1 = k - c0;
    const predCls = c1 > c0 ? 1 : 0;
    drawPoint(ctx, qx, qy, predCls === 0 ? '#1d4ed8' : '#dc2626', 7, 'x (kérdéses)');

    drawLegendBox(ctx, [
      { color: '#1d4ed8', text: '● A osztály (kék)' },
      { color: '#dc2626', text: '● B osztály (piros)' },
      { color: '#15803d', text: `○ ${k}-legközelebbi szomszéd köre` }
    ], 224);

    tel.innerHTML = `
      <span class="tel-badge"><strong>k = ${k}</strong></span>
      <span class="tel-badge">Szavazatok: Kék=${c0}, Piros=${c1}</span>
      <span class="tel-badge tel-good">Döntés: ${predCls === 0 ? 'A osztály (kék)' : 'B osztály (piros)'}</span>
    `;
  }

  return { draw };
}
