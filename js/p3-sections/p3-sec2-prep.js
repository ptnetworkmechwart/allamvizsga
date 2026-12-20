export function initP3Section2() {
  const canvas = document.getElementById('canvas-p3-s2');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p3-s2-telemetry');
  const btns = document.querySelectorAll('[data-p3-s2-step]');

  const stages = [
    {
      title: '1. Nyers adatok (gyűjtés)',
      rows: ['Anna | 22 °C | Jó | Nő', 'Béla | ??? (hiányzó) | Rossz | Férfi', 'Cili | 999 °C (zaj!) | Kiváló | Nő', 'Dani | 24 °C | Jó | Férfi'],
      note: 'A nyers adatban hiányzó (NaN) és kiugró/hibás értékek torzítják a diagramot.'
    },
    {
      title: '2. Adattisztítás (Hiányzó & Zaj kezelése)',
      rows: ['Anna | 22 °C | Jó | Nő', 'Béla | 23 °C (imputált) | Rossz | Férfi', 'Cili | (999 °C zaj eltávolítva!)', 'Dani | 24 °C | Jó | Férfi'],
      note: 'OpenRefine / Trifacta / Pandas: hiányzó értékek pótlása, hibás rekordok kiszűrése.'
    },
    {
      title: '3. Normalizálás & Kódolás (Min-Max & One-Hot)',
      rows: ['Anna | 0.00 | [1,0] (Nő)', 'Béla | 0.50 | [0,1] (Férfi)', 'Dani | 1.00 | [0,1] (Férfi)', 'Skála: [0, 1] • Kategorikus → numerikus'],
      note: 'Min-Max / Z-score skálázás + One-Hot / Label Encoding az összehasonlíthatóságért.'
    },
    {
      title: '4. Aggregálás & Vizualizáció (Kész elemzés)',
      rows: ['Nő átlag: 22.0 °C (n=1)', 'Férfi átlag: 23.5 °C (n=2)', 'Csak releváns, tömörített adat kerül', 'Tableau / Power BI / D3.js / Matplotlib ábrára!'],
      note: 'Az aggregálás és szűrés megelőzi a vizuális túlterhelést.'
    }
  ];

  let cur = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = Number(b.dataset.p3S2Step);
    });
  });

  function draw() {
    const st = stages[cur];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Step indicator bar
    ['1. Nyers', '2. Tisztítás', '3. Skála/Kód', '4. Aggregálás'].forEach((lbl, i) => {
      const x = 24 + i * 140;
      const active = i === cur;
      ctx.fillStyle = active ? '#dc2626' : (i < cur ? 'rgba(21,128,61,0.12)' : '#f1f5f9');
      ctx.strokeStyle = active ? '#dc2626' : '#cbd5e1';
      ctx.fillRect(x, 18, 130, 30);
      ctx.strokeRect(x, 18, 130, 30);
      ctx.fillStyle = active ? '#ffffff' : '#334155';
      ctx.font = '700 11px sans-serif';
      ctx.fillText(lbl, x + 14, 37);
    });

    // Data table preview
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#1e40af';
    ctx.lineWidth = 1.8;
    ctx.fillRect(24, 66, 552, 166);
    ctx.strokeRect(24, 66, 552, 166);

    ctx.fillStyle = '#1e40af';
    ctx.font = '700 13px sans-serif';
    ctx.fillText(st.title, 38, 92);

    st.rows.forEach((r, i) => {
      const isBad = r.includes('???') || r.includes('999');
      ctx.fillStyle = isBad ? '#dc2626' : '#0f172a';
      ctx.font = '600 12px ui-monospace, monospace';
      ctx.fillText(r, 38, 126 + i * 26);
    });

    ctx.fillStyle = '#475569';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(st.note, 24, 266);

    tel.innerHTML = `<span class="tel-badge"><strong>${st.title}</strong></span><span class="tel-badge tel-good">${st.note}</span>`;
  }

  return { draw };
}
