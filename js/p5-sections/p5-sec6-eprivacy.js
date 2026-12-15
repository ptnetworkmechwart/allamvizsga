export function initP5Section6() {
  const canvas = document.getElementById('canvas-p5-s6');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p5-s6-telemetry');
  const btns = document.querySelectorAll('[data-p5-s6-mode]');

  const modes = {
    directive: {
      title: 'ePrivacy Irányelv (2002 / mód. 2009) – Jelenlegi szabály',
      color: '#1e40af',
      scope: 'Csak hagyományos telekommunikációs cégek (pl. Telekom)',
      cookies: 'Weboldalanként felugró cookie-bannerek („Cookie-törvény”)',
      ott: 'OTT appok (WhatsApp, Messenger, Gmail) még kimaradtak',
      meta: 'Korlátozott metaadat-szabályozás',
      note: 'Jelenleg is hatályos: előzetes hozzájárulás szükséges (kivéve technikailag elengedhetetlen).'
    },
    regulation: {
      title: 'ePrivacy Rendelet (Tervezet) – A jövő kiegészítése a GDPR mellé',
      color: '#dc2626',
      scope: 'Telekom ÉS internetalapú OTT szolgáltatók (WhatsApp, Viber, Gmail)',
      cookies: 'Egyszerűsített kezelés: általános böngésző-beállítással tiltás/engedély',
      ott: 'Teljes körű védelem az elektronikus hírközlés új szereplőire is',
      meta: 'Metaadatok (ki, kivel, mikor, meddig) = tartalommal azonos védelem!',
      note: 'Célja az elavult 2002-es irányelv leváltása egységes uniós rendelettel.'
    },
    sanctions: {
      title: 'Jogkövetkezmények a személyes adatok védelmének megsértésekor',
      color: '#b45309',
      scope: '1. Hatósági közigazgatási szankciók (pénzbírságok)',
      cookies: '2. Hatóság általi egyéb intézkedések (korrekciós hatáskör)',
      ott: '3. Érintett általi kártérítési igény (polgári jogi következmény)',
      meta: '4. Nemzeti büntetőjogi következmények (+ engedélyek elvesztése)',
      note: 'A GDPR és tagállami jog egyszerre sújthat bírsággal, tiltással, kártérítéssel és büntetőjoggal.'
    }
  };

  let cur = 'directive';

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p5S6Mode;
    });
  });

  function draw() {
    const m = modes[cur];

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Header bar
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = m.color;
    ctx.lineWidth = 2;
    ctx.fillRect(24, 18, 552, 54);
    ctx.strokeRect(24, 18, 552, 54);
    ctx.fillStyle = m.color;
    ctx.font = '700 13px sans-serif';
    ctx.fillText(m.title, 38, 50);

    const rows = [
      { k: cur === 'sanctions' ? '1. Közigazgatás' : 'Hatály / Alanyok', v: m.scope },
      { k: cur === 'sanctions' ? '2. Korrekció' : 'Cookie-kezelés', v: m.cookies },
      { k: cur === 'sanctions' ? '3. Polgári jog' : 'OTT & Marketing', v: m.ott },
      { k: cur === 'sanctions' ? '4. Büntetőjog' : 'Metaadatok védelme', v: m.meta }
    ];

    rows.forEach((r, idx) => {
      const y = 86 + idx * 46;
      ctx.fillStyle = 'rgba(241, 245, 249, 0.75)';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.4;
      ctx.fillRect(24, y, 552, 38);
      ctx.strokeRect(24, y, 552, 38);

      ctx.fillStyle = m.color;
      ctx.font = '700 11.5px sans-serif';
      ctx.fillText(r.k, 36, y + 23);

      ctx.fillStyle = '#0f172a';
      ctx.font = '500 11.5px sans-serif';
      ctx.fillText(r.v, 168, y + 23);
    });

    ctx.fillStyle = '#475569';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(m.note, 24, 294);

    tel.innerHTML = `
      <span class="tel-badge"><strong>${m.title}</strong></span>
      <span class="tel-badge tel-good">${m.note}</span>
    `;
  }

  return { draw };
}
