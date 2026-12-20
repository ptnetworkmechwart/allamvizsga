import { drawPoint } from '../math-helpers.js';

export function initP6Section4() {
  const canvas = document.getElementById('canvas-p6-s4');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p6-s4-telemetry');
  const btns = document.querySelectorAll('[data-p6-s4-zone]');

  const zones = {
    overlap: {
      name: 'Egybeeső zóna: Jogszerű ÉS Etikus',
      px: 300,
      py: 145,
      color: '#15803d',
      badge: 'tel-good',
      desc: 'Magánélet védelme, valódi önrendelkezés, átláthatóság és tisztesség: az etika elveit a GDPR kötelezővé tette.'
    },
    choice: {
      name: 'Szürke Zóna: „Beleegyezés” kudarca (pl. okosváros)',
      px: 405,
      py: 132,
      color: '#dc2626',
      badge: 'tel-warn',
      desc: 'Papíron „hozzájárult”, de az egyénnek nincs valódi választása – jogilag lehet formális, etikailag hibás.'
    },
    bias: {
      name: 'Szürke Zóna: Algoritmikus torzítás (Bias)',
      px: 428,
      py: 162,
      color: '#b45309',
      badge: 'tel-bad',
      desc: 'Egy modell lehet GDPR-kompatibilis, mégis etikátlan, ha nem/kor/lakóhely alapján rendszerszinten diszkriminál.'
    },
    manip: {
      name: 'Szürke Zóna: Viselkedési manipuláció',
      px: 392,
      py: 180,
      color: '#7c3aed',
      badge: 'tel-warn',
      desc: 'Ha volt tájékoztatás, jogilag megállhat – de az etika kérdőre vonja a politikai/vásárlási befolyásolást.'
    }
  };

  let cur = 'overlap';
  let pulse = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p6S4Zone;
    });
  });

  function draw(dt) {
    pulse += dt * 3;
    const z = zones[cur];

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Venn Diagram: Law (left) vs Ethics (right, wider scope)
    ctx.fillStyle = 'rgba(30, 64, 175, 0.10)';
    ctx.strokeStyle = '#1e40af';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(225, 145, 102, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(220, 38, 38, 0.09)';
    ctx.strokeStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(365, 145, 114, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1e40af';
    ctx.font = '700 12px sans-serif';
    ctx.fillText('JOGI KERET (GDPR)', 135, 32);
    ctx.fillStyle = '#475569';
    ctx.font = '500 10.5px sans-serif';
    ctx.fillText('Minimum szabályok', 142, 48);

    ctx.fillStyle = '#b91c1c';
    ctx.font = '700 12px sans-serif';
    ctx.fillText('ADATETIKA („SZÜRKE ZÓNA”)', 325, 32);
    ctx.fillStyle = '#475569';
    ctx.font = '500 10.5px sans-serif';
    ctx.fillText('„Jogszerű, de helyes-e?”', 345, 48);

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 11px sans-serif';
    ctx.fillText('Egybeesés', 268, 120);
    ctx.font = '500 10px sans-serif';
    ctx.fillText('Magánélet,', 270, 136);
    ctx.fillText('Átláthatóság', 266, 150);

    // Highlight active point
    ctx.fillStyle = 'rgba(220, 38, 38, 0.16)';
    ctx.beginPath();
    ctx.arc(z.px, z.py, 15 + Math.sin(pulse) * 2.5, 0, Math.PI * 2);
    ctx.fill();
    drawPoint(ctx, z.px, z.py, z.color, 7);

    // Bottom detail
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = z.color;
    ctx.lineWidth = 1.6;
    ctx.fillRect(24, 246, 552, 54);
    ctx.strokeRect(24, 246, 552, 54);
    ctx.fillStyle = z.color;
    ctx.font = '700 12px sans-serif';
    ctx.fillText(z.name, 36, 267);
    ctx.fillStyle = '#334155';
    ctx.font = '500 10.8px sans-serif';
    ctx.fillText(z.desc.slice(0, 88), 36, 287);

    tel.innerHTML = `
      <span class="tel-badge"><strong>${z.name}</strong></span>
      <span class="tel-badge ${z.badge}">${z.desc}</span>
    `;
  }

  return { draw };
}
