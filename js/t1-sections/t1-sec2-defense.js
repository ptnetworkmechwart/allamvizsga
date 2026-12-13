import { drawArrow, drawPoint } from '../math-helpers.js';

export function initT1Section2() {
  const canvas = document.getElementById('canvas-t1-s2');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t1-s2-telemetry');
  const btns = document.querySelectorAll('[data-t1-s2-pkt]');

  const packets = {
    normal: {
      name: 'Jogos HTTPS / VPN munkamenet',
      stopAt: 5,
      col: '#15803d',
      note: 'Átmegy a Tűzfalon, IPS-en, titkosított VPN alagúton, és az EDR is jóváhagyja.',
      badge: 'tel-good'
    },
    portscan: {
      name: 'Tiltott port / jogosulatlan IP',
      stopAt: 1,
      col: '#dc2626',
      note: 'A Tűzfal (NGFW) azonnal blokkolja a szabályzat alapján!',
      badge: 'tel-bad'
    },
    exploit: {
      name: 'Hálózati támadás (SQLi / betörés)',
      stopAt: 2,
      col: '#dc2626',
      note: 'Az IPS észleli a támadó mintát és aktívan megállítja a forgalmat, SIEM riaszt!',
      badge: 'tel-bad'
    },
    ransomware: {
      name: 'Fájl nélküli zsarolóvírus',
      stopAt: 4,
      col: '#b45309',
      note: 'Az EDR viselkedéselemzéssel megfogja; vészhelyzetben a 3-2-1 mentés véd.',
      badge: 'tel-warn'
    }
  };

  let cur = 'normal';
  let t = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.t1S2Pkt;
      t = 0;
    });
  });

  const nodes = [
    { x: 58, lbl: 'Külső kérés', sub: 'Internet' },
    { x: 162, lbl: 'Tűzfal', sub: 'NGFW' },
    { x: 266, lbl: 'IDS / IPS', sub: 'Behatolás' },
    { x: 370, lbl: 'VPN / TLS', sub: 'Titkosítás' },
    { x: 474, lbl: 'EDR / Patch', sub: 'Végpont' },
    { x: 560, lbl: 'Adat + SIEM', sub: '3-2-1 mentés' }
  ];

  function draw(dt) {
    const p = packets[cur];
    t = (t + dt * 0.45) % 1.25;
    const prog = Math.min(1, t);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw defense chain
    for (let i = 0; i < nodes.length - 1; i++) {
      drawArrow(ctx, nodes[i].x + 28, 150, nodes[i + 1].x - 28, 150, '#94a3b8', 2, 7);
    }

    nodes.forEach((n, idx) => {
      const blockedHere = idx === p.stopAt && p.stopAt < 5;
      ctx.save();
      ctx.fillStyle = blockedHere ? 'rgba(220,38,38,0.12)' : '#f8fafc';
      ctx.strokeStyle = blockedHere ? '#dc2626' : '#1e40af';
      ctx.lineWidth = blockedHere ? 2.4 : 1.5;
      ctx.fillRect(n.x - 36, 118, 72, 64);
      ctx.strokeRect(n.x - 36, 118, 72, 64);
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(n.lbl, n.x, 145);
      ctx.fillStyle = '#64748b';
      ctx.font = '500 10px sans-serif';
      ctx.fillText(n.sub, n.x, 162);
      ctx.restore();
    });

    // Moving packet dot up to stopAt
    const startX = nodes[0].x;
    const endX = nodes[p.stopAt].x;
    const curX = startX + (endX - startX) * prog;
    drawPoint(ctx, curX, 92, p.col, 8, prog > 0.92 && p.stopAt < 5 ? 'BLOKKOLVA!' : p.name);

    // Three pillars footer
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(22, 232, 556, 62);
    ctx.strokeStyle = '#cbd5e1';
    ctx.strokeRect(22, 232, 556, 62);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 11.5px sans-serif';
    ctx.fillText('A Három Pillér:  1. Technológia (Tűzfal, EDR, SIEM)  •  2. Folyamatok (Szabályzat, Incidens Terv)  •  3. Emberek (Oktatás)', 34, 256);
    ctx.fillStyle = '#475569';
    ctx.font = '500 11.5px sans-serif';
    ctx.fillText(p.note, 34, 278);

    tel.innerHTML = `<span class="tel-badge"><strong>${p.name}</strong></span><span class="tel-badge ${p.badge}">${p.note}</span>`;
  }

  return { draw };
}
