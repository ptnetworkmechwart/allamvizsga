// Full rich-text editing & per-theorem local persistence for all verbatim panes

const STORAGE_KEYS = {
  t4: 'tetel4_verbatim_edits_v1',
  t5: 'tetel5_verbatim_edits_v1',
  t6: 'tetel6_verbatim_edits_v1'
};

export function initTheoremEditor() {
  const editToggleBtn = document.getElementById('edit-toggle');
  const toolbar = document.getElementById('editor-toolbar');
  const saveStatus = document.getElementById('save-status');
  const resetAllBtn = document.getElementById('reset-all-edits');
  const exportBtn = document.getElementById('export-html');

  const originals = new Map(); // id -> html
  const contentEls = new Map(); // id -> { el, tetel }
  const resetBtns = new Map(); // id -> btn

  let activeTetel = 't5';
  let editEnabled = true;
  let activeContent = null;
  let saveTimer = null;

  function loadSavedMap(tetel) {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS[tetel]);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function persistTetel(tetel) {
    const out = {};
    let modifiedCount = 0;
    for (const [id, info] of contentEls.entries()) {
      if (info.tetel !== tetel) continue;
      const html = info.el.innerHTML;
      const orig = originals.get(id);
      const isDiff = html !== orig;
      if (isDiff) {
        out[id] = html;
        modifiedCount++;
      }
      const btn = resetBtns.get(id);
      if (btn) btn.hidden = !isDiff;
    }

    try {
      const key = STORAGE_KEYS[tetel];
      if (Object.keys(out).length === 0) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, JSON.stringify(out));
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

  function updateStatusText(modifiedCount) {
    if (modifiedCount === undefined) {
      modifiedCount = 0;
      for (const [id, info] of contentEls.entries()) {
        if (info.tetel === activeTetel && info.el.innerHTML !== originals.get(id)) {
          modifiedCount++;
        }
      }
    }
    saveStatus.textContent = modifiedCount > 0
      ? `Mentve (${modifiedCount} módosított szakasz)`
      : 'Eredeti szöveg (kattints bárhová az íráshoz)';
    saveStatus.classList.toggle('saved', modifiedCount > 0);
  }

  function scheduleSave(tetel = activeTetel) {
    saveStatus.textContent = 'Mentés...';
    saveStatus.classList.remove('saved');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => persistTetel(tetel), 180);
  }

  // Initialize sections across all theorems
  for (const tetel of ['t4', 't5', 't6']) {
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
        persistTetel(tetel);
      });

      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          content.innerHTML = originals.get(id);
          persistTetel(tetel);
        });
      }
    }
  }

  updateStatusText();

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
    if (e.target.closest('button')) {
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
    if (t === 't4') return '4. Tétel';
    if (t === 't5') return '5. Tétel';
    return '6. Tétel';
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
    persistTetel(activeTetel);
  });

  exportBtn.addEventListener('click', () => {
    persistTetel(activeTetel);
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
    const num = activeTetel === 't4' ? '4' : activeTetel === 't5' ? '5' : '6';
    a.download = `${num}-tetel-szerkesztett.html`;
    a.click();
    URL.revokeObjectURL(url);
  });

  syncEditableState();
  return { syncEditableState, setActiveTetel };
}
