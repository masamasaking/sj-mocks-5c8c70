// 生きている席札 — 実験専用ロジック
// 先に ../abc_20260704/jc.js を読み込むこと（esc / yen / monSVG / IMG を再利用）。
// 数値・残席・海況・便りはすべて検証用ダミー。実データ・実価格ロジックとは連動しない。
// URLパラメータ（検証用）: ?t=0..6 開始位置 / ?booked=1 予約済み状態から / ?rm=1 動きを止める / ?noplay=1 冒頭の自動再生なし
// 統合時の受け渡し: ?from=root 公開トップの家紋から来た / ?door=1 隠し扉を通った
//   ?tier=take|matsu ?d=0..2 ?sl=0..2 は booked=1 と併用して、札の内容を復元するためだけに使う。
//   個人情報・決済情報・入力内容は一切保存も送信もしない。

const Q = new URLSearchParams(location.search);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches || Q.get('rm') === '1';
if (RM) document.body.classList.add('rm');

// ---- ダミーデータ（mvp_20260729 と同じ値に揃える） ----
const TIERS = {
  take:  { nm: '竹', face: 6000,  now: 5640, off: 6 },
  matsu: { nm: '松', face: 10000, now: 8900, off: 11 }
};
const HIST7 = { take: [5760, 5820, 5700, 5880, 5700, 5640, 5640], matsu: [9100, 9300, 9000, 9400, 9000, 8900, 8900] };
const DATES = [
  { md: '7/31', w: '金', left: 8,  kan: '七月三一日（金）', code: '0731' },
  { md: '8/1',  w: '土', left: 3,  kan: '八月一日（土）',   code: '0801' },
  { md: '8/2',  w: '日', left: 11, kan: '八月二日（日）',   code: '0802' }
];
const SLOTS_LT = [
  { t: '18:00', kan: '一八時 ・ 一巡目', code: '18' },
  { t: '19:00', kan: '一九時 ・ 二巡目', code: '19' },
  { t: '20:00', kan: '二〇時 ・ 三巡目', code: '20' }
];

// ---- 七つの停留所（前夜→来店）。3以降は予約後にだけ現れる ----
const STOPS = [
  { label: '前夜', k: 'LAST NIGHT ・ 前夜', h: '船が出ています',
    s: '明日の値は、まだ海の上。玄界灘、波は穏やか。', sky: 'sky-boat', form: 'blank',
    hk: 'GORI SUSHI ・ 席札（未記入）', hr: '' },
  { label: '今朝', k: 'THIS MORNING ・ 今朝', h: '市場で、競り落としました',
    s: '柳橋に魚が届き、今日の値の幅が決まります。', sky: 'sky-market', form: 'range',
    hk: 'GORI SUSHI ・ 今日の幅', hr: '06:15 市場' },
  { label: 'いま', k: 'NOW ・ いま', h: '今日の値、出ています',
    s: '海と市場から生まれた値です。選んだ瞬間に、止まります。', sky: 'sky-sea', form: 'board',
    hk: 'GORI SUSHI ・ 今日の値', hr: '' },
  { label: '今夜', k: 'TONIGHT ・ 今夜', h: '船が、また出ました',
    s: '今度は、あなたの寿司のためにです。', sky: 'sky-boat', form: 'tag' },
  { label: '明朝', k: 'NEXT MORNING ・ 明朝', h: '競りで、あなたのクエが決まりました',
    s: '糸島の一本釣り。柳橋へ向かっています。', sky: 'sky-market', form: 'tag' },
  { label: '仕込み', k: 'PREP ・ 仕込み', h: '仕込みが、始まっています',
    s: '煮穴子の湯気。あとは、あなたを待つだけ。', sky: 'sky-kitchen', form: 'tag' },
  { label: '来店', k: 'YOUR SEAT ・ 刻限', h: '暖簾のむこうへ',
    s: 'この札が、そのまま来店証になります。', sky: 'sky-anago', form: 'tag' }
];
// 予約後に過去へ戻ったときの文言（値が固定済みであることだけを言う）
const BOOKED_PAST = { h: '値は、止まりました', s: '予約した瞬間の値のまま。もう動きません。' };

const state = { t: 2, booked: false, tier: 'take', d: 0, sl: 1, lockEnd: 0, sheet: false, paying: false, moment: false };
const $ = id => document.getElementById(id);

// ---- 情景・部品の初期化 ----
const SKY_IMG = { 'sky-boat': IMG.boat, 'sky-market': IMG.market, 'sky-sea': IMG.seaFilm, 'sky-kitchen': IMG.kitchen, 'sky-anago': IMG.anago };
Object.entries(SKY_IMG).forEach(([id, src]) => { $(id).style.backgroundImage = "url('" + src + "')"; });
$('brandrow').innerHTML = monSVG('#EDE8DC', '') + '<span>伍り寿し<span class="en">GORI SUSHI ・ YANAGIBASHI</span></span>';
$('e-mon').innerHTML = monSVG('#3A2415', '');
$('lph-1').style.backgroundImage = "url('" + IMG.fish1 + "')";
$('lph-2').style.backgroundImage = "url('" + IMG.kitchen + "')";
$('stops').innerHTML = STOPS.map((st, i) =>
  '<button type="button" class="stop' + (i >= 3 ? ' fut' : '') + '" id="stop-' + i + '">' + st.label + '</button>').join('');
STOPS.forEach((_, i) => { $('stop-' + i).addEventListener('click', () => { userActed(); setStop(i); }); });

function sparkHtml(arr){
  const min = Math.min(...arr) - 40, max = Math.max(...arr) + 40;
  return arr.map((v, i) => '<i style="height:' + Math.max(4, Math.round((v - min) / (max - min) * 30)) +
    'px" class="' + (i === arr.length - 1 ? 'hi' : '') + '"></i>').join('');
}

// ---- 時計（価格更新は8:00〜21:00の毎正時。夜間は据え置き＝mvp_20260729と同じ規則） ----
function clockNow(){
  const now = new Date(), h = now.getHours();
  const frozen = h >= 21 || h < 8;
  const sec = (59 - now.getMinutes()) * 60 + (60 - now.getSeconds());
  const pad = n => String(n).padStart(2, '0');
  return { frozen, sec, last: frozen ? '21:00' : pad(h) + ':00' };
}
function tick(){
  if (state.booked || state.moment || state.t !== 2) return;
  const c = clockNow();
  $('hhr').textContent = c.last + ' 更新';
  if (c.frozen) { $('cdk').textContent = '夜間据え置き'; $('cdv').textContent = '翌8:00まで'; }
  else { $('cdk').textContent = '次の値動きまで'; $('cdv').textContent = String(Math.floor(c.sec / 60)).padStart(2, '0') + ':' + String(c.sec % 60).padStart(2, '0'); }
}
setInterval(tick, 1000);

// ---- 停留所の描画（DOMは作り直さず、状態クラスだけを動かす） ----
function setStop(n){
  n = Math.max(0, Math.min(state.booked ? 6 : 2, n));
  state.t = n;
  const st = STOPS[n];
  STOPS.forEach((_, i) => {
    const b = $('stop-' + i);
    b.classList.toggle('on', i === n);
    b.classList.toggle('passed', i < n);
    if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
  });
  const sc = $('scrub');
  sc.value = n;
  sc.setAttribute('aria-valuetext', st.label);
  Object.keys(SKY_IMG).forEach(id => $(id).classList.toggle('on', id === st.sky));

  const past = state.booked && n <= 2;
  $('pk').textContent = st.k;
  $('ph1').textContent = past ? BOOKED_PAST.h : st.h;
  $('psub').textContent = past ? BOOKED_PAST.s : st.s;
  retriggerFade($('ph1')); retriggerFade($('psub'));

  const hero = $('hero');
  hero.dataset.form = state.booked ? 'tag' : st.form;
  hero.classList.toggle('as-tag', state.booked);
  if (!state.booked && st.hk !== undefined) { $('hhk').textContent = st.hk; $('hhr').textContent = st.hr; if (st.form === 'board') tick(); }

  $('cta').classList.toggle('on', n === 2 && !state.booked);
  for (let i = 0; i < 3; i++) $('lt-' + i).classList.toggle('on', state.booked && n >= i + 3);
  $('e-qr').classList.toggle('on', state.booked && n === 6);
  $('bandhint').textContent = state.booked
    ? (n >= 6 ? '当日は、この画面のままお越しください' : '帯を先へ ── あなたの寿司が近づいてきます')
    : '帯を右へ送ると、時が進みます';

  syncBackstageLink(); // 停留所が動いたら、裏へ渡す現在位置も合わせる

  // 新しく現れたもの（便り・来店証）が帯に隠れないよう、静かに寄せる
  const target = state.booked && n === 6 ? $('e-qr') : (state.booked && n >= 3 ? $('lt-' + (n - 3)) : null);
  if (target) target.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
  else window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
}
function retriggerFade(el){
  if (RM) return;
  el.classList.remove('fx'); void el.offsetWidth; el.classList.add('fx');
}

// ---- 竹松の選択 ----
function selTier(key){
  state.tier = key;
  $('tr-take').setAttribute('aria-pressed', String(key === 'take'));
  $('tr-matsu').setAttribute('aria-pressed', String(key === 'matsu'));
  $('spark').innerHTML = sparkHtml(HIST7[key]);
  $('go').textContent = TIERS[key].nm + ' ' + yen(TIERS[key].now) + ' で席を取る';
}
$('tr-take').addEventListener('click', () => selTier('take'));
$('tr-matsu').addEventListener('click', () => selTier('matsu'));

// ---- 予約シート（10分ロック） ----
// チップは開くたびに一度だけ生成し、選択は aria-pressed の同期だけで表す（フォーカスを失わないため）
function buildChips(){
  $('s-dates').innerHTML = DATES.map((d, i) =>
    '<button type="button" class="schip" data-d="' + i + '">' +
    d.md + '（' + d.w + '）<small>残り' + d.left + '席</small></button>').join('');
  $('s-slots').innerHTML = SLOTS_LT.map((s, i) =>
    '<button type="button" class="schip" data-s="' + i + '">' + s.t + '</button>').join('');
  document.querySelectorAll('#s-dates .schip').forEach(b => b.addEventListener('click', () => { state.d = +b.dataset.d; syncChips(); }));
  document.querySelectorAll('#s-slots .schip').forEach(b => b.addEventListener('click', () => { state.sl = +b.dataset.s; syncChips(); }));
  syncChips();
}
function syncChips(){
  document.querySelectorAll('#s-dates .schip').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.d === state.d)));
  document.querySelectorAll('#s-slots .schip').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.s === state.sl)));
}
function lockExpired(){ return Date.now() >= state.lockEnd; }
function openSheet(){
  if (state.booked || state.moment || state.paying || state.sheet) return;
  state.sheet = true;
  // 開き直しでロックが復活しないよう、生きているロックは引き継ぐ（切れていたら取り直し＝モックでは同じ値が返る）
  if (!state.lockEnd || lockExpired()) state.lockEnd = Date.now() + 600000;
  const t = TIERS[state.tier];
  $('s-price').textContent = t.nm + ' ' + yen(t.now);
  buildChips();
  lockTick();
  $('sheetwrap').hidden = false;
  if ('inert' in HTMLElement.prototype) $('stage').inert = true;
  const first = document.querySelector('#s-dates .schip'); if (first) first.focus();
}
function closeSheet(){
  state.sheet = false;
  $('sheetwrap').hidden = true;
  if ('inert' in HTMLElement.prototype) $('stage').inert = false;
  if (!state.booked && !state.moment) $('go').focus();
}
function lockTick(){
  if (!state.sheet || state.paying) return;
  const left = Math.max(0, Math.ceil((state.lockEnd - Date.now()) / 1000));
  if (left <= 0){
    $('s-lockmsg').textContent = '10分が経ち、お預かりが切れました';
    $('s-lockv').textContent = '00:00';
    $('s-confirm').textContent = '値を取り直す';
  } else {
    $('s-lockmsg').textContent = 'この値を、お預かりしています';
    $('s-lockv').textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
    $('s-confirm').textContent = 'この値で確定する';
  }
}
setInterval(lockTick, 1000);
$('go').addEventListener('click', openSheet);
$('s-close').addEventListener('click', () => { if (!state.paying) closeSheet(); });
$('sheetwrap').addEventListener('click', e => { if (e.target === $('sheetwrap') && !state.paying) closeSheet(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && state.sheet && !state.paying) closeSheet(); });
// フォーカストラップ（シートは実質モーダル）
$('sheetwrap').addEventListener('keydown', e => {
  if (e.key !== 'Tab') return;
  const f = Array.from($('sheetwrap').querySelectorAll('button')).filter(b => !b.disabled && b.offsetParent);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
});
$('s-confirm').addEventListener('click', () => {
  if (lockExpired()){ state.lockEnd = Date.now() + 600000; lockTick(); return; } // モックでは同じ値が返る
  state.paying = true;
  $('s-confirm').disabled = true;
  $('s-confirm').textContent = '決済中…（ダミー）';
  setTimeout(() => {
    state.paying = false;
    closeSheet();
    $('s-confirm').disabled = false;
    theMoment();
  }, RM ? 0 : 750);
});

// ---- 確定の瞬間：時価ボードが席札へ姿を変える ----
let mTimers = [];
function mo(fn, ms){ mTimers.push(setTimeout(fn, ms)); }
function fillTag(){
  const t = TIERS[state.tier], d = DATES[state.d], s = SLOTS_LT[state.sl];
  $('e-code').textContent = 'NO. ' + d.code + '-' + s.code;
  $('e-date').textContent = d.kan;
  $('e-slot').textContent = s.kan;
  $('e-price').textContent = yen(t.now) + ' ・ ' + t.nm;
  $('qrbox').innerHTML = qrDummy();
}
function theMoment(){
  state.moment = true;
  fillTag();
  const hero = $('hero'), stage = $('stage');
  const rows = Array.from(document.querySelectorAll('#hv-tag .erow'));
  if (RM){
    hero.classList.add('as-tag'); hero.dataset.form = 'tag';
    rows.forEach(r => r.classList.add('on'));
    $('mline').classList.add('on');
    finishBooking();
    return;
  }
  stage.classList.add('mmt');            // しつらえが静かに引く
  hero.classList.add('freeze');          // 数字が止まる
  mo(() => { hero.classList.add('as-tag'); }, 900);            // 形と素材が変わる
  mo(() => { hero.dataset.form = 'tag'; }, 1700);              // 刻印面へ
  rows.forEach((r, i) => mo(() => r.classList.add('on'), 2000 + i * 300));
  mo(() => { $('mline').classList.add('on'); }, 2000 + rows.length * 300 + 500);
  mo(finishBooking, 2000 + rows.length * 300 + 1600);
  stage.addEventListener('pointerdown', skipMoment, { once: true });
}
// キーボードでも演出をスキップできるように
document.addEventListener('keydown', e => {
  if (state.moment && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) { e.preventDefault(); skipMoment(); }
});
function skipMoment(){
  if (!state.moment) return;
  mTimers.forEach(clearTimeout); mTimers = [];
  const hero = $('hero');
  hero.classList.add('as-tag'); hero.dataset.form = 'tag';
  document.querySelectorAll('#hv-tag .erow').forEach(r => r.classList.add('on'));
  $('mline').classList.add('on');
  finishBooking();
}
function finishBooking(){
  state.moment = false; state.booked = true;
  $('stage').classList.remove('mmt');
  $('hero').classList.remove('freeze');
  $('band').classList.add('wide');
  $('scrub').max = 6;
  setStop(2);
  $('scrub').focus({ preventScroll: true }); // キーボード操作の続きを帯へ渡す
  $('alive').textContent = '予約が確定しました。時価ボードが席札になりました。帯を右へ送ると、来店までの便りを見られます。';
}

// ---- ダミーQR（mvp_20260729 の qrDummy を移植。読み取り不可の飾り） ----
function qrDummy(){
  let seed = 7;
  const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  const N = 21, cs = 100 / N;
  let cells = '';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const inFinder = (x < 7 && y < 7) || (x >= N - 7 && y < 7) || (x < 7 && y >= N - 7);
    if (!inFinder && rnd() > .52) cells += '<rect x="' + (x * cs).toFixed(2) + '" y="' + (y * cs).toFixed(2) + '" width="' + cs.toFixed(2) + '" height="' + cs.toFixed(2) + '"/>';
  }
  const finder = (fx, fy) => '<g transform="translate(' + fx + ',' + fy + ')"><rect width="' + cs * 7 + '" height="' + cs * 7 + '"/><rect x="' + cs + '" y="' + cs + '" width="' + cs * 5 + '" height="' + cs * 5 + '" fill="#fff"/><rect x="' + cs * 2 + '" y="' + cs * 2 + '" width="' + cs * 3 + '" height="' + cs * 3 + '"/></g>';
  return '<svg viewBox="0 0 100 100" fill="#1A1714" aria-label="ダミーQRコード">' + cells + finder(0, 0) + finder(100 - cs * 7, 0) + finder(0, 100 - cs * 7) + '</svg>';
}

// ---- 帯・自動再生・初期化 ----
let playTimers = [];
function userActed(){
  playTimers.forEach(clearTimeout); playTimers = [];
  $('mline').classList.remove('on');
}
$('scrub').addEventListener('input', e => { userActed(); setStop(+e.target.value); });
// 「はじめから」は体験だけを初期化する。どこから来たか（from/door）と動きの設定だけ残す
$('reset').addEventListener('click', () => {
  const keep = new URLSearchParams();
  ['from', 'door', 'rm'].forEach(k => { if (Q.get(k)) keep.set(k, Q.get(k)); });
  const q = keep.toString();
  location.href = location.pathname + (q ? '?' + q : '');
});

// ---- 三層のつなぎ（本編 → 隠し扉 → 札の裏） ----
// 体験そのものは変えない。出口の導線と、戻ったときに同じ札が見えるための引き継ぎだけを足す。
const FROM_ROOT = Q.get('from') === 'root';
const VIA_DOOR = Q.get('door') === '1';
function clampIdx(v, max){
  if (v === null || v === '') return null;   // 未指定は既定値のまま（Number(null)が0になる罠を避ける）
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : null;
}
// 「入口へ戻る」: 公開トップへ帰す。
// 履歴を積まずに置き換えるので、ブラウザの戻るで席札へ引き返す輪ができない。
if (FROM_ROOT){
  const href = '../../index.html';
  const el = $('backhome');
  el.href = href;
  el.hidden = false;
  el.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // 別タブで開く操作は邪魔しない
    e.preventDefault();
    location.replace(href);
  });
}
// 「札の裏を見る」: 隠し扉から来て、予約が確定したときだけ現れる
function syncBackstageLink(){
  const el = $('e-back');
  if (!el) return;
  if (!(VIA_DOOR && state.booked)){ el.hidden = true; return; }
  const p = new URLSearchParams({
    from: 'living', door: '1',
    tier: state.tier, d: String(state.d), sl: String(state.sl), t: String(state.t)
  });
  if (FROM_ROOT) p.set('back', 'root');         // BACKSTAGEから戻ったあとも入口へ戻れるように
  if (RM) p.set('rm', '1');
  el.href = '../experiment_backstage_20260730/index.html?' + p.toString();
  el.hidden = false;
}

selTier('take');
tick();

// ?t= は数値のみ受け付け、四捨五入して0..6に収める（?t=foo は無視。クラッシュさせない）
const tNum = Q.get('t') === null ? NaN : Math.round(Number(Q.get('t')));
const startT = Number.isFinite(tNum) ? Math.max(0, Math.min(6, tNum)) : null;
if (Q.get('booked') === '1'){
  // 札の内容を復元（裏から戻ってきたときに、同じ札が見えるように）
  if (Q.get('tier') === 'matsu' || Q.get('tier') === 'take') selTier(Q.get('tier'));
  const qd = clampIdx(Q.get('d'), DATES.length - 1);
  const qs = clampIdx(Q.get('sl'), SLOTS_LT.length - 1);
  if (qd !== null) state.d = qd;
  if (qs !== null) state.sl = qs;
  fillTag();
  $('hero').classList.add('as-tag');
  document.querySelectorAll('#hv-tag .erow').forEach(r => r.classList.add('on'));
  state.booked = true;
  $('band').classList.add('wide');
  $('scrub').max = 6;
  if (Q.get('mline') === '1') $('mline').classList.add('on'); // キャプチャ検証用
  setStop(startT !== null ? startT : 2);
} else if (startT !== null || RM || Q.get('noplay') === '1'){
  setStop(startT !== null ? startT : 2);
} else {
  // 冒頭だけ、帯がひとりでに 前夜→今朝→いま と進む（触れた時点で止まる）
  setStop(0);
  playTimers.push(setTimeout(() => setStop(1), 1900));
  playTimers.push(setTimeout(() => setStop(2), 3800));
  document.addEventListener('pointerdown', userActed, { once: true });
  document.addEventListener('keydown', userActed, { once: true });
}
