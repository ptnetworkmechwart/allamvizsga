export function initP7Section1() {
  const canvas = document.getElementById('canvas-p7-s1');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p7-s1-telemetry');
  const btns = document.querySelectorAll('[data-p7-s1-lib]');

  const libs = {
    pandas: {
      name: 'Pandas – Táblázatos adatkezelés (DataFrame)',
      color: '#1e40af',
      methods: [
        'pd.read_csv() / read_excel() – adat beolvasása',
        'df.head(), df.info(), df.describe() – gyors áttekintés (EDA)',
        'df.dropna() / df.fillna() – hiányzó értékek kezelése',
        'df.groupby().agg() / df.merge() – csoportosítás & összekapcsolás'
      ],
      note: 'A „Szent Háromság” (NumPy, SciPy, Pandas) adatelemzési motorja!'
    },
    keras: {
      name: 'Keras (tf.keras) – Magas szintű Mélytanulási API',
      color: '#dc2626',
      methods: [
        'keras.Sequential([...]) – rétegek egymás után fűzése',
        'layers.Dense(), Conv2D(), Dropout() – neurális háló rétegei',
        'model.compile(optimizer, loss, metrics) – tanítás beállítása',
        'model.fit() / evaluate() / predict() – tanítás, teszt, jóslás'
      ],
      note: 'Gyors prototipizálás, ma már a TensorFlow szerves része (tf.keras).'
    },
    tf: {
      name: 'TensorFlow (Google Brain) – Nagyléptékű ML & DL',
      color: '#b45309',
      methods: [
        'tf.constant() / tf.Variable() – tenzorok & tanítható súlyok',
        'tf.GradientTape() – automatikus deriválás / backprop',
        'tf.data.Dataset – gyors, skálázható adatfolyam (pipeline)',
        '@tf.function – Python kód lefordítása gyors számítási gráffá'
      ],
      note: 'Adatfolyam-gráfok, több GPU/TPU támogatás, éles TFX ökoszisztéma.'
    },
    ecosystem: {
      name: 'Teljes MI Ökoszisztéma (NumPy, SciPy, Sklearn, PyTorch, Dataflow)',
      color: '#0f766e',
      methods: [
        'NumPy (ndarray) & SciPy – C-sebességű mátrixok & tudományos matek',
        'Scikit-learn – fit/predict API: regresszió, osztályozás, klaszterezés',
        'PyTorch (Meta FAIR) – dinamikus gráfok, kutatók kedvence',
        'Jupyter + Matplotlib + Google Cloud Dataflow (Apache Beam)'
      ],
      note: 'A NumPy/SciPy/Pandas alapra épül a teljes Python MI világ!'
    }
  };

  let cur = 'pandas';

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      cur = b.dataset.p7S1Lib;
    });
  });

  function draw() {
    const l = libs[cur];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = l.color;
    ctx.lineWidth = 2;
    ctx.fillRect(24, 16, 552, 46);
    ctx.strokeRect(24, 16, 552, 46);
    ctx.fillStyle = l.color;
    ctx.font = '700 13px sans-serif';
    ctx.fillText(l.name, 36, 44);

    l.methods.forEach((m, i) => {
      const y = 76 + i * 46;
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.4;
      ctx.fillRect(24, y, 552, 38);
      ctx.strokeRect(24, y, 552, 38);
      ctx.fillStyle = '#0f172a';
      ctx.font = '600 11.2px ui-monospace, monospace';
      ctx.fillText(m, 34, y + 23);
    });

    ctx.fillStyle = '#475569';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(l.note, 24, 282);

    tel.innerHTML = `<span class="tel-badge"><strong>${cur.toUpperCase()}</strong></span><span class="tel-badge tel-good">${l.note}</span>`;
  }

  return { draw };
}
