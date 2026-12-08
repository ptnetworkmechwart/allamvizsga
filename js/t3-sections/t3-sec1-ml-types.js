import { createViewport, drawAxesAndGrid, drawPoint, drawLegendBox } from '../math-helpers.js';

export function initT3Section1() {
  const canvas = document.getElementById('canvas-t3-s1');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t3-s1-telemetry');
  const modeBtns = document.querySelectorAll('[data-t3-s1-mode]');

  const vp = createViewport(canvas.width, canvas.height, 0, 10, 0, 6);

  // Supervised regression (price vs size), Supervised classification (spam vs ham), Unsupervised (unlabeled clusters)
  const pts = [
    { x: 1.5, y: 1.4, cls: 0 }, { x: 2.1, y: 1.9, cls: 0 }, { x: 2.6, y: 1.5, cls: 0 }, { x: 2.9, y: 2.3, cls: 0 },
    { x: 3.4, y: 2.1, cls: 0 }, { x: 1.9, y: 2.5, cls: 0 },
    { x: 6.4, y: 3.9, cls: 1 }, { x: 7.1, y: 4.5, cls: 1 }, { x: 7.5, y: 3.8, cls: 1 }, { x: 8.1, y: 4.8, cls: 1 },
    { x: 6.9, y: 4.9, cls: 1 }, { x: 8.4, y: 4.2, cls: 1 }
  ];

  let mode = 'supervised_clf';

  modeBtns.forEach((b) => {
    b.addEventListener('click', () => {
      modeBtns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      mode = b.dataset.t3S1Mode;
    });
  });

  function draw() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawAxesAndGrid(ctx, vp);

    if (mode === 'supervised_clf') {
      // Decision line separating classes
      const [x1, y1] = vp.toPx(2.2, 5.6);
      const [x2, y2] = vp.toPx(7.4, 0.5);
      ctx.save();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();

      for (const p of pts) {
        const [px, py] = vp.toPx(p.x, p.y);
        drawPoint(ctx, px, py, p.cls === 0 ? '#1d4ed8' : '#dc2626', 5.5, p.cls === 0 ? 'y=0' : 'y=1');
      }
      drawLegendBox(ctx, [
        { color: '#1d4ed8', text: '● Felcímkézett y=0 (pl. nem spam)' },
        { color: '#dc2626', text: '● Felcímkézett y=1 (pl. spam)' }
      ], 238);
      tel.innerHTML = `<span class="tel-badge"><strong>Felügyelt (Osztályozás)</strong></span><span class="tel-badge tel-good">D = {(x⁽ⁱ⁾, y⁽ⁱ⁾)} címkékkel tanul</span>`;
    } else if (mode === 'supervised_reg') {
      const [x1, y1] = vp.toPx(0.8, 1.0);
      const [x2, y2] = vp.toPx(9.0, 5.1);
      ctx.save();
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();

      for (const p of pts) {
        const [px, py] = vp.toPx(p.x, p.y);
        drawPoint(ctx, px, py, '#15803d', 5.5);
      }
      drawLegendBox(ctx, [
        { color: '#15803d', text: '— Folytonos y érték jóslása (pl. lakásár)' }
      ], 266);
      tel.innerHTML = `<span class="tel-badge"><strong>Felügyelt (Regresszió)</strong></span><span class="tel-badge tel-good">Folytonos célváltozó y ∈ ℝ prediktálása</span>`;
    } else {
      // Unsupervised: gray points + discovered cluster circles
      const centers = [[2.57, 1.88], [7.4, 4.35]];
      for (const [cx, cy] of centers) {
        const [px, py] = vp.toPx(cx, cy);
        ctx.save();
        ctx.strokeStyle = '#b45309';
        ctx.fillStyle = 'rgba(180, 83, 9, 0.08)';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.ellipse(px, py, vp.scaleX(1.35), vp.scaleY(1.0), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      for (const p of pts) {
        const [px, py] = vp.toPx(p.x, p.y);
        drawPoint(ctx, px, py, '#475569', 5.2, 'x');
      }
      drawLegendBox(ctx, [
        { color: '#475569', text: '● Címke nélküli adatok (csak x⁽ⁱ⁾)' },
        { color: '#b45309', text: '○ Felfedezett belső csoportok (klaszterek)' }
      ], 262);
      tel.innerHTML = `<span class="tel-badge"><strong>Nem felügyelt tanulás</strong></span><span class="tel-badge tel-warn">Nincs y címke → struktúra keresése</span>`;
    }
  }

  return { draw };
}
