export function initT4Section1() {
  const canvas = document.getElementById('canvas-t4-s1');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t4-s1-telemetry');
  const trainSlider = document.getElementById('t4-s1-train');
  const valSlider = document.getElementById('t4-s1-val');
  const shuffleBtn = document.getElementById('t4-s1-shuffle');

  // 120 sample items arranged in 12x10 grid
  const N = 120;
  let order = Array.from({ length: N }, (_, i) => i);
  let animPhase = 1;

  function shuffle() {
    for (let i = N - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    animPhase = 0;
  }

  shuffleBtn.addEventListener('click', shuffle);

  function getCounts() {
    let trPct = parseInt(trainSlider.value, 10);
    let vaPct = parseInt(valSlider.value, 10);
    if (trPct + vaPct > 95) {
      vaPct = 95 - trPct;
      valSlider.value = vaPct;
    }
    const tePct = 100 - trPct - vaPct;
    const nTr = Math.round((N * trPct) / 100);
    const nVa = Math.round((N * vaPct) / 100);
    const nTe = N - nTr - nVa;
    return { trPct, vaPct, tePct, nTr, nVa, nTe };
  }

  trainSlider.addEventListener('input', () => getCounts());
  valSlider.addEventListener('input', () => getCounts());

  function draw(dt) {
    if (animPhase < 1) {
      animPhase = Math.min(1, animPhase + dt * 2.2);
    }

    const { trPct, vaPct, tePct, nTr, nVa, nTe } = getCounts();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top stacked proportion bar
    const padX = 28;
    const barW = canvas.width - padX * 2;
    const barY = 26;
    const barH = 34;

    const wTr = (barW * trPct) / 100;
    const wVa = (barW * vaPct) / 100;
    const wTe = barW - wTr - wVa;

    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(padX, barY, wTr, barH);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(padX + wTr, barY, wVa, barH);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(padX + wTr + wVa, barY, wTe, barH);

    ctx.strokeStyle = '#cbd5e1';
    ctx.strokeRect(padX, barY, barW, barH);

    ctx.font = '700 12px -apple-system, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    if (wTr > 65) ctx.fillText(`Tanító ${trPct}%`, padX + wTr / 2, barY + 21);
    if (wVa > 60) ctx.fillText(`Valid. ${vaPct}%`, padX + wTr + wVa / 2, barY + 21);
    if (wTe > 55) ctx.fillText(`Teszt ${tePct}%`, padX + wTr + wVa + wTe / 2, barY + 21);
    ctx.textAlign = 'left';

    // Sample grid (15 cols x 8 rows = 120)
    const cols = 15;
    const rows = 8;
    const cellW = barW / cols;
    const cellH = 28;
    const gridTop = 88;

    for (let idx = 0; idx < N; idx++) {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const x = padX + c * cellW + 3;
      const y = gridTop + r * cellH + 3;
      const w = cellW - 6;
      const h = cellH - 6;

      let col = '#15803d';
      if (idx < nTr) col = '#1d4ed8';
      else if (idx < nTr + nVa) col = '#b45309';

      ctx.save();
      ctx.globalAlpha = 0.2 + 0.8 * animPhase;
      ctx.fillStyle = col;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    }

    // Footer hint inside canvas
    ctx.fillStyle = '#475569';
    ctx.font = '600 11.5px -apple-system, sans-serif';
    ctx.fillText('Minden négyzet egy adatpont (összesen 120): véletlenszerű keverés után arányosan szétosztva.', padX, 336);

    tel.innerHTML = `
      <span class="tel-badge" style="color:#1d4ed8">Tanító: ${nTr} db (${trPct}%)</span>
      <span class="tel-badge" style="color:#b45309">Validációs: ${nVa} db (${vaPct}%)</span>
      <span class="tel-badge" style="color:#15803d">Teszt: ${nTe} db (${tePct}%)</span>
    `;
  }

  return { draw };
}
