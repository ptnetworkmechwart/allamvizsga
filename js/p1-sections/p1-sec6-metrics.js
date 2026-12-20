export function initP1Section6() {
  const canvas = document.getElementById('canvas-p1-s6');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p1-s6-telemetry');
  const mtbfSlider = document.getElementById('p1-s6-mtbf');
  const mttrSlider = document.getElementById('p1-s6-mttr');
  const mtbfVal = document.getElementById('p1-s6-mtbf-val');
  const mttrVal = document.getElementById('p1-s6-mttr-val');

  let mtbf = 2000;
  let mttr = 2;

  function sync() {
    if (mtbfSlider) {
      mtbf = Number(mtbfSlider.value);
      if (mtbfVal) mtbfVal.textContent = `${mtbf} óra`;
    }
    if (mttrSlider) {
      mttr = Number(mttrSlider.value);
      if (mttrVal) mttrVal.textContent = `${mttr} óra`;
    }
  }
  mtbfSlider?.addEventListener('input', sync);
  mttrSlider?.addEventListener('input', sync);

  function draw() {
    const avail = mtbf / (mtbf + mttr);
    const pct = (avail * 100).toFixed(4);
    const downHours = (1 - avail) * 8760;
    const downMins = downHours * 60;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Big Availability Card
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = avail >= 0.999 ? '#15803d' : '#b45309';
    ctx.lineWidth = 2;
    ctx.fillRect(24, 18, 552, 82);
    ctx.strokeRect(24, 18, 552, 82);

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 13px sans-serif';
    ctx.fillText(`A = MTBF / (MTBF + MTTR) = ${mtbf} / (${mtbf} + ${mttr}) = ${pct}%`, 38, 46);
    ctx.fillStyle = avail >= 0.999 ? '#15803d' : '#dc2626';
    ctx.font = '700 12.5px ui-monospace, monospace';
    ctx.fillText(
      `Éves várható leállás (Downtime): ${downHours >= 1 ? downHours.toFixed(2) + ' óra/év' : downMins.toFixed(1) + ' perc/év'}`,
      38, 78
    );

    // Nines Reference Table
    const nines = [
      { l: '99% (2 kilences)', d: '3,65 nap / év' },
      { l: '99,9% (3 kilences)', d: '8,76 óra / év' },
      { l: '99,99% (4 kilences)', d: '52,6 perc / év' },
      { l: '99,999% (5 kilences)', d: '5,26 perc / év' }
    ];
    nines.forEach((n, i) => {
      const y = 118 + i * 28;
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(24, y, 552, 22);
      ctx.fillStyle = '#1e40af';
      ctx.font = '700 11px sans-serif';
      ctx.fillText(n.l, 34, y + 15);
      ctx.fillStyle = '#334155';
      ctx.font = '600 11px ui-monospace, monospace';
      ctx.fillText(`Max. Downtime: ${n.d}`, 260, y + 15);
    });

    // RPO & RTO timeline
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(40, 264);
    ctx.lineTo(560, 264);
    ctx.stroke();

    ctx.fillStyle = '#b45309';
    ctx.fillRect(90, 254, 180, 20);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(270, 254, 210, 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 10.5px sans-serif';
    ctx.fillText('RPO (max. adatvesztés)', 114, 268);
    ctx.fillText('RTO (max. helyreállítási idő)', 296, 268);

    ctx.fillStyle = '#0f172a';
    ctx.font = '600 10px sans-serif';
    ctx.fillText('Utolsó mentés', 65, 292);
    ctx.fillText('HIBA!', 256, 292);
    ctx.fillText('Újra működik', 452, 292);

    tel.innerHTML = `
      <span class="tel-badge"><strong>A = ${pct}%</strong></span>
      <span class="tel-badge ${avail >= 0.999 ? 'tel-good' : 'tel-warn'}">Downtime ≈ ${downHours.toFixed(2)} óra/év</span>
    `;
  }

  return { draw };
}
