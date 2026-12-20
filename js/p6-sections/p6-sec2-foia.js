import { drawPoint } from '../math-helpers.js';

export function initP6Section2() {
  const canvas = document.getElementById('canvas-p6-s2');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p6-s2-telemetry');
  const btns = document.querySelectorAll('[data-p6-s2-case]');

  const cases = {
    budget: {
      name: 'Állami költségvetés / közbeszerzés',
      tilt: -0.26,
      winner: 'INFORMÁCIÓSZABADSÁG (Nyilvános)',
      color: '#1e40af',
      badge: 'tel-good',
      reason: 'Kiemelt közérdek fűződik a közpénzek átláthatóságához → kötelező nyilvánosságra hozni.'
    },
    mayor: {
      name: 'Polgármester vagyoni nyilatkozata / végzettsége',
      tilt: 0.0,
      winner: 'MÉRLEGELÉS ELVE (Infotörvény)',
      color: '#b45309',
      badge: 'tel-warn',
      reason: 'Egyszerre közérdekű (átláthatóság) ÉS személyes adat → a tisztséghez kötődő adatok nyilvánosak!'
    },
    medical: {
      name: 'Közszereplő magánorvosi / egészségügyi adata',
      tilt: 0.28,
      winner: 'ADATVÉDELEM / GDPR (Védett)',
      color: '#dc2626',
      badge: 'tel-bad',
      reason: 'A magánszféra és különleges egészségügyi adat védelme felülírja a kíváncsiságot.'
    },
    contract: {
      name: 'Önkormányzati intézményi szerződés',
      tilt: -0.18,
      winner: 'NYILVÁNOS (Személyes részek kitakarva)',
      color: '#0f766e',
      badge: 'tel-good',
      reason: 'A szerződés tartalma közérdekű, a benne lévő magánszemélyes adatok (pl. lakcím) kitakarandók.'
    }
  };

  let cur = 'mayor';
  let curTilt = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p6S2Case;
    });
  });

  function draw(dt) {
    const c = cases[cur];
    curTilt += (c.tilt - curTilt) * Math.min(1, dt * 6);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 2;
    ctx.fillRect(24, 16, 552, 50);
    ctx.strokeRect(24, 16, 552, 50);
    ctx.fillStyle = c.color;
    ctx.font = '700 13px sans-serif';
    ctx.fillText(`Adattípus: ${c.name}`, 36, 46);

    // Balance scale center at (300, 148)
    const cx = 300;
    const cy = 148;
    const arm = 155;
    const dx = Math.cos(curTilt) * arm;
    const dy = Math.sin(curTilt) * arm;

    // Fulcrum triangle
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 4);
    ctx.lineTo(cx - 18, cy + 48);
    ctx.lineTo(cx + 18, cy + 48);
    ctx.closePath();
    ctx.fill();

    // Scale beam
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - dx, cy - dy);
    ctx.lineTo(cx + dx, cy + dy);
    ctx.stroke();
    drawPoint(ctx, cx, cy, '#0f172a', 6);

    // Left pan: Informacioszabadsag (Public)
    const lx = cx - dx;
    const ly = cy - dy + 28;
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - dx, cy - dy);
    ctx.lineTo(lx, ly);
    ctx.stroke();
    ctx.fillStyle = 'rgba(30, 64, 175, 0.1)';
    ctx.strokeStyle = '#1e40af';
    ctx.lineWidth = 2;
    ctx.fillRect(lx - 110, ly, 220, 48);
    ctx.strokeRect(lx - 110, ly, 220, 48);
    ctx.fillStyle = '#1e40af';
    ctx.font = '700 11.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Információszabadság', lx, ly + 20);
    ctx.fillStyle = '#334155';
    ctx.font = '500 10.5px sans-serif';
    ctx.fillText('MINÉL TÖBB LEGYEN NYILVÁNOS', lx, ly + 38);

    // Right pan: GDPR / Adatvedelem (Private)
    const rx = cx + dx;
    const ry = cy + dy + 28;
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy + dy);
    ctx.lineTo(rx, ry);
    ctx.stroke();
    ctx.fillStyle = 'rgba(220, 38, 38, 0.1)';
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2;
    ctx.fillRect(rx - 110, ry, 220, 48);
    ctx.strokeRect(rx - 110, ry, 220, 48);
    ctx.fillStyle = '#dc2626';
    ctx.font = '700 11.5px sans-serif';
    ctx.fillText('Adatvédelem (GDPR)', rx, ry + 20);
    ctx.fillStyle = '#334155';
    ctx.font = '500 10.5px sans-serif';
    ctx.fillText('SZEMÉLYES ADAT MARADJON VÉDETT', rx, ry + 38);
    ctx.textAlign = 'left';

    // Verdict box
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 1.6;
    ctx.fillRect(24, 242, 552, 58);
    ctx.strokeRect(24, 242, 552, 58);
    ctx.fillStyle = c.color;
    ctx.font = '700 12px sans-serif';
    ctx.fillText(`Döntés: ${c.winner}`, 36, 265);
    ctx.fillStyle = '#334155';
    ctx.font = '500 11px sans-serif';
    ctx.fillText(c.reason, 36, 286);

    tel.innerHTML = `
      <span class="tel-badge"><strong>${c.winner}</strong></span>
      <span class="tel-badge ${c.badge}">${c.reason}</span>
    `;
  }

  return { draw };
}
