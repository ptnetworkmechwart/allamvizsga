import { drawPoint } from '../math-helpers.js';

export function initP1Section4() {
  const canvas = document.getElementById('canvas-p1-s4');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p1-s4-telemetry');
  const btns = document.querySelectorAll('[data-p1-s4-mode]');

  let mode = 'horizontal';
  let t = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      mode = b.dataset.p1S4Mode;
      t = 0;
    });
  });

  function draw(dt) {
    t = (t + dt * 0.7) % 3;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (mode === 'vertical') {
      const grow = Math.min(1, t / 1.5);
      const w = 130 + grow * 140;
      const h = 95 + grow * 75;
      ctx.fillStyle = 'rgba(30, 64, 175, 0.12)';
      ctx.strokeStyle = '#1e40af';
      ctx.lineWidth = 2.2;
      ctx.fillRect(300 - w / 2, 150 - h / 2, w, h);
      ctx.strokeRect(300 - w / 2, 150 - h / 2, w, h);
      ctx.fillStyle = '#1e40af';
      ctx.font = '700 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Vertikális skálázás (Scale Up)', 300, 144);
      ctx.fillStyle = '#334155';
      ctx.font = '600 11.5px sans-serif';
      ctx.fillText(`${Math.round(4 + grow * 28)} vCPU  •  ${Math.round(16 + grow * 112)} GB RAM`, 300, 166);
      ctx.textAlign = 'left';
      tel.innerHTML = `<span class="tel-badge"><strong>Vertikális (Up/Down)</strong></span><span class="tel-badge tel-good">Ugyanabba a szerverbe több CPU + RAM.</span>`;
    } else if (mode === 'horizontal') {
      const count = Math.min(5, 1 + Math.floor(t * 2));
      for (let i = 0; i < count; i++) {
        const x = 36 + i * 108;
        ctx.fillStyle = 'rgba(15, 118, 110, 0.12)';
        ctx.strokeStyle = '#0f766e';
        ctx.lineWidth = 2;
        ctx.fillRect(x, 108, 92, 92);
        ctx.strokeRect(x, 108, 92, 92);
        ctx.fillStyle = '#0f766e';
        ctx.font = '700 12px sans-serif';
        ctx.fillText(`VM #${i + 1}`, x + 22, 148);
        ctx.fillStyle = '#334155';
        ctx.font = '500 10.5px sans-serif';
        ctx.fillText('Aktív', x + 28, 170);
      }
      ctx.fillStyle = '#0f766e';
      ctx.font = '700 13px sans-serif';
      ctx.fillText(`Horizontális skálázás (Scale Out): ${count} db VM példány`, 36, 72);
      tel.innerHTML = `<span class="tel-badge"><strong>Horizontális (Out/In)</strong></span><span class="tel-badge tel-good">Automatikus új VM-ek indítása növekvő terhelésnél.</span>`;
    } else {
      // Self-healing / Failover
      const failed = t > 0.8 && t < 2.0;
      const healed = t >= 2.0;
      [0, 1, 2].forEach((i) => {
        const x = 60 + i * 180;
        const isDown = i === 1 && failed;
        ctx.fillStyle = isDown ? 'rgba(220, 38, 38, 0.14)' : 'rgba(21, 128, 61, 0.10)';
        ctx.strokeStyle = isDown ? '#dc2626' : '#15803d';
        ctx.lineWidth = 2;
        ctx.fillRect(x, 110, 120, 96);
        ctx.strokeRect(x, 110, 120, 96);
        ctx.fillStyle = isDown ? '#dc2626' : '#15803d';
        ctx.font = '700 12px sans-serif';
        ctx.fillText(isDown ? 'VM #2 HIBA!' : (i === 1 && healed ? 'VM #2 ÚJRAÉPÜLT' : `VM #${i + 1} OK`), x + 12, 154);
        drawPoint(ctx, x + 102, 126, isDown ? '#dc2626' : '#15803d', 5);
      });
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 13px sans-serif';
      ctx.fillText(
        failed ? 'Hibatűrés aktív: forgalom átterelve VM #1 és #3-ra, öngyógyítás indul...' : (healed ? 'Self-Healing kész: új egészséges példány pótolta a hibásat!' : 'Redundáns klaszter: minden csomópont egészséges.'),
        36, 68
      );
      tel.innerHTML = `<span class="tel-badge"><strong>Hibatűrés &amp; Self-Healing</strong></span><span class="tel-badge ${failed ? 'tel-warn' : 'tel-good'}">Aktív öngyógyítás + redundancia leállás nélkül.</span>`;
    }
  }

  return { draw };
}
