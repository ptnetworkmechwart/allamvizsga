export function initP2Section5() {
  const canvas = document.getElementById('canvas-p2-s5');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p2-s5-telemetry');
  const btns = document.querySelectorAll('[data-p2-s5-mode]');

  const modes = {
    rule321: {
      title: '3-2-1 Mentési Szabály + Felhős Immutabilitás',
      color: '#15803d',
      note: '3 példány • 2 különböző adathordozó • 1 külső (Offsite/Cloud) + megváltoztathatatlan (Immutable) védelem!'
    },
    types: {
      title: 'Full vs. Differenciális vs. Inkrementális mentés',
      color: '#1e40af',
      note: 'Full = minden adat • Differenciális = utolsó Full óta • Inkrementális = utolsó mentés óta (leggyorsabb).'
    },
    ransom: {
      title: 'Zsarolóvírus (Ransomware) teszt: Immutabilitás védelem!',
      color: '#dc2626',
      note: 'A helyi adat titkosítódik, de a felhőben lévő Immutable mentést a támadó NEM tudja törölni!'
    }
  };

  let cur = 'rule321';

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p2S5Mode;
    });
  });

  function draw() {
    const m = modes[cur];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = m.color;
    ctx.font = '700 13px sans-serif';
    ctx.fillText(m.title, 24, 30);

    if (cur === 'types') {
      const days = ['Hétfő', 'Kedd', 'Szerda', 'Csütörtök'];
      const fullH = [80, 80, 80, 80];
      const diffH = [80, 22, 44, 66];
      const incH = [80, 22, 22, 22];
      const groups = [
        { name: 'Full Backup', arr: fullH, col: '#1e40af', x: 30 },
        { name: 'Differenciális', arr: diffH, col: '#b45309', x: 215 },
        { name: 'Inkrementális', arr: incH, col: '#15803d', x: 400 }
      ];
      groups.forEach((g) => {
        ctx.fillStyle = g.col;
        ctx.font = '700 12px sans-serif';
        ctx.fillText(g.name, g.x, 70);
        g.arr.forEach((h, i) => {
          const bx = g.x + i * 38;
          ctx.fillStyle = i === 0 ? '#1e40af' : g.col;
          ctx.fillRect(bx, 180 - h, 28, h);
          ctx.fillStyle = '#475569';
          ctx.font = '600 9.5px sans-serif';
          ctx.fillText(days[i].slice(0, 3), bx + 2, 198);
        });
      });
    } else {
      const attacked = cur === 'ransom';
      const cards = [
        { t: '1. Eredeti adat (Éles)', s: attacked ? '✗ Zsarolóvírus titkosította!' : 'Helyi szerver / SSD', col: attacked ? '#dc2626' : '#1e40af' },
        { t: '2. Helyi mentés (NAS/Szalag)', s: attacked ? '⚠ Kockázatos (helyi hálózat)' : 'Gyors Restore Drills', col: attacked ? '#b45309' : '#0f766e' },
        { t: '3. Külső Felhő (Immutable)', s: '✓ ZÁROLT & VÉDETT (TLS + At-Rest)', col: '#15803d' }
      ];
      cards.forEach((c, i) => {
        const x = 24 + i * 190;
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = c.col;
        ctx.lineWidth = 2;
        ctx.fillRect(x, 68, 172, 130);
        ctx.strokeRect(x, 68, 172, 130);
        ctx.fillStyle = c.col;
        ctx.font = '700 11.5px sans-serif';
        ctx.fillText(c.t, x + 10, 96);
        ctx.fillStyle = '#334155';
        ctx.font = '600 10.5px sans-serif';
        ctx.fillText(c.s.slice(0, 26), x + 10, 132);
        if (c.s.length > 26) ctx.fillText(c.s.slice(26), x + 10, 150);
      });
    }

    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = m.color;
    ctx.lineWidth = 1.6;
    ctx.fillRect(24, 232, 552, 58);
    ctx.strokeRect(24, 232, 552, 58);
    ctx.fillStyle = '#0f172a';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(m.note, 34, 265);

    tel.innerHTML = `<span class="tel-badge"><strong>${m.title}</strong></span><span class="tel-badge tel-good">${m.note}</span>`;
  }

  return { draw };
}
