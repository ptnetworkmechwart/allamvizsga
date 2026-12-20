export function initP4Section4() {
  const canvas = document.getElementById('canvas-p4-s4');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p4-s4-telemetry');
  const btns = document.querySelectorAll('[data-p4-s4-tab]');

  let cur = 'story';

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p4S4Tab;
    });
  });

  function draw() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (cur === 'story') {
      ctx.fillStyle = '#dc2626';
      ctx.font = '700 13px sans-serif';
      ctx.fillText('Storytelling ív: Kezdés → Központi Konfliktus → Megoldás', 24, 28);

      const acts = [
        { t: '1. Kezdés', s: 'Figyelemfelkeltő felütés, fő téma + kontextus.', col: '#1e40af', y: 150 },
        { t: '2. Konfliktus', s: 'Adatok & probléma (pl. csökkenő konverzió!).', col: '#dc2626', y: 76 },
        { t: '3. Megoldás', s: 'Kulcs-insight, javaslat & döntéstámogatás.', col: '#15803d', y: 126 }
      ];
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(105, 190);
      ctx.lineTo(300, 118);
      ctx.lineTo(495, 168);
      ctx.stroke();

      acts.forEach((a, i) => {
        const x = 24 + i * 190;
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = a.col;
        ctx.lineWidth = 2;
        ctx.fillRect(x, a.y, 172, 92);
        ctx.strokeRect(x, a.y, 172, 92);
        ctx.fillStyle = a.col;
        ctx.font = '700 12px sans-serif';
        ctx.fillText(a.t, x + 10, a.y + 24);
        ctx.fillStyle = '#334155';
        ctx.font = '500 10.5px sans-serif';
        ctx.fillText(a.s.slice(0, 26), x + 10, a.y + 48);
        ctx.fillText(a.s.slice(26), x + 10, a.y + 66);
      });

      ctx.fillStyle = '#475569';
      ctx.font = '600 11px sans-serif';
      ctx.fillText('4 hatás: Közérthetőség • Érzelmi kapcsolat • Könnyebb memorizálás • Döntéshozatal', 24, 276);
      tel.innerHTML = `<span class="tel-badge"><strong>Storytelling</strong></span><span class="tel-badge tel-good">Történet + Vizualizáció + Interaktivitás (Drill-down) + Egyszerű narratíva.</span>`;
    } else {
      ctx.fillStyle = '#1e40af';
      ctx.font = '700 13px sans-serif';
      ctx.fillText('Hatékony Dashboard készítés 7 lépése', 24, 28);
      const steps = [
        '1. Célok & KPI-k',
        '2. Adatgyűjtés & tisztítás',
        '3. Eszközválasztás (BI / JS)',
        '4. Elrendezés & diagramok',
        '5. Felépítés + szűrők/drill-down',
        '6. Tesztelés & optimalizálás',
        '7. Közzététel & karbantartás'
      ];
      steps.forEach((s, i) => {
        const col = i < 4 ? 0 : 1;
        const row = i < 4 ? i : i - 4;
        const x = 24 + col * 284;
        const y = 52 + row * 56;
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#1e40af';
        ctx.lineWidth = 1.6;
        ctx.fillRect(x, y, 268, 44);
        ctx.strokeRect(x, y, 268, 44);
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 11.5px sans-serif';
        ctx.fillText(s, x + 12, y + 27);
      });
      tel.innerHTML = `<span class="tel-badge"><strong>Dashboard (7 lépés)</strong></span><span class="tel-badge tel-good">KPI fókusz → tiszta adat → interaktív szűrők → felhasználói teszt → frissítés.</span>`;
    }
  }

  return { draw };
}
