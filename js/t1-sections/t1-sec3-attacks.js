import { drawArrow, drawPoint } from '../math-helpers.js';

export function initT1Section3() {
  const canvas = document.getElementById('canvas-t1-s3');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t1-s3-telemetry');
  const btns = document.querySelectorAll('[data-t1-s3-atk]');

  let atk = 'mitm';
  let phase = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      atk = b.dataset.t1S3Atk;
      phase = 0;
    });
  });

  function draw(dt) {
    phase = (phase + dt * 0.55) % 1;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (atk === 'mitm') {
      drawPoint(ctx, 85, 165, '#1d4ed8', 20, '');
      drawPoint(ctx, 515, 165, '#15803d', 20, '');
      drawPoint(ctx, 300, 95, '#dc2626', 20, '');

      ctx.font = '700 12px sans-serif';
      ctx.fillStyle = '#0f172a';
      ctx.fillText('Felhasználó', 52, 204);
      ctx.fillText('Szerver', 494, 204);
      ctx.fillStyle = '#dc2626';
      ctx.fillText('Támadó (MitM közbeékelődés)', 210, 62);

      drawArrow(ctx, 108, 152, 276, 102, '#dc2626', 2.2, 8);
      drawArrow(ctx, 324, 102, 492, 152, '#dc2626', 2.2, 8);

      const x = phase < 0.5 ? 108 + (276 - 108) * (phase * 2) : 324 + (492 - 324) * ((phase - 0.5) * 2);
      const y = phase < 0.5 ? 152 + (102 - 152) * (phase * 2) : 102 + (152 - 102) * ((phase - 0.5) * 2);
      drawPoint(ctx, x, y, '#b45309', 6, 'Elfogott adat');

      tel.innerHTML = `<span class="tel-badge tel-bad">Man-in-the-Middle: lehallgatás és módosítás</span><span class="tel-badge tel-good">Védelem: TLS/SSL titkosítás + PKI</span>`;
    } else if (atk === 'sqli') {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(28, 45, 544, 54);
      ctx.strokeStyle = '#dc2626';
      ctx.strokeRect(28, 45, 544, 54);
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 12px ui-monospace, monospace';
      ctx.fillText("Bejelentkezés: user = ' OR '1'='1' --", 44, 77);

      drawArrow(ctx, 300, 102, 300, 152, '#dc2626', 2.4, 8);

      ctx.fillStyle = 'rgba(220,38,38,0.08)';
      ctx.fillRect(28, 156, 544, 96);
      ctx.strokeStyle = '#dc2626';
      ctx.strokeRect(28, 156, 544, 96);
      ctx.fillStyle = '#dc2626';
      ctx.font = '700 12.5px ui-monospace, monospace';
      ctx.fillText("SELECT * FROM users WHERE name = '' OR '1'='1' --'", 44, 188);
      ctx.fillStyle = '#334155';
      ctx.font = '500 12px sans-serif';
      ctx.fillText('A feltétel MINDIG IGAZ lesz → az adatbázis minden rekordot kiad!', 44, 222);

      tel.innerHTML = `<span class="tel-badge tel-bad">SQL Injection: kártékony parancs befecskendezése</span><span class="tel-badge tel-good">Védelem: paraméterezett lekérdezések</span>`;
    } else if (atk === 'ddos') {
      drawPoint(ctx, 490, 165, '#dc2626', 26, '');
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 12px sans-serif';
      ctx.fillText('Célpont Szerver (Túlterhelve)', 402, 212);

      for (let i = 0; i < 6; i++) {
        const by = 45 + i * 48;
        drawPoint(ctx, 75, by, '#b45309', 10, `Bot ${i + 1}`);
        drawArrow(ctx, 92, by, 458, 165, 'rgba(220,38,38,0.55)', 1.5, 6);
        const px = 92 + (458 - 92) * ((phase + i * 0.16) % 1);
        const py = by + (165 - by) * ((phase + i * 0.16) % 1);
        drawPoint(ctx, px, py, '#dc2626', 4);
      }

      tel.innerHTML = `<span class="tel-badge tel-bad">DDoS (Botnet): egyidejű kérésáradat</span><span class="tel-badge tel-good">Védelem: sebességkorlát (rate limit), szűrés</span>`;
    } else {
      // Ransomware
      const states = ['Dokumentum.docx', 'Adatbazis.db', 'Fotok.zip'];
      states.forEach((name, idx) => {
        const y = 55 + idx * 78;
        const locked = phase > idx * 0.28 + 0.15;
        ctx.fillStyle = locked ? 'rgba(220,38,38,0.1)' : '#f8fafc';
        ctx.strokeStyle = locked ? '#dc2626' : '#15803d';
        ctx.fillRect(45, y, 510, 52);
        ctx.strokeRect(45, y, 510, 52);
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 13px ui-monospace, monospace';
        ctx.fillText(locked ? `${name}.LOCKED [TITKOSÍTVA]` : name, 65, y + 31);
        ctx.fillStyle = locked ? '#dc2626' : '#15803d';
        ctx.fillText(locked ? 'Váltságdíj követelés!' : 'Olvasható', 385, y + 31);
      });
      tel.innerHTML = `<span class="tel-badge tel-bad">Ransomware: fájlok titkosítása váltságdíjért</span><span class="tel-badge tel-good">Védelem: EDR + 3-2-1 offline biztonsági mentés</span>`;
    }
  }

  return { draw };
}
