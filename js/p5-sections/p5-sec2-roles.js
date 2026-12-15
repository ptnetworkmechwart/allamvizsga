import { drawPoint } from '../math-helpers.js';

export function initP5Section2() {
  const canvas = document.getElementById('canvas-p5-s2');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p5-s2-telemetry');
  const btns = document.querySelectorAll('[data-p5-s2-item]');

  const items = {
    basic: {
      label: 'Név, lakcím, születési dátum',
      cat: 'Alapvető személyes adat',
      risk: 'Közvetlen azonosítás',
      color: '#1e40af',
      controllerAction: 'Meghatározza a célt (pl. webshop számlázás) és a jogalapot.',
      processorAction: 'Számlázó/futár csak a DPA szerződés szerint kezeli.'
    },
    online: {
      label: 'IP-cím, cookie ID, GPS helyadat',
      cat: 'Online azonosító (személyes adat!)',
      risk: 'Közvetett azonosítás',
      color: '#0f766e',
      controllerAction: 'Analitika / cél meghatározása + cookie tájékoztató.',
      processorAction: 'Felhő / analitikai szolgáltató csak utasításra dolgozza fel.'
    },
    special: {
      label: 'Egészségügyi, biometrikus, politikai adat',
      cat: 'KÜLÖNLEGES ADAT (9. cikk)',
      risk: 'Fokozott védelem – főszabály szerint tilos!',
      color: '#dc2626',
      controllerAction: 'Külön kivétel / kifejezett hozzájárulás szükséges!',
      processorAction: 'Szigorú titkosítás, hozzáférés-korlátozás DPA alapján.'
    },
    finance: {
      label: 'Bankszámlaszám, munkavállalói ID',
      cat: 'Pénzügyi / munkaügyi személyes adat',
      risk: 'Szerződéses vagy jogi kötelezettség',
      color: '#b45309',
      controllerAction: 'Bérszámfejtés / munkaszerződés teljesítése a cél.',
      processorAction: 'Külső bérszámfejtő kizárólag írásos utasítás szerint jár el.'
    },
    public: {
      label: 'Közérdekű / közérdekből nyilvános adat',
      cat: 'Nem klasszikus magán-adat (átláthatóság)',
      risk: 'Közpénzek / közfeladatok nyilvánossága',
      color: '#475569',
      controllerAction: 'Közfeladatot ellátó szerv közzétételi kötelezettsége.',
      processorAction: 'Technikai üzemeltető biztosítja a közzétételi felületet.'
    }
  };

  let cur = 'basic';
  let flow = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p5S2Item;
    });
  });

  function draw(dt) {
    flow = (flow + dt * 0.55) % 1;
    const it = items[cur];

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top banner: selected data type
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = it.color;
    ctx.lineWidth = 2;
    ctx.fillRect(24, 18, 552, 62);
    ctx.strokeRect(24, 18, 552, 62);
    ctx.fillStyle = it.color;
    ctx.font = '700 13px sans-serif';
    ctx.fillText(`Adatfajta: ${it.label}`, 38, 43);
    ctx.fillStyle = '#334155';
    ctx.font = '600 11.5px sans-serif';
    ctx.fillText(`Besorolás: ${it.cat}  •  Jellemző: ${it.risk}`, 38, 65);

    // Controller box
    ctx.fillStyle = 'rgba(220, 38, 38, 0.07)';
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2;
    ctx.fillRect(24, 114, 214, 152);
    ctx.strokeRect(24, 114, 214, 152);
    ctx.fillStyle = '#b91c1c';
    ctx.font = '700 13px sans-serif';
    ctx.fillText('Adatkezelő (Controller)', 36, 140);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 11.5px sans-serif';
    ctx.fillText('DÖNTÉSHOZÓ: MIÉRT & HOGYAN?', 36, 164);
    ctx.fillStyle = '#334155';
    ctx.font = '500 11px sans-serif';
    ctx.fillText('• Elsődleges GDPR-felelős', 36, 188);
    ctx.fillText('• Biztosítja a jogalapot', 36, 206);
    ctx.fillText('• Tájékoztat & jogokat teljesít', 36, 224);
    ctx.fillStyle = '#1e40af';
    ctx.font = '600 10.5px sans-serif';
    ctx.fillText(it.controllerAction.slice(0, 36), 36, 250);

    // DPA arrow between Controller and Processor
    ctx.strokeStyle = '#1e40af';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(238, 174);
    ctx.lineTo(362, 174);
    ctx.stroke();
    ctx.fillStyle = '#1e40af';
    ctx.font = '700 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DPA szerződés', 300, 152);
    ctx.fillText('+ írásos utasítás', 300, 166);
    drawPoint(ctx, 242 + flow * 116, 174, it.color, 6.5);

    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(362, 222);
    ctx.lineTo(238, 222);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#64748b';
    ctx.font = '500 10.5px sans-serif';
    ctx.fillText('technikai biztonság', 300, 214);
    ctx.textAlign = 'left';

    // Processor box
    ctx.fillStyle = 'rgba(15, 118, 110, 0.07)';
    ctx.strokeStyle = '#0f766e';
    ctx.lineWidth = 2;
    ctx.fillRect(362, 114, 214, 152);
    ctx.strokeRect(362, 114, 214, 152);
    ctx.fillStyle = '#0f766e';
    ctx.font = '700 13px sans-serif';
    ctx.fillText('Adatfeldolgozó (Processor)', 374, 140);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 11.5px sans-serif';
    ctx.fillText('VÉGREHAJTÓ SZOLGÁLTATÓ', 374, 164);
    ctx.fillStyle = '#334155';
    ctx.font = '500 11px sans-serif';
    ctx.fillText('• Nem hoz önálló céldöntést', 374, 188);
    ctx.fillText('• Csak utasítás alapján kezel', 374, 206);
    ctx.fillText('• Felel az adatbiztonságért', 374, 224);
    ctx.fillStyle = '#0f766e';
    ctx.font = '600 10.5px sans-serif';
    ctx.fillText(it.processorAction.slice(0, 35), 374, 250);

    // Footer tip
    ctx.fillStyle = '#475569';
    ctx.font = '500 11px sans-serif';
    ctx.fillText('Ökölszabály: Az adatkezelő mondja meg a „MIÉRT”-et, az adatfeldolgozó csak elvégzi a feladatot.', 24, 296);

    tel.innerHTML = `
      <span class="tel-badge"><strong>${it.cat}</strong></span>
      <span class="tel-badge">${it.controllerAction}</span>
    `;
  }

  return { draw };
}
