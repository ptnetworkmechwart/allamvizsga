export function initP2Section3() {
  const canvas = document.getElementById('canvas-p2-s3');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p2-s3-telemetry');
  const btns = document.querySelectorAll('[data-p2-s3-mode]');

  let mode = 'elastic';
  let t = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      mode = b.dataset.p2S3Mode;
    });
  });

  function draw(dt) {
    t += dt * 1.4;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const x0 = 44, y0 = 200, w = 512, h = 140;
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x0, y0 - h);
    ctx.lineTo(x0, y0);
    ctx.lineTo(x0 + w, y0);
    ctx.stroke();

    // Demand curve (day/night wave)
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const frac = i / 40;
      const demand = 0.42 + 0.36 * Math.sin(frac * Math.PI * 2 + 0.3) + 0.1 * Math.cos(frac * Math.PI * 5);
      pts.push([x0 + frac * w, y0 - demand * h]);
    }

    // Paid capacity area
    ctx.beginPath();
    if (mode === 'over') {
      ctx.fillStyle = 'rgba(220, 38, 38, 0.16)';
      ctx.fillRect(x0, y0 - 0.92 * h, w, 0.92 * h);
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.2;
      ctx.moveTo(x0, y0 - 0.92 * h);
      ctx.lineTo(x0 + w, y0 - 0.92 * h);
      ctx.stroke();
    } else if (mode === 'elastic') {
      ctx.fillStyle = 'rgba(21, 128, 61, 0.16)';
      ctx.moveTo(x0, y0);
      pts.forEach(([x, y]) => ctx.lineTo(x, y - 8));
      ctx.lineTo(x0 + w, y0);
      ctx.closePath();
      ctx.fill();
    } else {
      // Reserved base + elastic burst
      ctx.fillStyle = 'rgba(30, 64, 175, 0.16)';
      ctx.fillRect(x0, y0 - 0.45 * h, w, 0.45 * h);
      ctx.fillStyle = 'rgba(15, 118, 110, 0.18)';
      ctx.moveTo(x0, y0 - 0.45 * h);
      pts.forEach(([x, y]) => ctx.lineTo(x, Math.min(y0 - 0.45 * h, y - 6)));
      ctx.lineTo(x0 + w, y0 - 0.45 * h);
      ctx.closePath();
      ctx.fill();
    }

    // Actual demand line
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();

    // FinOps mechanism flow at bottom
    const boxes = ['Pay-per-use Monitor', 'SLA Monitor (Credit)', 'Billing Management'];
    boxes.forEach((b, i) => {
      const bx = 24 + i * 190;
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#1e40af';
      ctx.lineWidth = 1.5;
      ctx.fillRect(bx, 224, 172, 34);
      ctx.strokeRect(bx, 224, 172, 34);
      ctx.fillStyle = '#1e40af';
      ctx.font = '700 10.5px sans-serif';
      ctx.fillText(b, bx + 12, 245);
    });

    const msg = mode === 'over'
      ? 'Erőforrás-pazarlás (Over-provisioning): fix csúcskapacitást fizetsz üresjáratban is!'
      : (mode === 'elastic' ? 'Auto-scaling (Elasticity): a fizetett kapacitás követi a valós terhelést!' : 'FinOps optimum: Reserved Instance alap (50–70% kedv.) + Auto-scaling csúcsokra!');

    ctx.fillStyle = mode === 'over' ? '#dc2626' : '#15803d';
    ctx.font = '700 11.2px sans-serif';
    ctx.fillText(msg, 24, 286);

    tel.innerHTML = `<span class="tel-badge"><strong>FinOps stratégia</strong></span><span class="tel-badge ${mode === 'over' ? 'tel-bad' : 'tel-good'}">${msg}</span>`;
  }

  return { draw };
}
