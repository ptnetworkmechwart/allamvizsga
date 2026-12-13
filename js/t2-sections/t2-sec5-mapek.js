import { drawArrow, drawPoint } from '../math-helpers.js';

export function initT2Section5() {
  const canvas = document.getElementById('canvas-t2-s5');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t2-s5-telemetry');
  const loadSlider = document.getElementById('t2-s5-load');
  const loadVal = document.getElementById('t2-s5-load-val');
  const playBtn = document.getElementById('t2-s5-play');

  let loadPct = parseInt(loadSlider.value, 10);
  let playing = true;
  let phase = 0; // 0..4 around M -> A -> P -> E

  loadSlider.addEventListener('input', () => {
    loadPct = parseInt(loadSlider.value, 10);
    loadVal.textContent = `${loadPct}%`;
  });

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  function drawBox(cx, cy, w, h, title, sub, active, col) {
    ctx.fillStyle = active ? `${col}18` : '#f8fafc';
    ctx.strokeStyle = active ? col : '#94a3b8';
    ctx.lineWidth = active ? 2.5 : 1.5;
    ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
    ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
    ctx.textAlign = 'center';
    ctx.fillStyle = active ? col : '#0f172a';
    ctx.font = '700 12.5px sans-serif';
    ctx.fillText(title, cx, cy - 4);
    ctx.fillStyle = '#475569';
    ctx.font = '500 10.5px sans-serif';
    ctx.fillText(sub, cx, cy + 14);
    ctx.textAlign = 'left';
  }

  function draw(dt) {
    if (playing) phase = (phase + dt * 0.9) % 4;
    const activeIdx = Math.floor(phase);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const isHigh = loadPct >= 80;
    const isLow = loadPct <= 30;
    const nodes = [
      { x: 145, y: 80, t: '1. Monitor', s: `KPI mérés: ${loadPct}% CPU`, c: '#1d4ed8' },
      { x: 455, y: 80, t: '2. Analyze', s: isHigh ? 'Túlterhelés veszély!' : isLow ? 'Üresjárat észlelve' : 'Normál tartomány', c: isHigh ? '#dc2626' : '#b45309' },
      { x: 455, y: 215, t: '3. Plan', s: isHigh ? 'Akció: +2 szerver' : isLow ? 'Akció: -1 szerver' : 'Nincs beavatkozás', c: '#7c3aed' },
      { x: 145, y: 215, t: '4. Execute', s: isHigh ? 'Erőforrás bővítve' : isLow ? 'Erőforrás leállítva' : 'Állapot tartva', c: '#15803d' }
    ];

    // Loop arrows M->A->P->E->M
    drawArrow(ctx, 225, 80, 372, 80, activeIdx === 0 ? '#1d4ed8' : '#94a3b8', 2.2, 8);
    drawArrow(ctx, 455, 114, 455, 180, activeIdx === 1 ? '#b45309' : '#94a3b8', 2.2, 8);
    drawArrow(ctx, 372, 215, 228, 215, activeIdx === 2 ? '#7c3aed' : '#94a3b8', 2.2, 8);
    drawArrow(ctx, 145, 180, 145, 114, activeIdx === 3 ? '#15803d' : '#94a3b8', 2.2, 8);

    // Knowledge box in center
    drawBox(300, 148, 130, 56, 'Knowledge (K)', 'Tudásbázis & ML', true, '#0f172a');

    // Managed system bar at bottom
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(65, 280, 470, 42);
    ctx.strokeStyle = '#cbd5e1';
    ctx.strokeRect(65, 280, 470, 42);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 12px sans-serif';
    ctx.fillText(`Kezelt rendszer (Managed Element) — Aktuális terhelés: ${loadPct}%`, 300, 305);
    ctx.textAlign = 'left';

    nodes.forEach((n, idx) => drawBox(n.x, n.y, 160, 66, n.t, n.s, idx === activeIdx, n.c));

    // Moving pulse along loop
    const a = nodes[activeIdx];
    const b = nodes[(activeIdx + 1) % 4];
    const u = phase - activeIdx;
    drawPoint(ctx, a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, nodes[activeIdx].c, 6);

    tel.innerHTML = `
      <span class="tel-badge">Aktív fázis: <strong>${nodes[activeIdx].t}</strong></span>
      <span class="tel-badge ${isHigh ? 'tel-bad' : 'tel-good'}">${nodes[activeIdx].s}</span>
    `;
  }

  return { draw };
}
