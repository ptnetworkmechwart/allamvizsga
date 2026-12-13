import { drawArrow, drawPoint } from '../math-helpers.js';

export function initT2Section1() {
  const canvas = document.getElementById('canvas-t2-s1');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t2-s1-telemetry');
  const modeBtns = document.querySelectorAll('[data-t2-s1-mode]');
  const attackBtn = document.getElementById('t2-s1-atk');

  let mode = 'mfa';
  let stolenPass = false;

  modeBtns.forEach((b) => {
    b.addEventListener('click', () => {
      modeBtns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      mode = b.dataset.t2S1Mode;
    });
  });

  attackBtn.addEventListener('click', () => {
    stolenPass = !stolenPass;
    attackBtn.classList.toggle('active', stolenPass);
    attackBtn.textContent = stolenPass ? 'Szimuláció: Lopott jelszó!' : 'Szimuláció: Normál belépés';
  });

  function drawCard(x, y, w, h, title, sub, status, col) {
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 12px sans-serif';
    ctx.fillText(title, x + 10, y + 22);
    ctx.fillStyle = '#475569';
    ctx.font = '500 11px sans-serif';
    ctx.fillText(sub, x + 10, y + 40);
    ctx.fillStyle = col;
    ctx.font = '700 11px ui-monospace, monospace';
    ctx.fillText(status, x + 10, y + 60);
  }

  function draw() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top row: IAA flow
    ctx.fillStyle = '#1e40af';
    ctx.font = '700 12.5px sans-serif';
    ctx.fillText('IAA folyamat: Azonosítás → Hitelesítés → Engedélyezés', 24, 28);

    const breach = stolenPass && mode === 'sfa';
    const blocked = stolenPass && mode === 'mfa';

    drawCard(24, 46, 165, 74, '1. Identification', 'Ki vagy? (email / ID)', stolenPass ? 'Támadó megadta' : 'Felhasználó megadta', '#1d4ed8');
    drawArrow(ctx, 189, 83, 218, 83, '#64748b', 2, 7);

    drawCard(
      218, 46, 165, 74,
      '2. Authentication',
      mode === 'sfa' ? 'SFA: Csak jelszó' : 'MFA: Jelszó + Telefon',
      blocked ? '2. faktor ELUTASÍTVA!' : 'Faktor(ok) elfogadva',
      blocked ? '#15803d' : breach ? '#dc2626' : '#15803d'
    );
    drawArrow(ctx, 383, 83, 412, 83, '#64748b', 2, 7);

    drawCard(
      412, 46, 165, 74,
      '3. Authorization',
      'Mit érhetsz el?',
      blocked ? 'HOZZÁFÉRÉS TILTAVA' : breach ? 'TÁMADÓ BEJUTOTT!' : 'Jogosultság megadva',
      blocked ? '#15803d' : breach ? '#dc2626' : '#15803d'
    );

    // 3 Factor types below
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 12px sans-serif';
    ctx.fillText('A 3 hitelesítési tényező:', 24, 162);

    drawCard(24, 178, 172, 72, '1. Valamit tud', 'Jelszó / PIN (Know)', stolenPass ? 'Ellopva!' : 'Rendben', stolenPass ? '#dc2626' : '#15803d');
    drawCard(214, 178, 172, 72, '2. Rendelkezik vele', 'Telefon / Token (Have)', mode === 'mfa' ? (stolenPass ? 'Nincs a támadónál!' : 'Jóváhagyva') : 'Nincs használva', mode === 'mfa' ? '#15803d' : '#94a3b8');
    drawCard(404, 178, 172, 72, '3. Valami, ami Ön', 'Ujjlenyomat / FaceID', 'Biometrikus tényező', '#475569');

    if (breach) {
      tel.innerHTML = `<span class="tel-badge tel-bad">SFA sérülékeny: a lopott jelszóval bejutott a támadó!</span>`;
    } else if (blocked) {
      tel.innerHTML = `<span class="tel-badge tel-good">MFA megvédett: a jelszó nem volt elég a telefon/token nélkül!</span>`;
    } else {
      tel.innerHTML = `<span class="tel-badge tel-good">Sikeres IAA hitelesítés (${mode.toUpperCase()} módban)</span>`;
    }
  }

  return { draw };
}
