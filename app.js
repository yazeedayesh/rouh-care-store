{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches, SMOOTH = CALM ? 'auto' : 'smooth', phone = () => innerWidth <= 860;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const by = id => PACKS.find(p => p.id === id), jd = n => n + '\u00a0' + (n >= 3 && n <= 10 ? 'دنانير' : 'دينار');
const vars = p => `--bg:${p.c.bg};--arch:${p.c.arch};--on:${p.c.on};--deep:${p.c.deep}`;
const paint = (el, p) => { for (const k in p.c) el.style.setProperty('--' + k, p.c[k]); };
const pic = (p, x = '') => `<img src="img/${p.id}.webp" width="${p.w}" height="${p.h}" alt="${p.name}" ${x}>`;
const ic = (n, c = 'ic') => `<svg class="${c}" aria-hidden="true"><use href="#${n}"/></svg>`;
const say = t => { $('#live').textContent = t; };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const main = $('#main'), head = $('#top'), root = document.documentElement;
let stop = [], view = ''; const on = (t, e, f, o) => { t.addEventListener(e, f, o); stop.push(() => t.removeEventListener(e, f, o)); };
const count = p => p.items.length === 2 ? 'قطعتين' : p.items.length + '\u00a0قطع';
const stepsOf = p => STEPS.map((s, i) => ({ ...s, m: MIN[i], i })).filter(s => !s.p.length || s.p.includes(p.id)).map(s => s.i !== 3 ? s : p.tags.includes('mask') ? { ...s, m: 12, d: 'سكراب دقيقتين بحركات دائرية واشطفي. بعده الماسك للمدة المكتوبة على علبته، وإذا خلص الوقت قبلها زيدي دقيقة.' } : { ...s, t: 'السكراب', d: 'دقيقتين بحركات دائرية خفيفة على بشرة مبلولة، وبعدها اشطفي منيح.' });
const mins = p => stepsOf(p).reduce((a, s) => a + s.m, 0), mm = m => m > 10 ? m + '\u00a0دقيقة' : m > 2 ? m + '\u00a0دقايق' : 'دقيقتين';

let tt; function toast(t, undo) { const b = $('#toast'); b.innerHTML = `<span>${t}</span>${undo ? '<button type="button">تراجع</button>' : ''}`; if (undo) $('button', b).onclick = () => { undo(); b.classList.remove('on'); }; b.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => b.classList.remove('on'), undo ? 6000 : 2600); }

/* ---------- السلة ---------- */
let cart = store.get('rouh-cart', {}); for (const k in cart) if (!by(k) || !(cart[k] > 0)) delete cart[k];
const lines = () => Object.keys(cart).map(id => ({ p: by(id), q: cart[id] }));
const sub = () => lines().reduce((a, l) => a + l.p.price * l.q, 0), pieces = () => lines().reduce((a, l) => a + l.q, 0);
const qty = (q, id = '') => `<span class="qty"><button type="button" data-q="1" data-id="${id}" aria-label="زيدي وحدة">+</button><b>${q}</b><button type="button" data-q="-1" data-id="${id}" aria-label="نقّصي وحدة" ${q < 2 ? 'disabled' : ''}>−</button></span>`;
function drawCart() {
  store.set('rouh-cart', cart); const n = pieces(), o = PACKS.find(p => !cart[p.id]); $$('.count').forEach(c => { c.textContent = n; c.classList.toggle('z0', !n); }); $('#bag').setAttribute('aria-label', `السلة، ${n} قطع`);
  $('#draw').innerHTML = `<header><h2>سلتك</h2><button class="x" type="button" data-close aria-label="سكّري السلة">${ic('x')}</button></header>
  <div class="lines">${lines().map(({ p, q }) => `<div class="ln-i" style="${vars(p)}"><a class="th" href="#p-${p.id}" data-close>${pic(p)}</a><div><h3><span>${p.name}</span><span>${jd(p.price * q)}</span></h3><div class="r">${qty(q, p.id)}<button class="rm" type="button" data-rm="${p.id}">شيليه</button></div></div></div>`).join('') || `<div class="empty">${ic('plus', '')}<p>السلة لسا فاضية. أكتر إشي بننصحك تبلشي فيه هو بكج العكر الفاسي.</p><a class="btn wine" href="#p-aker" data-close>شوفي العكر الفاسي</a><button class="lk" type="button" data-quiz>أو خلينا نختار سوا</button></div>`}</div>
  ${n ? `<div class="sum">${o ? `<div class="also" style="${vars(o)}">${pic(o)}<p><b>${o.name}</b><br>${jd(o.price)}</p><button class="lk" type="button" data-add="${o.id}" data-quiet>ضيفيه كمان</button></div>` : ''}<div class="big"><span>المجموع</span><span>${jd(sub())}</span></div><p>بدون التوصيل. بتشوفي الأجرة بالخطوة الجاية.</p><a class="btn wine" href="#order" data-close>كمّلي الطلب ${ic('go')}</a></div>` : ''}`;
}
/* نافذة وحدة مفتوحة بكل لحظة، والتركيز بيرجع لمكانه */
let back; function layer(cls, o, el) { if (o === root.classList.contains(cls)) return; root.classList.toggle(cls, o); if (o) { back = document.activeElement; $(el).focus({ preventScroll: true }); } else back?.isConnected && back.focus({ preventScroll: true }); }
const openCart = o => layer('cart-open', o, '#draw'), openQuiz = o => { if (o) { openCart(false); quiz(); } layer('quiz', o, '#quiz'); };
function add(id, q = 1, btn, quiet, from) {
  cart[id] = Math.min(20, (cart[id] || 0) + q); drawCart(); say(by(id).name + ' صار بالسلة');
  const bag = phone() && !root.classList.contains('hasstick') && !root.classList.contains('onlive') ? $('#tabs [data-bag]') : $('#bag'), bump = () => { bag.classList.remove('bump'); void bag.offsetWidth; bag.classList.add('bump'); };
  if (btn && !quiet && !btn.classList.contains('ok')) { const h = btn.innerHTML; btn.classList.add('ok'); btn.innerHTML = 'صار بالسلة ' + ic('tick'); setTimeout(() => { btn.classList.remove('ok'); btn.innerHTML = h; }, 1800); }
  if (quiet) return; if (!from || CALM) { bump(); return void setTimeout(() => openCart(true), 350); }
  const a = from.getBoundingClientRect(), b = bag.getBoundingClientRect(), f = from.cloneNode(); f.className = 'fly'; f.removeAttribute('style'); Object.assign(f.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' }); document.body.append(f);
  const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
  f.animate([{ transform: 'none' }, { transform: `translate(${dx * .35}px,${dy * .5 - 90}px) scale(.6) rotate(-10deg)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(.05) rotate(20deg)` }], { duration: 850, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => { f.remove(); bump(); setTimeout(() => openCart(true), 260); };
}

/* ---------- الكاميرا والزليج ---------- */
function zoom(el, it, z = 2.1) { el.style.transform = it && it.x ? `translate(${(50 - it.x) * z}%,${(50 - it.y) * z}%) scale(${z})` : 'none'; }
const pol = (r, a) => [r * Math.sin(a), -r * Math.cos(a)];
const starPts = (R, n = 8, k = .765, rot = 0) => Array.from({ length: n * 2 }, (_, i) => pol(i % 2 ? R * k : R, i * Math.PI / n + rot));
function tiles() {
  const q = Math.PI / 4, out = [], C = Object.fromEntries(PACKS.map(p => [p.id, p.c]));
  const put = (pts, f, g, a = 0, r = 0) => { const [x, y] = pol(r, a); out.push({ d: 'M' + pts.map(v => (v[0] + x).toFixed(1) + ' ' + (v[1] + y).toFixed(1)).join('L') + 'Z', f, g, a, r }); };
  put(starPts(62), '#dfab4f', 0);
  for (let i = 0; i < 8; i++) {
    const a = i * q, h = a + q / 2;
    put([pol(66, a), pol(104, a - .3), pol(150, a), pol(104, a + .3)], C.yellow.bg, 1, a);
    put([pol(51, h), pol(98, h - .075), pol(150, h - .27), pol(172, h), pol(150, h + .27), pol(98, h + .075)], C.nila.bg, 1, h);
    put(starPts(31, 8, .765, a), C.aker.bg, 2, a, 190);
    put([pol(178, h), pol(196, h - .2), pol(240, h), pol(196, h + .2)], C.pink.bg, 2, h);
    put([pol(228, a), pol(246, a - .17), pol(292, a), pol(246, a + .17)], C.coffee.bg, 3, a);
    put([pol(246, h), pol(222, h - .2), pol(268, h - .19), pol(300, h), pol(268, h + .19), pol(222, h + .2)], C.nila.arch, 3, h);
    put([pol(298, a), pol(272, a - .16), pol(308, h - q + .1), pol(330, a - .15), pol(344, a), pol(330, a + .15), pol(308, h - .1), pol(272, a + .16)], C.aker.arch, 4, a);
    put(starPts(17, 8, .765, h), '#dfab4f', 4, h, 324);
  }
  return out;
}
const rosette = cls => `<svg class="${cls}" viewBox="-350 -350 700 700" aria-hidden="true"><g>${tiles().map(t => `<path d="${t.d}" fill="${t.f}"/>`).join('')}</g></svg>`;

/* ---------- المشاهد ---------- */
const ITEMS = []; PACKS.forEach(p => p.items.forEach(t => { let i = ITEMS.find(o => o.k === t.k); if (!i) ITEMS.push(i = { ...t, cat: CATOF[t.k], in: [], c: p.c }); i.in.push(p); }));
const item = k => ITEMS.find(i => i.k === k), A = by('aker'), V = {};
const NL = { h: 4, r: 3, a: 2, y: 2, p: 2 }, SCENE = { aker: 'a', nila: 'n', yellow: 'y', coffee: 'c', pink: 'p' };
/* طبقات المشهد: نسخة عريضة ونسخة للهاتف */
const layers = (k, a = 0, b = NL[k], lazy = 1, pre = '') => Array.from({ length: b - a }, (_, i) => a + i).map(i => `<picture class="ly" data-d="${i}"><source media="(max-width:860px)" srcset="img/${k}m-${i}.webp"><img src="img/${k}w-${i}.webp" alt="" ${lazy ? 'loading="lazy"' : 'fetchpriority="high"'}></picture>`).join('');
/* خلفية صغيرة لكرت أو صورة */
const back2 = k => k === 'n' || k === 'c' ? `<span class="bk"><img src="img/sq-${k}.webp" alt="" loading="lazy"></span>` : `<span class="bk">${Array.from({ length: NL[k] }, (_, i) => `<img src="img/${k}m-${i}.webp" alt="" loading="lazy">`).join('')}</span>`;
const iimg = (t, x = '') => `<img src="img/i-${t.k}.webp" alt="${t.n}" loading="lazy" ${x}>`;
const niche = (p, x = '') => `<div class="nic">${back2(SCENE[p.id])}${pic(p, x)}</div>`;
const crumb = t => `<nav class="crumb" aria-label="مكانك بالموقع"><a href="#home">الرئيسية</a><span>/</span>${t.map(([h, n]) => h ? `<a href="#${h}">${n}</a><span>/</span>` : `<span aria-current="page">${n}</span>`).join('')}</nav>`;
const TAG = { aker: 'البكج الأساسي', nila: 'أكمل بكج', pink: 'للتجربة الأولى' };
const star = p => `<svg aria-hidden="true" style="color:${p.c.bg};overflow:visible"><use href="#star" stroke="#fff" stroke-width="2.4" paint-order="stroke"/></svg>`;
/* كروت زجاج فوق المشهد */
const gPack = p => `<article class="gc" data-snap><div class="bd">${TAG[p.id] ? `<span>${TAG[p.id]}</span>` : ''}<span class="lt2">${count(p)}</span></div><a class="im" href="#p-${p.id}" tabindex="-1" aria-hidden="true">${pic(p, 'loading="lazy"')}</a><h3><a href="#p-${p.id}">${p.name}</a></h3><p>${p.line}</p><div class="ft"><b>${jd(p.price)}</b><button type="button" class="ab" data-add="${p.id}">${ic('sack')}ضيفيه للسلة</button></div></article>`;
const gItem = t => `<article class="gc" data-snap><div class="bd"><span class="lt2">بالبكج</span>${t.s ? `<span class="lt2">${t.s}</span>` : ''}</div><a class="im" href="#i-${t.k}" tabindex="-1" aria-hidden="true">${iimg(t)}</a><h3><a href="#i-${t.k}">${t.n}</a></h3><p>${t.d}</p></article>`;
const arrows = `<button class="ar pv" type="button" aria-label="السابق">${ic('back')}</button><button class="ar nx" type="button" aria-label="التالي">${ic('go')}</button>`;
const rail = (h, c = '') => `<div class="rail ${c}"><div class="rl" tabindex="-1">${h}</div>${arrows}</div>`;
const split = (id, k, p, side, t, d) => `<section class="sc sp ${side}" id="${id}" style="--tint:${p.c.deep}">${layers(k)}<div class="in"><header><h2>${t}</h2><p>${d}</p></header><div class="sg"><a class="big" href="#p-${p.id}" aria-label="${p.name}">${pic(p, 'loading="lazy"')}</a><div class="gs">${p.items.filter(i => i.x).map(gItem).join('')}</div></div><div class="more2"><button type="button" class="btn wh" data-add="${p.id}">ضيفي ${p.name}، ${jd(p.price)}</button><a class="btn gl" href="#p-${p.id}">شوفي التفاصيل</a></div></div></section>`;
const setc = (p, t) => `<article class="set"><a class="ph" href="#p-${p.id}" tabindex="-1" aria-hidden="true">${back2(SCENE[p.id])}${pic(p, 'loading="lazy"')}</a><div class="th4">${p.items.slice(0, 4).map(i => `<a href="#i-${i.k}" aria-label="${i.n}">${iimg(i)}</a>`).join('')}</div><h3><a href="#p-${p.id}">${p.name}</a></h3><p>${t}</p><div class="ft"><b>${jd(p.price)}</b><button class="btn wine" type="button" data-add="${p.id}">ضيفيه للسلة</button></div></article>`;

V.home = () => `
<section class="hero" id="hero"><div class="box"><div class="st">${layers('h', 0, 3, 0)}
  <svg class="bird b1" viewBox="-95 -60 190 80" aria-hidden="true"><use href="#bird"/></svg><svg class="bird b2" viewBox="-95 -60 190 80" aria-hidden="true"><use href="#bird"/></svg>
  <div class="trio" id="trio"><a class="t1" href="#p-nila" aria-label="بكج النيلة">${pic(by('nila'), 'fetchpriority="high"')}</a><a class="t2" href="#p-coffee" aria-label="بكج القهوة">${pic(by('coffee'), 'fetchpriority="high"')}</a><a class="t3" href="#p-aker" aria-label="بكج العكر الفاسي">${pic(A, 'fetchpriority="high"')}</a></div>
  ${layers('h', 3, 4, 0)}</div>
  <div class="say1"><h1>الحمّام المغربي<br>صار ببيتك</h1><p>بكج كامل بعلبة وحدة، بيوصلك لأي محافظة بالأردن.</p><a class="btn wine" href="#p-aker">اكتشفي العكر الفاسي</a></div></div>
  <div class="hb"><svg viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40C220 5 420 70 720 44S1220 2 1440 38V90H0z" fill="currentColor"/></svg>
  <div class="bar"><b>حمّام كامل من <em>10</em> دنانير</b><ul><li>${ic('truck')}لكل الأردن</li><li>${ic('cash')}كاش أو كليك</li></ul><a class="btn wine" href="#shop-packs">تسوقي الآن</a></div></div></section>
<section class="trip" aria-label="من وين تبلشي">${[['shop-packs', 'البكجات', 'خمس بكجات من 10 دنانير', 'p', 'pink.webp'], ['p-aker', 'العكر الفاسي', 'البكج الأساسي عنا، 18 دينار', 'a', 'aker.webp'], ['shop', 'كل المنتجات', 'سكراب، ترطيب، ماسك ومسك', 'y', 'i-soap.webp']].map(([h, n, d, k, im]) => `<a class="cc" href="#${h}"><span class="ph">${back2(k)}<img src="img/${im}" alt="" loading="lazy"></span><b>${n}</b><small>${d}</small>${ic('go')}</a>`).join('')}</section>
<section class="sc" id="packs" style="--tint:#0a1457">${layers('r')}<div class="in"><header><h2>خمس بكجات، خمس أرواح</h2><p>كل بكج إله لون وريحة وطقس</p></header>${rail(PACKS.map(gPack).join(''))}<div class="more2"><a class="btn wh" href="#shop-packs">عرض الكل</a><button class="btn gl" type="button" data-quiz>ساعديني أختار</button></div></div></section>
<section class="tales" id="tales"><header class="hd"><h2>حكايات روح كير</h2><p>من وين أجا كل مكوّن، وكيف بتعملي جلستك. اكبسي على الحكاية وافتحيها.</p></header><div class="cf" id="cf">${TALES.map((t, i) => `<button type="button" data-t="${i}" aria-label="افتحي حكاية: ${t.t}">${back2(t.sc)}<img src="img/${t.im}" alt="" loading="lazy"><b>${t.t}</b><i>${ic('play')}</i></button>`).join('')}</div><div class="dots" id="dots">${TALES.map((t, i) => `<button type="button" data-g="${i}" aria-label="${t.t}"></button>`).join('')}</div></section>
${split('aker', 'a', A, 'l', 'عالم العكر الفاسي', 'أحمر من تراث فاس، وبعده كريم ورد ومسك يضل معك')}
<section class="sets" id="sets">${setc(by('nila'), 'سكراب وماسك وماء ورد وليفة، كلهم بالنيلة الزرقا.')}${setc(by('coffee'), 'قهوة وشوكولاتة للتقشير، وزبدة كاكاو للترطيب.')}</section>
${split('gold', 'y', by('yellow'), 'r', 'ذهب الصحرا', 'الصابون البلدي بالكركم والجزر، ومعه زبدة الشيا')}
<section class="cats" id="cats"><header class="hd"><h2>تصفّحي الأقسام</h2><p>حسب اللي بدك إياه من جلستك</p></header><div class="cg">${CATS.map(c => `<a href="#shop-${c.id}">${back2(c.sc)}<img src="img/${c.im}" alt="" loading="lazy"><b>${c.n}</b><small>${c.d}</small></a>`).join('')}</div></section>
<section class="ing" id="ing"><header class="hd"><h2>تسوقي حسب المكوّن</h2><p>اختاري مكوّن وشوفي وين موجود</p></header><div class="bw" id="bw">${BOWLS.map((b, i) => `<button type="button" data-b="${i}" aria-label="${b.n}"><img src="img/g-${b.g}.webp" width="460" height="460" alt="" loading="lazy"><span>${b.n}</span></button>`).join('')}${arrows}</div><div class="bt2" id="bt2" aria-live="polite"></div></section>
${split('pink', 'p', by('pink'), 'l', 'وادي الورد', 'أخف بكج للتجربة الأولى، بـ10 دنانير')}
<section class="helpc"><div class="hc">${back2('n')}<div><h2>محتارة؟ خلينا نختار سوا</h2><p>ثلاث أسئلة سريعة، وبنحكيلك أي بكج إلك ومعه السبب.</p><button class="btn wh" type="button" data-quiz>ابدي الأسئلة</button></div><div class="five" aria-hidden="true">${['pink', 'yellow', 'aker'].map(i => pic(by(i), 'loading="lazy"')).join('')}</div></div></section>
<section class="faq" id="faq"><header class="hd"><h2>الأسئلة الشائعة</h2></header><div class="fg">${FAQ.map(([q, a]) => `<details><summary>${q}${ic('plus', '')}</summary><p>${a}</p></details>`).join('')}</div></section>`;

/* ---------- المتجر ---------- */
let cat = 'all', find = '', sort = '';
const kPack = p => `<article class="card"><a class="ph" href="#p-${p.id}" tabindex="-1" aria-hidden="true">${back2(SCENE[p.id])}${pic(p, 'loading="lazy"')}${TAG[p.id] ? `<em>${TAG[p.id]}</em>` : ''}</a><h3><a href="#p-${p.id}">${p.name}</a></h3><p>${p.line}</p><div class="ft"><b>${jd(p.price)}</b><button type="button" class="btn wine" data-add="${p.id}">ضيفيه</button></div></article>`;
const kItem = t => `<article class="card it"><a class="ph" href="#i-${t.k}" tabindex="-1" aria-hidden="true" style="--c1:${t.c.arch};--c2:${t.c.bg}">${iimg(t)}</a><h3><a href="#i-${t.k}">${t.n}</a></h3><p>${t.d}</p><div class="ft"><small>ضمن ${t.in.length > 1 ? t.in.length + ' بكجات' : t.in[0].name}</small><a class="btn soft" href="${t.in.length > 1 ? '#i-' + t.k : '#p-' + t.in[0].id}">وين بلاقيه؟</a></div></article>`;
V.shop = () => `<section class="shop"><div class="wrap">${crumb([['', 'المتجر']])}<h1>المتجر</h1><div class="tools"><label class="srch">${ic('lens')}<input id="q" type="search" placeholder="دوّري على سكراب، مسك، نيلة..." aria-label="بحث بالمنتجات" value="${esc(find)}"></label><label class="srt"><span class="sr">الترتيب</span><select id="srt"><option value="">الترتيب المقترح</option><option value="up">السعر: الأقل أول</option><option value="dn">السعر: الأعلى أول</option></select></label></div><div class="fil" role="group" aria-label="الأقسام"></div><p class="resn" id="res"></p><div class="grid" id="grid"></div></div></section>`;
const norm = s => s.toLowerCase().replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/(^|\s)ال/g, '$1').trim();
function runShop() {
  const all = [...PACKS.map(p => ({ c: 'packs', pr: p.price, h: kPack(p), s: norm([p.name, p.line, ...p.items.map(i => i.n)].join(' ')) })), ...ITEMS.map(t => ({ c: t.cat, pr: null, h: kItem(t), s: norm([t.n, t.d, ...t.in.map(p => p.name)].join(' ')) }))], tabs = [['all', 'الكل'], ...CATS.map(c => [c.id, c.n])];
  const draw = an => { const w = norm(find).split(/\s+/).filter(Boolean), hit = all.filter(x => w.every(k => x.s.includes(k))), n = k => hit.filter(x => k === 'all' || x.c === k).length; let l = hit.filter(x => cat === 'all' || x.c === cat); if (sort) l = [...l].sort((a, b) => a.pr === null ? 1 : b.pr === null ? -1 : sort === 'up' ? a.pr - b.pr : b.pr - a.pr);
    $('.fil').innerHTML = tabs.map(([k, t]) => `<button type="button" data-f="${k}" aria-pressed="${k === cat}">${t}<i>${n(k)}</i></button>`).join(''); { const f = $('.fil'), o = $('[aria-pressed=true]', f); f.scrollLeft += o.getBoundingClientRect().left - f.getBoundingClientRect().left - (f.clientWidth - o.offsetWidth) / 2; } $('#res').textContent = l.length ? (find ? `نتايج البحث عن «${find}»` : '') : '';
    $('#grid').innerHTML = l.map(x => x.h).join('') || `<div class="none"><h2>ما لقينا «${esc(find)}»</h2><p>جرّبي كلمة ثانية، أو خلينا نساعدك تختاري.</p><div class="cta"><button class="btn wine" type="button" id="clr">امسحي البحث</button><button class="btn soft" type="button" data-quiz>ساعديني أختار</button></div></div>`; const c = $('#clr'); if (c) c.onclick = () => { find = ''; $('#q').value = ''; cat = 'all'; draw(); $('#q').focus(); };
    if (an && !CALM) [...$('#grid').children].forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: Math.min(i, 8) * 45, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })); };
  $('.fil').onclick = e => { const b = e.target.closest('button'); if (!b) return; cat = b.dataset.f; try { history.replaceState(null, '', cat === 'all' ? '#shop' : '#shop-' + cat); } catch {} draw(1); $(`.fil [data-f=${cat}]`).focus({ preventScroll: true }); };
  $('#q').oninput = e => { find = e.target.value.trim(); draw(); say($('#grid').querySelectorAll('.card').length + ' نتيجة'); }; $('#srt').value = sort; $('#srt').onchange = e => { sort = e.target.value; draw(1); }; V.shop.draw = draw; draw(1);
}

/* ---------- صفحة البكج ---------- */
const perks = [['truck', 'توصيل للبيت', 'لكل المحافظات'], ['cash', 'كاش أو كليك', 'لما نأكد الطلب'], ['tel', 'بنحكي معك', 'قبل ما نبعته']];
V.product = p => `<section class="prod" style="${vars(p)}"><div class="wrap">${crumb([['shop', 'المتجر'], ['', p.short]])}<div class="g">
  <div class="gal"><div class="view" id="view">${back2(SCENE[p.id])}<div class="cam"><div class="shot">${pic(p, 'fetchpriority="high"')}${p.items.map((t, i) => t.x ? `<button class="hot" type="button" data-pc="${i}" style="left:${t.x}%;top:${t.y}%" aria-label="قرّبي على ${t.n}"><b>${i + 1}</b></button>` : '').join('')}</div></div>${TAG[p.id] ? `<em>${TAG[p.id]}</em>` : ''}<button class="back" type="button">الصورة كاملة</button><p class="nov" id="nov" hidden>الليفة موجودة بالبكج، بس مش باينة بهالصورة.</p></div>
    <div class="ths">${p.items.map((t, i) => `<button type="button" data-th="${i}" aria-label="${t.n}">${iimg(t)}</button>`).join('')}</div></div>
  <div class="inf"><div class="tp"><div><h1>${p.name}</h1><p>${count(p)} بعلبة وحدة</p></div><div class="num-xl">${p.price} <small>${p.price > 10 ? 'دينار' : 'دنانير'}</small></div></div><p class="ln">${p.line}</p>
    <div class="pks">${perks.map(([i, a, b]) => `<div><span>${ic(i)}</span><b>${a}</b><small>${b}</small></div>`).join('')}</div>
    <div class="buy" id="buy">${qty(1)}<button class="btn wine" type="button" data-buy>ضيفيه للسلة</button></div><a class="btn soft direct" id="direct" href="#">${ic('wa')} اطلبيه مباشرة عالواتساب</a>
    <div class="ship">${ic('truck')}<label>التوصيل لـ <select id="shipto" aria-label="المحافظة">${CITIES.map(c => `<option>${c}</option>`).join('')}</select></label><output id="fee"></output><p id="feen"></p></div>
    <h2>جوا العلبة</h2><div class="pcs">${p.items.map((t, i) => `<div><button type="button" class="r" data-pc="${i}" aria-expanded="false"><b class="num">${i + 1}</b><span>${t.n}</span>${t.s ? `<small>${t.s}</small>` : ''}${ic('plus', 'pl')}</button><div class="fold"><div><p>${t.d}</p><p><b>الاستعمال:</b> ${t.u}</p></div></div></div>`).join('')}</div>
    <div class="care"><b>قبل أول استعمال</b><p>جرّبي كمية صغيرة على باطن إيدك واستني 24 ساعة. ولا تستعملي السكراب أو الليفة على جلد مجروح أو ملتهب، أو بعد إزالة الشعر مباشرة. وإذا كنتِ حامل أو عندك حالة جلدية، اسألي دكتورك أول.</p></div></div></div></div></section>
  <section class="ses" style="${vars(p)}"><div class="wrap"><div><h2>جلستك، حوالي ${mins(p)} دقيقة</h2><ol>${stepsOf(p).map(s => `<li>${s.t}<span>${mm(s.m)}</span></li>`).join('')}</ol><p>خدي الموبايل معك وخلّيه يعدّلك الوقت، ويحكيلك شو تعملي بكل خطوة.</p><button class="btn gold" type="button" data-live="${p.id}">${ic('clock')} ابدي وضع الجلسة</button></div>${rosette('mini')}</div></section>
  <section class="also2"><header class="hd"><h2>بكجات ثانية</h2></header><div class="wrap grid">${PACKS.filter(o => o !== p).map(kPack).join('')}</div></section>
  <div class="stick" id="stick"><span><b>${p.name}</b><br>${jd(p.price)}</span><button class="btn wine" type="button" data-add="${p.id}">ضيفيه للسلة</button></div>`;
/* ---------- صفحة المنتج المفرد ---------- */
V.item = t => { const c = CATS.find(x => x.id === t.cat), like = ITEMS.filter(o => o !== t && (o.cat === t.cat || o.in.some(p => t.in.includes(p)))).slice(0, 4); return `<section class="prod"><div class="wrap">${crumb([['shop', 'المتجر'], ['shop-' + c.id, c.n], ['', t.n]])}<div class="g"><div class="gal"><div class="view one" style="${vars(t.in[0])}">${back2(SCENE[t.in[0].id])}${iimg(t)}</div></div>
  <div class="inf"><div class="tp"><div><h1>${t.n}</h1><p>${c.n}${t.s ? '، ' + t.s : ''}</p></div></div><p class="ln">${t.d}</p><div class="care"><b>طريقة الاستعمال</b><p>${t.u}</p></div>
  <h2>${t.in.length > 1 ? 'موجود بهالبكجات' : 'موجود بهالبكج'}</h2><div class="inp">${t.in.map(p => `<div><a href="#p-${p.id}" class="ph" aria-hidden="true" tabindex="-1">${back2(SCENE[p.id])}${pic(p)}</a><div><a href="#p-${p.id}"><b>${p.name}</b></a><span>${jd(p.price)}، ${count(p)}</span></div><button class="btn wine" type="button" data-add="${p.id}">ضيفيه</button></div>`).join('')}</div></div></div></div></section>
  <section class="also2"><header class="hd"><h2>بيلبق معه</h2></header><div class="wrap grid">${like.map(kItem).join('')}</div></section>`; };

/* ---------- حركة الرئيسية ---------- */
function rails(r = main) { $$('.rail', r).forEach(w => { const l = $('.rl', w), u = () => { const m = l.scrollWidth - l.clientWidth, x = Math.abs(l.scrollLeft); w.classList.toggle('s0', x < 8); w.classList.toggle('s1', x > m - 8); }, go = d => l.scrollBy({ left: -d * (l.firstElementChild.offsetWidth + 18) * (phone() ? 1 : 2), behavior: SMOOTH }); $('.pv', w).onclick = () => go(-1); $('.nx', w).onclick = () => go(1); l.addEventListener('scroll', u, { passive: true }); on(window, 'resize', u); u(); }); }
function runHome() {
  rails(); const hero = $('#hero'), st = $('.st', hero), ls = $$('.ly', hero), D = [.25, .5, 1, 1.9], trio = $('#trio'); let mx = 0, my = 0, tx = 0, ty = 0, raf = 0;
  const scs = $$('.sc').map(s => ({ s, l: $$('.ly', s), b: $('.big', s) }));
  const move = () => { raf = 0; mx += (tx - mx) * .09; my += (ty - my) * .09; const sy = Math.min(scrollY, innerHeight);
    if (scrollY < hero.offsetHeight) { ls.forEach((l, i) => { l.style.transform = `translate3d(${(-mx * D[i] * 22).toFixed(2)}px,${(-my * D[i] * 9 + sy * [.16, .1, .04, 0][i]).toFixed(2)}px,0)`; }); trio.style.transform = `translate3d(${(-mx * 28).toFixed(2)}px,${(-my * 11 + sy * .04).toFixed(2)}px,0)`; }
    if (Math.abs(tx - mx) + Math.abs(ty - my) > .002) kick(); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(move); };
  const par = () => { for (const { s, l, b } of scs) { const r = s.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; l.forEach((e, i) => { e.style.transform = `translate3d(0,${(-k * [5, 2, 0][Math.min(2, i + (3 - l.length))]).toFixed(2)}%,0)`; }); if (b) b.style.transform = `translate3d(0,${(k * 7).toFixed(2)}%,0) rotate(${(-6 + k * 7).toFixed(2)}deg)`; } };
  if (!CALM) { on(hero, 'pointermove', e => { if (e.pointerType === 'touch') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; kick(); }); on(window, 'scroll', () => { kick(); par(); }, { passive: true }); par(); stop.push(() => cancelAnimationFrame(raf)); }
  /* الحكايات */
  const cf = $('#cf'), cs = $$('#cf button'), N = cs.length; let c = 0, au; const lay = () => { cs.forEach((b, i) => { let o = (i - c + N) % N; if (o > N / 2) o -= N; b.style.setProperty('--o', o); b.style.setProperty('--a', Math.abs(o)); b.classList.toggle('on', !o); b.tabIndex = o ? -1 : 0; }); $$('#dots button').forEach((d, i) => d.setAttribute('aria-current', i === c)); };
  const to = i => { c = (i + N) % N; lay(); }, quit = () => { clearInterval(au); au = 0; }; lay(); if (!CALM) au = setInterval(() => { if (!document.hidden && !root.classList.contains('tale')) to(c + 1); }, 4200); stop.push(quit);
  let sx = null, mv = 0; on(cf, 'pointerdown', e => { sx = e.clientX; mv = 0; quit(); }); on(window, 'pointerup', e => { if (sx === null) return; mv = e.clientX - sx; sx = null; if (Math.abs(mv) > 40) to(c + (mv > 0 ? 1 : -1)); }); on(cf, 'focusin', quit);
  cs.forEach((b, i) => b.onclick = () => { if (Math.abs(mv) > 40) { mv = 0; return; } i === c ? openTale(i) : to(i); }); $$('#dots button').forEach((d, i) => d.onclick = () => { quit(); to(i); }); cf.onkeydown = e => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (d) { to(c + d); cs[c].focus({ preventScroll: true }); } };
  /* الأوعية */
  const bw = $('#bw'), bs = $$('[data-b]', bw), M = bs.length; let q = 0; const pick2 = i => { q = (i + M) % M; const b = BOWLS[q]; bs.forEach((x, j) => { let o = (j - q + M) % M; if (o > M / 2) o -= M; x.style.setProperty('--o', o); x.style.setProperty('--a', Math.abs(o)); x.classList.toggle('on', !o); x.setAttribute('aria-pressed', !o); }); $('#bt2').innerHTML = `<h3>${b.n}</h3><p>${b.k === undefined ? b.d : KNOW[b.k].d}</p><div class="cta">${b.its.map(k => `<a class="chip" href="#i-${k}">${iimg(item(k))}${item(k).n}</a>`).join('')}</div>`; };
  bs.forEach((b, i) => b.onclick = () => { if (Math.abs(m2) < 40) pick2(i); m2 = 0; }); $('.pv', bw).onclick = () => pick2(q - 1); $('.nx', bw).onclick = () => pick2(q + 1); let s2 = null, m2 = 0; on(bw, 'pointerdown', e => { s2 = e.clientX; m2 = 0; }); on(window, 'pointerup', e => { if (s2 === null) return; m2 = e.clientX - s2; s2 = null; if (Math.abs(m2) > 40) pick2(q + (m2 > 0 ? 1 : -1)); }); pick2(0);
}
/* ---------- عارض الحكايات ---------- */
let taleT; const openTale = i => { if (i === false) { clearTimeout(taleT); return layer('tale', false); } const t = TALES[i], box = $('#tale'); let n = 0, t0, left, held = false; const L = 5600;
  box.innerHTML = `<div class="tb">${back2(t.sc)}<div class="ps">${t.s.map(() => '<i><u></u></i>').join('')}</div><header><b>${t.t}</b><button class="x" type="button" data-close aria-label="سكّري">${ic('x')}</button></header><img src="img/${t.im}" alt=""><div class="tx" aria-live="polite"></div><button class="zn a" type="button" aria-label="اللي قبله"></button><button class="zn b" type="button" aria-label="اللي بعده"></button><a class="btn wh" href="#${t.to}" data-close>${t.b}</a></div>`;
  const us = $$('.ps u', box), arm = ms => { clearTimeout(taleT); t0 = Date.now(); left = ms; if (!CALM) taleT = setTimeout(() => show(n + 1), ms); }, show = k => { if (k >= t.s.length) return openTale(false); n = Math.max(0, k); us.forEach((u, j) => { u.getAnimations().forEach(a => a.cancel()); u.style.transform = `scaleX(${j < n ? 1 : 0})`; }); if (CALM) us[n].style.transform = 'none'; else us[n].animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: L, fill: 'forwards' }); $('.tx', box).innerHTML = `<h2>${t.s[n][0]}</h2><p>${t.s[n][1]}</p>`; arm(L); };
  const hold = o => { if (CALM || o === held) return; held = o; us[n].getAnimations().forEach(a => o ? a.pause() : a.play()); if (o) { clearTimeout(taleT); left -= Date.now() - t0; } else arm(left); }; let dn = 0; $$('.zn', box).forEach((z, j) => { z.onpointerdown = () => { dn = Date.now(); hold(true); }; z.onpointerup = z.onpointerleave = () => hold(false); z.onclick = () => { if (Date.now() - dn > 350 && dn) return void (dn = 0); show(n + (j ? 1 : -1)); }; }); box.onkeydown = e => { if (e.key === 'ArrowLeft') show(n + 1); if (e.key === 'ArrowRight') show(n - 1); };
  show(0); layer('tale', true, '#tale'); };
/* ---------- مساعدة الاختيار ---------- */
function quiz() {
  const box = $('#quiz'), a = [];
  const shell = (n, p, h, side) => { box.setAttribute('style', vars(p)); box.innerHTML = `<div class="qz"><div class="qh"><div class="bar3" aria-hidden="true">${[0, 1, 2].map(i => ic('star', i <= n ? 'on' : '')).join('')}</div><button class="x" type="button" data-close aria-label="سكّري">${ic('x')}</button></div><div class="st">${h}</div></div><div class="qs">${side}</div>`; box.scrollTop = 0; };
  const ask = n => { const k = QUIZ[n], p = PACKS[n]; shell(n, p, `<p>سؤال ${n + 1} من 3</p><h2 tabindex="-1">${k.q}</h2><div class="opts">${k.o.map((o, i) => `<button type="button" data-o="${i}" class="${a[n] === i ? 'on' : ''}">${o.t}</button>`).join('')}</div>${n ? '<button class="lk" type="button" data-prev>السؤال اللي قبله</button>' : ''}`, niche(p));
    $$('[data-o]', box).forEach(b => b.onclick = () => { a[n] = +b.dataset.o; n < 2 ? ask(n + 1) : end(); }); const v = $('[data-prev]', box); if (v) v.onclick = () => ask(n - 1); $('h2', box).focus({ preventScroll: true }); };
  const end = () => {
    const [x, y] = [QUIZ[0].o[a[0]], QUIZ[1].o[a[1]]], max = QUIZ[2].o[a[2]].max, sc = p => (x.s[p.id] || 0) + (y.s[p.id] || 0) + (p.id === 'aker' ? .5 : 0), rank = l => [...l].sort((m, n) => sc(n) - sc(m));
    const top = rank(PACKS)[0], ok = rank(PACKS.filter(p => p.price <= max)), p = ok[0], alt = ok.find(o => o !== p && sc(o) > .5), why = [x, y].filter(o => o.s[p.id]).map(o => o.w); if (max < 99) why.push(`ضمن ميزانيتك، بـ${jd(p.price)}`); if (why.length < 2) why.push(`${count(p)} بعلبة وحدة`);
    shell(2, p, `<p>لون روحك اليوم</p><h2 tabindex="-1" class="res">${p.name}</h2><ul class="why">${why.map(w => `<li>${ic('tick')}${w}</li>`).join('')}</ul>${top !== p ? `<p class="note">الأقرب لإجاباتك هو ${top.name}، بس سعره ${jd(top.price)} وهاد فوق الميزانية اللي اخترتيها.</p>` : ''}<div class="cta"><button class="btn solid" type="button" id="qadd">ضيفيه، ${jd(p.price)}</button><a class="btn ghost" href="#p-${p.id}" data-close>التفاصيل</a></div><p>${alt ? `وقريب منه: <a class="lk" href="#p-${alt.id}" data-close>${alt.name}</a> ` : ''}<button class="lk" type="button" id="qre">أعيد الأسئلة</button></p>`, niche(p));
    $('#qadd').onclick = () => { openQuiz(false); add(p.id); }; $('#qre').onclick = () => { a.length = 0; ask(0); }; $('h2', box).focus({ preventScroll: true }); say('بنرشّحلك ' + p.name);
  };
  ask(0);
}

const pick = (g, v, i, t, d, c) => `<label class="pick"><input type="radio" name="${g}" id="${g}-${v}" value="${v}" ${c ? 'checked' : ''}>${ic(i)}<b>${t}</b><span>${d}</span></label>`;
const steps = n => `<ol class="steps" aria-label="خطوات الطلب">${['السلة', 'معلوماتك', 'التأكيد'].map((t, i) => `<li class="${i === n ? 'on' : i < n ? 'ok' : ''}" ${i === n ? 'aria-current="step"' : ''}><b>${ic('star', '')}<i>${i < n ? ic('tick') : i + 1}</i></b>${t}</li>`).join('')}</ol>`;
V.order = () => !pieces() ? `<section class="order"><div class="wrap empty">${ic('plus', '')}<h1>سلتك فاضية</h1><p>اختاري بكج أول، وبنكمّل من هون.</p><a class="btn wine" href="#shop">شوفي البكجات</a></div></section>` : `<section class="order"><div class="wrap">${steps(1)}<h1 class="h1">معلومات الطلب</h1><form class="g" id="of" novalidate><div>
    <fieldset><legend>كيف بتحبي تطلبي؟</legend><div class="two">${pick('via', 'form', 'form', 'بالفورم', 'بنتواصل معك ونأكد الطلب', 1)}${pick('via', 'wa', 'wa', 'بالواتساب', 'رسالة جاهزة فيها طلبك')}</div></fieldset>
    <fieldset><legend>لوين نبعته؟</legend><div class="two"><div class="f"><label for="nm">الاسم</label><input id="nm" autocomplete="name"><span class="er"></span></div><div class="f"><label for="ph">رقم الموبايل</label><input id="ph" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" style="text-align:right" placeholder="079 000 0000"><span class="er"></span></div>
      <div class="f"><label for="ct">المحافظة</label><select id="ct"><option value="">اختاري المحافظة</option>${CITIES.map(c => `<option>${c}</option>`).join('')}</select><span class="er"></span></div><div class="f"><label for="ad">المنطقة والشارع</label><input id="ad" autocomplete="street-address"><span class="er"></span></div><div class="f all"><label for="nt">ملاحظات (اختياري)</label><textarea id="nt"></textarea></div></div></fieldset>
    <fieldset><legend>كيف بتدفعي؟</legend><div class="two">${pick('pay', 'cash', 'cash', 'كاش', 'للمندوب لما تستلمي', 1)}${pick('pay', 'cliq', 'click', 'كليك', 'بنبعتلك اسم التحويل مع التأكيد')}</div></fieldset></div>
  <aside class="bill"><h2>طلبك</h2><div class="tot" id="tot"></div><div id="gobox"></div></aside></form></div></section>`;

const folds = (sel, cb) => { const all = $$(sel), set = (b, o) => { all.forEach(x => { const s = x === b && o; x.setAttribute('aria-expanded', s); x.nextElementSibling.classList.toggle('on', s); }); cb?.(o ? b : null); }; all.forEach(b => b.onclick = () => set(b, b.getAttribute('aria-expanded') !== 'true')); return i => set(all[i], true); };
/* قطع الزليج بتيجي من برا لمكانها. n من 0 لـ 1 */
const ease = x => 1 - (1 - x) ** 3;
function runProduct(p) {
  let q = 1; $$('[data-th]').forEach(b => b.onclick = () => { open(+b.dataset.th); if (phone()) $('#view').scrollIntoView({ block: 'nearest', behavior: SMOOTH }); }); const v = $('#view'), shot = $('.shot', v), buy = $('#buy'), saved = store.get('rouh-draft', {}).ct;
  const open = folds('.pcs [data-pc]', b => { const it = b ? p.items[+b.dataset.pc] : null; $('#nov').hidden = !(it && !it.x); zoom(shot, it, phone() ? 1.8 : 2.1); v.classList.toggle('zoomed', !!(it && it.x)); });
  $$('.hot').forEach(h => h.onclick = () => open(+h.dataset.pc)); const shut = () => { const b = $('.pcs [aria-expanded=true]'); if (b) b.click(); }; $('.back', v).onclick = shut;
  const wa = () => { $('#direct').href = `https://wa.me/${SHOP.wa}?text=` + encodeURIComponent(`مرحبا روح كير، بدي أطلب:\n• ${p.name} × ${q} = ${jd(p.price * q)}`); }; wa();
  buy.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.q) { q = Math.min(20, Math.max(1, q + +b.dataset.q)); $('.qty b', buy).textContent = q; $('[data-q="-1"]', buy).disabled = q < 2; wa(); } else { shut(); add(p.id, q, b, 0, $('img', shot)); } };
  const sel = $('#shipto'), fee = () => { const am = sel.value === 'عمّان'; $('#fee').textContent = am ? jd(SHOP.amman) : 'بنأكدها معك'; $('#feen').textContent = am ? `يعني البكج واصل لبابك بـ${jd(p.price + SHOP.amman)}.` : 'بنحكيلك الأجرة قبل ما نبعت الطلب.'; }; if (saved) sel.value = saved; fee(); sel.onchange = () => { fee(); store.set('rouh-draft', { ...store.get('rouh-draft', {}), ct: sel.value }); };
  if (!CALM) shot.animate([{ transform: 'translateY(30%) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 900, delay: 200, easing: 'cubic-bezier(.2,1.25,.35,1)', fill: 'backwards' });
  const st = $('#stick'), io = new IntersectionObserver(([e]) => { const o = !e.isIntersecting && (e.boundingClientRect.top < 0 || phone()); st.classList.toggle('on', o); root.classList.toggle('hasstick', o); }, { rootMargin: '0px 0px -84px 0px', threshold: .6 }); io.observe(buy); stop.push(() => { io.disconnect(); root.classList.remove('hasstick'); });
}
/* ---------- وضع الجلسة: الزليج بيكتمل مع الوقت ---------- */
let livePack = 'aker';
V.session = () => { const p = by(livePack); return `<section class="live" style="${vars(p)}"><div class="wrap start"><div><h1>وضع الجلسة</h1><p>خدي الموبايل معك على الحمّام. بنعدّلك الوقت، وبنحكيلك شو تعملي وشو تمسكي بإيدك بكل خطوة، وبنرنّلك لما تخلص. وكل ما مشى الوقت، بتتركّب نجمتك.</p><p><b>أي بكج معك؟</b></p><div class="lp" id="lp">${PACKS.map(o => `<button type="button" data-l="${o.id}" aria-pressed="${o === p}">${star(o)}<span>${o.short}</span></button>`).join('')}</div><button class="btn gold" type="button" id="lgo">${ic('play')} ابدي، حوالي ${mins(p)} دقيقة</button><p class="sm">إذا دختي أو انزعجتي من البخار، وقّفي واطلعي ارتاحي.</p></div>${rosette('mini')}</div></section>`; };
function runSession() {
  root.classList.add('onlive'); stop.push(() => root.classList.remove('onlive')); 
  $('#lp').onclick = e => { const b = e.target.closest('button'); if (b) { livePack = b.dataset.l; stop.forEach(f => f()); stop = []; main.innerHTML = V.session(); runSession(); $(`[data-l=${livePack}]`).focus(); } };
  $('#lgo').onclick = () => { let ac; try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch {} session(by(livePack), ac); };
}
const HOLD = { 1: ['soap'], 2: ['glove'], 3: ['aker-scrub', 'nila-scrub', 'coffee-scrub', 'nila-mask'], 4: ['rose', 'shea', 'cocoa', 'rosewater', 'musk', 'foot'] };
function session(p, ac) {
  const S = stepsOf(p), box = $('.live'), T = tiles(); let n = 0, left = 0, total = 1, run = true, end = 0, iv, lock, lit = -1;
  const ping = () => { if (!ac) return; [523, 659, 784].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .22; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + 1.4); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 1.5); }); };
  try { navigator.wakeLock?.request('screen').then(l => { lock = l; }, () => {}); } catch {}
  box.innerHTML = `<div class="wrap run"><div class="lt"><div class="sayl" aria-live="polite"></div><div class="tm"><b role="timer"></b><small></small></div><ol class="plan">${S.map((s, i) => `<li><button type="button" data-n="${i}">${s.t}<span>${mm(s.m)}</span></button></li>`).join('')}</ol><div class="ctl"><button type="button" class="btn gold" data-c="pp"></button><button type="button" class="btn ghost" data-c="more">+ دقيقة</button><button type="button" class="btn ghost sq" data-c="prev" aria-label="الخطوة السابقة">${ic('back')}</button><button type="button" class="btn ghost sq" data-c="next" aria-label="الخطوة الجاية">${ic('go')}</button></div></div>${rosette('grow')}</div>`;
  const ps = $$('.grow path', box); { const g0 = $('.grow g', box), gh = g0.cloneNode(true); gh.classList.add('ghost'); g0.before(gh); } const grow = f => { const k = Math.min(ps.length, Math.max(1, Math.round(f * ps.length))); if (k === lit) return; lit = k; ps.forEach((e, i) => { const [x, y] = pol(420, T[i].a); e.style.transform = i < k ? 'none' : `translate(${x}px,${y}px) rotate(180deg)`; e.style.opacity = i < k ? 1 : 0; }); };
  const pp = () => { $('[data-c=pp]', box).innerHTML = run ? ic('pause') + 'وقّفي' : ic('play') + 'كمّلي'; };
  const tick = () => { if (run) left = Math.max(0, Math.round((end - Date.now()) / 1000)); $('.tm b', box).textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); grow((n + 1 - left / total) / S.length); if (run && left <= 0) { ping(); n < S.length - 1 ? to(n + 1) : finish(); } };
  const to = i => { n = i; const s = S[i]; left = total = s.m * 60; end = Date.now() + left * 1000; const hold = p.items.filter(t => (HOLD[s.i] || []).includes(t.k)).map(t => t.n); $('.sayl', box).innerHTML = `<h1>${s.t}</h1><p>${s.d}</p>${hold.length ? `<p class="hand">بإيدك هلأ: ${hold.join('، ')}</p>` : ''}`; $('.tm small', box).textContent = `خطوة ${i + 1} من ${S.length}`; $$('.plan li', box).forEach((l, j) => l.className = j === i ? 'on' : j < i ? 'ok' : ''); $('[data-c=prev]', box).disabled = !i; pp(); tick(); };
  const finish = () => { clearInterval(iv); lock?.release?.(); box.innerHTML = `<div class="wrap start"><div><h1>نعيمًا</h1><p>خلصت جلستك واكتملت نجمتك. اشربي مي، ودلّلي حالك شوي. مرة بالأسبوع بتكفي لمعظم الناس.</p><div class="cta"><a class="btn gold" href="#home">الرئيسية</a><a class="btn ghost" href="#p-${p.id}">اطلبي البكج مرة ثانية</a></div></div>${rosette('mini spin')}</div>`; say('خلصت الجلسة، نعيمًا'); };
  $('.ctl', box).onclick = e => { const c = e.target.closest('button')?.dataset.c; if (!c) return; if (c === 'pp') { run = !run; if (run) end = Date.now() + left * 1000; pp(); tick(); } if (c === 'more') { left += 60; total = Math.max(total, left); end += 60000; if (!run) end = Date.now() + left * 1000; tick(); } if (c === 'prev') to(Math.max(0, n - 1)); if (c === 'next') n < S.length - 1 ? to(n + 1) : finish(); };
  $('.plan', box).onclick = e => { const b = e.target.closest('button'); if (b) to(+b.dataset.n); };
  to(0); scrollTo(0, 0); iv = setInterval(tick, 500); stop.push(() => { clearInterval(iv); lock?.release?.(); ac?.close?.(); });
}
/* ---------- الطلب ---------- */
const F = ['nm', 'ph', 'ct', 'ad', 'nt'];
function runOrder() {
  const f = $('#of'); if (!f) return; const sv = store.get('rouh-draft', {}); F.forEach(i => { if (sv[i]) $('#' + i).value = sv[i]; }); ['via', 'pay'].forEach(n => { const r = sv[n] && $(`#${n}-${sv[n]}`); if (r) r.checked = true; });
  const val = i => $('#' + i).value.trim(), rad = n => $(`[name=${n}]:checked`).value;
  const num = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d+]/g, '').replace(/^(\+|00)?962/, '0').replace(/^00/, '0').replace(/^7/, '07');
  const rules = { nm: v => v.length < 2 && 'اكتبي اسمك عشان المندوب يعرف مين بيسأل عنه', ph: v => !/^07[789]\d{7}$/.test(num(v)) && (num(v).length < 10 ? 'الرقم ناقص، لازم 10 أرقام' : 'لازم يبدأ بـ 077 أو 078 أو 079، ومن 10 أرقام'), ct: v => !v && 'اختاري المحافظة عشان نحسب التوصيل', ad: v => v.length < 3 && 'اكتبي المنطقة والشارع' };
  const check = i => { const e = rules[i](val(i)) || '', el = $('#' + i), s = el.nextElementSibling; s.textContent = e; s.id = i + '-er'; el.setAttribute('aria-invalid', !!e); el.setAttribute('aria-describedby', s.id); return !e; };
  const fee = () => val('ct') === 'عمّان' ? SHOP.amman : null;
  const text = () => ['مرحبا روح كير، بدي أطلب:', ...lines().map(l => `• ${l.p.name} × ${l.q} = ${jd(l.p.price * l.q)}`), `المجموع: ${jd(sub())}` + (fee() ? ` + توصيل ${jd(fee())} = ${jd(sub() + fee())}` : ' + التوصيل'), '', 'الاسم: ' + val('nm'), 'الموبايل: ' + num(val('ph')), `العنوان: ${val('ct')}، ${val('ad')}`, 'الدفع: ' + (rad('pay') === 'cash' ? 'كاش عند الاستلام' : 'كليك'), ...(val('nt') ? ['ملاحظات: ' + val('nt')] : [])].join('\n');
  const valid = () => { const bad = Object.keys(rules).filter(i => !check(i)); if (bad.length) { const el = $('#' + bad[0]); el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'center', behavior: SMOOTH }); say(bad.length + ' خانات بدها تعبئة'); } return !bad.length; };
  const upd = () => { store.set('rouh-draft', Object.fromEntries([...F.map(i => [i, $('#' + i).value]), ['via', rad('via')], ['pay', rad('pay')]]));
    $('#tot').innerHTML = lines().map(l => `<div class="bl"><span class="bt" style="${vars(l.p)}">${pic(l.p)}</span><span>${l.p.name}${l.q > 1 ? ' × ' + l.q : ''}</span><span>${jd(l.p.price * l.q)}</span></div>`).join('') + `<button class="rm" type="button" data-bag style="justify-self:start">عدّلي السلة</button><hr><div><span>التوصيل</span><span>${fee() ? jd(fee()) : val('ct') ? 'بنأكدها معك' : 'اختاري المحافظة'}</span></div><div class="big"><span>${fee() ? 'المجموع' : 'المجموع قبل التوصيل'}</span><span>${jd(sub() + (fee() || 0))}</span></div>`;
    const wa = rad('via') === 'wa', k = wa ? 'wa' : 'form', go = $('#gobox'); if (go.dataset.k !== k) { go.dataset.k = k; go.innerHTML = wa ? `<a class="btn wa" id="send">${ic('wa')}ابعتي الطلب عالواتساب</a><p>بتنفتح رسالة فيها كل التفاصيل، وإنتِ بتكبسي إرسال.</p>` : `<button class="btn gold" type="submit">أكّدي الطلب</button><p>ما بتدفعي إشي هلأ. بنتواصل معك أول.</p>`; if (wa) $('#send').addEventListener('click', e => { if (!valid()) e.preventDefault(); }); } if (wa) $('#send').href = `https://wa.me/${SHOP.wa}?text=` + encodeURIComponent(text()); };
  f.addEventListener('input', e => { if (e.target.getAttribute?.('aria-invalid') === 'true') check(e.target.id); upd(); }); f.addEventListener('change', e => { if (rules[e.target.id]) check(e.target.id); upd(); });
  $('#ph').addEventListener('blur', e => { const n = num(e.target.value); if (/^07[789]\d{7}$/.test(n)) e.target.value = n.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3'); });
  f.addEventListener('submit', e => { e.preventDefault(); if (rad('via') === 'wa') return $('#send').click(); if (!valid()) return; const name = val('nm'), ph = val('ph'), pay = rad('pay'), l = lines(), t = sub() + (fee() || 0), hf = fee();
    main.innerHTML = `<section class="order"><div class="wrap">${steps(2)}<div class="done">${rosette('win')}<div><h1>تسلمي ${esc(name)}، وصلنا طلبك</h1><p>${l.map(x => x.p.name + (x.q > 1 ? ' × ' + x.q : '')).join('، ')}. ${jd(t)}${hf ? ' مع التوصيل' : ' قبل التوصيل'}.</p><ol class="line3"><li><b>هلأ</b><span>طلبك مسجّل عنا</span></li><li><b>بنحكي معك</b><span>على <span class="ltr">${esc(ph)}</span>، نأكد العنوان والموعد</span></li><li><b>بيوصلك لباب البيت</b><span>${pay === 'cliq' ? 'الدفع كليك، وبنبعتلك اسم التحويل مع التأكيد' : 'الدفع كاش للمندوب'}</span></li></ol><p class="proto">نموذج تصميم: الطلب ما انبعت لحدا لسا. بيشتغل لما نربطه بالداشبورد.</p><div class="cta"><a class="btn wine" href="#session">جرّبي وضع الجلسة</a><a class="lk" href="#home">ارجعي للرئيسية</a></div></div></div></div></section>`;
    if (!CALM) { const T = tiles(); $$('.win path').forEach((p, i) => { const [x, y] = pol(420, T[i].a); p.animate([{ transform: `translate(${x}px,${y}px) rotate(180deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1000, delay: T[i].g * 170 + (i % 8) * 25, easing: 'cubic-bezier(.2,1.1,.3,1)', fill: 'backwards' }); }); }
    livePack = l[0].p.id; view = 'done'; cart = {}; drawCart(); store.set('rouh-draft', { ct: sv.ct }); scrollTo(0, 0); say('تم تأكيد الطلب'); });
  upd();
}

/* ---------- التنقّل: كل رجعة بترجعك لنفس المكان ---------- */
const IN = ['hero', 'packs', 'tales', 'aker', 'sets', 'gold', 'cats', 'ing', 'pink', 'faq'], VIEWS = ['shop', 'order', 'session'], pos = {}; let click = false, cur = '', moving = false, lastXY = [innerWidth / 2, innerHeight / 2]; addEventListener('pointerdown', e => { lastXY = [e.clientX, e.clientY]; }, true);
const target = h => h.startsWith('p-') && by(h.slice(2)) ? h : h.startsWith('i-') && item(h.slice(2)) ? h : h.startsWith('shop-') ? 'shop' : VIEWS.includes(h) ? h : 'home';
const jump = (h, b) => { const e = $('#' + h); if (e) e.scrollIntoView({ behavior: b }); };
function render(h, y) {
  stop.forEach(f => f()); stop = []; head.classList.remove('stuck'); const t = target(h), p = t.startsWith('p-') && by(t.slice(2)), it = t.startsWith('i-') && item(t.slice(2)); view = t; root.dataset.v = p || it ? 'p' : t; if (t === 'shop') { cat = CATS.some(c => 'shop-' + c.id === h) ? h.slice(5) : 'all'; } main.innerHTML = p ? V.product(p) : it ? V.item(it) : V[t]();
  p ? runProduct(p) : it ? 0 : t === 'shop' ? runShop() : t === 'order' ? runOrder() : t === 'session' ? runSession() : runHome();
  scrollTo({ top: y || 0, behavior: 'instant' }); if (!y && t === 'home' && IN.includes(h)) jump(h, 'instant'); bar();
  $$('#nav>a,.tabs a').forEach(a => { const x = a.hash.slice(1); x === t ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }); if (p || it) $('.tabs a[href="#shop"]').setAttribute('aria-current', 'true');
  document.title = (p || it ? (p ? p.name : it.n) + ' | ' : { shop: 'المتجر | ', order: 'الطلب | ', session: 'وضع الجلسة | ' }[t] || 'متجر ') + 'روح كير';
}
function route() {
  const h = location.hash.slice(1) || 'home', t = target(h), byClick = click; click = false; openCart(false); openQuiz(false); openTale(false); menu(false);
  if (h === 'main') return; if (t === view && t === 'home') { cur = h; return IN.includes(h) ? jump(h, SMOOTH) : scrollTo({ top: 0, behavior: SMOOTH }); } if (t === view) { if (t === 'shop') { cat = CATS.some(c => 'shop-' + c.id === h) ? h.slice(5) : 'all'; V.shop.draw(1); scrollTo({ top: 0, behavior: SMOOTH }); } return; }
  const y = byClick || !view ? 0 : pos[t]; cur = h; if (!view || CALM) return render(h, y); 
  const p = t.startsWith('p-') && by(t.slice(2)), w = $('#wipe'), [x, z] = lastXY, R = Math.hypot(innerWidth, innerHeight); w.style.background = p ? p.c.bg : t === 'session' ? by(livePack).c.deep : '#fff3ea'; moving = true;
  w.animate([{ clipPath: `circle(0 at ${x}px ${z}px)` }, { clipPath: `circle(${R}px at ${x}px ${z}px)` }], { duration: 430, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'forwards' }).onfinish = () => { render(location.hash.slice(1) || 'home', y); moving = false; if (byClick) main.focus({ preventScroll: true }); w.animate([{ clipPath: 'circle(150%)', opacity: 1 }, { clipPath: 'circle(150%)', opacity: 0 }], { duration: 320, fill: 'forwards' }).onfinish = () => w.getAnimations().forEach(a => a.cancel()); };
}
const menu = o => { head.classList.toggle('open', o); $('#menu').setAttribute('aria-expanded', o); };
const bar = () => { head.classList.toggle('stuck', scrollY > 40); };
addEventListener('scroll', () => { bar(); if (view && !moving) pos[view] = scrollY; }, { passive: true }); addEventListener('hashchange', route);
try { history.scrollRestoration = 'manual'; } catch {}
document.addEventListener('click', e => {
  const t = e.target, a = t.closest('[data-add]'), q = t.closest('#draw [data-q]'), r = t.closest('[data-rm]'), lv = t.closest('[data-live]');
  if (a) { const bx = a.closest('.gc,.card,.set,.sc,.inp>div'); add(a.dataset.add, 1, a, 'quiet' in a.dataset, bx ? $('.big img,.im img,.ph>img', bx) : null); }
  if (q) { const id = q.dataset.id, d = q.dataset.q; cart[id] = Math.min(20, Math.max(1, cart[id] + +d)); drawCart(); $(`#draw [data-id="${id}"][data-q="${d}"]`)?.focus(); }
  if (r) { const id = r.dataset.rm, n = cart[id]; delete cart[id]; drawCart(); $('#draw').focus(); toast(`شلنا ${by(id).name}`, () => { cart[id] = n; drawCart(); if (view === 'order') render('order'); }); }
  if ((q || r || a) && view === 'order') { if (!pieces()) render('order'); else $('#of')?.dispatchEvent(new Event('change')); }
  if (lv) { livePack = lv.dataset.live; click = true; location.hash = 'session'; }
  if (t.closest('[data-quiz]')) openQuiz(true); else if (t.closest('[data-close]') || t.id === 'veil') { openCart(false); openQuiz(false); openTale(false); }
  if (t.closest('#find')) { menu(false); click = true; if (view === 'shop') $('#q').focus(); else { location.hash = 'shop'; const w = setInterval(() => { const q = $('#q'); if (q) { clearInterval(w); q.focus(); } }, 60); setTimeout(() => clearInterval(w), 2500); } }
  if (t.closest('#bag,[data-bag]')) { menu(false); openCart(true); } if (t.closest('#menu')) menu(!head.classList.contains('open'));
  const l = t.closest('a[href^="#"]'); if (l && !e.defaultPrevented) { click = true; if (l.hash === location.hash) route(); }
});
addEventListener('keydown', e => { if (e.key === 'Escape') { openCart(false); openQuiz(false); openTale(false); menu(false); }
  const box = root.classList.contains('tale') ? '#tale' : root.classList.contains('quiz') ? '#quiz' : root.classList.contains('cart-open') ? '#draw' : ''; if (e.key === 'Tab' && box) { const f = $$('a[href],button:not(:disabled)', $(box)), i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } } });
$$('#nav>a').forEach((a, i) => a.style.setProperty('--i', i));
drawCart(); route();
}
