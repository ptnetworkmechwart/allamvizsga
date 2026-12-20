export function initP3Section3() {
  const canvas = document.getElementById('canvas-p3-s3');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p3-s3-telemetry');
  const btns = document.querySelectorAll('[data-p3-s3-phase]');

  const phases = [
    {
      name: '1. Specifikáció (Miért és kinek?)',
      color: '#dc2626',
      items: ['Célközönség: vezető vagy elemző?', 'Kérdés: trendkeresés vagy összehasonlítás?', 'Feladatabsztrakció: pl. „Költségcsökkentés lehetőségei”'],
      note: 'Tiszta célok nélkül a legszebb grafikon is félrevezető!'
    },
    {
      name: '2. Adatkezelés (Miből?)',
      color: '#1e40af',
      items: ['Adatelőkészítés (ETL): gyűjtés, tisztítás, egységesítés', 'Adatabsztrakció: numerikus / kategorikus / időbeli típusok', 'A típus meghatározza a választható diagramot'],
      note: 'Pontos, megbízható adatbázis kialakítása.'
    },
    {
      name: '3. Vizuális kódolás & Megvalósítás (Hogyan?)',
      color: '#0f766e',
      items: ['Csatornák (szín, méret, pozíció) + vázlatok (wireframe)', 'Eszköz: Power BI / Tableau dashboard vagy egyedi D3.js', 'Interakció: szűrők, zoom, tooltip hozzáadása'],
      note: 'A nyers mintázatok érthető vizuális formába öntése.'
    },
    {
      name: '4. Validálás & Életciklus (Jó lett?)',
      color: '#b45309',
      items: ['Tesztelés: felhasználói visszajelzés, vizuális zaj csökkentése', 'Közzététel és dokumentálás', 'Folyamatos karbantartás és adatfrissítés'],
      note: 'Iteratív finomítás, hogy a vizualizáció naprakész maradjon.'
    }
  ];

  let cur = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = Number(b.dataset.p3S3Phase);
    });
  });

  function draw() {
    const p = phases[cur];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 4-step cycle boxes
    phases.forEach((ph, i) => {
      const x = 24 + i * 140;
      const active = i === cur;
      ctx.fillStyle = active ? ph.color : '#f8fafc';
      ctx.strokeStyle = ph.color;
      ctx.lineWidth = active ? 2.4 : 1.4;
      ctx.fillRect(x, 22, 128, 56);
      ctx.strokeRect(x, 22, 128, 56);
      ctx.fillStyle = active ? '#ffffff' : ph.color;
      ctx.font = '700 11px sans-serif';
      ctx.fillText(ph.name.split(' ')[0] + ' ' + ph.name.split(' ')[1], x + 8, 46);
      ctx.font = '600 9.8px sans-serif';
      ctx.fillText(ph.name.match(/\(([^)]+)\)/)[0], x + 8, 66);
      if (i < 3) {
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 128, 50);
        ctx.lineTo(x + 140, 50);
        ctx.stroke();
      }
    });

    // Detail card
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 2;
    ctx.fillRect(24, 102, 552, 140);
    ctx.strokeRect(24, 102, 552, 140);
    ctx.fillStyle = p.color;
    ctx.font = '700 13.5px sans-serif';
    ctx.fillText(p.name, 38, 130);
    ctx.fillStyle = '#0f172a';
    ctx.font = '500 11.8px sans-serif';
    p.items.forEach((it, idx) => {
      ctx.fillText(`• ${it}`, 38, 162 + idx * 26);
    });

    ctx.fillStyle = '#475569';
    ctx.font = '600 11px sans-serif';
    ctx.fillText('Fő célok: Tájékoztatás • Elemzés • Döntéshozatal • Kommunikáció', 24, 274);

    tel.innerHTML = `<span class="tel-badge"><strong>${p.name}</strong></span><span class="tel-badge tel-good">${p.note}</span>`;
  }

  return { draw };
}
