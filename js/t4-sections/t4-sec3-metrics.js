import { createViewport, drawAxesAndGrid, drawPoint } from '../math-helpers.js';

export function initT4Section3() {
  const canvas = document.getElementById('canvas-t4-s3');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t4-s3-telemetry');
  const threshSlider = document.getElementById('t4-s3-thresh');
  const threshVal = document.getElementById('t4-s3-thresh-val');

  // 20 synthetic probability scores: 10 negatives, 10 positives (with overlap)
  const negScores = [0.06, 0.11, 0.16, 0.21, 0.28, 0.34, 0.39, 0.48, 0.56, 0.67];
  const posScores = [0.32, 0.44, 0.52, 0.59, 0.64, 0.72, 0.78, 0.84, 0.90, 0.96];

  let thresh = parseFloat(threshSlider.value);

  threshSlider.addEventListener('input', () => {
    thresh = parseFloat(threshSlider.value);
    threshVal.textContent = thresh.toFixed(2);
  });

  function evalAt(t) {
    let tp = 0, fn = 0, fp = 0, tn = 0;
    for (const s of posScores) (s >= t ? tp++ : fn++);
    for (const s of negScores) (s >= t ? fp++ : tn++);
    const tpr = tp / posScores.length;
    const fpr = fp / negScores.length;
    const acc = (tp + tn) / (posScores.length + negScores.length);
    const prec = tp + fp > 0 ? tp / (tp + fp) : 1;
    const rec = tpr;
    const f1 = prec + rec > 0 ? (2 * prec * rec) / (prec + rec) : 0;
    return { tp, fn, fp, tn, tpr, fpr, acc, prec, rec, f1 };
  }

  function draw() {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Left panel: Score line & Confusion Matrix
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(10, 10, 295, 340);
    ctx.strokeStyle = '#cbd5e1';
    ctx.strokeRect(10, 10, 295, 340);

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 12px -apple-system, sans-serif';
    ctx.fillText('Valószínűségi küszöb & Konfúziós mátrix', 20, 30);

    // Score track [0, 1]
    const x0 = 26, x1 = 286, yNeg = 72, yPos = 104;
    ctx.strokeStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(x0, yNeg); ctx.lineTo(x1, yNeg);
    ctx.moveTo(x0, yPos); ctx.lineTo(x1, yPos);
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = '600 10.5px sans-serif';
    ctx.fillText('Negatív (0):', x0, yNeg - 10);
    ctx.fillText('Pozitív (1):', x0, yPos - 10);

    for (const s of negScores) {
      const px = x0 + s * (x1 - x0);
      drawPoint(ctx, px, yNeg, s >= thresh ? '#dc2626' : '#64748b', 4.5);
    }
    for (const s of posScores) {
      const px = x0 + s * (x1 - x0);
      drawPoint(ctx, px, yPos, s >= thresh ? '#15803d' : '#b45309', 4.5);
    }

    const tx = x0 + thresh * (x1 - x0);
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.moveTo(tx, 52); ctx.lineTo(tx, 125);
    ctx.stroke();
    ctx.setLineDash([]);

    const m = evalAt(thresh);

    // 2x2 Confusion matrix grid
    const gx = 32, gy = 152, cw = 122, ch = 76;
    const cells = [
      { r: 0, c: 0, lbl: `TP = ${m.tp}`, sub: 'Helyes pozitív', bg: 'rgba(21,128,61,0.12)', col: '#15803d' },
      { r: 0, c: 1, lbl: `FP = ${m.fp}`, sub: 'Téves riasztás', bg: 'rgba(220,38,38,0.12)', col: '#dc2626' },
      { r: 1, c: 0, lbl: `FN = ${m.fn}`, sub: 'Elmul. pozitív', bg: 'rgba(180,83,9,0.12)', col: '#b45309' },
      { r: 1, c: 1, lbl: `TN = ${m.tn}`, sub: 'Helyes negatív', bg: 'rgba(29,78,216,0.10)', col: '#1d4ed8' }
    ];
    for (const cell of cells) {
      const cx = gx + cell.c * cw;
      const cy = gy + cell.r * ch;
      ctx.fillStyle = cell.bg;
      ctx.fillRect(cx, cy, cw, ch);
      ctx.strokeStyle = '#cbd5e1';
      ctx.strokeRect(cx, cy, cw, ch);
      ctx.fillStyle = cell.col;
      ctx.font = '700 16px ui-monospace, monospace';
      ctx.fillText(cell.lbl, cx + 14, cy + 34);
      ctx.fillStyle = '#475569';
      ctx.font = '500 11px sans-serif';
      ctx.fillText(cell.sub, cx + 14, cy + 54);
    }
    ctx.restore();

    // Right panel: ROC Curve
    ctx.save();
    ctx.translate(316, 10);
    const rw = 274, rh = 340;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, rw, rh);
    ctx.strokeStyle = '#cbd5e1';
    ctx.strokeRect(0, 0, rw, rh);

    const vp = createViewport(rw, rh, -0.08, 1.08, -0.08, 1.08);
    // Grid lines
    ctx.strokeStyle = 'rgba(15,23,42,0.08)';
    for (let v = 0; v <= 1.01; v += 0.25) {
      const [px] = vp.toPx(v, 0);
      const [, py] = vp.toPx(0, v);
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, rh); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(rw, py); ctx.stroke();
    }

    // Diagonal baseline
    const [d0x, d0y] = vp.toPx(0, 0);
    const [d1x, d1y] = vp.toPx(1, 1);
    ctx.strokeStyle = '#94a3b8';
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(d0x, d0y); ctx.lineTo(d1x, d1y); ctx.stroke();
    ctx.setLineDash([]);

    // ROC points across thresholds
    const rocPts = [];
    for (let t = 1.02; t >= -0.02; t -= 0.02) {
      const r = evalAt(t);
      rocPts.push([r.fpr, r.tpr]);
    }

    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    rocPts.forEach(([fx, ty], i) => {
      const [px, py] = vp.toPx(fx, ty);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    const [curX, curY] = vp.toPx(m.fpr, m.tpr);
    drawPoint(ctx, curX, curY, '#dc2626', 6, `(${m.fpr.toFixed(2)}, ${m.tpr.toFixed(2)})`);

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 12px -apple-system, sans-serif';
    ctx.fillText('ROC görbe (TPR vs FPR)', 12, 22);
    ctx.restore();

    tel.innerHTML = `
      <span class="tel-badge">Acc = ${(m.acc * 100).toFixed(0)}%</span>
      <span class="tel-badge">Precision = ${m.prec.toFixed(2)}</span>
      <span class="tel-badge">Recall = ${m.rec.toFixed(2)}</span>
      <span class="tel-badge tel-good">F₁ = ${m.f1.toFixed(2)}</span>
    `;
  }

  return { draw };
}
