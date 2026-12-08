import { createViewport, drawAxesAndGrid, drawPoint, drawLegendBox, getCanvasPointerPos } from '../math-helpers.js';

export function initT3Section7() {
  const canvas = document.getElementById('canvas-t3-s7');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t3-s7-telemetry');
  const actBtns = document.querySelectorAll('[data-t3-s7-act]');

  const vp = createViewport(canvas.width, canvas.height, -4.0, 4.0, -1.4, 3.2);

  const erf = (x) => {
    const sign = x >= 0 ? 1 : -1;
    const ax = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * ax);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-ax * ax);
    return sign * y;
  };
  const sig = (x) => 1 / (1 + Math.exp(-x));

  const acts = {
    relu: { name: 'ReLU', fn: (x) => Math.max(0, x), desc: 'x < 0 esetén 0 (gradiens = 0)' },
    leaky: { name: 'Leaky ReLU', fn: (x) => (x >= 0 ? x : 0.08 * x), desc: 'Negatív ágon kis meredekség (pl. 0.01)' },
    prelu: { name: 'PReLU (a=0.25)', fn: (x) => (x >= 0 ? x : 0.25 * x), desc: 'Negatív ág meredeksége (a) tanulható' },
    elu: { name: 'ELU', fn: (x) => (x >= 0 ? x : Math.exp(x) - 1), desc: 'Sima exponenciális negatív ág' },
    sigmoid: { name: 'Sigmoid', fn: (x) => sig(x), desc: '[0, 1] tartományba szűkít' },
    tanh: { name: 'Tanh', fn: (x) => Math.tanh(x), desc: '[−1, 1] tartományba szűkít' },
    swish: { name: 'Swish', fn: (x) => x * sig(x), desc: 'x · σ(x) (önkapuzott, sima)' },
    gelu: { name: 'GELU', fn: (x) => 0.5 * x * (1 + erf(x / Math.SQRT2)), desc: 'Modern Transformer aktiváció (BERT, GPT)' }
  };

  let cur = 'relu';
  let xProbe = 1.2;

  actBtns.forEach((b) => {
    b.addEventListener('click', () => {
      actBtns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.t3S7Act;
    });
  });

  canvas.addEventListener('pointerdown', (e) => {
    const [px] = getCanvasPointerPos(canvas, e);
    const [wx] = vp.toWorld(px, 0);
    xProbe = Math.max(-3.8, Math.min(3.8, wx));
  });

  function draw() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawAxesAndGrid(ctx, vp);

    const a = acts[cur];

    // Draw ReLU reference lightly when comparing others
    if (cur !== 'relu') {
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let px = 0; px <= canvas.width; px += 4) {
        const [wx] = vp.toWorld(px, 0);
        const [, py] = vp.toPx(wx, Math.max(0, wx));
        if (px === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Active function curve
    ctx.save();
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    for (let px = 0; px <= canvas.width; px += 3) {
      const [wx] = vp.toWorld(px, 0);
      const [, py] = vp.toPx(wx, a.fn(wx));
      if (px === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    const yVal = a.fn(xProbe);
    const eps = 1e-4;
    const deriv = (a.fn(xProbe + eps) - a.fn(xProbe - eps)) / (2 * eps);
    const [px, py] = vp.toPx(xProbe, yVal);
    drawPoint(ctx, px, py, '#dc2626', 6, `f(${xProbe.toFixed(1)})=${yVal.toFixed(2)}`);

    drawLegendBox(ctx, [
      { color: '#1d4ed8', text: `— ${a.name}: ${a.desc}` },
      ...(cur !== 'relu' ? [{ color: '#64748b', text: '--- ReLU referencia' }] : [])
    ], 290);

    tel.innerHTML = `
      <span class="tel-badge"><strong>${a.name}</strong></span>
      <span class="tel-badge">x = ${xProbe.toFixed(2)}</span>
      <span class="tel-badge">f(x) = ${yVal.toFixed(3)}</span>
      <span class="tel-badge ${Math.abs(deriv) < 1e-3 ? 'tel-bad' : 'tel-good'}">Gradiens f′(x) = ${deriv.toFixed(3)}</span>
    `;
  }

  return { draw };
}
