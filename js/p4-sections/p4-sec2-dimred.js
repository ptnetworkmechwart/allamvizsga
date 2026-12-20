import { drawPoint } from '../math-helpers.js';

export function initP4Section2() {
  const canvas = document.getElementById('canvas-p4-s2');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p4-s2-telemetry');
  const btns = document.querySelectorAll('[data-p4-s2-method]');

  const methods = {
    pca: {
      name: '1. Főkomponens-analízis (PCA)',
      kind: 'Lineáris • Nem felügyelt',
      color: '#1e40af',
      pro: 'Gyors, egyszerű; a varianciát maximalizáló tengelyekre vetít.',
      con: 'Nem képes nemlineáris összefüggéseket kezelni.'
    },
    svd: {
      name: '2. Szinguláris érték dekompozíció (SVD)',
      kind: 'Lineáris • Mátrixfelbontás (U, Σ, V)',
      color: '#0f766e',
      pro: 'Képekhez, szövegekhez, ajánlórendszerekhez kiváló rangcsökkentés.',
      con: 'Lineáris módszer, nemlineáris adatokra nem alkalmas.'
    },
    lda: {
      name: '4. Lineáris diszkrimináns analízis (LDA)',
      kind: 'Lineáris • FELÜGYELT (címkézett!)',
      color: '#dc2626',
      pro: 'Maximalizálja az osztályok közötti, minimalizálja az osztályon belüli szórást.',
      con: 'Csak felügyelt tanulásra jó és normális eloszlást feltételez.'
    },
    fa: {
      name: '5. Factor Analysis (FA)',
      kind: 'Lineáris • Rejtett faktorok',
      color: '#b45309',
      pro: 'Feltárja az adatok mögötti összefüggő rejtett változókat (közös variancia).',
      con: 'Normális eloszlást és lineáris kapcsolatokat feltételez.'
    },
    kpca: {
      name: '6. Kernel PCA',
      kind: 'NEMLINEÁRIS • Kernel trükk',
      color: '#7c3aed',
      pro: 'Magasabb térbe vetítve nemlineáris (pl. koncentrikus) mintázatokat is szétválaszt.',
      con: 'Számításigényes, a kernel paraméterek választása kritikus.'
    },
    ae: {
      name: '7. Autoencoder',
      kind: 'NEMLINEÁRIS • Neurális háló',
      color: '#db2777',
      pro: 'Szűkített kódtér (bottleneck) → összetett mintázatok nagy adathalmazon.',
      con: 'Tanítása időigényes és nagy számítási kapacitást igényel.'
    }
  };

  let cur = 'pca';

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p4S2Method;
    });
  });

  function draw() {
    const m = methods[cur];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = m.color;
    ctx.lineWidth = 2;
    ctx.fillRect(24, 16, 552, 50);
    ctx.strokeRect(24, 16, 552, 50);
    ctx.fillStyle = m.color;
    ctx.font = '700 13px sans-serif';
    ctx.fillText(m.name, 36, 38);
    ctx.fillStyle = '#475569';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(m.kind, 36, 56);

    // Visual diagram in middle
    ctx.strokeStyle = '#e2e8f0';
    ctx.strokeRect(24, 78, 552, 128);
    if (cur === 'pca' || cur === 'svd' || cur === 'fa') {
      ctx.strokeStyle = m.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(80, 185);
      ctx.lineTo(520, 96);
      ctx.stroke();
      [[120,166],[165,172],[210,148],[260,152],[315,134],[365,126],[410,115],[465,108]].forEach(([x, y]) => {
        drawPoint(ctx, x, y, '#475569', 5);
      });
      ctx.fillStyle = m.color;
      ctx.font = '700 11px sans-serif';
      ctx.fillText(cur === 'svd' ? 'U · Σ · Vᵀ (fő szinguláris irány)' : (cur === 'fa' ? 'Közös rejtett faktor tengely' : 'PC1 – maximális variancia iránya'), 280, 186);
    } else if (cur === 'lda') {
      // Two classes separated
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(300, 88);
      ctx.lineTo(300, 198);
      ctx.stroke();
      [[140,120],[170,150],[200,130],[185,170]].forEach(([x, y]) => drawPoint(ctx, x, y, '#1e40af', 6));
      [[390,115],[425,145],[450,125],[410,170]].forEach(([x, y]) => drawPoint(ctx, x, y, '#dc2626', 6));
      ctx.fillStyle = '#dc2626';
      ctx.font = '700 11px sans-serif';
      ctx.fillText('Osztályok optimális szétválasztása (felügyelt)', 170, 96);
    } else if (cur === 'kpca') {
      // Concentric rings
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        drawPoint(ctx, 220 + Math.cos(a) * 24, 142 + Math.sin(a) * 24, '#1e40af', 5);
        drawPoint(ctx, 220 + Math.cos(a) * 52, 142 + Math.sin(a) * 52, '#7c3aed', 5);
      }
      ctx.fillStyle = '#7c3aed';
      ctx.font = '700 12px sans-serif';
      ctx.fillText('Φ(x) kernel →', 300, 146);
      ctx.strokeStyle = '#7c3aed';
      ctx.beginPath();
      ctx.moveTo(410, 142);
      ctx.lineTo(540, 142);
      ctx.stroke();
      [430, 460, 490, 520].forEach((x) => {
        drawPoint(ctx, x, 114, '#1e40af', 5);
        drawPoint(ctx, x, 170, '#7c3aed', 5);
      });
    } else {
      // Autoencoder bottleneck
      const layers = [[90, 4], [210, 3], [300, 1], [390, 3], [510, 4]];
      layers.forEach(([x, n], li) => {
        for (let i = 0; i < n; i++) {
          const y = 142 + (i - (n - 1) / 2) * 26;
          drawPoint(ctx, x, y, li === 2 ? '#dc2626' : '#db2777', li === 2 ? 9 : 6);
        }
      });
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 10.5px sans-serif';
      ctx.fillText('Encoder', 120, 196);
      ctx.fillStyle = '#dc2626';
      ctx.fillText('Kódtér (Bottleneck)', 248, 196);
      ctx.fillStyle = '#0f172a';
      ctx.fillText('Decoder', 430, 196);
    }

    // Pro / Con box
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#cbd5e1';
    ctx.fillRect(24, 218, 552, 74);
    ctx.strokeRect(24, 218, 552, 74);
    ctx.fillStyle = '#15803d';
    ctx.font = '700 11px sans-serif';
    ctx.fillText(`+ Előny: ${m.pro}`, 36, 244);
    ctx.fillStyle = '#b91c1c';
    ctx.fillText(`− Hátrány: ${m.con}`, 36, 272);

    tel.innerHTML = `<span class="tel-badge"><strong>${m.name}</strong></span><span class="tel-badge tel-good">${m.kind}</span>`;
  }

  return { draw };
}
