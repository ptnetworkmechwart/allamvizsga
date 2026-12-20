import { drawPoint } from '../math-helpers.js';

export function initP3Section1() {
  const canvas = document.getElementById('canvas-p3-s1');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p3-s1-telemetry');
  const btns = document.querySelectorAll('[data-p3-s1-mode]');

  let mode = 'preattentive';
  let t = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      mode = b.dataset.p3S1Mode;
    });
  });

  function draw(dt) {
    t += dt * 2.5;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (mode === 'preattentive') {
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 13px sans-serif';
      ctx.fillText('Pre-attentív feldolgozás: egyetlen piros elem azonnal kiugrik (<200 ms)!', 24, 30);
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 11; c++) {
          const x = 50 + c * 50;
          const y = 72 + r * 42;
          const isTarget = r === 2 && c === 7;
          drawPoint(ctx, x, y, isTarget ? '#dc2626' : '#94a3b8', isTarget ? 10 + Math.sin(t) * 1.4 : 7);
        }
      }
      tel.innerHTML = `<span class="tel-badge"><strong>Pre-attentív feldolgozás</strong></span><span class="tel-badge tel-good">Szín, méret és forma tudatos keresés nélkül kiemel!</span>`;
    } else if (mode === 'proximity') {
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 13px sans-serif';
      ctx.fillText('Gestalt – Közelség elve: a közel lévő pontokat egy csoportnak látjuk', 24, 30);
      [0, 1, 2].forEach((g) => {
        const gx = 75 + g * 185;
        ctx.strokeStyle = 'rgba(30, 64, 175, 0.25)';
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(gx - 24, 72, 116, 152);
        ctx.setLineDash([]);
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 3; c++) {
            drawPoint(ctx, gx + c * 34, 96 + r * 36, '#1e40af', 7);
          }
        }
      });
      tel.innerHTML = `<span class="tel-badge"><strong>Gestalt: Közelség</strong></span><span class="tel-badge tel-good">Térközökkel természetes adatcsoportok alakíthatók ki.</span>`;
    } else if (mode === 'similarity') {
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 13px sans-serif';
      ctx.fillText('Gestalt – Hasonlóság elve: az azonos színű/formájú elemek összetartoznak', 24, 30);
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 8; c++) {
          const x = 66 + c * 66;
          const y = 84 + r * 48;
          if (r % 2 === 0) {
            drawPoint(ctx, x, y, '#dc2626', 8);
          } else {
            ctx.fillStyle = '#0f766e';
            ctx.fillRect(x - 8, y - 8, 16, 16);
          }
        }
      }
      tel.innerHTML = `<span class="tel-badge"><strong>Gestalt: Hasonlóság</strong></span><span class="tel-badge tel-good">Szín és alak segíti a kategóriák gyors szétválasztását.</span>`;
    } else {
      // History timeline
      const hist = [
        ['1600-as évek', 'Graunt & Petty', 'Demográfia'],
        ['1700-as évek', 'W. Playfair', 'Vonal & Kör'],
        ['1850-es évek', 'F. Nightingale', 'Kórházi stat.'],
        ['20. század', 'Számítógépek', 'Komplex ábrák'],
        ['Ma', 'Digitális kor', 'Interaktív web']
      ];
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(56, 145);
      ctx.lineTo(544, 145);
      ctx.stroke();
      hist.forEach(([y, n, s], i) => {
        const x = 56 + i * 122;
        drawPoint(ctx, x, 145, '#dc2626', 8);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#dc2626';
        ctx.font = '700 11px sans-serif';
        ctx.fillText(y, x, 118);
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 11px sans-serif';
        ctx.fillText(n, x, 174);
        ctx.fillStyle = '#475569';
        ctx.font = '500 10.5px sans-serif';
        ctx.fillText(s, x, 192);
      });
      ctx.textAlign = 'left';
      tel.innerHTML = `<span class="tel-badge"><strong>Történeti mérföldkövek</strong></span><span class="tel-badge tel-good">Graunt → Playfair → Nightingale → Digitális forradalom.</span>`;
    }
  }

  return { draw };
}
