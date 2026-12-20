export function initP4Section1() {
  const canvas = document.getElementById('canvas-p4-s1');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p4-s1-telemetry');
  const btns = document.querySelectorAll('[data-p4-s1-cat]');

  const cats = {
    bi: {
      title: 'Interaktív BI & Felhős Vizualizáció',
      color: '#dc2626',
      tools: ['Tableau – nagy adat gyors, interaktív elemzése', 'Power BI – Microsoft integrált BI platform', 'AWS QuickSight & Google Data Studio – felhős BI', 'D3.js – egyedi webes interaktív vizualizáció'],
      note: 'Vezetői dashboardokhoz és nagy mennyiségű üzleti adathoz ideális.'
    },
    libs: {
      title: 'Kódalapú Könyvtárak & Táblázatok',
      color: '#1e40af',
      tools: ['Matplotlib & Seaborn (Python) – tudományos grafikonok', 'Plotly – interaktív Python & JS grafikonok', 'ggplot2 (R) – Grammar of Graphics nagy adathoz', 'Pivot tábla & DataTables – részletes táblázatos nézet'],
      note: 'Adattudósoknak maximális testreszabhatóság és reprodukálhatóság.'
    },
    bigdata: {
      title: 'Adatbázisok & Big Data Motorok',
      color: '#0f766e',
      tools: ['SQL – hatékony lekérdezés nagy adatbázisokból', 'Google BigQuery – felhős, villámgyors elemzés', 'Hadoop & Spark – párhuzamos Big Data feldolgozás', 'Elasticsearch – gyors keresés és elemzés'],
      note: 'Először aggregálunk / szűrünk nagy skálán, utána vizualizálunk!'
    }
  };

  let cur = 'bi';

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p4S1Cat;
    });
  });

  function draw() {
    const c = cats[cur];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 2;
    ctx.fillRect(24, 18, 552, 46);
    ctx.strokeRect(24, 18, 552, 46);
    ctx.fillStyle = c.color;
    ctx.font = '700 13px sans-serif';
    ctx.fillText(c.title, 36, 46);

    c.tools.forEach((t, i) => {
      const y = 78 + i * 44;
      ctx.fillStyle = 'rgba(241, 245, 249, 0.8)';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.4;
      ctx.fillRect(24, y, 552, 36);
      ctx.strokeRect(24, y, 552, 36);
      ctx.fillStyle = '#0f172a';
      ctx.font = '600 11.5px sans-serif';
      ctx.fillText(`• ${t}`, 36, y + 22);
    });

    ctx.fillStyle = '#475569';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(c.note, 24, 276);

    tel.innerHTML = `<span class="tel-badge"><strong>${c.title}</strong></span><span class="tel-badge tel-good">${c.note}</span>`;
  }

  return { draw };
}
