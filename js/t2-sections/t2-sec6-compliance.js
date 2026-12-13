export function initT2Section6() {
  const canvas = document.getElementById('canvas-t2-s6');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t2-s6-telemetry');
  const btns = document.querySelectorAll('[data-t2-s6-item]');

  const items = {
    gdpr: {
      name: 'GDPR ((EU) 2016/679)',
      type: 'Rendelet (Adatvédelem)',
      focus: ['Hitelesítés', 'Nyomonkövethetőség', 'Incidenskezelés'],
      desc: 'Személyes adatok védelme: ki, mikor, hol fért hozzá + kötelező incidensjelentés.'
    },
    nis2: {
      name: 'NIS2 ((EU) 2022/2555)',
      type: 'Irányelv (Kiberbiztonság)',
      focus: ['Biztonságos üzemeltetés', 'Incidenskezelés'],
      desc: 'Magas szintű közös EU kiberbiztonsági elvárások kritikus szervezeteknek.'
    },
    etv: {
      name: '2013. évi L. törvény (E-tv)',
      type: 'Magyar törvény',
      focus: ['Biztonságos üzemeltetés', 'Hitelesítés'],
      desc: 'Állami és önkormányzati elektronikus információs rendszerek biztonsága.'
    },
    iso27001: {
      name: 'ISO/IEC 27001 (ISMS)',
      type: 'Szabvány (IBIR)',
      focus: ['Hitelesítés', 'Biztonságos üzemeltetés', 'Incidenskezelés'],
      desc: 'Információbiztonsági Irányítási Rendszer tervezése, működtetése és javítása.'
    },
    iso20000: {
      name: 'ISO/IEC 20000',
      type: 'Szabvány (IT Szolgáltatás)',
      focus: ['Biztonságos üzemeltetés'],
      desc: 'IT szolgáltatásmenedzsment: biztonságos üzemeltetés és rendelkezésre állás.'
    },
    iso27035: {
      name: 'ISO/IEC 27035',
      type: 'Szabvány (Incidenskezelés)',
      focus: ['Incidenskezelés'],
      desc: 'Részletes irányelvek az incidenskezelés minden lépésére (észleléstől tanulságig).'
    },
    itil: {
      name: 'ITIL',
      type: 'Keretrendszer (Folyamatok)',
      focus: ['Biztonságos üzemeltetés', 'Incidenskezelés'],
      desc: 'Gyakorlati útmutatás üzemeltetésre, változás- és problémakezelésre.'
    }
  };

  let cur = 'gdpr';

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.t2S6Item;
    });
  });

  const pillars = ['Hitelesítés', 'Nyomonkövethetőség', 'Biztonságos üzemeltetés', 'Incidenskezelés'];

  function draw() {
    const it = items[cur];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Selected card on left
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#1e40af';
    ctx.lineWidth = 2;
    ctx.fillRect(20, 40, 225, 195);
    ctx.strokeRect(20, 40, 225, 195);

    ctx.fillStyle = '#1e40af';
    ctx.font = '700 14px sans-serif';
    ctx.fillText(it.name, 34, 72);
    ctx.fillStyle = '#64748b';
    ctx.font = '600 11.5px sans-serif';
    ctx.fillText(it.type, 34, 94);

    // Wrap desc simply
    const words = it.desc.split(' ');
    let line = '', y = 128;
    ctx.fillStyle = '#0f172a';
    ctx.font = '500 11.5px sans-serif';
    for (const w of words) {
      if ((line + w).length > 30) {
        ctx.fillText(line, 34, y);
        y += 18;
        line = w + ' ';
      } else {
        line += w + ' ';
      }
    }
    ctx.fillText(line, 34, y);

    // 4 Pillars on right
    pillars.forEach((p, idx) => {
      const py = 36 + idx * 54;
      const hit = it.focus.includes(p);

      ctx.strokeStyle = hit ? '#15803d' : '#cbd5e1';
      ctx.lineWidth = hit ? 2.4 : 1;
      ctx.beginPath();
      ctx.moveTo(245, 137);
      ctx.lineTo(320, py + 20);
      ctx.stroke();

      ctx.fillStyle = hit ? 'rgba(21,128,61,0.12)' : '#f8fafc';
      ctx.strokeStyle = hit ? '#15803d' : '#cbd5e1';
      ctx.lineWidth = hit ? 2 : 1;
      ctx.fillRect(320, py, 256, 40);
      ctx.strokeRect(320, py, 256, 40);

      ctx.fillStyle = hit ? '#15803d' : '#64748b';
      ctx.font = hit ? '700 12px sans-serif' : '500 11.5px sans-serif';
      ctx.fillText(hit ? `✓ ${p}` : p, 334, py + 25);
    });

    tel.innerHTML = `
      <span class="tel-badge"><strong>${it.name}</strong></span>
      <span class="tel-badge tel-good">Fókuszterületek: ${it.focus.join(', ')}</span>
    `;
  }

  return { draw };
}
