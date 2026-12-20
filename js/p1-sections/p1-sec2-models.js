export function initP1Section2() {
  const canvas = document.getElementById('canvas-p1-s2');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p1-s2-telemetry');
  const btns = document.querySelectorAll('[data-p1-s2-model]');

  const stack = ['Alkalmazások & Adatok', 'Futtatókörnyezet & Köztes szoftver', 'Operációs rendszer (OS)', 'Virtualizáció (Hypervisor)', 'Fizikai szerver, tárhely, hálózat'];
  const models = {
    iaas: {
      name: 'IaaS – Bérelhető számítógép (AWS EC2, Azure VMs)',
      userOwns: 3, // top 3 layers
      note: 'Teljes irányítás az OS és alkalmazások felett; a szolgáltató a hardvert és hypervisort adja.'
    },
    paas: {
      name: 'PaaS – Bérelhető fejlesztőkörnyezet (Beanstalk, Heroku)',
      userOwns: 1, // top 1 layer
      note: 'Csak az alkalmazásodra és adataidra koncentrálsz; a platformot és OS-t a szolgáltató kezeli.'
    },
    saas: {
      name: 'SaaS – Kész szoftver (Gmail, Office 365, Salesforce)',
      userOwns: 0, // provider handles everything, user configures/uses
      note: 'Böngészőből azonnal használható kész szoftver; minden karbantartás a szolgáltatóé.'
    }
  };

  let cur = 'iaas';

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p1S2Model;
    });
  });

  function draw() {
    const m = models[cur];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 13px sans-serif';
    ctx.fillText(m.name, 24, 30);

    // Legend
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(24, 42, 14, 14);
    ctx.fillStyle = '#334155';
    ctx.font = '600 11px sans-serif';
    ctx.fillText('Felhasználó kezeli', 44, 53);

    ctx.fillStyle = '#1e40af';
    ctx.fillRect(190, 42, 14, 14);
    ctx.fillStyle = '#334155';
    ctx.fillText('Felhőszolgáltató kezeli', 210, 53);

    stack.forEach((layer, idx) => {
      const isUser = idx < m.userOwns;
      const y = 72 + idx * 42;
      ctx.fillStyle = isUser ? 'rgba(220, 38, 38, 0.12)' : 'rgba(30, 64, 175, 0.10)';
      ctx.strokeStyle = isUser ? '#dc2626' : '#1e40af';
      ctx.lineWidth = 1.8;
      ctx.fillRect(24, y, 552, 34);
      ctx.strokeRect(24, y, 552, 34);

      ctx.fillStyle = '#0f172a';
      ctx.font = '700 12px sans-serif';
      ctx.fillText(layer, 38, y + 21);

      ctx.fillStyle = isUser ? '#b91c1c' : '#1e40af';
      ctx.font = '700 11px ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.fillText(isUser ? 'ÜGYFÉL' : 'SZOLGÁLTATÓ', 562, y + 21);
      ctx.textAlign = 'left';
    });

    ctx.fillStyle = '#475569';
    ctx.font = '500 11px sans-serif';
    ctx.fillText(m.note, 24, 298);

    tel.innerHTML = `
      <span class="tel-badge"><strong>${cur.toUpperCase()}</strong></span>
      <span class="tel-badge tel-good">${m.note}</span>
    `;
  }

  return { draw };
}
