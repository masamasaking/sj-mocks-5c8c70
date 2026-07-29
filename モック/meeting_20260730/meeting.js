// 対面MTG版 統合体験（2026-07-30 かっちゃんMTG用）
// A3「ユーザージャーニーと実画面」と同じ番号・名称の6段階を一本で通す。
// 部品は jc.js（共有UI）と mvp_20260729/mvp.js（共通ダミーデータ・時計・枠グリッド）を再利用。
// 枠別価格は案Dの未決検証仮説 → 標準は全枠共通価格。進行役の比較パネルからのみ切替。

const STAGES = [
  { no: '01', nm: '見つける',     story: '旅行や外食の予定を考えながら「今日はいくらだろう」と見る' },
  { no: '02', nm: '納得する',     story: 'なぜこの価格なのか確かめる' },
  { no: '03', nm: '選ぶ',         story: '自分の食べ方に合う札を選ぶ' },
  { no: '04', nm: '日時を決める', story: '行ける日と時間を決める' },
  { no: '05', nm: '予約する',     story: '表示価格をキープして予約を確定する' },
  { no: '06', nm: '期待する',     story: '予約後も店との接点が続き、来店が楽しみになる' }
];

const Q = new URLSearchParams(location.search);
const qStage = /^[1-6]$/.test(Q.get('stage') || '') ? +Q.get('stage') - 1 : 0;
const state = {
  v: 'walk', stage: qStage, cmp: false,
  tier: 'take', date: 0, slot: qStage >= 4 ? 4 : null, party: 2,
  exp: false,  // 枠別価格実験（未決の検証仮説）。進行役の比較パネルからのみON
  sub: 0,      // 05のサブステップ 0=人数 1=確認 2=完了札
  quote: null, // 10分キープの対象（札・日時・人数・単価・実験条件のスナップショット）
  order: null, // 決済で確定した予約（完了札はこれだけを表示する）
  partyClamped: false,
  locked: false, lockLeft: 600, expired: false, sheet: false, paid: false, amount: 0, code: 'GORI-MT30'
};

function price(){ return slotPrice(state.tier, state.slot, state.exp); }
// 実験価格の割引率は切り捨て表示（四捨五入だと割引を過大表示する枠が出るため。本シリーズのみ上書き）
function slotOff(tierKey, slotIdx, exp){
  const t = TIERS[tierKey];
  return Math.floor((t.face - slotPrice(tierKey, slotIdx, exp)) / t.face * 100);
}
// キープ中に予約内容や実験条件を変えたら、キープは無効（自動で引き継がない）
function dropLock(){
  if (state.locked && !state.paid) { state.locked = false; state.expired = false; state.quote = null; state.sub = 0; }
}
function goStage(i){
  // 決済シートを開いたまま段階移動された場合の後始末（支払い済みなら予約を確定させてから移動）
  if (state.sheet) {
    if (state.paid && state.quote) {
      state.order = Object.assign({}, state.quote, { amount: state.amount, code: state.code });
      state.locked = false; state.sub = 2;
    }
    state.sheet = false;
  }
  state.stage = Math.min(Math.max(0, i), 5);
  state.cmp = false;
  render();
}
function mtPickTier(k){ dropLock(); state.tier = k; render(); }
function mtPickDate(i){ dropLock(); state.date = i; state.slot = null; render(); }
function mtPickSlot(i){
  dropLock();
  state.slot = i;
  const max = Math.min(4, SEATS[state.date][i]);
  state.partyClamped = state.party > max;
  state.party = Math.min(state.party, max);
  render();
}
function setParty(d){ dropLock(); state.partyClamped = false; state.party = Math.min(Math.max(1, state.party + d), Math.min(4, SEATS[state.date][state.slot])); render(); }
function startLock(){
  state.quote = { tier: state.tier, date: state.date, slot: state.slot, party: state.party, exp: state.exp, price: price() };
  state.locked = true; state.expired = false; state.lockLeft = 600; state.sub = 1; render();
}
function relock(){ state.quote = { tier: state.tier, date: state.date, slot: state.slot, party: state.party, exp: state.exp, price: price() }; state.lockLeft = 600; state.expired = false; render(); }
function openPay(){ if (state.expired || !state.quote) return; state.amount = state.quote.price * state.quote.party; state.paid = false; state.sheet = true; render(); }
function afterPay(){
  state.order = Object.assign({}, state.quote, { amount: state.amount, code: state.code });
  state.sheet = false; state.locked = false; state.v = 'ceremony'; render();
}
function toggleExp(){ dropLock(); state.exp = !state.exp; render(); }
function toggleCmp(){
  state.cmp = !state.cmp;
  render();
  requestAnimationFrame(() => {
    if (state.cmp) { const f = document.querySelector('.cmppanel a, .cmppanel button'); if (f) f.focus(); }
    else { const b = document.querySelector('.cmpbtn'); if (b) b.focus(); }
  });
}
// 比較パネルのモーダル制御（Escapeで閉じる・Tabはパネル内を循環）
document.addEventListener('keydown', e => {
  if (!state.cmp) return;
  if (e.key === 'Escape') { e.preventDefault(); toggleCmp(); return; }
  if (e.key === 'Tab') {
    const f = [...document.querySelectorAll('.cmppanel a, .cmppanel button')];
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    else if (!f.includes(document.activeElement)) { e.preventDefault(); first.focus(); }
  }
});

// 10分ロック（mvp_20260729/flow.html と同じ規律：失効で決済不可・再取得のみ・自動延長なし）
setInterval(() => {
  if (!state.locked || state.paid || state.expired) return;
  state.lockLeft -= 1; // 他の段階を見ている間もロックは実時間で減る
  if (state.lockLeft <= 0) { state.expired = true; state.sheet = false; render(); return; }
  const el = document.getElementById('lockv');
  if (el) el.textContent = fmtLock();
}, 1000);
function fmtLock(){ return Math.floor(state.lockLeft / 60) + ':' + String(state.lockLeft % 60).padStart(2, '0'); }

// 01の次回更新カウントダウン（a.htmlと同じ方式：毎秒CLOCKから再算出・持ち回りなし）
function fmtCd(s){ return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
setInterval(() => {
  if (state.v !== 'walk' || state.stage !== 0) return;
  const crossed = refreshClock();
  if (crossed) { render(); return; }
  const el = document.getElementById('cdv');
  if (el) el.textContent = fmtCd(CLOCK.secToNext);
}, 1000);

function stageHead(i){
  const s = STAGES[i];
  return `<div class="stghead"><span class="stgno">${s.no} / 06</span><h2>${s.nm}</h2></div>
  <p class="story">${s.story}</p>`;
}
function boardBlock(tierKey){
  const t = TIERS[tierKey];
  const diff = t.now - PREV[tierKey];
  const st = DAY_STATS[tierKey];
  return `<div class="idx">
    <div class="ihead"><span>${tierKey === 'take' ? 'TAKE ・ 竹' : 'MATSU ・ 松'} ・ 額面 ${yen(t.face)}</span><span>${CLOCK.lastUpdate} 更新</span></div>
    <div class="ibody">
      <div>
        <div class="iv mono">${yen(t.now)}<small class="${diff > 0 ? 'up' : ''}">${diff > 0 ? ' ▲+' + diff : ' ▼' + Math.abs(diff)}</small></div>
        <div style="font-family:'IBM Plex Mono',monospace;font-size:10px;color:#3f7a54;font-weight:600;letter-spacing:.08em;margin-top:2px">額面比 ${t.off}%オフ</div>
      </div>
      ${sparkArr(HIST7[tierKey])}
    </div>
    <div class="ibreak">
      <div class="ibrow"><span>本日の高値 / 安値 / 平均</span><span class="mono">${yen(st.hi)} / ${yen(st.lo)} / ${yen(st.avg)}</span></div>
    </div>
  </div>`;
}

const STAGE_VIEWS = [
  function st1(){
    return `${stageHead(0)}
      <div class="ch-ph ph ph-s" style="background-image:url('${IMG.boat}')"></div>
      <div class="saying" style="margin-top:10px">今朝の玄界灘は波0.8m、穏やか。船が出て、白身が揃いました。──こういう日は、席の値が下がります。（海の便り・検証用サンプル）</div>
      <div class="count" style="margin-top:16px">
        ${CLOCK.frozen
          ? `<div class="k">OVERNIGHT ・ 夜間据え置き</div><div class="v">据え置き中</div>
             <div class="s">21:00の最終価格を翌8:00まで維持しています</div>`
          : `<div class="k">NEXT UPDATE IN ・ 次の値動きまで</div>
             <div class="v mono" id="cdv">${fmtCd(CLOCK.secToNext)}</div>
             <div class="s">${updateRule()}</div>`}
      </div>
      ${boardBlock('take')}
      ${boardBlock('matsu')}
      <p class="note">値は上下しますが、購入価格が額面（竹6,000円・松10,000円）を超えることはありません。</p>
      ${legalNote()}`;
  },
  function st2(){
    return `${stageHead(1)}
      <div class="idx">
        <div class="ihead"><span>いまの購入価格 ・ ${CLOCK.lastUpdate} 更新</span><span>${CLOCK.nextLabel}</span></div>
        <div class="ibreak" style="margin-top:0;border-top:0">
          <div class="ibrow"><span>竹 ・ 額面 ${yen(TIERS.take.face)}</span><span class="mono">${yen(TIERS.take.now)}（額面比 ${TIERS.take.off}%オフ）</span></div>
          <div class="ibrow"><span>松 ・ 額面 ${yen(TIERS.matsu.face)}</span><span class="mono">${yen(TIERS.matsu.now)}（額面比 ${TIERS.matsu.off}%オフ）</span></div>
        </div>
      </div>
      <div class="menu-head" style="margin-top:20px"><h2>今日、値が下がっている理由</h2><span>WHY ・ SAMPLE</span></div>
      <div class="idx" style="margin-top:12px">
        ${FACTORS.map(f => `
        <div class="ibrow" style="padding:10px 14px">
          <span><b style="color:var(--ink)">${f.nm}</b> ── ${f.now}<br>
          <span style="font-size:10px;color:var(--mute)">${f.why}</span></span>
          <span class="mono ${f.dir === 'dn' ? 'dn' : ''}">${f.d}</span>
        </div>`).join('')}
        <div class="irange"><span>−＝割引方向 ・ ±0＝影響小</span><span>合成して割引率を決める想定</span></div>
      </div>
      <ul class="rules" style="margin-top:14px">
        <li><i>壱</i>どんな日でも購入価格が額面を超えることはありません。悪い日は「割引が浅くなる」だけ。</li>
        <li><i>弐</i>${updateRule()}</li>
        <li><i>参</i>原価の厳密な連動ではなく、仕入れの実利と海の演出を組み合わせた価格です。</li>
      </ul>
      <p class="note">※ 要因表示は価格を理解してもらうための<b>検証用の説明例</b>です。実際の算定ロジックは検討中で、実データとは連動していません。</p>
      ${legalNote()}`;
  },
  function st3(){
    const t = TIERS[state.tier];
    return `${stageHead(2)}
      <div class="cmp">
        ${['take', 'matsu'].map(k => {
          const c = TIERS[k];
          return `<button type="button" class="tiercard ${k} ${state.tier === k ? 'sel' : ''}" onclick="mtPickTier('${k}')" aria-pressed="${state.tier === k}">
            <div class="thead">${c.nm}</div>
            <div class="face">額面 <s class="mono">${yen(c.face)}</s></div>
            <div class="nowp">${yen(c.now)}</div>
            <span class="offp">額面比 ${c.off}%オフ ・ −${yen(c.offYen).slice(1)}円</span>
            <div class="trows">
              <div class="trw"><span>当日の注文</span><b>額面 ${yen(c.face)} 分まで</b></div>
              <div class="trw"><span>額面を超えた分</span><b>店内で追加決済</b></div>
              <div class="trw"><span>額面に満たない分</span><b>差額返金なし</b></div>
              <div class="trw"><span>最大割引率</span><b>${c.maxOff}%（仮置き）</b></div>
            </div>
          </button>`;
        }).join('')}
      </div>
      <div class="chapter open" style="margin-top:16px">
        <div class="when">ERABIKATA ・ 選び方</div>
        <h3>どちらが得かは、その日の使い方次第</h3>
        <div class="body">額面が大きい札ほど最大割引率を高く設計しています（仮置き：竹8%・松12%）。<b>額面が食べる予定を上回ると、使い切れない分は返金されません</b>。予定を超えた分は店内で追加決済できます。どちらが合うかは、その日の使い方次第です。</div>
      </div>
      <div class="tier"><span>いま選んでいる札</span><span class="mono">${t.nm} ・ ${yen(t.now)}（額面 ${yen(t.face)}）</span></div>
      ${legalNote()}`;
  },
  function st4(){
    return `${stageHead(3)}
      ${state.exp ? expNote() : ''}
      <div class="dates">${DATES.map((d, i) => `
        <button type="button" class="dchip ${i === state.date ? 'sel' : ''}" onclick="mtPickDate(${i})" aria-pressed="${i === state.date}">
          <div class="w">${d.w}</div><div class="d">${d.md}</div>
        </button>`).join('')}</div>
      ${state.exp ? dayNightHtml(state.tier, state.date) : ''}
      ${slotGridHtml(state.tier, state.date, state.slot, 'mtPickSlot', 1, state.exp)}
      ${state.exp
        ? `<p class="note">枠ごとの価格差は<b>未決の検証仮説</b>（案Dの実験）です。標準の統合体験では全枠共通価格を使います。</p>`
        : `<p class="note">価格は時間帯によらず全枠共通です（いまの${TIERS[state.tier].nm}：${yen(TIERS[state.tier].now)}・額面比 ${TIERS[state.tier].off}%オフ）。残席は検証用ダミー。</p>`}
      ${state.slot !== null ? `<div class="tier"><span>${DATES[state.date].md}（${DATES[state.date].w}）${SLOT_TIMES[state.slot]} ・ ${TIERS[state.tier].nm}</span><span class="mono">${yen(price())} ・ 額面比 ${slotOff(state.tier, state.slot, state.exp)}%オフ</span></div>` : ''}
      ${legalNote()}`;
  },
  function st5(){
    if (state.slot === null) {
      return `${stageHead(4)}
        <div class="statusbox"><div class="sk">MAE NO DAN ・ 先に日時を</div>
        <div class="sv">刻が選ばれていません</div>
        <div class="ss">04で日付と時間枠を選んでから、予約に進みます</div></div>
        <button class="btn" onclick="goStage(3)">← 04 日時を決める へ</button>`;
    }
    const total = price() * state.party;
    const left = SEATS[state.date][state.slot];
    if (state.sub === 0) {
      return `${stageHead(4)}
        ${state.exp ? expNote() : ''}
        <div class="tier"><span>${DATES[state.date].md}（${DATES[state.date].w}）${SLOT_TIMES[state.slot]} ・ ${TIERS[state.tier].nm} ・ 残り${left}席</span><span class="mono">${yen(price())}</span></div>
        ${state.partyClamped ? `<p class="note" style="text-align:center">※ 残席に合わせて人数を調整しました。</p>` : ''}
        ${partyHtml(state.party, Math.min(4, left))}
        <p class="note" style="text-align:center">チケットは<b>1名につき1枚</b>として計算します（検証用の仮定・購入単位は未決）。</p>
        <div class="breakdown">
          <div class="brow"><span>${TIERS[state.tier].nm}チケット（額面 ${yen(TIERS[state.tier].face)}）× ${state.party}枚</span><b class="mono">${yen(price())} × ${state.party}</b></div>
          <div class="brow total"><span>お支払い（税・サ込）</span><b class="mono">${yen(total)}</b></div>
        </div>
        <p class="note" style="margin-top:10px">次へ進むと、この価格を<b>10分間キープ</b>します。キープ中に毎正時の更新をまたいでも、この価格のままです。</p>
        <div style="margin-top:14px"><button class="btn accent" onclick="startLock()">${yen(total)} を10分間キープして進む</button></div>
        ${legalNote()}`;
    }
    if (state.sub === 1) {
      const q = state.quote;
      if (!q) { state.sub = 0; return STAGE_VIEWS[4](); }
      const qTotal = q.price * q.party;
      const lockUi = state.expired
        ? `<div class="lockband"><div class="lk"><b>10分が経過し、キープが切れました。</b><br>価格を取得し直してください（このモックでは同じ価格が返ります）。</div>
           <button class="btn accent" style="width:auto;padding:12px 16px;font-size:11px" onclick="relock()">再取得</button></div>`
        : `<div class="lockband"><div class="lk">この価格をキープ中 ・ 切れたら再取得（自動延長はしません）<br>内容を変更するとキープは無効になります</div><div class="lv" id="lockv">${fmtLock()}</div></div>`;
      return `${stageHead(4)}
        ${q.exp ? expNote() : ''}
        ${lockUi}
        <div class="breakdown">
          <div class="brow"><span>札</span><b>${TIERS[q.tier].nm} ・ 額面 ${yen(TIERS[q.tier].face)}</b></div>
          <div class="brow"><span>日時</span><b>${DATES[q.date].md}（${DATES[q.date].w}）${SLOT_TIMES[q.slot]}〜（1時間）</b></div>
          <div class="brow"><span>人数・枚数</span><b>${q.party}名 ・ チケット${q.party}枚（1名1枚＝検証用仮定）</b></div>
          <div class="brow"><span>席</span><b>カウンター16席 ・ 席番指定なし</b></div>
          <div class="brow"><span>単価</span><b class="mono">${yen(q.price)}（額面比 ${slotOff(q.tier, q.slot, q.exp)}%オフ）</b></div>
          <div class="brow total"><span>お支払い（税・サ込）</span><b class="mono">${yen(qTotal)}</b></div>
        </div>
        <div class="rules-k" style="margin-top:18px">OYAKUSOKU ・ ご確認ください（仮表示）</div>
        <ul class="rules">
          <li><i>壱</i>チケットは指定日時のみ有効。日時を過ぎると失効し、返金できません。譲渡・転売不可。</li>
          <li><i>弐</i>当日は額面分までご注文可。超えた分は店内で追加決済。額面に満たない場合も差額返金なし。</li>
          <li><i>参</i>キャンセルは4日前まで全額返金・3日前〜前々日50%・前日以降100%。</li>
          <li><i>四</i>予約10分前のご来店を。連絡なく予約時間を過ぎると自動キャンセル（返金なし）。</li>
          <li><i>五</i>決済時点の価格が確定価格。以降の変動による差額調整はありません。</li>
        </ul>
        ${legalNote()}
        <div style="margin-top:14px">
          <button class="btn accent" ${state.expired ? 'disabled' : ''} onclick="openPay()">ダミー決済へ（実際の請求は発生しません）</button>
          <button class="btn ghost" onclick="state.sub=0;state.locked=false;state.expired=false;render()">← 人数にもどる</button>
        </div>`;
    }
    const o = state.order;
    if (!o) { state.sub = 0; return STAGE_VIEWS[4](); }
    return `${stageHead(4)}
      ${o.exp ? expNote() : ''}
      ${tagWood(o.code, [
        ['札', TIERS[o.tier].nm + '（額面 ' + yen(TIERS[o.tier].face) + '）'],
        ['日', DATES[o.date].md + '（' + DATES[o.date].w + '）'],
        ['刻', SLOT_TIMES[o.slot] + '〜'],
        ['人', o.party + '名 ・ ' + o.party + '枚（1名1枚・仮）'],
        ['価', yen(o.amount) + '（確定）']
      ])}
      ${qrDummy(o.code)}
      <p class="note" style="text-align:center;margin-top:34px">当日はこの画面をデジタル提示（印刷不可・想定）。QR・予約番号は検証用ダミー。請求は発生していません。<br><b>次へ進むと、来店までの「便り」が始まります。</b></p>
      ${legalNote()}`;
  },
  function st6(){
    const booked = !!state.order;
    return `${stageHead(5)}
      ${booked ? '' : `<p class="note" style="margin-bottom:12px">※ ここから先は<b>予約確定後</b>に届く体験の想定です（デモのため予約なしでも見られます）。</p>`}
      <div class="count"><div class="k">YOUR SEAT IN</div><div class="v">ふつか</div>
      <div class="s">予約のあと、海と市場の便りが届きます（構想・検証用サンプル）</div></div>
      ${booked
        ? chapterBlock('いま', '値はロック済み', '提示価格は今後も動きますが、あなたの値はもう動きません。ここからは、待つ楽しみだけ。', true)
        : chapterBlock('いま', '予約が確定したら', '決済した瞬間の価格で確定し、以降の変動は影響しません。そこから、待つ楽しみが始まります。', true)}
      ${chapterBlock('前夜 22:00', '船が出ました',
        pushCard('22:00', '小呂島、出航', '海は凪。明日の白身、期待できそうです。') +
        `<div class="ch-ph ph" style="background-image:url('${IMG.boat}')"></div>`, true)}
      ${chapterBlock('当朝 06:30', '市場で仕入れました',
        pushCard('06:30', '柳橋、今朝の仕入れ', 'クエ・アカムツ・ケンサキイカ。今夜の主役が決まりました。') +
        `<div class="ch-ph ph" style="background-image:url('${IMG.market}')"></div>`, true)}
      ${chapterBlock('当日 14:00', '仕込みが始まりました',
        `<div class="ch-ph ph" style="background-image:url('${IMG.kitchen}')"></div>
        <p style="font-size:12px;color:var(--ink-soft);letter-spacing:.05em;line-height:2;margin-top:10px">献立は着席時に。<b>あとは、握るだけ。</b></p>`, true)}
      ${chapterBlock('二期 ・ 来店中（予告）', '目の前の仕事を、実況する',
        `カウンターに立ったら、握りの実況が第二幕として続きます。追加の一貫や酒は手元からワンタップ──という構想です（二期工事・未着手）。`, false)}
      <p class="note">便り・実況はMVP対象外の構想です。通知配信・漁船との自動連携は実装しません。文面・写真は検証用サンプル。</p>
      ${legalNote()}
      <div style="margin-top:16px"><button class="btn" onclick="state.slot=null;state.sub=0;state.paid=false;state.locked=false;state.expired=false;state.exp=false;state.quote=null;state.order=null;state.tier='take';state.date=0;state.party=2;goStage(0)">最 初 か ら 見 る</button></div>`;
  }
];

function cmpPanel(){
  return `<div class="cmpwrap" onclick="if(event.target===this)toggleCmp()"><div class="cmppanel" role="dialog" aria-modal="true" aria-label="進行役用の比較パネル">
    <div class="ck"><span>FACILITATOR ・ 進行役用</span><span>顧客体験には出しません</span></div>
    <h3>単体案・実験の切り替え</h3>
    <p class="cnote">入口5案は別タブで開きます（統合体験はこの段階のまま残ります）。</p>
    <div class="cmplinks">
      <a href="../mvp_20260729/a.html" target="_blank" rel="noopener">案A ・ 時価ボード<small>01 見つける の単体案</small></a>
      <a href="../mvp_20260729/b.html" target="_blank" rel="noopener">案B ・ 値のわけ<small>02 納得する の単体案</small></a>
      <a href="../mvp_20260729/c.html" target="_blank" rel="noopener">案C ・ 竹と松<small>03 選ぶ の単体案</small></a>
      <a href="../mvp_20260729/d.html" target="_blank" rel="noopener">案D ・ お得な日時<small>04 の枠別価格実験（単体）</small></a>
      <a href="../mvp_20260729/e.html" target="_blank" rel="noopener">案E ・ 海からの実況<small>01/06 の物語の単体案</small></a>
      <a href="../mvp_20260729/index.html" target="_blank" rel="noopener">入口五案ハブ<small>5案の一覧</small></a>
    </div>
    <div class="cmptoggle">
      <div class="tl">この統合体験の04/05へ<br><b>枠別価格実験（未決の検証仮説）</b>を適用</div>
      <button type="button" class="${state.exp ? 'on' : ''}" onclick="toggleExp()" aria-pressed="${state.exp}">${state.exp ? '適用中 ・ 戻す' : '適用する'}</button>
    </div>
    <button class="btn ghost bordered" onclick="toggleCmp()">閉じる（元の段階にもどる）</button>
  </div></div>`;
}

const VIEWS = {
  walk(){
    const s = STAGES[state.stage];
    return `${sbarNow()}<div class="page walkpage" style="padding-top:10px">
      <div class="routepill">統合体験 ・ 予約前から来店まで</div>
      <div class="steps">${STAGES.map((_, i) => `<i class="${i <= state.stage ? 'on' : ''}"></i>`).join('')}</div>
      ${STAGE_VIEWS[state.stage]()}
    </div>
    <button class="cmpbtn" onclick="toggleCmp()">比較（進行役）</button>
    <div class="walknav">
      <button ${state.stage === 0 ? 'disabled' : ''} onclick="goStage(state.stage - 1)">← 前へ</button>
      <div class="loc"><span class="n">${s.no} / 06</span><span class="t">${s.nm}</span></div>
      <button ${state.stage === 5 ? 'disabled' : ''} onclick="goStage(state.stage + 1)">次へ →</button>
    </div>
    ${state.cmp ? cmpPanel() : ''}`;
  },
  ceremony(){
    return ceremonyHtml('この値は、もう動きません。<br>あとは当日、暖簾をくぐるだけ。', '札 を 受 け 取 る', "state.v='walk';state.sub=2;render()");
  }
};
render();
