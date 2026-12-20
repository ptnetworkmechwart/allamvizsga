import { drawPoint } from '../math-helpers.js';

export function initP6Section3() {
  const canvas = document.getElementById('canvas-p6-s3');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p6-s3-telemetry');
  const btns = document.querySelectorAll('[data-p6-s3-case]');

  const rulings = {
    schrems: {
      title: '1. Schrems I (2015) & Schrems II (2020)',
      subject: 'EU ↔ USA transzatlanti adattovábbítás',
      leftNode: 'EU Polgár Adatai',
      rightNode: 'USA Szerverek (tömeges megfigyelés)',
      color: '#dc2626',
      blocked: true,
      decision: 'Safe Harbor (2015) és Privacy Shield (2020) érvénytelenítve!',
      impact: 'Nincs „lényegében egyenértékű” védelem → szigorú USA adattovábbítási korlát.'
    },
    google: {
      title: '2. Google Spain / Costeja (2014)',
      subject: 'Internetes keresőmotorok felelőssége',
      leftNode: 'Érintett (Costeja)',
      rightNode: 'Google Kereső (Adatkezelő)',
      color: '#1e40af',
      blocked: false,
      decision: 'Elavult, irreleváns vagy sértő találati linkek eltávolítása (delisting).',
      impact: 'Lerakja a „Felejtéshez való jog” alapjait, amit a GDPR kodifikált.'
    },
    tele2: {
      title: '3. Tele2 Sverige AB & Watson (2016)',
      subject: 'Elektronikus hírközlési adatok megőrzése',
      leftNode: 'Minden polgár hívás/helyadata',
      rightNode: 'Általános (blanket) tárolás',
      color: '#b45309',
      blocked: true,
      decision: 'Az általános, válogatás nélküli adatmegőrzés EU-joggal ellentétes!',
      impact: 'Csak célzottan, súlyos bűncselekményeknél, szigorú feltételekkel engedett.'
    },
    weltimmo: {
      title: '4. Weltimmo ügy (2015)',
      subject: 'Adatvédelmi hatóságok joghatósága („letelepedés”)',
      leftNode: 'Magyar NAIH',
      rightNode: 'Szlovák cég (magyar weboldal)',
      color: '#0f766e',
      blocked: false,
      decision: 'A magyar NAIH eljárhat a más EU-tagállamban bejegyzett cég ellen is.',
      impact: 'Ha egy cég adott ország piacára céloz, az ottani hatóság szankcionálhatja.'
    }
  };

  let cur = 'schrems';
  let t = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p6S3Case;
      t = 0;
    });
  });

  function draw(dt) {
    t = (t + dt * 0.6) % 1;
    const r = rulings[cur];

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 2;
    ctx.fillRect(24, 18, 552, 54);
    ctx.strokeRect(24, 18, 552, 54);
    ctx.fillStyle = r.color;
    ctx.font = '700 13.5px sans-serif';
    ctx.fillText(r.title, 38, 42);
    ctx.fillStyle = '#475569';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(`Tárgy: ${r.subject}`, 38, 61);

    // Left & Right actors
    ctx.fillStyle = 'rgba(30, 64, 175, 0.07)';
    ctx.strokeStyle = '#1e40af';
    ctx.fillRect(24, 96, 186, 86);
    ctx.strokeRect(24, 96, 186, 86);
    ctx.fillStyle = '#1e40af';
    ctx.font = '700 11.5px sans-serif';
    ctx.fillText(r.leftNode, 34, 143);

    ctx.fillStyle = r.blocked ? 'rgba(220, 38, 38, 0.08)' : 'rgba(15, 118, 110, 0.08)';
    ctx.strokeStyle = r.color;
    ctx.fillRect(390, 96, 186, 86);
    ctx.strokeRect(390, 96, 186, 86);
    ctx.fillStyle = r.color;
    ctx.font = '700 11.5px sans-serif';
    ctx.fillText(r.rightNode.slice(0, 26), 398, 134);
    if (r.rightNode.length > 26) {
      ctx.font = '500 10.5px sans-serif';
      ctx.fillText(r.rightNode.slice(26), 398, 152);
    }

    // Connection / CJEU Gate
    ctx.strokeStyle = r.blocked ? '#dc2626' : '#0f766e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(210, 139);
    ctx.lineTo(390, 139);
    ctx.stroke();

    if (r.blocked) {
      const px = 216 + Math.min(0.45, t) * 168;
      drawPoint(ctx, px, 139, '#dc2626', 6.5);
      // Barrier wall at x=300
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(300, 108);
      ctx.lineTo(300, 170);
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.font = '700 10.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('EUB ÉRVÉNYTELENÍTÉS', 300, 98);
    } else {
      drawPoint(ctx, 216 + t * 168, 139, r.color, 6.5);
      ctx.fillStyle = r.color;
      ctx.font = '700 10.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('EUB JOGÉRTELMEZÉS ✓', 300, 126);
    }
    ctx.textAlign = 'left';

    // Bottom ruling summary
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.fillRect(24, 206, 552, 92);
    ctx.strokeRect(24, 206, 552, 92);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 12px sans-serif';
    ctx.fillText(`Döntés: ${r.decision}`, 36, 236);
    ctx.fillStyle = '#334155';
    ctx.font = '500 11.5px sans-serif';
    ctx.fillText(`Hatása: ${r.impact}`, 36, 266);

    tel.innerHTML = `
      <span class="tel-badge"><strong>${r.title}</strong></span>
      <span class="tel-badge tel-good">${r.impact}</span>
    `;
  }

  return { draw };
}
