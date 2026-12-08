import { createViewport, drawAxesAndGrid, drawPoint, drawLegendBox } from '../math-helpers.js';

export function initT4Section5() {
  const canvas = document.getElementById('canvas-t4-s5');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t4-s5-telemetry');
  const modeBtns = document.querySelectorAll('[data-t4-s5-mode]');
  const kBtns = document.querySelectorAll('[data-t4-s5-k]');
  const stepBtn = document.getElementById('t4-s5-step');
  const resetBtn = document.getElementById('t4-s5-reset');

  const vp = createViewport(canvas.width, canvas.height, 0, 10, 0, 6);
  const palette = ['#1d4ed8', '#dc2626', '#15803d', '#b45309', '#7c3aed'];

  // 3 natural clusters + 3 noise-like outlier points
  const pts = [
    [1.8, 1.5], [2.2, 2.0], [1.5, 2.2], [2.5, 1.4], [2.1, 1.7], [1.7, 1.9], [2.6, 2.2],
    [7.2, 1.7], [7.8, 2.1], [7.5, 1.3], [8.1, 1.8], [6.9, 2.0], [7.6, 2.4], [8.3, 1.4],
    [4.6, 4.4], [5.1, 4.9], [4.3, 4.8], [5.3, 4.3], [4.8, 4.1], [4.9, 5.1], [5.5, 4.7],
    [4.9, 2.6], [3.4, 3.3], [6.5, 3.6]
  ];

  let mode = 'kmeans';
  let k = 3;
  let centroids = [];
  let assign = new Array(pts.length).fill(0);
  let iter = 0;

  function initKMeans() {
    iter = 0;
    // Fixed deterministic spread start so user visibly sees centroids move to clusters
    const starts = [
      [1.2, 4.6], [8.6, 4.5], [4.8, 1.1], [2.2, 2.8], [7.8, 3.0]
    ];
    centroids = starts.slice(0, k).map((c) => [...c]);
    assignPoints();
  }

  function assignPoints() {
    for (let i = 0; i < pts.length; i++) {
      let best = 0, bestD = Infinity;
      for (let c = 0; c < k; c++) {
        const d = Math.hypot(pts[i][0] - centroids[c][0], pts[i][1] - centroids[c][1]);
        if (d < bestD) { bestD = d; best = c; }
      }
      assign[i] = best;
    }
  }

  function stepKMeans() {
    iter++;
    const sums = Array.from({ length: k }, () => [0, 0, 0]);
    for (let i = 0; i < pts.length; i++) {
      const c = assign[i];
      sums[c][0] += pts[i][0];
      sums[c][1] += pts[i][1];
      sums[c][2]++;
    }
    for (let c = 0; c < k; c++) {
      if (sums[c][2] > 0) {
        centroids[c][0] = sums[c][0] / sums[c][2];
        centroids[c][1] = sums[c][1] / sums[c][2];
      }
    }
    assignPoints();
  }

  function computeSSE(kk) {
    // Quick 15-iter K-means SSE for elbow curve
    const starts = [[1.8, 1.7], [7.5, 1.8], [4.9, 4.6], [3.5, 3.2], [6.5, 3.5]];
    const cs = starts.slice(0, kk).map((c) => [...c]);
    const asg = new Array(pts.length).fill(0);
    for (let it = 0; it < 12; it++) {
      for (let i = 0; i < pts.length; i++) {
        let best = 0, bd = Infinity;
        for (let c = 0; c < kk; c++) {
          const d = (pts[i][0] - cs[c][0]) ** 2 + (pts[i][1] - cs[c][1]) ** 2;
          if (d < bd) { bd = d; best = c; }
        }
        asg[i] = best;
      }
      const sm = Array.from({ length: kk }, () => [0, 0, 0]);
      for (let i = 0; i < pts.length; i++) {
        sm[asg[i]][0] += pts[i][0];
        sm[asg[i]][1] += pts[i][1];
        sm[asg[i]][2]++;
      }
      for (let c = 0; c < kk; c++) {
        if (sm[c][2] > 0) {
          cs[c][0] = sm[c][0] / sm[c][2];
          cs[c][1] = sm[c][1] / sm[c][2];
        }
      }
    }
    let sse = 0;
    for (let i = 0; i < pts.length; i++) {
      const c = asg[i];
      sse += (pts[i][0] - cs[c][0]) ** 2 + (pts[i][1] - cs[c][1]) ** 2;
    }
    return sse;
  }

  initKMeans();

  modeBtns.forEach((b) => {
    b.addEventListener('click', () => {
      modeBtns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      mode = b.dataset.t4S5Mode;
    });
  });

  kBtns.forEach((b) => {
    b.addEventListener('click', () => {
      kBtns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      k = parseInt(b.dataset.t4S5K, 10);
      initKMeans();
    });
  });

  stepBtn.addEventListener('click', () => {
    mode = 'kmeans';
    stepKMeans();
  });

  resetBtn.addEventListener('click', () => {
    initKMeans();
  });

  function draw() {
    if (mode === 'kmeans') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      drawAxesAndGrid(ctx, vp);

      let sse = 0;
      for (let i = 0; i < pts.length; i++) {
        const c = assign[i];
        const [px, py] = vp.toPx(pts[i][0], pts[i][1]);
        const [cx, cy] = vp.toPx(centroids[c][0], centroids[c][1]);
        sse += (pts[i][0] - centroids[c][0]) ** 2 + (pts[i][1] - centroids[c][1]) ** 2;

        ctx.save();
        ctx.strokeStyle = palette[c] + '44';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(px, py); ctx.lineTo(cx, cy);
        ctx.stroke();
        ctx.restore();

        drawPoint(ctx, px, py, palette[c], 4.8);
      }

      for (let c = 0; c < k; c++) {
        const [cx, cy] = vp.toPx(centroids[c][0], centroids[c][1]);
        ctx.save();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx - 8, cy - 8); ctx.lineTo(cx + 8, cy + 8);
        ctx.moveTo(cx + 8, cy - 8); ctx.lineTo(cx - 8, cy + 8);
        ctx.stroke();
        ctx.restore();
        drawPoint(ctx, cx, cy, palette[c], 4, `C${c + 1}`);
      }

      drawLegendBox(ctx, [
        { color: '#0f172a', text: `✕ Klaszter-centroidok (k=${k}, iteráció=${iter})` },
        { color: '#1d4ed8', text: 'Kattints "1 lépés"-re a frissítéshez!' }
      ], 246);

      tel.innerHTML = `
        <span class="tel-badge"><strong>K-Means</strong> (k=${k}, iter=${iter})</span>
        <span class="tel-badge tel-good">SSE = ${sse.toFixed(2)}</span>
      `;
    } else {
      // Elbow Curve (SSE vs k=1..5)
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const sses = [1, 2, 3, 4, 5].map((kk) => computeSSE(kk));
      const maxSse = sses[0] * 1.1;
      const vpE = createViewport(canvas.width, canvas.height, 0.5, 5.5, -15, maxSse);

      ctx.strokeStyle = 'rgba(15,23,42,0.08)';
      for (let kk = 1; kk <= 5; kk++) {
        const [px] = vpE.toPx(kk, 0);
        ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, canvas.height); ctx.stroke();
      }

      ctx.strokeStyle = '#1d4ed8';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      sses.forEach((v, idx) => {
        const [px, py] = vpE.toPx(idx + 1, v);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      sses.forEach((v, idx) => {
        const kk = idx + 1;
        const [px, py] = vpE.toPx(kk, v);
        drawPoint(ctx, px, py, kk === 3 ? '#dc2626' : '#1d4ed8', kk === 3 ? 7 : 5.5, `k=${kk} (${v.toFixed(0)})`);
      });

      drawLegendBox(ctx, [
        { color: '#dc2626', text: '● Könyökpont k = 3 (optimális klaszterszám)' },
        { color: '#1d4ed8', text: '— SSE csökkenése k növelésével' }
      ], 274);

      tel.innerHTML = `
        <span class="tel-badge"><strong>Könyökgörbe (Elbow Method)</strong></span>
        <span class="tel-badge tel-good">k = 3 után az SSE csökkenése ellaposodik</span>
      `;
    }
  }

  return { draw };
}
