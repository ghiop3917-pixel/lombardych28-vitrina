import { requestPreview } from './preview-api.js';
const paths = {
  search:'M21 21l-4.4-4.4m1.4-5.1a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z',
  heart:'M20.8 8.7c0 4.1-8.8 9.8-8.8 9.8s-8.8-5.7-8.8-9.8a4.6 4.6 0 0 1 8.8-1.9 4.6 4.6 0 0 1 8.8 1.9Z',
  user:'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  list:'M8 5h12M8 12h12M8 19h12M4 5h.01M4 12h.01M4 19h.01',
  compare:'M4 19h16M7 15v-5m5 5V5m5 10V8',
  menu:'M4 6h16M4 12h16M4 18h16',
  close:'m6 6 12 12M18 6 6 18',
  pin:'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  grid:'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
  filter:'M4 7h16M4 17h16M8 4v6m8 4v6',
  image:'M4 5h16v14H4zm0 11 4-4 4 4 4-5 4 5M9 9h.01',
  phone:'M7 4H4c0 9 7 16 16 16v-3l-4-2-2 2a15 15 0 0 1-7-7l2-2-2-4Z',
  check:'m5 12 5 5L20 7',
};
export const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
export const e = value => String(value ?? '').replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
export const cash = n => `${new Intl.NumberFormat('ru-RU').format(Number(n))} ₽`;
export const date = value => new Intl.DateTimeFormat('ru-RU',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Yakutsk'}).format(new Date(value));
export const conditions = { new:'Новое', used:'Б/у, хорошее состояние', like_new:'Б/у, как новое' };
export const states = { in_stock:'В наличии',reserved:'Забронирован',sold:'Продан',hidden:'Скрыт',archived:'В архиве',unavailable:'Недоступен' };
export const reservations = { active:'Активна',confirmed:'Подтверждена',completed:'Выдан',expired:'Истекла',cancelled:'Отменена' };
export const imageUrl = url => /^\/(?:media|admin\/photo)\/[a-f0-9-]+(?:-small)?\.webp$/.test(url || '') ? '/lombardych28-vitrina' + url : '';
export const tel = n => 'tel:' + n.replace(/[^+\d]/g,'');
export const searchParams = values => new URLSearchParams(Object.entries(values).filter(([,value]) => value !== '' && value !== undefined && value !== null)).toString();
export const button = (text,cls = '',attrs = '') => `<button type="button" class="btn ${cls}" ${attrs}>${e(text)}</button>`;
export const link = (text,href,cls = '') => `<a class="btn ${cls}" href="${e(href)}">${e(text)}</a>`;
export const errorText = err => err?.message || 'Что-то пошло не так. Попробуйте ещё раз.';

export async function request(path, body, method = body === undefined ? 'GET' : 'POST', signal) {
  return requestPreview(path,body,method,signal);
  const headers = { 'X-Store-Request':'1' };
  const payload = body instanceof FormData ? body : body === undefined ? undefined : JSON.stringify(body);
  if (typeof payload === 'string') headers['Content-Type'] = 'application/json';
  let response;
  try { response = await fetch('/api' + path,{ method, body:payload, headers, signal }); }
  catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new Error('Не удалось подключиться. Проверьте интернет и повторите попытку.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.error || 'Не удалось выполнить запрос.'), { status:response.status, data });
  return data;
}

export function field(label,name,type = 'text',attrs = '',value = '') {
  return `<label class="field"><span>${e(label)}</span><input name="${name}" type="${type}" ${attrs} value="${e(value)}"></label>`;
}
export function select(label,name,options,value = '',attrs = '') {
  return `<label class="field"><span>${e(label)}</span><select name="${name}" ${attrs}>${options.map(([key,text]) => `<option value="${e(key)}" ${key === value ? 'selected' : ''}>${e(text)}</option>`).join('')}</select></label>`;
}
export function area(label,name,attrs = '') {
  return `<label class="field"><span>${e(label)}</span><textarea name="${name}" rows="3" ${attrs}></textarea></label>`;
}
export function check(html,name,required = false,checked = false) {
  return `<label class="check"><input type="checkbox" name="${name}" ${required ? 'required' : ''} ${checked ? 'checked' : ''}><span>${html}</span></label>`;
}
export function formError(form, err) {
  const node = form.querySelector('[data-error]');
  if (node) node.textContent = err ? errorText(err) : '';
}
export const errorBox = '<div class="form-error" data-error role="alert"></div>';
export function submit(form, run) {
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (form.dataset.busy) return;
    form.dataset.busy = '1';
    const btn = event.submitter || form.querySelector('[type=submit]');
    if (btn) btn.disabled = true;
    formError(form);
    try { await run(new FormData(form),event); }
    catch (err) { formError(form,err); }
    finally { delete form.dataset.busy; if (btn) btn.disabled = false; }
  });
}
export function notify(message) {
  const node = document.querySelector('#notice');
  if (!node) return;
  node.textContent = message;
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => { node.textContent = ''; },4500);
}
const dialog = document.querySelector('#dialog');
export function modal(title,body) {
  if (!dialog) return;
  dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${e(title)}</h2><button class="icon" type="button" aria-label="Закрыть" data-close>${icon('close')}</button></div>${body}`;
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  if (!dialog.open) dialog.showModal();
  return dialog;
}
export function closeModal() { dialog?.close(); }
export const empty = (title,text = '',actions = '') => `<div class="empty"><h2>${e(title)}</h2>${text ? `<p>${e(text)}</p>` : ''}${actions}</div>`;
