import { drawPoint } from '../math-helpers.js';

export function initP3Section6() {
  const canvas = document.getElementById('canvas-p3-s6');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p3-s6-telemetry');
  const btns = document.querySelectorAll('[data-p3-s6-mode]');

  let cur = 'tree';

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p3S6Mode;
    });
  });

  function draw() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let desc = '';
    if (cur === 'tree') {
      desc = 'Fák – Hierarchikus Fa (Tree Diagram): Gyökércsomópontból ágazó alárendelt szintek.';
      const nodes = [[300, 72, 'Gyökér'], [165, 152, 'A ág'], [435, 152, 'B ág'], [95, 232, 'A1'], [235, 232, 'A2'], [365, 232, 'B1'], [505, 232, 'B2']];
      const edges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      edges.forEach(([a, b]) => {
        ctx.beginPath();
        ctx.moveTo(nodes[a][0], nodes[a][1]);
        ctx.lineTo(nodes[b][0], nodes[b][1]);
        ctx.stroke();
      });
      nodes.forEach(([x, y, lbl], i) => {
        drawPoint(ctx, x, y, i === 0 ? '#dc2626' : '#1e40af', 14);
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 11px sans-serif';
        ctx.fillText(lbl, x - 16, y + 30);
      });
    } else if (cur === 'treemap') {
      desc = 'Fák – Treemapping: Téglalapok mérete jelzi a hierarchikus mennyiségi arányokat.';
      const rects = [
        [40, 58, 260, 210, '#1e40af', 'Kategória A (50%)'],
        [306, 58, 254, 118, '#dc2626', 'Kategória B (28%)'],
        [306, 182, 140, 86, '#0f766e', 'C1 (13%)'],
        [452, 182, 108, 86, '#b45309', 'C2 (9%)']
      ];
      rects.forEach(([x, y, w, h, c, l]) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 12px sans-serif';
        ctx.fillText(l, x + 12, y + 26);
      });
    } else if (cur === 'matrix') {
      desc = 'Gráfok – Node-Link & Adiacencia Mátrix: Nagy hálózatoknál áttekinthető mátrix-nézet.';
      const pts = [[100, 150], [175, 90], [175, 210], [250, 150]];
      const adj = [[0,1,1,0],[1,0,1,1],[1,1,0,1],[0,1,1,0]];
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        for (let j = i + 1; j < 4; j++) {
          if (adj[i][j]) {
            ctx.beginPath();
            ctx.moveTo(pts[i][0], pts[i][1]);
            ctx.lineTo(pts[j][0], pts[j][1]);
            ctx.stroke();
          }
        }
      }
      pts.forEach(([x, y], i) => drawPoint(ctx, x, y, '#1e40af', 11, String(i)));
      // Adjacency matrix on right
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const x = 350 + c * 42;
          const y = 84 + r * 42;
          ctx.fillStyle = adj[r][c] ? 'rgba(220, 38, 38, 0.78)' : '#f1f5f9';
          ctx.strokeStyle = '#cbd5e1';
          ctx.fillRect(x, y, 38, 38);
          ctx.strokeRect(x, y, 38, 38);
          ctx.fillStyle = adj[r][c] ? '#ffffff' : '#64748b';
          ctx.font = '700 12px monospace';
          ctx.fillText(String(adj[r][c]), x + 14, y + 24);
        }
      }
    } else if (cur === 'arc') {
      desc = 'Gráfok – Ívhálódiagram (Arc Diagram): Egyenes vonalon sorakozó csomópontok, íves élek.';
      const xs = [60, 140, 220, 300, 380, 460, 540];
      const links = [[0, 2], [0, 4], [1, 3], [2, 5], [3, 6], [4, 6], [1, 5]];
      ctx.strokeStyle = 'rgba(30, 64, 175, 0.55)';
      ctx.lineWidth = 2;
      links.forEach(([a, b]) => {
        const cx = (xs[a] + xs[b]) / 2;
        const rad = (xs[b] - xs[a]) / 2;
        ctx.beginPath();
        ctx.arc(cx, 232, rad, Math.PI, 0);
        ctx.stroke();
      });
      xs.forEach((x, i) => drawPoint(ctx, x, 232, '#dc2626', 7, `N${i + 1}`));
    } else {
      desc = 'Hálózatok – Sankey Diagram: A sávok vastagsága az áramlás mennyiségét (energia/pénz) mutatja.';
      // Left sources -> Right targets
      const flows = [
        [80, 75, 110, 44, 'rgba(30,64,175,0.45)'],
        [80, 130, 175, 32, 'rgba(220,38,38,0.45)'],
        [80, 175, 220, 26, 'rgba(15,118,110,0.45)']
      ];
      flows.forEach(([x1, y1, y2, w, col]) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.bezierCurveTo(260, y1, 340, y2, 510, y2);
        ctx.stroke();
      });
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 11.5px sans-serif';
      ctx.fillText('Források (100%)', 24, 52);
      ctx.fillText('Eloszlás / Célok', 456, 52);
    }

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 11.8px sans-serif';
    ctx.fillText(desc, 24, 26);

    tel.innerHTML = `<span class="tel-badge"><strong>${cur.toUpperCase()}</strong></span><span class="tel-badge tel-good">${desc}</span>`;
  }

  return { draw };
}
