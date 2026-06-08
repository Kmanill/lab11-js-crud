// =============================================
// ФОРМА КУРСУ — створення (POST) та редагування (PATCH)
// Режим визначається за ?id= в URL (бонус Б4)
// завдання 5, 6, 7, 10
// =============================================

document.addEventListener('DOMContentLoaded', initItemFormPage);

async function initItemFormPage() {
  const form = document.getElementById('item-form');
  if (!form) return;

  initCharCounter();

  const id = getIdFromURL();

  if (id) {
    // --- Режим редагування ---
    setPageMode('edit');
    await loadItemForEdit(id);
  } else {
    // --- Режим створення ---
    setPageMode('create');
  }

  form.addEventListener('submit', handleSubmit);
}

// =============================================
// Визначення режиму (Б4)
// =============================================
function getIdFromURL() {
  return new URLSearchParams(location.search).get('id');
}

function setPageMode(mode) {
  const title  = document.getElementById('form-page-title');
  const submit = document.getElementById('submit-btn');
  const pageTitle = document.querySelector('title');

  if (mode === 'edit') {
    if (title)     title.textContent    = 'Редагувати курс';
    if (submit)    submit.textContent   = 'Зберегти зміни';
    if (pageTitle) pageTitle.textContent = 'Редагування курсу — Владислав Данюк';
  } else {
    if (title)     title.textContent    = 'Додати курс';
    if (submit)    submit.textContent   = 'Створити курс';
    if (pageTitle) pageTitle.textContent = 'Новий курс — Владислав Данюк';
  }
}

// =============================================
// Завантаження даних для редагування (завдання 7)
// =============================================
async function loadItemForEdit(id) {
  const card    = document.getElementById('form-card');
  const loading = document.getElementById('form-loading');
  const errEl   = document.getElementById('form-error');

  if (loading) loading.hidden = false;
  if (card)    card.hidden    = true;

  try {
    const item = await getItemById(id);
    if (loading) loading.hidden = true;
    if (card)    card.hidden    = false;
    fillForm(item);
  } catch (err) {
    if (loading) loading.hidden = true;
    if (errEl) {
      const msg = document.getElementById('form-error-text');
      if (msg) msg.textContent = err.message;
      errEl.hidden = false;
    }
  }
}

function fillForm(item) {
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.value = val ?? ''; };
  document.getElementById('item-id').value = item.id;
  set('f-title',       item.title);
  set('f-category',    item.category);
  set('f-status',      item.status);
  set('f-price',       item.price);
  set('f-rating',      item.rating);
  set('f-level',       item.level);
  set('f-description', item.description);
  updateCharCounter();
}

// =============================================
// Обробка submit (POST або PATCH)
// =============================================
async function handleSubmit(e) {
  e.preventDefault();
  const form = e.target;
  if (!validateItemForm(form)) return;

  const data = collectFormData(form);
  const id   = data.id;
  delete data.id;

  const submitBtn  = document.getElementById('submit-btn');
  const origText   = submitBtn?.textContent;
  setButtonLoading(submitBtn, true, origText);

  try {
    if (id) {
      // PATCH — оновлення (завдання 7)
      await updateItem(id, data);
      showToast('Курс успішно оновлено!', 'success');
    } else {
      // POST — створення (завдання 5)
      await createItem(data);
      showToast('Курс успішно створено!', 'success');
    }
    // Повертаємось до каталогу після збереження (завдання 10)
    setTimeout(() => { location.href = 'catalog.html'; }, 900);
  } catch (err) {
    showToast(`Помилка: ${err.message}`, 'error');
    setButtonLoading(submitBtn, false, origText);
  }
}

// =============================================
// Збір даних з форми
// =============================================
function collectFormData(form) {
  const fd   = new FormData(form);
  const data = Object.fromEntries(fd.entries());
  // Числові поля
  data.price  = data.price  !== '' ? Number(data.price)  : 0;
  data.rating = data.rating !== '' ? Number(data.rating) : null;
  return data;
}

// =============================================
// Клієнтська валідація (завдання 6)
// =============================================
function validateItemForm(form) {
  let ok = true;

  const title = form.querySelector('#f-title');
  if (!title.value.trim() || title.value.trim().length < 3) {
    showFieldErr(title, 'err-title', 'Назва має містити щонайменше 3 символи'); ok = false;
  } else clearFieldErr(title, 'err-title');

  const category = form.querySelector('#f-category');
  if (!category.value) {
    showFieldErr(category, 'err-category', 'Оберіть категорію'); ok = false;
  } else clearFieldErr(category, 'err-category');

  const price = form.querySelector('#f-price');
  const pVal  = Number(price.value);
  if (price.value !== '' && (isNaN(pVal) || pVal < 0 || pVal > 99999)) {
    showFieldErr(price, 'err-price', 'Ціна має бути від 0 до 99999'); ok = false;
  } else clearFieldErr(price, 'err-price');

  const rating = form.querySelector('#f-rating');
  const rVal   = Number(rating.value);
  if (rating.value !== '' && (isNaN(rVal) || rVal < 0 || rVal > 5)) {
    showFieldErr(rating, 'err-rating', 'Рейтинг має бути від 0 до 5'); ok = false;
  } else clearFieldErr(rating, 'err-rating');

  const desc = form.querySelector('#f-description');
  if (!desc.value.trim()) {
    showFieldErr(desc, 'err-description', 'Опис не може бути порожнім'); ok = false;
  } else clearFieldErr(desc, 'err-description');

  return ok;
}

function showFieldErr(input, errId, msg) {
  input.classList.add('is-invalid'); input.classList.remove('is-valid');
  const el = document.getElementById(errId);
  if (el) { el.textContent = msg; el.hidden = false; }
}
function clearFieldErr(input, errId) {
  input.classList.remove('is-invalid'); input.classList.add('is-valid');
  const el = document.getElementById(errId);
  if (el) el.hidden = true;
}

// =============================================
// Лічильник символів textarea
// =============================================
function initCharCounter() {
  const ta  = document.getElementById('f-description');
  const ctr = document.getElementById('desc-counter');
  if (!ta || !ctr) return;
  ta.addEventListener('input', updateCharCounter);
  updateCharCounter();
}

function updateCharCounter() {
  const ta  = document.getElementById('f-description');
  const ctr = document.getElementById('desc-counter');
  if (!ta || !ctr) return;
  const len = ta.value.length;
  const max = parseInt(ta.getAttribute('maxlength'), 10) || 300;
  ctr.textContent = `${len} / ${max}`;
  ctr.style.color = len > max * 0.9 ? '#dc2626' : '';
}
