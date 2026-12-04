import { e,icon,cash,date,conditions,states,reservations,imageUrl,tel,searchParams,button,link,request,field,select,area,check,errorBox,submit,notify,modal,closeModal,empty,errorText } from './shared.js?v=2';

const main = document.querySelector('#main');
const header = document.querySelector('#header');
const footer = document.querySelector('#footer');
const nav = [['/lombardych28-vitrina/каталог','Каталог'],['/lombardych28-vitrina/скупка','Скупка'],['/lombardych28-vitrina/залог','Залог'],['/lombardych28-vitrina/контакты','Контакты']];
const navigation = () => nav.map(([url,label]) => `<a href="${url}"${url === path ? ' aria-current="page"' : ''}>${label}</a>`).join('');
const consent = 'Согласен на обработку персональных данных. <a href="/lombardych28-vitrina/политика" target="_blank">Политика</a> и <a href="/lombardych28-vitrina/условия" target="_blank">условия</a>';
let config;
let profile;
let collection = { favorites:[], list:[] };
let refreshCurrent;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const seenCards = new Set();
const observedCards = new Set();
const cardObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  let index = 0;
  for (const entry of entries) {
    const card = entry.target;
    if (!card.isConnected || entry.intersectionRatio >= .08) {
      cardObserver.unobserve(card);
      observedCards.delete(card);
      if (!card.isConnected) continue;
      if (reducedMotion.matches) delete card.dataset.reveal;
      else card.dataset.reveal = String(Math.min(index++,3));
      seenCards.add(card.dataset.item);
    }
  }
}, { threshold:.08 }) : null;
function watchCards() {
  if (!cardObserver) return;
  for (const card of observedCards) {
    if (card.isConnected && !reducedMotion.matches) continue;
    cardObserver.unobserve(card);
    observedCards.delete(card);
    delete card.dataset.reveal;
  }
  if (reducedMotion.matches) return;
  for (const card of main.querySelectorAll('.card[data-item]')) {
    if (seenCards.has(card.dataset.item) || observedCards.has(card)) continue;
    card.dataset.reveal = 'pending';
    observedCards.add(card);
    cardObserver.observe(card);
  }
}
reducedMotion.addEventListener?.('change', () => {
  if (reducedMotion.matches) {
    for (const card of main.querySelectorAll('.card[data-reveal]')) delete card.dataset.reveal;
  }
  watchCards();
});
main.addEventListener('animationend', event => {
  if (event.animationName === 'card-appear') delete event.target.dataset.reveal;
});
let path;
try { path = decodeURI(location.pathname).replace(/\/$/,'') || '/'; } catch { path = '/lombardych28-vitrina/страница-не-найдена'; }
const query = () => Object.fromEntries(new URLSearchParams(location.search));
const key = name => `l28-${name}`;
function read(name,fallback) {
  try { return JSON.parse(localStorage.getItem(key(name))) ?? fallback; } catch { return fallback; }
}
function write(name,value) {
  try { localStorage.setItem(key(name),JSON.stringify(value)); } catch {}
}
const guest = kind => {
  const raw = read(kind,[]);
  return Array.isArray(raw) ? raw.filter(x => x && typeof x.id === 'string').slice(0,kind === 'list' ? 5 : 100) : [];
};
const displayWa = msg => `https://wa.me/${String(config.whatsapp).replace(/\D/g,'')}${msg ? '?text=' + encodeURIComponent(msg) : ''}`;
const call = () => link('Позвонить',tel(config.phone));
const itemUrl = item => '/lombardych28-vitrina/товар/' + encodeURIComponent(item.id);
const compareLimit = 3;
const equipmentGroups = [
  ['Телефоны',/iphone|айфон|смартфон|^(?:мобильный )?телефон|\b(?:galaxy\s+[asmz]\d+|pixel\s*\d+|redmi\s+(?:note\s*)?\d+)\b/iu],
  ['Фотоаппараты',/фотоаппарат|фотокамер|зеркальн/iu],
  ['Компьютеры',/ноутбук|л[эе]птоп|макбук|macbook|компьютер/iu],
  ['Планшеты',/планшет|ipad|айпад/iu],
  ['Наушники',/наушник|гарнитур|airpods|аирподс/iu],
  ['Игровые приставки',/игровая приставка|игровая консоль|playstation|xbox|nintendo switch/iu],
];
function comparisonCategory(item) {
  const category = item.category || 'Прочее';
  if (/^(?:смартфоны|телефоны)$/iu.test(category)) return 'Телефоны';
  if (category !== 'Техника') return category;
  const title = (item.title || '').trim();
  if (/^(?:чехол|защитн|кабель|зарядн|аккумулятор|объектив|держател|ремешок|запчаст|геймпад|контроллер)/iu.test(title)) return 'Аксессуары';
  return equipmentGroups.find(([,pattern]) => pattern.test(title))?.[0] || category;
}
function savedComparison() {
  const ids = read('compare',[]);
  return Array.isArray(ids) ? [...new Set(ids.filter(id => typeof id === 'string' && /^[\da-f-]{36}$/i.test(id)))].slice(0,compareLimit) : [];
}
let compareIds = savedComparison();
const page = (title,content) => `<div class="wrap page"><h1>${e(title)}</h1>${content}</div>`;
const stage = (title,message,actions = '') => page(title,`<div class="flow content"><p>${e(message)}</p>${actions}</div>`);
const thumbnail = url => imageUrl(url).replace(/\.webp$/,'-small.webp');

function photo(item,small = true,priority = false) {
  const file = small ? thumbnail(item.photos?.[0]) : imageUrl(item.photos?.[0]);
  return `<div class="photo">${file ? `<img src="${e(file)}" alt="${e(item.title || '')}" loading="${priority?'eager':'lazy'}" width="480" height="480">` : icon('image')}</div>`;
}
const favoriteLabel = selected => selected ? 'В избранном' : 'В избранное';
function heart(item) {
  const selected = collection.favorites.some(x => x.id === item.id);
  return `<button class="btn heart" type="button" data-heart="${e(item.id)}" aria-pressed="${selected}"${selected ? ' title="Убрать из избранного"' : ''}>${icon('heart')}<span>${favoriteLabel(selected)}</span></button>`;
}
const comparisonLabel = selected => selected ? 'В сравнении' : 'Сравнить';
function compareButton(item) {
  const selected = compareIds.includes(item.id);
  return `<button class="btn compare-toggle" type="button" data-compare="${e(item.id)}" aria-label="${comparisonLabel(selected)}" aria-pressed="${selected}" title="${comparisonLabel(selected)}">${icon('compare')}<span>${comparisonLabel(selected)}</span></button>`;
}
function card(item,index = 5,showList = false) {
  const active = ['in_stock','reserved'].includes(item.status);
  const title = item.title || 'Товар недоступен';
  const body = `${photo(active ? item : { ...item,photos:[] },true,index < 4)}<div class="card-body">
    ${active ? `<p class="price">${cash(item.sale_price)}</p>` : ''}<h3 class="card-title">${e(title)}</h3>
    ${active ? `<p class="subtext">${e(conditions[item.condition] || '')}</p>` : ''}
    <span class="tag" data-availability="${e(item.status)}">${states[item.status] || 'Недоступен'}</span></div>`;
  return `<article class="card ${active ? '' : 'restricted'}" data-item="${e(item.id)}">
    ${active ? `<a class="card-link" href="${itemUrl(item)}">${body}</a>` : `<div class="card-static">${body}</div>`}
    <div class="card-actions">${heart(item)}${active ? compareButton(item) : ''}</div>
    ${showList ? `<div class="card-body">${active && item.status === 'in_stock' ? button('В список','soft',`data-add="${e(item.id)}"`) : ''}</div>` : ''}
  </article>`;
}
function grid(items,cls = '',showList = false) {
  return `<div class="grid ${cls}">${items.map((item,i) => card(item,i,showList)).join('')}</div>`;
}
function actionIcons() {
  return `<a class="icon desktop-shortcut" href="/lombardych28-vitrina/избранное" aria-label="Избранное">${icon('heart')}<span class="count" data-count="favorites" hidden></span></a>
    <a class="icon desktop-shortcut" href="/lombardych28-vitrina/сравнение" aria-label="Сравнение товаров">${icon('compare')}<span class="count" data-count="compare" hidden></span></a>
    <a class="icon desktop-shortcut" href="/lombardych28-vitrina/список" aria-label="Список для брони">${icon('list')}<span class="count" data-count="list" hidden></span></a>
    <a class="icon desktop-shortcut" href="/lombardych28-vitrina/кабинет" aria-label="Личный кабинет">${icon('user')}</a>`;
}
function chrome() {
  header.innerHTML = `<div class="wrap header-inner"><a class="logo" href="/lombardych28-vitrina/">Ломбардыч 28</a>
    <nav class="nav" aria-label="Основное меню">${navigation()}</nav>
    <div class="header-actions">${actionIcons()}<a class="icon mobile-search" href="/lombardych28-vitrina/поиск" aria-label="Поиск">${icon('search')}</a>
    <a class="contact" href="${tel(config.phone)}">${e(config.phone)}</a>
    <a class="btn primary header-cta" href="/lombardych28-vitrina/контакты">Связаться</a>
    <button class="icon mobile-menu" type="button" aria-label="Меню" aria-controls="mobile-nav" aria-expanded="false">${icon('menu')}</button></div>
    <nav class="mobile-nav" id="mobile-nav" aria-label="Основное меню" hidden>${navigation()}<a href="${tel(config.phone)}">${e(config.phone)}</a></nav></div>`;
  const menu = header.querySelector('.mobile-menu');
  const mobile = header.querySelector('.mobile-nav');
  function setMenu(open) {
    menu.setAttribute('aria-expanded',String(open));
    menu.innerHTML = icon(open ? 'close' : 'menu');
    mobile.hidden = !open;
  }
  menu.onclick = () => setMenu(mobile.hidden);
  document.addEventListener('keydown',event => { if (event.key === 'Escape' && !mobile.hidden) { setMenu(false); menu.focus(); } });
  const tabs = document.querySelector('#shop-tabs');
  const activeTab = path === '/lombardych28-vitrina' || path === '/lombardych28-vitrina/поиск' || path.startsWith('/lombardych28-vitrina/товар/') ? '/lombardych28-vitrina/каталог' : path;
  const tabLinks = [
    ['/lombardych28-vitrina/каталог','Каталог','grid',''],
    ['/lombardych28-vitrina/избранное','Избранное','heart','favorites'],
    ['/lombardych28-vitrina/сравнение','Сравнить','compare','compare'],
    ['/lombardych28-vitrina/список','Список','list','list'],
    ['/lombardych28-vitrina/кабинет','Профиль','user',''],
  ];
  tabs.innerHTML = tabLinks.map(([url,label,glyph,count]) => `<a href="${url}"${url === activeTab ? ' aria-current="location"' : ''}>
    <span class="shop-tab-icon">${icon(glyph)}${count ? `<span class="count" data-count="${count}" hidden></span>` : ''}</span>
    <span>${label}</span></a>`).join('');
  tabs.hidden = false;
  footer.innerHTML = `<div class="wrap footer-inner"><div class="flow"><a class="logo" href="/lombardych28-vitrina/">ЛОМБАРДЫЧ 28</a>
    <div class="subtext">${e(config.address)}<br>${e(config.hours)}<br><a href="${tel(config.phone)}">${e(config.phone)}</a></div></div>
    <nav class="footer-links" aria-label="Дополнительные ссылки">${navigation()}<a href="/lombardych28-vitrina/условия">Условия и правила</a><a href="/lombardych28-vitrina/политика">Политика обработки персональных данных</a><a href="#main">Наверх</a></nav></div>`;
  counts();
}
function counts() {
  for (const node of document.querySelectorAll('[data-count]')) {
    const n = node.dataset.count === 'compare' ? compareIds.length : collection[node.dataset.count].length;
    node.hidden = n === 0;
    node.textContent = n > 99 ? '99+' : String(n);
  }
}
function applyCollection() {
  counts();
  for (const node of document.querySelectorAll('[data-heart]')) {
    const present = collection.favorites.some(x => x.id === node.dataset.heart);
    node.setAttribute('aria-pressed',String(present));
    node.title = present ? 'Убрать из избранного' : '';
    node.querySelector('span').textContent = favoriteLabel(present);
  }
}
async function loadProfile() {
  ({profile} = await request('/session'));
  if (profile) {
    const pending = { favorites:guest('favorites').map(x => x.id), list:guest('list').map(x => x.id) };
    if (pending.favorites.length || pending.list.length) {
      await request('/cabinet/collection',pending);
      write('favorites',[]);
      write('list',[]);
    }
    collection = await request('/cabinet/collection');
  } else collection = { favorites:guest('favorites'), list:guest('list') };
  counts();
}
async function setCollection(kind,item,remove = false) {
  const id = item.id;
  if (profile) {
    await request('/cabinet/collection',remove ? { remove:{ id,kind } } : { [kind]:[id] });
    collection = await request('/cabinet/collection');
    if (!remove && kind === 'list' && !collection.list.some(x => x.id === id)) {
      throw new Error(collection.list.length >= 5 ? 'В списке можно держать не больше 5 позиций' : 'Товар уже недоступен для списка.');
    }
  } else {
    const items = collection[kind].filter(x => x.id !== id);
    if (!remove && items.length >= (kind === 'list' ? 5 : 100)) throw new Error(kind === 'list' ? 'В списке можно держать не больше 5 позиций' : 'В избранном можно хранить до 100 товаров.');
    if (!remove) items.push(item);
    collection[kind] = items;
    write(kind,items);
  }
  applyCollection();
  if (path === '/lombardych28-vitrina/список' || path === '/lombardych28-vitrina/избранное') await renderCollection(path === '/lombardych28-vitrina/список' ? 'list' : 'favorites');
}

let shown = new Map();
function remember(items) { for (const item of items) shown.set(item.id,item); }
const fetchComparisonItem = id => request('/item/' + encodeURIComponent(id) + '?check=1').then(result => result.item);
function updateComparisonControls() {
  counts();
  for (const node of main.querySelectorAll('.compare-toggle')) {
    const selected = compareIds.includes(node.dataset.compare);
    node.setAttribute('aria-pressed',String(selected));
    node.setAttribute('aria-label',comparisonLabel(selected));
    node.title = comparisonLabel(selected);
    node.querySelector('span').textContent = comparisonLabel(selected);
  }
}
let changingComparison = false;
async function toggleComparison(node) {
  if (changingComparison) return;
  const id = node.dataset.compare;
  const selected = compareIds.includes(id);
  if (!selected) {
    const item = shown.get(id);
    if (!item) return;
    if (compareIds.length >= compareLimit) return notify('Можно сравнить до трёх товаров. Уберите один в разделе «Сравнение».');
    const category = comparisonCategory(item);
    changingComparison = true;
    node.disabled = true;
    try {
      const existing = await Promise.all(compareIds.map(saved => shown.get(saved) || fetchComparisonItem(saved)));
      remember(existing.filter(Boolean));
      const mismatch = existing.find(saved => saved && comparisonCategory(saved) !== category);
      if (mismatch) return notify(`Сравнивать можно товары одной категории. Уже выбрана категория «${comparisonCategory(mismatch)}».`);
    } catch (err) { return notify(errorText(err)); }
    finally { changingComparison = false; node.disabled = false; }
  }
  compareIds = selected ? compareIds.filter(item => item !== id) : [...compareIds,id];
  write('compare',compareIds);
  updateComparisonControls();
  if (path === '/lombardych28-vitrina/сравнение') {
    renderComparison();
    (main.querySelector('[data-compare]') || main.querySelector('a'))?.focus();
  } else notify(selected ? 'Товар убран из сравнения.' : 'Товар добавлен в сравнение.');
}
main.addEventListener('click',async event => {
  const node = event.target.closest('button');
  if (node?.dataset.compare) return toggleComparison(node);
  if (!node || !node.matches('[data-heart],[data-add],[data-remove]')) return;
  const kind = node.dataset.heart ? 'favorites' : 'list';
  const id = node.dataset.heart || node.dataset.add || node.dataset.remove;
  const item = shown.get(id) || collection[kind].find(x => x.id === id);
  if (!item) return;
  const remove = Boolean(node.dataset.remove) || (kind === 'favorites' && collection.favorites.some(x => x.id === id));
  if (!remove && collection[kind].some(x => x.id === id)) return notify('Товар уже в списке для брони.');
  node.disabled = true;
  try { await setCollection(kind,item,remove); if (!remove && kind === 'list') notify('Товар добавлен в список для брони.'); }
  catch (err) { notify(errorText(err)); }
  finally { node.disabled = false; }
});
window.addEventListener('storage',event => {
  if (!profile && [key('favorites'),key('list')].includes(event.key)) {
    collection = { favorites:guest('favorites'), list:guest('list') };
    applyCollection();
  }
});

function contactBlock() {
  const telegram = /^https:\/\/t\.me\/[A-Za-z0-9_]+$/.test(config.telegram) ? link('Telegram',config.telegram) : '';
  return `<div class="flow"><p><strong>${e(config.address)}</strong><br>${e(config.hours)}</p>
    <p><a href="${tel(config.phone)}">${e(config.phone)}</a></p>
    <div class="actions">${link('Построить маршрут',config.maps,'primary')}${link('WhatsApp',displayWa())}${telegram}</div></div>`;
}
function searchForm(value = '') {
  return `<form class="search-form" role="search" action="/lombardych28-vitrina/поиск">
    <label><span class="skip">Поиск по ассортименту</span><input name="q" type="search" aria-label="Поиск по ассортименту" placeholder="Телефон, инструмент, часы…" maxlength="120" value="${e(value)}" autocomplete="off"></label>
    <button class="search-submit" type="submit" aria-label="Найти">${icon('search')}<span>Найти</span></button></form>`;
}

async function home() {
  const endpoint = '/catalog?size=24';
  const listing = await request(endpoint);
  const feed = items => items.length ? grid(items.slice(0,16),'home-grid market-grid') : empty('Пока нет товаров','Уточнить ассортимент можно по телефону.',call());
  remember(listing.items);
  main.innerHTML = `<div class="wrap market-home">
    <div class="market-heading"><h1>Товары в магазине</h1><a href="/lombardych28-vitrina/контакты" class="market-pickup">${icon('pin')} Самовывоз в Благовещенске</a></div>
    ${searchForm()}
    <section aria-labelledby="arrivals-title">
      <div class="section-head arrivals-head"><h2 id="arrivals-title">Новые поступления</h2><a class="section-link" href="/lombardych28-vitrina/каталог?status=in_stock">В наличии</a></div>
      <div id="new-items">${feed(listing.items)}</div>
      <div class="market-more" ${listing.count > 16 ? '' : 'hidden'}><a class="btn soft" href="/lombardych28-vitrina/каталог">Весь каталог</a></div>
    </section></div>
    <section class="wrap section split"><div class="flow"><h2>Скупка и оценка</h2>${link('Узнать условия','/lombardych28-vitrina/скупка','primary')}</div>
    <ul class="benefits"><li>${icon('check')}Оценка в магазине</li><li>${icon('check')}Решение в день обращения</li><li>${icon('check')}Цена по результатам оценки</li></ul></section>
    <section class="wrap section rule-top split"><h2>Наш адрес</h2>${contactBlock()}</section>`;
  let last = JSON.stringify(listing);
  refreshCurrent = async () => {
    const fresh = await request(endpoint);
    const signature = JSON.stringify(fresh);
    if (signature === last) return;
    last = signature;
    remember(fresh.items);
    main.querySelector('#new-items').innerHTML = feed(fresh.items);
    main.querySelector('.market-more').hidden = fresh.count <= 16;
    watchCards();
  };
}

function options(name,label,choices,current) {
  return `<fieldset class="filter-section" data-filter="${name}"><legend>${label}</legend>
    <label class="filter-option"><input type="radio" name="${name}" value="" ${!current ? 'checked' : ''}> Все</label>
    ${choices.map(([value,text]) => `<label class="filter-option"><input type="radio" name="${name}" value="${e(value)}" ${current === value ? 'checked' : ''}> ${e(text)}</label>`).join('')}</fieldset>`;
}
function filterForm(filters,result) {
  return `<form class="filters" data-filters>
    ${options('category','Категория',result.categories.map(x => [x.name,`${x.name} (${x.count})`]),filters.category)}
    <fieldset class="filter-section" data-filter="price"><legend>Цена, ₽</legend><div class="pair">
      ${field('От','min','number','min="0" step="1"',filters.min)}${field('До','max','number','min="0" step="1"',filters.max)}</div></fieldset>
    ${options('condition','Состояние',[['new','Новое'],['used','Б/у']],filters.condition)}
    ${options('brand','Бренд',result.brands.map(x => [x.name,x.name]),filters.brand)}
    ${options('status','Наличие',[['in_stock','В наличии'],['reserved','Забронировано']],filters.status)}
    ${errorBox}<div class="actions"><button class="btn primary" type="submit">Применить</button>${button('Сбросить фильтры','soft','data-reset')}</div>
  </form>`;
}
async function catalog() {
  main.classList.add('market-catalog');
  let filters = query();
  let view = read('view','grid') === 'list' ? 'list' : 'grid';
  let result;
  let generation = 0;
  let activeRequest;
  let debounce;
  let signature = '';
  main.innerHTML = page(path === '/lombardych28-vitrina/поиск' ? 'Поиск' : 'Каталог',`<div class="catalog-shell">${searchForm(filters.q)}
    <div class="catalog"><aside class="filters-inline" aria-label="Фильтры"></aside>
    <div class="stack"><div class="catalog-top">
    <div class="catalog-tools">
    <button type="button" class="btn soft catalog-mobile" data-filter-open="all">${icon('filter')}<span>Фильтры</span></button>
    <div class="sort"><select class="select-plain" aria-label="Сортировка" id="sort">
    <option value="new">Сначала новые</option><option value="cheap">Дешевле</option><option value="expensive">Дороже</option></select></div>
    <div class="views"><button type="button" class="icon view" data-view="grid" aria-label="Сетка">${icon('grid')}</button>
    <button type="button" class="icon view" data-view="list" aria-label="Список">${icon('list')}</button></div></div>
    <strong id="found" aria-live="polite" tabindex="-1"></strong></div>
    <div id="results" aria-busy="true"><p class="loading">Загрузка…</p></div></div></div></div>`);
  const results = main.querySelector('#results');
  const search = main.querySelector('.search-form');
  const sort = main.querySelector('#sort');
  const sidebar = main.querySelector('aside');
  sort.value = filters.sort || 'new';
  function paint() {
    main.querySelector('#found').textContent = `Найдено: ${result.count}`;
    const filterCount = ['category','status','condition','brand','min','max'].filter(key=>filters[key]).length;
    main.querySelector('[data-filter-open] span').textContent = filterCount ? `Фильтры · ${filterCount}` : 'Фильтры';
    main.querySelectorAll('[data-view]').forEach(el => el.setAttribute('aria-pressed',String(el.dataset.view === view)));
    const pageNo = Number(filters.page || 1);
    const limit = Math.ceil(result.count / result.size);
    results.innerHTML = result.items.length ? grid(result.items,view === 'list' ? 'market-grid list-view' : 'market-grid') :
      empty('По запросу ничего не найдено','Попробуйте другое название или позвоните нам.',call());
    if (limit > 1) results.insertAdjacentHTML('beforeend',`<nav class="pager" aria-label="Страницы каталога">
      ${pageNo > 1 ? button('Назад','soft',`data-page="${pageNo-1}"`) : ''}
      <span>Страница ${pageNo} из ${limit}</span>${pageNo < limit ? button('Далее','soft',`data-page="${pageNo+1}"`) : ''}</nav>`);
    watchCards();
  }
  function bindFilters(root) {
    const form = root.querySelector('[data-filters]');
    submit(form,async data => {
      if (data.get('min') && data.get('max') && Number(data.get('min')) > Number(data.get('max'))) throw new Error('Проверьте диапазон цены.');
      filters = { ...filters,...Object.fromEntries(data),page:'' };
      if (root !== sidebar) closeModal();
      await load(true);
    });
    form.querySelector('[data-reset]').onclick = async () => {
      filters = { q:filters.q,sort:filters.sort };
      if (root !== sidebar) closeModal();
      await load(true);
    };
  }
  async function load(setUrl = false,quiet = false) {
    if (quiet && (activeRequest || sidebar.contains(document.activeElement) || document.querySelector('dialog[open]'))) return;
    const serial = ++generation;
    activeRequest?.abort();
    activeRequest = new AbortController();
    const args = searchParams(filters);
    if (setUrl) history.replaceState(null,'',location.pathname + (args ? '?' + args : ''));
    if (!quiet) results.setAttribute('aria-busy','true');
    try {
      const response = await request('/catalog?' + args,undefined,'GET',activeRequest.signal);
      if (serial !== generation) return;
      const updated = JSON.stringify(response);
      if (quiet && updated === signature) return;
      signature = updated;
      result = response;
      remember(result.items);
      sidebar.innerHTML = filterForm(filters,result);
      bindFilters(sidebar);
      paint();
    } catch (err) {
      if (err.name !== 'AbortError' && !quiet) results.innerHTML = empty('Не удалось загрузить каталог',errorText(err),button('Повторить','soft','data-reload'));
    } finally {
      if (serial === generation) { activeRequest = undefined; results.removeAttribute('aria-busy'); }
    }
  }
  function find() {
    clearTimeout(debounce);
    filters = { ...filters,q:search.q.value.trim(),page:'' };
    void load(true);
  }
  search.onsubmit = event => { event.preventDefault(); find(); };
  search.q.oninput = () => { clearTimeout(debounce); debounce = setTimeout(find,300); };
  sort.onchange = () => { filters = { ...filters,sort:sort.value,page:'' }; void load(true); };
  main.addEventListener('click',event => {
    const el = event.target.closest('button');
    if (!el) return;
    if (el.dataset.filterOpen && result) bindFilters(modal('Фильтры',filterForm(filters,result)));
    if (el.dataset.view && result) { view = el.dataset.view; write('view',view); paint(); }
    if (el.dataset.page) {
      filters.page = el.dataset.page;
      void load(true).then(() => {
        main.querySelector('#found').focus({ preventScroll:true });
        main.querySelector('.catalog-top').scrollIntoView({ block:'start' });
      });
    }
    if (el.hasAttribute('data-reload')) void load();
  });
  refreshCurrent = () => load(false,true);
  await load();
}

function phoneMode(form) {
  const field = form.querySelector('[name=contact]');
  if (!field || !form.method) return;
  const mode = form.querySelector('[name=method]');
  const update = () => {
    field.closest('label').hidden = mode.value === 'telegram';
    field.required = mode.value !== 'telegram';
  };
  field.onfocus = () => { if (!field.value) field.value = '+7 '; };
  field.oninput = () => {
    const digits = field.value.replace(/\D/g,'');
    if (!digits) return;
    const rest = (/^[78]/.test(digits) ? digits.slice(1) : digits).slice(0,10);
    field.value = '+7' + (rest.length ? ' (' + rest.slice(0,3) : '') + (rest.length >= 3 ? ')' : '') +
      (rest.length > 3 ? ' ' + rest.slice(3,6) : '') + (rest.length > 6 ? '-' + rest.slice(6,8) : '') + (rest.length > 8 ? '-' + rest.slice(8,10) : '');
  };
  mode.onchange = update;
  update();
}
function contactFields() {
  return `${select('Способ связи','method',[['phone','Телефон'],...(profile?.telegram ? [['telegram','Telegram']] : [])])}
    ${field('Телефон','contact','tel','required maxlength="18" autocomplete="tel" inputmode="tel" placeholder="+7 (___) ___-__-__"')}
    ${!profile?.telegram && config.botReady ? '<p class="subtext">Для связи через Telegram <a href="/lombardych28-vitrina/кабинет">привяжите аккаунт в кабинете</a>.</p>' : ''}`;
}
function bookings(items) {
  if (config.preview) {
    modal('Бронирование недоступно', '<p>В этой версии можно посмотреть товары и добавить их в список на этом устройстве.</p>');
    return;
  }
  const dialog = modal(items.length === 1 ? 'Забронировать товар' : 'Забронировать товары',`<form class="form-grid">
    <p class="subtext">Самовывоз из магазина. Бронь действует 24 часа.</p>
    ${field('Имя','name','text','required maxlength="120" autocomplete="given-name"',profile?.name)}
    ${contactFields()}${area('Комментарий','comment','maxlength="1000"')}
    ${check(consent,'consent',true)}
    ${profile?.telegram ? check('Согласен получить напоминание о брони в Telegram','notifications') : ''}
    ${errorBox}<button class="btn primary" type="submit">Забронировать</button></form>`);
  const form = dialog.querySelector('form');
  phoneMode(form);
  submit(form,async data => {
    const values = Object.fromEntries(data);
    const outcome = await request('/reservations',{ ...values,items:items.map(x => x.id),consent:data.has('consent'),notifications:data.has('notifications'),grouped:path==='/lombardych28-vitrina/список' })
      .catch(err => { if (err.status === 409 && err.data?.unavailable) return err.data; throw err; });
    if (!profile) {
      const booked = new Set(outcome.booked.map(r => r.item_id));
      collection.list = collection.list.filter(item => !booked.has(item.id));
      write('list',collection.list);
    } else collection = await request('/cabinet/collection');
    counts();
    if (refreshCurrent) await refreshCurrent().catch(() => {});
    if (path === '/lombardych28-vitrina/список') await renderCollection('list');
    const details = outcome.booked.map(r => `Бронь №${r.number}, ${r.item_title}. Ждём вас до ${date(r.reserved_until)}. ${config.address}.`).join('\n');
    const summary = modal(outcome.booked.length ? 'Заявка отправлена' : 'Товары недоступны',`<div class="flow">
      ${outcome.booked.map(r => `<div class="panel"><strong>Бронь №${e(r.number)}</strong><p>${e(r.item_title)}</p><p>Ждём вас в магазине до ${e(date(r.reserved_until))}.</p></div>`).join('')}
      ${outcome.unavailable.length ? `<p><strong>Недоступны</strong></p><ul>${outcome.unavailable.map(({id,title}) => `<li>${e(title || items.find(x => x.id === id)?.title || 'Товар недоступен')}</li>`).join('')}</ul>` : ''}
      ${outcome.booked.length ? `<p>${e(config.address)}<br>Оплата при получении в магазине</p><div class="actions">${button('Скопировать детали','soft','data-copy')}${link('Написать в WhatsApp',displayWa(details))}</div>` : ''}
    </div>`);
    const copy = summary.querySelector('[data-copy]');
    if (copy) copy.onclick = async () => { try { await navigator.clipboard.writeText(details); notify('Детали скопированы.'); } catch { notify('Браузер не разрешил копирование.'); } };
  });
}

function alertForm(item,kind) {
  if (config.preview) {
    modal('Уведомления недоступны', '<p>Подписка на изменение цены и наличие появится после подключения магазина.</p>');
    return;
  }
  if (!profile?.telegram) return void modal('Уведомления в Telegram',`<div class="flow"><p>Привяжите Telegram в кабинете, чтобы получить уведомление.</p>${link('Открыть кабинет','/lombardych28-vitrina/кабинет','primary')}</div>`);
  const title = kind === 'price' ? 'Сообщить о снижении цены' : 'Сообщить, если освободится';
  const node = modal(title,`<form class="form-grid"><p>${e(item.title)}</p>
    ${kind === 'price' ? field('Цена, при которой сообщить (необязательно)','target','number','min="1" step="1"') : ''}
    ${check('Согласен получить это уведомление в Telegram. <a href="/lombardych28-vitrina/политика" target="_blank">Политика</a>','consent',true)}
    ${errorBox}<button class="btn primary" type="submit">Подписаться</button></form>`);
  submit(node.querySelector('form'),async data => {
    await request('/cabinet/alerts',{ item:item.id,kind,target:data.get('target') || undefined,consent:data.has('consent') });
    closeModal();
    notify('Подписка оформлена.');
  });
}
async function product() {
  const id = path.split('/').at(-1);
  let last;
  function unavailable() {
    if (last === 'unavailable') return;
    last = 'unavailable';
    main.innerHTML = stage('Товар уже продан','Посмотрите другие позиции в каталоге.',link('Смотреть похожие','/lombardych28-vitrina/каталог','primary'));
  }
  const show = async () => {
    let response;
    try { response = await request('/item/' + encodeURIComponent(id) + '?check=1'); }
    catch (err) {
      if (err.status === 404 || err.status === 400) return unavailable();
      throw err;
    }
    if (response.unavailable) return unavailable();
    const signature = JSON.stringify(response);
    if (last === signature) return;
    last = signature;
    const { item,similar } = response;
    remember([item,...similar]);
    main.innerHTML = `<div class="wrap page"><div class="breadcrumbs"><a href="/lombardych28-vitrina/каталог">Каталог</a> / <a href="/lombardych28-vitrina/каталог?${e(searchParams({category:item.category}))}">${e(item.category)}</a></div>
      <div class="details"><div class="gallery stack">${photo(item,false,true)}
        ${item.photos.length > 1 ? `<div class="gallery-thumbs">${item.photos.map((src,i) => `<button class="icon" type="button" data-photo="${e(imageUrl(src))}" aria-pressed="${i===0}" aria-label="Фото ${i+1}"><img src="${e(thumbnail(src))}" alt=""></button>`).join('')}</div>` : ''}</div>
      <div class="flow product-info"><div class="row"><span class="tag" data-availability="${e(item.status)}">${states[item.status]}</span>${compareButton(item)}</div>
      <h1 class="product-name">${e(item.title)}</h1><p class="price">${cash(item.sale_price)}</p><p class="subtext">${e(conditions[item.condition])}</p>
      <div class="actions product-buy">${item.status === 'in_stock' ? button('Забронировать','primary','data-book') + button('Добавить в список','soft',`data-add="${e(item.id)}"`) :
        button('Сообщить, если освободится','primary','data-alert="available"')}</div>
      <p class="product-pickup">${icon('pin')}<span><strong>Самовывоз</strong><br>${e(config.address)}<br><small>Оплата при получении</small></span></p>
      <dl class="detail-specs"><div><dt>Бренд</dt><dd>${e(item.brand)}</dd></div><div><dt>Модель</dt><dd>${e(item.model)}</dd></div>
      </dl><p class="description">${e(item.description)}</p>
      <div class="actions">${heart(item)}${call()}${link('Написать в WhatsApp',displayWa(`Здравствуйте! Интересует «${item.title}» — ${location.origin}${itemUrl(item)}`))}</div>
      ${button('Сообщить о снижении цены','text','data-alert="price"')}</div></div>
    ${similar.length ? `<section class="section"><div class="section-head"><h2>Похожие товары</h2></div>${grid(similar,'home-grid')}</section>` : ''}</div>`;
    watchCards();
    main.querySelector('[data-book]')?.addEventListener('click',() => bookings([item]));
    main.querySelectorAll('[data-alert]').forEach(x => { x.onclick = () => alertForm(item,x.dataset.alert); });
    const gallery = main.querySelector('.gallery');
    gallery.querySelectorAll('[data-photo]').forEach(x => { x.onclick = () => {
      gallery.querySelector('.photo img').src = x.dataset.photo;
      gallery.querySelectorAll('[data-photo]').forEach(y => y.setAttribute('aria-pressed',String(y===x)));
    }; });
  };
  refreshCurrent = show;
  await show();
}

let comparisonItems = new Map();
const removeComparisonButton = item => `<button class="btn text compare-remove" type="button" data-compare="${e(item.id)}" aria-label="Убрать из сравнения: ${e(item.title)}">${icon('close')}<span>Убрать</span></button>`;
function renderComparison() {
  if (!compareIds.length) {
    main.innerHTML = stage('Сравнение товаров','Нажмите «Сравнить» на карточках. Можно сопоставить до трёх товаров одной категории.',link('Открыть каталог','/lombardych28-vitrina/каталог','primary'));
    return;
  }
  const first = compareIds.map(id => comparisonItems.get(id)).find(Boolean);
  const category = first && comparisonCategory(first);
  const items = [];
  const excluded = [];
  for (const id of compareIds) {
    const item = comparisonItems.get(id);
    if (item && comparisonCategory(item) === category) items.push(item);
    else excluded.push(item || {id,title:'Товар недоступен'});
  }
  const fields = [
    ['Цена',item => item.sale_price == null ? '' : cash(item.sale_price)],
    ['Наличие',item => states[item.status]],
    ['Состояние',item => conditions[item.condition]],
    ['Категория',comparisonCategory],
    ['Бренд',item => item.brand],
    ['Модель',item => item.model],
    ['Описание',item => item.description],
  ];
  const columns = items.map(item => `<th scope="col"><div class="compare-product">
    <a class="compare-item" href="${itemUrl(item)}">${photo({ ...item,title:'' })}<span>${e(item.title)}</span></a>
    ${removeComparisonButton(item)}
    </div></th>`).join('');
  const rows = fields.map(([name,value]) => `<tr><th scope="row">${name}</th>${items.map(item => `<td>${e(value(item) || '—')}</td>`).join('')}</tr>`).join('');
  main.innerHTML = page('Сравнение товаров',`<div class="compare-content">
    <div>${link('Добавить товары','/lombardych28-vitrina/каталог','soft')}</div>
    ${items.length === compareLimit ? '<p class="compare-scroll-hint">Прокрутите таблицу в сторону, чтобы увидеть все товары.</p>' : ''}
    ${items.length ? `<div class="table-scroll compare-table" role="region" aria-label="Сравнение товаров" tabindex="0">
      <table><thead><tr><th scope="col">Товар</th>${columns}</tr></thead><tbody>${rows}</tbody></table>
    </div>` : ''}
    ${excluded.length ? `<div class="panel flow"><h2>Вне сравнения</h2><p>Здесь товары другой категории и позиции, которые больше недоступны.</p>${excluded.map(item => `<div class="row"><span class="product-name">${e(item.title)}</span>${removeComparisonButton(item)}</div>`).join('')}</div>` : ''}</div>`);
}
async function openComparison() {
  if (compareIds.length) {
    main.innerHTML = stage('Сравнение товаров','Загружаем данные товаров…');
    const items = await Promise.all(compareIds.map(fetchComparisonItem));
    comparisonItems = new Map(items.filter(Boolean).map(item => [item.id,item]));
  }
  renderComparison();
}

async function renderCollection(kind) {
  if (profile) collection = await request('/cabinet/collection');
  else if (collection[kind].length) {
    const result = await request('/collection/status',{ids:collection[kind].map(x => x.id)});
    const map = new Map(result.items.map(x => [x.id,x]));
    collection[kind] = collection[kind].filter(x => kind !== 'favorites' || map.get(x.id)?.keep !== false)
      .map(x => ({ ...x,status:map.get(x.id)?.status || 'unavailable',sale_price:map.get(x.id)?.sale_price ?? x.sale_price }));
    write(kind,collection[kind]);
  }
  const items = collection[kind];
  remember(items);
  counts();
  if (kind === 'favorites') {
    main.innerHTML = page('Избранное',items.length ? grid(items,'home-grid',true) : empty('Здесь пока пусто','Сохраняйте понравившиеся вещи из каталога.',link('Открыть каталог','/lombardych28-vitrina/каталог','primary')));
    watchCards();
    return;
  }
  const active = items.filter(x => x.status === 'in_stock');
  const total = active.reduce((sum,x) => sum + Number(x.sale_price || 0),0);
  const records = items.map(item => `<article class="panel row"><div class="record">${photo(['in_stock','reserved'].includes(item.status) ? item : { ...item,photos:[] })}<div>
    ${['in_stock','reserved'].includes(item.status) ? `<a class="product-name" href="${itemUrl(item)}"><strong>${e(item.title)}</strong></a>` : `<strong class="product-name">${e(item.title || 'Товар недоступен')}</strong>`}
    <p class="subtext">${item.status === 'in_stock' ? `<span class="product-amount">${cash(item.sale_price)}</span>` : 'Недоступен для брони'}</p></div></div>
    ${button('Убрать','soft',`data-remove="${e(item.id)}"`)}</article>`).join('');
  main.innerHTML = page('Список для брони',items.length ? `<div class="content stack">${records}<div class="rule-top panel flow">
    <p><strong class="product-amount">${cash(total)}</strong> · для информации, оплата в магазине</p><p class="subtext">Бронь действует 24 часа.</p>
    ${active.length ? button('Забронировать всё','primary','data-all') : link('Открыть каталог','/lombardych28-vitrina/каталог','primary')}</div></div>` :
    empty('Список пока пуст','Добавьте до пяти товаров, чтобы забронировать их одним списком.',link('Открыть каталог','/lombardych28-vitrina/каталог','primary')));
  main.querySelector('[data-all]')?.addEventListener('click',() => bookings(items));
}

function evaluation(title) {
  const purchase = title === 'Скупка';
  main.innerHTML = page(title,`<div class="content wide-flow">
    <p class="lead">${purchase ? 'Принимаем технику, инструменты, украшения, часы, одежду и другие вещи.' :
      'Оставьте заявку, чтобы обсудить оценку вещи. Окончательную оценку проводим в магазине.'}</p>
    <section class="flow"><h2>Как проходит оценка</h2><ol>
      <li>Укажите, какую вещь хотите оценить, и оставьте контакт.</li>
      <li>Принесите вещь, комплектные принадлежности и имеющиеся документы.</li>
      <li>Специалист осмотрит вещь и назовёт цену в день обращения.</li></ol>
      <p>${e(config.address)} · ${e(config.hours)}</p>${button('Оценить изделие','primary','data-assessment')}</section></div>`);
  main.querySelector('[data-assessment]').onclick = () => {
    if (config.preview) {
      modal('Заявки на оценку недоступны', '<p>Здесь можно ознакомиться с условиями оценки в магазине.</p>');
      return;
    }
    const dialog = modal('Оценка в магазине',`<form class="form-grid">
      ${select('Категория','category',config.categories.map(x => [x,x]),config.categories[0] || '')}
      <div class="pair">${field('Бренд','brand','text','required maxlength="120"')}${field('Модель','model','text','required maxlength="120"')}</div>
      ${select('Состояние','condition',Object.entries(conditions),'used')}
      ${field('Фотографии','photos','file','multiple accept="image/jpeg,image/png,image/webp,image/heif,image/heic"')}
      ${contactFields()}${area('Комментарий','comment','maxlength="1000"')}${check(consent,'consent',true)}
      ${errorBox}<button class="btn primary" type="submit">Отправить заявку</button></form>`);
    const form = dialog.querySelector('form');
    phoneMode(form);
    submit(form,async data => {
      data.set('source',purchase ? 'purchase' : 'assessment');
      await request('/assessment',data);
      modal('Заявка отправлена',`<div class="flow"><p>Свяжемся с вами по указанному контакту.</p><p>${e(config.address)}</p></div>`);
    });
  };
}

function terms() {
  const faq = [
    ['Как забронировать товар?','Откройте карточку товара и заполните форму. Несколько товаров можно добавить в список и отправить одной заявкой.'],
    ['Сколько держится бронь?','24 часа. Точный срок указан в подтверждении и в личном кабинете.'],
    ['Можно посмотреть товар вживую?','Да. Приходите в магазин в рабочее время. Перед визитом можно уточнить наличие по телефону.'],
    ['Как проходит оценка?','Специалист осматривает вещь в магазине, проверяет состояние и комплектность, затем сообщает цену.'],
    ['Как продать вещь магазину?','Принесите её на оценку. После осмотра сотрудник сообщит условия приёма.'],
    ['Есть ли гарантия?','Уточните гарантийный срок и комплект документов у сотрудника до оплаты. Права при обнаружении неоговорённых недостатков определяются законом о защите прав потребителей.'],
    ['Как вернуть товар или деньги?','Обратитесь в магазин с товаром и подтверждением покупки. Сообщите о недостатке и укажите ваше требование. Сроки и условия зависят от товара, обстоятельств покупки и применимых норм закона.'],
    ['Как отказаться от уведомлений?','Нажмите ссылку в сообщении или отмените подписку в личном кабинете.'],
  ];
  main.innerHTML = page('Условия и правила',`<div class="content wide-flow"><section class="flow"><h2>Что важно знать</h2>
    <p>Самовывоз из магазина. Бронь действует 24 часа. Оплата при получении. В карточке указано состояние вещи. Перед оплатой можно осмотреть товар.</p>
    <p>Если обнаружился недостаток, о котором вам не сообщили до покупки, обратитесь в магазин. Порядок рассмотрения требований зависит от категории товара и требований закона.</p>
    <p><a href="https://zpp.rospotrebnadzor.ru/npa/federal/192115">Закон о защите прав потребителей</a></p></section>
    <section class="flow"><h2>Частые вопросы</h2><div>${faq.map(([q,a]) => `<details><summary>${e(q)}</summary><p>${e(a)}</p></details>`).join('')}</div></section></div>`);
}
function privacy() {
  main.innerHTML = page('Политика обработки персональных данных',`<div class="content wide-flow">
    <section class="flow"><h2>Оператор</h2><p>${e(config.operator || config.name)} · ${e(config.address)}. ${config.privacyEmail ?
      `<a href="mailto:${e(config.privacyEmail)}">${e(config.privacyEmail)}</a>` : `<a href="${tel(config.phone)}">${e(config.phone)}</a>`}</p></section>
    <section class="flow"><h2>Какие данные обрабатываются</h2><p>Имя, телефон, e-mail или идентификатор Telegram, сведения о бронях, избранном и подписках, комментарии и фотографии из заявки на оценку. Для входа используются технические данные сессии. В гостевом режиме браузер хранит избранное и список на устройстве.</p></section>
    <section class="flow"><h2>Для чего и на какой срок</h2><p>Данные используются для входа, связи по заявке, бронирования и учёта выдачи товара. Профиль хранится до удаления аккаунта. Сведения для входа по одноразовому коду удаляются через сутки, сессия клиента действует 30 дней. Контакты в завершённых бронях, продажах и заявках очищаются через 90 дней от создания записи. Уведомления отправляются по отдельному согласию до отправки сообщения или отказа.</p></section>
    <section class="flow"><h2>Хранение и сервисы связи</h2><p>Магазин использует базу данных для ведения профилей и заявок. При выборе входа или уведомлений через Telegram обмен сообщениями проходит через Telegram. Почтовый сервис доставляет одноразовые коды. WhatsApp открывается по отдельной ссылке по вашему выбору.</p></section>
    <section class="flow"><h2>Ваши права</h2><p>Вы можете запросить сведения об обработке, исправление или удаление данных, отозвать согласие и отказаться от уведомлений. Направьте запрос оператору по контактам выше или удалите аккаунт из кабинета. Брони, необходимые для учёта, сохраняются в обезличенном виде.</p></section></div>`);
}

async function telegramLogin(button,container,done) {
  const popup = window.open('about:blank','_blank');
  if (popup) popup.opener = null;
  button.disabled = true;
  const hint = container.querySelector('[data-telegram-hint]');
  let forwarded = false;
  try {
    const { url,key } = await request('/auth/telegram/start',{});
    if (popup) { popup.location.href = url; forwarded = true; }
    hint.innerHTML = `Откройте <a href="${e(url)}" target="_blank" rel="noopener noreferrer">бота</a>, нажмите «Старт» и вернитесь на эту страницу. Не пересылайте ссылку входа.`;
    for (let count = 0; count < 145; count++) {
      await new Promise(resolve => setTimeout(resolve,2000));
      if (!container.isConnected) return;
      const response = await request('/auth/telegram/finish',{key});
      if (!response.waiting) { await done(); return; }
    }
    hint.textContent = 'Ссылка истекла. Начните вход ещё раз.';
  } catch (err) {
    if (popup && !forwarded) popup.close();
    hint.textContent = errorText(err);
  } finally { button.disabled = false; }
}
function emailForm() {
  return `<form class="form-grid" data-email>${field('Ваш e-mail','email','email','required maxlength="254" autocomplete="email"')}
    <div data-code hidden>${field('Код из письма','code','text','maxlength="6" pattern="[0-9]{6}" inputmode="numeric" autocomplete="one-time-code"')}</div>
    ${errorBox}<div class="actions"><button class="btn primary" type="submit">Получить код</button>${button('Другой адрес','text','data-reset hidden')}</div></form>`;
}
function wireEmail(root,done) {
  const form = root.querySelector('[data-email]');
  if (!form) return;
  const btn = form.querySelector('[type=submit]');
  const code = form.querySelector('[data-code]');
  const clear = form.querySelector('[data-reset]');
  clear.onclick = () => {
    code.hidden = clear.hidden = true;
    form.code.required = false;
    form.code.value = '';
    form.email.readOnly = false;
    btn.textContent = 'Получить код';
    form.email.focus();
  };
  submit(form,async data => {
    if (!code.hidden) {
      await request('/auth/email/verify',{email:data.get('email'),code:data.get('code')});
      await done();
      return;
    }
    await request('/auth/email/send',{email:data.get('email')});
    code.hidden = clear.hidden = false;
    form.email.readOnly = true;
    form.code.required = true;
    btn.textContent = 'Подтвердить код';
    form.code.focus();
  });
}

async function cabinet() {
  const done = async () => { await loadProfile(); await cabinet(); };
  if (!profile) {
    main.innerHTML = page('Личный кабинет',`<div class="stack content">
      ${config.botReady ? `<div class="panel flow" data-telegram>${button('Подтвердить через Telegram','primary','data-tg')}<p class="subtext" data-telegram-hint aria-live="polite"></p></div>` : ''}
      ${config.mailReady ? `<div class="panel flow"><h2>Вход по e-mail</h2>${emailForm()}</div>` : ''}
      ${!config.botReady && !config.mailReady ? empty('Вход пока недоступен','По вопросам брони свяжитесь с магазином.',call()) : ''}</div>`);
    const tg = main.querySelector('[data-tg]');
    if (tg) tg.onclick = () => telegramLogin(tg,tg.closest('[data-telegram]'),done);
    wireEmail(main,done);
    return;
  }
  const [bookings,alerts] = await Promise.all([request('/cabinet/reservations'),request('/cabinet/alerts')]);
  const active = bookings.list.filter(r => ['active','confirmed'].includes(r.status));
  const past = bookings.list.filter(r => !active.includes(r));
  const orders = past.filter(r => r.status === 'completed');
  const tabs = [['брони','Мои брони'],['подписки','Подписки'],['покупки','История покупок'],['профиль','Профиль']];
  const tab = tabs.some(([id]) => id === query().раздел) ? query().раздел : 'брони';
  const record = r => `<article class="panel record">${photo({title:r.item_title,photos:[r.item_photo]},false)}<div class="flow">
    <div><strong>${e(r.item_title)}</strong><p class="subtext">Бронь №${e(r.number)} · ${reservations[r.status]}</p>
    <p class="subtext">${e(date(active.includes(r) ? r.reserved_until : r.purchased_at || r.created_at))}${active.includes(r) ? ' · ' + e(config.address) : ''}</p></div>
    ${active.includes(r) ? button('Отменить бронь','soft',`data-cancel="${e(r.id)}"`) : ''}</div></article>`;
  const settings = profile.notification_settings;
  const contents = {
    брони: `<div class="stack"><h2>Активные и подтверждённые</h2>${active.length ? active.map(record).join('') : '<p class="muted">Активных броней нет.</p>'}
      <h2>Прошедшие</h2>${past.length ? past.map(record).join('') : '<p class="muted">Прошедших броней пока нет.</p>'}</div>`,
    подписки: alerts.items.length ? `<div class="stack">${alerts.items.map(r => `<div class="panel row"><div><strong>${e(r.title)}</strong>
      <p class="subtext">${r.kind === 'price' ? 'Снижение цены' : 'Освобождение брони'}</p></div>${button('Отписаться','soft',`data-unsub="${e(r.id)}"`)}</div>`).join('')}</div>` :
      empty('Подписок пока нет','Их можно оформить в карточке товара.',link('Открыть каталог','/lombardych28-vitrina/каталог','primary')),
    покупки: orders.length ? `<div class="stack">${orders.map(record).join('')}</div>` : empty('Покупок пока нет','Выданные товары появятся здесь.'),
    профиль: `<div class="wide-flow"><form class="form-grid panel" data-profile>
      ${field('Имя','name','text','maxlength="120"',profile.name)}
      <p class="subtext">E-mail · ${e(profile.email || 'не привязан')}<br>Telegram · ${profile.telegram ? 'привязан' : 'не привязан'}</p>
      ${check('О снижении цены для выбранных товаров','price',false,settings.price)}
      ${check('Об освобождении брони для выбранных товаров','available',false,settings.available)}
      ${check('Напоминать за 2 часа до конца брони при согласии в заявке','reminder',false,settings.reminder)}
      ${errorBox}<button class="btn primary" type="submit">Сохранить настройки</button></form>
      ${config.botReady ? `<div class="panel flow" data-telegram>${button(profile.telegram?'Изменить Telegram':'Привязать Telegram','soft','data-tg')}<p class="subtext" data-telegram-hint aria-live="polite"></p></div>` : ''}
      ${config.mailReady ? `<div class="panel flow"><h2>${profile.email ? 'Изменить e-mail' : 'Привязать e-mail'}</h2>${emailForm()}</div>` : ''}
      <div class="actions">${button('Выйти','soft','data-logout')}${button('Выйти на всех устройствах','soft','data-logout="all"')}${button('Удалить аккаунт','text','data-delete')}</div></div>`,
  };
  main.innerHTML = page('Личный кабинет',`<div class="content wide-flow"><nav class="actions cabinet-tabs" aria-label="Разделы кабинета">
    ${tabs.map(([id,label]) => link(label,'/lombardych28-vitrina/кабинет?' + searchParams({ раздел:id }),id===tab ? 'primary' : 'soft')).join('')}
    ${link('Избранное','/lombardych28-vitrina/избранное','soft')}${link('Список для брони','/lombardych28-vitrina/список','soft')}</nav>${contents[tab]}</div>`);
  main.querySelectorAll('[data-cancel]').forEach(node => node.onclick = () => {
    const d = modal('Отменить бронь?',`<form class="form-grid"><p>Товар снова станет доступен для покупки.</p>${errorBox}<button class="btn primary" type="submit">Отменить бронь</button></form>`);
    submit(d.querySelector('form'),async () => { await request(`/cabinet/reservations/${node.dataset.cancel}/cancel`,{}); closeModal(); await cabinet(); });
  });
  main.querySelectorAll('[data-unsub]').forEach(node => node.onclick = async () => {
    try { await request('/cabinet/alerts/' + node.dataset.unsub,{},'DELETE'); await cabinet(); notify('Подписка отменена.'); } catch(err) { notify(errorText(err)); }
  });
  const form = main.querySelector('[data-profile]');
  if (form) submit(form,async data => {
    await request('/cabinet',{ name:data.get('name'),price:data.has('price'),available:data.has('available'),reminder:data.has('reminder') },'PATCH');
    await done(); notify('Настройки сохранены.');
  });
  const tg = main.querySelector('[data-tg]');
  if (tg) tg.onclick = () => telegramLogin(tg,tg.closest('[data-telegram]'),done);
  wireEmail(main,done);
  main.querySelectorAll('[data-logout]').forEach(node => node.onclick = async () => {
    try { await request('/auth/logout',{all:node.dataset.logout === 'all'}); await done(); } catch(err) { notify(errorText(err)); }
  });
  const remove = main.querySelector('[data-delete]');
  if (remove) remove.onclick = () => {
    const d = modal('Удалить аккаунт?',`<form class="form-grid"><p>Профиль, контакты, избранное и подписки будут удалены. Брони останутся в обезличенном виде.</p>
      ${check('Подтверждаю удаление аккаунта','confirm',true)}${errorBox}<button class="btn primary" type="submit">Удалить аккаунт</button></form>`);
    submit(d.querySelector('form'),async data => { await request('/cabinet',{ confirm:data.has('confirm') },'DELETE'); closeModal(); await done(); });
  };
}

async function openSite() {
  try {
    config = await request('/config');
    chrome();
    await loadProfile();
    if (path === '/lombardych28-vitrina') await home();
    else if (path === '/lombardych28-vitrina/каталог' || path === '/lombardych28-vitrina/поиск') await catalog();
    else if (path.startsWith('/lombardych28-vitrina/товар/')) await product();
    else if (path === '/lombardych28-vitrina/сравнение') await openComparison();
    else if (path === '/lombardych28-vitrina/избранное' || path === '/lombardych28-vitrina/список') await renderCollection(path === '/lombardych28-vitrina/список' ? 'list' : 'favorites');
    else if (path === '/lombardych28-vitrina/кабинет') await cabinet();
    else if (path === '/lombardych28-vitrina/скупка' || path === '/lombardych28-vitrina/залог') evaluation(path === '/lombardych28-vitrina/скупка' ? 'Скупка' : 'Залог');
    else if (path === '/lombardych28-vitrina/контакты') main.innerHTML = page('Контакты',`<div class="panel content">${contactBlock()}</div>`);
    else if (path === '/lombardych28-vitrina/условия') terms();
    else if (path === '/lombardych28-vitrina/политика') privacy();
    else if (path === '/lombardych28-vitrina/отписка') {
      try { await request('/unsubscribe',{alert:query().id,key:query().key}); main.innerHTML = stage('Подписка отменена','Мы больше не будем присылать это уведомление.',link('На главную','/lombardych28-vitrina/','primary')); }
      catch(err) { main.innerHTML = stage('Не удалось отписаться',errorText(err),link('В кабинет','/lombardych28-vitrina/кабинет','primary')); }
    } else main.innerHTML = stage('Страница не найдена','Проверьте адрес или вернитесь на главную.',link('На главную','/lombardych28-vitrina/','primary'));
    if (!config.preview && 'serviceWorker' in navigator) navigator.serviceWorker.register('/worker.js').catch(() => {});
    if (!config.preview && refreshCurrent) {
      const refresh = () => { if (!document.hidden) refreshCurrent().catch(() => {}); };
      setInterval(refresh,5000);
      document.addEventListener('visibilitychange',refresh);
      if ('EventSource' in window) {
        const updates = new EventSource('/api/catalog/events');
        updates.addEventListener('catalog',refresh);
        window.addEventListener('pagehide',() => updates.close(),{once:true});
      }
    }
  } catch (err) {
    main.innerHTML = stage('Не удалось открыть страницу',errorText(err),button('Повторить','primary','data-retry'));
    main.querySelector('[data-retry]').onclick = () => location.reload();
  } finally {
    main.dataset.ready = '';
    watchCards();
  }
}
openSite();
