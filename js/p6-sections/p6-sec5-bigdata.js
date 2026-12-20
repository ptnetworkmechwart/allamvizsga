import { drawPoint } from '../math-helpers.js';

export function initP6Section5() {
  const canvas = document.getElementById('canvas-p6-s5');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p6-s5-telemetry');
  const btns = document.querySelectorAll('[data-p6-s5-issue]');

  const issues = {
    purpose: {
      kind: 'JOGI KONFLIKTUS',
      title: 'Célhoz kötöttség vs. Adatbányászat',
      gdpr: 'Előre meghatározott, egyértelmű cél kell az adatgyűjtés előtt.',
      bigdata: 'Adatgyűjtés előre nem látott, jövőbeli mintázatok reményében.',
      risk: 'Sérti a GDPR célhoz kötöttség elvét!',
      color: '#dc2626'
    },
    minimize: {
      kind: 'JOGI KONFLIKTUS',
      title: 'Adatminimalizálás vs. „Mindent gyűjtünk”',
      gdpr: 'Csak a célhoz elengedhetetlenül szükséges adat gyűjthető.',
      bigdata: '„Minden adat hasznos lehet később” → adatmaximalizálás.',
      risk: 'Sérti az adattakarékosság (minimalizálás) elvét!',
      color: '#b91c1c'
    },
    profiling: {
      kind: 'JOGI KONFLIKTUS',
      title: 'Jogos érdek kiterjesztése & Automatizált döntés',
      gdpr: 'Tiltja a joghatással járó, kizárólag automatizált döntést (pl. hitel).',
      bigdata: 'Profitérdek „Jogos Érdek”-ként való használata jövőbeli profilozáshoz.',
      risk: 'A cég profitérdeke nem írhatja felül az érintett alapjogait!',
      color: '#b45309'
    },
    bias: {
      kind: 'ETIKAI KÉRDÉS (Szürke zóna)',
      title: 'Algoritmusos Torzítás (Bias) & „Fekete Doboz”',
      gdpr: 'Látszólag jogszerűen tanított MI-modell is lehet torzított.',
      bigdata: 'Múltbeli előítéletek felerősítése + átláthatatlan döntési okok.',
      risk: 'Etikátlan emberi sorsokról dönteni megmagyarázhatatlan algoritmussal!',
      color: '#7c3aed'
    },
    illusion: {
      kind: 'ETIKAI KÉRDÉS (Szürke zóna)',
      title: 'A Hozzájárulás Illúziója',
      gdpr: 'Formálisan rákattint az „Elfogadom” gombra.',
      bigdata: 'A felhasználó nem érti a mögöttes komplex profilalkotást.',
      risk: 'Valódi beleegyezés vagy digitális manipuláció?',
      color: '#1e40af'
    }
  };

  let cur = 'purpose';
  let t = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p6S5Issue;
    });
  });

  function draw(dt) {
    t += dt * 3;
    const is = issues[cur];

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = is.color;
    ctx.lineWidth = 2;
    ctx.fillRect(24, 18, 552, 50);
    ctx.strokeRect(24, 18, 552, 50);
    ctx.fillStyle = is.color;
    ctx.font = '700 13px sans-serif';
    ctx.fillText(`${is.kind}: ${is.title}`, 38, 48);

    // Left: GDPR principle
    ctx.fillStyle = 'rgba(21, 128, 61, 0.08)';
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 1.8;
    ctx.fillRect(24, 92, 240, 118);
    ctx.strokeRect(24, 92, 240, 118);
    ctx.fillStyle = '#15803d';
    ctx.font = '700 12px sans-serif';
    ctx.fillText('Európai Jog / GDPR Elv', 36, 116);
    ctx.fillStyle = '#1e293b';
    ctx.font = '500 11px sans-serif';
    ctx.fillText(is.gdpr.slice(0, 34), 36, 144);
    ctx.fillText(is.gdpr.slice(34, 68), 36, 163);

    // Right: Big Data reality
    ctx.fillStyle = 'rgba(220, 38, 38, 0.08)';
    ctx.strokeStyle = '#dc2626';
    ctx.fillRect(336, 92, 240, 118);
    ctx.strokeRect(336, 92, 240, 118);
    ctx.fillStyle = '#b91c1c';
    ctx.font = '700 12px sans-serif';
    ctx.fillText('Big Data / MI Gyakorlat', 348, 116);
    ctx.fillStyle = '#1e293b';
    ctx.font = '500 11px sans-serif';
    ctx.fillText(is.bigdata.slice(0, 34), 348, 144);
    ctx.fillText(is.bigdata.slice(34, 70), 348, 163);

    // Collision flash in middle
    ctx.strokeStyle = is.color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(264, 151);
    ctx.lineTo(336, 151);
    ctx.stroke();
    drawPoint(ctx, 300, 151, is.color, 7 + Math.sin(t) * 2);
    ctx.fillStyle = is.color;
    ctx.font = '700 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ÜTKÖZÉS', 300, 134);
    ctx.textAlign = 'left';

    // Verdict bar
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.fillRect(24, 232, 552, 66);
    ctx.strokeRect(24, 232, 552, 66);
    ctx.fillStyle = is.color;
    ctx.font = '700 12px sans-serif';
    ctx.fillText('Következmény:', 36, 256);
    ctx.fillStyle = '#0f172a';
    ctx.font = '600 11.5px sans-serif';
    ctx.fillText(is.risk, 36, 278);

    tel.innerHTML = `
      <span class="tel-badge"><strong>${is.kind}</strong></span>
      <span class="tel-badge tel-bad">${is.risk}</span>
    `;
  }

  return { draw };
}
