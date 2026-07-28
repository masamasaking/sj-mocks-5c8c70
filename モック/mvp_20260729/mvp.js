// MVP入口5パターン 共有データ・部品（先に ../abc_20260704/jc.js を読み込むこと）
// 検証条件を揃えるため、5パターンすべて同じ値を使う。数値は全て検証用ダミーであり、
// 実際の価格ロジック・残席・海況とは連動していない。

// ---- 共通ダミーデータ ----
const TIERS = {
  take:  { key: 'take',  nm: '竹', face: 6000,  now: 5640, off: 6,  offYen: 360,  maxOff: 8 },
  matsu: { key: 'matsu', nm: '松', face: 10000, now: 8900, off: 11, offYen: 1100, maxOff: 12 }
};
// ---- 時計（全ページ共通・同一の時計から算出） ----
// 現在時刻・直前の正時・次の正時までの残りを実時刻から出す。
// 価格更新は8:00〜21:00の毎正時。21:00〜翌8:00は21:00の最終価格を据え置き（frozen）。
const CLOCK = (() => {
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const h = now.getHours(), m = now.getMinutes();
  const frozen = h >= 21 || h < 8;
  const secToNext = (59 - m) * 60 + (60 - now.getSeconds());
  const nextMin = Math.max(1, Math.ceil(secToNext / 60));
  return {
    hm: pad(h) + ':' + pad(m),                       // 現在時刻
    lastUpdate: frozen ? '21:00' : pad(h) + ':00',   // 直前の更新（夜間は21:00据え置き）
    frozen, secToNext, nextMin,
    nextLabel: frozen ? '翌8:00まで据え置き' : '次回更新まで あと' + nextMin + '分'
  };
})();
// 時刻境界（正時・21:00・8:00）を越えたらCLOCKを再算出する。lastUpdateが変わったら画面を再描画
function refreshClock(){
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const h = now.getHours(), m = now.getMinutes();
  const prevLast = CLOCK.lastUpdate;
  CLOCK.frozen = h >= 21 || h < 8;
  CLOCK.hm = pad(h) + ':' + pad(m);
  CLOCK.lastUpdate = CLOCK.frozen ? '21:00' : pad(h) + ':00';
  CLOCK.secToNext = (59 - m) * 60 + (60 - now.getSeconds());
  CLOCK.nextMin = Math.max(1, Math.ceil(CLOCK.secToNext / 60));
  CLOCK.nextLabel = CLOCK.frozen ? '翌8:00まで据え置き' : '次回更新まで あと' + CLOCK.nextMin + '分';
  return prevLast !== CLOCK.lastUpdate;
}
setInterval(() => {
  const crossed = refreshClock();
  const el = document.querySelector('.sbar > span:first-child');
  if (el) el.textContent = CLOCK.hm;
  if (crossed && typeof render === 'function') render();
}, 30000);
// jc.jsは変更せず、本シリーズ内でステータスバーの時刻だけ実時刻に差し替える
function sbarNow(dark){ return sbar(dark).replace('<span>19:04</span>', '<span>' + CLOCK.hm + '</span>'); }
const PREV = { take: 5700, matsu: 9000 };   // 前回更新時の購入価格（ダミー）
const HIST7 = {                 // 直近7日の購入価格推移（ダミー）
  take:  [5760, 5820, 5700, 5880, 5700, 5640, 5640],
  matsu: [9100, 9300, 9000, 9400, 9000, 8900, 8900]
};
const DAY_STATS = {             // 本日の高値・安値・平均（ダミー）
  take:  { hi: 5880, lo: 5520, avg: 5710 },
  matsu: { hi: 9300, lo: 8800, avg: 9050 }
};
const MONTH_AVG = { take: 5880, matsu: 9350 };  // 今月のモック内平均提示価格（ダミー）

// 価格変動の説明要因（ダミー・演出例）。実際の算定ロジックは未確定。
const FACTORS = [
  { nm: '玄界灘の波',      now: '穏やか',   dir: 'dn',   d: '−0.8', why: '船が出やすく、仕入れが安定しやすい → 割引方向' },
  { nm: '為替（USD/JPY）', now: '円高傾向', dir: 'dn',   d: '−0.5', why: '買付コストが下がりやすい → 割引方向' },
  { nm: '原油価格',        now: '横ばい',   dir: 'flat', d: '±0',   why: '輸送・燃料コストは変わらず → 影響小' }
];

// 予約枠（1枠=1時間・各16席・席番指定なし）
const SLOT_TIMES = ['10:00', '11:00', '12:00', '13:00', '18:00', '19:00', '20:00', '21:00'];
const DATES = [
  { md: '7/30', w: '木' }, { md: '7/31', w: '金' }, { md: '8/1', w: '土' }, { md: '8/2', w: '日' },
  { md: '8/3', w: '月' }, { md: '8/4', w: '火' }, { md: '8/5', w: '水' }
];
// 残席（日付7×枠8・ダミー固定。0=満席）
const SEATS = [
  [11, 9, 6, 12, 4, 2, 7, 13],
  [12, 10, 8, 13, 3, 0, 5, 11],
  [ 6, 4, 2,  7, 1, 0, 2,  6],
  [ 8, 5, 3,  9, 2, 1, 4,  8],
  [14, 12, 9, 14, 8, 6, 10, 14],
  [13, 11, 8, 13, 7, 5, 9, 13],
  [12, 10, 7, 12, 6, 4, 8, 12]
];
// 枠ごとの価格差分（ダミー）。18:00（index 4）= 基準価格。全枠とも額面以下。
// 【重要】枠別価格は「未決の検証仮説」であり、ブリーフ§4の基本モデル（1時間ごとの共通スコア＝枠によらず同一価格）
// とは別物。適用は案Dの slot-price-experiment モードだけ。A/B/C/Eの入口と、そこから入る予約フローでは
// 全枠とも基準価格（竹5,640／松8,900）を使う。
const SLOT_DELTA = {
  take:  [-120, -60, -60, 0, 0, 120, 180, 60],
  matsu: [-100, -50, -50, 0, 0, 150, 250, 100]
};
function slotPrice(tierKey, slotIdx, exp){ return TIERS[tierKey].now + (exp ? SLOT_DELTA[tierKey][slotIdx] : 0); }
function slotOff(tierKey, slotIdx, exp){
  const t = TIERS[tierKey];
  return Math.round((t.face - slotPrice(tierKey, slotIdx, exp)) / t.face * 100);
}
// 枠別価格実験の明示バナー（案Dとその予約フローだけに表示）
function expNote(){
  return `<div class="tier"><span>枠ごとの価格差は<b>未決の検証仮説</b>です（ブリーフの決定事項ではありません）</span><span class="mono">SLOT-PRICE EXPERIMENT</span></div>`;
}

// ---- 共通部品 ----
// 割引率は常に「額面比」。「通常価格から」「定価から」の表現は使わない（景表法配慮）。
function offLabel(tierKey){
  const t = TIERS[tierKey];
  return `額面 ${yen(t.face)} → いまの購入価格 ${yen(t.now)}（額面比 ${t.off}%オフ）`;
}
function legalNote(extra){
  return `<div class="legal"><b>MVP検証用の仮表示</b> ── 価格・残席・海況・写真・予約・決済・QRはすべて検証用ダミーで、実データとは連動していません。割引率は固定額面（竹6,000円・松10,000円）に対する購入価格の比率です。通常価格からの値引きではありません。表現・規約は法務確認中で、実サービスでは変更される場合があります。${extra || ''}</div>`;
}
function mockNote(){
  return `<p class="note" style="margin-top:6px">※ 数値・残席・写真はすべて検証用ダミーです。</p>`;
}
function sparkArr(arr){
  const min = Math.min(...arr) - 40, max = Math.max(...arr) + 40;
  return `<div class="spark" role="img" aria-label="直近7日の価格推移（ダミー）">${arr.map((v, i) =>
    `<i style="height:${Math.max(4, Math.round((v - min) / (max - min) * 34))}px" class="${i === arr.length - 1 ? 'hi' : ''}"></i>`).join('')}</div>`;
}
function updateRule(){
  return `価格の更新は 8:00〜21:00 の毎正時（1日14回）。21:00の最終更新後〜翌8:00は最終価格を据え置きます。`;
}
function goFlow(params){
  const q = Object.entries(params).filter(([, v]) => v !== undefined && v !== null)
    .map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
  location.href = 'flow.html' + (q ? '?' + q : '');
}
// 枠グリッド（案Dと共通フローで共用）。fn = 枠クリック時に呼ぶグローバル関数名
// exp=true（案Dの実験モード）のときだけ枠別価格と「この日の最安」を出す。通常は全枠＝基準価格。
function slotGridHtml(tierKey, dateIdx, selSlot, fn, party, exp){
  const seats = SEATS[dateIdx];
  const need = party || 1;
  const avail = SLOT_TIMES.map((_, i) => seats[i] >= need ? slotPrice(tierKey, i, exp) : null);
  const best = Math.min(...avail.filter(v => v !== null));
  const group = (label, idxs) => `<div class="slotgrid">
    <div class="slothead"><span>${label}</span><span>${exp ? '各枠16席 ・ 席番指定なし' : '全枠共通 ' + yen(TIERS[tierKey].now) + ' ・ 各16席'}</span></div>
    ${idxs.map(i => {
      const left = seats[i], ok = left >= need;
      const p = slotPrice(tierKey, i, exp);
      const isBest = exp && ok && p === best;
      return `<button type="button" class="slotrow ${!ok ? 'soldout' : ''} ${isBest ? 'best' : ''} ${selSlot === i ? 'sel' : ''}"
        ${ok ? `onclick="${fn}(${i})" aria-pressed="${selSlot === i}"` : 'disabled'}>
        <span class="st">${SLOT_TIMES[i]}</span>
        <span class="sz">${left === 0 ? '満席' : (ok ? `残り${left}席` : `残り${left}席（人数分なし）`)}</span>
        <span class="sp">${yen(p)}<small>額面比 ${slotOff(tierKey, i, exp)}%オフ${isBest ? ' ・ この日の最安' : ''}</small></span>
      </button>`;
    }).join('')}
  </div>`;
  return group('昼の部 ・ 10:00-13:00', [0, 1, 2, 3]) + group('夜の部 ・ 18:00-21:00', [4, 5, 6, 7]);
}
function dayNightHtml(tierKey, dateIdx){
  const avg = idxs => {
    const ps = idxs.filter(i => SEATS[dateIdx][i] > 0).map(i => slotPrice(tierKey, i, true));
    return ps.length ? Math.round(ps.reduce((a, b) => a + b, 0) / ps.length / 10) * 10 : null;
  };
  const d = avg([0, 1, 2, 3]), n = avg([4, 5, 6, 7]);
  return `<div class="daynight">
    <div class="dn-card"><div class="k">HIRU ・ 昼の平均</div><div class="v">${d ? yen(d) : '満席'}</div><div class="s">10:00-13:00（ダミー）</div></div>
    <div class="dn-card"><div class="k">YORU ・ 夜の平均</div><div class="v">${n ? yen(n) : '満席'}</div><div class="s">18:00-21:00（ダミー）</div></div>
  </div>`;
}
// Enter/Spaceでの選択を明示的に発火（preventDefaultで二重発火を防ぐ。選択系はべき等）
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const t = e.target && e.target.closest ? e.target.closest('button.tiercard,button.dchip,button.slotrow') : null;
  if (t && !t.disabled) { e.preventDefault(); t.click(); }
});

// ダミーQR（読み取り不可の飾り。座標は固定シードの疑似乱数）
function qrDummy(code){
  let seed = 7;
  const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  const N = 21, cs = 100 / N;
  let cells = '';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const inFinder = (x < 7 && y < 7) || (x >= N - 7 && y < 7) || (x < 7 && y >= N - 7);
    if (!inFinder && rnd() > .52) cells += `<rect x="${(x * cs).toFixed(2)}" y="${(y * cs).toFixed(2)}" width="${cs.toFixed(2)}" height="${cs.toFixed(2)}"/>`;
  }
  const finder = (fx, fy) => `<g transform="translate(${fx},${fy})"><rect width="${cs * 7}" height="${cs * 7}"/><rect x="${cs}" y="${cs}" width="${cs * 5}" height="${cs * 5}" fill="#fff"/><rect x="${cs * 2}" y="${cs * 2}" width="${cs * 3}" height="${cs * 3}"/></g>`;
  return `<div class="qrbox"><svg viewBox="0 0 100 100" fill="#1A1714" aria-label="ダミーQRコード">${cells}${finder(0, 0)}${finder(100 - cs * 7, 0)}${finder(0, 100 - cs * 7)}</svg><div class="qcap">DUMMY QR ・ 読み取り不可 ・ ${esc(code)}</div></div>`;
}
