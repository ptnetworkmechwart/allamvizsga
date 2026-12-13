import { drawArrow } from '../math-helpers.js';

export function initT2Section3() {
  const canvas = document.getElementById('canvas-t2-s3');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t2-s3-telemetry');
  const tamperBtn = document.getElementById('t2-s3-tamper');

  const events = [
    { step: '1. Létrehozás', who: 'Gyártó / Git commit', time: '08:12', hash: 'a9f3', prev: '0000' },
    { step: '2. Szállítás', who: 'RFID / Logisztika', time: '11:45', hash: '7c21', prev: 'a9f3' },
    { step: '3. Módosítás', who: 'ERP / Adminisztrátor', time: '14:20', hash: 'e40b', prev: '7c21' },
    { step: '4. Audit', who: 'Ellenőrzés / SIEM', time: '16:05', hash: '91d8', prev: 'e40b' }
  ];

  let tampered = false;
  tamperBtn.addEventListener('click', () => {
    tampered = !tampered;
    tamperBtn.classList.toggle('active', tampered);
    tamperBtn.textContent = tampered ? 'Hamisítás visszavonása' : '2. blokk módosítása (teszt)';
  });

  function draw() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 12.5px sans-serif';
    ctx.fillText('Nyomonkövethetőségi lánc (Ki • Mikor • Hol • Hash láncolás)', 18, 28);

    events.forEach((ev, idx) => {
      const x = 18 + idx * 145;
      const y = 62;
      const w = 132;
      const h = 156;
      const broken = tampered && idx >= 1;
      const isTamperedNode = tampered && idx === 1;

      if (idx < 3) {
        drawArrow(ctx, x + w, y + h / 2, x + 145, y + h / 2, tampered && idx >= 1 ? '#dc2626' : '#15803d', 2, 7);
      }

      ctx.fillStyle = isTamperedNode ? 'rgba(220,38,38,0.1)' : broken ? 'rgba(180,83,9,0.08)' : '#f8fafc';
      ctx.strokeStyle = isTamperedNode ? '#dc2626' : broken ? '#b45309' : '#1e40af';
      ctx.lineWidth = broken ? 2.2 : 1.5;
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);

      ctx.fillStyle = isTamperedNode ? '#dc2626' : '#1e40af';
      ctx.font = '700 11.5px sans-serif';
      ctx.fillText(ev.step, x + 8, y + 22);

      ctx.fillStyle = '#334155';
      ctx.font = '500 10.5px sans-serif';
      ctx.fillText(`Ki: ${ev.who}`, x + 8, y + 46);
      ctx.fillText(`Mikor: ${ev.time}`, x + 8, y + 66);

      ctx.font = '600 10.5px ui-monospace, monospace';
      ctx.fillStyle = '#64748b';
      ctx.fillText(`Előző: #${ev.prev}`, x + 8, y + 98);
      ctx.fillStyle = isTamperedNode ? '#dc2626' : '#15803d';
      ctx.fillText(`Hash:  #${isTamperedNode ? 'XXXX' : ev.hash}`, x + 8, y + 118);
      if (broken) {
        ctx.fillStyle = '#dc2626';
        ctx.fillText(isTamperedNode ? 'MÓDOSÍTVA!' : 'LÁNC TÖRÖTT!', x + 8, y + 142);
      }
    });

    ctx.fillStyle = '#475569';
    ctx.font = '500 11.5px sans-serif';
    ctx.fillText('Megvalósítás: Log fájlok, Git (VCS), RFID/vonalkód, IoT szenzorok, ERP és Blockchain.', 18, 256);

    tel.innerHTML = tampered
      ? `<span class="tel-badge tel-bad">Hash lánc megszakadt a 2. elemnél → utólagos hamisítás azonnal lebukik!</span>`
      : `<span class="tel-badge tel-good">Ép nyomkövetési lánc: minden változás és szereplő visszakereshető</span>`;
  }

  return { draw };
}
