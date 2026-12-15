import { drawPoint } from '../math-helpers.js';

export function initP5Section5() {
  const canvas = document.getElementById('canvas-p5-s5');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p5-s5-telemetry');
  const btns = document.querySelectorAll('[data-p5-s5-inc]');

  const incidents = {
    encrypted: {
      name: 'Titkosított laptop elvesztése',
      type: 'Rendelkezésre állás (van mentés, erős titkosítás)',
      risk: 'Nincs valószínűsíthető kockázat',
      notifyNaih: false,
      notifyUsers: false,
      color: '#15803d',
      badge: 'tel-good',
      note: 'Sem a NAIH felé, sem az érintetteknek nem kötelező jelenteni (belső nyilvántartás kell).'
    },
    medium: {
      name: 'Téves e-mail / belső jogosultsági hiba',
      type: 'Bizalmasság sérülése (korlátozott körben)',
      risk: 'Valószínűsíthetően kockázattal jár',
      notifyNaih: true,
      notifyUsers: false,
      color: '#b45309',
      badge: 'tel-warn',
      note: 'A NAIH-nak 72 órán belül jelenteni kell! Az érintetteket nem kötelező, ha nincs magas kockázat.'
    },
    high: {
      name: 'Titkosítatlan ügyfél- és kártyaadat szivárgás',
      type: 'Bizalmasság súlyos sérülése',
      risk: 'MAGAS kockázat a jogokra nézve!',
      notifyNaih: true,
      notifyUsers: true,
      color: '#dc2626',
      badge: 'tel-bad',
      note: 'Kettős kötelezettség: NAIH-nak ≤ 72 óra ÉS az érintettek azonnali tájékoztatása!'
    },
    mitigated: {
      name: 'Adatszivárgás, de a támadó hozzáférése azonnal elhárítva',
      type: 'Magas kockázat utólag elhárítva / biztonsági intézkedés',
      risk: 'Kockázat kezelve (hatóság felé értékelendő)',
      notifyNaih: true,
      notifyUsers: false,
      color: '#1e40af',
      badge: 'tel-warn',
      note: 'A NAIH-nak be kell jelenteni, de az érintetteket nem kötelező, ha a magas kockázatot elhárították.'
    }
  };

  let cur = 'high';
  let clock = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p5S5Inc;
      clock = 0;
    });
  });

  function drawStatusCard(x, y, w, h, title, yes, detail, yesColor) {
    ctx.fillStyle = yes ? 'rgba(220, 38, 38, 0.1)' : 'rgba(21, 128, 61, 0.08)';
    ctx.strokeStyle = yes ? yesColor : '#15803d';
    ctx.lineWidth = 2;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = yes ? yesColor : '#15803d';
    ctx.font = '700 12.5px sans-serif';
    ctx.fillText(title, x + 12, y + 25);
    ctx.font = '700 13px ui-monospace, monospace';
    ctx.fillText(yes ? 'KÖTELEZŐ JELENTENI' : 'NEM KÖTELEZŐ', x + 12, y + 49);
    ctx.fillStyle = '#334155';
    ctx.font = '500 11px sans-serif';
    ctx.fillText(detail, x + 12, y + 71);
  }

  function draw(dt) {
    clock = (clock + dt * 14) % 72;
    const inc = incidents[cur];

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top incident box
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = inc.color;
    ctx.lineWidth = 2;
    ctx.fillRect(24, 18, 552, 66);
    ctx.strokeRect(24, 18, 552, 66);
    ctx.fillStyle = inc.color;
    ctx.font = '700 13px sans-serif';
    ctx.fillText(`Incidens: ${inc.name}`, 38, 43);
    ctx.fillStyle = '#334155';
    ctx.font = '600 11.2px sans-serif';
    ctx.fillText(`Sérülés: ${inc.type}  •  Kockázat: ${inc.risk}`, 38, 66);

    // 72-hour progress bar
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(24, 98, 552, 22);
    if (inc.notifyNaih) {
      ctx.fillStyle = inc.color;
      ctx.fillRect(24, 98, (clock / 72) * 552, 22);
      drawPoint(ctx, 24 + (clock / 72) * 552, 109, '#111827', 5);
    }
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 11px ui-monospace, monospace';
    ctx.fillText(
      inc.notifyNaih
        ? `72 ÓRÁS HATÁRIDŐ A NAIH FELÉ  (eltelt: ${Math.floor(clock)}h / 72h)`
        : 'NINCS 72 ÓRÁS JELENTÉSI KÉNYSZER (kockázatmentes)',
      34,
      113
    );

    // Decision cards: A) NAIH and B) Users
    drawStatusCard(
      24, 138, 266, 88,
      'A) Hatóság (NAIH)',
      inc.notifyNaih,
      'Feltétel: valószínűsíthető kockázat (≤ 72 óra)',
      '#b45309'
    );
    drawStatusCard(
      310, 138, 266, 88,
      'B) Érintettek (Felhasználók)',
      inc.notifyUsers,
      'Feltétel: valószínűsíthető MAGAS kockázat',
      '#dc2626'
    );

    // NAIH 3 roles bar at bottom
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.fillRect(24, 242, 552, 62);
    ctx.strokeRect(24, 242, 552, 62);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 11.5px sans-serif';
    ctx.fillText('NAIH 3 fő szerepe:  1. Felügyelet („Rendőr”)   •   2. Jogérvényesítés („Panasziroda”)   •   3. Tanácsadás („Szakértő”)', 36, 265);
    ctx.fillStyle = '#475569';
    ctx.font = '500 11px sans-serif';
    ctx.fillText(inc.note, 36, 288);

    tel.innerHTML = `
      <span class="tel-badge"><strong>${inc.name}</strong></span>
      <span class="tel-badge ${inc.badge}">${inc.note}</span>
    `;
  }

  return { draw };
}
