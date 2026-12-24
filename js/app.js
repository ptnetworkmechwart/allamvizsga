import { initTheoremEditor } from './editor.js?v=15';
import { initSection1 } from './sections/sec1-unconstrained.js';
import { initSection2 } from './sections/sec2-lagrange.js';
import { initSection3 } from './sections/sec3-gradient.js';
import { initSection4 } from './sections/sec4-trust-region.js';
import { initSection5 } from './sections/sec5-newton.js';
import { initSection6 } from './sections/sec6-quasi-newton.js';
import { initSection7 } from './sections/sec7-conjugate-gradient.js';
import { initSection8 } from './sections/sec8-least-squares.js';
import { initSection9 } from './sections/sec9-stochastic.js';

import { initT6Section1 } from './t6-sections/t6-sec1-sample.js';
import { initT6Section2 } from './t6-sections/t6-sec2-normal.js';
import { initT6Section3 } from './t6-sections/t6-sec3-pca.js';
import { initT6Section4 } from './t6-sections/t6-sec4-factor.js';
import { initT6Section5 } from './t6-sections/t6-sec5-cca.js';
import { initT6Section6 } from './t6-sections/t6-sec6-ml-bayes.js';
import { initT6Section7 } from './t6-sections/t6-sec7-lda-qda.js';
import { initT6Section8 } from './t6-sections/t6-sec8-knn.js';
import { initT6Section9 } from './t6-sections/t6-sec9-mds.js';

import { initT4Section1 } from './t4-sections/t4-sec1-split.js';
import { initT4Section2 } from './t4-sections/t4-sec2-curves.js';
import { initT4Section3 } from './t4-sections/t4-sec3-metrics.js';
import { initT4Section4 } from './t4-sections/t4-sec4-svm.js';
import { initT4Section5 } from './t4-sections/t4-sec5-kmeans.js';
import { initT4Section6 } from './t4-sections/t4-sec6-dimred.js';
import { initT4Section7 } from './t4-sections/t4-sec7-anomaly.js';
import { initT4Section8 } from './t4-sections/t4-sec8-recsys.js';
import { initT4Section9 } from './t4-sections/t4-sec9-mapreduce.js';

import { initT3Section1 } from './t3-sections/t3-sec1-ml-types.js';
import { initT3Section2 } from './t3-sections/t3-sec2-linreg.js';
import { initT3Section3 } from './t3-sections/t3-sec3-norm-poly.js';
import { initT3Section4 } from './t3-sections/t3-sec4-logreg.js';
import { initT3Section5 } from './t3-sections/t3-sec5-reg.js';
import { initT3Section6 } from './t3-sections/t3-sec6-nn.js';
import { initT3Section7 } from './t3-sections/t3-sec7-act.js';
import { initT3Section8 } from './t3-sections/t3-sec8-backprop.js';
import { initT3Section9 } from './t3-sections/t3-sec9-gradcheck.js';

import { initT2Section1 } from './t2-sections/t2-sec1-mfa.js';
import { initT2Section2 } from './t2-sections/t2-sec2-dist-auth.js';
import { initT2Section3 } from './t2-sections/t2-sec3-trace.js';
import { initT2Section4 } from './t2-sections/t2-sec4-incident.js';
import { initT2Section5 } from './t2-sections/t2-sec5-mapek.js';
import { initT2Section6 } from './t2-sections/t2-sec6-compliance.js';

import { initT1Section1 } from './t1-sections/t1-sec1-cia.js';
import { initT1Section2 } from './t1-sections/t1-sec2-defense.js';
import { initT1Section3 } from './t1-sections/t1-sec3-attacks.js';
import { initT1Section4 } from './t1-sections/t1-sec4-access.js';
import { initT1Section5 } from './t1-sections/t1-sec5-oauth.js';

import { initP5Section1 } from './p5-sections/p5-sec1-history.js?v=8';
import { initP5Section2 } from './p5-sections/p5-sec2-roles.js?v=8';
import { initP5Section3 } from './p5-sections/p5-sec3-principles.js?v=8';
import { initP5Section4 } from './p5-sections/p5-sec4-rights.js?v=8';
import { initP5Section5 } from './p5-sections/p5-sec5-incident.js?v=8';
import { initP5Section6 } from './p5-sections/p5-sec6-eprivacy.js?v=8';

import { initP6Section1 } from './p6-sections/p6-sec1-codes.js?v=10';
import { initP6Section2 } from './p6-sections/p6-sec2-foia.js?v=10';
import { initP6Section3 } from './p6-sections/p6-sec3-cjeu.js?v=10';
import { initP6Section4 } from './p6-sections/p6-sec4-ethics.js?v=10';
import { initP6Section5 } from './p6-sections/p6-sec5-bigdata.js?v=10';
import { initP6Section6 } from './p6-sections/p6-sec6-iot.js?v=10';

import { initP1Section1 } from './p1-sections/p1-sec1-infra.js?v=11';
import { initP1Section2 } from './p1-sections/p1-sec2-models.js?v=11';
import { initP1Section3 } from './p1-sections/p1-sec3-types.js?v=11';
import { initP1Section4 } from './p1-sections/p1-sec4-ras.js?v=11';
import { initP1Section5 } from './p1-sections/p1-sec5-costs.js?v=11';
import { initP1Section6 } from './p1-sections/p1-sec6-metrics.js?v=11';

import { initP2Section1 } from './p2-sections/p2-sec1-clouds.js?v=11';
import { initP2Section2 } from './p2-sections/p2-sec2-virt.js?v=11';
import { initP2Section3 } from './p2-sections/p2-sec3-finops.js?v=11';
import { initP2Section4 } from './p2-sections/p2-sec4-risks.js?v=11';
import { initP2Section5 } from './p2-sections/p2-sec5-backup.js?v=11';
import { initP2Section6 } from './p2-sections/p2-sec6-secmon.js?v=11';

import { initP3Section1 } from './p3-sections/p3-sec1-perception.js?v=11';
import { initP3Section2 } from './p3-sections/p3-sec2-prep.js?v=11';
import { initP3Section3 } from './p3-sections/p3-sec3-process.js?v=11';
import { initP3Section4 } from './p3-sections/p3-sec4-charts1.js?v=11';
import { initP3Section5 } from './p3-sections/p3-sec5-charts2.js?v=11';
import { initP3Section6 } from './p3-sections/p3-sec6-graphs.js?v=11';
import { initP3Section7 } from './p3-sections/p3-sec7-uxcolor.js?v=11';

import { initP4Section1 } from './p4-sections/p4-sec1-bigviz.js?v=12';
import { initP4Section2 } from './p4-sections/p4-sec2-dimred.js?v=12';
import { initP4Section3 } from './p4-sections/p4-sec3-eda.js?v=12';
import { initP4Section4 } from './p4-sections/p4-sec4-dashstory.js?v=12';
import { initP4Section5 } from './p4-sections/p4-sec5-tools.js?v=12';

import { initP7Section1 } from './p7-sections/p7-sec1-libs.js?v=12';
import { initP7Section2 } from './p7-sections/p7-sec2-kernels.js?v=12';

const sections = [
  { id: 't1-sec-1', tetel: 't1', ctrl: initT1Section1() },
  { id: 't1-sec-2', tetel: 't1', ctrl: initT1Section2() },
  { id: 't1-sec-3', tetel: 't1', ctrl: initT1Section3() },
  { id: 't1-sec-4', tetel: 't1', ctrl: initT1Section4() },
  { id: 't1-sec-5', tetel: 't1', ctrl: initT1Section5() },
  { id: 't2-sec-1', tetel: 't2', ctrl: initT2Section1() },
  { id: 't2-sec-2', tetel: 't2', ctrl: initT2Section2() },
  { id: 't2-sec-3', tetel: 't2', ctrl: initT2Section3() },
  { id: 't2-sec-4', tetel: 't2', ctrl: initT2Section4() },
  { id: 't2-sec-5', tetel: 't2', ctrl: initT2Section5() },
  { id: 't2-sec-6', tetel: 't2', ctrl: initT2Section6() },
  { id: 't3-sec-1', tetel: 't3', ctrl: initT3Section1() },
  { id: 't3-sec-2', tetel: 't3', ctrl: initT3Section2() },
  { id: 't3-sec-3', tetel: 't3', ctrl: initT3Section3() },
  { id: 't3-sec-4', tetel: 't3', ctrl: initT3Section4() },
  { id: 't3-sec-5', tetel: 't3', ctrl: initT3Section5() },
  { id: 't3-sec-6', tetel: 't3', ctrl: initT3Section6() },
  { id: 't3-sec-7', tetel: 't3', ctrl: initT3Section7() },
  { id: 't3-sec-8', tetel: 't3', ctrl: initT3Section8() },
  { id: 't3-sec-9', tetel: 't3', ctrl: initT3Section9() },
  { id: 't4-sec-1', tetel: 't4', ctrl: initT4Section1() },
  { id: 't4-sec-2', tetel: 't4', ctrl: initT4Section2() },
  { id: 't4-sec-3', tetel: 't4', ctrl: initT4Section3() },
  { id: 't4-sec-4', tetel: 't4', ctrl: initT4Section4() },
  { id: 't4-sec-5', tetel: 't4', ctrl: initT4Section5() },
  { id: 't4-sec-6', tetel: 't4', ctrl: initT4Section6() },
  { id: 't4-sec-7', tetel: 't4', ctrl: initT4Section7() },
  { id: 't4-sec-8', tetel: 't4', ctrl: initT4Section8() },
  { id: 't4-sec-9', tetel: 't4', ctrl: initT4Section9() },
  { id: 'sec-1', tetel: 't5', ctrl: initSection1() },
  { id: 'sec-2', tetel: 't5', ctrl: initSection2() },
  { id: 'sec-3', tetel: 't5', ctrl: initSection3() },
  { id: 'sec-4', tetel: 't5', ctrl: initSection4() },
  { id: 'sec-5', tetel: 't5', ctrl: initSection5() },
  { id: 'sec-6', tetel: 't5', ctrl: initSection6() },
  { id: 'sec-7', tetel: 't5', ctrl: initSection7() },
  { id: 'sec-8', tetel: 't5', ctrl: initSection8() },
  { id: 'sec-9', tetel: 't5', ctrl: initSection9() },
  { id: 't6-sec-1', tetel: 't6', ctrl: initT6Section1() },
  { id: 't6-sec-2', tetel: 't6', ctrl: initT6Section2() },
  { id: 't6-sec-3', tetel: 't6', ctrl: initT6Section3() },
  { id: 't6-sec-4', tetel: 't6', ctrl: initT6Section4() },
  { id: 't6-sec-5', tetel: 't6', ctrl: initT6Section5() },
  { id: 't6-sec-6', tetel: 't6', ctrl: initT6Section6() },
  { id: 't6-sec-7', tetel: 't6', ctrl: initT6Section7() },
  { id: 't6-sec-8', tetel: 't6', ctrl: initT6Section8() },
  { id: 't6-sec-9', tetel: 't6', ctrl: initT6Section9() },
  { id: 'p5-sec-1', tetel: 'p5', ctrl: initP5Section1() },
  { id: 'p5-sec-2', tetel: 'p5', ctrl: initP5Section2() },
  { id: 'p5-sec-3', tetel: 'p5', ctrl: initP5Section3() },
  { id: 'p5-sec-4', tetel: 'p5', ctrl: initP5Section4() },
  { id: 'p5-sec-5', tetel: 'p5', ctrl: initP5Section5() },
  { id: 'p5-sec-6', tetel: 'p5', ctrl: initP5Section6() },
  { id: 'p6-sec-1', tetel: 'p6', ctrl: initP6Section1() },
  { id: 'p6-sec-2', tetel: 'p6', ctrl: initP6Section2() },
  { id: 'p6-sec-3', tetel: 'p6', ctrl: initP6Section3() },
  { id: 'p6-sec-4', tetel: 'p6', ctrl: initP6Section4() },
  { id: 'p6-sec-5', tetel: 'p6', ctrl: initP6Section5() },
  { id: 'p6-sec-6', tetel: 'p6', ctrl: initP6Section6() },
  { id: 'p1-sec-1', tetel: 'p1', ctrl: initP1Section1() },
  { id: 'p1-sec-2', tetel: 'p1', ctrl: initP1Section2() },
  { id: 'p1-sec-3', tetel: 'p1', ctrl: initP1Section3() },
  { id: 'p1-sec-4', tetel: 'p1', ctrl: initP1Section4() },
  { id: 'p1-sec-5', tetel: 'p1', ctrl: initP1Section5() },
  { id: 'p1-sec-6', tetel: 'p1', ctrl: initP1Section6() },
  { id: 'p2-sec-1', tetel: 'p2', ctrl: initP2Section1() },
  { id: 'p2-sec-2', tetel: 'p2', ctrl: initP2Section2() },
  { id: 'p2-sec-3', tetel: 'p2', ctrl: initP2Section3() },
  { id: 'p2-sec-4', tetel: 'p2', ctrl: initP2Section4() },
  { id: 'p2-sec-5', tetel: 'p2', ctrl: initP2Section5() },
  { id: 'p2-sec-6', tetel: 'p2', ctrl: initP2Section6() },
  { id: 'p3-sec-1', tetel: 'p3', ctrl: initP3Section1() },
  { id: 'p3-sec-2', tetel: 'p3', ctrl: initP3Section2() },
  { id: 'p3-sec-3', tetel: 'p3', ctrl: initP3Section3() },
  { id: 'p3-sec-4', tetel: 'p3', ctrl: initP3Section4() },
  { id: 'p3-sec-5', tetel: 'p3', ctrl: initP3Section5() },
  { id: 'p3-sec-6', tetel: 'p3', ctrl: initP3Section6() },
  { id: 'p3-sec-7', tetel: 'p3', ctrl: initP3Section7() },
  { id: 'p4-sec-1', tetel: 'p4', ctrl: initP4Section1() },
  { id: 'p4-sec-2', tetel: 'p4', ctrl: initP4Section2() },
  { id: 'p4-sec-3', tetel: 'p4', ctrl: initP4Section3() },
  { id: 'p4-sec-4', tetel: 'p4', ctrl: initP4Section4() },
  { id: 'p4-sec-5', tetel: 'p4', ctrl: initP4Section5() },
  { id: 'p7-sec-1', tetel: 'p7', ctrl: initP7Section1() },
  { id: 'p7-sec-2', tetel: 'p7', ctrl: initP7Section2() }
];

sections.forEach((s) => s.ctrl.draw(0));

const ALL_TETELS = ['t1', 't2', 't3', 't4', 't5', 't6', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7'];
const savedTetel = localStorage.getItem('active_tetel_v1');
let activeTetel = ALL_TETELS.includes(savedTetel) ? savedTetel : 't1';

const visibleSet = new Set();
const visObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) visibleSet.add(entry.target.id);
      else visibleSet.delete(entry.target.id);
    }
  },
  { rootMargin: '120px 0px' }
);
sections.forEach((s) => {
  const el = document.getElementById(s.id);
  if (el) visObserver.observe(el);
});

let lastTs = performance.now();
function loop(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  for (const s of sections) {
    if (s.tetel === activeTetel && visibleSet.has(s.id)) {
      s.ctrl.draw(dt);
    }
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

const editor = initTheoremEditor();

const tetelBtns = document.querySelectorAll('.tetel-btn');
const mains = Object.fromEntries(ALL_TETELS.map((k) => [k, document.getElementById(`main-${k}`)]));
const tocs = Object.fromEntries(ALL_TETELS.map((k) => [k, document.getElementById(`toc-${k}`)]));
const brandBadge = document.getElementById('brand-badge');
const brandTitle = document.getElementById('brand-title');
const footerText = document.getElementById('footer-text');
const statusPicker = document.getElementById('status-picker');
const statusBtns = document.querySelectorAll('.status-btn');

const LEARNED_KEY = 'tetel_learned_v1';

function normalizeStatus(val) {
  if (val === 'reviewed') return 'reviewed';
  if (val === 'learned' || val === true) return 'learned';
  return 'none';
}

function loadLearned() {
  try {
    const raw = localStorage.getItem(LEARNED_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveLearned(map) {
  try {
    localStorage.setItem(LEARNED_KEY, JSON.stringify(map));
  } catch {}
}

function refreshLearnedUI() {
  const learned = loadLearned();
  tetelBtns.forEach((btn) => {
    const st = normalizeStatus(learned[btn.dataset.tetel]);
    btn.classList.toggle('is-learned', st === 'learned');
    btn.classList.toggle('is-reviewed', st === 'reviewed');
  });
  const curStatus = normalizeStatus(learned[activeTetel]);
  const isPractice = activeTetel.startsWith('p');
  if (statusPicker) {
    statusPicker.classList.toggle('mode-theory', !isPractice);
    statusPicker.classList.toggle('mode-practice', isPractice);
  }
  statusBtns.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.status === curStatus);
  });
}

statusBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const nextStatus = btn.dataset.status;
    const learned = loadLearned();
    if (nextStatus === 'none') {
      delete learned[activeTetel];
    } else {
      learned[activeTetel] = nextStatus;
    }
    saveLearned(learned);
    refreshLearnedUI();
    editor.markLearnedChanged();
  });
});

window.addEventListener('tetel-learned-updated', refreshLearnedUI);

const meta = {
  t1: {
    badge: '1. TÉTEL',
    title: 'Információbiztonság, CIA hármas, támadások & hozzáférés-szabályozás',
    footer: '1. Tétel – Kiberbiztonság és hozzáférés-szabályozás • Szó szerinti szöveg + magyarázó labor'
  },
  t2: {
    badge: '2. TÉTEL',
    title: 'Hitelesítés, nyomonkövethetőség, incidenskezelés, MAPE-K & szabványok',
    footer: '2. Tétel – Hitelesítés és biztonságos üzemeltetés • Szó szerinti szöveg + magyarázó labor'
  },
  t3: {
    badge: '3. TÉTEL',
    title: 'Gépi tanulás alapjai, regresszió, logisztikus regresszió & neurális hálók',
    footer: '3. Tétel – Felügyelt/nem felügyelt tanulás & neurális hálók • Szó szerinti szöveg + magyarázó labor'
  },
  t4: {
    badge: '4. TÉTEL',
    title: 'Gépi tanulás, SVM, klaszterezés, ajánlórendszerek & Map-Reduce',
    footer: '4. Tétel – Gépi tanulás és nagy adathalmazok • Szó szerinti szöveg + magyarázó labor'
  },
  t5: {
    badge: '5. TÉTEL',
    title: 'Numerikus módszerek és optimalizálás',
    footer: '5. Tétel – Többváltozós optimalizálás • Szó szerinti szöveg + magyarázó labor'
  },
  t6: {
    badge: '6. TÉTEL',
    title: 'Többdimenziós statisztika és osztályozás',
    footer: '6. Tétel – Többdimenziós statisztikai módszerek • Szó szerinti szöveg + magyarázó labor'
  },
  p1: {
    badge: '1. TÉTEL',
    title: 'Felhőinfrastruktúra, IaaS/PaaS/SaaS, felhőtípusok, RAS, költségek & mérőszámok',
    footer: '1. Tétel – Felhőinfrastruktúra és rendelkezésre állás • Szó szerinti szöveg + magyarázó labor'
  },
  p2: {
    badge: '2. TÉTEL',
    title: 'Felhőmegvalósítások, virtualizáció, FinOps, DR/3-2-1 mentés, felügyelet & biztonság',
    footer: '2. Tétel – Felhőalapú alkalmazások üzemeltetése és biztonsága • Szó szerinti szöveg + magyarázó labor'
  },
  p3: {
    badge: '3. TÉTEL',
    title: 'Adatvizualizáció alapjai, érzékelés, előkészítés, diagramtípusok, gráfok & színek',
    footer: '3. Tétel – Adatvizualizáció • Szó szerinti szöveg + magyarázó labor'
  },
  p4: {
    badge: '4. TÉTEL',
    title: 'Nagy adatok vizualizálása, dimenziócsökkentés, EDA, Dashboard, Storytelling & Eszközök',
    footer: '4. Tétel – Nagy adatok vizualizálása és dimenziócsökkentés • Szó szerinti szöveg + magyarázó labor'
  },
  p5: {
    badge: '5. TÉTEL',
    title: 'Adatvédelem, GDPR alapelvek, érintetti jogok, incidenskezelés & ePrivacy',
    footer: '5. Tétel – Adatvédelem és GDPR • Szó szerinti szöveg + magyarázó labor'
  },
  p6: {
    badge: '6. TÉTEL',
    title: 'Etikai kódexek, információszabadság, EUB esetjog, etika, Big Data & IoT',
    footer: '6. Tétel – Adatetika, információszabadság, Big Data & IoT • Szó szerinti szöveg + magyarázó labor'
  },
  p7: {
    badge: '7. TÉTEL',
    title: 'MI függvénykönyvtárak (NumPy, Pandas, Sklearn, Keras, TF, PyTorch) & Kernel környezetek',
    footer: '7. Tétel – MI programozási könyvtárak & Kernel környezetek • Szó szerinti szöveg + magyarázó labor'
  }
};

function switchTetel(nextTetel, scrollReset = true) {
  activeTetel = nextTetel;
  localStorage.setItem('active_tetel_v1', activeTetel);

  tetelBtns.forEach((b) => b.classList.toggle('active', b.dataset.tetel === activeTetel));
  for (const key of ALL_TETELS) {
    if (mains[key]) mains[key].hidden = key !== activeTetel;
    if (tocs[key]) tocs[key].hidden = key !== activeTetel;
  }

  brandBadge.textContent = meta[activeTetel].badge;
  const isRed = activeTetel.startsWith('p');
  brandBadge.classList.toggle('badge-red', isRed);
  document.body.classList.toggle('is-red-tetel', isRed);
  brandTitle.textContent = meta[activeTetel].title;
  footerText.textContent = meta[activeTetel].footer;

  editor.setActiveTetel(activeTetel);
  refreshLearnedUI();
  sections.filter((s) => s.tetel === activeTetel).forEach((s) => s.ctrl.draw(0));
  if (scrollReset) window.scrollTo({ top: 0, behavior: 'instant' });
  updateScrollUI();
}

const topbarEl = document.querySelector('.topbar');
const mobileMenuBtn = document.getElementById('mobile-menu-toggle');

function syncHeaderHeight() {
  if (!topbarEl) return;
  document.documentElement.style.setProperty('--header-h', `${topbarEl.offsetHeight + 12}px`);
}

function setMobileMenuOpen(open) {
  document.body.classList.toggle('mobile-menu-open', open);
  if (mobileMenuBtn) {
    mobileMenuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    mobileMenuBtn.textContent = open ? 'Bezárás ✕' : 'Menü ☰';
  }
  syncHeaderHeight();
}

mobileMenuBtn?.addEventListener('click', () => {
  setMobileMenuOpen(!document.body.classList.contains('mobile-menu-open'));
});

if (topbarEl && typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(syncHeaderHeight).observe(topbarEl);
}
window.addEventListener('resize', () => {
  if (window.innerWidth > 768 && document.body.classList.contains('mobile-menu-open')) {
    setMobileMenuOpen(false);
  }
  syncHeaderHeight();
});
syncHeaderHeight();

tetelBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    switchTetel(btn.dataset.tetel, true);
    if (window.innerWidth <= 768) {
      setMobileMenuOpen(false);
    }
  });
});

// View mode switching (Osztott nézet / Csak a tétel / Kikérdező mód)
const segBtns = document.querySelectorAll('.seg-btn');
segBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    segBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const view = btn.dataset.view;
    document.body.classList.remove('view-split', 'view-verbatim', 'view-quiz');
    if (view !== 'split') {
      document.body.classList.add(`view-${view}`);
    }
    document.querySelectorAll('.verbatim-pane.revealed').forEach((p) => p.classList.remove('revealed'));
    editor.syncEditableState();
    if (window.innerWidth <= 768) {
      setMobileMenuOpen(false);
    }
  });
});

document.querySelectorAll('.verbatim-pane').forEach((pane) => {
  pane.addEventListener('click', () => {
    if (document.body.classList.contains('view-quiz')) {
      pane.classList.toggle('revealed');
    }
  });
});

// Theme toggle
const themeBtn = document.getElementById('theme-toggle');
const themeIcon = themeBtn.querySelector('.theme-icon');
themeBtn.addEventListener('click', () => {
  const isLight = document.documentElement.getAttribute('data-theme') !== 'dark';
  const next = isLight ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  themeIcon.textContent = next === 'light' ? 'Sötét mód' : 'Világos mód';
});

const progressFill = document.getElementById('progress-fill');

function updateScrollUI() {
  const activeMain = mains[activeTetel];
  const activeToc = tocs[activeTetel];
  if (!activeMain || !activeToc) return;

  const scrollTop = window.scrollY;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  progressFill.style.width = `${Math.min(100, (scrollTop / maxScroll) * 100)}%`;

  const secEls = Array.from(activeMain.querySelectorAll('.section-block'));
  let activeId = secEls[0]?.id || '';
  const offset = (topbarEl ? topbarEl.offsetHeight : 160) + 28;
  for (const el of secEls) {
    if (el.offsetTop <= scrollTop + offset) {
      activeId = el.id;
    }
  }
  activeToc.querySelectorAll('.toc-pill').forEach((pill) => {
    const isAct = pill.dataset.sec === activeId;
    pill.classList.toggle('active', isAct);
    if (isAct && activeToc.scrollWidth > activeToc.clientWidth) {
      const targetLeft = pill.offsetLeft - activeToc.clientWidth / 2 + pill.offsetWidth / 2;
      activeToc.scrollTo({ left: Math.max(0, targetLeft), behavior: 'auto' });
    }
  });
}

window.addEventListener('scroll', updateScrollUI, { passive: true });
switchTetel(activeTetel, false);
