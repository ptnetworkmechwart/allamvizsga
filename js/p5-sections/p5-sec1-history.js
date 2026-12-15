import { drawPoint } from '../math-helpers.js';

export function initP5Section1() {
  const canvas = document.getElementById('canvas-p5-s1');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p5-s1-telemetry');
  const btns = document.querySelectorAll('[data-p5-s1-step]');

  const steps = {
    '1995': {
      year: '1995',
      title: 'Adatvédelmi irányelv (95/46/EK)',
      tag: 'Minimális harmonizáció',
      color: '#b45309',
      focus: 'Belső piac + szabad adatáramlás',
      detail: 'Tagállami törvények összehangolása: minden ország kicsit máshogy ültette át.',
      shield: 'Jogi alap: Irányelv (tagállami eltérésekkel)'
    },
    '2000': {
      year: '2000 / 2009',
      title: 'EU Alapjogi Charta (8. cikk)',
      tag: 'Alapjogi rang (2009-től kötelező)',
      color: '#1e40af',
      focus: 'Emberi méltóság & önrendelkezés',
      detail: 'Külön alapjogként rögzítette a személyes adatok védelméhez való jogot.',
      shield: 'Jogi alap: Elsődleges uniós alapjog'
    },
    '2018': {
      year: '2018. május',
      title: 'Általános Adatvédelmi Rendelet (GDPR)',
      tag: 'Egységes, közvetlenül hatályos',
      color: '#dc2626',
      focus: 'Egységes EU keret + erős jogok',
      detail: 'Közvetlenül alkalmazandó rendelet, szigorú szankciókkal és elszámoltathatósággal.',
      shield: 'Adatvédelem (jogszerűség) + Adatbiztonság (műszaki védelem)'
    },
    'edps': {
      year: 'Intézményi szint',
      title: 'EDPS & Nemzeti Hatóságok (NAIH)',
      tag: 'Felügyeleti intézményrendszer',
      color: '#0f766e',
      focus: 'EU intézmények & tagállami őrök',
      detail: 'EDPS: uniós szervek felügyelete; NAIH: hazai adatvédelmi felügyelet.',
      shield: 'Független ellenőrzés és kikényszerítés'
    },
    'eprivacy': {
      year: 'Jelen & Jövő',
      title: 'ePrivacy Irányelv → Rendelet (tervezet)',
      tag: 'Elektronikus hírközlés & OTT',
      color: '#7c3aed',
      focus: 'Cookie-k, metaadatok, direkt marketing',
      detail: 'Kiegészíti a GDPR-t az elektronikus kommunikáció és nyomkövetés terén.',
      shield: 'Lex specialis a digitális kommunikációra'
    }
  };

  let cur = '2018';
  let t = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p5S1Step;
    });
  });

  function draw(dt) {
    t += dt * 2.4;
    const keys = ['1995', '2000', '2018', 'edps', 'eprivacy'];
    const info = steps[cur];

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Timeline track
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(56, 62);
    ctx.lineTo(544, 62);
    ctx.stroke();

    keys.forEach((k, idx) => {
      const x = 56 + idx * 122;
      const active = k === cur;
      const st = steps[k];

      if (active) {
        ctx.fillStyle = 'rgba(220, 38, 38, 0.14)';
        ctx.beginPath();
        ctx.arc(x, 62, 16 + Math.sin(t) * 2, 0, Math.PI * 2);
        ctx.fill();
      }

      drawPoint(ctx, x, 62, active ? st.color : '#94a3b8', active ? 9 : 6.5);
      ctx.fillStyle = active ? st.color : '#475569';
      ctx.font = active ? '700 11.5px sans-serif' : '600 10.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(st.year, x, 36);
      ctx.fillText(k.toUpperCase(), x, 90);
    });
    ctx.textAlign = 'left';

    // Selected milestone card
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = info.color;
    ctx.lineWidth = 2;
    ctx.fillRect(24, 112, 552, 86);
    ctx.strokeRect(24, 112, 552, 86);

    ctx.fillStyle = info.color;
    ctx.font = '700 14px sans-serif';
    ctx.fillText(`${info.year} – ${info.title}`, 38, 138);
    ctx.fillStyle = '#0f172a';
    ctx.font = '600 11.5px sans-serif';
    ctx.fillText(`Fókusz: ${info.focus}  •  (${info.tag})`, 38, 160);
    ctx.fillStyle = '#475569';
    ctx.font = '500 11.5px sans-serif';
    ctx.fillText(info.detail, 38, 182);

    // Bottom split comparison: Adatvedelem vs Adatbiztonsag
    ctx.fillStyle = 'rgba(220, 38, 38, 0.06)';
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 1.6;
    ctx.fillRect(24, 214, 266, 94);
    ctx.strokeRect(24, 214, 266, 94);
    ctx.fillStyle = '#b91c1c';
    ctx.font = '700 12.5px sans-serif';
    ctx.fillText('Adatvédelem (Data Protection)', 36, 238);
    ctx.fillStyle = '#334155';
    ctx.font = '500 11px sans-serif';
    ctx.fillText('• Ki, milyen jogalappal kezelheti az adatot?', 36, 260);
    ctx.fillText('• Érintetti jogok & önrendelkezés (NAIH)', 36, 279);
    ctx.fillText('• Jogi és eljárási keretrendszer', 36, 298);

    ctx.fillStyle = 'rgba(30, 64, 175, 0.06)';
    ctx.strokeStyle = '#1e40af';
    ctx.fillRect(310, 214, 266, 94);
    ctx.strokeRect(310, 214, 266, 94);
    ctx.fillStyle = '#1e40af';
    ctx.font = '700 12.5px sans-serif';
    ctx.fillText('Adatbiztonság (Data Security)', 322, 238);
    ctx.fillStyle = '#334155';
    ctx.font = '500 11px sans-serif';
    ctx.fillText('• Hogyan védjük az ellopástól / sérüléstől?', 322, 260);
    ctx.fillText('• Titkosítás, tűzfal, hozzáférés-kezelés', 322, 279);
    ctx.fillText('• Műszaki és szervezési megoldások (CIA)', 322, 298);

    tel.innerHTML = `
      <span class="tel-badge"><strong>${info.year}:</strong> ${info.title}</span>
      <span class="tel-badge tel-good">${info.shield}</span>
    `;
  }

  return { draw };
}
