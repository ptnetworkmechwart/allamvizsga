export function initP4Section5() {
  const canvas = document.getElementById('canvas-p4-s5');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p4-s5-telemetry');
  const btns = document.querySelectorAll('[data-p4-s5-group]');

  const groups = {
    libs: {
      title: 'Korszerű Függvénykönyvtárak (Kódalapú)',
      color: '#1e40af',
      items: [
        ['D3.js', 'JavaScript • HTML/SVG/CSS alapú egyedi, dinamikus webes ábrák'],
        ['Plotly', 'Python / R / JS • Interaktív, látványos grafikonok'],
        ['Matplotlib', 'Python • Alapvető, rendkívül testreszabható grafikonkönyvtár'],
        ['Seaborn', 'Python • Matplotlib-re épülő statisztikai vizualizáció'],
        ['ggplot2', 'R • „Grammar of Graphics” elveire épülő deklaratív ábrázolás']
      ]
    },
    soft: {
      title: 'Korszerű Vizualizációs & BI Szoftverek',
      color: '#dc2626',
      items: [
        ['Tableau', 'Nagy mennyiségű adat gyors, interaktív üzleti elemzése'],
        ['Power BI', 'Microsoft integrált adatösszekapcsoló és BI platformja'],
        ['Google Data Studio', 'Ingyenes, felhőalapú dinamikus dashboard-készítő'],
        ['QlikView / Qlik Sense', 'Interaktív asszociatív adatelemző és vizualizáló eszközök'],
        ['Looker', 'Felhőalapú adatvizualizációs és üzleti intelligencia (BI) szoftver']
      ]
    }
  };

  let cur = 'libs';

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p4S5Group;
    });
  });

  function draw() {
    const g = groups[cur];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = g.color;
    ctx.font = '700 13px sans-serif';
    ctx.fillText(g.title, 24, 28);

    g.items.forEach(([k, v], i) => {
      const y = 44 + i * 48;
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.4;
      ctx.fillRect(24, y, 552, 40);
      ctx.strokeRect(24, y, 552, 40);
      ctx.fillStyle = g.color;
      ctx.font = '700 11.8px sans-serif';
      ctx.fillText(k, 34, y + 24);
      ctx.fillStyle = '#0f172a';
      ctx.font = '500 11px sans-serif';
      ctx.fillText(v, 165, y + 24);
    });

    tel.innerHTML = `<span class="tel-badge"><strong>${g.title}</strong></span><span class="tel-badge tel-good">5 kiemelt eszköz a tételből.</span>`;
  }

  return { draw };
}
