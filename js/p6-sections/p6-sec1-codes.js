import { drawPoint } from '../math-helpers.js';

export function initP6Section1() {
  const canvas = document.getElementById('canvas-p6-s1');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p6-s1-telemetry');
  const btns = document.querySelectorAll('[data-p6-s1-mode]');

  const modes = {
    none: {
      name: 'Nincs jóváhagyott magatartási kódex',
      color: '#b45309',
      badge: 'tel-warn',
      legal: [
        '✗ Általános GDPR szöveg – nincs ágazati fordítás',
        '✗ Elszámoltathatóságot külön, nehezebben kell igazolni',
        '✗ Nincs NAIH által jóváhagyott ágazati pecsét',
        '✗ Bírságnál nincs kódex-alapú enyhítő körülmény'
      ],
      social: [
        '• Belső dolgozói döntések bizonytalanabbak',
        '• Átlagos ügyfélbizalom a piacon',
        '• Általános tájékoztató szövegek'
      ],
      summary: 'A cégnek önállóan kell bizonyítania minden elv teljesülését.'
    },
    approved: {
      name: 'Jóváhagyott Magatartási Kódex (NAIH + független felügyelet)',
      color: '#15803d',
      badge: 'tel-good',
      legal: [
        '✓ Szektorspecifikus irányelvek (pl. egészségügy, marketing)',
        '✓ Proaktív megfelelés & elszámoltathatóság igazolása',
        '✓ Formális NAIH jóváhagyás + független felügyeleti szerv',
        '✓ Szankciók enyhítése bírság kiszabásakor!'
      ],
      social: [
        '✓ Etikus adatkezelési iránytű munkavállalóknak',
        '✓ Nyilvános elköteleződés → erősebb ügyfélbizalom',
        '✓ GDPR-nál konkrétabb, átláthatóbb tájékoztatás'
      ],
      summary: 'Kettős haszon: jogi védelem/enyhítés + magasabb társadalmi bizalom.'
    }
  };

  let cur = 'approved';
  let pulse = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p6S1Mode;
    });
  });

  function draw(dt) {
    pulse += dt * 2.5;
    const m = modes[cur];

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top banner
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = m.color;
    ctx.lineWidth = 2;
    ctx.fillRect(24, 18, 552, 52);
    ctx.strokeRect(24, 18, 552, 52);
    ctx.fillStyle = m.color;
    ctx.font = '700 13px sans-serif';
    ctx.fillText(m.name, 38, 49);
    drawPoint(ctx, 556, 44, m.color, 5.5 + Math.sin(pulse) * 1.2);

    // Left box: 1. Jogi Szerep (Elszamoltathatosag)
    ctx.fillStyle = cur === 'approved' ? 'rgba(21, 128, 61, 0.06)' : 'rgba(180, 83, 9, 0.07)';
    ctx.strokeStyle = m.color;
    ctx.lineWidth = 1.8;
    ctx.fillRect(24, 86, 266, 178);
    ctx.strokeRect(24, 86, 266, 178);
    ctx.fillStyle = m.color;
    ctx.font = '700 12px sans-serif';
    ctx.fillText('1. „Elszámoltathatóság” (Jogi Szerep)', 34, 110);
    ctx.fillStyle = '#1e293b';
    ctx.font = '500 10.8px sans-serif';
    m.legal.forEach((line, i) => {
      ctx.fillText(line.slice(0, 44), 34, 138 + i * 31);
    });

    // Right box: 2. Etikai es Bizalomerosito Szerep
    ctx.fillStyle = 'rgba(220, 38, 38, 0.05)';
    ctx.strokeStyle = '#dc2626';
    ctx.fillRect(310, 86, 266, 178);
    ctx.strokeRect(310, 86, 266, 178);
    ctx.fillStyle = '#b91c1c';
    ctx.font = '700 12px sans-serif';
    ctx.fillText('2. Etikai & Bizalomerősítő (Társadalmi)', 320, 110);
    ctx.fillStyle = '#1e293b';
    ctx.font = '500 10.8px sans-serif';
    m.social.forEach((line, i) => {
      ctx.fillText(line.slice(0, 44), 320, 142 + i * 36);
    });

    ctx.fillStyle = '#475569';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(m.summary, 24, 292);

    tel.innerHTML = `
      <span class="tel-badge"><strong>${m.name}</strong></span>
      <span class="tel-badge ${m.badge}">${m.summary}</span>
    `;
  }

  return { draw };
}
