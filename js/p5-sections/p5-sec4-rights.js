import { drawPoint } from '../math-helpers.js';

export function initP5Section4() {
  const canvas = document.getElementById('canvas-p5-s4');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p5-s4-telemetry');
  const btns = document.querySelectorAll('[data-p5-s4-right]');

  const rights = {
    access: {
      group: '1. Átláthatóság',
      name: 'Tájékoztatás & Hozzáférési jog',
      req: '„Milyen adataimat kezelik? Kérek másolatot!”',
      resp: 'Közérthető tájékoztatás + ingyenes másolat a kezelt adatokról.',
      rule: 'Már az adatkezelés megkezdése előtt kötelező tájékoztatni!'
    },
    erasure: {
      group: '2. Beavatkozás',
      name: 'Helyesbítés & Törlés („elfelejtés joga”)',
      req: '„Javítsák ki / töröljék az adataimat!”',
      resp: 'Törlés, ha már nincs cél, visszavonták a hozzájárulást vagy jogellenes.',
      rule: 'Alternatíva: zárolás (adatkezelés korlátozása), ha vitatják a pontosságot.'
    },
    portability: {
      group: '3. Mozgatás',
      name: 'Adathordozhatóság (JSON / CSV)',
      req: '„Adják át a profilomat a másik szolgáltatónak!”',
      resp: 'Tagolt, géppel olvasható formátumban exportálja és átadja.',
      rule: 'Feltétel: hozzájáruláson vagy szerződésen alapuló automatizált kezelés.'
    },
    object: {
      group: '3. Tiltakozás',
      name: 'Tiltakozás & Automatizált döntéshozatal',
      req: '„Ne küldjenek reklámot / ember bírálja el!”',
      resp: 'Direkt marketing azonnal leáll; automatikus hiteldöntésnél emberi felülvizsgálat.',
      rule: 'Direkt marketing ellen a tiltakozás feltétel nélküli jog!'
    },
    remedy: {
      group: '4. Jogorvoslat',
      name: 'NAIH panasz & Bírósági jogorvoslat',
      req: '„Megsértették a jogaimat, hatósághoz fordulok!”',
      resp: 'Panasztétel a nemzeti hatóságnál (NAIH) vagy közvetlen bírósági kereset.',
      rule: 'Mind hatósági eljárás, mind bírósági kártérítés indítható.'
    }
  };

  let cur = 'access';
  let t = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p5S4Right;
      t = 0;
    });
  });

  function draw(dt) {
    t = (t + dt * 0.45) % 1;
    const r = rights[cur];

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subject box (left)
    ctx.fillStyle = 'rgba(220, 38, 38, 0.07)';
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2;
    ctx.fillRect(24, 48, 175, 164);
    ctx.strokeRect(24, 48, 175, 164);
    ctx.fillStyle = '#b91c1c';
    ctx.font = '700 13px sans-serif';
    ctx.fillText('Adatalany (Érintett)', 36, 76);
    ctx.fillStyle = '#334155';
    ctx.font = '500 11px sans-serif';
    ctx.fillText('Önrendelkezési jogával', 36, 102);
    ctx.fillText('élve kérelmet nyújt be', 36, 120);
    ctx.fillText('saját adatai kapcsán.', 36, 138);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 11px sans-serif';
    ctx.fillText(r.group, 36, 186);

    // Controller / NAIH box (right)
    const isRemedy = cur === 'remedy';
    ctx.fillStyle = isRemedy ? 'rgba(15, 118, 110, 0.08)' : 'rgba(30, 64, 175, 0.07)';
    ctx.strokeStyle = isRemedy ? '#0f766e' : '#1e40af';
    ctx.fillRect(401, 48, 175, 164);
    ctx.strokeRect(401, 48, 175, 164);
    ctx.fillStyle = isRemedy ? '#0f766e' : '#1e40af';
    ctx.font = '700 13px sans-serif';
    ctx.fillText(isRemedy ? 'NAIH / Bíróság' : 'Adatkezelő', 413, 76);
    ctx.fillStyle = '#334155';
    ctx.font = '500 11px sans-serif';
    ctx.fillText(isRemedy ? 'Vizsgálat & jogorvoslat' : 'Teljesítési kötelezettség', 413, 102);
    ctx.fillText(isRemedy ? 'Határozat / bírság /' : 'Átlátható és gyors eljárás:', 413, 120);
    ctx.fillText(isRemedy ? 'kártérítés megítélése' : 'Indokolatlan késedelem', 413, 138);
    if (!isRemedy) ctx.fillText('nélkül válaszolni kell', 413, 156);

    // Animated request & response arrows
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(199, 98);
    ctx.lineTo(401, 98);
    ctx.stroke();
    ctx.fillStyle = '#b91c1c';
    ctx.font = '700 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('1. Kérelem benyújtása', 300, 88);
    if (t < 0.5) drawPoint(ctx, 205 + (t / 0.5) * 190, 98, '#dc2626', 6);

    ctx.strokeStyle = '#15803d';
    ctx.beginPath();
    ctx.moveTo(401, 164);
    ctx.lineTo(199, 164);
    ctx.stroke();
    ctx.fillStyle = '#15803d';
    ctx.fillText('2. Válasz / intézkedés', 300, 154);
    if (t >= 0.5) drawPoint(ctx, 395 - ((t - 0.5) / 0.5) * 190, 164, '#15803d', 6);
    ctx.textAlign = 'left';

    // Bottom detail banner
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.fillRect(24, 228, 552, 74);
    ctx.strokeRect(24, 228, 552, 74);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 12px sans-serif';
    ctx.fillText(`${r.name}  —  ${r.req}`, 36, 252);
    ctx.fillStyle = '#334155';
    ctx.font = '500 11.2px sans-serif';
    ctx.fillText(`Megoldás: ${r.resp}`, 36, 273);
    ctx.fillStyle = '#b91c1c';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(`Kulcsszabály: ${r.rule}`, 36, 292);

    tel.innerHTML = `
      <span class="tel-badge"><strong>${r.name}</strong></span>
      <span class="tel-badge tel-good">${r.rule}</span>
    `;
  }

  return { draw };
}
