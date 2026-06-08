# Практична робота №11-12 — REST API та CRUD-операції

**Автор:** Владислав Данюк  
**Дисципліна:** Створення Web-сайтів (Front-end) / Web-програмування

## Запуск проєкту

### 1. Встановити json-server (один раз)
```bash
npm install -g json-server
```

### 2. Запустити локальний сервер
```bash
cd lab11-js-crud
npx json-server db.json --port 3000
```

### 3. Відкрити сайт
Відкрити `index.html` через **Live Server** у VS Code або будь-який локальний HTTP-сервер.  
> ⚠️ Відкривати через Live Server, а не подвійним кліком — інакше `fetch()` не спрацює.

API доступне за адресою: `http://localhost:3000/items`

---

## Реалізовані завдання

| # | Завдання | Файл |
|---|----------|------|
| 1 | `db.json` з 10 записами (id, title, category, status, price, rating, level, description) | `db.json` |
| 2 | API-шар: `getItems()`, `getItemById()`, `createItem()`, `updateItem()`, `deleteItem()` | `js/api.js` |
| 3 | GET-список + динамічний рендер таблиці | `js/catalog.js` → `loadAndRender()` |
| 4 | Стани: skeleton-loader, error-state (retry), empty-state | `js/catalog.js` + `js/ui.js` |
| 5 | Форма створення + POST-запит | `pages/item-form.html` + `js/form.js` |
| 6 | Клієнтська валідація всіх полів | `js/form.js` → `validateItemForm()` |
| 7 | Редагування: GET by id → заповнення форми → PATCH | `js/form.js` → `loadItemForEdit()` |
| 8 | Видалення через DELETE + модальне підтвердження | `js/catalog.js` → `openDeleteModal()` |
| 9 | Пошук (q), фільтр (category, status), сортування (_sort/_order), пагінація (_page/_limit) | `js/catalog.js` + `js/api.js` → `buildQuery()` |
| 10 | Синхронізація UI після CRUD: toast-повідомлення, оновлення DOM | `js/ui.js` → `showToast()` |
| Б1 | Стан фільтрів у URL через `URLSearchParams` + відновлення після reload | `js/catalog.js` |
| Б4 | Окремі режими форми create/edit: різні заголовки і кнопки | `js/form.js` → `setPageMode()` |
| Б5 | Кастомне модальне вікно підтвердження видалення | `pages/catalog.html` + `js/catalog.js` |

## Структура проєкту

```
lab11-js-crud/
├─ index.html
├─ pages/
│  ├─ catalog.html      ← список + CRUD
│  ├─ item-form.html    ← create / edit
│  ├─ about.html
│  └��� contact.html
├─ styles/
│  ├─ style.css
│  └─ responsive.css
├─ js/
│  ├─ main.js           ← спільний UI (тема, навігація, burger, back-to-top)
│  ├─ api.js            ← HTTP-функції
│  ├─ ui.js             ← toast, стани, утиліти
│  ├─ catalog.js        ← список, фільтри, видалення
│  ├─ form.js           ← форма create/edit
│  └─ contact.js        ← форма зворотного зв'язку
├─ db.json              ← дані для json-server
└─ README.md
```
