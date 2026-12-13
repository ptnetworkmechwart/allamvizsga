import { drawPoint } from '../math-helpers.js';

export function initT1Section1() {
  const canvas = document.getElementById('canvas-t1-s1');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t1-s1-telemetry');
  const btns = document.querySelectorAll('[data-t1-s1-sc]');

  const scenarios = {
    ok: {
      name: 'Normál biztonságos működés',
      c: true, i: true, a: true, acc: true,
      msg: 'Minden cél teljesül → Garancia (Assurance) fennáll.',
      badge: 'tel-good'
    },
    leak: {
      name: 'Titkosítatlan adatszivárgás',
      c: false, i: true, a: true, acc: true,
      msg: 'Sérül a Bizalmasság (C)! Megoldás: titkosítás, hozzáférés-szabályozás.',
      badge: 'tel-bad'
    },
    tamper: {
      name: 'Adat manipulálása átvitelkor',
      c: true, i: false, a: true, acc: true,
      msg: 'Sérül a Sértetlenség (I) és Hitelesség! Megoldás: MAC / digitális aláírás.',
      badge: 'tel-bad'
    },
    ddos: {
      name: 'Szerver túlterhelés (DDoS)',
      c: true, i: true, a: false, acc: true,
      msg: 'Sérül a Rendelkezésre állás (A)! Megoldás: szűrés, redundancia.',
      badge: 'tel-warn'
    },
    nolog: {
      name: 'Naplózás hiánya (letagadás)',
      c: true, i: true, a: true, acc: false,
      msg: 'Sérül a Nyomonkövethetőség (Accountability)! Nem bizonyítható, ki tette.',
      badge: 'tel-warn'
    }
  };

  let cur = 'ok';
  let pulse = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.t1S1Sc;
    });
  });

  function drawPillarBox(x, y, w, h, title, sub, ok) {
    ctx.save();
    ctx.fillStyle = ok ? 'rgba(21, 128, 61, 0.08)' : 'rgba(220, 38, 38, 0.12)';
    ctx.strokeStyle = ok ? '#15803d' : '#dc2626';
    ctx.lineWidth = ok ? 1.8 : 2.5;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = ok ? '#15803d' : '#dc2626';
    ctx.font = '700 13px -apple-system, sans-serif';
    ctx.fillText(title, x + 12, y + 24);
    ctx.fillStyle = '#334155';
    ctx.font = '500 11px sans-serif';
    ctx.fillText(sub, x + 12, y + 44);
    ctx.font = '700 11.5px ui-monospace, monospace';
    ctx.fillStyle = ok ? '#15803d' : '#dc2626';
    ctx.fillText(ok ? 'ÁLLAPOT: RENDKBEN' : 'ÁLLAPOT: SÉRÜLT!', x + 12, y + 66);
    ctx.restore();
  }

  function draw(dt) {
    pulse += dt * 3;
    const sc = scenarios[cur];

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // CIA Triangle top-left/right/bottom + Accountability + Assurance
    drawPillarBox(24, 24, 260, 82, 'C – Confidentiality (Bizalmasság)', 'Csak jogosultak láthatják', sc.c);
    drawPillarBox(316, 24, 260, 82, 'I – Integrity (Sértetlenség)', 'Adat és rendszer módosítatlan', sc.i);
    drawPillarBox(24, 126, 260, 82, 'A – Availability (Rendelkezésre állás)', 'Szükséges időben elérhető', sc.a);
    drawPillarBox(316, 126, 260, 82, 'Nyomonkövethetőség (Accountability)', 'Naplózás, letagadhatatlanság', sc.acc);

    const allOk = sc.c && sc.i && sc.a && sc.acc;
    ctx.save();
    ctx.fillStyle = allOk ? 'rgba(29, 78, 216, 0.08)' : 'rgba(180, 83, 9, 0.1)';
    ctx.strokeStyle = allOk ? '#1d4ed8' : '#b45309';
    ctx.lineWidth = 2;
    ctx.fillRect(24, 234, 552, 66);
    ctx.strokeRect(24, 234, 552, 66);
    ctx.fillStyle = allOk ? '#1d4ed8' : '#b45309';
    ctx.font = '700 13px -apple-system, sans-serif';
    ctx.fillText(
      allOk ? 'Garancia (Assurance): A rendszer megbízhatóan teljesíti mind a 4 célt.' : 'Garancia sérült: legalább egy biztonsági pillér kompromittálódott!',
      40, 262
    );
    ctx.fillStyle = '#475569';
    ctx.font = '500 11.5px sans-serif';
    ctx.fillText(sc.msg, 40, 284);
    ctx.restore();

    drawPoint(ctx, 560, 252, allOk ? '#15803d' : '#dc2626', 6 + Math.sin(pulse) * 1.2);

    tel.innerHTML = `
      <span class="tel-badge"><strong>${sc.name}</strong></span>
      <span class="tel-badge ${sc.badge}">${sc.msg}</span>
    `;
  }

  return { draw };
}
