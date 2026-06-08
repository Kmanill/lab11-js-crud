// =============================================
// UI-УТИЛІТИ: тости, модалки, стани
// =============================================

// --- Toast-повідомлення ---
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  // автоматично видаляємо після завершення анімації
  setTimeout(() => toast.remove(), 3100);
}

// --- Управління станами каталогу ---
function showState(name) {
  const el = document.getElementById(`state-${name}`);
  if (el) el.hidden = false;
}

function hideState(name) {
  const el = document.getElementById(`state-${name}`);
  if (el) el.hidden = true;
}

function hideAllStates() {
  ['loading', 'error', 'empty'].forEach(hideState);
  const tw = document.getElementById('table-wrapper');
  const pg = document.getElementById('pagination');
  if (tw) tw.hidden = true;
  if (pg) pg.hidden = true;
}

// --- Блокування кнопки під час запиту (saving / deleting) ---
function setButtonLoading(btn, loading, originalText) {
  if (!btn) return;
  btn.disabled = loading;
  btn.textContent = loading ? 'Зачекайте...' : originalText;
}

// --- Екранування HTML (захист від XSS) ---
function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// --- Мітки ---
const CATEGORY_LABELS = { frontend:'Front-end', backend:'Back-end', design:'Дизайн', tools:'Інструменти' };
const LEVEL_LABELS    = { beginner:'Початківець', intermediate:'Середній', advanced:'Просунутий' };

function categoryLabel(val) { return CATEGORY_LABELS[val] || val; }
function levelLabel(val)    { return LEVEL_LABELS[val]    || val; }
function priceLabel(val)    { return Number(val) === 0 ? 'Безкоштовно' : `${Number(val)} грн`; }
