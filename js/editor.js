// Full rich-text editing, local persistence, GitHub Cloud Sync & JSON backup

const STORAGE_KEYS = {
  t1: 'tetel1_verbatim_edits_v1',
  t2: 'tetel2_verbatim_edits_v1',
  t3: 'tetel3_verbatim_edits_v1',
  t4: 'tetel4_verbatim_edits_v1',
  t5: 'tetel5_verbatim_edits_v1',
  t6: 'tetel6_verbatim_edits_v1',
  p1: 'tetel1_gyakorlati_verbatim_edits_v1',
  p2: 'tetel2_gyakorlati_verbatim_edits_v1',
  p3: 'tetel3_gyakorlati_verbatim_edits_v1',
  p4: 'tetel4_gyakorlati_verbatim_edits_v1',
  p5: 'tetel5_gyakorlati_verbatim_edits_v1',
  p6: 'tetel6_gyakorlati_verbatim_edits_v1',
  p7: 'tetel7_gyakorlati_verbatim_edits_v1'
};

const ALL_KEYS = Object.keys(STORAGE_KEYS);

const LEARNED_STORAGE_KEY = 'tetel_learned_v1';
const SYNC_META_KEY = 'tetel_sync_meta_v1';
const GITHUB_TOKEN_KEY = 'tetel_github_token_v1';
const REPO_OWNER = 'ptnetworkmechwart';
const REPO_NAME = 'allamvizsga';
const REPO_BRANCH = 'main';
const EDITS_PATH = 'edits.json';

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

export function initTheoremEditor() {
  const editToggleBtn = document.getElementById('edit-toggle');
  const toolbar = document.getElementById('editor-toolbar');
  const saveStatus = document.getElementById('save-status');
  const resetAllBtn = document.getElementById('reset-all-edits');
  const exportBtn = document.getElementById('export-html');

  const syncPushBtn = document.getElementById('sync-push');
  const syncPullBtn = document.getElementById('sync-pull');
  const syncSettingsBtn = document.getElementById('sync-settings-btn');

  const modal = document.getElementById('sync-modal');
  const modalCloseBtn = document.getElementById('sync-modal-close');
  const tokenInput = document.getElementById('sync-token-input');
  const tokenSaveBtn = document.getElementById('sync-token-save');
  const tokenClearBtn = document.getElementById('sync-token-clear');
  const modalMsg = document.getElementById('sync-modal-msg');
  const exportJsonBtn = document.getElementById('export-json');
  const importJsonInput = document.getElementById('import-json-input');

  const originals = new Map(); // id -> html
  const contentEls = new Map(); // id -> { el, tetel }
  const resetBtns = new Map(); // id -> btn

  let activeTetel = 't5';
  let editEnabled = window.innerWidth > 768;
  let activeContent = null;
  let saveTimer = null;

  function loadSyncMeta() {
    try {
      const raw = localStorage.getItem(SYNC_META_KEY);
      return raw ? JSON.parse(raw) : { lastLocalEditAt: null, lastSyncedAt: null };
    } catch {
      return { lastLocalEditAt: null, lastSyncedAt: null };
    }
  }

  function saveSyncMeta(meta) {
    try {
      localStorage.setItem(SYNC_META_KEY, JSON.stringify(meta));
    } catch {}
  }

  function loadSavedMap(tetel) {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS[tetel]);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function collectDiffsForTetel(tetel) {
    const out = {};
    for (const [id, info] of contentEls.entries()) {
      if (info.tetel !== tetel) continue;
      const html = info.el.innerHTML;
      const orig = originals.get(id);
      if (html !== orig) {
        out[id] = html;
      }
    }
    return out;
  }

  function refreshResetButtons() {
    for (const [id, info] of contentEls.entries()) {
      const btn = resetBtns.get(id);
      if (btn) btn.hidden = info.el.innerHTML === originals.get(id);
    }
  }

  function persistTetel(tetel, markDirty = true) {
    const out = collectDiffsForTetel(tetel);
    const modifiedCount = Object.keys(out).length;
    refreshResetButtons();

    try {
      const key = STORAGE_KEYS[tetel];
      if (modifiedCount === 0) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, JSON.stringify(out));
      }
      if (markDirty) {
        const meta = loadSyncMeta();
        meta.lastLocalEditAt = new Date().toISOString();
        saveSyncMeta(meta);
      }
      if (tetel === activeTetel) {
        updateStatusText(modifiedCount);
      }
    } catch {
      if (tetel === activeTetel) {
        saveStatus.textContent = 'Nem sikerült menteni (tárhely megtelt)';
        saveStatus.classList.remove('saved');
      }
    }
  }

  function updateStatusText(modifiedCount, customMsg = null) {
    if (customMsg) {
      saveStatus.textContent = customMsg;
      saveStatus.classList.add('saved');
      return;
    }
    if (modifiedCount === undefined) {
      modifiedCount = Object.keys(collectDiffsForTetel(activeTetel)).length;
    }
    const meta = loadSyncMeta();
    const unsynced =
      meta.lastLocalEditAt &&
      (!meta.lastSyncedAt || meta.lastLocalEditAt > meta.lastSyncedAt);

    if (modifiedCount > 0) {
      saveStatus.textContent = unsynced
        ? `Helyben mentve (${modifiedCount} szakasz – nincs még GitHubon)`
        : `Mentve és szinkronban (${modifiedCount} szakasz)`;
    } else {
      saveStatus.textContent = 'Eredeti szöveg (kattints bárhová az íráshoz)';
    }
    saveStatus.classList.toggle('saved', modifiedCount > 0);
  }

  function scheduleSave(tetel = activeTetel) {
    saveStatus.textContent = 'Mentés...';
    saveStatus.classList.remove('saved');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => persistTetel(tetel, true), 180);
  }

  // Initialize sections across all theorems
  for (const tetel of ALL_KEYS) {
    const mainEl = document.getElementById(`main-${tetel}`);
    if (!mainEl) continue;
    const saved = loadSavedMap(tetel);
    const sectionBlocks = Array.from(mainEl.querySelectorAll('.section-block'));

    for (const sec of sectionBlocks) {
      const id = sec.id;
      const content = sec.querySelector('.verbatim-content');
      const resetBtn = sec.querySelector('.btn-reset-sec');
      if (!id || !content) continue;

      originals.set(id, content.innerHTML);
      contentEls.set(id, { el: content, tetel });
      if (resetBtn) resetBtns.set(id, resetBtn);

      if (saved[id]) {
        content.innerHTML = saved[id];
        if (resetBtn) resetBtn.hidden = false;
      }

      content.addEventListener('focus', () => {
        activeContent = content;
      });

      content.addEventListener('input', () => {
        scheduleSave(tetel);
      });

      content.addEventListener('blur', () => {
        clearTimeout(saveTimer);
        persistTetel(tetel, true);
      });

      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          content.innerHTML = originals.get(id);
          persistTetel(tetel, true);
        });
      }
    }
  }

  updateStatusText();

  function loadLearnedMap() {
    try {
      const raw = localStorage.getItem(LEARNED_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveLearnedMap(map) {
    try {
      localStorage.setItem(LEARNED_STORAGE_KEY, JSON.stringify(map));
    } catch {}
  }

  // Apply an imported/remote bundle { updatedAt, t1..t6, p1..p7, learned }
  function applyBundle(bundle, syncTimestamp = null) {
    for (const tetel of ALL_KEYS) {
      const map = (bundle && bundle[tetel]) || {};
      for (const [id, info] of contentEls.entries()) {
        if (info.tetel !== tetel) continue;
        info.el.innerHTML = map[id] ? map[id] : originals.get(id);
      }
      persistTetel(tetel, false);
    }
    if (bundle && typeof bundle.learned === 'object' && bundle.learned !== null) {
      saveLearnedMap(bundle.learned);
      window.dispatchEvent(new CustomEvent('tetel-learned-updated'));
    }
    const meta = loadSyncMeta();
    if (syncTimestamp) {
      meta.lastSyncedAt = syncTimestamp;
      meta.lastLocalEditAt = syncTimestamp;
      saveSyncMeta(meta);
    }
    updateStatusText();
  }

  function buildBundle() {
    const out = { updatedAt: new Date().toISOString(), learned: loadLearnedMap() };
    for (const tetel of ALL_KEYS) {
      out[tetel] = collectDiffsForTetel(tetel);
    }
    return out;
  }

  function markLearnedChanged() {
    const meta = loadSyncMeta();
    meta.lastLocalEditAt = new Date().toISOString();
    saveSyncMeta(meta);
    updateStatusText();
  }

  // Pull edits.json from GitHub (public raw URL with local fallback)
  async function pullFromGitHub(force = false) {
    const urls = [
      `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${REPO_BRANCH}/${EDITS_PATH}?t=${Date.now()}`,
      `./${EDITS_PATH}?t=${Date.now()}`
    ];

    let remote = null;
    for (const url of urls) {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (res.ok) {
          remote = await res.json();
          break;
        }
      } catch {
        // try next url
      }
    }

    if (!remote || !remote.updatedAt) {
      if (force) {
        updateStatusText(undefined, 'Nincs még feltöltött felhő-változat a GitHubon.');
      }
      return false;
    }

    const meta = loadSyncMeta();
    const hasUnsyncedLocal =
      meta.lastLocalEditAt &&
      (!meta.lastSyncedAt || meta.lastLocalEditAt > meta.lastSyncedAt) &&
      meta.lastLocalEditAt > remote.updatedAt;

    if (!force && hasUnsyncedLocal) {
      updateStatusText();
      return false;
    }

    if (force && hasUnsyncedLocal) {
      const ok = confirm(
        'Vannak még GitHubra fel nem töltött helyi módosításaid. Felülírjam őket a GitHubon lévő változattal?'
      );
      if (!ok) return false;
    }

    if (!meta.lastSyncedAt || remote.updatedAt > meta.lastSyncedAt || force) {
      applyBundle(remote, remote.updatedAt);
      updateStatusText(undefined, 'Frissítve a GitHubról');
      return true;
    }
    return false;
  }

  async function pushToGitHub() {
    const token = (localStorage.getItem(GITHUB_TOKEN_KEY) || '').trim();
    if (!token) {
      openModal('A feltöltéshez add meg egyszer a GitHub Tokenedet.');
      return;
    }

    saveStatus.textContent = 'Feltöltés GitHubra...';
    saveStatus.classList.remove('saved');

    const apiUrl = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${EDITS_PATH}`;
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json'
    };

    try {
      // 1. Get current file SHA if it exists
      let sha = undefined;
      const getRes = await fetch(`${apiUrl}?ref=${REPO_BRANCH}&t=${Date.now()}`, { headers });
      if (getRes.ok) {
        const info = await getRes.json();
        sha = info.sha;
      } else if (getRes.status === 401 || getRes.status === 403) {
        openModal('Érvénytelen vagy lejárt GitHub Token (401/403). Kérlek adj meg újat!');
        updateStatusText();
        return;
      }

      // 2. Upload edits.json
      const bundle = buildBundle();
      const body = {
        message: `Tetel szerkesztesek szinkronizalasa (${bundle.updatedAt})`,
        content: utf8ToBase64(JSON.stringify(bundle, null, 2)),
        branch: REPO_BRANCH
      };
      if (sha) body.sha = sha;

      const putRes = await fetch(apiUrl, {
        method: 'PUT',
        headers,
        body: JSON.stringify(body)
      });

      if (!putRes.ok) {
        const errData = await putRes.json().catch(() => ({}));
        if (putRes.status === 401 || putRes.status === 403) {
          openModal('Nincs írási jogosultság ezzel a tokennel (kell: Contents Read & write).');
        } else {
          alert(`GitHub feltöltési hiba (${putRes.status}): ${errData.message || 'Ismeretlen hiba'}`);
        }
        updateStatusText();
        return;
      }

      saveSyncMeta({
        lastLocalEditAt: bundle.updatedAt,
        lastSyncedAt: bundle.updatedAt
      });
      updateStatusText(undefined, 'Elmentve GitHubra! Minden eszközön elérhető.');
    } catch (err) {
      alert(`Hálózati hiba a GitHub szinkron közben: ${err.message}`);
      updateStatusText();
    }
  }

  // Modal controls
  function openModal(msg = '') {
    tokenInput.value = localStorage.getItem(GITHUB_TOKEN_KEY) || '';
    modalMsg.textContent = msg;
    modal.hidden = false;
  }

  function closeModal() {
    modal.hidden = true;
  }

  syncSettingsBtn?.addEventListener('click', () => openModal());
  modalCloseBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  tokenSaveBtn?.addEventListener('click', () => {
    const val = tokenInput.value.trim();
    if (!val) {
      modalMsg.textContent = 'Kérlek írj be egy érvényes tokent!';
      return;
    }
    localStorage.setItem(GITHUB_TOKEN_KEY, val);
    modalMsg.textContent = 'Token elmentve ebbe az eszközbe! Most már használhatod a „Mentés GitHubra” gombot.';
  });

  tokenClearBtn?.addEventListener('click', () => {
    localStorage.removeItem(GITHUB_TOKEN_KEY);
    tokenInput.value = '';
    modalMsg.textContent = 'Token törölve erről az eszközről.';
  });

  exportJsonBtn?.addEventListener('click', () => {
    const bundle = buildBundle();
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'allamvizsga-jegyzetek.json';
    a.click();
    URL.revokeObjectURL(url);
    modalMsg.textContent = 'JSON mentés letöltve.';
  });

  importJsonInput?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      applyBundle(data, null);
      const meta = loadSyncMeta();
      meta.lastLocalEditAt = new Date().toISOString();
      saveSyncMeta(meta);
      modalMsg.textContent = 'JSON jegyzetek sikeresen betöltve!';
      updateStatusText();
    } catch {
      modalMsg.textContent = 'Hibás JSON fájl!';
    } finally {
      importJsonInput.value = '';
    }
  });

  syncPushBtn?.addEventListener('click', pushToGitHub);
  syncPullBtn?.addEventListener('click', () => pullFromGitHub(true));

  // Automatically check GitHub edits.json on startup (no token needed!)
  pullFromGitHub(false);

  function syncEditableState() {
    const isQuiz = document.body.classList.contains('view-quiz');
    const allowEdit = editEnabled && !isQuiz;

    toolbar.hidden = !allowEdit;
    editToggleBtn.classList.toggle('active', editEnabled);
    editToggleBtn.textContent = editEnabled ? 'Szerkesztés: Be' : 'Szerkesztés: Ki';

    for (const info of contentEls.values()) {
      info.el.setAttribute('contenteditable', allowEdit ? 'true' : 'false');
    }
  }

  function setActiveTetel(tetel) {
    activeTetel = tetel;
    activeContent = null;
    updateStatusText();
  }

  editToggleBtn.addEventListener('click', () => {
    editEnabled = !editEnabled;
    syncEditableState();
  });

  toolbar.addEventListener('mousedown', (e) => {
    if (e.target.closest('button') && !e.target.closest('label')) {
      e.preventDefault();
    }
  });

  function ensureFocusInEditor() {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const node = sel.anchorNode;
      const host = node?.nodeType === 1
        ? node.closest('.verbatim-content')
        : node?.parentElement?.closest('.verbatim-content');
      if (host) {
        activeContent = host;
        return host;
      }
    }
    const activeMain = document.getElementById(`main-${activeTetel}`);
    const target = (activeContent && activeMain?.contains(activeContent))
      ? activeContent
      : activeMain?.querySelector('.verbatim-content');
    if (target) target.focus();
    return target;
  }

  function insertStyledBox(className, defaultHtml) {
    const host = ensureFocusInEditor();
    if (!host) return;
    const sel = window.getSelection();
    const selectedText = sel && !sel.isCollapsed ? sel.toString().trim() : '';
    const inner = selectedText ? selectedText : defaultHtml;
    const html = `<div class="${className}">${inner}</div><p class="verbatim-p"><br></p>`;
    document.execCommand('insertHTML', false, html);
    scheduleSave(activeTetel);
  }

  function toggleHighlight() {
    const host = ensureFocusInEditor();
    if (!host) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;

    const range = sel.getRangeAt(0);
    const parentMark = range.commonAncestorContainer.nodeType === 1
      ? range.commonAncestorContainer.closest('mark')
      : range.commonAncestorContainer.parentElement?.closest('mark');

    if (parentMark && host.contains(parentMark)) {
      const text = document.createTextNode(parentMark.textContent);
      parentMark.replaceWith(text);
    } else {
      const mark = document.createElement('mark');
      mark.className = 'user-mark';
      try {
        range.surroundContents(mark);
      } catch {
        const frag = range.extractContents();
        mark.appendChild(frag);
        range.insertNode(mark);
      }
    }
    scheduleSave(activeTetel);
  }

  toolbar.querySelectorAll('[data-cmd]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ensureFocusInEditor();
      document.execCommand(btn.dataset.cmd, false, null);
      scheduleSave(activeTetel);
    });
  });

  toolbar.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const act = btn.dataset.action;
      if (act === 'highlight') {
        toggleHighlight();
      } else if (act === 'formula') {
        insertStyledBox('formula-box', '<span class="math"><i>f</i>(<i>x</i>) = ...</span>');
      } else if (act === 'callout') {
        insertStyledBox('callout-info', '<strong>Megjegyzés:</strong> Írd ide a saját jegyzeted...');
      } else if (act === 'paragraph') {
        ensureFocusInEditor();
        document.execCommand('formatBlock', false, 'P');
        scheduleSave(activeTetel);
      } else if (act === 'subheading') {
        ensureFocusInEditor();
        document.execCommand('formatBlock', false, 'H3');
        scheduleSave(activeTetel);
      }
    });
  });

  function tetelLabel(t) {
    return `${t.slice(1)}. Tétel`;
  }

  resetAllBtn.addEventListener('click', () => {
    const label = tetelLabel(activeTetel);
    if (!confirm(`Biztosan visszaállítod a(z) ${label} összes szakaszát az eredeti PDF szövegre?`)) {
      return;
    }
    for (const [id, info] of contentEls.entries()) {
      if (info.tetel === activeTetel) {
        info.el.innerHTML = originals.get(id);
      }
    }
    persistTetel(activeTetel, true);
  });

  exportBtn.addEventListener('click', () => {
    persistTetel(activeTetel, false);
    const label = tetelLabel(activeTetel);
    const parts = [];
    for (const info of contentEls.values()) {
      if (info.tetel === activeTetel) {
        parts.push(`<section class="sec">${info.el.innerHTML}</section>`);
      }
    }
    const doc = `<!DOCTYPE html>
<html lang="hu">
<head>
  <meta charset="UTF-8" />
  <title>${label} – Saját szerkesztett változat</title>
  <style>
    body { font-family: Georgia, "Times New Roman", serif; max-width: 820px; margin: 36px auto; padding: 0 20px; color: #181a1f; line-height: 1.7; }
    .eyebrow { font-family: sans-serif; font-size: 12px; font-weight: 700; color: #1e40af; letter-spacing: 0.06em; }
    .thesis-title { font-family: sans-serif; font-size: 22px; margin: 8px 0 14px; }
    .thesis-divider { border: 0; height: 1.5px; background: #1e40af; margin: 14px 0 18px; }
    .sec-heading { font-family: sans-serif; font-size: 19px; color: #1e40af; margin: 26px 0 10px; }
    .verbatim-sub { font-family: sans-serif; font-size: 15.5px; margin: 16px 0 6px; }
    .formula-box { background: #f4f7fb; border-left: 3px solid #1e40af; padding: 10px 14px; margin: 10px 0; }
    .callout-info { background: #f0f5fa; border: 1px solid #dfe2e7; border-left: 3px solid #1e40af; padding: 10px 14px; margin: 10px 0; }
    .slide-excerpt { background: #fafafa; border: 1px solid #dfe2e7; border-left: 3px solid #6366f1; padding: 10px 14px; margin: 10px 0; }
    .frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 3px; font-size: 0.9em; line-height: 1.15; }
    .frac .num { padding: 0 4px 2px; border-bottom: 1px solid currentColor; }
    .frac .den { padding: 2px 4px 0; }
    .sqrt { display: inline-block; border-top: 1px solid currentColor; padding-top: 1px; margin-left: 1px; }
    .sqrt::before { content: "√"; margin-right: 1px; }
    .matrix { display: inline-grid; vertical-align: middle; gap: 2px 10px; padding: 4px 10px; margin: 0 4px; border-left: 1.5px solid currentColor; border-right: 1.5px solid currentColor; text-align: center; }
    .matrix-3 { grid-template-columns: repeat(3, auto); }
    .matrix-4 { grid-template-columns: repeat(4, auto); }
    mark, .user-mark { background: #fef08a; padding: 0 2px; }
  </style>
</head>
<body>
${parts.join('\n<hr style="border:0;border-top:1px solid #e5e7eb;margin:24px 0;" />\n')}
</body>
</html>`;

    const blob = new Blob([doc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const num = activeTetel.startsWith('p') ? `${activeTetel.slice(1)}-gyak` : activeTetel.slice(1);
    a.download = `${num}-tetel-szerkesztett.html`;
    a.click();
    URL.revokeObjectURL(url);
  });

  syncEditableState();
  return { syncEditableState, setActiveTetel, markLearnedChanged };
}
