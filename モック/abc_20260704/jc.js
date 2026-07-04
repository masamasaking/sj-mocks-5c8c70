// ABC通しジャーニー 共有エンジン（写真・献立・決済シート・座席表・便り）
const P = '../journeys_20260704/img/';
const IMG = {
  anago: P + 'hero-anago.jpg', boat: P + 'boat-fog.jpg', seaDark: P + 'sea-dark.jpg',
  seaFilm: P + 'sea-film.jpg', seaFog: P + 'sea-fog.jpg', market: P + 'market-ice.jpg',
  fish1: P + 'fish-one.jpg', fishMany: P + 'fish-many.jpg', kitchen: P + 'kitchen-steam.jpg',
  catchWin: P + 'catch-win.jpg', fisher: P + 'fisher-work.jpg', scale: P + 'market-scale.jpg'
};
function esc(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function yen(n){ return '¥' + n.toLocaleString('ja-JP'); }
function monSVG(color, cls){
  return `<svg class="${cls || ''}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="${color}" stroke-width="7"/><polygon points="50,18 62,31 38,31" fill="${color}"/><polygon points="22,50 35,38 35,62" fill="${color}"/><polygon points="78,50 65,38 65,62" fill="${color}"/><polygon points="50,82 38,69 62,69" fill="${color}"/><rect x="42" y="39" width="16" height="5" fill="${color}"/><rect x="42" y="48" width="16" height="5" fill="${color}"/><rect x="42" y="57" width="16" height="5" fill="${color}"/></svg>`;
}
const SLOTS = [
  { t: '一二時', z: '昼・一巡目', p: 7000, left: 6 },
  { t: '一八時', z: '夜・一巡目／残り三席', p: 8800, left: 3 },
  { t: '二〇時', z: '夜・三巡目', p: 8000, left: 9 }
];
const MENU = [
  { nm: 'クエ', og: '糸島・一本釣り 4.2kg', tag: '本日の主役', ph: IMG.fish1 },
  { nm: '煮穴子', og: '対馬・玄界灘', tag: '看板', ph: IMG.anago },
  { nm: 'アカムツ', og: '長崎・壱岐', tag: '希少', ph: IMG.market },
  { nm: 'ケンサキイカ', og: '呼子', tag: '', ph: IMG.fishMany },
  { nm: 'ヒラマサ', og: '玄界灘', tag: '', ph: null },
  { nm: 'アジ', og: '唐津', tag: '', ph: null },
  { nm: 'ウニ', og: '壱岐', tag: '', ph: null },
  { nm: '玉子', og: '監修・栗脇正貢（cocon）', tag: '', ph: null }
];

function sbar(dark){
  return `<div class="sbar ${dark ? 'dark' : ''}"><span>19:04</span>
    <span class="r"><span class="cell"><i></i><i></i><i></i><i></i></span><span class="wifi">≋</span><span class="batt"></span></span></div>`;
}
function heroBlock(img, h1, hsub, pill, extra){
  return `
  <div class="hero-ph">
    <div class="bg" style="background-image:url('${img}')"></div><div class="veil"></div>
    <div class="brand">${monSVG('#F2EFE7','')}<span>伍り寿し<span class="en">GORI SUSHI ・ YANAGIBASHI</span></span></div>
    ${pill || ''}
    <h1>${h1}</h1>
    <div class="hsub">${hsub}</div>
    ${extra || ''}
  </div>`;
}
function gateCard(k, title, desc, img, act){
  return `<div class="gate" onclick="${act}">
    ${img ? `<div class="gph" style="background-image:url('${img}')"></div>` : ''}
    <div class="gk">${k}</div><h3>${title}</h3><p>${desc}</p><span class="arr">→</span></div>`;
}
function menuBlock(rows){
  const items = (rows || MENU).map(m => `
    <div class="mrow ${m.ph ? '' : 'plain'}">
      ${m.ph ? `<div class="thumb" style="background-image:url('${m.ph}')"></div>` : ''}
      <div><div class="nm">${m.nm}</div><div class="og">${m.og}</div></div>
      ${m.tag ? `<span class="tag">${m.tag}</span>` : ''}
    </div>`).join('');
  return `<div class="menu-head"><h2>本日の献立</h2><span>OMAKASE ・ 15 PIECES</span></div>
    ${items}
    <p class="note" style="margin-top:10px">ほか七貫は、その日の海の気分で。仕入れの当たりは価格ではなく中身に出ます。</p>`;
}
function slotsHtml(showPrice, selIdx, fn){
  return SLOTS.map((s, i) => `
    <div class="srow ${i === selIdx ? 'sel' : ''}" onclick="${fn}(${i})">
      <span class="t">${s.t}</span><span class="z">${s.z}</span>
      <span class="p">${showPrice ? yen(s.p) + '<small>🔒 LOCKED</small>' : '?<small>当日確定</small>'}</span>
    </div>`).join('');
}
function partyHtml(n, max){
  return `<div class="party">
    <button onclick="setParty(-1)" ${n <= 1 ? 'disabled' : ''}>−</button>
    <div class="n">${n}<small> 名</small></div>
    <button onclick="setParty(1)" ${n >= max ? 'disabled' : ''}>＋</button></div>`;
}
function pushCard(time, title, body){
  return `<div class="pushcard">
    <div class="appic">${monSVG('#F2EFE7','')}</div>
    <div><div class="pk"><span>伍り寿し</span><span>${time}</span></div>
    <div class="pv">${title}</div><div class="ps">${body}</div></div></div>`;
}
function tagWood(code, rows){
  return `<div class="tagcard">
    <div class="paid">先払済</div>
    ${monSVG('#3A2415','mon-t')}
    <div class="ttl">席 札</div>
    <div class="code">${esc(code)}</div>
    ${rows.map(r => `<div class="trow"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}
  </div>`;
}
function seatMap(cfg, caption){
  // cfg: 16文字 r=予約 q=並び s=競り y=あなた e=空
  const cells = cfg.split('').map(c => `<div class="seat ${ {r:'rsv',q:'q',s:'seri',y:'you',e:''}[c] }"></div>`).join('');
  return `<div class="seatmap">
    <div class="smk">${caption || 'COUNTER ・ 16 SEATS'}</div>
    <div class="counter"></div>
    <div class="seats">${cells}</div>
    <div class="seatleg"><span class="l-rsv"><i></i>予約</span><span class="l-q"><i></i>並び</span><span class="l-seri"><i></i>競り</span><span class="l-you"><i></i>あなた</span></div>
  </div>`;
}
function sheetHtml(amount){
  if (state.paid){
    return `<div class="sheet-wrap"><div class="sheet">
      <div class="grab"></div>
      <div class="paid-check">✓</div>
      <div style="text-align:center;font-size:14px;font-weight:600">支払い完了 ・ ${yen(amount)}</div>
      <div class="hint">カードへの請求はありません（モック）</div>
      <button class="apay" style="margin-top:14px" onclick="afterPay()">つづける</button>
    </div></div>`;
  }
  return `<div class="sheet-wrap" onclick="if(event.target===this){state.sheet=false;render()}"><div class="sheet">
    <div class="grab"></div>
    <div class="srow"><span>伍り寿し 柳橋</span><b>${yen(amount)}</b></div>
    <div class="srow"><span>カード</span><b> Pay ・ •••• 4242</b></div>
    <div class="srow"><span>含まれるもの</span><b>税・サービス料</b></div>
    <button class="apay" onclick="state.paid=true;render()"> Pay で支払う</button>
    <div class="hint">サイドボタンをダブルクリック（モックのため画面タップで承認）</div>
  </div></div>`;
}
function ceremonyHtml(msg, btnLabel, act){
  return `
  <div class="ceremony">
    <div class="intro-ph ph" style="background-image:url('${IMG.seaFilm}')"></div><div class="intro-veil"></div>
    ${monSVG('#8E1F2F','inei')}
    <h2>承 り ま し た</h2>
    <p>${msg}</p>
    <div class="btn-w"><button class="btn btn-invert" onclick="${act}">${btnLabel}</button></div>
  </div>`;
}
function chapterBlock(w, h, body, open){
  if (!open) return `<div class="chapter locked"><div class="when">${w}</div><h3>${h}</h3><div class="body">その時が来たら、ここに届きます</div></div>`;
  return `<div class="chapter open"><div class="when">${w}</div><h3>${h}</h3><div class="body">${body}</div></div>`;
}
function arriveScene(title, sub, inner){
  return `
  <div class="arrive">
    <div class="bg" style="background-image:url('${IMG.kitchen}')"></div><div class="veil"></div>
    <div class="ak">WELCOME ・ 暖簾のむこう</div>
    <h2>${title}</h2><p>${sub}</p>
  </div>${inner || ''}`;
}
function demoBar(label, act){
  return `<button class="demo" onclick="${act}">⏩ デモ：${label}</button>`;
}
function goV(v){ state.v = v; render(); }
function render(){
  document.getElementById('app').innerHTML = VIEWS[state.v]() + (state.sheet ? sheetHtml(state.amount || 0) : '');
  window.scrollTo(0, 0);
}
