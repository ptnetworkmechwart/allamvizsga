export function initT4Section9() {
  const canvas = document.getElementById('canvas-t4-s9');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t4-s9-telemetry');
  const playBtn = document.getElementById('t4-s9-play');
  const stepBtn = document.getElementById('t4-s9-step');
  const resetBtn = document.getElementById('t4-s9-reset');

  // Stages: 0=Input, 1=Map, 2=Shuffle&Sort, 3=Reduce
  let stage = 0;
  let playing = true;
  let timer = 0;

  const lines = [
    'alma körte alma',
    'körte szilva alma'
  ];

  const stages = [
    { name: '0. Bemeneti adatok (2 darabolt sor)', desc: 'A szövegfájl sorait elosztjuk párhuzamos gépekre.' },
    { name: '1. Map lépés: (kulcs, 1) párok', desc: 'Minden szóból (szó, 1) pár készül párhuzamosan.' },
    { name: '2. Shuffle & Sort: kulcs szerinti csoportosítás', desc: 'Az azonos kulcsú párok egy csomópontra kerülnek.' },
    { name: '3. Reduce lépés: összegzés', desc: 'A hasonló kulcsok értékei összeadódnak → végeredmény.' }
  ];

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Szünet' : 'Indítás';
  });

  stepBtn.addEventListener('click', () => {
    playing = false;
    playBtn.textContent = 'Indítás';
    stage = (stage + 1) % 4;
  });

  resetBtn.addEventListener('click', () => {
    stage = 0;
    timer = 0;
    playing = true;
    playBtn.textContent = 'Szünet';
  });

  function drawBox(x, y, w, h, title, items, active, accent) {
    ctx.save();
    ctx.fillStyle = active ? '#ffffff' : '#f8fafc';
    ctx.strokeStyle = active ? accent : '#cbd5e1';
    ctx.lineWidth = active ? 2.2 : 1;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = active ? accent : '#475569';
    ctx.font = '700 11.5px -apple-system, sans-serif';
    ctx.fillText(title, x + 8, y + 18);

    ctx.fillStyle = active ? '#0f172a' : '#64748b';
    ctx.font = '600 11px ui-monospace, monospace';
    items.forEach((txt, idx) => {
      ctx.fillText(txt, x + 8, y + 38 + idx * 17);
    });
    ctx.restore();
  }

  function drawArrowFlow(x1, y1, x2, y2, active) {
    ctx.save();
    ctx.strokeStyle = active ? '#1d4ed8' : '#cbd5e1';
    ctx.lineWidth = active ? 2.2 : 1.2;
    ctx.beginPath();
    ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function draw(dt) {
    if (playing) {
      timer += dt;
      if (timer >= 1.5) {
        timer = 0;
        stage = (stage + 1) % 4;
      }
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Column 1: Input
    drawBox(14, 50, 125, 110, '1. Input Split 1', [`"${lines[0]}"`], stage >= 0, '#475569');
    drawBox(14, 185, 125, 110, '1. Input Split 2', [`"${lines[1]}"`], stage >= 0, '#475569');

    // Arrows 1 -> 2
    drawArrowFlow(139, 105, 162, 105, stage >= 1);
    drawArrowFlow(139, 240, 162, 240, stage >= 1);

    // Column 2: Map
    drawBox(162, 50, 128, 110, '2. Map (Node 1)', ['(alma, 1)', '(körte, 1)', '(alma, 1)'], stage >= 1, '#1d4ed8');
    drawBox(162, 185, 128, 110, '2. Map (Node 2)', ['(körte, 1)', '(szilva, 1)', '(alma, 1)'], stage >= 1, '#1d4ed8');

    // Arrows 2 -> 3
    drawArrowFlow(290, 105, 314, 85, stage >= 2);
    drawArrowFlow(290, 105, 314, 175, stage >= 2);
    drawArrowFlow(290, 240, 314, 85, stage >= 2);
    drawArrowFlow(290, 240, 314, 175, stage >= 2);
    drawArrowFlow(290, 240, 314, 265, stage >= 2);

    // Column 3: Shuffle & Sort
    drawBox(314, 42, 134, 78, '3. Shuffle: alma', ['(alma, [1, 1, 1])'], stage >= 2, '#b45309');
    drawBox(314, 136, 134, 78, '3. Shuffle: körte', ['(körte, [1, 1])'], stage >= 2, '#b45309');
    drawBox(314, 230, 134, 78, '3. Shuffle: szilva', ['(szilva, [1])'], stage >= 2, '#b45309');

    // Arrows 3 -> 4
    drawArrowFlow(448, 81, 472, 81, stage >= 3);
    drawArrowFlow(448, 175, 472, 175, stage >= 3);
    drawArrowFlow(448, 269, 472, 269, stage >= 3);

    // Column 4: Reduce
    drawBox(472, 42, 114, 78, '4. Reduce', ['(alma, 3)'], stage >= 3, '#15803d');
    drawBox(472, 136, 114, 78, '4. Reduce', ['(körte, 2)'], stage >= 3, '#15803d');
    drawBox(472, 230, 114, 78, '4. Reduce', ['(szilva, 1)'], stage >= 3, '#15803d');

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 12px -apple-system, sans-serif';
    ctx.fillText(stages[stage].name, 14, 24);

    tel.innerHTML = `
      <span class="tel-badge tel-good">${stages[stage].name}</span>
      <span class="tel-badge">${stages[stage].desc}</span>
    `;
  }

  return { draw };
}
