const DRAFT_KEY = 'contactDraft';

document.addEventListener('DOMContentLoaded', initContactForm);

function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  restoreDraft();
  initCharCounter();
  form.addEventListener('input',  saveDraftFromForm);
  form.addEventListener('change', saveDraftFromForm);
  form.addEventListener('submit', handleContactSubmit);
}

function restoreDraft() {
  const d = readDraft();
  ['name','email','message'].forEach(k => {
    const el = document.getElementById(k);
    if (el && d[k]) el.value = d[k];
  });
  updateCharCounter();
}

function initCharCounter() {
  document.getElementById('message')?.addEventListener('input', updateCharCounter);
  updateCharCounter();
}
function updateCharCounter() {
  const ta  = document.getElementById('message');
  const ctr = document.getElementById('char-counter');
  if (!ta || !ctr) return;
  const len = ta.value.length, max = 500;
  ctr.textContent = `${len} / ${max}`;
  ctr.style.color = len > max * 0.9 ? '#dc2626' : '';
}

function saveDraftFromForm() {
  const f = document.getElementById('contact-form');
  if (!f) return;
  localStorage.setItem(DRAFT_KEY, JSON.stringify({
    name:    f.querySelector('#name')?.value    || '',
    email:   f.querySelector('#email')?.value   || '',
    message: f.querySelector('#message')?.value || '',
  }));
}
function readDraft() { try { return JSON.parse(localStorage.getItem(DRAFT_KEY)||'{}'); } catch { return {}; } }

function handleContactSubmit(e) {
  e.preventDefault();
  const form = e.target;
  if (!validateContact(form)) return;

  const data   = Object.fromEntries(new FormData(form).entries());
  const labels = { name:"Ім'я", email:'Email', message:'Повідомлення' };
  const ul     = document.getElementById('success-details');
  if (ul) ul.innerHTML = Object.entries(labels).map(([k,l]) => `<li><strong>${l}:</strong> ${escHtml(data[k]||'')}</li>`).join('');

  document.getElementById('form-wrapper')?.setAttribute('hidden','');
  const sb = document.getElementById('success-block');
  if (sb) sb.hidden = false;
  localStorage.removeItem(DRAFT_KEY);
  if (typeof showToast === 'function') showToast('Повідомлення надіслано!', 'success');

  document.getElementById('success-back')?.addEventListener('click', () => {
    form.reset();
    document.getElementById('form-wrapper')?.removeAttribute('hidden');
    if (sb) sb.hidden = true;
    form.querySelectorAll('.is-valid,.is-invalid').forEach(el => el.classList.remove('is-valid','is-invalid'));
    form.querySelectorAll('.field-error').forEach(el => { el.hidden = true; });
    updateCharCounter();
  }, { once: true });
}

function validateContact(form) {
  let ok = true;
  const name = form.querySelector('#name');
  if (!name.value.trim() || name.value.trim().length < 2) {
    showErr(name,'name-error',"Ім'я ≥ 2 символи"); ok = false;
  } else clrErr(name,'name-error');

  const email = form.querySelector('#email');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) {
    showErr(email,'email-error','Некоректний email'); ok = false;
  } else clrErr(email,'email-error');

  const msg = form.querySelector('#message');
  if (!msg.value.trim()) {
    showErr(msg,'message-error','Повідомлення не може бути порожнім'); ok = false;
  } else clrErr(msg,'message-error');

  const agree = form.querySelector('#agree');
  const agErr = document.getElementById('agree-error');
  if (!agree.checked) {
    if (agErr) { agErr.textContent='Необхідно погодитись'; agErr.hidden=false; } ok=false;
  } else if (agErr) agErr.hidden = true;

  return ok;
}
function showErr(inp,id,msg) { inp.classList.add('is-invalid'); inp.classList.remove('is-valid'); const e=document.getElementById(id); if(e){e.textContent=msg;e.hidden=false;} }
function clrErr(inp,id)      { inp.classList.remove('is-invalid'); inp.classList.add('is-valid'); const e=document.getElementById(id); if(e) e.hidden=true; }
function escHtml(s)          { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
