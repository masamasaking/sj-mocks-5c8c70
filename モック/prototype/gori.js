// 伍り寿し 店側ビュー（当日予約リスト＋入荷入力）
// 依存：store.js（GS）

const DIET_LABEL = { allergy: 'アレルギー', halal: 'ハラル', vege: 'ベジ', noraw: '生食NG' };

function escg(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function todayReservations() {
  const today = GS.todayISO();
  return GS.reservations().filter(r => r.date === today && r.status === 'confirmed');
}

function renderStats() {
  const list = todayReservations();
  const groups = list.length;
  const guests = list.reduce((s, r) => s + r.party, 0);
  const sales = list.reduce((s, r) => s + r.amount, 0);
  document.getElementById('stats').innerHTML = `
    <div class="chip-stat"><div class="v">${groups}</div><div class="k">組</div></div>
    <div class="chip-stat"><div class="v">${guests}<span style="font-size:13px">/${GS.CAPACITY * GS.SLOTS.length}</span></div><div class="k">人（枠合計比）</div></div>
    <div class="chip-stat"><div class="v">¥${sales.toLocaleString('ja-JP')}</div><div class="k">売上見込（前払い済）</div></div>`;
}

function renderReservations() {
  const list = todayReservations();
  const html = GS.SLOTS.map(slot => {
    const rows = list.filter(r => r.slotId === slot.id);
    const booked = rows.reduce((s, r) => s + r.party, 0);
    const items = rows.length === 0
      ? '<div class="empty">予約なし</div>'
      : rows.map(r => {
          const diets = (r.diet || []).map(d => `<span class="diet">${DIET_LABEL[d] || d}</span>`).join(' ');
          const note = r.note ? `<span class="meta">｜${escg(r.note)}</span>` : '';
          return `<div class="rsv"><span class="nm">${escg(r.name)}</span><span class="meta">${r.party}名・${escg(r.id)}</span>${diets}${note}<span class="amt">¥${r.amount.toLocaleString('ja-JP')}</span></div>`;
        }).join('');
    return `<div class="slot-group"><h4>${slot.time}<span class="cap">${booked} / ${GS.CAPACITY} 席</span></h4>${items}</div>`;
  }).join('');
  document.getElementById('rsv-list').innerHTML = html;
}

function currentCatch() {
  return GS.catchOfDay() || { date: GS.todayISO(), items: [], published: false };
}

function renderCatch() {
  const c = currentCatch();
  const list = c.items.length === 0
    ? '<div class="empty">まだ入力なし。今朝の仕入れを入れてください。</div>'
    : c.items.map((x, i) =>
        `<div class="neta"><span class="dot"></span><div><span class="nm">${escg(x.name)}</span><span class="og">${escg(x.origin || '')}</span></div>${x.tag ? `<span class="tag">${escg(x.tag)}</span>` : ''}<button class="mini-btn" style="margin-left:8px;padding:3px 10px;font-size:11px" onclick="removeCatch(${i})">削除</button></div>`
      ).join('');
  document.getElementById('catch-list').innerHTML = list;
  const st = document.getElementById('pub-st');
  st.textContent = c.published ? '公開中' : '未公開';
  st.className = 'st ' + (c.published ? 'on' : 'off');
  document.getElementById('pub-btn').textContent = c.published ? '非公開にする' : '公開する';
}

function addCatch() {
  const name = document.getElementById('c-name').value.trim();
  if (!name) return;
  const c = currentCatch();
  c.items.push({
    name: name,
    origin: document.getElementById('c-origin').value.trim(),
    tag: document.getElementById('c-tag').value
  });
  GS.saveCatch(c);
  document.getElementById('c-name').value = '';
  document.getElementById('c-origin').value = '';
  document.getElementById('c-tag').value = '';
  renderCatch();
}

function removeCatch(i) {
  const c = currentCatch();
  c.items.splice(i, 1);
  GS.saveCatch(c);
  renderCatch();
}

function togglePublish() {
  const c = currentCatch();
  c.published = !c.published;
  GS.saveCatch(c);
  renderCatch();
}

function resetAll() {
  if (!confirm('デモデータ（予約・入荷）を全部消します。いい？')) return;
  GS.resetDemo();
  renderAll();
}

function renderAll() {
  const d = new Date();
  const dw = ['日', '月', '火', '水', '木', '金', '土'][d.getDay()];
  document.getElementById('today-label').textContent = `｜${d.getMonth() + 1}/${d.getDate()}（${dw}）`;
  renderStats();
  renderReservations();
  renderCatch();
}

renderAll();
