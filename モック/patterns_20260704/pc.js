// 機能パターン比較 共通ヘルパー（テイストはV2和紙に固定・機能差のみを見せる）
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
function headHtml(no, title, one){
  return `<div class="p-head">${monSVG('#1A1714','mon-s')}
    <div class="p-kicker">${no} ｜ FUNCTIONAL PATTERN</div>
    <div class="p-title">${title}</div>
    <div class="p-one">${one}</div></div>`;
}
function slotsHtml(showPrice, selIdx, fn){
  return SLOTS.map((s, i) => `
    <div class="srow ${i === selIdx ? 'sel' : ''}" onclick="${fn}(${i})">
      <span class="t">${s.t}</span><span class="z">${s.z}</span>
      <span class="p">${showPrice ? yen(s.p) + '<small>LOCKED</small>' : '<span style="color:var(--mute)">?</span><small>当日確定</small>'}</span>
    </div>`).join('');
}
function partyHtml(n, max){
  return `<div class="party">
    <button onclick="setParty(-1)" ${n <= 1 ? 'disabled' : ''}>−</button>
    <div class="n">${n}<small> 名</small></div>
    <button onclick="setParty(1)" ${n >= max ? 'disabled' : ''}>＋</button></div>`;
}
function demoBar(label, act){
  return `<button class="demo" onclick="${act}">⏩ デモ：${label}</button>`;
}
function ntf(k, v, s){
  return `<div class="ntfcard"><div class="nk"><i class="mk ntf">鈴</i>${k}</div><div class="nv">${v}</div>${s ? `<div class="ns">${s}</div>` : ''}</div>`;
}
function minitag(code, rows){
  return `<div class="minitag"><div class="code">${esc(code)}</div>
    ${rows.map(r => `<div class="trow"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}</div>`;
}
function goV(v){ state.v = v; render(); }
function render(){
  document.getElementById('app').innerHTML = VIEWS[state.v]();
  window.scrollTo(0, 0);
}
