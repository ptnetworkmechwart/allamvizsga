import { drawPoint } from '../math-helpers.js';

export function initP5Section3() {
  const canvas = document.getElementById('canvas-p5-s3');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p5-s3-telemetry');
  const btns = document.querySelectorAll('[data-p5-s3-sc]');

  const scenarios = {
    ok: {
      name: 'Szabályos adatkezelés (teljes megfelelés)',
      pass: [true, true, true, true, true, true, true],
      msg: 'Mind a 7 GDPR alapelv teljesül, nyilvántartással igazolható!',
      badge: 'tel-good'
    },
    birthday: {
      name: 'Hírlevélhez kötelező születési dátum',
      pass: [true, true, false, true, true, true, false],
      msg: 'Sérül a 3. Adattakarékosság (szükségtelen adat) és a 7. Elszámoltathatóság!',
      badge: 'tel-bad'
    },
    sell: {
      name: 'Feliratkozói lista eladása harmadik félnek',
      pass: [false, false, true, true, true, true, false],
      msg: 'Sérül az 1. Jogszerűség, 2. Célhoz kötöttség és 7. Elszámoltathatóság!',
      badge: 'tel-bad'
    },
    forever: {
      name: 'Megszűnt szerződés adatai örökre tárolva',
      pass: [true, true, true, false, false, true, false],
      msg: 'Sérül az 5. Korlátozott tárolhatóság (és idővel a 4. Pontosság is)!',
      badge: 'tel-warn'
    },
    plaintext: {
      name: 'Titkosítatlan jelszavak nyílt adatbázisban',
      pass: [true, true, true, true, true, false, false],
      msg: 'Sérül a 6. Integritás és bizalmas jelleg + 7. Elszámoltathatóság!',
      badge: 'tel-bad'
    }
  };

  const labels = [
    '1. Jogszerűség, tisztesség, átláthatóság',
    '2. Célhoz kötöttség',
    '3. Adattakarékosság',
    '4. Pontosság',
    '5. Korlátozott tárolhatóság',
    '6. Integritás és bizalmas jelleg',
    '7. Elszámoltathatóság (Accountability)'
  ];

  let cur = 'ok';
  let pulse = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p5S3Sc;
    });
  });

  function draw(dt) {
    pulse += dt * 3;
    const sc = scenarios[cur];

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    labels.forEach((lbl, idx) => {
      const ok = sc.pass[idx];
      const isSeventh = idx === 6;
      const x = isSeventh ? 24 : (idx % 2 === 0 ? 24 : 308);
      const y = isSeventh ? 228 : 20 + Math.floor(idx / 2) * 68;
      const w = isSeventh ? 552 : 268;
      const h = 54;

      ctx.fillStyle = ok ? 'rgba(21, 128, 61, 0.08)' : 'rgba(220, 38, 38, 0.12)';
      ctx.strokeStyle = ok ? '#15803d' : '#dc2626';
      ctx.lineWidth = ok ? 1.5 : 2.3;
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);

      ctx.fillStyle = ok ? '#15803d' : '#b91c1c';
      ctx.font = '700 11.8px sans-serif';
      ctx.fillText(lbl, x + 12, y + 22);
      ctx.font = '600 10.8px ui-monospace, monospace';
      ctx.fillText(ok ? '✓ TELJESÜL' : '✗ SÉRÜL A GDPR ALAPELV', x + 12, y + 41);

      if (!ok) {
        drawPoint(ctx, x + w - 16, y + 18, '#dc2626', 4.5 + Math.sin(pulse) * 1.2);
      }
    });

    ctx.fillStyle = '#475569';
    ctx.font = '500 11px sans-serif';
    ctx.fillText(sc.msg, 24, 304);

    tel.innerHTML = `
      <span class="tel-badge"><strong>Helyzet:</strong> ${sc.name}</span>
      <span class="tel-badge ${sc.badge}">${sc.msg}</span>
    `;
  }

  return { draw };
}
