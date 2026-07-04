// 伍り寿し 体験ジャーニー 共通コア
// 各バリアントは window.GZ_THEME を定義してから読み込む：
//   GZ_THEME = { img: {slot: 'path'}, dict: {ja:{},en:{},ko:{}}, views: {viewName: fn} }
// 写真スロット: introSea / introBoat / introHero / chBoat / chMorning / chPrep / logHero

/* ---------- 基本辞書（v1ベース） ---------- */
const BASE_DICT = {
  ja: {
    skip: '序章をとばす', tap: '画面にふれて、つぎへ',
    b1k: 'GORIZUSHI — A STORY', b1h: '「船の上で食べたイワシが、<br><em>一番美味しかった。</em>」',
    b1b: '店主・伍藤新平は、玄界灘の小さな島で育った。うまい魚の基準は、いまも船の上にある。',
    b2k: 'FROM THE SEA, STRAIGHT', b2h: '豊洲を、<em>介さない。</em>',
    b2b: '九州の魚が一度東京へ行って、また九州へ戻ってくる——その構造をやめた。海から、まっすぐ柳橋へ。地魚がいちばん旨いのは、獲れた海の近くだから。',
    b3k: 'STANDING ・ 20 MIN ・ 15 PIECES', b3h: '立って、二十分、<em>十五貫。</em>',
    b3b: '予約したその時から、あなたの一杯は始まる。船が出て、ネタが決まり、仕込みが整うまで——この画面が、海からの便りを届けます。',
    b3c: '席 を 取 る',
    rcaps: 'RESERVE', rsub: 'ご予約 ｜ 伍り寿し 柳橋',
    rnote: '価格は予約した時点で確定し、当日は動きません。早く・空いている枠ほどお得です。',
    s1t: '一二時', s1z: '昼・一巡目', s2t: '一八時', s2z: '夜・一巡目／残り三席', s3t: '二〇時', s3z: '夜・三巡目',
    lock: 'LOCKED', partyL: '人数', ppl: '名',
    bd1: 'おまかせ 十五貫', bd2: '時間帯', bd3: '残りわずか', bdT: 'お支払い（税・サ込）',
    next: 'つ ぎ へ',
    gcaps: 'YOU', gsub: 'お客さま ｜ 二分で終わります',
    gname: 'お名前', gmail: 'メール（札をお送りします）',
    gdiet: '食べられないもの（あれば）',
    d1: 'アレルギー', d2: 'ハラル', d3: 'ベジタリアン', d4: '生もの控えめ',
    gnote: 'ひとこと（任意）', gph: '例：えびアレルギー。貝が苦手。',
    gcare: '申告は当日の握りにだけ使います。それ以外には使いません。',
    gerr: 'お名前とメールを入れてください。',
    topay: 'お 支 払 い へ',
    pcaps: 'PAY', psub: 'お支払い ｜ これで席が立ちます',
    pamt: 'お支払い', pcard: 'カード', pwallet: 'Apple Pay（モック）',
    ppol: '前日まで全額返金・当日五割・無断は全額。前払いだから、店は握ることだけに集中できます。',
    pproto: 'これは試作品。実際の請求はありません。',
    pay: '支 払 っ て 席 を 確 定',
    cm1: '承 り ま し た', cm2: 'これより、あなたの一杯が始まります。<br>札をお渡しします。',
    cmbtn: '札 を 受 け 取 る',
    tcaps: 'THE TAG', tagT: '席 札', tagD: '日', tagK: '刻', tagN: '人', tagP: '価', paid: '先払済',
    tagnote: '当日はこの札を見せるだけ。紙も財布も要りません。',
    wallet: 'ウォレットに入れる（モック）', toJourney: '体験のしおりへ',
    cdK: 'YOUR SEAT IN', cdS: 'それまで、海からの便りをお届けします',
    cd0: 'ふつか', cd1: '今夜、船が出ます', cd2: '今日です', cd3: 'あと三時間', cd4: 'いま', cd5: 'ごちそうさまでした',
    c0w: 'いま', c0h: '札、承りました',
    c0b: 'ここからが伍り寿しです。<b>船が出て、ネタが決まり、仕込みが整う</b>——その便りが、この画面に順に届きます。',
    c1w: '前夜 22:00', c1h: '船が出ました',
    c1b: '小呂島の船が、明朝の漁へ。<b>あなたの十五貫は、いま海の上にあります。</b>',
    c1card: '玄界灘 中潮 ・ 風 北北西3m ・ 波 1.5m ・ 小呂島発 05:40',
    c2w: '当日 07:15', c2h: '今朝の海',
    c2b: '柳橋に魚が着きました。店主が選んだ、今日の顔ぶれ。',
    f1: 'クエ', f1o: '糸島・一本釣り', f1t: '本日の主役',
    f2: 'ケンサキイカ', f2o: '呼子', f2t: '',
    f3: '煮穴子', f3o: '対馬', f3t: '看板',
    f4: 'アカムツ', f4o: '壱岐', f4t: '希少',
    c2say: '「クエがいい。今日は任せてほしい」— 店主',
    c3w: '当日 14:00', c3h: '仕込み、整いつつあります',
    c3b: '対馬の穴子が炊きあがり、玉子が焼けました。あとは、あなたの分の酢飯だけ。',
    c3r1: '立ち食いです。十六席、二十分。',
    c3r2: '手で食べても、箸でも。',
    c3r3: '写真はどうぞ。フラッシュだけご遠慮を。',
    c3r4: '分からないことは、握りながら答えます。',
    c3rT: '伍り寿しの流儀',
    maplbl: '柳橋連合市場 そば ・ 青い暖簾と丸の紋が目印',
    c4w: '当日 その時刻', c4h: '支度は整いました',
    c4b: '<b>あとは、握るだけ。</b>暖簾のところで札を見せてください。',
    c4btn: '札 を 出 す',
    locked: 'その時が来たら、ここに届きます',
    ew: '来店', eh: 'ようこそ', eb: '暖簾のところで、この札を見せてください。',
    lgT: '帳 面', lsub: 'ごちそうさまでした',
    lgb: '今日のあなたの十五貫。海の記録とともに。',
    pieces: [['クエ','糸島'],['ケンサキイカ','呼子'],['煮穴子','対馬'],['アカムツ','壱岐'],['ヒラマサ','玄界灘'],['アジ','唐津'],['ウニ','壱岐'],['玉子','監修・栗脇正貢']],
    morep: 'ほか七貫は、その日の海の気分で。',
    lsay: '「今日のクエは、いい一本でした。また、海しだいで。」— 店主',
    ppT: '通い帳', ppb: '一店で一判。伍りの暖簾は、これから世界の港と空港へ。',
    pp1: 'YANAGIBASHI', pp2: 'FUKUOKA AIRPORT', pp3: 'TOKYO', pp4: 'SEOUL', pp5: 'SINGAPORE', pp6: 'YOUR CITY',
    share: 'この夜を共有する（モック）', again: 'もう一度、最初から',
    demo0: 'デモ：前夜へ（船が出る）', demo1: 'デモ：当日の朝へ', demo2: 'デモ：仕込みどきへ', demo3: 'デモ：来店時刻へ', demo4: 'デモ：店に着いた', demo5: 'デモ：食後へ', demoR: 'デモ：最初から'
  },
  en: {
    skip: 'skip the story', tap: 'tap to continue',
    b1k: 'GORIZUSHI — A STORY', b1h: '“The sardine I ate on the boat<br>was <em>the best fish of my life.</em>”',
    b1b: 'Chef Shimpei Goto grew up on a small island in the Genkai Sea. His standard for good fish is still set on the deck of a boat.',
    b2k: 'FROM THE SEA, STRAIGHT', b2h: 'We skip Tokyo.<br><em>Entirely.</em>',
    b2b: 'Kyushu fish used to travel to Tokyo and back before being served here. We ended that. Straight from the sea to Yanagibashi — because fish tastes best near the water it came from.',
    b3k: 'STANDING ・ 20 MIN ・ 15 PIECES', b3h: 'Standing. 20 minutes. <em>15 pieces.</em>',
    b3b: 'Your meal begins the moment you book. The boat goes out, the catch is chosen, the prep is done — and this screen brings you word from the sea, step by step.',
    b3c: 'TAKE A SEAT',
    rcaps: 'RESERVE', rsub: 'RESERVATION ｜ GORIZUSHI YANAGIBASHI',
    rnote: 'Your price locks when you book and never changes on the day. Earlier, emptier seatings cost less.',
    s1t: '12:00', s1z: 'Lunch, 1st seating', s2t: '18:00', s2z: 'Dinner, 1st / 3 left', s3t: '20:00', s3z: 'Dinner, 3rd seating',
    lock: 'LOCKED', partyL: 'GUESTS', ppl: '',
    bd1: 'Omakase, 15 pieces', bd2: 'Seating', bd3: 'Few seats left', bdT: 'Total (tax & service incl.)',
    next: 'CONTINUE',
    gcaps: 'YOU', gsub: 'YOUR DETAILS ｜ TWO MINUTES',
    gname: 'Name', gmail: 'Email (your tag will be sent here)',
    gdiet: 'Anything you can’t eat?',
    d1: 'Allergy', d2: 'Halal', d3: 'Vegetarian', d4: 'Light on raw',
    gnote: 'A note (optional)', gph: 'e.g. Shellfish allergy.',
    gcare: 'Used only to prepare your course. Nothing else.',
    gerr: 'Please enter your name and email.',
    topay: 'TO PAYMENT',
    pcaps: 'PAY', psub: 'PAYMENT ｜ THIS CLAIMS YOUR SEAT',
    pamt: 'Amount', pcard: 'Card', pwallet: 'Apple Pay (mock)',
    ppol: 'Full refund until the day before, 50% same-day, 100% no-show. Because you prepay, the chef thinks only about your fish.',
    pproto: 'This is a prototype. No real charge is made.',
    pay: 'PAY & CLAIM YOUR SEAT',
    cm1: 'ACCEPTED', cm2: 'Your meal has just begun.<br>Here is your tag.',
    cmbtn: 'RECEIVE THE TAG',
    tcaps: 'THE TAG', tagT: 'SEAT TAG', tagD: 'DAY', tagK: 'TIME', tagN: 'GUESTS', tagP: 'PRICE', paid: 'PREPAID',
    tagnote: 'On the day, just show this tag. No paper, no wallet.',
    wallet: 'Add to Wallet (mock)', toJourney: 'OPEN YOUR JOURNEY',
    cdK: 'YOUR SEAT IN', cdS: 'Until then, word from the sea arrives here',
    cd0: 'TWO DAYS', cd1: 'The boat leaves tonight', cd2: 'Today', cd3: '3 hours to go', cd4: 'Now', cd5: 'Thank you',
    c0w: 'NOW', c0h: 'Your tag is issued',
    c0b: 'This is where Gorizushi begins. <b>The boat goes out, the catch is chosen, the prep is finished</b> — and each step arrives on this screen.',
    c1w: 'EVE 22:00', c1h: 'The boat is out',
    c1b: 'The boat left Koro Island for the morning catch. <b>Your 15 pieces are on the sea right now.</b>',
    c1card: 'GENKAI SEA mid tide ・ wind NNW 3m ・ waves 1.5m ・ dep. Koro 05:40',
    c2w: 'DAY 07:15', c2h: 'This morning’s sea',
    c2b: 'The fish has landed at Yanagibashi. Today’s lineup, chosen by the chef.',
    f1: 'Kue grouper', f1o: 'Itoshima, line-caught', f1t: 'Star of the day',
    f2: 'Swordtip squid', f2o: 'Yobuko', f2t: '',
    f3: 'Simmered anago', f3o: 'Tsushima', f3t: 'Signature',
    f4: 'Rosy seabass', f4o: 'Iki', f4t: 'Rare',
    c2say: '“The grouper is good. Trust me today.” — the chef',
    c3w: 'DAY 14:00', c3h: 'Prep is coming together',
    c3b: 'The Tsushima anago is simmered, the tamago is done. All that’s left is your rice.',
    c3r1: 'Standing only. 16 seats, 20 minutes.',
    c3r2: 'Hands or chopsticks — both are right.',
    c3r3: 'Photos welcome. Just no flash.',
    c3r4: 'Ask anything. He answers while he works.',
    c3rT: 'HOW GORIZUSHI WORKS',
    maplbl: 'By Yanagibashi Market ・ look for the indigo curtain & round crest',
    c4w: 'YOUR HOUR', c4h: 'Everything is ready',
    c4b: '<b>All that’s left is to make your sushi.</b> Show your tag at the curtain.',
    c4btn: 'SHOW MY TAG',
    locked: 'This arrives when its moment comes',
    ew: 'ARRIVAL', eh: 'Welcome', eb: 'Show this tag at the curtain.',
    lgT: 'THE RECORD', lsub: 'Thank you for standing with us',
    lgb: 'Your fifteen pieces tonight, with the sea that brought them.',
    pieces: [['Kue grouper','Itoshima'],['Swordtip squid','Yobuko'],['Simmered anago','Tsushima'],['Rosy seabass','Iki'],['Amberjack','Genkai Sea'],['Horse mackerel','Karatsu'],['Sea urchin','Iki'],['Tamago','by M. Kuriwaki']],
    morep: 'The other seven followed the mood of the sea.',
    lsay: '“Today’s grouper was a fine one. Come back — the sea decides.” — the chef',
    ppT: 'THE PASSPORT', ppb: 'One stamp per house. The Gorizushi curtain is headed for the world’s ports and airports.',
    pp1: 'YANAGIBASHI', pp2: 'FUKUOKA AIRPORT', pp3: 'TOKYO', pp4: 'SEOUL', pp5: 'SINGAPORE', pp6: 'YOUR CITY',
    share: 'Share this night (mock)', again: 'Start over',
    demo0: 'DEMO: to the eve (boat departs)', demo1: 'DEMO: to the morning', demo2: 'DEMO: to prep time', demo3: 'DEMO: to your hour', demo4: 'DEMO: arrived', demo5: 'DEMO: after the meal', demoR: 'DEMO: reset'
  },
  ko: {
    skip: '서장 건너뛰기', tap: '화면을 터치하세요',
    b1k: 'GORIZUSHI — A STORY', b1h: '“배 위에서 먹은 정어리가<br><em>제일 맛있었다.</em>”',
    b1b: '대표 고토 신페이는 겐카이나다의 작은 섬에서 자랐습니다. 좋은 생선의 기준은 지금도 배 위에 있습니다.',
    b2k: 'FROM THE SEA, STRAIGHT', b2h: '도쿄를 거치지 <em>않습니다.</em>',
    b2b: '규슈의 생선이 도쿄에 갔다가 되돌아오는 구조를 끝냈습니다. 바다에서 곧장 야나기바시로. 생선은 잡힌 바다 가까이에서 가장 맛있으니까.',
    b3k: 'STANDING ・ 20 MIN ・ 15 PIECES', b3h: '서서, 20분, <em>15칸.</em>',
    b3b: '예약한 순간부터 당신의 한 끼가 시작됩니다. 배가 떠나고, 생선이 정해지고, 준비가 끝날 때까지 — 이 화면이 바다의 소식을 전합니다.',
    b3c: '좌석 잡기',
    rcaps: 'RESERVE', rsub: '예약 ｜ 고리즈시 야나기바시',
    rnote: '가격은 예약 시점에 확정되며 당일 변동이 없습니다. 이르고 여유로운 회전일수록 저렴합니다.',
    s1t: '12:00', s1z: '점심 · 1회전', s2t: '18:00', s2z: '저녁 · 1회전 / 3석 남음', s3t: '20:00', s3z: '저녁 · 3회전',
    lock: '확정가', partyL: '인원', ppl: '명',
    bd1: '오마카세 15칸', bd2: '회전', bd3: '잔여석 소수', bdT: '결제 금액 (세금·봉사료 포함)',
    next: '다 음',
    gcaps: 'YOU', gsub: '고객 정보 ｜ 2분이면 끝',
    gname: '이름', gmail: '이메일 (패를 보내드립니다)',
    gdiet: '못 드시는 것 (있다면)',
    d1: '알레르기', d2: '할랄', d3: '채식', d4: '날것 적게',
    gnote: '한마디 (선택)', gph: '예: 새우 알레르기.',
    gcare: '당일 조리에만 사용하며, 그 외에는 쓰지 않습니다.',
    gerr: '이름과 이메일을 입력해 주세요.',
    topay: '결제하기',
    pcaps: 'PAY', psub: '결제 ｜ 이것으로 좌석이 확정됩니다',
    pamt: '금액', pcard: '카드', pwallet: 'Apple Pay (목업)',
    ppol: '전날까지 전액 환불 · 당일 50% · 노쇼 100%. 선불이기에 셰프는 스시에만 집중합니다.',
    pproto: '프로토타입입니다. 실제 결제는 없습니다.',
    pay: '결제하고 좌석 확정',
    cm1: '접 수 완 료', cm2: '당신의 한 끼가 시작되었습니다.<br>패를 드리겠습니다.',
    cmbtn: '패 받 기',
    tcaps: 'THE TAG', tagT: '좌석패', tagD: '날', tagK: '시', tagN: '인원', tagP: '가격', paid: '선불완료',
    tagnote: '당일에는 이 패만 보여주세요. 종이도 지갑도 필요 없습니다.',
    wallet: '월렛에 추가 (목업)', toJourney: '여정 열어보기',
    cdK: 'YOUR SEAT IN', cdS: '그때까지 바다의 소식이 여기로 옵니다',
    cd0: '이틀', cd1: '오늘 밤 배가 떠납니다', cd2: '오늘입니다', cd3: '3시간 전', cd4: '지금', cd5: '잘 먹었습니다',
    c0w: '지금', c0h: '패가 발행되었습니다',
    c0b: '여기서부터가 고리즈시입니다. <b>배가 떠나고, 생선이 정해지고, 준비가 끝나는</b> 과정이 차례로 이 화면에 도착합니다.',
    c1w: '전날 22:00', c1h: '배가 떠났습니다',
    c1b: '코로섬의 배가 새벽 조업에 나섰습니다. <b>당신의 15칸은 지금 바다 위에 있습니다.</b>',
    c1card: '겐카이나다 중조 ・ 바람 북북서 3m ・ 파도 1.5m ・ 코로섬 출항 05:40',
    c2w: '당일 07:15', c2h: '오늘 아침의 바다',
    c2b: '야나기바시에 생선이 도착했습니다. 셰프가 고른 오늘의 얼굴들.',
    f1: '자바리', f1o: '이토시마 · 외줄낚시', f1t: '오늘의 주역',
    f2: '한치', f2o: '요부코', f2t: '',
    f3: '아나고 조림', f3o: '쓰시마', f3t: '간판',
    f4: '금태', f4o: '이키', f4t: '희소',
    c2say: '“자바리가 좋다. 오늘은 맡겨 달라.” — 셰프',
    c3w: '당일 14:00', c3h: '준비가 되어갑니다',
    c3b: '쓰시마 아나고가 다 익고, 계란도 구워졌습니다. 남은 건 당신 몫의 샤리뿐.',
    c3r1: '스탠딩입니다. 16석, 20분.',
    c3r2: '손으로도, 젓가락으로도 좋습니다.',
    c3r3: '사진 환영. 플래시만 삼가주세요.',
    c3r4: '궁금한 건 뭐든지. 쥐면서 답해드립니다.',
    c3rT: '고리즈시의 방식',
    maplbl: '야나기바시 시장 옆 ・ 남색 노렌과 둥근 문장이 표시',
    c4w: '당일 그 시각', c4h: '준비가 끝났습니다',
    c4b: '<b>이제 쥐기만 하면 됩니다.</b> 노렌 앞에서 패를 보여주세요.',
    c4btn: '패 꺼내기',
    locked: '그때가 오면 여기에 도착합니다',
    ew: '방문', eh: '어서 오세요', eb: '노렌 앞에서 이 패를 보여주세요.',
    lgT: '장 부', lsub: '잘 먹었습니다',
    lgb: '오늘 당신의 15칸, 그것을 데려온 바다와 함께.',
    pieces: [['자바리','이토시마'],['한치','요부코'],['아나고 조림','쓰시마'],['금태','이키'],['부시리','겐카이나다'],['전갱이','가라쓰'],['성게','이키'],['계란','감수 · 구리와키']],
    morep: '나머지 일곱 칸은 그날 바다의 기분대로.',
    lsay: '“오늘 자바리는 좋은 놈이었습니다. 또 오세요, 바다가 정합니다.” — 셰프',
    ppT: '통행 장부', ppb: '한 집에 도장 하나. 고리즈시의 노렌은 세계의 항구와 공항으로 갑니다.',
    pp1: 'YANAGIBASHI', pp2: 'FUKUOKA AIRPORT', pp3: 'TOKYO', pp4: 'SEOUL', pp5: 'SINGAPORE', pp6: 'YOUR CITY',
    share: '이 밤을 공유하기 (목업)', again: '처음부터 다시',
    demo0: '데모: 전날 밤으로 (배 출항)', demo1: '데모: 당일 아침으로', demo2: '데모: 준비 시간으로', demo3: '데모: 방문 시각으로', demo4: '데모: 도착했다', demo5: '데모: 식사 후로', demoR: '데모: 처음부터'
  }
};

/* ---------- テーマ適用 ---------- */
const THEME = window.GZ_THEME || {};
const DICT = (() => {
  const d = { ja: {}, en: {}, ko: {} };
  ['ja','en','ko'].forEach(l => {
    Object.assign(d[l], BASE_DICT[l], (THEME.dict && THEME.dict[l]) || {});
  });
  return d;
})();
function img(slot){ return (THEME.img && THEME.img[slot]) || null; }
function ph(slot, cls){
  const src = img(slot);
  return src ? `<div class="ph ${cls || ''}" style="background-image:url('${src}')"></div>` : '';
}

/* ---------- 状態・ヘルパ ---------- */
let L = localStorage.getItem('gz_lang') || 'ja';
const state = {
  view: 'intro', beat: 0,
  dateIdx: 0, seatIdx: 1, party: 2,
  guest: { name: '', email: '', diet: [], note: '' },
  booking: null, phase: 0
};
const SEATS = [
  { id: 's1', adj: -1000, left: 6 },
  { id: 's2', adj: 300, left: 3, scarce: true },
  { id: 's3', adj: 0, left: 9 }
];
const BASE = 8000, SCARCE = 500;

function t(k){ return (DICT[L] && DICT[L][k] !== undefined) ? DICT[L][k] : DICT.ja[k]; }
function esc(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function yen(n){ return '¥' + n.toLocaleString('ja-JP'); }
function unit(){ const s = SEATS[state.seatIdx]; return BASE + s.adj + (s.scarce ? SCARCE : 0); }

function monSVG(color, cls){
  return `<svg class="${cls || ''}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="${color}" stroke-width="7"/><polygon points="50,18 62,31 38,31" fill="${color}"/><polygon points="22,50 35,38 35,62" fill="${color}"/><polygon points="78,50 65,38 65,62" fill="${color}"/><polygon points="50,82 38,69 62,69" fill="${color}"/><rect x="42" y="39" width="16" height="5" fill="${color}"/><rect x="42" y="48" width="16" height="5" fill="${color}"/><rect x="42" y="57" width="16" height="5" fill="${color}"/></svg>`;
}

function dates7(){
  const out = [];
  const now = new Date();
  const wJa = ['日','月','火','水','木','金','土'];
  const wEn = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
  for (let i = 0; i < 7; i++){
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    out.push({ d: d.getDate(), w: L === 'ja' ? wJa[d.getDay()] : wEn[d.getDay()], full: (d.getMonth()+1) + '/' + d.getDate() });
  }
  return out;
}

/* ---------- 標準ビュー ---------- */
function vIntro(){
  const beats = [
    { k: t('b1k'), h: t('b1h'), b: t('b1b'), ph: 'introSea' },
    { k: t('b2k'), h: t('b2h'), b: t('b2b'), ph: 'introBoat' },
    { k: t('b3k'), h: t('b3h'), b: t('b3b'), ph: 'introHero' }
  ];
  const bt = beats[state.beat];
  const last = state.beat === 2;
  return `
  <div class="intro" onclick="nextBeat(event)">
    ${ph(bt.ph, 'intro-ph')}
    <div class="intro-veil"></div>
    <button class="skip" onclick="event.stopPropagation();go('reserve')">${t('skip')} →</button>
    ${monSVG('currentColor','mon-w fadein')}
    <div class="kicker fadein">${bt.k}</div>
    <h1 class="fadein">${bt.h}</h1>
    <p class="body fadein">${bt.b}</p>
    ${last ? `<div class="btn-wrap fadein"><button class="btn btn-invert" onclick="event.stopPropagation();go('reserve')">${t('b3c')}</button></div>` : ''}
    <div class="beatnav">${beats.map((_, i) => `<i class="${i <= state.beat ? 'on' : ''}"></i>`).join('')}</div>
    ${last ? '' : `<div class="tap">${t('tap')}</div>`}
  </div>`;
}
function nextBeat(){ if (state.beat < 2){ state.beat++; render(); } }

function vReserve(){
  const ds = dates7();
  const chips = ds.map((d, i) =>
    `<div class="dchip ${i === state.dateIdx ? 'sel' : ''}" onclick="pickDate(${i})"><div class="w">${d.w}</div><div class="d">${d.d}</div></div>`).join('');
  const rows = SEATS.map((s, i) => {
    const price = BASE + s.adj + (s.scarce ? SCARCE : 0);
    return `<div class="srow ${i === state.seatIdx ? 'sel' : ''}" onclick="pickSeat(${i})">
      <span class="t">${t(s.id + 't')}</span><span class="z">${t(s.id + 'z')}</span>
      <span class="p">${yen(price)}<small>${t('lock')}</small></span></div>`;
  }).join('');
  const s = SEATS[state.seatIdx];
  const total = unit() * state.party;
  return `
  <div class="page">
    ${monSVG('currentColor','mon-s')}
    <h1 class="caps-h">${t('rcaps')}</h1>
    <div class="sub-h">${t('rsub')}</div>
    ${ph('reserve','page-ph')}
    <div class="dates">${chips}</div>
    ${rows}
    <div class="party">
      <button onclick="setParty(-1)" ${state.party <= 1 ? 'disabled' : ''}>−</button>
      <div class="n">${state.party}<small> ${t('ppl')}</small></div>
      <button onclick="setParty(1)" ${state.party >= SEATS[state.seatIdx].left ? 'disabled' : ''}>＋</button>
    </div>
    <div class="breakdown">
      <div class="brow"><span>${t('bd1')} × ${state.party}</span><b>${yen(BASE * state.party)}</b></div>
      <div class="brow"><span>${t('bd2')}</span><b>${s.adj >= 0 ? '+' : '−'}${yen(Math.abs(s.adj * state.party))}</b></div>
      ${s.scarce ? `<div class="brow"><span>${t('bd3')}</span><b>+${yen(SCARCE * state.party)}</b></div>` : ''}
      <div class="brow total"><span>${t('bdT')}</span><b>${yen(total)}</b></div>
    </div>
    <p class="note" style="margin-top:14px">${t('rnote')}</p>
    <div class="foot-fix"><button class="btn" onclick="go('guest')">${t('next')}</button></div>
  </div>`;
}
function pickDate(i){ state.dateIdx = i; render(); }
function pickSeat(i){ state.seatIdx = i; if (state.party > SEATS[i].left) state.party = SEATS[i].left; render(); }
function setParty(d){ state.party = Math.min(Math.max(1, state.party + d), SEATS[state.seatIdx].left); render(); }

function vGuest(){
  const g = state.guest;
  const diets = ['d1','d2','d3','d4'];
  return `
  <div class="page">
    <h1 class="caps-h">${t('gcaps')}</h1>
    <div class="sub-h">${t('gsub')}</div>
    <div class="field"><label>${t('gname')}</label><input id="f-name" type="text" value="${esc(g.name)}" autocomplete="name"></div>
    <div class="field"><label>${t('gmail')}</label><input id="f-email" type="email" value="${esc(g.email)}" autocomplete="email" placeholder="you@example.com"></div>
    <div class="field"><label>${t('gdiet')}</label>
      <div class="chips">${diets.map(d => `<label><input type="checkbox" value="${d}" ${g.diet.includes(d) ? 'checked' : ''} onchange="toggleDiet('${d}')">${t(d)}</label>`).join('')}</div>
    </div>
    <div class="field"><label>${t('gnote')}</label><textarea id="f-note" placeholder="${esc(t('gph'))}">${esc(g.note)}</textarea></div>
    <p class="note">${t('gcare')}</p>
    <p class="err" id="g-err">${t('gerr')}</p>
    <div class="foot-fix"><button class="btn" onclick="submitGuest()">${t('topay')}</button>
    <button class="btn ghost" onclick="go('reserve')">←</button></div>
  </div>`;
}
function toggleDiet(d){
  const i = state.guest.diet.indexOf(d);
  if (i >= 0) state.guest.diet.splice(i, 1); else state.guest.diet.push(d);
  saveGuestFields();
}
function saveGuestFields(){
  const n = document.getElementById('f-name'), e = document.getElementById('f-email'), o = document.getElementById('f-note');
  if (n) state.guest.name = n.value;
  if (e) state.guest.email = e.value;
  if (o) state.guest.note = o.value;
}
function submitGuest(){
  saveGuestFields();
  const ok = state.guest.name.trim().length > 0 && /.+@.+\..+/.test(state.guest.email.trim());
  document.getElementById('g-err').classList.toggle('show', !ok);
  if (ok) go('pay');
}

function vPay(){
  const total = unit() * state.party;
  return `
  <div class="page">
    <h1 class="caps-h">${t('pcaps')}</h1>
    <div class="sub-h">${t('psub')}</div>
    <div class="payrow"><span>${t('pamt')}</span><b>${yen(total)}</b></div>
    <div class="payrow"><span>${t('pcard')}</span><b>•••• 4242</b></div>
    <button class="btn applepay" onclick="doPay()"> ${t('pwallet')}</button>
    <p class="note" style="margin-bottom:10px"><b>${t('ppol')}</b></p>
    <p class="note">${t('pproto')}</p>
    <div class="foot-fix"><button class="btn accent" onclick="doPay()">${t('pay')} — ${yen(total)}</button>
    <button class="btn ghost" onclick="go('guest')">←</button></div>
  </div>`;
}
function doPay(){
  const ds = dates7();
  state.booking = {
    code: 'GORI-' + Math.random().toString(36).slice(2, 6).toUpperCase(),
    date: ds[state.dateIdx].full, seat: t(SEATS[state.seatIdx].id + 't'),
    seatId: SEATS[state.seatIdx].id,
    party: state.party, amount: unit() * state.party
  };
  state.phase = 0;
  go('ceremony');
}

function vCeremony(){
  return `
  <div class="ceremony">
    ${ph('introSea', 'intro-ph')}
    <div class="intro-veil"></div>
    ${monSVG('var(--stamp-c, #8E1F2F)','inei')}
    <h2>${t('cm1')}</h2>
    <p>${t('cm2')}</p>
    <div class="btn-w"><button class="btn btn-invert" onclick="go('tag')">${t('cmbtn')}</button></div>
  </div>`;
}

function tagCard(){
  const b = state.booking;
  return `
  <div class="tagcard">
    <div class="paid">${t('paid')}</div>
    ${monSVG('currentColor','mon-t')}
    <div class="ttl">${t('tagT')}</div>
    <div class="code">${esc(b.code)}</div>
    <div class="trow"><span>${t('tagD')}</span><b>${esc(b.date)}</b></div>
    <div class="trow"><span>${t('tagK')}</span><b>${esc(b.seat)}</b></div>
    <div class="trow"><span>${t('tagN')}</span><b>${b.party}${t('ppl')}</b></div>
    <div class="trow"><span>${t('tagP')}</span><b>${yen(b.amount)}</b></div>
  </div>`;
}
function vTag(){
  return `
  <div class="page">
    <h1 class="caps-h">${t('tcaps')}</h1>
    <div class="sub-h">${t('tagT')} ・ ${esc(state.booking.code)}</div>
    ${tagCard()}
    <p class="note">${t('tagnote')}</p>
    <button class="btn ghost bordered" onclick="void 0"> ${t('wallet')}</button>
    <div class="foot-fix"><button class="btn accent" onclick="go('home')">${t('toJourney')}</button></div>
  </div>`;
}

function chapterBlock(w, h, body, open){
  if (!open) return `<div class="chapter locked"><div class="when">${w}</div><h3>${h}</h3><div class="body">${t('locked')}</div></div>`;
  return `<div class="chapter open"><div class="when">${w}</div><h3>${h}</h3><div class="body">${body}</div></div>`;
}
function vHome(){
  const p = state.phase;
  const cd = t('cd' + Math.min(p, 5));
  const fish = ['f1','f2','f3','f4'].map(f =>
    `<div class="fishline"><b>${t(f)}</b><span class="o">${t(f + 'o')}</span>${t(f + 't') ? `<span class="tag">${t(f + 't')}</span>` : ''}</div>`).join('');
  return `
  <div class="page">
    <div class="count">
      <div class="k">${t('cdK')}</div>
      <div class="v">${cd}</div>
      <div class="s">${t('cdS')}</div>
    </div>
    ${chapterBlock(t('c0w'), t('c0h'), t('c0b'), true)}
    ${chapterBlock(t('c1w'), t('c1h'), `${t('c1b')}${ph('chBoat','ch-ph')}<div class="card mono-line">${t('c1card')}</div>`, p >= 1)}
    ${chapterBlock(t('c2w'), t('c2h'), `${t('c2b')}${ph('chMorning','ch-ph')}<div class="card">${fish}</div><div class="saying">${t('c2say')}</div>`, p >= 2)}
    ${chapterBlock(t('c3w'), t('c3h'), `${t('c3b')}${ph('chPrep','ch-ph')}
      <div class="card"><div class="rules-k">${t('c3rT')}</div>
      <ul class="rules"><li><i>01</i>${t('c3r1')}</li><li><i>02</i>${t('c3r2')}</li><li><i>03</i>${t('c3r3')}</li><li><i>04</i>${t('c3r4')}</li></ul></div>
      <div class="map"><span class="pin"></span><span class="lbl">${t('maplbl')}</span></div>`, p >= 3)}
    ${chapterBlock(t('c4w'), t('c4h'), `${t('c4b')}<div style="margin-top:14px"><button class="btn accent" onclick="go('entry')">${t('c4btn')}</button></div>`, p >= 4)}
  </div>`;
}

function vEntry(){
  return `
  <div class="page entry-page">
    <div class="sub-h" style="margin-bottom:6px">${t('ew')}</div>
    <h1 class="entry-h">${t('eh')}</h1>
    <p class="note" style="margin-bottom:4px">${t('eb')}</p>
    ${tagCard()}
  </div>`;
}

function vLog(){
  const pieces = t('pieces').map(pp => `<div class="piece"><b>${pp[0]}</b><span>${pp[1]}</span></div>`).join('');
  return `
  <div class="page">
    <div class="log-head">
      ${monSVG('currentColor','mon-s')}
      <h1 class="log-t">${t('lgT')}</h1>
      <div class="sub-h" style="margin-bottom:0">${t('lsub')}</div>
    </div>
    ${ph('logHero','ch-ph')}
    <p class="note" style="text-align:center">${t('lgb')}</p>
    <div class="piece-grid">${pieces}</div>
    <p class="note" style="margin-top:8px;text-align:center">${t('morep')}</p>
    <div class="sea-stamp"><span>GENKAI SEA</span><span>MID TIDE</span><span>31.2° / 24.8°</span><span>${esc(state.booking ? state.booking.date : '')}</span></div>
    <div class="saying">${t('lsay')}</div>
    <div class="passport">
      <h3>${t('ppT')}</h3>
      <p class="note">${t('ppb')}</p>
      <div class="pp-grid">
        <div class="pp stamped">${monSVG('var(--stamp-c, #8E1F2F)','')}<div class="nm">${t('pp1')}</div></div>
        <div class="pp ghost">${monSVG('currentColor','')}<div class="nm">${t('pp2')}</div></div>
        <div class="pp ghost">${monSVG('currentColor','')}<div class="nm">${t('pp3')}</div></div>
        <div class="pp ghost">${monSVG('currentColor','')}<div class="nm">${t('pp4')}</div></div>
        <div class="pp ghost">${monSVG('currentColor','')}<div class="nm">${t('pp5')}</div></div>
        <div class="pp ghost">${monSVG('currentColor','')}<div class="nm">${t('pp6')}</div></div>
      </div>
    </div>
    <button class="btn ghost bordered" style="margin-top:24px" onclick="void 0"> ${t('share')}</button>
    <div class="foot-fix"><button class="btn" onclick="resetAll()">${t('again')}</button></div>
  </div>`;
}

/* ---------- デモ・描画 ---------- */
function demoBtn(){
  if (!['home','entry','log','tag'].includes(state.view)) return '';
  let label, act;
  if (state.view === 'log'){ label = t('demoR'); act = 'resetAll()'; }
  else if (state.view === 'entry'){ label = t('demo5'); act = 'demoNext()'; }
  else if (state.phase >= 4){ label = t('demo4'); act = "go('entry')"; }
  else { label = t('demo' + state.phase); act = 'demoNext()'; }
  return `<button class="demo" onclick="${act}">⏩ ${label}</button>`;
}
function demoNext(){
  if (state.view === 'entry'){ state.phase = 5; go('log'); return; }
  state.phase = Math.min(state.phase + 1, 4);
  go('home');
}
function resetAll(){
  state.view = 'intro'; state.beat = 0; state.phase = 0; state.booking = null;
  state.guest = { name: '', email: '', diet: [], note: '' };
  render();
}
function setL(l){ localStorage.setItem('gz_lang', l); L = l; render(); }
function go(view){ state.view = view; render(); }

const BASE_VIEWS = { intro: vIntro, reserve: vReserve, guest: vGuest, pay: vPay, ceremony: vCeremony, tag: vTag, home: vHome, entry: vEntry, log: vLog };
function render(){
  const views = Object.assign({}, BASE_VIEWS, THEME.views || {});
  document.getElementById('app').innerHTML = views[state.view]() + demoBtn();
  const dark = ['intro','ceremony'].includes(state.view);
  const lsw = document.getElementById('lsw');
  if (lsw){
    lsw.classList.toggle('dark', dark);
    lsw.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.l === L));
  }
  document.documentElement.lang = L;
  window.scrollTo(0, 0);
}
render();
