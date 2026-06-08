// =============================================
// API-ШАР — всі HTTP-запити до json-server
// Маршрути: GET/POST/PATCH/DELETE /items
// =============================================

const API_URL = 'http://localhost:3000/items';

// 1. Отримати список із підтримкою query-параметрів
async function getItems(params = {}) {
  const qs = buildQuery(params);
  const url = qs ? `${API_URL}?${qs}` : API_URL;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Сервер відповів: ${res.status}`);
  return res.json();
}

// 2. Отримати один запис за id
async function getItemById(id) {
  const res = await fetch(`${API_URL}/${id}`);
  if (!res.ok) throw new Error(`Запис #${id} не знайдено (${res.status})`);
  return res.json();
}

// 3. Створити новий запис
async function createItem(data) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`Не вдалося створити запис (${res.status})`);
  return res.json();
}

// 4. Оновити запис частково
async function updateItem(id, data) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`Не вдалося оновити запис (${res.status})`);
  return res.json();
}

// 5. Видалити запис
async function deleteItem(id) {
  const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error(`Не вдалося видалити запис (${res.status})`);
}

// --- Формування query string (завдання 9) ---
function buildQuery(params) {
  const sp = new URLSearchParams();
  if (params.q)        sp.set('q',       params.q);
  if (params.category && params.category !== 'all') sp.set('category', params.category);
  if (params.status   && params.status   !== 'all') sp.set('status',   params.status);
  if (params.sortBy)   sp.set('_sort',   params.sortBy);
  if (params.order)    sp.set('_order',  params.order);
  if (params.page)     sp.set('_page',   params.page);
  if (params.limit)    sp.set('_limit',  params.limit);
  return sp.toString();
}
