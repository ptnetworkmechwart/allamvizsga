import { drawPoint } from '../math-helpers.js';

export function initP7Section2() {
  const canvas = document.getElementById('canvas-p7-s2');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p7-s2-telemetry');
  const btns = document.querySelectorAll('[data-p7-s2-mode]');

  const modes = {
    train: {
      name: 'Tanítási lánc (Jupyter Kernel → TensorFlow/XLA → cuDNN → CUDA → GPU)',
      steps: [
        ['1. Jupyter Kernel (ipykernel)', 'Cellánként futtatja a Python / R / Julia kódot', '#1e40af'],
        ['2. XLA (Google JIT fordító)', 'Fuzionálja a számítási gráf műveleteit (kevesebb memória)', '#7c3aed'],
        ['3. cuDNN & CUDA (NVIDIA)', 'Konvolúció, pooling és párhuzamos GPU mátrixszorzás', '#15803d'],
        ['4. GPU / TPU Hardver', 'Több ezer magon futó gyorsított számítás', '#dc2626']
      ],
      note: 'A magas szintű Python kód XLA + cuDNN + CUDA rétegeken át éri el a GPU-t!'
    },
    infer: {
      name: 'Éles futtatás (Inferencia): Betanított modell → TensorRT → Ultragyors GPU',
      steps: [
        ['1. Betanított modell (TF / PyTorch)', 'Már megtanult súlyok és neurális háló architektúra', '#1e40af'],
        ['2. NVIDIA TensorRT', '„Lefagyasztja” és célhardverre fordítja a hálót (éles üzem)', '#dc2626'],
        ['3. cuDNN & CUDA Kernel', 'Alacsony szintű illesztőprogram-szintű gyorsítás', '#0f766e'],
        ['4. Production Inferencia', 'Minimális késleltetés, maximális áteresztőképesség!', '#15803d']
      ],
      note: 'A TensorRT az éles (production) inferenciát optimalizálja extrém sebességre!'
    }
  };

  let cur = 'train';
  let t = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p7S2Mode;
      t = 0;
    });
  });

  function draw(dt) {
    t = (t + dt * 0.45) % 1;
    const m = modes[cur];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 12px sans-serif';
    ctx.fillText(m.name, 24, 26);

    m.steps.forEach(([title, sub, col], i) => {
      const y = 42 + i * 56;
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.fillRect(46, y, 520, 42);
      ctx.strokeRect(46, y, 520, 42);

      ctx.fillStyle = col;
      ctx.font = '700 12px sans-serif';
      ctx.fillText(title, 58, y + 18);
      ctx.fillStyle = '#334155';
      ctx.font = '500 10.8px sans-serif';
      ctx.fillText(sub, 58, y + 35);
    });

    // Vertical animated pulse down the pipeline
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(28, 60);
    ctx.lineTo(28, 232);
    ctx.stroke();
    drawPoint(ctx, 28, 60 + t * 172, '#dc2626', 6.5);

    ctx.fillStyle = '#475569';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(m.note, 24, 286);

    tel.innerHTML = `<span class="tel-badge"><strong>${cur === 'train' ? 'Tanítás (XLA + CUDA)' : 'Inferencia (TensorRT)'}</strong></span><span class="tel-badge tel-good">${m.note}</span>`;
  }

  return { draw };
}
