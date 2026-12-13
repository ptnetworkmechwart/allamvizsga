import { drawArrow } from '../math-helpers.js';

export function initT2Section4() {
  const canvas = document.getElementById('canvas-t2-s4');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t2-s4-telemetry');
  const playBtn = document.getElementById('t2-s4-play');
  const stepBtn = document.getElementById('t2-s4-step');

  const steps = [
    { name: '1. Előkészítés', tool: 'Playbookok, képzés', desc: 'Tervek, protokollok és mentések előkészítése.', col: '#1d4ed8' },
    { name: '2. Felismerés & jelentés', tool: 'SIEM + IDPS riasztás', desc: 'Szokatlan behatolás észlelése valós időben.', col: '#b45309' },
    { name: '3. Elemzés', tool: 'Forensics vizsgálat', desc: 'Forrás, hatás és érintett gépek feltérképezése.', col: '#b45309' },
    { name: '4. Válaszadás', tool: 'Izolálás & blokkolás', desc: 'Fertőzött gép leválasztása, támadás megállítása.', col: '#dc2626' },
    { name: '5. Helyreállítás', tool: 'Patch + 3-2-1 mentés', desc: 'Rendszer visszaállítása normál üzembe.', col: '#15803d' },
    { name: '6. Tanulságok levonása', tool: 'Szabályzat frissítés', desc: 'Utólagos értékelés a jövőbeli megelőzéshez.', col: '#15803d' }
  ];

  let cur = 0;
  let playing = true;
  let timer = 0;

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  stepBtn.addEventListener('click', () => {
    playing = false;
    playBtn.textContent = 'Indítás';
    cur = (cur + 1) % 6;
  });

  function draw(dt) {
    if (playing) {
      timer += dt;
      if (timer >= 1.4) {
        timer = 0;
        cur = (cur + 1) % 6;
      }
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2 rows x 3 cols grid of 6 incident response phases
    steps.forEach((s, idx) => {
      const r = Math.floor(idx / 3);
      const c = idx % 3;
      const x = 20 + c * 192;
      const y = 30 + r * 118;
      const w = 176;
      const h = 88;
      const active = idx === cur;
      const done = idx < cur;

      ctx.fillStyle = active ? `${s.col}18` : done ? '#f1f5f9' : '#ffffff';
      ctx.strokeStyle = active ? s.col : done ? '#64748b' : '#cbd5e1';
      ctx.lineWidth = active ? 2.4 : 1.2;
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);

      ctx.fillStyle = active ? s.col : '#0f172a';
      ctx.font = '700 12px sans-serif';
      ctx.fillText(s.name, x + 10, y + 24);
      ctx.fillStyle = '#475569';
      ctx.font = '600 10.5px ui-monospace, monospace';
      ctx.fillText(s.tool, x + 10, y + 46);
      ctx.fillStyle = active ? s.col : '#64748b';
      ctx.font = '500 10.5px sans-serif';
      ctx.fillText(active ? '▶ FOLYAMATBAN' : done ? '✓ KÉSZ' : 'Várakozik', x + 10, y + 70);

      if (c < 2) {
        drawArrow(ctx, x + w, y + 44, x + 192, y + 44, done ? '#15803d' : '#cbd5e1', 1.8, 6);
      }
    });

    // Connector from step 3 (top right) to step 4 (bottom left)
    ctx.strokeStyle = cur >= 3 ? '#15803d' : '#cbd5e1';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(492, 118);
    ctx.lineTo(492, 132);
    ctx.lineTo(108, 132);
    ctx.lineTo(108, 148);
    ctx.stroke();

    const s = steps[cur];
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(20, 260, 560, 48);
    ctx.strokeStyle = s.col;
    ctx.strokeRect(20, 260, 560, 48);
    ctx.fillStyle = '#0f172a';
    ctx.font = '600 12px sans-serif';
    ctx.fillText(`${s.name}: ${s.desc}`, 34, 289);

    tel.innerHTML = `<span class="tel-badge"><strong>${s.name}</strong></span><span class="tel-badge tel-good">${s.tool}</span>`;
  }

  return { draw };
}
