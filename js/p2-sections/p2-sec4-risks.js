import { drawPoint } from '../math-helpers.js';

export function initP2Section4() {
  const canvas = document.getElementById('canvas-p2-s4');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p2-s4-telemetry');
  const btns = document.querySelectorAll('[data-p2-s4-sc]');

  const scenarios = {
    vmescape: {
      title: 'Virtualizációs támadás: VM Escape',
      type: 'Biztonsági kockázat (Multi-tenancy)',
      defense: 'Hypervisor hardening, patch-elés, szigorú izoláció.',
      color: '#dc2626'
    },
    dospricing: {
      title: 'DoS-on-Pricing (Költségalapú támadás)',
      type: 'Biztonsági & FinOps kockázat',
      defense: 'Rate limiting, WAF, költségplafon riasztások (Billing Alert).',
      color: '#b45309'
    },
    lockin: {
      title: 'Szolgáltatófüggőség (Vendor Lock-in)',
      type: 'Üzleti & működési kockázat',
      defense: 'Konténerek (Docker/K8s), nyílt szabványok, multi-cloud tervezés.',
      color: '#7c3aed'
    },
    outage: {
      title: 'Régiós leállás (Cloud Provider Outage)',
      type: 'Katasztrófaforgatókönyv (DR)',
      defense: 'Resource Replication másik régióba + Failover System + Storage Redundancy!',
      color: '#15803d'
    }
  };

  let cur = 'outage';
  let t = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p2S4Sc;
      t = 0;
    });
  });

  function draw(dt) {
    t = (t + dt * 0.65) % 1;
    const sc = scenarios[cur];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top box
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = sc.color;
    ctx.lineWidth = 2;
    ctx.fillRect(24, 16, 552, 54);
    ctx.strokeRect(24, 16, 552, 54);
    ctx.fillStyle = sc.color;
    ctx.font = '700 13px sans-serif';
    ctx.fillText(sc.title, 36, 40);
    ctx.fillStyle = '#475569';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(`Kategória: ${sc.type}`, 36, 59);

    // Region A -> Region B Failover Visual
    ctx.fillStyle = cur === 'outage' ? 'rgba(220, 38, 38, 0.12)' : 'rgba(30, 64, 175, 0.08)';
    ctx.strokeStyle = cur === 'outage' ? '#dc2626' : '#1e40af';
    ctx.lineWidth = 2;
    ctx.fillRect(24, 92, 220, 108);
    ctx.strokeRect(24, 92, 220, 108);
    ctx.fillStyle = cur === 'outage' ? '#dc2626' : '#1e40af';
    ctx.font = '700 12px sans-serif';
    ctx.fillText(cur === 'outage' ? 'Elsődleges Régió (EU-West) ✗' : 'Aktív Felhő Környezet', 36, 116);
    ctx.fillStyle = '#334155';
    ctx.font = '500 11px sans-serif';
    ctx.fillText(cur === 'vmescape' ? 'Támadó VM → Hypervisor kitörés' : (cur === 'dospricing' ? 'Támadó: +5000% műterhelés' : (cur === 'lockin' ? 'Proprietary API-khoz kötött app' : 'Áram/DNS hiba → leállás!')), 36, 146);

    // Arrow to Failover / Defense
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(244, 146);
    ctx.lineTo(356, 146);
    ctx.stroke();
    drawPoint(ctx, 250 + t * 100, 146, '#15803d', 6);

    ctx.fillStyle = 'rgba(21, 128, 61, 0.08)';
    ctx.strokeStyle = '#15803d';
    ctx.fillRect(356, 92, 220, 108);
    ctx.strokeRect(356, 92, 220, 108);
    ctx.fillStyle = '#15803d';
    ctx.font = '700 12px sans-serif';
    ctx.fillText(cur === 'outage' ? 'Másodlagos Régió (Failover ✓)' : 'Védelmi Mechanizmus ✓', 368, 116);
    ctx.fillStyle = '#334155';
    ctx.font = '500 10.8px sans-serif';
    ctx.fillText('RTO & RPO célok betartása', 368, 146);
    ctx.fillText('Replikáció + Redundancia', 368, 168);

    // Bottom defense summary
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.fillRect(24, 220, 552, 72);
    ctx.strokeRect(24, 220, 552, 72);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 11.5px sans-serif';
    ctx.fillText(`Megoldás / Védelem: ${sc.defense}`, 36, 248);
    ctx.fillStyle = '#475569';
    ctx.font = '500 11px sans-serif';
    ctx.fillText('Megosztott Felelősség: Szolgáltató = felhő biztonsága • Ügyfél = felhőben lévő adatok/konfig.', 36, 274);

    tel.innerHTML = `<span class="tel-badge"><strong>${sc.title}</strong></span><span class="tel-badge tel-good">${sc.defense}</span>`;
  }

  return { draw };
}
