export function initP3Section5() {
  const canvas = document.getElementById('canvas-p3-s5');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p3-s5-telemetry');
  const btns = document.querySelectorAll('[data-p3-s5-chart]');

  let cur = 'gantt';

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p3S5Chart;
    });
  });

  function draw() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let desc = '';
    if (cur === 'pyramid') {
      desc = 'Ordinális – Piramiddiagram: Természetes sorrendű szintek hierarchikus összehasonlítása.';
      const lvls = ['Legjobb (Top 10%)', 'Jobb (25%)', 'Jó (35%)', 'Alap (30%)'];
      const cols = ['#dc2626', '#ea580c', '#0f766e', '#1e40af'];
      lvls.forEach((l, i) => {
        const w = 130 + i * 95;
        const y = 60 + i * 48;
        ctx.fillStyle = cols[i];
        ctx.fillRect(300 - w / 2, y, w, 40);
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(l, 300, y + 25);
      });
      ctx.textAlign = 'left';
    } else if (cur === 'heatmap') {
      desc = 'Hőtérkép (Heatmap / Time Heatmap): Intenzitás és szezonális mintázatok színskálával.';
      const grid = [
        [0.2, 0.3, 0.6, 0.9, 0.8, 0.4],
        [0.1, 0.5, 0.8, 1.0, 0.7, 0.3],
        [0.3, 0.4, 0.7, 0.85, 0.9, 0.5],
        [0.2, 0.25, 0.4, 0.6, 0.5, 0.2]
      ];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 6; c++) {
          const v = grid[r][c];
          ctx.fillStyle = `rgba(220, 38, 38, ${0.12 + v * 0.85})`;
          ctx.fillRect(85 + c * 74, 62 + r * 48, 70, 44);
          ctx.fillStyle = v > 0.55 ? '#ffffff' : '#0f172a';
          ctx.font = '700 11px monospace';
          ctx.fillText(Math.round(v * 100) + '%', 105 + c * 74, 88 + r * 48);
        }
      }
    } else if (cur === 'gantt') {
      desc = 'Időben változó – Gantt Chart: Projektfeladatok és mérföldkövek időbeli ütemezése.';
      const tasks = [
        ['1. Tervezés', 0, 120, '#1e40af'],
        ['2. Kutatás', 70, 150, '#0f766e'],
        ['3. Design', 170, 130, '#b45309'],
        ['4. Fejlesztés', 250, 170, '#dc2626'],
        ['5. Tesztelés', 380, 90, '#15803d']
      ];
      tasks.forEach(([name, sx, w, col], i) => {
        const y = 66 + i * 42;
        ctx.fillStyle = '#0f172a';
        ctx.font = '600 11.5px sans-serif';
        ctx.fillText(name, 24, y + 18);
        ctx.fillStyle = '#f1f5f9';
        ctx.fillRect(120, y, 456, 26);
        ctx.fillStyle = col;
        ctx.fillRect(120 + sx, y + 3, w, 20);
      });
    } else if (cur === 'choropleth') {
      desc = 'Geográfiai – Choropleth Térkép: Régiók adatértékeinek (GDP, népsűrűség) színkódolása.';
      const regions = [
        { x: 60, y: 65, w: 145, h: 95, v: 0.9, n: 'Észak-Nyugat (90)' },
        { x: 210, y: 65, w: 165, h: 95, v: 0.65, n: 'Közép (65)' },
        { x: 380, y: 65, w: 160, h: 95, v: 0.35, n: 'Észak-Kelet (35)' },
        { x: 60, y: 166, w: 225, h: 95, v: 0.5, n: 'Dél-Nyugat (50)' },
        { x: 290, y: 166, w: 250, h: 95, v: 0.2, n: 'Dél-Kelet (20)' }
      ];
      regions.forEach((r) => {
        ctx.fillStyle = `rgba(220, 38, 38, ${0.15 + r.v * 0.78})`;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeRect(r.x, r.y, r.w, r.h);
        ctx.fillStyle = r.v > 0.55 ? '#ffffff' : '#0f172a';
        ctx.font = '700 11.5px sans-serif';
        ctx.fillText(r.n, r.x + 12, r.y + 52);
      });
    } else {
      desc = 'Geográfiai – Buboréktérkép (Bubble Map) & Punktdiagram (Dot Map): Méret = érték, sűrűség = pontok.';
      ctx.fillStyle = '#ecfdf5';
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.fillRect(46, 56, 508, 206);
      ctx.strokeRect(46, 56, 508, 206);
      const hubs = [[165, 130, 34, 'Budapest'], [310, 195, 22, 'Szeged'], [440, 118, 26, 'Debrecen'], [120, 205, 16, 'Pécs'], [255, 108, 18, 'Győr']];
      hubs.forEach(([x, y, r, n]) => {
        ctx.fillStyle = 'rgba(220, 38, 38, 0.28)';
        ctx.strokeStyle = '#dc2626';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 10.5px sans-serif';
        ctx.fillText(n, x - 20, y + 4);
      });
    }

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 11.8px sans-serif';
    ctx.fillText(desc, 24, 28);

    tel.innerHTML = `<span class="tel-badge"><strong>${cur.toUpperCase()}</strong></span><span class="tel-badge tel-good">${desc}</span>`;
  }

  return { draw };
}
