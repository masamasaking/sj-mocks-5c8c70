// 伍り寿し プロトタイプ データ層（localStorage）
// バックエンドなしのプロトタイプ。実装期にAPI層へ差し替える前提で、ここに読み書きを集約する。

const GS = (() => {
  const KEY_RSV = 'gs_reservations';
  const KEY_CATCH = 'gs_catch';
  const KEY_LANG = 'gs_lang';

  const SLOTS = [
    { id: 'early', time: '17:30', adj: -700, badge: 'early' },
    { id: 'peak',  time: '19:00', adj: 800,  badge: 'popular' },
    { id: 'late',  time: '20:30', adj: 100,  badge: null }
  ];
  const BASE_PRICE = 8500;
  const CAPACITY = 6;           // カウンター6席（仮）
  const SCARCE_AT = 2;          // 残り2席以下で希少加算
  const SCARCE_ADJ = 500;

  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function save(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
  }

  function todayISO() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function reservations() { return load(KEY_RSV, []); }

  function bookedCount(dateISO, slotId) {
    return reservations()
      .filter(r => r.date === dateISO && r.slotId === slotId && r.status === 'confirmed')
      .reduce((sum, r) => sum + r.party, 0);
  }

  function remaining(dateISO, slotId) {
    return Math.max(0, CAPACITY - bookedCount(dateISO, slotId));
  }

  // 価格ロック（A型）：ベース × 時間帯調整 × 残席希少調整。予約後は動かない
  function priceOf(dateISO, slot) {
    const rem = remaining(dateISO, slot.id);
    const scarce = (rem > 0 && rem <= SCARCE_AT) ? SCARCE_ADJ : 0;
    return { total: BASE_PRICE + slot.adj + scarce, base: BASE_PRICE, adj: slot.adj, scarce: scarce, remaining: rem };
  }

  function addReservation(rsv) {
    const list = reservations();
    rsv.id = 'GORI-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    rsv.createdAt = new Date().toISOString();
    rsv.status = 'confirmed';
    list.push(rsv);
    save(KEY_RSV, list);
    return rsv;
  }

  function catchOfDay() {
    const c = load(KEY_CATCH, null);
    if (c && c.date === todayISO()) return c;
    return null; // 今日の公開なし
  }

  function saveCatch(c) { save(KEY_CATCH, c); }

  function getLang() { return load(KEY_LANG, 'ja'); }
  function setLang(l) { save(KEY_LANG, l); }

  function resetDemo() {
    localStorage.removeItem(KEY_RSV);
    localStorage.removeItem(KEY_CATCH);
  }

  return { SLOTS, BASE_PRICE, CAPACITY, todayISO, reservations, remaining, priceOf, addReservation, catchOfDay, saveCatch, getLang, setLang, resetDemo };
})();
