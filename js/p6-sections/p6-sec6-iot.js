import { drawPoint } from '../math-helpers.js';

export function initP6Section6() {
  const canvas = document.getElementById('canvas-p6-s6');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p6-s6-telemetry');
  const btns = document.querySelectorAll('[data-p6-s6-dev]');

  const devices = {
    bulb: {
      name: 'Kijelző nélküli okos villanykörte / cipő',
      kind: 'JOGI (GDPR): Tájékoztatás & Minimalizálás',
      issue: 'Nincs képernyő → szinte lehetetlen az előzetes tájékozott hozzájárulás!',
      extra: 'Világításhoz nem kellene hely- vagy használati adatot gyűjteni.',
      color: '#1e40af',
      badge: 'tel-warn'
    },
    watch: {
      name: 'Okosóra → Viselkedési & Egészségügyi profil',
      kind: 'ETIKAI: Manipuláció & Diszkrimináció',
      issue: 'Alvási ciklus, pulzus, étkezés alapján biztosítók/hirdetők diszkriminálhatnak.',
      extra: 'Pl. magasabb biztosítási díj vagy célzott befolyásolás.',
      color: '#b45309',
      badge: 'tel-warn'
    },
    speaker: {
      name: 'Okoshangszóró & Otthoni kamera',
      kind: 'ETIKAI: Állandó megfigyelés',
      issue: 'Az otthon legintimebb tereiben minden szó és tett rögzíthető.',
      extra: 'Kérdés: a kényelem megéri-e a magánszféra felszámolását?',
      color: '#7c3aed',
      badge: 'tel-warn'
    },
    killswitch: {
      name: 'Okosautó / Termosztát + Gyártói „Kill Switch”',
      kind: 'ETIKAI: Autonómia elvesztése',
      issue: 'A gyártó távolról módosíthatja vagy letilthatja a megvásárolt eszközt,',
      extra: 'ha nem fogadjuk el az új adatkezelési szabályzatot.',
      color: '#dc2626',
      badge: 'tel-bad'
    },
    babycam: {
      name: 'Feltört okoseszköz (pl. bébifigyelő, gyári jelszó)',
      kind: 'JOGI (GDPR): Beépített adatbiztonság hiánya',
      issue: 'Frissítések hiánya és gyári jelszavak → súlyos adatvédelmi incidens!',
      extra: 'A gyártó (adatkezelő) jogilag felelős a beépített védelem elmulasztásáért.',
      color: '#dc2626',
      badge: 'tel-bad'
    }
  };

  let cur = 'bulb';
  let pulse = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p6S6Dev;
    });
  });

  function draw(dt) {
    pulse = (pulse + dt * 0.7) % 1;
    const d = devices[cur];

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Device -> Cloud / Third Party flow
    ctx.fillStyle = 'rgba(30, 64, 175, 0.08)';
    ctx.strokeStyle = '#1e40af';
    ctx.lineWidth = 2;
    ctx.fillRect(24, 34, 164, 118);
    ctx.strokeRect(24, 34, 164, 118);
    ctx.fillStyle = '#1e40af';
    ctx.font = '700 12px sans-serif';
    ctx.fillText('IoT Eszköz (Otthon)', 36, 62);
    ctx.fillStyle = '#334155';
    ctx.font = '500 11px sans-serif';
    ctx.fillText('Szenzorok folyamatosan', 36, 92);
    ctx.fillText('gyűjtik a jeleket.', 36, 110);

    // Cloud box
    ctx.fillStyle = 'rgba(220, 38, 38, 0.08)';
    ctx.strokeStyle = d.color;
    ctx.fillRect(412, 34, 164, 118);
    ctx.strokeRect(412, 34, 164, 118);
    ctx.fillStyle = d.color;
    ctx.font = '700 12px sans-serif';
    ctx.fillText('Gyártó / Harmadik fél', 424, 62);
    ctx.fillStyle = '#334155';
    ctx.font = '500 11px sans-serif';
    ctx.fillText('Analitika, profilozás,', 424, 92);
    ctx.fillText('távoli vezérlés / felhő.', 424, 110);

    // Bidirectional arrows
    ctx.strokeStyle = d.color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(188, 78);
    ctx.lineTo(412, 78);
    ctx.stroke();
    drawPoint(ctx, 194 + pulse * 212, 78, d.color, 6);
    ctx.fillStyle = d.color;
    ctx.font = '700 10.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Folyamatos szenzor- és használati adat', 300, 68);

    ctx.strokeStyle = '#64748b';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(412, 118);
    ctx.lineTo(188, 118);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#475569';
    ctx.font = '500 10.5px sans-serif';
    ctx.fillText('Távoli parancs / frissítés / kill switch', 300, 136);
    ctx.textAlign = 'left';

    // Risk Card
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = d.color;
    ctx.lineWidth = 2;
    ctx.fillRect(24, 178, 552, 118);
    ctx.strokeRect(24, 178, 552, 118);
    ctx.fillStyle = d.color;
    ctx.font = '700 12.5px sans-serif';
    ctx.fillText(`${d.name}`, 36, 204);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 11.5px sans-serif';
    ctx.fillText(d.kind, 36, 228);
    ctx.fillStyle = '#334155';
    ctx.font = '500 11.2px sans-serif';
    ctx.fillText(d.issue, 36, 252);
    ctx.fillText(d.extra, 36, 274);

    tel.innerHTML = `
      <span class="tel-badge"><strong>${d.kind}</strong></span>
      <span class="tel-badge ${d.badge}">${d.issue}</span>
    `;
  }

  return { draw };
}
