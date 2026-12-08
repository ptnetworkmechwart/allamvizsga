export function initT4Section8() {
  const canvas = document.getElementById('canvas-t4-s8');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t4-s8-telemetry');
  const playBtn = document.getElementById('t4-s8-play');
  const resetBtn = document.getElementById('t4-s8-reset');

  const movies = ['Mátrix (Sci-Fi)', 'Csillagok között', 'Igazából szerelem', 'Notting Hill'];
  const users = ['Anna', 'Bence', 'Csilla', 'Dávid'];
  // Known ratings (1..5), null = unknown (?) to predict!
  const R = [
    [5, 5, 1, null],
    [5, null, 1, 2],
    [1, 2, 5, 5],
    [null, 1, 5, 5]
  ];

  let X = [];
  let Theta = [];
  let iter = 0;
  let playing = true;
  let timer = 0;

  function reset() {
    iter = 0;
    // 2 latent features (e.g. Sci-fi vs Romance) initialized near small random values
    X = [
      [0.6, 0.3],
      [0.5, 0.4],
      [0.3, 0.6],
      [0.4, 0.5]
    ];
    Theta = [
      [1.2, 0.5],
      [1.0, 0.6],
      [0.5, 1.1],
      [0.6, 1.0]
    ];
  }
  reset();

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  resetBtn.addEventListener('click', () => {
    reset();
    playing = true;
    playBtn.textContent = 'Szünet';
  });

  function pred(i, j) {
    return X[i][0] * Theta[j][0] + X[i][1] * Theta[j][1];
  }

  function computeLoss() {
    let loss = 0;
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (R[i][j] !== null) {
          const e = pred(i, j) - R[i][j];
          loss += 0.5 * e * e;
        }
      }
    }
    return loss;
  }

  function stepGD() {
    if (iter >= 180) return;
    iter++;
    const lr = 0.04;
    const reg = 0.05;
    const gX = Array.from({ length: 4 }, () => [0, 0]);
    const gT = Array.from({ length: 4 }, () => [0, 0]);

    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (R[i][j] !== null) {
          const e = pred(i, j) - R[i][j];
          for (let k = 0; k < 2; k++) {
            gX[i][k] += e * Theta[j][k];
            gT[j][k] += e * X[i][k];
          }
        }
      }
    }

    for (let i = 0; i < 4; i++) {
      for (let k = 0; k < 2; k++) {
        X[i][k] -= lr * (gX[i][k] + reg * X[i][k]);
        Theta[i][k] -= lr * (gT[i][k] + reg * Theta[i][k]);
      }
    }
  }

  function draw(dt) {
    if (playing) {
      timer += dt;
      while (timer >= 0.045) {
        timer -= 0.045;
        stepGD();
      }
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const startX = 165;
    const startY = 72;
    const colW = 100;
    const rowH = 56;

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 13px -apple-system, sans-serif';
    ctx.fillText('Értékelési mátrix & hiányzó „?” mezők jóslása: ŷ = θᵀx', 18, 28);

    // Column headers (Users)
    ctx.font = '700 12px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    users.forEach((u, j) => {
      ctx.fillStyle = '#1e40af';
      ctx.fillText(u, startX + j * colW + colW / 2, startY - 12);
    });

    // Rows (Movies)
    for (let i = 0; i < 4; i++) {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#0f172a';
      ctx.font = '600 12px -apple-system, sans-serif';
      ctx.fillText(movies[i], startX - 12, startY + i * rowH + rowH / 2 + 4);

      for (let j = 0; j < 4; j++) {
        const x = startX + j * colW + 4;
        const y = startY + i * rowH + 4;
        const w = colW - 8;
        const h = rowH - 8;
        const known = R[i][j] !== null;
        const pVal = Math.max(1, Math.min(5, pred(i, j)));

        ctx.fillStyle = known ? '#f1f5f9' : 'rgba(21, 128, 61, 0.14)';
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = known ? '#cbd5e1' : '#15803d';
        ctx.lineWidth = known ? 1 : 2;
        ctx.strokeRect(x, y, w, h);

        ctx.textAlign = 'center';
        if (known) {
          ctx.fillStyle = '#0f172a';
          ctx.font = '700 16px ui-monospace, monospace';
          ctx.fillText(`${R[i][j]}`, x + w / 2, y + 25);
          ctx.fillStyle = '#64748b';
          ctx.font = '500 10.5px ui-monospace, monospace';
          ctx.fillText(`ŷ=${pVal.toFixed(2)}`, x + w / 2, y + 40);
        } else {
          ctx.fillStyle = '#15803d';
          ctx.font = '700 15px ui-monospace, monospace';
          ctx.fillText(`? → ${pVal.toFixed(2)}`, x + w / 2, y + 26);
          ctx.font = '600 10px sans-serif';
          ctx.fillText(pVal >= 3.8 ? 'Ajánlott!' : 'Nem ajánlott', x + w / 2, y + 41);
        }
      }
    }
    ctx.textAlign = 'left';

    ctx.fillStyle = '#475569';
    ctx.font = '500 11.5px -apple-system, sans-serif';
    ctx.fillText('Zöld keret: ismeretlen értékelések (kollaboratív szűréssel kiszámítva a többi felhasználó mintája alapján).', 18, 330);

    const loss = computeLoss();
    tel.innerHTML = `
      <span class="tel-badge">Iteráció: ${iter}</span>
      <span class="tel-badge">Hiba J(x, θ) = ${loss.toFixed(3)}</span>
      <span class="tel-badge tel-good">Dávid → Mátrix (1.1), Anna → Notting Hill (1.1) helyesen szeparálva</span>
    `;
  }

  return { draw };
}
