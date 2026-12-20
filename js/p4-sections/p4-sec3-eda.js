import { drawPoint } from '../math-helpers.js';

export function initP4Section3() {
  const canvas = document.getElementById('canvas-p4-s3');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p4-s3-telemetry');

  // Authentic Anscombe's Quartet datasets (identical mean, variance, correlation, regression line!)
  const datasets = [
    {
      name: 'I. Lineáris kapcsolat',
      pts: [[10,8.04],[8,6.95],[13,7.58],[9,8.81],[11,8.33],[14,9.96],[6,7.24],[4,4.26],[12,10.84],[7,4.82],[5,5.68]]
    },
    {
      name: 'II. Nemlineáris (parabola!)',
      pts: [[10,9.14],[8,8.14],[13,8.74],[9,8.77],[11,9.26],[14,8.10],[6,6.13],[4,3.10],[12,9.13],[7,7.26],[5,4.74]]
    },
    {
      name: 'III. Egyetlen outlier elhúzza!',
      pts: [[10,7.46],[8,6.77],[13,12.74],[9,7.11],[11,7.81],[14,8.84],[6,6.08],[4,5.39],[12,8.15],[7,6.42],[5,5.73]]
    },
    {
      name: 'IV. Extrém X-outlier',
      pts: [[8,6.58],[8,5.76],[8,7.71],[8,8.84],[8,8.47],[8,7.04],[8,5.25],[19,12.50],[8,5.56],[8,7.91],[8,6.89]]
    }
  ];

  function draw() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 12.5px sans-serif';
    ctx.fillText('Anscombe-kvartett: Mind a 4 adathalmaznál x̄=9,0 • ȳ=7,5 • r=0,816 • y=3+0,5x!', 24, 24);

    datasets.forEach((ds, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = 24 + col * 284;
      const by = 40 + row * 126;
      const bw = 268;
      const bh = 112;

      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.4;
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeRect(bx, by, bw, bh);

      ctx.fillStyle = '#1e40af';
      ctx.font = '700 11px sans-serif';
      ctx.fillText(ds.name, bx + 10, by + 16);

      const toX = (x) => bx + 16 + ((x - 2) / 18) * (bw - 32);
      const toY = (y) => by + bh - 12 - ((y - 2) / 12) * (bh - 34);

      // Identical regression line y = 3 + 0.5x
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(toX(3), toY(4.5));
      ctx.lineTo(toX(19), toY(12.5));
      ctx.stroke();

      ds.pts.forEach(([x, y]) => {
        const isOut = (idx === 2 && y > 11) || (idx === 3 && x > 15);
        drawPoint(ctx, toX(x), toY(y), isOut ? '#dc2626' : '#1e40af', isOut ? 5.2 : 3.8);
      });
    });

    tel.innerHTML = `
      <span class="tel-badge"><strong>Anscombe-kvartett (EDA)</strong></span>
      <span class="tel-badge tel-bad">Azonos statisztikák (átlag, szórás, r) – mégis 4 teljesen más világ!</span>
    `;
  }

  return { draw };
}
