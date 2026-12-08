import { createViewport, drawAxesAndGrid, drawPoint, drawLegendBox, getCanvasPointerPos } from '../math-helpers.js';

export function initT6Section7() {
  const canvas = document.getElementById('canvas-t6-s7');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t6-s7-telemetry');
  const modeBtns = document.querySelectorAll('[data-t6-s7-mode]');

  const vp = createViewport(canvas.width, canvas.height, 4.0, 8.0, 1.8, 4.6);

  // 3 Iris-like classes with different covariances
  const classes = [
    {
      name: 'Π₁ (setosa)',
      color: '#dc2626',
      tint: [254, 226, 226],
      mu: [5.0, 3.45],
      sig: [0.14, 0.08, 0.08, 0.14],
      pts: [
        [4.6, 3.1], [4.8, 3.4], [5.0, 3.6], [5.1, 3.5], [5.4, 3.9],
        [4.9, 3.1], [4.7, 3.2], [5.2, 3.7], [5.5, 4.2], [5.0, 3.3], [4.5, 2.9]
      ]
    },
    {
      name: 'Π₂ (versicolor)',
      color: '#1d4ed8',
      tint: [219, 234, 254],
      mu: [5.95, 2.75],
      sig: [0.24, 0.11, 0.11, 0.11],
      pts: [
        [5.5, 2.5], [5.7, 2.8], [6.0, 2.9], [6.1, 2.8], [6.3, 2.5],
        [5.8, 2.7], [5.6, 2.9], [6.2, 2.9], [5.2, 2.7], [5.9, 3.0], [6.4, 3.1]
      ]
    },
    {
      name: 'Π₃ (virginica)',
      color: '#15803d',
      tint: [220, 252, 231],
      mu: [6.75, 3.05],
      sig: [0.34, 0.06, 0.06, 0.18],
      pts: [
        [6.3, 3.3], [6.5, 3.0], [6.8, 3.2], [7.1, 3.0], [7.6, 3.0],
        [6.7, 2.5], [6.9, 3.1], [7.2, 3.6], [6.4, 2.8], [7.3, 2.9], [6.6, 3.0]
      ]
    }
  ];

  // Pooled covariance for LDA
  const pooled = [
    (classes[0].sig[0] + classes[1].sig[0] + classes[2].sig[0]) / 3,
    (classes[0].sig[1] + classes[1].sig[1] + classes[2].sig[1]) / 3,
    (classes[0].sig[2] + classes[1].sig[2] + classes[2].sig[2]) / 3,
    (classes[0].sig[3] + classes[1].sig[3] + classes[2].sig[3]) / 3
  ];

  function inv2(M) {
    const det = M[0] * M[3] - M[1] * M[2];
    return { inv: [M[3] / det, -M[1] / det, -M[2] / det, M[0] / det], logDet: Math.log(Math.abs(det)) };
  }

  const pooledInv = inv2(pooled);
  const classInvs = classes.map((c) => inv2(c.sig));

  function classify(x, y, mode) {
    let bestK = 0;
    let bestScore = -Infinity;
    for (let k = 0; k < 3; k++) {
      const dx = x - classes[k].mu[0];
      const dy = y - classes[k].mu[1];
      const info = mode === 'lda' ? pooledInv : classInvs[k];
      const maha = dx * (info.inv[0] * dx + info.inv[1] * dy) + dy * (info.inv[2] * dx + info.inv[3] * dy);
      const score = -0.5 * maha - (mode === 'qda' ? 0.5 * info.logDet : 0);
      if (score > bestScore) {
        bestScore = score;
        bestK = k;
      }
    }
    return bestK;
  }

  const bgCache = {};
  function getBg(mode) {
    if (bgCache[mode]) return bgCache[mode];
    const off = document.createElement('canvas');
    off.width = vp.width;
    off.height = vp.height;
    const octx = off.getContext('2d');
    const img = octx.createImageData(vp.width, vp.height);
    const d = img.data;
    const labels = new Uint8Array(vp.width * vp.height);

    for (let py = 0; py < vp.height; py++) {
      const y = vp.yMin + ((vp.height - py) / vp.height) * (vp.yMax - vp.yMin);
      for (let px = 0; px < vp.width; px++) {
        const x = vp.xMin + (px / vp.width) * (vp.xMax - vp.xMin);
        labels[py * vp.width + px] = classify(x, y, mode);
      }
    }

    for (let py = 0; py < vp.height; py++) {
      for (let px = 0; px < vp.width; px++) {
        const idx = py * vp.width + px;
        const k = labels[idx];
        const isEdge =
          (px > 0 && labels[idx - 1] !== k) ||
          (py > 0 && labels[idx - vp.width] !== k);
        const p = idx * 4;
        if (isEdge) {
          d[p] = 15; d[p + 1] = 23; d[p + 2] = 42; d[p + 3] = 255;
        } else {
          const [r, g, b] = classes[k].tint;
          d[p] = r; d[p + 1] = g; d[p + 2] = b; d[p + 3] = 255;
        }
      }
    }
    octx.putImageData(img, 0, 0);
    drawAxesAndGrid(octx, vp);
    bgCache[mode] = off;
    return off;
  }

  let mode = 'lda';
  let probe = [6.1, 3.2];

  modeBtns.forEach((b) => {
    b.addEventListener('click', () => {
      modeBtns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      mode = b.dataset.t6S7Mode;
    });
  });

  canvas.addEventListener('pointerdown', (e) => {
    const [px, py] = getCanvasPointerPos(canvas, e);
    probe = vp.toWorld(px, py);
  });

  function draw() {
    ctx.drawImage(getBg(mode), 0, 0);

    for (const c of classes) {
      for (const [x, y] of c.pts) {
        const [px, py] = vp.toPx(x, y);
        drawPoint(ctx, px, py, c.color, 4.2);
      }
      const [mx, my] = vp.toPx(c.mu[0], c.mu[1]);
      drawPoint(ctx, mx, my, '#0f172a', 5.5, c.name);
    }

    const kPred = classify(probe[0], probe[1], mode);
    const [qx, qy] = vp.toPx(probe[0], probe[1]);
    drawPoint(ctx, qx, qy, classes[kPred].color, 7, '?');

    drawLegendBox(ctx, [
      { color: '#0f172a', text: mode === 'lda' ? 'LDA: közös Σ → egyenes határok' : 'QDA: eltérő Σₖ → görbült határok' },
      { color: '#475569', text: 'Kattints bárhová a besoroláshoz' }
    ], 242);

    tel.innerHTML = `
      <span class="tel-badge">Módszer: <strong>${mode.toUpperCase()}</strong> (${mode === 'lda' ? 'Lineáris határok' : 'Kvadratikus határok'})</span>
      <span class="tel-badge">Pont: (${probe[0].toFixed(2)}, ${probe[1].toFixed(2)})</span>
      <span class="tel-badge tel-good">Osztály: ${classes[kPred].name}</span>
    `;
  }

  return { draw };
}
