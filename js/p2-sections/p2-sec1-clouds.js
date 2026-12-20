export function initP2Section1() {
  const canvas = document.getElementById('canvas-p2-s1');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p2-s1-telemetry');
  const btns = document.querySelectorAll('[data-p2-s1-cloud]');

  const clouds = {
    public: {
      name: 'Nyilvános felhő (Public Cloud)',
      color: '#1e40af',
      scores: { Elérhetőség: 95, Skálázhatóság: 98, Költséghatékonyság: 90, FizikaiKontroll: 35 },
      note: 'Multi-tenant környezet harmadik félnél, alacsony belépési költség, korlátlan skála.'
    },
    private: {
      name: 'Privát felhő (Private Cloud)',
      color: '#0f766e',
      scores: { Elérhetőség: 60, Skálázhatóság: 65, Költséghatékonyság: 50, FizikaiKontroll: 85 },
      note: 'Egyetlen szervezetnek fenntartott infrastruktúra, magasabb kontroll és beruházás.'
    },
    onprem: {
      name: 'Helyhez kötött (On-Premise Cloud)',
      color: '#b45309',
      scores: { Elérhetőség: 50, Skálázhatóság: 40, Költséghatékonyság: 35, FizikaiKontroll: 100 },
      note: 'Teljes fizikai tulajdon saját adatközpontban; hardverkorlátos skálázhatóság.'
    },
    hybrid: {
      name: 'Hibrid felhő + Cloud Bursting',
      color: '#dc2626',
      scores: { Elérhetőség: 85, Skálázhatóság: 92, Költséghatékonyság: 88, FizikaiKontroll: 82 },
      note: 'Érzékeny adat privátban, szezonális csúcsterhelés automatikusan a nyilvános felhőbe megy!'
    }
  };

  let cur = 'hybrid';

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p2S1Cloud;
    });
  });

  function draw() {
    const c = clouds[cur];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = c.color;
    ctx.font = '700 13.5px sans-serif';
    ctx.fillText(c.name, 24, 34);

    const keys = [
      ['Elérhetőség', 'Elérhetőség / Rugalmasság'],
      ['Skálázhatóság', 'Skálázhatóság'],
      ['Költséghatékonyság', 'Belépési költségelőny'],
      ['FizikaiKontroll', 'Biztonsági kontroll']
    ];

    keys.forEach(([k, label], idx) => {
      const y = 62 + idx * 48;
      const val = c.scores[k];
      ctx.fillStyle = '#334155';
      ctx.font = '600 11.5px sans-serif';
      ctx.fillText(label, 24, y);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(24, y + 8, 552, 22);
      ctx.fillStyle = c.color;
      ctx.fillRect(24, y + 8, (val / 100) * 552, 22);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 10.5px ui-monospace, monospace';
      ctx.fillText(`${val}%`, 34, y + 23);
    });

    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 1.6;
    ctx.fillRect(24, 254, 552, 42);
    ctx.strokeRect(24, 254, 552, 42);
    ctx.fillStyle = '#0f172a';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(c.note, 34, 279);

    tel.innerHTML = `<span class="tel-badge"><strong>${c.name}</strong></span><span class="tel-badge tel-good">${c.note}</span>`;
  }

  return { draw };
}
