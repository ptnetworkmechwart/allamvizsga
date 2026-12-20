import { drawPoint } from '../math-helpers.js';

export function initP1Section1() {
  const canvas = document.getElementById('canvas-p1-s1');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p1-s1-telemetry');
  const btns = document.querySelectorAll('[data-p1-s1-layer]');

  const layers = {
    compute: {
      title: '1. Számítási erőforrások (Compute)',
      color: '#dc2626',
      cards: [
        { t: 'Virtuális gépek (VM)', s: 'Teljes OS emuláció egy fizikai szerveren.' },
        { t: 'Konténerek (Docker/K8s)', s: 'Könnyű, host OS magot megosztó izoláció.' },
        { t: 'Serverless / Functions', s: 'Csak kódot adsz, a felhő skáláz mindent.' }
      ],
      note: 'Absztrakció nő balról jobbra: VM → Konténer → Serverless.'
    },
    storage: {
      title: '2. Tárolási megoldások (Storage)',
      color: '#1e40af',
      cards: [
        { t: 'Blokktárolás (Block)', s: 'Virtuális merevlemez – gyors adatbázisoknak.' },
        { t: 'Fájltárolás (File)', s: 'Közös hálózati meghajtó több gépnek.' },
        { t: 'Objektumtárolás (Object)', s: 'Strukturálatlan adat (kép/videó), HTTP(S).' }
      ],
      note: 'Mindegyik más feladatra optimalizált: DB, megosztás vagy nagy média.'
    },
    network: {
      title: '3. Hálózat (Networking)',
      color: '#0f766e',
      cards: [
        { t: 'VPC (Virtuális hálózat)', s: 'Logikailag elszigetelt saját IP-topológia.' },
        { t: 'Load Balancer', s: 'Bejövő forgalom egyenletes elosztása.' },
        { t: 'Firewalls & Sec. Groups', s: 'Be- és kimenő forgalom szűrése.' }
      ],
      note: 'A hálózati réteg választja el a bérlőket és védi az erőforrásokat.'
    }
  };

  const nist = ['Önkiszolgálás', 'Széles hálózati elérés', 'Erőforrás-készletezés', 'Gyors rugalmasság', 'Mért szolgáltatás'];
  let cur = 'compute';
  let t = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p1S1Layer;
    });
  });

  function draw(dt) {
    t += dt * 2.4;
    const l = layers[cur];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // NIST 5 pills at top
    ctx.fillStyle = '#475569';
    ctx.font = '700 11px sans-serif';
    ctx.fillText('NIST 5 alapjellemző:', 20, 24);
    nist.forEach((n, i) => {
      const x = 20 + i * 114;
      ctx.fillStyle = 'rgba(220, 38, 38, 0.08)';
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.35)';
      ctx.lineWidth = 1;
      ctx.fillRect(x, 32, 108, 24);
      ctx.strokeRect(x, 32, 108, 24);
      ctx.fillStyle = '#991b1b';
      ctx.font = '600 9.5px sans-serif';
      ctx.fillText(n, x + 5, 48);
    });

    // Selected layer banner
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = l.color;
    ctx.lineWidth = 2;
    ctx.fillRect(20, 72, 560, 42);
    ctx.strokeRect(20, 72, 560, 42);
    ctx.fillStyle = l.color;
    ctx.font = '700 13.5px sans-serif';
    ctx.fillText(l.title, 34, 98);
    drawPoint(ctx, 560, 93, l.color, 5.5 + Math.sin(t) * 1.3);

    // 3 Cards
    l.cards.forEach((c, idx) => {
      const x = 20 + idx * 190;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = l.color;
      ctx.lineWidth = 1.6;
      ctx.fillRect(x, 130, 180, 118);
      ctx.strokeRect(x, 130, 180, 118);

      ctx.fillStyle = l.color;
      ctx.font = '700 11.8px sans-serif';
      ctx.fillText(c.t, x + 10, 156);

      ctx.fillStyle = '#334155';
      ctx.font = '500 10.8px sans-serif';
      const words = c.s.split(' ');
      let line = '', y = 182;
      for (const w of words) {
        if ((line + w).length > 24) {
          ctx.fillText(line, x + 10, y);
          y += 17;
          line = w + ' ';
        } else {
          line += w + ' ';
        }
      }
      ctx.fillText(line, x + 10, y);
    });

    ctx.fillStyle = '#475569';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(l.note, 20, 282);

    tel.innerHTML = `
      <span class="tel-badge"><strong>${l.title}</strong></span>
      <span class="tel-badge tel-good">${l.note}</span>
    `;
  }

  return { draw };
}
