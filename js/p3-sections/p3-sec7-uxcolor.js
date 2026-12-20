import { drawPoint, getCanvasPointerPos } from '../math-helpers.js';

export function initP3Section7() {
  const canvas = document.getElementById('canvas-p3-s7');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p3-s7-telemetry');
  const btns = document.querySelectorAll('[data-p3-s7-palette]');

  const palettes = {
    normal: {
      name: 'Normál piros-zöld paletta',
      colors: ['#dc2626', '#16a34a', '#2563eb', '#ca8a04'],
      note: 'Klasszikus színasszociáció (piros = riasztás, zöld = jó), de színvakoknak problémás!'
    },
    deutan: {
      name: 'Vörös-zöld színvakság szimuláció (Deuteranópia)',
      colors: ['#8c7d32', '#94863c', '#2563eb', '#b8a832'],
      note: 'Látod? A piros és zöld majdnem egyforma olívabarnának látszik – rossz kontraszt!'
    },
    okabe: {
      name: 'Színvak-barát paletta (Okabe-Ito) + Forma kódolás',
      colors: ['#d55e00', '#0072b2', '#009e73', '#cc79a7'],
      note: 'Magas kontraszt + eltérő formák/címkék → minden felhasználó tisztán megkülönbözteti!'
    }
  };

  const data = [
    { x: 110, y: 185, label: 'Kategória A (Kritikus)', val: 82, idx: 0 },
    { x: 240, y: 115, label: 'Kategória B (Cél teljesült)', val: 94, idx: 1 },
    { x: 375, y: 165, label: 'Kategória C (Stabil)', val: 71, idx: 2 },
    { x: 495, y: 95, label: 'Kategória D (Növekvő)', val: 88, idx: 3 }
  ];

  let cur = 'normal';
  let hovered = null;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p3S7Palette;
    });
  });

  canvas.addEventListener('mousemove', (e) => {
    const [mx, my] = getCanvasPointerPos(canvas, e);
    hovered = data.find((d) => Math.hypot(mx - d.x, my - d.y) < 22) || null;
  });
  canvas.addEventListener('mouseleave', () => {
    hovered = null;
  });

  function draw() {
    const p = palettes[cur];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 12.5px sans-serif';
    ctx.fillText(`${p.name}  (Húzd az egeret a pontok fölé a Tooltiphez!)`, 24, 28);

    // Grid
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.strokeRect(48, 52, 504, 176);

    data.forEach((d) => {
      const col = p.colors[d.idx];
      const isHov = hovered === d;
      if (cur === 'okabe' && d.idx % 2 === 1) {
        ctx.fillStyle = col;
        const sz = isHov ? 14 : 10;
        ctx.fillRect(d.x - sz, d.y - sz, sz * 2, sz * 2);
      } else {
        drawPoint(ctx, d.x, d.y, col, isHov ? 13 : 9.5);
      }
      ctx.fillStyle = '#334155';
      ctx.font = '600 10.5px sans-serif';
      ctx.fillText(d.label.split(' ')[1], d.x - 8, d.y + 24);
    });

    // Interactive Tooltip
    if (hovered) {
      const tx = Math.min(370, hovered.x + 16);
      const ty = Math.max(58, hovered.y - 46);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(tx, ty, 200, 46);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 11px sans-serif';
      ctx.fillText(hovered.label, tx + 10, ty + 18);
      ctx.font = '500 10.5px monospace';
      ctx.fillText(`Érték: ${hovered.val} pont (Tooltip)`, tx + 10, ty + 35);
    }

    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = cur === 'deutan' ? '#dc2626' : '#15803d';
    ctx.lineWidth = 1.6;
    ctx.fillRect(24, 246, 552, 44);
    ctx.strokeRect(24, 246, 552, 44);
    ctx.fillStyle = '#0f172a';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(p.note, 34, 272);

    tel.innerHTML = `
      <span class="tel-badge"><strong>${p.name}</strong></span>
      <span class="tel-badge ${cur === 'deutan' ? 'tel-bad' : 'tel-good'}">${hovered ? `Tooltip: ${hovered.label} = ${hovered.val}` : p.note}</span>
    `;
  }

  return { draw };
}
