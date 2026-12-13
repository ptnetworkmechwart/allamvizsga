import { drawArrow, drawPoint } from '../math-helpers.js';

export function initT2Section2() {
  const canvas = document.getElementById('canvas-t2-s2');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t2-s2-telemetry');
  const btns = document.querySelectorAll('[data-t2-s2-arch]');
  const failBtn = document.getElementById('t2-s2-fail');

  let arch = 'central';
  let serverDown = false;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      arch = b.dataset.t2S2Arch;
    });
  });

  failBtn.addEventListener('click', () => {
    serverDown = !serverDown;
    failBtn.classList.toggle('active', serverDown);
    failBtn.textContent = serverDown ? 'Szerver hiba: Aktív' : '1 szerver leállítása';
  });

  function draw(dt) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const clients = [[85, 70], [85, 165], [85, 260]];
    clients.forEach(([cx, cy], idx) => {
      drawPoint(ctx, cx, cy, '#1d4ed8', 13, '');
      ctx.fillStyle = '#0f172a';
      ctx.font = '600 11px sans-serif';
      ctx.fillText(`Kliens ${idx + 1}`, cx - 22, cy + 28);
    });

    if (arch === 'central') {
      const sCol = serverDown ? '#dc2626' : '#15803d';
      clients.forEach(([cx, cy]) => drawArrow(ctx, cx + 16, cy, 340, 165, serverDown ? '#dc2626' : '#64748b', 2, 7));
      drawPoint(ctx, 365, 165, sCol, 28);
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 12px sans-serif';
      ctx.fillText(serverDown ? 'Központi Szerver LEÁLLT (SPOF!)' : 'Központi Hitelesítő Szerver', 280, 212);
      ctx.fillStyle = '#475569';
      ctx.font = '500 11.5px sans-serif';
      ctx.fillText('Pl. LDAP / Kerberos (Active Directory)', 270, 232);

      tel.innerHTML = serverDown
        ? `<span class="tel-badge tel-bad">Single Point of Failure: az egész hitelesítés leállt!</span>`
        : `<span class="tel-badge tel-good">Központi hitelesítés: egyszerű adminisztráció, központi naplózás</span>`;
    } else if (arch === 'distributed') {
      const servers = [
        { x: 360, y: 88, down: serverDown, lbl: 'Szerver A' },
        { x: 360, y: 235, down: false, lbl: 'Szerver B (aktív)' }
      ];
      clients.forEach(([cx, cy], i) => {
        const target = (i === 0 && !serverDown) ? servers[0] : servers[1];
        drawArrow(ctx, cx + 16, cy, target.x - 24, target.y, '#15803d', 2, 7);
      });
      // Sync link
      ctx.save();
      ctx.strokeStyle = '#b45309';
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(360, 112); ctx.lineTo(360, 210); ctx.stroke();
      ctx.restore();

      servers.forEach((s) => {
        drawPoint(ctx, s.x, s.y, s.down ? '#dc2626' : '#15803d', 22);
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 11.5px sans-serif';
        ctx.fillText(s.down ? `${s.lbl} (LEÁLLT)` : s.lbl, s.x + 28, s.y + 4);
      });

      tel.innerHTML = serverDown
        ? `<span class="tel-badge tel-good">Hibatűrő: Szerver B átvette a terhelést (magas rendelkezésre állás)!</span>`
        : `<span class="tel-badge tel-good">Elosztott hitelesítés: terheléselosztás + szinkronizáció</span>`;
    } else {
      // Federated SSO
      drawPoint(ctx, 275, 165, '#7c3aed', 24);
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 11.5px sans-serif';
      ctx.fillText('IdP (OAuth / OIDC)', 225, 206);

      clients.forEach(([cx, cy]) => drawArrow(ctx, cx + 16, cy, 248, 165, '#7c3aed', 1.8, 7));

      const apps = [[495, 70, 'Szervezet 1 (App A)'], [495, 165, 'Szervezet 2 (App B)'], [495, 260, 'Szervezet 3 (App C)']];
      apps.forEach(([ax, ay, lbl]) => {
        drawArrow(ctx, 302, 165, ax - 20, ay, '#15803d', 2, 7);
        drawPoint(ctx, ax, ay, '#15803d', 15);
        ctx.fillStyle = '#0f172a';
        ctx.font = '600 11px sans-serif';
        ctx.fillText(lbl, ax - 42, ay + 28);
      });

      tel.innerHTML = `<span class="tel-badge tel-good">Federált (SSO): 1 belépéssel több független szervezet rendszere elérhető</span>`;
    }
  }

  return { draw };
}
