'use strict';
/* 🎁 Giftscout — мини-приложение «Разведчик подарков».
   Данные (цены, история, разновидности) готовит бот каждые 5 минут: data/prices.json, data/models/<slug>.json.
   Избранное и портфель хранятся в Telegram CloudStorage (у каждого человека свои). */
const tg = window.Telegram && window.Telegram.WebApp;
const IMG = 'https://giftasset.gifts/api/v1/data';
const $ = s => document.querySelector(s);
const view = $('#view');

// ---------- языки ----------
const T = {
  ru: { nav_home: 'Витрина', nav_fav: 'Избранное', nav_port: 'Портфель', nav_wallet: 'Кошелёк', nav_more: 'Ещё',
    search: 'Найти подарок…', all: 'Все', up: '📈 Растут', down: '📉 Падают', top: '🏆 Дорогие', cheap: '🪙 Дешёвые', favs: '⭐ Избранное',
    cols: 'коллекций', rising: 'растут', falling: 'падают', from: 'от', buy: 'Купить от', fav_add: '⭐ В избранное', fav_del: '💔 Убрать',
    to_port: '💼 В портфель', share: '📤 Поделиться', chart: '📈 Цена', variants: '🧬 Разновидности', loading: 'Загрузка…',
    rare_legend: '💎 ≤0,5% · 🟣 ≤1% · 🔵 ≤2% · ⚪ обычная', pcs: 'шт.', place: 'место', no_fav: 'Пока пусто. Открой подарок и нажми «⭐ В избранное».',
    no_port: 'Пусто. Открой подарок и нажми «💼 В портфель» — или подключи кошелёк.', port_total: 'Портфель стоит', updated: 'обновлено',
    wallet_title: '👛 Кошелёк', wallet_text: 'Подключи TON-кошелёк — покажу баланс и NFT-подарки. Только просмотр: приложение ничего не может отправить.',
    wallet_bal: 'Баланс', wallet_gifts: 'NFT-подарки в кошельке', wallet_none: 'NFT-подарков нет', wallet_to_port: '💼 Перенести в портфель', wallet_err: 'Не получилось загрузить кошелёк',
    more_calc: 'Калькулятор', more_calc_s: 'TON ↔ ⭐ ↔ $ ↔ ₴', more_game: 'Угадай цену', more_game_s: 'мини-игра', more_shop: 'Магазин Telegram', more_shop_s: 'обычные подарки',
    more_lang: 'Язык', more_lang_s: 'RU · UA · EN', more_bot: 'Открыть бота', more_bot_s: 'уведомления, трейды', game_q: 'Сколько стоит самый дешёвый', score: 'Очки', next: 'Дальше ▶',
    right: '✅ Правильно!', wrong: '❌ Нет, правильно', added: 'Добавлено', removed: 'Убрано', copied: 'Готово', shop_title: '🎁 Магазин Telegram', limited: 'осталось',
    info: 'Только информация — не совет, что покупать.', d24: '24 ч', d7: '7 дней', nodata: 'мало данных для графика',
    rarity: 'Редкость', total_of: 'Всего таких', of: 'из', buy_model: 'Купить эту модель', gift_from: 'Подарок от', choose_lang: 'Выбери язык', leader: '🚀 Лидер дня', outsider: '🧊 Аутсайдер', back_gift: '🎁 К подарку', rare_hint: 'Редкие модели обычно дороже — точная цена по кнопке «Купить».' },
  uk: { nav_home: 'Вітрина', nav_fav: 'Обране', nav_port: 'Портфель', nav_wallet: 'Гаманець', nav_more: 'Ще',
    search: 'Знайти подарунок…', all: 'Усі', up: '📈 Ростуть', down: '📉 Падають', top: '🏆 Дорогі', cheap: '🪙 Дешеві', favs: '⭐ Обране',
    cols: 'колекцій', rising: 'ростуть', falling: 'падають', from: 'від', buy: 'Купити від', fav_add: '⭐ В обране', fav_del: '💔 Прибрати',
    to_port: '💼 У портфель', share: '📤 Поділитися', chart: '📈 Ціна', variants: '🧬 Різновиди', loading: 'Завантаження…',
    rare_legend: '💎 ≤0,5% · 🟣 ≤1% · 🔵 ≤2% · ⚪ звичайна', pcs: 'шт.', place: 'місце', no_fav: 'Поки порожньо. Відкрий подарунок і натисни «⭐ В обране».',
    no_port: 'Порожньо. Відкрий подарунок і натисни «💼 У портфель» — або підключи гаманець.', port_total: 'Портфель коштує', updated: 'оновлено',
    wallet_title: '👛 Гаманець', wallet_text: 'Підключи TON-гаманець — покажу баланс і NFT-подарунки. Лише перегляд: застосунок нічого не може надіслати.',
    wallet_bal: 'Баланс', wallet_gifts: 'NFT-подарунки в гаманці', wallet_none: 'NFT-подарунків немає', wallet_to_port: '💼 Перенести в портфель', wallet_err: 'Не вдалося завантажити гаманець',
    more_calc: 'Калькулятор', more_calc_s: 'TON ↔ ⭐ ↔ $ ↔ ₴', more_game: 'Вгадай ціну', more_game_s: 'міні-гра', more_shop: 'Магазин Telegram', more_shop_s: 'звичайні подарунки',
    more_lang: 'Мова', more_lang_s: 'RU · UA · EN', more_bot: 'Відкрити бота', more_bot_s: 'сповіщення, трейди', game_q: 'Скільки коштує найдешевший', score: 'Очки', next: 'Далі ▶',
    right: '✅ Правильно!', wrong: '❌ Ні, правильно', added: 'Додано', removed: 'Прибрано', copied: 'Готово', shop_title: '🎁 Магазин Telegram', limited: 'залишилось',
    info: 'Лише інформація — не порада, що купувати.', d24: '24 г', d7: '7 днів', nodata: 'мало даних для графіка',
    rarity: 'Рідкість', total_of: 'Усього таких', of: 'з', buy_model: 'Купити цю модель', gift_from: 'Подарунок від', choose_lang: 'Обери мову', leader: '🚀 Лідер дня', outsider: '🧊 Аутсайдер', back_gift: '🎁 До подарунка', rare_hint: 'Рідкісні моделі зазвичай дорожчі — точна ціна за кнопкою «Купити».' },
  en: { nav_home: 'Showcase', nav_fav: 'Favorites', nav_port: 'Portfolio', nav_wallet: 'Wallet', nav_more: 'More',
    search: 'Find a gift…', all: 'All', up: '📈 Rising', down: '📉 Falling', top: '🏆 Expensive', cheap: '🪙 Cheap', favs: '⭐ Favorites',
    cols: 'collections', rising: 'rising', falling: 'falling', from: 'from', buy: 'Buy from', fav_add: '⭐ Favorite', fav_del: '💔 Remove',
    to_port: '💼 To portfolio', share: '📤 Share', chart: '📈 Price', variants: '🧬 Variants', loading: 'Loading…',
    rare_legend: '💎 ≤0.5% · 🟣 ≤1% · 🔵 ≤2% · ⚪ common', pcs: 'pcs', place: 'rank', no_fav: 'Empty. Open a gift and tap «⭐ Favorite».',
    no_port: 'Empty. Open a gift and tap «💼 To portfolio» — or connect a wallet.', port_total: 'Portfolio value', updated: 'updated',
    wallet_title: '👛 Wallet', wallet_text: 'Connect a TON wallet — I’ll show the balance and NFT gifts. View only: the app can’t send anything.',
    wallet_bal: 'Balance', wallet_gifts: 'NFT gifts in wallet', wallet_none: 'No NFT gifts', wallet_to_port: '💼 Move to portfolio', wallet_err: 'Couldn’t load the wallet',
    more_calc: 'Calculator', more_calc_s: 'TON ↔ ⭐ ↔ $ ↔ ₴', more_game: 'Guess the price', more_game_s: 'mini game', more_shop: 'Telegram store', more_shop_s: 'regular gifts',
    more_lang: 'Language', more_lang_s: 'RU · UA · EN', more_bot: 'Open the bot', more_bot_s: 'alerts, trades', game_q: 'How much is the cheapest', score: 'Score', next: 'Next ▶',
    right: '✅ Correct!', wrong: '❌ No, it’s', added: 'Added', removed: 'Removed', copied: 'Done', shop_title: '🎁 Telegram store', limited: 'left',
    info: 'Info only — not advice on what to buy.', d24: '24 h', d7: '7 days', nodata: 'not enough data for a chart',
    rarity: 'Rarity', total_of: 'Total of these', of: 'of', buy_model: 'Buy this model', gift_from: 'Gift from', choose_lang: 'Choose language', leader: '🚀 Top of the day', outsider: '🧊 Worst of the day', back_gift: '🎁 To gift', rare_hint: 'Rare models are usually pricier — see the exact price via «Buy».' },
};
let lang = 'ru';
const t = k => (T[lang] && T[lang][k]) || T.ru[k] || k;

// ---------- хранилище: Telegram CloudStorage (или память браузера) ----------
const store = {
  get(k) { return new Promise(res => { try { if (tg && tg.CloudStorage && tg.isVersionAtLeast && tg.isVersionAtLeast('6.9')) tg.CloudStorage.getItem(k, (e, v) => res(e ? localStorage.getItem(k) : v || localStorage.getItem(k))); else res(localStorage.getItem(k)); } catch { res(localStorage.getItem(k)); } }); },
  set(k, v) { localStorage.setItem(k, v); try { if (tg && tg.CloudStorage && tg.isVersionAtLeast && tg.isVersionAtLeast('6.9')) tg.CloudStorage.setItem(k, v); } catch {} },
};
let FAV = [], PORT = {}, SCORE = 0;
const saveFav = () => store.set('fav', JSON.stringify(FAV));
const savePort = () => store.set('port', JSON.stringify(PORT));

// ---------- данные ----------
let D = null;
const bySlug = s => D.cols.find(c => c.s === s);
const shortName = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const img = c => `${IMG}/original/${c.s}.png`;
const nf = (n, d = 0) => Number(n).toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU', { maximumFractionDigits: d });
const ton = v => nf(v, v < 10 ? 2 : v < 1000 ? 1 : 0);
const stars = v => nf(v * D.ton.usd / D.starUsd);
const usd = v => '$' + nf(v * D.ton.usd, v * D.ton.usd < 100 ? 2 : 0);
const uah = v => nf(v * D.ton.uah) + ' ₴';
const chg = p => p == null ? '' : `<span class="${p >= 0 ? 'up' : 'down'}">${p >= 0 ? '▲' : '▼'} ${nf(Math.abs(p), 1)}%</span>`;
const buyUrl = c => c.i ? `https://fragment.com/gift/${c.i}` : `https://fragment.com/gifts/${c.s}?sort=price_asc&filter=sale`;
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

async function load(force) {
  try {
    const r = await fetch(`data/prices.json?t=${force ? Date.now() : Math.floor(Date.now() / 60000)}`);
    D = await r.json();
    localStorage.setItem('cache', JSON.stringify(D));
  } catch { D = D || JSON.parse(localStorage.getItem('cache') || 'null'); }
  if (D) $('#rate').textContent = `1 TON = $${nf(D.ton.usd, 2)} · ${nf(D.ton.uah, 2)} ₴ · ⭐ ${nf(D.ton.usd / D.starUsd)}`;
}

// ---------- мелочи интерфейса ----------
const haptic = (k = 'light') => { try { tg.HapticFeedback.impactOccurred(k); } catch {} };
function toast(s) { const el = $('#toast'); el.textContent = s; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 1600); }
const open = u => { try { tg.openLink(u); } catch { window.open(u, '_blank'); } };
function setTab(name) { document.querySelectorAll('.tabbar a').forEach(a => a.classList.toggle('on', a.dataset.tab === name)); }
function langSheet() {
  const old = document.getElementById('sheet'); if (old) old.remove();
  const el = document.createElement('div'); el.id = 'sheet';
  el.innerHTML = `<div class="sheet-box"><h3>🌍 ${t('choose_lang')}</h3>${[['ru', '🇷🇺 Русский'], ['uk', '🇺🇦 Українська'], ['en', '🇬🇧 English']].map(([l, s]) => `<button data-l="${l}" class="${lang === l ? 'on' : ''}">${s}</button>`).join('')}</div>`;
  el.onclick = e => { const b = e.target.closest('button'); if (b) { lang = b.dataset.l; store.set('lang', lang); applyLang(); haptic('medium'); route(); } if (b || e.target === el) el.remove(); };
  document.body.appendChild(el);
}
const FLAG = { ru: '🇷🇺', uk: '🇺🇦', en: '🇬🇧' };
function applyLang() {
  const lb = document.getElementById('langbtn'); if (lb) lb.textContent = FLAG[lang] || '🌍'; document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); }); }
function mainButton(text, fn) {
  if (!tg || !tg.MainButton) return;
  tg.MainButton.offClick(mainButton.fn || (() => {}));
  if (!text) { tg.MainButton.hide(); return; }
  mainButton.fn = fn; tg.MainButton.setText(text); tg.MainButton.onClick(fn); tg.MainButton.show();
}
function backButton(on) { try { on ? tg.BackButton.show() : tg.BackButton.hide(); } catch {} }

// ---------- 🏠 витрина ----------
let tab = 'all', query = '';
function card(c) {
  const d = c.d;
  return `<a class="card" href="#/g/${c.s}">
    ${FAV.includes(c.s) ? '<span class="fav-dot">⭐</span>' : ''}
    ${d != null && d !== 0 ? `<span class="badge ${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'}${nf(Math.abs(d), 1)}%</span>` : ''}
    <div class="img"><img loading="lazy" src="${img(c)}" alt=""></div>
    <div class="body"><div class="name">${esc(c.n)}</div><div class="price">💎 ${ton(c.f)} TON</div><div class="hint">⭐ ${stars(c.f)}</div></div></a>`;
}
function home() {
  setTab('home'); backButton(false); mainButton(null);
  let list = [...D.cols];
  if (query) { const q = shortName(query); list = list.filter(c => shortName(c.n).includes(q)); }
  if (tab === 'up') list = list.filter(c => c.d > 0).sort((a, b) => b.d - a.d);
  else if (tab === 'down') list = list.filter(c => c.d < 0).sort((a, b) => a.d - b.d);
  else if (tab === 'top') list.sort((a, b) => b.f - a.f);
  else if (tab === 'cheap') list.sort((a, b) => a.f - b.f);
  else if (tab === 'fav') list = list.filter(c => FAV.includes(c.s));
  else list.sort((a, b) => a.n.localeCompare(b.n));
  const up = D.cols.filter(c => c.d > 0).length, down = D.cols.filter(c => c.d < 0).length;
  view.innerHTML = `
    <div class="hero"><div class="stat"><b>${D.cols.length}</b><span>${t('cols')}</span></div>
      <div class="stat"><b class="up">${up}</b><span>${t('rising')}</span></div><div class="stat"><b class="down">${down}</b><span>${t('falling')}</span></div></div>
    ${(() => { const w = D.cols.filter(c => c.d); const b = [...w].sort((x, y) => y.d - x.d)[0], o = [...w].sort((x, y) => x.d - y.d)[0];
      return b && o && b.d > 0 && o.d < 0 ? `<div class="duo"><a href="#/g/${b.s}" class="mini"><img src="${img(b)}" alt=""><div><small>${t('leader')}</small><b>${esc(b.n)}</b>${chg(b.d)}</div></a><a href="#/g/${o.s}" class="mini"><img src="${img(o)}" alt=""><div><small>${t('outsider')}</small><b>${esc(o.n)}</b>${chg(o.d)}</div></a></div>` : ''; })()}
    <label class="search">🔍<input id="q" placeholder="${t('search')}" value="${esc(query)}"></label>
    <div class="chips">${['all', 'up', 'down', 'top', 'cheap', 'fav'].map(k => `<button class="chip ${tab === k ? 'on' : ''}" data-tab="${k}">${t(k === 'fav' ? 'favs' : k)}</button>`).join('')}</div>
    <div class="grid">${list.map(card).join('') || `<div class="empty"><div>🔍</div>${t('no_fav')}</div>`}</div>
    <p class="hint" style="text-align:center;margin-top:14px">${t('updated')} ${new Date(D.updated * 1000).toLocaleTimeString(lang === 'en' ? 'en-US' : 'ru-RU', { hour: '2-digit', minute: '2-digit' })} · Fragment</p>`;
  const q = $('#q');
  q.oninput = () => { query = q.value; const pos = q.selectionStart; home(); const n = $('#q'); n.focus(); n.setSelectionRange(pos, pos); };
  view.querySelectorAll('.chip').forEach(b => b.onclick = () => { tab = b.dataset.tab; haptic(); home(); });
}

// ---------- 🎁 экран подарка ----------
let range = '7d';
function chartSvg(points) {
  if (!points || points.length < 2) return `<p class="hint">${t('nodata')}</p>`;
  const W = 320, H = 150, v = points.map(p => p[1]), mn = Math.min(...v), mx = Math.max(...v), span = mx - mn || 1;
  const xy = v.map((y, i) => [i / (v.length - 1) * W, H - 12 - (y - mn) / span * (H - 30)]);
  const line = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
  const col = v[v.length - 1] >= v[0] ? '#22c55e' : '#ef4444';
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
    <defs><linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".35"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
    <path d="${line}L${W},${H}L0,${H}Z" fill="url(#gf)"/><path d="${line}" fill="none" stroke="${col}" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
    <text x="4" y="12" fill="#94a3b8" font-size="10">${ton(mx)}</text><text x="4" y="${H - 2}" fill="#94a3b8" font-size="10">${ton(mn)}</text></svg>`;
}
const rarity = p => p <= 0.5 ? '💎' : p <= 1 ? '🟣' : p <= 2 ? '🔵' : '⚪';
const MODELS = {};
async function modelsOf(c) {
  if (!MODELS[c.s]) { const ms = await (await fetch(`data/models/${c.s}.json`)).json(); MODELS[c.s] = [...ms].sort((x, y) => x.c - y.c || x.n.localeCompare(y.n)); }
  return MODELS[c.s];
}
const modelImg = (c, m) => `${IMG}/${c.s}/models/${shortName(m.n)}.png`;
const fallback = c => `onerror="this.onerror=null;this.src='${img(c)}';this.style.opacity=.35"`;
const modelBuy = (c, m) => `https://fragment.com/gifts/${c.s}?sort=price_asc&filter=sale&attr%5BModel%5D=${encodeURIComponent(JSON.stringify([m.n]))}`;
async function model(slug, idx) {
  const c = bySlug(slug);
  if (!c) return home();
  setTab('home'); backButton(true);
  let ms; try { ms = await modelsOf(c); } catch { return gift(slug); }
  const n = ms.length, i = Math.min(Math.max(0, idx), n - 1), m = ms[i];
  const total = ms.reduce((s, x) => s + x.c, 0) || 1, p = m.c / total * 100;
  view.innerHTML = `
    <div class="gift-hero"><img src="${modelImg(c, m)}" ${fallback(c)} alt=""><h1>${rarity(p)} ${esc(m.n)}</h1><div class="hint">${esc(c.n)}</div></div>
    <div class="hero" style="margin-top:12px"><div class="stat"><b>${nf(p, p < 1 ? 2 : 1)}%</b><span>${t('rarity')}</span></div>
      <div class="stat"><b>${nf(m.c)}</b><span>${t('total_of')}</span></div><div class="stat"><b>#${i + 1}</b><span>${t('of')} ${n}</span></div></div>
    <div class="panel"><div class="hint">${t('gift_from')}</div><div class="price-big" style="margin:4px 0">💎 ${ton(c.f)} TON</div>
      <div class="price-row" style="justify-content:flex-start"><span>⭐ ${stars(c.f)}</span><span>💵 ${usd(c.f)}</span><span>🇺🇦 ${uah(c.f)}</span></div>
      <p class="hint">${t('rare_hint')}</p></div>
    <div class="row-btns" style="grid-template-columns:1fr 1fr 1fr"><a class="btn" href="#/m/${c.s}/${(i - 1 + n) % n}">◀️</a><a class="btn" href="#/g/${c.s}">${t('back_gift')}</a><a class="btn" href="#/m/${c.s}/${(i + 1) % n}">▶️</a></div>
    <button class="btn primary big" id="buy">🛒 ${t('buy_model')}</button>`;
  $('#buy').onclick = () => open(modelBuy(c, m));
  mainButton(`🛒 ${t('buy_model')}`, () => open(modelBuy(c, m)));
  // свайп влево/вправо — соседняя модель
  let x0 = null;
  view.ontouchstart = e => { x0 = e.touches[0].clientX; };
  view.ontouchend = e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 60) location.hash = `#/m/${c.s}/${(i + (dx < 0 ? 1 : -1) + n) % n}`; };
  window.scrollTo(0, 0);
}
async function gift(slug) {
  const c = bySlug(slug);
  if (!c) return home();
  setTab('home'); backButton(true);
  const isFav = FAV.includes(c.s);
  view.innerHTML = `
    <div class="gift-hero"><img src="${img(c)}" alt=""><h1>${esc(c.n)}</h1>
      <div class="price-big">💎 ${ton(c.f)} TON</div>
      <div class="price-row"><span>⭐ ${stars(c.f)}</span><span>💵 ${usd(c.f)}</span><span>🇺🇦 ${uah(c.f)}</span></div>
      <div class="price-row"><span>24h ${chg(c.d) || '—'}</span><span>7d ${chg(c.w) || '—'}</span></div></div>
    <div class="panel"><h3>${t('chart')}<span class="seg"><button data-r="24h" class="${range === '24h' ? 'on' : ''}">${t('d24')}</button><button data-r="7d" class="${range === '7d' ? 'on' : ''}">${t('d7')}</button></span></h3>
      <div id="chart">${chartSvg(range === '24h' ? c.h : c.h7)}</div></div>
    <div class="row-btns"><button class="btn" id="fav">${isFav ? t('fav_del') : t('fav_add')}</button><button class="btn" id="port">${t('to_port')}</button><button class="btn" id="share">${t('share')}</button></div>
    <div class="panel"><h3>${t('variants')}<span class="hint">${c.m || ''}</span></h3><div class="carousel" id="models"><span class="hint">${t('loading')}</span></div><div class="r-legend">${t('rare_legend')}</div></div>
    <button class="btn primary big" id="buy">🛒 ${t('buy')} ${ton(c.f)} TON</button>
    <p class="hint" style="text-align:center">${t('info')}</p>`;
  view.querySelectorAll('.seg button').forEach(b => b.onclick = () => { range = b.dataset.r; haptic(); gift(slug); });
  $('#fav').onclick = () => { haptic('medium'); FAV = isFav ? FAV.filter(x => x !== c.s) : [...FAV, c.s]; saveFav(); toast(isFav ? t('removed') : t('added')); gift(slug); };
  $('#port').onclick = () => { haptic('medium'); PORT[c.s] = (PORT[c.s] || 0) + 1; savePort(); toast(`${t('added')}: ${c.n} ×${PORT[c.s]}`); };
  $('#share').onclick = () => { const u = `https://t.me/share/url?url=${encodeURIComponent('https://t.me/tgmenubuilder_bot/Giftscout?startapp=' + c.s)}&text=${encodeURIComponent(`🎁 ${c.n} — ${t('from')} ${ton(c.f)} TON`)}`; try { tg.openTelegramLink(u); } catch { open(u); } };
  $('#buy').onclick = () => open(buyUrl(c));
  mainButton(`🛒 ${t('buy')} ${ton(c.f)} TON`, () => open(buyUrl(c)));
  window.scrollTo(0, 0);
  try {
    const sorted = await modelsOf(c);
    const total = sorted.reduce((s, m) => s + m.c, 0) || 1;
    const box = $('#models');
    if (box) box.innerHTML = sorted.map((m, i) => { const p = m.c / total * 100; return `<a class="model" href="#/m/${c.s}/${i}"><img loading="lazy" src="${modelImg(c, m)}" ${fallback(c)} alt=""><b>${rarity(p)} ${esc(m.n)}</b><small>${nf(m.c)} ${t('pcs')} · ${nf(p, p < 1 ? 2 : 1)}%</small></a>`; }).join('');
  } catch { const box = $('#models'); if (box) box.innerHTML = '<span class="hint">—</span>'; }
}

// ---------- ⭐ избранное ----------
function favs() {
  setTab('fav'); backButton(false); mainButton(null);
  const list = D.cols.filter(c => FAV.includes(c.s));
  view.innerHTML = `<h2>⭐ ${t('nav_fav')}</h2>` + (list.length ? `<div class="grid">${list.map(card).join('')}</div>` : `<div class="empty"><div>⭐</div>${t('no_fav')}</div>`);
}

// ---------- 💼 портфель ----------
function port() {
  setTab('port'); backButton(false); mainButton(null);
  const items = Object.entries(PORT).map(([s, q]) => ({ c: bySlug(s), q })).filter(x => x.c && x.q > 0);
  const total = items.reduce((s, x) => s + x.c.f * x.q, 0);
  view.innerHTML = `<h2>💼 ${t('nav_port')}</h2>` + (items.length ? `
    <div class="total"><span class="hint">${t('port_total')}</span><b>💎 ${ton(total)} TON</b><span>⭐ ${stars(total)} · ${usd(total)} · ${uah(total)}</span></div>
    <div class="list">${items.map(({ c, q }) => `<div class="item"><img src="${img(c)}" alt=""><a class="grow" href="#/g/${c.s}"><b>${esc(c.n)}</b><span class="hint">${ton(c.f * q)} TON ${chg(c.d)}</span></a>
      <div class="stepper"><button data-s="${c.s}" data-d="-1">−</button><b>${q}</b><button data-s="${c.s}" data-d="1">+</button></div></div>`).join('')}</div>
    <p class="hint" style="text-align:center;margin-top:10px">${t('info')}</p>` : `<div class="empty"><div>💼</div>${t('no_port')}</div>`);
  view.querySelectorAll('.stepper button').forEach(b => b.onclick = () => { haptic(); const s = b.dataset.s; PORT[s] = Math.max(0, (PORT[s] || 0) + Number(b.dataset.d)); if (!PORT[s]) delete PORT[s]; savePort(); port(); });
}

// ---------- 👛 кошелёк (TON Connect, только просмотр) ----------
let tonUI = null;
async function wallet() {
  setTab('wallet'); backButton(false); mainButton(null);
  view.innerHTML = `<h2>${t('wallet_title')}</h2><p class="hint">${t('wallet_text')}</p><div id="ton-connect"></div><div id="wbox"></div>`;
  if (!window.TON_CONNECT_UI) { $('#wbox').innerHTML = `<p class="hint">${t('loading')}</p>`; setTimeout(wallet, 800); return; }
  if (!tonUI) {
    const base = location.href.replace(/[#?].*$/, '').replace(/[^/]*$/, '');
    tonUI = new TON_CONNECT_UI.TonConnectUI({ manifestUrl: base + 'tonconnect-manifest.json', buttonRootId: 'ton-connect' });
    tonUI.onStatusChange(() => { if (location.hash.startsWith('#/wallet')) showWallet(); });
  } else tonUI.uiOptions = { buttonRootId: 'ton-connect' };
  showWallet();
}
async function showWallet() {
  const box = $('#wbox');
  const acc = tonUI && tonUI.account;
  if (!box) return;
  if (!acc) { box.innerHTML = ''; return; }
  box.innerHTML = `<p class="hint">${t('loading')}</p>`;
  try {
    const a = encodeURIComponent(acc.address);
    const info = await (await fetch(`https://tonapi.io/v2/accounts/${a}`)).json();
    const nfts = await (await fetch(`https://tonapi.io/v2/accounts/${a}/nfts?limit=1000&indirect_ownership=true`)).json();
    const bal = Number(info.balance || 0) / 1e9;
    const found = {};
    for (const it of nfts.nft_items || []) { if (it.trust !== 'whitelist') continue; const c = D.cols.find(x => x.n === (it.collection && it.collection.name)); if (c) found[c.s] = (found[c.s] || 0) + 1; }
    const list = Object.entries(found).map(([s, q]) => ({ c: bySlug(s), q }));
    const val = list.reduce((s, x) => s + x.c.f * x.q, 0);
    box.innerHTML = `<div class="total"><span class="hint">${t('wallet_bal')}</span><b>💎 ${ton(bal)} TON</b><span>${usd(bal)} · ${uah(bal)}</span></div>
      <h3>${t('wallet_gifts')}</h3>` + (list.length ? `<div class="list">${list.map(({ c, q }) => `<a class="item" href="#/g/${c.s}"><img src="${img(c)}" alt=""><div class="grow"><b>${esc(c.n)} ×${q}</b><span class="hint">${ton(c.f * q)} TON</span></div></a>`).join('')}</div>
      <div class="total" style="margin-top:12px"><b>💎 ${ton(val + bal)} TON</b><span>TON + NFT</span></div>
      <button class="btn primary big" id="w2p">${t('wallet_to_port')}</button>` : `<p class="hint">${t('wallet_none')}</p>`);
    const b = $('#w2p');
    if (b) b.onclick = () => { for (const { c, q } of list) PORT[c.s] = Math.max(PORT[c.s] || 0, q); savePort(); haptic('medium'); toast(t('added')); location.hash = '#/port'; };
  } catch { box.innerHTML = `<p class="hint">${t('wallet_err')}</p>`; }
}

// ---------- ☰ ещё ----------
function more() {
  setTab('more'); backButton(false); mainButton(null);
  view.innerHTML = `<h2>☰ ${t('nav_more')}</h2><div class="menu">
    <a href="#/calc"><span>🧮</span><b>${t('more_calc')}</b><small>${t('more_calc_s')}</small></a>
    <a href="#/game"><span>🎯</span><b>${t('more_game')}</b><small>${t('more_game_s')}</small></a>
    <a href="#/shop"><span>🎁</span><b>${t('more_shop')}</b><small>${t('more_shop_s')}</small></a>
    <button id="bot"><span>🤖</span><b>${t('more_bot')}</b><small>${t('more_bot_s')}</small></button></div>
    <div class="panel"><h3>🌍 ${t('more_lang')}</h3><div class="langs">${['ru', 'uk', 'en'].map(l => `<button data-l="${l}" class="${lang === l ? 'on' : ''}">${{ ru: '🇷🇺 RU', uk: '🇺🇦 UA', en: '🇬🇧 EN' }[l]}</button>`).join('')}</div></div>`;
  view.querySelectorAll('.langs button').forEach(b => b.onclick = () => { lang = b.dataset.l; store.set('lang', lang); applyLang(); haptic(); more(); });
  $('#bot').onclick = () => { try { tg.openTelegramLink('https://t.me/tgmenubuilder_bot'); } catch { open('https://t.me/tgmenubuilder_bot'); } };
}
function calc() {
  setTab('more'); backButton(true); mainButton(null);
  view.innerHTML = `<h2>🧮 ${t('more_calc')}</h2><div class="panel"><div class="calc-in"><input id="n" type="number" inputmode="decimal" value="10"><select id="u"><option value="ton">TON</option><option value="star">⭐</option><option value="usd">$</option><option value="uah">₴</option></select></div><div class="conv" id="out"></div></div>`;
  const run = () => {
    const n = Number($('#n').value) || 0, u = $('#u').value;
    const tonV = u === 'ton' ? n : u === 'star' ? n * D.starUsd / D.ton.usd : u === 'usd' ? n / D.ton.usd : n / D.ton.uah;
    $('#out').innerHTML = `<div><span class="hint">💎 TON</span><b>${ton(tonV)}</b></div><div><span class="hint">⭐</span><b>${stars(tonV)}</b></div><div><span class="hint">💵 $</span><b>${usd(tonV)}</b></div><div><span class="hint">🇺🇦 ₴</span><b>${uah(tonV)}</b></div>`;
  };
  $('#n').oninput = run; $('#u').onchange = run; run();
}
function game() {
  setTab('more'); backButton(true); mainButton(null);
  const cols = D.cols.filter(c => c.f > 0);
  const c = cols[Math.floor(Math.random() * cols.length)];
  const opts = new Set([ton(c.f)]);
  for (const k of [0.3, 0.55, 1.7, 2.6, 4].sort(() => Math.random() - .5)) { if (opts.size >= 4) break; opts.add(ton(Math.max(1, c.f * k))); }
  const list = [...opts].sort(() => Math.random() - .5);
  view.innerHTML = `<h2>🎯 ${t('more_game')} <span class="hint">· ${t('score')}: ${SCORE}</span></h2><img class="game-img" src="${img(c)}" alt="">
    <p style="text-align:center">${t('game_q')} <b>${esc(c.n)}</b>?</p><div class="answers">${list.map(o => `<button data-o="${o}">${o} TON</button>`).join('')}</div><div id="res"></div>`;
  view.querySelectorAll('.answers button').forEach(b => b.onclick = () => {
    const ok = b.dataset.o === ton(c.f);
    view.querySelectorAll('.answers button').forEach(x => { x.disabled = true; if (x.dataset.o === ton(c.f)) x.classList.add('ok'); });
    if (!ok) b.classList.add('bad');
    try { tg.HapticFeedback.notificationOccurred(ok ? 'success' : 'error'); } catch {}
    if (ok) { SCORE += 10; store.set('score', String(SCORE)); }
    $('#res').innerHTML = `<p style="text-align:center"><b>${ok ? t('right') : `${t('wrong')}: ${ton(c.f)} TON`}</b></p><button class="btn primary big" id="nx">${t('next')}</button>`;
    $('#nx').onclick = game;
  });
}
function shop() {
  setTab('more'); backButton(true); mainButton(null);
  const g = (D.shop || []).slice().sort((a, b) => b.p - a.p);
  view.innerHTML = `<h2>${t('shop_title')}</h2><div class="list">${g.map(x => `<div class="item"><span style="font-size:34px">${x.e || '🎁'}</span><div class="grow"><b>⭐ ${nf(x.p)}</b><span class="hint">≈ ${ton(x.p * D.starUsd / D.ton.usd)} TON${x.t ? ` · 🔥 ${t('limited')} ${nf(x.r)}/${nf(x.t)}` : ''}</span></div></div>`).join('') || '<p class="hint">—</p>'}</div>`;
}

// ---------- маршруты ----------
function route() {
  if (!D) return;
  const h = location.hash || '#/';
  if (h.startsWith('#/g/')) return gift(decodeURIComponent(h.slice(4)));
  if (h.startsWith('#/m/')) { const [s, i] = h.slice(4).split('/'); return model(decodeURIComponent(s), Number(i) || 0); }
  view.ontouchstart = view.ontouchend = null;
  ({ '#/fav': favs, '#/port': port, '#/wallet': wallet, '#/more': more, '#/calc': calc, '#/game': game, '#/shop': shop }[h] || home)();
}

// ---------- запуск ----------
(async function init() {
  if (tg) {
    tg.ready(); tg.expand();
    try { tg.setHeaderColor('#0b1020'); tg.setBackgroundColor('#0b1020'); } catch {}
    try { tg.BackButton.onClick(() => history.length > 1 ? history.back() : (location.hash = '#/')); } catch {}
  }
  view.innerHTML = `<div class="skeleton-grid">${'<div class="skel"></div>'.repeat(8)}</div>`;
  const code = (tg && tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.language_code) || navigator.language || 'ru';
  const savedLang = await store.get('lang');
  lang = savedLang || (/^uk/.test(code) ? 'uk' : /^(ru|be|kk)/.test(code) ? 'ru' : 'en');
  try { FAV = JSON.parse((await store.get('fav')) || '[]'); } catch { FAV = []; }
  try { PORT = JSON.parse((await store.get('port')) || '{}'); } catch { PORT = {}; }
  SCORE = Number(await store.get('score')) || 0;
  applyLang();
  await load();
  // открыли по ссылке на конкретный подарок: t.me/bot/Giftscout?startapp=plushpepe
  const sp = tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param;
  if (sp && D && bySlug(sp)) location.hash = `#/g/${sp}`;
  route();
  if (!savedLang) langSheet(); // первый запуск — сразу предлагаем язык
  document.getElementById('langbtn').onclick = () => { haptic(); langSheet(); };
  window.addEventListener('hashchange', () => { haptic(); route(); });
  $('#refresh').onclick = async () => { const b = $('#refresh'); b.classList.add('spin'); await load(true); route(); setTimeout(() => b.classList.remove('spin'), 450); toast('✅'); };
  setInterval(async () => { await load(true); if (!location.hash.startsWith('#/g/') && !location.hash.startsWith('#/game') && !location.hash.startsWith('#/calc')) route(); }, 5 * 60e3);
})();
