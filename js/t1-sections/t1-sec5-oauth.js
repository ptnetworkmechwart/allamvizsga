import { drawArrow } from '../math-helpers.js';

export function initT1Section5() {
  const canvas = document.getElementById('canvas-t1-s5');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t1-s5-telemetry');
  const stepBtn = document.getElementById('t1-s5-step');
  const playBtn = document.getElementById('t1-s5-play');
  const resetBtn = document.getElementById('t1-s5-reset');

  const steps = [
    { from: 1, to: 0, lbl: '1. Jogosultság kérése (+ redirect_URI)', col: '#1d4ed8' },
    { from: 0, to: 2, lbl: '2. Kérés + jóváhagyás AS felé (titkos csatornán)', col: '#15803d' },
    { from: 2, to: 0, lbl: '3. AS engedélyt küld → redirect_URI', col: '#15803d' },
    { from: 1, to: 2, lbl: '4. Kliens app átküldi engedélyt + redirect_URI-t', col: '#b45309' },
    { from: 2, to: 1, lbl: '5. AS Bearer JWT hozzáférési tokent küld', col: '#7c3aed' },
    { from: 1, to: 3, lbl: '6. Kliens app tokennel eléri az Erőforrás Szervert', col: '#15803d' }
  ];

  let curStep = 0;
  let playing = true;
  let timer = 0;

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  stepBtn.addEventListener('click', () => {
    playing = false;
    playBtn.textContent = 'Indítás';
    curStep = (curStep + 1) % 6;
  });

  resetBtn.addEventListener('click', () => {
    curStep = 0;
    timer = 0;
    playing = true;
    playBtn.textContent = 'Szünet';
  });

  const actors = [
    { x: 75, name: 'Felhasználó\n(Browser)' },
    { x: 225, name: 'Kliens\nApplikáció' },
    { x: 375, name: 'Feljogosító\nSzerver (AS)' },
    { x: 525, name: 'Erőforrás\nSzerver' }
  ];

  function draw(dt) {
    if (playing) {
      timer += dt;
      if (timer >= 1.4) {
        timer = 0;
        curStep = (curStep + 1) % 6;
      }
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Actor headers & lifelines
    actors.forEach((a) => {
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#1e40af';
      ctx.lineWidth = 1.5;
      ctx.fillRect(a.x - 52, 16, 104, 42);
      ctx.strokeRect(a.x - 52, 16, 104, 42);

      const lines = a.name.split('\n');
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(lines[0], a.x, 34);
      ctx.fillText(lines[1], a.x, 49);

      ctx.strokeStyle = '#cbd5e1';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(a.x, 58); ctx.lineTo(a.x, 326);
      ctx.stroke();
      ctx.setLineDash([]);
    });
    ctx.textAlign = 'left';

    // Sequence arrows
    steps.forEach((s, idx) => {
      const y = 92 + idx * 39;
      const active = idx <= curStep;
      const isNow = idx === curStep;
      const x1 = actors[s.from].x;
      const x2 = actors[s.to].x;

      drawArrow(ctx, x1, y, x2, y, isNow ? s.col : active ? '#475569' : '#cbd5e1', isNow ? 2.8 : 1.5, 8);

      const midX = (x1 + x2) / 2;
      ctx.save();
      ctx.font = isNow ? '700 11px sans-serif' : '500 10.5px sans-serif';
      const tw = ctx.measureText(s.lbl).width + 10;
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.fillRect(midX - tw / 2, y - 16, tw, 14);
      ctx.fillStyle = isNow ? s.col : active ? '#0f172a' : '#94a3b8';
      ctx.textAlign = 'center';
      ctx.fillText(s.lbl, midX, y - 5);
      ctx.restore();
    });

    const cur = steps[curStep];
    tel.innerHTML = `
      <span class="tel-badge"><strong>OAuth 2 folyamat</strong></span>
      <span class="tel-badge tel-good">${cur.lbl}</span>
    `;
  }

  return { draw };
}
