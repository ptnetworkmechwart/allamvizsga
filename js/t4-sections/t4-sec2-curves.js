import { createViewport, drawAxesAndGrid, drawLegendBox } from '../math-helpers.js';

export function initT4Section2() {
  const canvas = document.getElementById('canvas-t4-s2');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t4-s2-telemetry');
  const modeBtns = document.querySelectorAll('[data-t4-s2-mode]');
  const playBtn = document.getElementById('t4-s2-play');

  const vp = createViewport(canvas.width, canvas.height, 0, 105, 0, 1.0);

  const scenarios = {
    good: {
      name: 'Jó illeszkedés (Kiegyensúlyozott)',
      train: (m) => 0.04 + 0.22 * (1 - Math.exp(-m / 24)),
      val: (m) => 0.26 + 0.65 * Math.exp(-m / 22),
      badge: 'tel-good',
      hint: 'A két görbe alacsony hibánál összeér → jó általánosítás.'
    },
    bias: {
      name: 'Alulillesztés (High Bias)',
      train: (m) => 0.36 + 0.12 * (1 - Math.exp(-m / 18)),
      val: (m) => 0.50 + 0.38 * Math.exp(-m / 16),
      badge: 'tel-bad',
      hint: 'Mindkét hiba magas marad → összetettebb modell vagy több jellemző kell.'
    },
    variance: {
      name: 'Túlillesztés (High Variance)',
      train: (m) => 0.02 + 0.08 * (1 - Math.exp(-m / 35)),
      val: (m) => 0.38 + 0.54 * Math.exp(-m / 30),
      badge: 'tel-warn',
      hint: 'Nagy rés a görbék között → több adat vagy regularizáció segít.'
    }
  };

  let mode = 'good';
  let mCur = 100;
  let playing = true;

  modeBtns.forEach((b) => {
    b.addEventListener('click', () => {
      modeBtns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      mode = b.dataset.t4S2Mode;
      mCur = 5;
      playing = true;
      playBtn.textContent = 'Szünet';
    });
  });

  playBtn.addEventListener('click', () => {
    playing = !playing;
    if (playing && mCur >= 100) mCur = 5;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  function drawCurve(fn, maxM, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let m = 4; m <= maxM; m += 2) {
      const [px, py] = vp.toPx(m, fn(m));
      if (m === 4) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  function draw(dt) {
    if (playing) {
      mCur += dt * 36;
      if (mCur >= 100) {
        mCur = 100;
        playing = false;
        playBtn.textContent = 'Újrajátszás';
      }
    }

    const sc = scenarios[mode];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle integer grid
    ctx.save();
    ctx.strokeStyle = 'rgba(15,23,42,0.07)';
    for (let x = 20; x <= 100; x += 20) {
      const [px] = vp.toPx(x, 0);
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, canvas.height); ctx.stroke();
    }
    for (let y = 0.2; y <= 0.85; y += 0.2) {
      const [, py] = vp.toPx(0, y);
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(canvas.width, py); ctx.stroke();
    }
    ctx.restore();

    drawCurve(sc.train, mCur, '#1d4ed8');
    drawCurve(sc.val, mCur, '#dc2626');

    // Gap highlight at mCur
    const trY = sc.train(mCur);
    const vaY = sc.val(mCur);
    const [px, pyTr] = vp.toPx(mCur, trY);
    const [, pyVa] = vp.toPx(mCur, vaY);
    ctx.save();
    ctx.strokeStyle = '#b45309';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(px, pyTr);
    ctx.lineTo(px, pyVa);
    ctx.stroke();
    ctx.restore();

    // Axis labels
    ctx.fillStyle = '#475569';
    ctx.font = '600 11px -apple-system, sans-serif';
    ctx.fillText('Tanító halmaz mérete (m) →', canvas.width - 155, canvas.height - 10);
    ctx.fillText('Hiba (Loss) ↑', 12, canvas.height - 10);

    drawLegendBox(ctx, [
      { color: '#1d4ed8', text: '— Tanítási hiba (Train Curve)' },
      { color: '#dc2626', text: '— Validációs hiba (Validation Curve)' }
    ], 246);

    tel.innerHTML = `
      <span class="tel-badge"><strong>${sc.name}</strong></span>
      <span class="tel-badge">Train=${trY.toFixed(2)}, Val=${vaY.toFixed(2)}</span>
      <span class="tel-badge ${sc.badge}">${sc.hint}</span>
    `;
  }

  return { draw };
}
