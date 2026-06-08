// =============================================
// КАТАЛОГ — список, пошук, фільтр, сортування,
// пагінація, видалення (завдання 3,4,7,8,9,10)
// =============================================

const PAGE_LIMIT = 5;

// Поточний стан фільтрів і сторінки
const filters = { q: '', category: 'all', status: 'all', sortBy: '', order: 'asc', page: 1 };

// id курсу, що чекає підтвердження видалення
let pendingDeleteId = null;

document.addEventListener('DOMContentLoaded', initCatalogPage);

async function initCatalogPage() {
  const tbody = document.getElementById('items-tbody');
  if (!tbody) return;

  // Відновлюємо фільтри з URL (бонус Б1)
  restoreFiltersFromURL();
  syncControlsToFilters();

  bindControls();
  bindDeleteModal();
  await loadAndRender();
}

// =============================================
// Завантаження та рендеринг (завдання 3, 4)
// =============================================
async function loadAndRender() {
  hideAllStates();
  showState('loading');

  try {
    const params = { ...filters, limit: PAGE_LIMIT };
    const items  = await getItems(params);

    hideState('loading');

    if (!items.length) {
      showState('empty');
      return;
    }

    renderTable(items);
    renderPagination(items.length);

  } catch (err) {
    hideState('loading');
    showState('error');
    const el = document.getElementById('error-text');
    if (el) el.textContent = err.message;
  }
}

// --- Рендер рядків таблиці ---
function renderTable(items) {
  const tbody   = document.getElementById('items-tbody');
  const wrapper = document.getElementById('table-wrapper');
  if (!tbody || !wrapper) return;

  tbody.innerHTML = items.map(buildRow).join('');
  wrapper.hidden = false;
}

function buildRow(item) {
  const statusBadge = `<span class="badge badge-${item.status}">${item.status === 'published' ? 'Опубліковано' : 'Чернетка'}</span>`;
  const catBadge    = `<span class="badge-cat">${escHtml(categoryLabel(item.category))}</span>`;

  return `
    <tr data-id="${item.id}">
      <td><strong>${escHtml(item.title)}</strong></td>
      <td>${catBadge}</td>
      <td>${statusBadge}</td>
      <td>⭐ ${item.rating ?? '—'}</td>
      <td>${escHtml(priceLabel(item.price))}</td>
      <td>
        <div class="table-actions">
          <a href="item-form.html?id=${item.id}" class="btn-icon btn-icon-edit" title="Редагувати">✏️ Ред.</a>
          <button class="btn-icon btn-icon-delete" data-delete="${item.id}" title="Видалити">🗑 Вид.</button>
        </div>
      </td>
    </tr>`;
}

// =============================================
// Пагінація (завдання 9)
// =============================================
function renderPagination(count) {
  const pg   = document.getElementById('pagination');
  const info = document.getElementById('page-info');
  const prev = document.getElementById('page-prev');
  const next = document.getElementById('page-next');
  if (!pg) return;

  // json-server повертає лише PAGE_LIMIT елементів, тому
  // якщо отримали менше — ми на останній сторінці
  const isLast = count < PAGE_LIMIT;
  pg.hidden = filters.page === 1 && isLast;

  if (info) info.textContent = `Стор. ${filters.page}`;
  if (prev) prev.disabled = filters.page === 1;
  if (next) next.disabled = isLast;
}

// =============================================
// Прив'язка елементів керування
// =============================================
function bindControls() {
  // Пошук з debounce
  const searchInput = document.getElementById('catalog-search');
  if (searchInput) {
    let timer;
    searchInput.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        filters.q    = searchInput.value.trim();
        filters.page = 1;
        saveFiltersToURL();
        loadAndRender();
      }, 350);
    });
  }

  // Фільтр категорії
  document.getElementById('filter-category')?.addEventListener('change', e => {
    filters.category = e.target.value;
    filters.page = 1;
    saveFiltersToURL();
    loadAndRender();
  });

  // Фільтр статусу
  document.getElementById('filter-status')?.addEventListener('change', e => {
    filters.status = e.target.value;
    filters.page = 1;
    saveFiltersToURL();
    loadAndRender();
  });

  // Сортування
  document.getElementById('sort-select')?.addEventListener('change', e => {
    const val = e.target.value;
    if (val === 'default') { filters.sortBy = ''; filters.order = 'asc'; }
    else if (val === 'title')  { filters.sortBy = 'title';  filters.order = 'asc'; }
    else if (val === 'price')  { filters.sortBy = 'price';  filters.order = 'asc'; }
    else if (val === 'rating') { filters.sortBy = 'rating'; filters.order = 'desc'; }
    filters.page = 1;
    saveFiltersToURL();
    loadAndRender();
  });

  // Пагінація
  document.getElementById('page-prev')?.addEventListener('click', () => {
    if (filters.page > 1) { filters.page--; saveFiltersToURL(); loadAndRender(); }
  });
  document.getElementById('page-next')?.addEventListener('click', () => {
    filters.page++;
    saveFiltersToURL();
    loadAndRender();
  });

  // Скинути фільтри (empty-state)
  document.getElementById('reset-btn')?.addEventListener('click', resetFilters);

  // Retry (error-state)
  document.getElementById('retry-btn')?.addEventListener('click', loadAndRender);

  // Делегування кліку "Видалити" по таблиці
  document.getElementById('items-table')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-delete]');
    if (btn) openDeleteModal(Number(btn.dataset.delete), btn.closest('tr')?.querySelector('strong')?.textContent);
  });
}

// =============================================
// Видалення з модальним підтвердженням (завдання 8, Б5)
// =============================================
function bindDeleteModal() {
  const modal     = document.getElementById('delete-modal');
  const confirmBtn = document.getElementById('confirm-delete-btn');
  const cancelBtn  = document.getElementById('cancel-delete-btn');
  if (!modal) return;

  confirmBtn?.addEventListener('click', async () => {
    if (!pendingDeleteId) return;
    const origText = confirmBtn.textContent;
    setButtonLoading(confirmBtn, true, origText);

    try {
      await deleteItem(pendingDeleteId);
      modal.hidden = true;
      document.body.style.overflow = '';
      showToast('Курс успішно видалено', 'success');
      // Синхронізуємо UI — прибираємо рядок без перезавантаження (завдання 10)
      document.querySelector(`tr[data-id="${pendingDeleteId}"]`)?.remove();
      // Якщо таблиця стала порожньою — перезавантажуємо
      if (!document.querySelector('#items-tbody tr')) loadAndRender();
    } catch (err) {
      showToast(`Помилка видалення: ${err.message}`, 'error');
    } finally {
      setButtonLoading(confirmBtn, false, origText);
      pendingDeleteId = null;
    }
  });

  cancelBtn?.addEventListener('click',  closeDeleteModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeDeleteModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal?.hidden) closeDeleteModal(); });
}

function openDeleteModal(id, title) {
  pendingDeleteId = id;
  const modal = document.getElementById('delete-modal');
  const text  = document.getElementById('delete-modal-text');
  if (text) text.textContent = `Видалити курс «${title ?? id}»? Цю дію не можна скасувати.`;
  if (modal) { modal.hidden = false; document.body.style.overflow = 'hidden'; }
  document.getElementById('confirm-delete-btn')?.focus();
}

function closeDeleteModal() {
  document.getElementById('delete-modal').hidden = true;
  document.body.style.overflow = '';
  pendingDeleteId = null;
}

// =============================================
// Збереження стану фільтрів у URL (бонус Б1)
// =============================================
function saveFiltersToURL() {
  const sp = new URLSearchParams();
  if (filters.q)                       sp.set('q',        filters.q);
  if (filters.category !== 'all')      sp.set('category', filters.category);
  if (filters.status   !== 'all')      sp.set('status',   filters.status);
  if (filters.sortBy)                  sp.set('sort',     filters.sortBy);
  if (filters.page > 1)                sp.set('page',     filters.page);
  const newUrl = sp.toString() ? `${location.pathname}?${sp}` : location.pathname;
  history.replaceState(null, '', newUrl);
}

function restoreFiltersFromURL() {
  const sp = new URLSearchParams(location.search);
  if (sp.get('q'))        filters.q        = sp.get('q');
  if (sp.get('category')) filters.category = sp.get('category');
  if (sp.get('status'))   filters.status   = sp.get('status');
  if (sp.get('sort'))     { filters.sortBy = sp.get('sort'); filters.order = sp.get('sort') === 'rating' ? 'desc' : 'asc'; }
  if (sp.get('page'))     filters.page     = Number(sp.get('page')) || 1;
}

function syncControlsToFilters() {
  const s = document.getElementById('catalog-search');
  const c = document.getElementById('filter-category');
  const st = document.getElementById('filter-status');
  const so = document.getElementById('sort-select');
  if (s)  s.value  = filters.q;
  if (c)  c.value  = filters.category;
  if (st) st.value = filters.status;
  if (so && filters.sortBy) {
    const map = { title:'title', price:'price', rating:'rating' };
    if (so) so.value = map[filters.sortBy] || 'default';
  }
}

function resetFilters() {
  Object.assign(filters, { q:'', category:'all', status:'all', sortBy:'', order:'asc', page:1 });
  syncControlsToFilters();
  saveFiltersToURL();
  loadAndRender();
}
