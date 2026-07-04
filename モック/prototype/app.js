// 伍り寿し 顧客向け予約フロー（A型：価格ロック・前払い）
// 依存：store.js（GS）、i18n.js（I18N, makeT）

const t = makeT(GS.getLang);

const state = {
  step: 'home',          // home → date → detail → guest → pay → done
  dateISO: null,
  slot: null,            // GS.SLOTSの要素
  priceInfo: null,       // 選択時にロックした価格
  party: 2,
  guest: { name: '', email: '', diet: [], note: '' },
  booking: null
};

const STEPS = ['date', 'detail', 'guest', 'pay'];

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function yen(n) { return '¥' + Number(n).toLocaleString('ja-JP'); }

function fmtDate(iso) {
  const lang = GS.getLang();
  const d = new Date(iso + 'T00:00:00');
  const dwJa = ['日', '月', '火', '水', '木', '金', '土'];
  const dwEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  if (lang === 'en') return (d.getMonth() + 1) + '/' + d.getDate() + ' (' + dwEn[d.getDay()] + ')';
  return (d.getMonth() + 1) + '/' + d.getDate() + '（' + dwJa[d.getDay()] + '）';
}

function nextDates(n) {
  const out = [];
  const base = new Date();
  for (let i = 0; i < n; i++) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    out.push(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'));
  }
  return out;
}

/* ---------- 各ステップの描画 ---------- */

function viewHome() {
  const c = GS.catchOfDay();
  const published = c && c.published && c.items.length > 0;
  const sample = [
    { name: GS.getLang() === 'en' ? 'Kue (longtooth grouper)' : 'クエ', origin: GS.getLang() === 'en' ? 'Itoshima, line-caught' : '糸島・一本釣り', tag: GS.getLang() === 'en' ? 'Star of the day' : '本日の主役' },
    { name: GS.getLang() === 'en' ? 'Swordtip squid' : 'ケンサキイカ', origin: GS.getLang() === 'en' ? 'Yobuko' : '呼子', tag: '' },
    { name: GS.getLang() === 'en' ? 'Rosy seabass' : 'アカムツ', origin: GS.getLang() === 'en' ? 'Iki, Nagasaki' : '長崎・壱岐', tag: GS.getLang() === 'en' ? 'Rare' : '希少' }
  ];
  const items = published ? c.items : sample;
  const netaRows = items.map(x =>
    `<div class="neta"><span class="dot"></span><div><span class="nm">${esc(x.name)}</span><span class="og">${esc(x.origin || '')}</span></div>${x.tag ? `<span class="tag">${esc(x.tag)}</span>` : ''}</div>`
  ).join('');

  return `
    <section class="hero">
      <span class="tate">一期一会</span>
      <h2>${t('heroTitle').replace('\n', '<br>')}</h2>
      <p class="sub">${t('heroSub')}</p>
      <div class="cta-row">
        <button class="btn btn-seal" style="width:auto;padding:14px 28px" onclick="go('date')">${t('heroCta')}</button>
      </div>
    </section>
    <main class="view">
      <div class="card reveal">
        <div class="kicker">${t('todayCatch')}${published ? '' : ' ｜ ' + t('sampleTag')}</div>
        ${netaRows}
        <p class="note" style="margin-top:12px">${published ? t('catchNote') : t('noCatch')}</p>
      </div>
    </main>`;
}

function viewDate() {
  const dates = nextDates(7);
  if (!state.dateISO) state.dateISO = dates[0];
  const chips = dates.map(iso => {
    const d = new Date(iso + 'T00:00:00');
    const dw = GS.getLang() === 'en' ? ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][d.getDay()] : ['日', '月', '火', '水', '木', '金', '土'][d.getDay()];
    return `<div class="date-chip ${iso === state.dateISO ? 'sel' : ''}" onclick="pickDate('${iso}')"><div class="dw">${dw}</div><div class="dd">${d.getDate()}</div></div>`;
  }).join('');

  const slots = GS.SLOTS.map(slot => {
    const p = GS.priceOf(state.dateISO, slot);
    const full = p.remaining === 0;
    const badges = [];
    if (slot.badge === 'early') badges.push(`<span class="badge early">${t('badgeEarly')}</span>`);
    if (slot.badge === 'popular') badges.push(`<span class="badge">${t('badgePopular')}</span>`);
    if (!full && p.scarce > 0) badges.push(`<span class="badge scarce">${t('badgeScarce')}</span>`);
    const sel = state.slot && state.slot.id === slot.id ? 'sel' : '';
    return `
      <button class="slot ${sel} ${full ? 'full' : ''}" ${full ? 'disabled' : ''} onclick="pickSlot('${slot.id}')">
        <div><div class="t">${slot.time}</div><div class="sub">${full ? t('full') : t('seatsLeft', { n: p.remaining })} ${badges.join(' ')}</div></div>
        <div class="price">${yen(p.total)}<span class="lock">🔒 ${t('lockLabel')}</span></div>
      </button>`;
  }).join('');

  const ready = !!state.slot;
  return `
    ${stepHead(1, t('stepDate'))}
    <main class="view">
      <div class="weather reveal"><span>☀️</span><div>${fmtDate(state.dateISO)} <b>${t('weather')}</b></div></div>
      <div class="dates reveal">${chips}</div>
      ${slots}
      <p class="note reveal">${t('priceNote')}</p>
    </main>
    <div class="foot">
      <button class="btn btn-primary" ${ready ? '' : 'disabled'} onclick="lockAndGo()">${t('next')}${ready ? '（' + state.slot.time + '）' : ''}</button>
      <button class="btn btn-ghost" onclick="go('home')">${t('back')}</button>
    </div>`;
}

function viewDetail() {
  const p = state.priceInfo;
  const slotRowKey = state.slot.id === 'early' ? 'slotRowEarly' : state.slot.id === 'peak' ? 'slotRowPeak' : 'slotRowLate';
  const adjClass = p.adj < 0 ? 'down' : 'up';
  const adjSign = p.adj < 0 ? '−' : '+';
  const total = p.total * state.party;
  const maxParty = Math.min(p.remaining, GS.CAPACITY);

  return `
    ${stepHead(2, t('stepDetail'))}
    <main class="view">
      <div class="card reveal">
        <div class="price-hero">
          <div class="amt"><span class="yen">¥</span>${p.total.toLocaleString('ja-JP')}</div>
          <div class="cap">${t('omakase')} ・ ${fmtDate(state.dateISO)} ${state.slot.time}</div>
          <div class="lockchip">🔒 ${t('lockchip')}</div>
        </div>
        <div class="rows">
          <div class="row"><span>${t('baseRow')}</span><b>${yen(p.base)}</b></div>
          <div class="row"><span>${t(slotRowKey)}</span><b class="${adjClass}">${adjSign}${yen(Math.abs(p.adj))}</b></div>
          ${p.scarce > 0 ? `<div class="row"><span>${t('scarceRow')}</span><b class="up">+${yen(p.scarce)}</b></div>` : ''}
        </div>
      </div>
      <div class="card reveal">
        <h3>${t('partyRow')}</h3>
        <div class="stepper">
          <button onclick="setParty(-1)" ${state.party <= 1 ? 'disabled' : ''}>−</button>
          <div class="n">${state.party}<small> ${t('people')}</small></div>
          <button onclick="setParty(1)" ${state.party >= maxParty ? 'disabled' : ''}>＋</button>
        </div>
        <div class="row" style="border-top:1px dashed var(--paper-line);margin-top:8px"><span>${t('totalRow')}</span><b style="font-size:16px">${yen(total)}</b></div>
      </div>
      <p class="note reveal">${t('contentNote')}</p>
    </main>
    <div class="foot">
      <button class="btn btn-primary" onclick="go('guest')">${t('confirmDetail')}</button>
      <button class="btn btn-ghost" onclick="go('date')">${t('back')}</button>
    </div>`;
}

function viewGuest() {
  const g = state.guest;
  const diets = [
    { id: 'allergy', label: t('dietAllergy') },
    { id: 'halal', label: t('dietHalal') },
    { id: 'vege', label: t('dietVege') },
    { id: 'noraw', label: t('dietNoRaw') }
  ];
  const checks = diets.map(d =>
    `<label><input type="checkbox" value="${d.id}" ${g.diet.includes(d.id) ? 'checked' : ''} onchange="toggleDiet('${d.id}')"> ${d.label}</label>`
  ).join('');

  return `
    ${stepHead(3, t('stepGuest'))}
    <main class="view">
      <div class="card reveal">
        <div class="field"><label>${t('guestName')}</label><input type="text" id="f-name" value="${esc(g.name)}" autocomplete="name"></div>
        <div class="field"><label>${t('guestEmail')}</label><input type="email" id="f-email" value="${esc(g.email)}" autocomplete="email" placeholder="you@example.com"></div>
        <p class="err" id="guest-err">${t('guestErr')}</p>
      </div>
      <div class="card reveal">
        <h3>${t('dietTitle')}</h3>
        <div class="checks">${checks}</div>
        <div class="field" style="margin-top:12px"><label>${t('dietNote')}</label><textarea id="f-note" placeholder="${esc(t('dietPlaceholder'))}">${esc(g.note)}</textarea></div>
        <p class="note">${t('dietCare')}</p>
      </div>
    </main>
    <div class="foot">
      <button class="btn btn-primary" onclick="submitGuest()">${t('toPay')}</button>
      <button class="btn btn-ghost" onclick="go('detail')">${t('back')}</button>
    </div>`;
}

function viewPay() {
  const amt = state.priceInfo.total * state.party;
  return `
    ${stepHead(4, t('stepPay'))}
    <main class="view">
      <div class="pay-field reveal"><span>${t('payAmount')}</span><b>${yen(amt)}</b></div>
      <div class="pay-field reveal"><span>${t('payCard')}</span><b>•••• 4242</b></div>
      <div class="pay-field reveal"><span>${t('payLang')}</span><b>${t('langName')}</b></div>
      <button class="applepay reveal" onclick="pay()"> ${t('applePay')}</button>
      <p class="note reveal" style="margin-bottom:10px"><b>${t('payPolicy')}</b></p>
      <p class="note reveal">${t('payProto')}</p>
    </main>
    <div class="foot">
      <button class="btn btn-seal" onclick="pay()">${t('payBtn', { amt: amt.toLocaleString('ja-JP') })}</button>
      <button class="btn btn-ghost" onclick="go('guest')">${t('back')}</button>
    </div>`;
}

function viewDone() {
  const b = state.booking;
  return `
    <main class="view">
      <div class="stamp-wrap">
        <div class="stamp">伍</div>
        <h2>${t('doneTitle')}</h2>
        <div class="rescode">${esc(b.id)}</div>
        <p style="font-size:11px;color:var(--paper-muted)">${t('doneCode')}</p>
        <p style="margin-top:12px">${t('doneBody', { date: fmtDate(b.date), time: b.time, party: b.party, amt: b.amount.toLocaleString('ja-JP') })}</p>
      </div>
      <p class="note" style="margin:16px 2px">${t('doneAccess')}</p>
    </main>
    <div class="foot">
      <button class="btn btn-primary" onclick="resetFlow()">${t('doneHome')}</button>
    </div>`;
}

function stepHead(n, title) {
  const bars = STEPS.map((s, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
  return `
    <div class="stephead">
      <div class="crumb">${t('crumb')} ・ STEP ${n} / ${STEPS.length}</div>
      <h1>${title}</h1>
    </div>
    <div class="progress" style="background:var(--paper)">${bars}</div>`;
}

/* ---------- 遷移・操作 ---------- */

function render() {
  const views = { home: viewHome, date: viewDate, detail: viewDetail, guest: viewGuest, pay: viewPay, done: viewDone };
  document.getElementById('app').innerHTML = views[state.step]();
  document.getElementById('lang-ja').classList.toggle('on', GS.getLang() === 'ja');
  document.getElementById('lang-en').classList.toggle('on', GS.getLang() === 'en');
  document.getElementById('proto-band').textContent = t('protoBand');
  window.scrollTo(0, 0);
}

function go(step) { state.step = step; render(); }

function pickDate(iso) { state.dateISO = iso; state.slot = null; render(); }

function pickSlot(id) { state.slot = GS.SLOTS.find(s => s.id === id); render(); }

function lockAndGo() {
  if (!state.slot) return;
  state.priceInfo = GS.priceOf(state.dateISO, state.slot);  // ここで価格ロック
  if (state.party > state.priceInfo.remaining) state.party = Math.max(1, state.priceInfo.remaining);
  go('detail');
}

function setParty(d) {
  const max = Math.min(state.priceInfo.remaining, GS.CAPACITY);
  state.party = Math.min(Math.max(1, state.party + d), max);
  render();
}

function toggleDiet(id) {
  const i = state.guest.diet.indexOf(id);
  if (i >= 0) state.guest.diet.splice(i, 1); else state.guest.diet.push(id);
  state.guest.name = document.getElementById('f-name').value;
  state.guest.email = document.getElementById('f-email').value;
  state.guest.note = document.getElementById('f-note').value;
}

function submitGuest() {
  state.guest.name = document.getElementById('f-name').value.trim();
  state.guest.email = document.getElementById('f-email').value.trim();
  state.guest.note = document.getElementById('f-note').value.trim();
  const ok = state.guest.name.length > 0 && /.+@.+\..+/.test(state.guest.email);
  document.getElementById('guest-err').classList.toggle('show', !ok);
  if (!ok) return;
  go('pay');
}

function pay() {
  const amount = state.priceInfo.total * state.party;
  state.booking = GS.addReservation({
    date: state.dateISO,
    slotId: state.slot.id,
    time: state.slot.time,
    party: state.party,
    name: state.guest.name,
    email: state.guest.email,
    diet: state.guest.diet.slice(),
    note: state.guest.note,
    unitPrice: state.priceInfo.total,
    amount: amount
  });
  go('done');
}

function resetFlow() {
  state.step = 'home';
  state.dateISO = null;
  state.slot = null;
  state.priceInfo = null;
  state.party = 2;
  state.guest = { name: '', email: '', diet: [], note: '' };
  state.booking = null;
  render();
}

function setLang(l) { GS.setLang(l); render(); }

/* ---------- PWA ---------- */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
}

render();
