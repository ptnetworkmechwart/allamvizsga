export function initP1Section3() {
  const canvas = document.getElementById('canvas-p1-s3');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p1-s3-telemetry');
  const slider = document.getElementById('p1-s3-load');
  const valLbl = document.getElementById('p1-s3-load-val');
  const btns = document.querySelectorAll('[data-p1-s3-type]');

  const types = {
    public: { name: 'Nyilvános felhő (Public)', cap: 100, control: 'Alacsonyabb fizikai kontroll', cost: 'Alacsony belépés (Pay-as-you-go)', color: '#1e40af' },
    private: { name: 'Privát felhő (Private)', cap: 65, control: 'Magas kontroll (1 szervezet)', cost: 'Magasabb kezdeti beruházás', color: '#0f766e' },
    onprem: { name: 'Helyhez kötött (On-Premise)', cap: 55, control: 'Teljes fizikai tulajdon & kontroll', cost: 'Magas beruházás & üzemeltetés', color: '#b45309' },
    hybrid: { name: 'Hibrid felhő + Cloud Bursting', cap: 60, control: 'Érzékeny adat privátban, csúcs publikusban', cost: 'Költséghatékony csúcskezelés', color: '#dc2626' }
  };

  let cur = 'hybrid';
  let load = 82;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p1S3Type;
    });
  });

  if (slider) {
    slider.addEventListener('input', () => {
      load = Number(slider.value);
      if (valLbl) valLbl.textContent = `${load}%`;
    });
  }

  function draw() {
    const t = types[cur];
    const burst = cur === 'hybrid' && load > t.cap;
    const overload = (cur === 'private' || cur === 'onprem') && load > t.cap;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = t.color;
    ctx.font = '700 13.5px sans-serif';
    ctx.fillText(`${t.name}  —  Aktuális terhelés: ${load}%`, 24, 30);

    // Private / Local bar
    const privUsed = cur === 'public' ? 0 : Math.min(load, t.cap);
    const pubUsed = cur === 'public' ? load : (burst ? load - t.cap : 0);

    ctx.fillStyle = '#334155';
    ctx.font = '600 11.5px sans-serif';
    ctx.fillText('Privát / Helyi kapacitás:', 24, 68);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(24, 78, 552, 34);
    if (cur !== 'public') {
      const capW = (t.cap / 100) * 552;
      ctx.fillStyle = overload ? '#dc2626' : '#0f766e';
      ctx.fillRect(24, 78, (privUsed / 100) * 552, 34);
      ctx.strokeStyle = '#0f172a';
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(24 + capW, 74);
      ctx.lineTo(24 + capW, 116);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 10.5px sans-serif';
      ctx.fillText(`Hardverkorlát (${t.cap}%)`, 24 + capW - 45, 70);
    }

    // Public bar (Cloud Bursting!)
    ctx.fillStyle = '#334155';
    ctx.font = '600 11.5px sans-serif';
    ctx.fillText('Nyilvános felhő (korlátlan skálázás / Cloud Bursting):', 24, 146);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(24, 156, 552, 34);
    if (pubUsed > 0) {
      ctx.fillStyle = burst ? '#dc2626' : '#1e40af';
      ctx.fillRect(24, 156, (pubUsed / 100) * 552, 34);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 11px sans-serif';
      ctx.fillText(burst ? `CLOUD BURSTING: +${pubUsed}%` : `${pubUsed}% publikus felhőben`, 34, 177);
    }

    // Summary box
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = overload ? '#dc2626' : t.color;
    ctx.lineWidth = 1.8;
    ctx.fillRect(24, 212, 552, 82);
    ctx.strokeRect(24, 212, 552, 82);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 12px sans-serif';
    ctx.fillText(`Kontroll & biztonság: ${t.control}`, 36, 238);
    ctx.fillStyle = '#334155';
    ctx.font = '500 11.2px sans-serif';
    ctx.fillText(`Költségmodell: ${t.cost}`, 36, 260);
    ctx.fillStyle = overload ? '#dc2626' : (burst ? '#dc2626' : '#15803d');
    ctx.font = '700 11.2px sans-serif';
    const stateMsg = overload
      ? 'FIGYELEM: A terhelés túllépte a helyi hardverkorlátot!'
      : (burst ? 'Cloud Bursting aktív: a többletterhelés automatikusan a nyilvános felhőbe megy!' : 'Stabil működés optimális erőforrás-kihasználással.');
    ctx.fillText(stateMsg, 36, 282);

    tel.innerHTML = `
      <span class="tel-badge"><strong>${t.name}</strong></span>
      <span class="tel-badge ${overload ? 'tel-bad' : 'tel-good'}">${stateMsg}</span>
    `;
  }

  return { draw };
}
