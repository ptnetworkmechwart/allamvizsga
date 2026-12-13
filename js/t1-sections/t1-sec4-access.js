export function initT1Section4() {
  const canvas = document.getElementById('canvas-t1-s4');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('t1-s4-telemetry');
  const modelBtns = document.querySelectorAll('[data-t1-s4-model]');
  const condBtn = document.getElementById('t1-s4-toggle');

  const models = {
    dac: {
      title: 'DAC – Diszkrecionális (Tulajdonos dönt)',
      subA: 'Tulajdonos (Anna) engedélyt adott Bencének → ENGEDÉLYEZVE',
      subB: 'Tulajdonos visszavonta Bence jogát → MEGTAGADVA',
      rule: 'Az objektum tulajdonosa oszt és von meg jogokat (Hozzáférési lista / Mátrix).',
      actor: 'Bence',
      obj: 'projekt_terv.docx'
    },
    mac: {
      title: 'MAC – Központi irányítású (Biztonsági címkék)',
      subA: 'Bence szintje: „Titkos”, fájl címkéje: „Bizalmas” (Titkos ≥ Bizalmas) → ENGEDÉLYEZVE',
      subB: 'Bence szintje: „Bizalmas”, fájl címkéje: „Szigorúan titkos” → MEGTAGADVA',
      rule: 'Központi címkék hasonlítása; a tulajdonos sem módosíthatja.',
      actor: 'Bence',
      obj: 'vedett_akta.pdf'
    },
    rbac: {
      title: 'RBAC – Szerepalapú (Szerepkörök)',
      subA: 'Felhasználó szerepköre: „Rendszergazda” → ENGEDÉLYEZVE',
      subB: 'Felhasználó szerepköre: „Vendég” → MEGTAGADVA',
      rule: 'A jogok nem személyekhez, hanem vállalati szerepekhez kötődnek.',
      actor: 'Felhasználó',
      obj: 'szerver_konfig.yml'
    },
    abac: {
      title: 'ABAC – Attribútum-alapú (Feltételek)',
      subA: 'Szerep=Orvos ÉS Osztály=Kardiológia ÉS Idő=09:30 → ENGEDÉLYEZVE',
      subB: 'Szerep=Orvos ÉS Idő=02:15 (munkaidőn kívül) → MEGTAGADVA',
      rule: 'Alany + erőforrás + környezeti attribútumok (pl. idő, IP) együtt döntenek.',
      actor: 'Dr. Kiss',
      obj: 'beteg_karton'
    },
    cbac: {
      title: 'CBAC – Kód alapú (Fájl eredete / hash)',
      subA: 'Futtatható fájl SHA-256 hash-e aláírt és hiteles → ENGEDÉLYEZVE',
      subB: 'Ismeretlen / módosított hash-ű futtatható fájl → MEGTAGADVA',
      rule: 'A kód eredete és integritása dönt, nem az elindító személy kiléte.',
      actor: 'alkalmazas.exe',
      obj: 'Rendszer API'
    }
  };

  let cur = 'dac';
  let allowCase = true;

  modelBtns.forEach((b) => {
    b.addEventListener('click', () => {
      modelBtns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.t1S4Model;
    });
  });

  condBtn.addEventListener('click', () => {
    allowCase = !allowCase;
  });

  function drawBox(x, y, w, h, title, body, border) {
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.8;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 12px sans-serif';
    ctx.fillText(title, x + 12, y + 24);
    ctx.fillStyle = '#475569';
    ctx.font = '500 11.5px sans-serif';
    ctx.fillText(body, x + 12, y + 46);
  }

  function draw() {
    const m = models[cur];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#1e40af';
    ctx.font = '700 13.5px -apple-system, sans-serif';
    ctx.fillText(m.title, 24, 30);

    drawBox(24, 52, 160, 70, 'Kérelmező', m.actor, '#1d4ed8');
    drawBox(220, 52, 160, 70, 'Döntési motor', cur.toUpperCase() + ' szabály', '#b45309');
    drawBox(416, 52, 160, 70, 'Erőforrás', m.obj, '#475569');

    // Connecting lines
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(184, 87); ctx.lineTo(220, 87);
    ctx.moveTo(380, 87); ctx.lineTo(416, 87);
    ctx.stroke();

    // Result banner
    const ok = allowCase;
    ctx.fillStyle = ok ? 'rgba(21,128,61,0.1)' : 'rgba(220,38,38,0.1)';
    ctx.strokeStyle = ok ? '#15803d' : '#dc2626';
    ctx.lineWidth = 2;
    ctx.fillRect(24, 152, 552, 74);
    ctx.strokeRect(24, 152, 552, 74);

    ctx.fillStyle = ok ? '#15803d' : '#dc2626';
    ctx.font = '700 14px ui-monospace, monospace';
    ctx.fillText(ok ? 'DÖNTÉS: ENGEDÉLYEZVE' : 'DÖNTÉS: MEGTAGADVA', 40, 180);

    ctx.fillStyle = '#0f172a';
    ctx.font = '500 12px sans-serif';
    ctx.fillText(ok ? m.subA : m.subB, 40, 206);

    ctx.fillStyle = '#475569';
    ctx.font = '600 11.5px sans-serif';
    ctx.fillText(`Alapelv: ${m.rule}`, 24, 260);

    tel.innerHTML = `
      <span class="tel-badge"><strong>${cur.toUpperCase()}</strong></span>
      <span class="tel-badge ${ok ? 'tel-good' : 'tel-bad'}">${ok ? 'Hozzáférés megadva' : 'Hozzáférés elutasítva'}</span>
    `;
  }

  return { draw };
}
