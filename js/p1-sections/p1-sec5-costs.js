export function initP1Section5() {
  const canvas = document.getElementById('canvas-p1-s5');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p1-s5-telemetry');
  const btns = document.querySelectorAll('[data-p1-s5-plan]');

  const plans = {
    ondemand: { name: 'Pay-as-you-go (On-Demand)', mult: 1.0, color: '#1e40af', note: 'Maximális rugalmasság, nincs előre lekötés, óra/másodperc alapú díj.' },
    reserved: { name: 'Rezervált példányok (RI – 1–3 év)', mult: 0.45, color: '#15803d', note: 'Állandó terhelésre 50–70% megtakarítás hosszú távú elköteleződéssel.' },
    spot: { name: 'Spot példányok (megszakítható)', mult: 0.25, color: '#0f766e', note: 'Kihasználatlan kapacitás hatalmas kedvezménnyel, hibatűrő batch feladatokra.' },
    egress: { name: 'Rejtett költség: Kimenő forgalom (Egress)', mult: 1.35, color: '#dc2626', note: 'Ingress általában ingyenes, de az Egress (kiolvasás) megdobhatja az OPEX-et!' }
  };

  let cur = 'ondemand';

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p1S5Plan;
    });
  });

  function draw() {
    const p = plans[cur];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Axes
    const x0 = 54, y0 = 232, w = 510, h = 180;
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x0, y0 - h);
    ctx.lineTo(x0, y0);
    ctx.lineTo(x0 + w, y0);
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = '600 10.5px sans-serif';
    ctx.fillText('Kumulált költség (TCO)', 14, 42);
    ctx.fillText('Idő (1 → 36 hónap)', 455, 252);

    // CAPEX line (high upfront jump, slow slope)
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0 + 8, y0 - 115);
    ctx.lineTo(x0 + w, y0 - 150);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#475569';
    ctx.fillText('Hagyományos CAPEX (nagy egyszeri beruházás)', x0 + 18, y0 - 122);

    // OPEX curve
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0 + w, y0 - Math.min(172, 130 * p.mult));
    ctx.stroke();
    ctx.fillStyle = p.color;
    ctx.font = '700 11.5px sans-serif';
    ctx.fillText(`OPEX: ${p.name}`, x0 + 18, y0 - Math.min(160, 130 * p.mult) + 14);

    // Footer note
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 1.4;
    ctx.fillRect(24, 264, 552, 36);
    ctx.strokeRect(24, 264, 552, 36);
    ctx.fillStyle = '#0f172a';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(p.note, 34, 286);

    tel.innerHTML = `
      <span class="tel-badge"><strong>${p.name}</strong></span>
      <span class="tel-badge ${cur === 'egress' ? 'tel-bad' : 'tel-good'}">${p.note}</span>
    `;
  }

  return { draw };
}
