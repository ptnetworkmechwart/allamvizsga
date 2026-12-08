import {
  createViewport,
  renderContourBackground,
  drawPoint,
  drawTrail,
  getCanvasPointerPos
} from '../math-helpers.js';

export function initSection3() {
  const canvas = document.getElementById('canvas-s3');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('s3-telemetry');
  const playBtn = document.getElementById('s3-play');
  const resetBtn = document.getElementById('s3-reset');
  const lrSlider = document.getElementById('s3-lr');
  const lrVal = document.getElementById('s3-lr-val');
  const toggleBoxes = document.querySelectorAll('#s3-toggles input[data-alg]');

  const vp = createViewport(canvas.width, canvas.height, -3.2, 2.2, -1.7, 1.7);

  const fn = (x, y) => 0.35 * x * x + 4.2 * y * y;
  const grad = (x, y) => [0.7 * x, 8.4 * y];
  const bg = renderContourBackground(vp, fn, { levels: 18, logScale: true });

  const colors = {
    batch: '#1d4ed8',
    sgd: '#dc2626',
    adagrad: '#b45309',
    rmsprop: '#7c3aed',
    adam: '#15803d'
  };

  let startPt = [-2.6, 1.15];
  let lr = parseFloat(lrSlider.value);
  let playing = true;
  let stepCount = 0;
  let accumTime = 0;
  let state = {};

  function reset() {
    stepCount = 0;
    accumTime = 0;
    state = {
      batch: { x: startPt[0], y: startPt[1], trail: [[...startPt]] },
      sgd: { x: startPt[0], y: startPt[1], trail: [[...startPt]] },
      adagrad: { x: startPt[0], y: startPt[1], sx: 0, sy: 0, trail: [[...startPt]] },
      rmsprop: { x: startPt[0], y: startPt[1], sx: 0, sy: 0, trail: [[...startPt]] },
      adam: { x: startPt[0], y: startPt[1], vx: 0, vy: 0, sx: 0, sy: 0, t: 0, trail: [[...startPt]] }
    };
  }

  reset();

  lrSlider.addEventListener('input', () => {
    lr = parseFloat(lrSlider.value);
    lrVal.textContent = lr.toFixed(2);
  });

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  resetBtn.addEventListener('click', () => {
    reset();
    playing = true;
    playBtn.textContent = 'Szünet';
  });

  canvas.addEventListener('pointerdown', (e) => {
    const [px, py] = getCanvasPointerPos(canvas, e);
    startPt = vp.toWorld(px, py);
    reset();
    playing = true;
    playBtn.textContent = 'Szünet';
  });

  function stepOptimizers() {
    if (stepCount >= 180) return;
    stepCount++;
    const eps = 1e-8;
    const clamp = (v, lim = 4) => Math.max(-lim, Math.min(lim, v));

    {
      const s = state.batch;
      const [gx, gy] = grad(s.x, s.y);
      s.x = clamp(s.x - lr * gx);
      s.y = clamp(s.y - lr * gy);
      s.trail.push([s.x, s.y]);
    }

    {
      const s = state.sgd;
      const [gx, gy] = grad(s.x, s.y);
      const nx = gx + (Math.random() - 0.5) * 2.4;
      const ny = gy + (Math.random() - 0.5) * 3.8;
      s.x = clamp(s.x - lr * 0.75 * nx);
      s.y = clamp(s.y - lr * 0.75 * ny);
      s.trail.push([s.x, s.y]);
    }

    {
      const s = state.adagrad;
      const [gx, gy] = grad(s.x, s.y);
      s.sx += gx * gx;
      s.sy += gy * gy;
      const eta = lr * 2.4;
      s.x = clamp(s.x - (eta / (Math.sqrt(s.sx) + eps)) * gx);
      s.y = clamp(s.y - (eta / (Math.sqrt(s.sy) + eps)) * gy);
      s.trail.push([s.x, s.y]);
    }

    {
      const s = state.rmsprop;
      const [gx, gy] = grad(s.x, s.y);
      const alpha = 0.9;
      s.sx = alpha * s.sx + (1 - alpha) * gx * gx;
      s.sy = alpha * s.sy + (1 - alpha) * gy * gy;
      const eta = lr * 0.85;
      s.x = clamp(s.x - (eta / (Math.sqrt(s.sx) + eps)) * gx);
      s.y = clamp(s.y - (eta / (Math.sqrt(s.sy) + eps)) * gy);
      s.trail.push([s.x, s.y]);
    }

    {
      const s = state.adam;
      const [gx, gy] = grad(s.x, s.y);
      s.t += 1;
      const b1 = 0.85;
      const b2 = 0.96;
      s.vx = b1 * s.vx + (1 - b1) * gx;
      s.vy = b1 * s.vy + (1 - b1) * gy;
      s.sx = b2 * s.sx + (1 - b2) * gx * gx;
      s.sy = b2 * s.sy + (1 - b2) * gy * gy;
      const vhx = s.vx / (1 - Math.pow(b1, s.t));
      const vhy = s.vy / (1 - Math.pow(b1, s.t));
      const shx = s.sx / (1 - Math.pow(b2, s.t));
      const shy = s.sy / (1 - Math.pow(b2, s.t));
      const eta = lr * 1.1;
      s.x = clamp(s.x - eta * (vhx / (Math.sqrt(shx) + eps)));
      s.y = clamp(s.y - eta * (vhy / (Math.sqrt(shy) + eps)));
      s.trail.push([s.x, s.y]);
    }
  }

  function getEnabled() {
    const enabled = {};
    toggleBoxes.forEach((cb) => {
      enabled[cb.dataset.alg] = cb.checked;
    });
    return enabled;
  }

  function draw(dt) {
    if (playing) {
      accumTime += dt;
      while (accumTime >= 0.055) {
        accumTime -= 0.055;
        stepOptimizers();
      }
    }

    ctx.drawImage(bg, 0, 0);

    const [mx, my] = vp.toPx(0, 0);
    drawPoint(ctx, mx, my, '#0f172a', 5.5, 'Optimum (0,0)');

    const enabled = getEnabled();
    const order = ['batch', 'sgd', 'adagrad', 'rmsprop', 'adam'];
    const labels = {
      batch: 'Batch',
      sgd: 'SGD',
      adagrad: 'AdaGrad',
      rmsprop: 'RMSprop',
      adam: 'Adam'
    };

    const stats = [];
    for (const key of order) {
      if (!enabled[key]) continue;
      const s = state[key];
      drawTrail(ctx, vp, s.trail, colors[key], 2.2, key === 'batch');
      const [px, py] = vp.toPx(s.x, s.y);
      drawPoint(ctx, px, py, colors[key], 5);
      const loss = fn(s.x, s.y);
      stats.push(`<span class="tel-badge" style="color:${colors[key]}">${labels[key]}: f=${loss.toFixed(3)}</span>`);
    }

    tel.innerHTML = `<span class="tel-badge"><strong>Iteráció k=${stepCount}</strong></span>` + stats.join('');
  }

  return { draw };
}
