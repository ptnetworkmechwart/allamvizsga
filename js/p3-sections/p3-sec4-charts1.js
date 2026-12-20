import { drawPoint } from '../math-helpers.js';

export function initP3Section4() {
  const canvas = document.getElementById('canvas-p3-s4');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p3-s4-telemetry');
  const btns = document.querySelectorAll('[data-p3-s4-chart]');

  let cur = 'bar';
  const colors = ['#1e40af', '#dc2626', '#0f766e', '#b45309'];
  const cats = ['A', 'B', 'C', 'D'];
  const vals = [58, 36, 90, 72];

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p3S4Chart;
    });
  });

  function draw() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let desc = '';
    if (cur === 'bar') {
      desc = 'Oszlopdiagram (Bar Chart): Kategóriák értékeinek könnyű, pontos összehasonlítása.';
      vals.forEach((v, i) => {
        const x = 90 + i * 115;
        const h = v * 2.1;
        ctx.fillStyle = colors[i];
        ctx.fillRect(x, 240 - h, 64, h);
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 12px sans-serif';
        ctx.fillText(cats[i], x + 26, 260);
        ctx.fillText(String(v), x + 22, 234 - h);
      });
    } else if (cur === 'pie') {
      desc = 'Kördiagram (Pie Chart): Arányok megoszlása kevés kategória esetén.';
      const sum = vals.reduce((a, b) => a + b, 0);
      let start = -Math.PI / 2;
      vals.forEach((v, i) => {
        const ang = (v / sum) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(260, 155);
        ctx.arc(260, 155, 95, start, start + ang);
        ctx.closePath();
        ctx.fillStyle = colors[i];
        ctx.fill();
        start += ang;
        ctx.fillStyle = colors[i];
        ctx.fillRect(400, 95 + i * 28, 14, 14);
        ctx.fillStyle = '#0f172a';
        ctx.font = '600 12px sans-serif';
        ctx.fillText(`Kategória ${cats[i]}: ${Math.round((v / sum) * 100)}%`, 422, 107 + i * 28);
      });
    } else if (cur === 'stacked') {
      desc = 'Sávdiagram (Stacked Bar) & Mozaikdiagram: Több kategória összesített arányai.';
      const parts = [[30, 20, 25], [40, 35, 15], [20, 45, 30], [35, 25, 40]];
      parts.forEach((p, i) => {
        const x = 90 + i * 115;
        let y = 240;
        p.forEach((v, j) => {
          const h = v * 1.9;
          ctx.fillStyle = colors[j];
          ctx.fillRect(x, y - h, 64, h);
          y -= h;
        });
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 12px sans-serif';
        ctx.fillText(`Csoport ${i + 1}`, x + 4, 260);
      });
    } else if (cur === 'scatter') {
      desc = 'Szórásdiagram (Scatter Plot): Két numerikus változó közötti korreláció és trend.';
      ctx.strokeStyle = '#94a3b8';
      ctx.strokeRect(60, 45, 480, 195);
      const pts = [[0.1,0.2],[0.18,0.28],[0.25,0.34],[0.33,0.45],[0.41,0.42],[0.52,0.58],[0.6,0.65],[0.68,0.72],[0.75,0.69],[0.84,0.85],[0.92,0.88]];
      ctx.strokeStyle = '#dc2626';
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(80, 220);
      ctx.lineTo(520, 62);
      ctx.stroke();
      ctx.setLineDash([]);
      pts.forEach(([x, y]) => drawPoint(ctx, 60 + x * 480, 240 - y * 195, '#1e40af', 5.5));
    } else if (cur === 'hist') {
      desc = 'Hisztogram (Histogram): Numerikus adatok intervallumokba (bins) sorolt gyakorisága.';
      const bins = [12, 28, 52, 85, 92, 64, 34, 16];
      bins.forEach((b, i) => {
        const x = 68 + i * 58;
        const h = b * 1.95;
        ctx.fillStyle = 'rgba(15, 118, 110, 0.78)';
        ctx.strokeStyle = '#ffffff';
        ctx.fillRect(x, 240 - h, 56, h);
        ctx.strokeRect(x, 240 - h, 56, h);
      });
      ctx.fillStyle = '#334155';
      ctx.font = '600 11px sans-serif';
      ctx.fillText('Intervallumok (osztályközök) →', 210, 262);
    } else {
      desc = 'Box Plot (Dobozdiagram): Eloszlás, medián, kvartilisek (IQR) és kiugró outlierek!';
      const boxes = [{ x: 140, q1: 185, med: 150, q3: 115, min: 220, max: 80, out: [54] }, { x: 300, q1: 195, med: 170, q3: 135, min: 230, max: 100, out: [66, 245] }, { x: 460, q1: 170, med: 135, q3: 100, min: 205, max: 68, out: [] }];
      boxes.forEach((b, idx) => {
        ctx.strokeStyle = '#1e40af';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(b.x, b.min);
        ctx.lineTo(b.x, b.max);
        ctx.stroke();
        ctx.fillStyle = 'rgba(30, 64, 175, 0.16)';
        ctx.fillRect(b.x - 32, b.q3, 64, b.q1 - b.q3);
        ctx.strokeRect(b.x - 32, b.q3, 64, b.q1 - b.q3);
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(b.x - 32, b.med);
        ctx.lineTo(b.x + 32, b.med);
        ctx.stroke();
        b.out.forEach((oy) => drawPoint(ctx, b.x, oy, '#dc2626', 5));
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 11px sans-serif';
        ctx.fillText(`Régió ${idx + 1}`, b.x - 24, 265);
      });
    }

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 12px sans-serif';
    ctx.fillText(desc, 24, 26);

    tel.innerHTML = `<span class="tel-badge"><strong>${cur.toUpperCase()}</strong></span><span class="tel-badge tel-good">${desc}</span>`;
  }

  return { draw };
}
