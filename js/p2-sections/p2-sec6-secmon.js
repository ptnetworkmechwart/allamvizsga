export function initP2Section6() {
  const canvas = document.getElementById('canvas-p2-s6');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p2-s6-telemetry');
  const btns = document.querySelectorAll('[data-p2-s6-tab]');

  const tabs = {
    monitor: {
      title: 'Cloud Monitoring & Observability (Metrikák + Naplók + Trace-ek)',
      color: '#1e40af',
      items: [
        ['SLA Monitor', 'Rendelkezésre állás & válaszidő (kártérítési bizonyíték)'],
        ['Pay-per-use Monitor', 'Fogyasztás mérése a számlázáshoz'],
        ['Cloud Usage Monitor', 'CPU / RAM követés → Auto-scaling alapja'],
        ['Audit Monitor & Governance', 'Compliance napló + Policy Enforcement + szellem-VM leállítás']
      ],
      note: 'Aktív riasztások (Alerting pl. CPU > 80%) + üzleti KPI-k követése.'
    },
    iam: {
      title: 'Felhőbiztonság: IAM, Titkosítás & Hálózati elszigetelés',
      color: '#dc2626',
      items: [
        ['IAM („új védvonal”)', 'Authentication + Authorization, MFA, RBAC és Single Sign-On (SSO)'],
        ['Titkosítás (2 állapot)', 'Data-at-Rest (tároló + PKI kulcsok) & Data-in-Transit (TLS/SSL)'],
        ['Felhő mechanizmusok', 'Hardened VM Images, Cloud Security Groups, Digitális aláírás/Hash'],
        ['Hálózati védelem', 'Logical Network Perimeter (VPC/VNet) + felhős IDS/IPS']
      ],
      note: 'Megosztott Felelősségi Modell: IaaS / PaaS / SaaS szinten más a munkamegosztás.'
    }
  };

  let cur = 'monitor';

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p2S6Tab;
    });
  });

  function draw() {
    const tb = tabs[cur];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = tb.color;
    ctx.lineWidth = 2;
    ctx.fillRect(24, 16, 552, 46);
    ctx.strokeRect(24, 16, 552, 46);
    ctx.fillStyle = tb.color;
    ctx.font = '700 12.5px sans-serif';
    ctx.fillText(tb.title, 36, 44);

    tb.items.forEach(([k, v], i) => {
      const y = 76 + i * 48;
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.4;
      ctx.fillRect(24, y, 552, 40);
      ctx.strokeRect(24, y, 552, 40);
      ctx.fillStyle = tb.color;
      ctx.font = '700 11.5px sans-serif';
      ctx.fillText(k, 36, y + 24);
      ctx.fillStyle = '#0f172a';
      ctx.font = '500 11px sans-serif';
      ctx.fillText(v, 204, y + 24);
    });

    ctx.fillStyle = '#475569';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(tb.note, 24, 290);

    tel.innerHTML = `<span class="tel-badge"><strong>${cur === 'monitor' ? 'Observability & Governance' : 'Cloud Security'}</strong></span><span class="tel-badge tel-good">${tb.note}</span>`;
  }

  return { draw };
}
