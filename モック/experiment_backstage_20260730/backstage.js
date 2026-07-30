// BACKSTAGE — 実験専用ロジック
// 先に ../abc_20260704/jc.js を読み込むこと（esc / monSVG / IMG を再利用）。
// すべて検証用ダミー。実送信・実データ連動なし。文章は決定的テンプレート（外部AI・API不使用）。
// 検証用URLパラメータ:
//   ?rm=1                動きを止める（prefers-reduced-motion と同じ扱い）
//   ?cap=filled|pub_normal|pub_nophoto|pub_checking  キャプチャ用プリセット（計測なし。ログに「計測なし」と明示）
//   ?log=<base64 JSON>   実測ログの再表示（キャプチャ用。実測値をそのまま入れる）

const Q = new URLSearchParams(location.search);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches || Q.get('rm') === '1';
if (RM) document.body.classList.add('rm');
const $ = id => document.getElementById(id);

// ---- 出来事と事実（決定的テンプレートの語彙。分からないことは「不明」「確認中」で正直に） ----
const EVENTS = {
  funade: {
    label: '船出', stage: 0, sky: 'boat', from: '船',
    facts: [
      { k: 'nami_odayaka', label: '波：穏やか', ex: ['nami_takame', 'kaikyo_fumei'] },
      { k: 'nami_takame',  label: '波：高め',   ex: ['nami_odayaka', 'kaikyo_fumei'] },
      { k: 'kaikyo_fumei', label: '海況：不明', ex: ['nami_odayaka', 'nami_takame'] },
      { k: 'yoru',         label: '夜の出港' }
    ]
  },
  shiire: {
    label: '仕入れ', stage: 1, sky: 'market', from: '市場',
    facts: [
      { k: 'kue',      label: 'クエ',        ex: ['kakunin'] },
      { k: 'akamutsu', label: 'アカムツ',    ex: ['kakunin'] },
      { k: 'ika',      label: 'ケンサキイカ', ex: ['kakunin'] },
      { k: 'ryo_jubun',    label: '量：十分',   ex: ['ryo_sukuname', 'kakunin'] },
      { k: 'ryo_sukuname', label: '量：少なめ', ex: ['ryo_jubun', 'kakunin'] },
      { k: 'kakunin', label: '入荷：確認中', ex: ['kue', 'akamutsu', 'ika', 'ryo_jubun', 'ryo_sukuname'] }
    ]
  },
  shikomi: {
    label: '仕込み', stage: 2, sky: 'kitchen', from: '板場',
    facts: [
      { k: 'anago',    label: '煮穴子' },
      { k: 'kobujime', label: '昆布締め' },
      { k: 'shari',    label: 'シャリ' },
      { k: 'jojo',     label: '状態：上々' }
    ]
  },
  junbi: {
    label: '準備完了', stage: 3, sky: 'anago', from: '板場',
    facts: [
      { k: 'seki',     label: '席の支度' },
      { k: 'kondate',  label: '献立確定' }
    ]
  }
};
const FISH_NAME = { kue: 'クエ', akamutsu: 'アカムツ', ika: 'ケンサキイカ' };
const PHOTOS = [
  { k: 'none',    label: '写真なし', src: null },
  { k: 'boat',    label: '船',   src: IMG.boat },
  { k: 'market',  label: '市場', src: IMG.market },
  { k: 'fish',    label: '魚',   src: IMG.fish1 },
  { k: 'kitchen', label: '板場', src: IMG.kitchen },
  { k: 'anago',   label: '穴子', src: IMG.anago }
];
// 出来事と無関係な写真は選べない（別件の誤配信を防ぐ）
const EVENT_PHOTOS = {
  funade:  ['none', 'boat'],
  shiire:  ['none', 'market', 'fish'],
  shikomi: ['none', 'kitchen', 'anago'],
  junbi:   ['none', 'kitchen', 'anago']
};
const STAGE_NAMES = ['海', '市場', '板場', '席'];
const WHERE = [
  'あなたの寿司は、いま 海 にいます',
  'あなたの寿司は、いま 市場 にいます',
  'あなたの寿司は、いま 板場 にいます',
  '席の支度が、整っています'
];
const SLOT_KAN = { 18: '一八時 ・ 一巡目', 19: '一九時 ・ 二巡目', 20: '二〇時 ・ 三巡目' };
// 客側（Living Ticket）から受け取る席札の内容。単独で開いたときは既定のダミーのまま
const LT_SLOT_H = [18, 19, 20];                                    // Living側の枠index → 時刻
const LT_DATES = [
  { code: '0731', kan: '七月三一日（金）' },
  { code: '0801', kan: '八月一日（土）' },
  { code: '0802', kan: '八月二日（日）' }
];
const LT_TIERS = { take: { nm: '竹', yen: '¥5,640' }, matsu: { nm: '松', yen: '¥8,900' } };
const GUEST_TAG = { tier: 'take', d: 0 };                          // 既定＝従来の表示（竹・7/31）
// 客側へ戻るリンクのURLを、いまの札の状態から作り直す（客側から来たときだけ実体が入る）
let syncBackHref = () => {};

// ---- 便りの決定的テンプレート（選ばれた事実だけから組む。捏造しない） ----
function composeLetter(ev, facts, photoK, memo){
  const has = k => facts.includes(k);
  let title = '', parts = [];
  if (ev === 'funade'){
    title = '玄界灘へ、出ました';
    parts.push('あなたの寿司は、まだ海の上です。');
    if (has('nami_odayaka')) parts.push('波は穏やか。良い夜です。');
    if (has('nami_takame')) parts.push('波は少し高め。慎重に行きます。');
    if (has('kaikyo_fumei')) parts.push('海の様子は、追ってお知らせします。');
    if (has('yoru')) parts.push('夜の海へ、灯りをつけて。');
  } else if (ev === 'shiire'){
    if (has('kakunin')){
      title = '市場から、戻りました';
      parts.push('入荷の内容は、いま確認しています。');
    } else if (!facts.length){
      // 事実ゼロなら断定しない。選ばれていないことは書かない
      title = '市場から、戻りました';
      parts.push('今日の仕入れの整理をしています。');
    } else {
      title = '競り、決まりました';
      const fish = facts.filter(k => FISH_NAME[k]).map(k => FISH_NAME[k]);
      if (fish.length) parts.push(fish.join('、') + '。あなたの一貫になります。');
      if (has('ryo_jubun')) parts.push('量は十分にあります。');
      if (has('ryo_sukuname')) parts.push('今日は数が少なめ。その分、選び抜きます。');
    }
  } else if (ev === 'shikomi'){
    title = '仕込み、始まっています';
    if (has('anago')) parts.push('煮穴子を、たき始めました。柳橋に湯気が立っています。');
    if (has('kobujime')) parts.push('昆布で、締めています。');
    if (has('shari')) parts.push('シャリの支度をしています。');
    if (has('jojo')) parts.push('状態は上々です。');
    if (!parts.length) parts.push('板場が動き出しました。');
  } else if (ev === 'junbi'){
    title = '支度、整いました';
    if (has('seki')) parts.push('席を清めました。');
    if (has('kondate')) parts.push('今日の献立が決まりました。');
    parts.push('あとは、あなたを待つだけです。');
  }
  if (memo) parts.push(memo);
  const engrave = {};
  if (ev === 'shiire' && !has('kakunin')){
    const fish = facts.filter(k => FISH_NAME[k]).map(k => FISH_NAME[k]);
    if (fish.length) engrave.shuyaku = fish[0];
  }
  if (ev === 'junbi') engrave.shitaku = '整';
  const ph = PHOTOS.find(p => p.k === photoK);
  return {
    ev, stage: EVENTS[ev].stage, from: EVENTS[ev].from,
    title, body: parts.join(''), photo: ph && ph.src ? ph.k : null,
    engrave, at: Date.now()
  };
}

// ---- 状態 ----
const state = {
  ev: null, facts: [], photo: 'none', memo: '',
  face: 'ura', slot: 19, henkouDone: false,
  letters: [],
  sessionStart: null, ops: 0,
  log: [], undoTimer: null, undoLeft: 0, snapshot: null, flipping: false
};
// 前回の便り（ダミー起点＝昨夜21:40。経過時間はこの起点から実時間で計算し、起点がダミーである旨を明示する）
const seedAt = (() => { const d = new Date(); d.setDate(d.getDate() - 1); d.setHours(21, 40, 0, 0); return d.getTime(); })();
state.letters.push({ ev: 'funade', stage: 0, from: '船', title: '玄界灘へ、出ました',
  body: 'あなたの寿司は、まだ海の上です。波は穏やか。', photo: null, engrave: {}, at: seedAt, seed: true });

// ---- 計測（実測。演出ではない） ----
function countOp(){
  if (state.sessionStart === null) state.sessionStart = Date.now();
  state.ops++;
  renderMeter();
}
function renderMeter(){
  const el = $('meter');
  if (state.sessionStart === null){ el.textContent = '経過 --:-- ・ 操作 0'; return; }
  const s = Math.floor((Date.now() - state.sessionStart) / 1000);
  el.textContent = '経過 ' + String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') + ' ・ 操作 ' + state.ops;
}
setInterval(renderMeter, 500);

function relTime(at){
  const s = Math.floor((Date.now() - at) / 1000);
  if (s < 60) return 'たった今';
  if (s < 3600) return Math.floor(s / 60) + '分前';
  if (s < 86400) return Math.floor(s / 3600) + '時間前';
  return '昨夜';
}
function renderLastPub(){
  const last = state.letters[state.letters.length - 1];
  if (!last){ $('lastpub').textContent = '便りは、まだ出ていません'; return; }
  $('lastpub').textContent = '前回の便りから ' + relTime(last.at) +
    (last.seed ? '（起点はダミー：昨夜21:40の船出）' : '（' + EVENTS[last.ev].label + '）');
}
setInterval(() => { renderLastPub(); renderLetters(false); }, 30000);

// ---- 裏：帳場の描画 ----
function chipHtml(id, label, pressed, small){
  return '<button type="button" class="uchip" data-k="' + id + '" aria-pressed="' + pressed + '" aria-label="' + esc(label) + '">' +
    '<span class="ck" aria-hidden="true">✓</span><span>' + esc(label) + (small ? '<small>' + esc(small) + '</small>' : '') + '</span></button>';
}
function renderEvRow(){
  $('evrow').innerHTML = Object.entries(EVENTS).map(([k, e]) => chipHtml(k, e.label, state.ev === k)).join('');
  Array.from($('evrow').children).forEach(b => b.addEventListener('click', () => {
    countOp();
    if (state.ev !== b.dataset.k){
      // 出来事を替えたら、前の件の写真・ひとことを持ち越さない（別件の誤配信を防ぐ）
      state.ev = b.dataset.k; state.facts = []; state.photo = 'none';
      state.memo = ''; $('memo').value = ''; $('memocount').textContent = '0'; memoCounted = false;
      buildFactRow(); renderPhotoRow();
    }
    syncUra();
  }));
}
// 事実チップは出来事が変わったときだけ作り直す（押すたびの再生成でフォーカスを失わないため）
function buildFactRow(){
  if (!state.ev){ $('factrow').innerHTML = ''; return; }
  $('factrow').innerHTML = EVENTS[state.ev].facts.map(f => chipHtml(f.k, f.label, state.facts.includes(f.k))).join('');
  Array.from($('factrow').children).forEach(b => b.addEventListener('click', () => {
    countOp();
    const k = b.dataset.k;
    const def = EVENTS[state.ev].facts.find(f => f.k === k);
    if (state.facts.includes(k)) state.facts = state.facts.filter(x => x !== k);
    else {
      // 矛盾する事実を先に外してから、上限を判定する（3件からでも入替できるように）
      let next = def.ex ? state.facts.filter(x => !def.ex.includes(x)) : state.facts.slice();
      if (next.length >= 3){ $('pubnote').textContent = '事実は3個までにしています（読み手が受け取れる量）'; return; }
      next.push(k);
      state.facts = next;
    }
    syncUra();
  }));
}
function renderPhotoRow(){
  const allowed = state.ev ? EVENT_PHOTOS[state.ev] : ['none'];
  $('photorow').innerHTML = PHOTOS.filter(p => allowed.includes(p.k)).map(p =>
    '<button type="button" class="uphoto' + (p.src ? '' : ' nophoto') + '" data-k="' + p.k + '" aria-pressed="' + (state.photo === p.k) + '" aria-label="' + esc(p.label) + '">' +
    '<span class="ph" style="' + (p.src ? "background-image:url('" + p.src + "')" : '') + '">' + (p.src ? '' : 'なし') + '</span>' +
    '<span class="lbl">' + esc(p.label) + '</span></button>').join('');
  Array.from($('photorow').children).forEach(b => b.addEventListener('click', () => {
    countOp(); state.photo = b.dataset.k; syncPhotoRow(); syncPreview();
  }));
}
function syncPhotoRow(){
  Array.from($('photorow').children).forEach(b => b.setAttribute('aria-pressed', String(state.photo === b.dataset.k)));
}
function letterHtml(L, fresh){
  const ph = PHOTOS.find(p => p.k === L.photo);
  return '<div class="letter' + (fresh ? ' fresh' : '') + '">' +
    '<div><div class="lk">' + esc(relTime(L.at)) + ' ・ ' + esc(L.from) + '</div>' +
    '<div class="lt">' + esc(L.title) + '</div><div class="lb">' + esc(L.body) + '</div></div>' +
    (ph && ph.src ? '<div class="lph" role="img" aria-label="便りの写真（' + esc(ph.label) + '・検証用ダミー）" style="background-image:url(\'' + ph.src + '\')"></div>' : '') + '</div>';
}
function syncPreview(){
  if (!state.ev){ $('prevstep').hidden = true; return; }
  $('prevstep').hidden = false;
  const draft = composeLetter(state.ev, state.facts, state.photo, state.memo.trim());
  $('preview').innerHTML = letterHtml(draft, false).replace('たった今', '公開したとき');
}
function syncUra(){
  Array.from($('evrow').children).forEach(b => b.setAttribute('aria-pressed', String(state.ev === b.dataset.k)));
  $('factstep').hidden = !state.ev;
  Array.from($('factrow').children).forEach(b => b.setAttribute('aria-pressed', String(state.facts.includes(b.dataset.k))));
  $('photostep').hidden = !state.ev;
  $('memostep').hidden = !state.ev;
  syncPreview();
  $('publish').disabled = !state.ev;
  $('pubnote').textContent = state.ev
    ? 'この下書きのまま公開されます ・ 公開後10秒は取り消せます'
    : '出来事を選ぶと、下書きができます';
}

// ---- ログ ----
function renderLog(){
  $('logbox').hidden = state.log.length === 0;
  $('loglist').innerHTML = state.log.map(e =>
    '<div class="u-lrow' + (e.cancelled ? ' cancelled' : '') + '">' +
    '<span><b>' + esc(e.label) + '</b>' + (e.cancelled ? ' ・ 取り消し' : '') + (e.note ? ' ・ ' + esc(e.note) : '') + '</span>' +
    '<span class="mono">' + (e.ms === null ? '計測なし' : (e.ms / 1000).toFixed(1) + '秒 ・ ' + e.ops + '操作') + '</span></div>').join('');
}

// ---- 表：席札の描画 ----
const SKY_SRC = { boat: IMG.boat, market: IMG.market, kitchen: IMG.kitchen, anago: IMG.anago };
function stageMax(){ return state.letters.length ? Math.max(...state.letters.map(L => L.stage)) : -1; }
function renderGuest(freshLast){
  const mx = stageMax();
  $('o-dots').innerHTML = STAGE_NAMES.map((nm, i) =>
    '<div class="o-dot' + (i <= mx ? ' fill' : '') + '"><i></i>' + nm + (i <= mx ? ' ・済' : '') + '</div>').join('');
  $('o-where').textContent = mx >= 0 ? WHERE[mx] : '';
  const last = state.letters[state.letters.length - 1];
  const sky = last ? (EVENTS[last.ev] ? EVENTS[last.ev].sky : 'kitchen') : 'boat';
  document.querySelector('.o-sky').style.backgroundImage = "url('" + (SKY_SRC[sky] || IMG.boat) + "')";
  // 刻印（主役・支度）は全便りから合成。取り消せば消える
  const eng = {};
  state.letters.forEach(L => Object.assign(eng, L.engrave));
  $('o-shuyaku').hidden = !eng.shuyaku;
  if (eng.shuyaku) $('o-shuyaku').querySelector('b').textContent = eng.shuyaku;
  $('o-shitaku').hidden = !eng.shitaku;
  if (eng.shitaku) $('o-shitaku').querySelector('b').textContent = eng.shitaku;
  // 表の席札は、客側から渡された内容そのまま（単独起動時は既定のダミー）
  const gt = LT_TIERS[GUEST_TAG.tier], gd = LT_DATES[GUEST_TAG.d];
  $('o-code').textContent = 'NO. ' + gd.code + '-' + state.slot;
  $('o-date').textContent = gd.kan;
  $('o-slot').textContent = SLOT_KAN[state.slot];
  $('o-price').textContent = gt.yen + ' ・ ' + gt.nm + ' ・ 固定';
  syncBackHref();                     // 札が変わったら、客側へ戻るURLも合わせる
  renderLetters(freshLast);
}
function renderLetters(freshLast){
  $('o-letters').innerHTML = state.letters.slice().reverse().map((L, i) =>
    letterHtml(L, freshLast && i === 0)).join('');
}

// ---- 裏返し ----
function showFace(which, focusEl){
  if (state.flipping || state.face === which) return;
  state.flipping = true;
  const out = which === 'omote' ? $('face-ura') : $('face-omote');
  const inn = which === 'omote' ? $('face-omote') : $('face-ura');
  state.face = which;
  $('fs-ura').setAttribute('aria-pressed', String(which === 'ura'));
  $('fs-omote').setAttribute('aria-pressed', String(which === 'omote'));
  const done = () => {
    out.hidden = true;
    out.classList.remove('turn-out', 'leaving');
    inn.hidden = false;
    inn.classList.add('turn-in-start');
    void inn.offsetWidth;
    inn.classList.remove('turn-in-start');
    state.flipping = false;
    const h = focusEl || (which === 'omote' ? $('omote-h') : $('ura-h'));
    h.focus({ preventScroll: false });
  };
  if (RM){ done(); return; }
  out.classList.add('leaving', 'turn-out');
  setTimeout(done, 560);
}
$('fs-ura').addEventListener('click', () => showFace('ura'));
$('fs-omote').addEventListener('click', () => showFace('omote'));

// ---- 公開・取り消し ----
function publish(){
  if (!state.ev || state.flipping) return;
  countOp(); // 公開も1操作として数える
  const memo = $('memo').value.trim();
  const L = composeLetter(state.ev, state.facts, state.photo, memo);
  const ms = Date.now() - state.sessionStart;
  state.snapshot = { ev: state.ev, facts: state.facts.slice(), photo: state.photo, memo };
  state.letters.push(L);
  state.log.push({ label: EVENTS[state.ev].label, ms, ops: state.ops, cancelled: false });
  state.sessionStart = null; state.ops = 0;
  resetForm();
  renderLog(); renderLastPub(); renderGuest(true); renderMeter();
  $('alive').textContent = '公開しました。表の席札に便りが届きました。10秒以内なら取り消せます。';
  const pb = $('publish');
  pb.classList.add('stamped'); pb.textContent = '公開しました';
  setTimeout(() => {
    pb.classList.remove('stamped'); pb.textContent = '公開する';
    showFace('omote');
    startUndo();
  }, RM ? 0 : 420);
}
function resetForm(){
  state.ev = null; state.facts = []; state.photo = 'none'; state.memo = '';
  $('memo').value = ''; $('memocount').textContent = '0';
  memoCounted = false;
  buildFactRow(); renderPhotoRow(); syncUra(); syncPhotoRow();
}
function startUndo(){
  state.undoLeft = 10;
  $('undopill').hidden = false;
  $('undoleft').textContent = '10';
  clearInterval(state.undoTimer);
  state.undoTimer = setInterval(() => {
    state.undoLeft--;
    if (state.undoLeft <= 0){ hideUndo(); return; }
    $('undoleft').textContent = String(state.undoLeft);
  }, 1000);
}
function hideUndo(){
  clearInterval(state.undoTimer); state.undoTimer = null;
  $('undopill').hidden = true;
}
$('undopill').addEventListener('click', () => {
  hideUndo();
  const popped = state.letters.pop();
  const le = state.log[state.log.length - 1];
  if (le) le.cancelled = true;
  if (popped && popped.henkou){ state.slot = popped.prevSlot; state.henkouDone = false; syncHenkouBtn(); } // 予約変更の取り消し
  if (state.snapshot){ // 入力を復元して直せるように
    state.ev = state.snapshot.ev; state.facts = state.snapshot.facts.slice();
    state.photo = state.snapshot.photo; state.memo = state.snapshot.memo;
    $('memo').value = state.snapshot.memo;
    $('memocount').textContent = String(state.snapshot.memo.length);
    state.snapshot = null;
    buildFactRow(); renderPhotoRow();
  }
  syncUra(); syncPhotoRow(); renderLog(); renderLastPub(); renderGuest(false);
  $('alive').textContent = '便りを取り消しました。裏の入力を復元しています。';
  faceToUra();
});
// 裏返し中にUndoされても、返り終わってから確実に裏へ戻す
function faceToUra(){
  if (state.flipping){ setTimeout(faceToUra, 300); return; }
  showFace('ura');
}
$('publish').addEventListener('click', publish);

// ---- 予約変更の反映（検証用。計測外＝帳場の更新とは別の流れ。反映済みなら押せない） ----
const KAN_H = { 18: '一八時', 19: '一九時', 20: '二〇時' };
function syncHenkouBtn(){
  const done = state.henkouDone || state.slot >= 20;   // これ以上うしろへずらせない
  $('henkou').disabled = done;
  $('henkou').textContent = state.henkouDone
    ? '予約変更は反映済み（検証用）'
    : (state.slot >= 20 ? '予約変更（この刻限では検証できません）'
       : '予約変更を反映（刻限 ' + state.slot + '時→' + (state.slot + 1) + '時・検証用）');
}
$('henkou').addEventListener('click', () => {
  if (state.flipping || state.henkouDone || state.slot >= 20) return;
  const from = state.slot;
  state.slot = from + 1;
  state.henkouDone = true;
  syncHenkouBtn();
  const L = { ev: 'junbi', stage: stageMax() >= 0 ? stageMax() : 0, from: '帳場', henkou: true, prevSlot: from,
    title: '刻限が、変わりました',
    body: KAN_H[from] + ' → ' + KAN_H[state.slot] + '。値は動きません。' + LT_TIERS[GUEST_TAG.tier].yen + 'のままです。',
    photo: null, engrave: {}, at: Date.now() };
  L.stage = -1; // 旅の進みには影響しない
  state.letters.push(L);
  state.snapshot = null;
  state.log.push({ label: '予約変更', ms: null, ops: 0, cancelled: false, note: '計測外' });
  renderLog(); renderLastPub(); renderGuest(true);
  $('o-slot').parentElement && $('o-slot').closest('.o-row').classList.add('flash');
  setTimeout(() => { const r = $('o-slot').closest('.o-row'); if (r) r.classList.remove('flash'); }, 1700);
  $('alive').textContent = '予約変更を表の席札に反映しました。刻限が二〇時になりました。';
  showFace('omote');
  startUndo();
});

// ---- ひとこと（40字・入力は1操作として一度だけ数える） ----
let memoCounted = false;
$('memo').addEventListener('input', () => {
  state.memo = $('memo').value;
  $('memocount').textContent = String(state.memo.length);
  if (!memoCounted && state.memo.length){ memoCounted = true; countOp(); }
  syncPreview();
});
$('memo').addEventListener('keydown', e => { if (e.key === 'Escape') $('memo').blur(); });

// 「はじめから」は帳場の入力だけを初期化する。どこから来たか（from/back/席札の内容）は保つ
$('reset').addEventListener('click', () => {
  const keep = new URLSearchParams();
  ['from', 'door', 'back', 'tier', 'd', 'sl', 't', 'rm'].forEach(k => { if (Q.get(k)) keep.set(k, Q.get(k)); });
  const q = keep.toString();
  location.href = location.pathname + (q ? '?' + q : '');
});

// ---- 初期化 ----
$('o-mon').innerHTML = monSVG('#3A2415', '');
$('omote-h').innerHTML = monSVG('#EDE8DC', '') + '<span>伍り寿し ・ あなたの席札</span>';
renderEvRow(); buildFactRow(); renderPhotoRow(); syncHenkouBtn(); syncUra(); renderLog(); renderLastPub(); renderGuest(false);

// ---- キャプチャ用プリセット（計測なし。ログにもそう明示する） ----
function applyCap(kind){
  if (kind === 'filled'){
    state.ev = 'shiire'; state.facts = ['kue', 'ryo_sukuname']; state.photo = 'fish';
    buildFactRow(); renderPhotoRow(); syncUra(); syncPhotoRow();
    return;
  }
  const presets = {
    pub_normal:  { ev: 'shiire',  facts: ['kue', 'ryo_sukuname'], photo: 'fish' },
    pub_nophoto: { ev: 'shikomi', facts: ['anago'], photo: 'none' },
    pub_checking:{ ev: 'shiire',  facts: ['kakunin'], photo: 'none' }
  };
  const p = presets[kind];
  if (!p) return;
  const L = composeLetter(p.ev, p.facts, p.photo, '');
  state.letters.push(L);
  state.log.push({ label: EVENTS[p.ev].label, ms: null, ops: 0, cancelled: false, note: 'プリセット' });
  renderLog(); renderLastPub(); renderGuest(true);
  $('face-ura').hidden = true; $('face-omote').hidden = false;
  state.face = 'omote';
  $('fs-ura').setAttribute('aria-pressed', 'false');
  $('fs-omote').setAttribute('aria-pressed', 'true');
  $('undopill').hidden = false; // 静止表示（カウントは動かさない）
}
// ---- 客側（Living Ticket）へ戻る ----
// 席札から来たときだけ出す。予約確定後の席札へ、同じ札・同じ現在位置で帰す。
// 履歴は積まずに置き換えるので、戻る操作で裏側へ引き返す輪ができない。
if (Q.get('from') === 'living'){
  // 客側の席札の内容を受け取って、表の札に同じものを出す
  const idx = (k, max) => {
    const v = Q.get(k);
    if (v === null || v === '') return null;
    const n = Math.round(Number(v));
    return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : null;
  };
  const tier = Q.get('tier');
  if (tier === 'take' || tier === 'matsu') GUEST_TAG.tier = tier;
  const qd = idx('d', LT_DATES.length - 1);
  if (qd !== null) GUEST_TAG.d = qd;
  const qsl = idx('sl', LT_SLOT_H.length - 1);
  if (qsl !== null) state.slot = LT_SLOT_H[qsl];
  syncHenkouBtn();
  renderGuest(false);

  const el = $('backguest');
  // 戻りURLは「押した時点の状態」から作る。裏で刻限を変えたら、それが客側へ帰る
  const buildHref = () => {
    const keep = new URLSearchParams({ booked: '1', tier: GUEST_TAG.tier, d: String(GUEST_TAG.d) });
    const sl = LT_SLOT_H.indexOf(state.slot);
    keep.set('sl', String(sl < 0 ? 1 : sl));
    const qt = idx('t', 6);
    if (qt !== null) keep.set('t', String(qt));
    if (Q.get('back') === 'root'){                        // 席札から入口へも帰れるように保つ
      keep.set('from', 'root');
      keep.set('door', '1');
    }
    if (RM) keep.set('rm', '1');
    return '../experiment_living_ticket_20260730/index.html?' + keep.toString();
  };
  syncBackHref = () => { el.href = buildHref(); };
  syncBackHref();
  el.hidden = false;
  el.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;   // 別タブで開く操作は邪魔しない
    e.preventDefault();
    location.replace(buildHref());
  });
}

if (Q.get('cap')) applyCap(Q.get('cap'));
// 実測ログの再表示（実測値をそのまま渡す。キャプチャ用）
if (Q.get('log')){
  try {
    const raw = atob(Q.get('log').replace(/\s/g, ''));
    let txt;
    try { txt = decodeURIComponent(escape(raw)); } catch (e) { txt = raw; } // UTF-8として復号（日本語ラベル対応）
    const arr = JSON.parse(txt);
    if (Array.isArray(arr)){
      arr.forEach(e => state.log.push({ label: String(e.label || ''), ms: Number.isFinite(e.ms) ? e.ms : null,
        ops: Number.isFinite(e.ops) ? e.ops : 0, cancelled: !!e.cancelled, note: '実測・再表示' }));
      renderLog();
    }
  } catch (e) { /* 不正な値は無視する */ }
}
