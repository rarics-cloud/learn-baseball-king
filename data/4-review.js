/* ============================================================
   학습야구왕 data/4-review.js — 4학년 핵심 복습 (5-1·5-2 직결 5단원)
   1단원 곱셈과 나눗셈 · 2단원 규칙 찾기 · 3단원 분수의 덧셈과 뺄셈 · 4단원 삼각형·사각형·다각형 · 5단원 소수의 덧셈과 뺄셈
   - window.EAGLES_SEMESTERS['4-review'] : 학기 메타 · 단원 · 용어(단어 비밀해독집)
   - window.EAGLES_4REVIEW : 문제 생성기(gen/deep/story/genTemplate) + 인터랙티브 개념 카드(concepts)
   ============================================================ */
(function () {
  'use strict';

  /* ---------- tiny helpers ---------- */
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuf(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function comma(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function fracHTML(n, d, cls) { return '<span class="frac ' + (cls || 'md') + '"><span class="num">' + n + '</span><span class="mid"></span><span class="den">' + d + '</span></span>'; }
  function mixedHTML(w, n, d, cls) { return '<span class="mfrac ' + (cls || 'md') + '"><span class="w">' + w + '</span>' + fracHTML(n, d, 'f') + '</span>'; }
  function solStep(title, valueHtml) { return '<div class="sol-step"><div class="sol-step-h">' + title + '</div><div class="sol-step-v">' + valueHtml + '</div></div>'; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); }

  /* Korean particle helper (josa) */
  var _BATCHIM_DIGIT = { '0': true, '1': true, '2': false, '3': true, '4': false, '5': false, '6': true, '7': true, '8': true, '9': false };
  function hasBatchim(val) {
    var s = String(val == null ? '' : val).trim(); if (!s) return false;
    var i = s.length - 1;
    while (i > 0 && '()[]{}²°'.indexOf(s[i]) >= 0) i--;
    var ch = s[i], code = ch.charCodeAt(0);
    if (code >= 0xAC00 && code <= 0xD7A3) return (code - 0xAC00) % 28 !== 0;
    if (ch >= '0' && ch <= '9') return _BATCHIM_DIGIT[ch];
    return false;
  }
  function josa(val, pair) { var p = String(pair || '').split('/'); return p.length < 2 ? '' : (hasBatchim(val) ? p[0] : p[1]); }

  function solPack(steps, why, trap, finalHtml) {
    var s = '';
    for (var i = 0; i < steps.length; i++) s += solStep(steps[i][0], steps[i][1]);
    s += '<div class="sol-why">' + why + '</div>';
    s += '<div class="sol-trap">🚨 실수 포인트: ' + trap + '</div>';
    s += '<div class="sol-final">정답: ' + finalHtml + '</div>';
    return s;
  }

  var BRIDGE_ROW = function (toLabel) {
    /* v5.9.0 — 5단원 연계(r5_bridge_mul)는 5-2 소수의 곱셈 예고 → 배지도 '5-2 연계'로 정확히 표시 */
    var chip = /^5-2/.test(String(toLabel)) ? '🔗 5-2 연계' : '🔗 5-1 연계';
    return '<div class="r4-bridge-row"><span class="r4-bridge-chip">' + chip + '</span><span class="r4-bridge-to">' + toLabel + '</span></div>';
  };

  /* ---------- question builder (4 options, exactly 1 ok) ---------- */
  function mkQ(unit, qHtml, correct, wrongs, solHtml, vis, meta) {
    var seenT = {}, seenH = {}, out = [];
    function add(o) {
      var t = String(o.txt), h = String(o.h);
      if (seenT[t] || seenH[h]) return false;
      seenT[t] = 1; seenH[h] = 1; out.push({ h: h, txt: t, ok: !!o.ok }); return true;
    }
    add({ h: correct.h, txt: correct.txt, ok: true });
    for (var i = 0; i < wrongs.length && out.length < 4; i++) {
      if (!wrongs[i]) continue;
      add({ h: wrongs[i].h, txt: wrongs[i].txt, ok: false });
    }
    if (out.length < 4) throw new Error('EAGLES_4REVIEW: 보기 4개를 만들지 못했습니다 — ' + correct.txt);
    var shuffled = shuf(out);
    var ansIdx = 0; for (var k = 0; k < shuffled.length; k++) if (shuffled[k].ok) { ansIdx = k; break; }
    var ans = shuffled[ansIdx];
    var q = { unit: unit, q: qHtml, opts: shuffled, ansIdx: ansIdx, ansHtml: ans.h, ansText: ans.txt, sol: solHtml, vis: vis || '' };
    if (meta) q.meta = meta;
    return q;
  }
  function nOpt(v, unit) { unit = unit || ''; var s = comma(v) + unit; return { h: s, txt: s }; }
  function tOpt(s) { return { h: s, txt: s }; }
  function numWrongs(ans, extra, unit) {
    unit = unit || '';
    var vals = [], seen = {}; seen[ans] = 1;
    var raw = (extra || []).concat([ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, ans * 2, ans + 100, ans - 100]);
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var v = raw[i];
      if (typeof v !== 'number' || !isFinite(v) || Math.floor(v) !== v) continue;
      if (seen[v]) continue;
      if (ans > 0 && v <= 0) continue;
      seen[v] = 1; out.push(nOpt(v, unit));
    }
    return out;
  }

  /* v5.7.14 — 곱셈 오답: 오답 3개 모두 정답과 '같은 일의 자리(% 10)'를 갖게 한다.
     (예전처럼 끝자리만 보고 찍어 맞히기 방지 — 8×9=72의 2는 맞고, 받아올림·자리(십·백·천)에서만 틀린 현실적인 값)
     - ±10·±20·±30·±40 : 십의 자리 받아올림을 한두 번 더/덜 셈
     - ±90·±110·±100 : 한 칸 밀림·백의 자리 받아올림 실수
     - ±200·±300·±1000 : 윗자리 받아올림·자리 실수 */
  function mulWrongs(ans, unit, n) {
    unit = unit || ''; n = n || 3;
    /* 오답은 모두 정답의 0.55~1.55배 안 — 크기로 바로 걸러지지 않게 */
    var lo = Math.ceil(ans * 0.55), hi = Math.floor(ans * 1.55);
    var groups = [[10, -10, 20, -20, 30, -30, 40, -40], [90, -90, 110, -110, 100, -100], [1000, -1000, 500, -500, 300, -300, 200, -200], [50, -50, 60, -60, 70, -70, 80, -80]];
    var out = [], seen = {}; seen[ans] = 1;
    for (var g = 0; g < groups.length && out.length < n; g++) {
      var list = shuf(groups[g]);
      for (var i = 0; i < list.length; i++) {
        var v = ans + list[i];
        if (v < lo || v > hi || seen[v]) continue;
        seen[v] = 1; out.push(nOpt(v, unit)); break;
      }
    }
    var k = 1;
    while (out.length < n && k < 40) { var w = ans + 50 * k; if (!seen[w]) { seen[w] = 1; out.push(nOpt(w, unit)); } k++; }
    return out;
  }

  /* ============================================================
     META — 학기 정보 · 단원 · 용어
     ============================================================ */
  var UNITS_META = [
    { id: 'r1', num: 1, kicker: '1단원', title: '곱셈과 나눗셈', desc: '(세 자리 수)×(두 자리 수)부터 몫과 나머지, 검산까지!', mech: '🍎 묶어 보기 · ✖️➗ 검산', playable: true },
    { id: 'r2', num: 2, kicker: '2단원', title: '규칙 찾기', desc: '수 배열과 도형 개수의 규칙을 찾아 다음을 예측!', mech: '🦘 점프 아치 · 🔢 증가 표', playable: true },
    { id: 'r3', num: 3, kicker: '3단원', title: '분수의 덧셈과 뺄셈', desc: '같은 분모 분수는 분자끼리! 대분수 받아내림까지!', mech: '🍕 조각 합치기 · 받아내림', playable: true },
    { id: 'r4', num: 4, kicker: '4단원', title: '삼각형·사각형·다각형', desc: '각의 합 180°·360°와 대각선의 비밀을 직접 만져 보며!', mech: '📐 각 모아보기 · 대각선 쪼개기', playable: true },
    { id: 'r5', num: 5, kicker: '5단원', title: '소수의 덧셈과 뺄셈', desc: '소수점을 줄 맞추고! 0.1 블록으로 받아올림·받아내림까지 (5-2 소수의 곱셈 직결)', mech: '🔢 소수점 줄 맞추기 · 0.1 블록 모으기', playable: true }
  ];

  var TERMS = [
    { term: '검산', unit: 1, label: '검산', easy: '계산이 맞는지 거꾸로 되돌려 확인하는 것이에요.', hook: '🔁 (몫 × 나누는 수) + 나머지 = 나누어지는 수!', hanja: '檢 검사할 검 + 算 셈 산', ex: '24 × 7 + 3 = 171 → 171 ÷ 7 = 24…3 ✓' },
    { term: '몫', unit: 1, label: '몫', easy: '나누어지는 수를 나누는 수로 나눈 결과예요.', hook: '🍎 17 ÷ 5 = 3…2에서 몫은 3!', hanja: '순우리말 — 한자가 없어요!', ex: '17 ÷ 5 → 몫 3, 나머지 2' },
    { term: '나머지', unit: 1, label: '나머지', easy: '나누고 남은 수. 나누는 수보다 항상 작아요.', hook: '📏 나머지 < 나누는 수 (꼭 기억!)', hanja: '餘 남을 여 + 剩 남을 잉', ex: '17 ÷ 5 → 몫 3, 나머지 2 (2 < 5)' },
    { term: '수 배열', unit: 2, label: '수 배열', easy: '수를 일정한 규칙에 따라 늘어놓은 것이에요.', hook: '🦘 얼마씩 점프하는지부터 찾아라!', hanja: '數 셈 수 + 排 밀칠 배 + 列 벌일 열', ex: '3, 7, 11, 15 → +4씩 점프!' },
    { term: '단위분수', unit: 3, label: '단위분수', easy: '분자가 1인 분수예요. 1/2, 1/3, 1/4처럼요.', hook: '1️⃣ 분자가 딱 1!', hanja: '單 홑 단 + 位 자리 위 + 分 나눌 분 + 數 셈 수', ex: '1/5 + 1/5 = 2/5 (단위분수 2개!)' },
    { term: '진분수', unit: 3, label: '진분수', easy: '분자가 분모보다 작은 분수예요.', hook: '🍕 1보다 작아요!', hanja: '眞 참 진 + 分 나눌 분 + 數 셈 수', ex: '3/5, 4/7 → 진분수' },
    { term: '대분수', unit: 3, label: '대분수', easy: '자연수와 진분수가 합쳐진 분수예요.', hook: '1️⃣➕🍕 1과 진분수를 붙여 써요!', hanja: '帶 띠 대 + 分 나눌 분 + 數 셈 수', ex: '1 2/5 = 1 + 2/5' },
    { term: '이등변삼각형', unit: 4, label: '이등변삼각형', easy: '두 변의 길이가 같은 삼각형이에요.', hook: '📐 같은 두 변 앞의 두 각(밑각)도 같아요!', hanja: '二 두 이 + 等 같을 등 + 邊 가 변 + 三 석 삼 + 角 뿔 각 + 形 모양 형', ex: '꼭지각 40° → 밑각 70°, 70°' },
    { term: '정삼각형', unit: 4, label: '정삼각형', easy: '세 변의 길이가 모두 같은 삼각형이에요.', hook: '📐 세 각이 모두 60°!', hanja: '正 바를 정 + 三 석 삼 + 角 뿔 각 + 形 모양 형', ex: '60° + 60° + 60° = 180°' },
    { term: '직각', unit: 4, label: '직각', easy: '90°인 각이에요. 종이의 모서리처럼 반듯해요.', hook: '📏 모서리 ∟ 표시 = 90°!', hanja: '直 곧을 직 + 角 뿔 각', ex: '직사각형의 네 각은 모두 90°' },
    { term: '꼭짓점', unit: 4, label: '꼭짓점', easy: '다각형에서 두 변이 만나는 점이에요.', hook: '📍 삼각형은 3개, 사각형은 4개!', hanja: '순우리말 — 한자가 없어요!', ex: '칠각형 → 꼭짓점 7개' },
    { term: '평행사변형', unit: 4, label: '평행사변형', easy: '두 쌍의 대변이 각각 서로 평행한 사각형이에요.', hook: '↔️ 마주 보는 두 변이 나란히!', hanja: '平 평평할 평 + 行 다닐 행 + 四 넷 사 + 邊 가 변 + 形 모양 형', ex: '한 각 70° → 이웃한 각 110°' },
    { term: '사다리꼴', unit: 4, label: '사다리꼴', easy: '한 쌍의 대변만 서로 평행한 사각형이에요.', hook: '🪜 평행한 변이 딱 한 쌍!', hanja: '순우리말 — 한자가 없어요!', ex: '평행한 두 변이 윗변과 아랫변' },
    { term: '대각선', unit: 4, label: '대각선', easy: '다각형에서 이웃하지 않은 두 꼭짓점을 이은 선분이에요.', hook: '✂️ 사각형 대각선 1개 → 삼각형 2개! 다각형 한 꼭짓점에서 (변 수 − 3)개!', hanja: '對 마주할 대 + 角 뿔 각 + 線 줄 선', ex: '육각형 한 꼭짓점 → 대각선 3개' },
    { term: '마름모', unit: 4, label: '마름모', easy: '네 변의 길이가 모두 같은 사각형이에요.', hook: '💠 네 변이 똑같이 생겼어요!', hanja: '순우리말 — 한자가 없어요!', ex: '마름모의 두 대각선은 서로 수직' },
    { term: '소수점', unit: 5, label: '소수점', easy: '정수 부분과 소수 부분을 구분하는 점이에요.', hook: '📍 12.34에서 2와 3 사이에 콕 찍힌 점!', hanja: '小 작을 소 + 數 셈 수 + 點 점 점', ex: '12.34 → 소수점은 2와 3 사이' },
    { term: '소수 첫째 자리', unit: 5, label: '소수 첫째 자리', easy: '소수점 바로 오른쪽 첫 번째 자리예요. 0.1이 몇 개인지 나타내요.', hook: '1️⃣ 소수점 오른쪽 1번째 = 0.1의 자리!', hanja: '小 작을 소 + 數 셈 수 (첫째·자리는 순우리말!)', ex: '0.47 → 4는 소수 첫째 자리 (0.4)' },
    { term: '소수 둘째 자리', unit: 5, label: '소수 둘째 자리', easy: '소수점 오른쪽 두 번째 자리예요. 0.01이 몇 개인지 나타내요.', hook: '2️⃣ 소수점 오른쪽 2번째 = 0.01의 자리!', hanja: '小 작을 소 + 數 셈 수 (둘째·자리는 순우리말!)', ex: '0.47 → 7은 소수 둘째 자리 (0.07)' }
  ];

  var UNIT_TITLES = { 1: '곱셈과 나눗셈', 2: '규칙 찾기', 3: '분수의 덧셈과 뺄셈', 4: '삼각형·사각형·다각형', 5: '소수의 덧셈과 뺄셈' };

  window.EAGLES_SEMESTERS = window.EAGLES_SEMESTERS || {};
  window.EAGLES_SEMESTERS['4-review'] = {
    id: '4-review', grade: 4, semester: 1, short: '4학년', label: '4학년 복습', status: 'open', badge: 'OPEN',
    subtitle: '핵심 복습 · 5학년 연계!', badgeLabel: '4학년 핵심 복습', title: '4학년 핵심 복습 · 1~5단원',
    desc: '곱셈과 나눗셈 · 규칙 찾기 · 분수의 덧셈과 뺄셈 · 삼각형·사각형·다각형 · 소수의 덧셈과 뺄셈', longDesc: '곱셈과 나눗셈 · 규칙 찾기 · 분수의 덧셈과 뺄셈 · 삼각형·사각형·다각형 · 소수의 덧셈과 뺄셈',
    logoSub: '4학년 핵심 복습 · 1~5단원', unitCount: 5,
    units: UNITS_META,
    conceptLabels: { r1: '1단원 · 곱셈과 나눗셈', r2: '2단원 · 규칙 찾기', r3: '3단원 · 분수의 덧셈과 뺄셈', r4: '4단원 · 삼각형·사각형·다각형', r5: '5단원 · 소수의 덧셈과 뺄셈' },
    derbyUnitTitles: UNIT_TITLES,
    glossaryUnitTitles: { 1: '1단원 · 곱셈과 나눗셈', 2: '2단원 · 규칙 찾기', 3: '3단원 · 분수의 덧셈과 뺄셈', 4: '4단원 · 삼각형·사각형·다각형', 5: '5단원 · 소수의 덧셈과 뺄셈' },
    terms: TERMS,
    playerUnits: [],
    generators: { units: [1, 2, 3, 4, 5], tiers: ['basic', 'appl', 'deep'] }
  };

  /* ============================================================
     UNIT 1 — 곱셈과 나눗셈
     루키(easy) · 프로(hard) · 레전드(deep) · 📝 문장제(story)
     ============================================================ */

  /* ---------- Unit 1 · 루키 기본 ---------- */
  function u1_mul3x2() {
    var a = rnd(112, 489), b = rnd(13, 89);
    if (b % 10 === 0) b += 1;
    var tens = Math.floor(b / 10) * 10, ones = b % 10, ans = a * b;
    var p1 = a * tens, p2 = a * ones;
    var q = '다음 곱셈을 계산해 보세요.<br><span class="r4-big-calc">' + comma(a) + ' × ' + b + ' = ?</span>';
    /* v5.7.14 — 오답 3개 모두 정답과 같은 일의 자리: 받아올림·자리 실수만 (끝자리로 찍기 방지) */
    var wrongs = mulWrongs(ans, '', 3);
    var sol = solPack([
      ['① 십의 자리 수와 곱하기', comma(a) + ' × ' + tens + ' = <b>' + comma(p1) + '</b>'],
      ['② 일의 자리 수와 곱하기', comma(a) + ' × ' + ones + ' = <b>' + comma(p2) + '</b>'],
      ['③ 두 곱을 더하기', comma(p1) + ' + ' + comma(p2) + ' = <b>' + comma(ans) + '</b>']
    ], '💡 두 자리 수는 <b>십의 자리</b>와 <b>일의 자리</b>로 나누어 각각 곱한 뒤 더해요!', '십의 자리 수와 곱한 값은 <b>0을 하나 붙여</b> 써야 해요. 0을 빼먹으면 답이 10배 작아져요!', comma(ans));
    return mkQ(1, q, nOpt(ans), wrongs, sol, '', { kind: 'u1mul' });
  }
  function u1_div_qr() {
    var b = rnd(3, 9), qq0 = rnd(14, 96), r = rnd(1, b - 1), a = b * qq0 + r;
    var q = '다음 나눗셈의 몫과 나머지를 바르게 구한 것은?<br><span class="r4-big-calc">' + a + ' ÷ ' + b + '</span>';
    var ok = tOpt('몫 ' + qq0 + ', 나머지 ' + r);
    var wrongs = [tOpt('몫 ' + (qq0 + 1) + ', 나머지 ' + r), tOpt('몫 ' + qq0 + ', 나머지 ' + (r + 1)),
      tOpt('몫 ' + qq0 + ', 나머지 ' + (b - r)), tOpt('몫 ' + (qq0 - 1) + ', 나머지 ' + (r + b)), tOpt('몫 ' + (qq0 + 1) + ', 나머지 ' + (b - 1))];
    var sol = solPack([
      ['① 몫 찾기', b + ' × ' + qq0 + ' = <b>' + (b * qq0) + '</b> → ' + a + ' 안에 ' + b + '가 ' + qq0 + '번 들어가요. (' + b + ' × ' + (qq0 + 1) + ' = ' + (b * (qq0 + 1)) + '은 ' + a + '보다 커요!)'],
      ['② 나머지 구하기', a + ' − ' + (b * qq0) + ' = <b>' + r + '</b>'],
      ['③ 확인', '나머지 ' + r + '은 나누는 수 ' + b + '보다 작아요 ✓ · ' + qq0 + ' × ' + b + ' + ' + r + ' = ' + a + ' ✓']
    ], '💡 몫은 나누어지는 수 안에 나누는 수가 <b>몇 번 들어가는지</b>, 나머지는 <b>나누고 남은 수</b>예요.', '나머지는 <b>나누는 수보다 작아야</b> 해요. 나머지가 나누는 수와 같거나 크면 몫을 하나 더 올려야 해요!', '몫 ' + qq0 + ', 나머지 ' + r);
    return mkQ(1, q, ok, wrongs, sol, '', { kind: 'u1divqr' });
  }
  function u1_check() {
    var b = rnd(4, 9), qq0 = rnd(21, 98), r = rnd(1, b - 1), a = b * qq0 + r;
    var q = '어떤 수를 ' + b + '로 나누었더니 몫이 ' + qq0 + ', 나머지가 ' + r + '였어요.<br>검산식을 이용해 어떤 수를 구해 보세요.<br><span class="r4-big-calc">(' + qq0 + ' × ' + b + ') + ' + r + ' = ?</span>';
    var sol = solPack([
      ['① 몫 × 나누는 수', qq0 + ' × ' + b + ' = <b>' + (qq0 * b) + '</b>'],
      ['② 나머지 더하기', (qq0 * b) + ' + ' + r + ' = <b>' + a + '</b>'],
      ['③ 검산', a + ' ÷ ' + b + ' = ' + qq0 + '…' + r + ' → 맞아요 ✓']
    ], '💡 <b>(몫 × 나누는 수) + 나머지 = 나누어지는 수</b>로 거꾸로 계산해요!', '나머지를 더하지 않고 몫 × 나누는 수만 계산하면 안 돼요!', comma(a));
    return mkQ(1, q, nOpt(a), numWrongs(a, [qq0 * b, qq0 + b + r, qq0 * b - r, a + b, qq0 * b + b]), sol, '', { kind: 'u1check' });
  }
  var U1_ITEMS = [
    { n: '연필', cu: '자루', j: '이' }, { n: '지우개', cu: '개', j: '가' }, { n: '공책', cu: '권', j: '이' },
    { n: '구슬', cu: '개', j: '이' }, { n: '색연필', cu: '자루', j: '이' }, { n: '사탕', cu: '개', j: '이' }
  ];
  function u1_pack() {
    var it = pick(U1_ITEMS), c = rnd(12, 24), n = rnd(11, 25), ans = c * n;
    var q = '한 상자에 ' + it.n + ' ' + c + it.cu + '씩 든 상자가 ' + n + '상자 있습니다.<br>모두 몇 ' + it.cu + '일까요?';
    var sol = solPack([
      ['① 한 상자의 수', c + it.cu],
      ['② 상자 수만큼 곱하기', c + ' × ' + n + ' = <b>' + comma(ans) + '</b>'],
      ['③ 답 확인', '한 상자에 ' + c + it.cu + '씩 ' + n + '상자 → ' + comma(ans) + it.cu]
    ], '💡 "한 상자에 ' + c + it.cu + '씩, ' + n + '상자"는 <b>' + c + ' × ' + n + '</b>으로 계산해요.', '상자 수와 한 상자의 수를 더하지 말고 곱해야 해요!', comma(ans) + it.cu);
    return mkQ(1, q, nOpt(ans, it.cu), mulWrongs(ans, it.cu, 3), sol, '', { kind: 'u1pack' });
  }

  /* ---------- Unit 1 · 프로 응용 ---------- */
  function u1_hard_blank() {
    var a = rnd(123, 489), b = rnd(13, 48), prod = a * b;
    var q = '곱셈식 <span class="r4-big-calc">□ × ' + b + ' = ' + comma(prod) + '</span>일 때,<br>□ 안에 알맞은 수는?';
    var sol = solPack([
      ['① 곱 ÷ 곱한 수 = □', comma(prod) + ' ÷ ' + b + ' = <b>' + a + '</b>'],
      ['② 검산', a + ' × ' + b + ' = ' + comma(prod) + ' ✓'],
      ['③ 답', '□ = <b>' + a + '</b>']
    ], '💡 곱을 알 때 한쪽 수를 구하려면 <b>곱 ÷ 다른 쪽 수</b>로 나눠요.', '곱을 다시 ' + b + '로 곱하면 안 돼요. 거꾸로 <b>나눗셈</b>으로 풀어요!', comma(a));
    return mkQ(1, q, nOpt(a), numWrongs(a, [a + 1, a - 1, a + 10, prod - a, Math.floor(prod / (b + 1))]), sol, '', { kind: 'u1blank' });
  }
  function u1_hard_maxDividend() {
    var b = rnd(4, 9), qq0 = rnd(15, 83), ans = b * qq0 + (b - 1);
    var q = '어떤 수를 ' + b + '로 나누었을 때 몫이 ' + qq0 + '이고 나머지가 생겼어요.<br>나누어지는 수가 될 수 있는 수 중에서 <b>가장 큰 수</b>는?';
    var sol = solPack([
      ['① 나머지는 나누는 수보다 작아야!', '나머지 < ' + b + ' → 가장 큰 나머지는 <b>' + (b - 1) + '</b>'],
      ['② 가장 큰 나누어지는 수', '몫 × 나누는 수 + 나머지 = ' + qq0 + ' × ' + b + ' + ' + (b - 1)],
      ['③ 계산', qq0 + ' × ' + b + ' = ' + (b * qq0) + ' → ' + (b * qq0) + ' + ' + (b - 1) + ' = <b>' + ans + '</b>']
    ], '💡 <b>나누어지는 수 = 몫 × 나누는 수 + 나머지</b>. 가장 커지려면 나머지가 가장 커야 해요.', '나머지로 ' + b + '을 쓰면 안 돼요! 나머지는 항상 나누는 수보다 <b>작아야</b> 해요.', comma(ans));
    return mkQ(1, q, nOpt(ans), numWrongs(ans, [b * qq0, b * qq0 + b, b * (qq0 + 1), b * (qq0 + 1) + b - 1, b * qq0 - 1]), sol, '', { kind: 'u1maxdiv' });
  }
  function u1_hard_scale() {
    var a = rnd(13, 48), b = rnd(11, 35), k = pick([2, 3, 10]), base = a * b, ans = base * k;
    var q = '<span class="r4-big-calc">' + a + ' × ' + b + ' = ' + comma(base) + '</span>입니다.<br>같은 방법으로 <b>' + a + ' × ' + (b * k) + '</b>을 계산하면 얼마일까요?';
    var sol = solPack([
      ['① 달라진 것 찾기', '한쪽 수 ' + b + '가 ' + (b * k) + '이 되었어요 → <b>' + k + '배</b>!'],
      ['② 곱의 변화', '한쪽 수가 ' + k + '배가 되면 곱도 ' + k + '배! ' + comma(base) + ' × ' + k],
      ['③ 계산', comma(base) + ' × ' + k + ' = <b>' + comma(ans) + '</b>']
    ], '💡 한쪽 수만 ' + k + '배가 되면 곱도 ' + k + '배가 돼요.', '다른 쪽 수를 바꾸지 않았으니 곱을 더하는 게 아니에요. <b>' + k + '배</b>로 곱해요!', comma(ans));
    return mkQ(1, q, nOpt(ans), mulWrongs(ans, '', 3), sol, '', { kind: 'u1scale' });
  }
  function u1_hard_maxRemainder() {
    var b = rnd(5, 9), ans = b - 1;
    var q = '어떤 수를 ' + b + '로 나눌 때, 나머지가 될 수 있는 수 중에서 <b>가장 큰 수</b>는?';
    var sol = solPack([
      ['① 나머지의 약속', '나머지는 나누는 수 ' + b + '보다 작아야 해요.'],
      ['② 될 수 있는 나머지', '0, 1, ' + (b === 5 ? '2, 3, 4' : (function () { var t = []; for (var i = 2; i < b; i++) t.push(i); return t.join(', '); })())],
      ['③ 가장 큰 나머지', '<b>' + ans + '</b>']
    ], '💡 나머지는 <b>0부터 (나누는 수 − 1)까지</b>가 될 수 있어요.', b + '은 나머지가 될 수 없어요. (나누는 수와 같으면 몫을 하나 더 올려야 해요!)', ans + '');
    return mkQ(1, q, nOpt(ans), numWrongs(ans, [b, b + 1, b - 2, 1]), sol, '', { kind: 'u1maxrem' });
  }
  function u1_hard_real() {
    var b = rnd(4, 9), qq0 = rnd(14, 48), r = rnd(1, b - 1), a = b * qq0 + r;
    var q = '구슬 ' + a + '개를 한 봉지에 ' + b + '개씩 담으려고 합니다.<br>가득 담은 봉지는 몇 봉지이고, 남는 구슬은 몇 개일까요?';
    var ok = tOpt(qq0 + '봉지, ' + r + '개');
    var wrongs = [tOpt((qq0 + 1) + '봉지, ' + r + '개'), tOpt(qq0 + '봉지, ' + (r + 1) + '개'), tOpt(qq0 + '봉지, ' + (b - r) + '개'), tOpt((qq0 - 1) + '봉지, ' + (r + b) + '개')];
    var sol = solPack([
      ['① 나눗셈으로 나타내기', a + ' ÷ ' + b + ' = ' + qq0 + '…' + r],
      ['② 몫의 뜻', '가득 담은 봉지 수 = 몫 = <b>' + qq0 + '봉지</b>'],
      ['③ 나머지의 뜻', '남는 구슬 = 나머지 = <b>' + r + '개</b> (' + r + ' < ' + b + ' ✓)']
    ], '💡 똑같이 나누어 담을 때 <b>몫 = 가득 담은 묶음 수</b>, <b>나머지 = 남은 것</b>이에요.', '봉지 수와 남는 개수를 바꾸지 않도록 조심해요. 몫이 봉지 수예요!', qq0 + '봉지, ' + r + '개');
    return mkQ(1, q, ok, wrongs, sol, '', { kind: 'u1real' });
  }

  /* ---------- Unit 1 · 레전드 심화 ---------- */
  function u1_deep_wrongDiv() {
    var b = rnd(4, 9), c = rnd(4, 9); while (c === b) c = rnd(4, 9);
    var q0 = rnd(12, 40), r0 = rnd(1, c - 1), N = c * q0 + r0;
    var q2 = Math.floor(N / b), r2 = N % b;
    var q = '어떤 수를 ' + b + '로 나누어야 할 것을 잘못하여 ' + c + '로 나누었더니<br>몫이 ' + q0 + ', 나머지가 ' + r0 + '가 되었어요.<br>바르게 계산한 <b>몫과 나머지</b>는?';
    var ok = tOpt('몫 ' + q2 + ', 나머지 ' + r2);
    var wrongs = [tOpt('몫 ' + q0 + ', 나머지 ' + r0), tOpt('몫 ' + (q2 + 1) + ', 나머지 ' + r2), tOpt('몫 ' + q2 + ', 나머지 ' + (r2 + 1)),
      tOpt('몫 ' + (q2 - 1) + ', 나머지 ' + (r2 + b)), tOpt('몫 ' + (q0 + 1) + ', 나머지 ' + r0)];
    var sol = solPack([
      ['① 잘못 계산한 식으로 원래 수 구하기', c + ' × ' + q0 + ' + ' + r0 + ' = ' + (c * q0) + ' + ' + r0 + ' = <b>' + N + '</b>'],
      ['② 원래 수를 ' + b + '로 바르게 나누기', N + ' ÷ ' + b + ' = <b>' + q2 + '</b>…<b>' + r2 + '</b>'],
      ['③ 확인', '몫 ' + q2 + ', 나머지 ' + r2 + ' (' + r2 + ' < ' + b + ' ✓) · ' + q2 + ' × ' + b + ' + ' + r2 + ' = ' + N + ' ✓']
    ], '💡 먼저 <b>(몫 × 나누는 수) + 나머지</b>로 원래 수를 되찾고, 그다음 바르게 나눠요!', '잘못 나눈 몫 ' + q0 + '을 그대로 쓰면 안 돼요. 원래 수를 먼저 구해야 해요!', '몫 ' + q2 + ', 나머지 ' + r2);
    return mkQ(1, q, ok, wrongs, sol, '', { kind: 'u1deeWrongDiv' });
  }
  function u1_deep_remainderSum() {
    var b = rnd(4, 9), ans = b * (b - 1) / 2;
    var q = '어떤 수를 ' + b + '로 나누었을 때 <b>나머지가 될 수 있는 수를 모두 더하면</b> 얼마일까요?';
    var list = []; for (var i = 0; i <= b - 1; i++) list.push(i);
    var sol = solPack([
      ['① 나머지가 될 수 있는 수', '0부터 ' + (b - 1) + '까지: ' + list.join(', ')],
      ['② 모아서 더하기', list.join(' + ') + ' = <b>' + ans + '</b>'],
      ['③ 확인', '나머지는 ' + b + '보다 작아야 하니 ' + b + '은 넣지 않아요!']
    ], '💡 나머지는 0부터 (나누는 수 − 1)까지 가능해요. 0은 더해도 값이 그대로예요.', b + '을 더하면 안 돼요! 나머지는 나누는 수보다 <b>작아야</b> 해요.', ans + '');
    return mkQ(1, q, nOpt(ans), numWrongs(ans, [b * (b + 1) / 2, ans + b, b * b, b * (b - 1), ans - b]), sol, '', { kind: 'u1deepRemSum' });
  }
  function u1_deep_biggestQuotient() {
    var used = {}, list = [];
    while (list.length < 4) {
      var d = rnd(3, 9), qq0 = rnd(11, 98);
      if (used[qq0]) continue;
      used[qq0] = 1; list.push({ d: d, q: qq0, a: d * qq0 });
    }
    list.sort(function (x, y) { return y.q - x.q; });
    var top = list[0];
    var opts = list.map(function (x) { return { h: '<span class="r4-expr">' + x.a + ' ÷ ' + x.d + '</span>', txt: x.a + ' ÷ ' + x.d, q: x.q }; });
    var okOpt = opts.filter(function (o) { return o.q === top.q; })[0];
    var wrongs = opts.filter(function (o) { return o.q !== top.q; });
    var q = '다음 나눗셈식 중에서 <b>몫이 가장 큰 것</b>은?';
    var steps = [['① 모두 몫을 구해 보기', list.map(function (x) { return x.a + ' ÷ ' + x.d + ' = ' + x.q; }).join(' · ')]];
    steps.push(['② 가장 큰 몫 찾기', list[0].q + ' → <b>' + top.a + ' ÷ ' + top.d + '</b>']);
    var sol = solPack(steps, '💡 몫은 나누어지는 수를 나누는 수로 나눈 <b>결과</b>예요. 헷갈리면 직접 나눠서 비교해요.', '나누어지는 수가 크다고 몫이 큰 게 아니에요! 나누는 수도 함께 봐야 해요.', top.a + ' ÷ ' + top.d + ' (몫 ' + top.q + ')');
    return mkQ(1, q, okOpt, wrongs.concat([tOpt('몫이 모두 같아요')]), sol, '', { kind: 'u1deepBigQ' });
  }
  function u1_deep_bothScale() {
    var a = rnd(12, 39), b = rnd(11, 29), P = a * b, k1 = rnd(2, 4), k2 = rnd(2, 3), ans = P * k1 * k2;
    var q = '<span class="r4-big-calc">' + a + ' × ' + b + ' = ' + comma(P) + '</span>일 때,<br><b>(' + a + ' × ' + k1 + ') × (' + b + ' × ' + k2 + ')</b>는 얼마일까요?';
    var sol = solPack([
      ['① 바뀐 것', a + '는 ' + k1 + '배, ' + b + '는 ' + k2 + '배가 되었어요.'],
      ['② 곱의 변화', '양쪽이 바뀌면 곱은 ' + k1 + ' × ' + k2 + ' = ' + (k1 * k2) + '배!'],
      ['③ 계산', comma(P) + ' × ' + (k1 * k2) + ' = <b>' + comma(ans) + '</b>']
    ], '💡 한쪽이 ' + k1 + '배, 다른 쪽이 ' + k2 + '배이면 곱은 두 배율을 <b>곱한</b> ' + (k1 * k2) + '배가 돼요.', '두 배율을 더하지 말고 <b>곱해야</b> 해요!', comma(ans));
    return mkQ(1, q, nOpt(ans), mulWrongs(ans, '', 3), sol, '', { kind: 'u1deepBothScale' });
  }
  function u1_deep_remainderInRange() {
    var b = rnd(4, 9), qq0 = rnd(11, 30);
    var lo = b * qq0, hi = b * qq0 + (b - 1), count = b, ans = count;
    var q = '몫이 ' + qq0 + '인 나눗셈식 <b>□ ÷ ' + b + '</b>에 들어갈 수 있는 □는 모두 몇 개일까요?<br>(나머지는 0일 수도 있어요!)';
    var sol = solPack([
      ['① 가장 작은 □', '나머지가 0일 때: ' + qq0 + ' × ' + b + ' = ' + lo],
      ['② 가장 큰 □', '나머지가 ' + (b - 1) + '일 때: ' + lo + ' + ' + (b - 1) + ' = ' + hi],
      ['③ 개수 세기', lo + ', ' + (lo + 1) + ', …, ' + hi + ' → 모두 <b>' + count + '개</b>']
    ], '💡 몫이 ' + qq0 + '으로 같으려면 나머지가 0부터 ' + (b - 1) + '까지 ' + b + '가지가 돼요.', '나머지 0을 빼먹으면 ' + (b - 1) + '개가 되어 틀려요! 0도 나머지가 될 수 있어요.', count + '개');
    return mkQ(1, q, nOpt(ans, '개'), numWrongs(ans, [b - 1, b + 1, qq0, lo], '개'), sol, '', { kind: 'u1deepRange' });
  }

  /* ---------- Unit 1 · 📝 문장제·서술형 ---------- */
  function u1_story_bag() {
    var b = rnd(4, 9), qq0 = rnd(14, 75), r = rnd(1, b - 1), a = b * qq0 + r;
    var things = [['사과', '개'], ['귤', '개'], ['연필', '자루'], ['사탕', '개'], ['구슬', '개']];
    var th = pick(things);
    var q = th[0] + ' ' + a + th[1] + josa(th[1], '을/를') + ' 한 봉지에 ' + b + th[1] + '씩 담으려고 합니다.<br>가득 담은 봉지는 몇 봉지이고, 남는 ' + th[0] + josa(th[0], '은/는') + ' 몇 ' + th[1] + '일까요?';
    var ok = tOpt(qq0 + '봉지, ' + r + th[1]);
    var wrongs = [tOpt((qq0 + 1) + '봉지, ' + r + th[1]), tOpt(qq0 + '봉지, ' + (r + 1) + th[1]), tOpt(qq0 + '봉지, ' + (b - r) + th[1]), tOpt((qq0 - 1) + '봉지, ' + (r + b) + th[1])];
    var sol = solPack([
      ['① 식 세우기', a + ' ÷ ' + b + ' = ' + qq0 + '…' + r],
      ['② 몫 = 가득 담은 봉지 수', '몫이 ' + qq0 + '이니까 <b>' + qq0 + '봉지</b>'],
      ['③ 나머지 = 남는 것', '나머지가 ' + r + '이니까 <b>' + r + th[1] + '</b> (' + r + ' < ' + b + ' ✓)']
    ], '💡 똑같이 묶어 담는 문제는 <b>나눗셈</b>으로 풀어요. 몫 = 묶음 수, 나머지 = 남는 수!', '나머지는 항상 나누는 수보다 작아야 해요. 크면 봉지 수를 하나 더 늘려야 해요!', qq0 + '봉지, ' + r + th[1]);
    return mkQ(1, q, ok, wrongs, sol, '', { story: true, kind: 'story' });
  }
  function u1_story_price() {
    var price = pick([1250, 1350, 1480, 1640, 1750, 2080, 2350, 2460]), n = rnd(13, 34), ans = price * n;
    var goods = pick([['공책', '권'], ['연필', '자루'], ['색종이', '장'], ['수수깡', '개']]);
    var q = '한 ' + goods[1] + '에 ' + comma(price) + '원인 ' + goods[0] + ' ' + n + goods[1] + josa(goods[1], '을/를') + ' 샀습니다.<br>모두 얼마인가요?';
    var sol = solPack([
      ['① 식 세우기', comma(price) + ' × ' + n],
      ['② 계산', comma(price) + ' × ' + n + ' = <b>' + comma(ans) + '원</b>'],
      ['③ 어림해 보기', comma(Math.round(price / 100) * 100) + ' × ' + n + ' ≈ ' + comma(Math.round(price / 100) * 100 * n) + '원 → 비슷하죠!']
    ], '💡 "한 ' + goods[1] + '에 ' + comma(price) + '원인 것을 ' + n + goods[1] + '" → <b>단가 × 개수</b>!', '0을 세지 말고 숫자끼리 곱한 뒤 0의 개수를 맞춰 써요.', comma(ans) + '원');
    return mkQ(1, q, nOpt(ans, '원'), numWrongs(ans, [price + n, price * n - price, price * n + price, price * 10 * n], '원'), sol, '', { story: true, kind: 'story' });
  }
  function u1_story_change() {
    var price = pick([650, 780, 850, 920, 1150, 1280, 1450]), n = rnd(3, 8), total = price * n;
    var money = Math.ceil(total / 1000) * 1000; if (money - total < 100) money += 1000;
    var ans = money - total;
    var q = comma(money) + '원을 내고 한 개에 ' + comma(price) + '원인 공책 ' + n + '권을 샀습니다.<br>거스름돈은 얼마인가요?';
    var sol = solPack([
      ['① 산 물건 값', comma(price) + ' × ' + n + ' = ' + comma(total) + '원'],
      ['② 거스름돈', comma(money) + ' − ' + comma(total) + ' = <b>' + comma(ans) + '원</b>'],
      ['③ 되돌려 확인', comma(price) + ' × ' + n + ' + ' + comma(ans) + ' = ' + comma(money) + ' ✓']
    ], '💡 거스름돈 = <b>낸 돈 − 물건 값</b>. 물건 값을 먼저 구해요!', '원과 개를 섞어 더하지 말고, (단가 × 개수)를 먼저 구해요!', comma(ans) + '원');
    return mkQ(1, q, nOpt(ans, '원'), numWrongs(ans, [total, money - price * 1, money - price, total - price, ans + 100], '원'), sol, '', { story: true, kind: 'story' });
  }
  function u1_story_expression() {
    var a = rnd(120, 480), b = rnd(4, 9), qq0 = rnd(11, 40), r = rnd(1, b - 1), N = b * qq0 + r;
    var kind = pick(['mul', 'div']);
    var ok, wrongs, q, body;
    if (kind === 'mul') {
      var n = rnd(12, 28), ans = a * n;
      q = '한 상자에 ' + a + '개씩 들어 있는 ' + pick(['연필', '초콜릿', '지우개']) + '가 ' + n + '상자 있습니다.<br>모두 몇 개인지 구하는 식으로 알맞은 것은?';
      ok = tOpt(a + ' × ' + n); wrongs = [tOpt(a + ' + ' + n), tOpt(a + ' − ' + n), tOpt(n + ' ÷ ' + a), tOpt(a + ' × ' + (n + 10))];
      body = '한 상자 ' + a + '개 × ' + n + '상자 = ' + a + ' × ' + n + ' = ' + comma(ans) + '개';
    } else {
      q = pick(['구슬', '사탕', '색종이']) + ' ' + N + '개를 ' + b + '명에게 똑같이 나누어 주려고 합니다.<br>한 명에게 몇 개씩 돌아가는지 구하는 식으로 알맞은 것은?';
      ok = tOpt(N + ' ÷ ' + b); wrongs = [tOpt(N + ' × ' + b), tOpt(N + ' + ' + b), tOpt(b + ' ÷ ' + N), tOpt(N + ' − ' + b)];
      body = N + ' ÷ ' + b + ' = ' + qq0 + '…' + r + ' → 한 명에게 ' + qq0 + '개씩, ' + r + '개 남아요';
    }
    var sol = solPack([['① 구하는 것 확인', kind === 'mul' ? '전체의 수를 구해요 → 곱셈!' : '똑같이 나누어요 → 나눗셈!'], ['② 식과 답', body]],
      '💡 <b>묶음의 전체 수</b>는 곱셈, <b>똑같이 나누기</b>는 나눗셈으로 식을 세워요.', '덧셈·뺄셈 식과 헷갈리지 않게 "똑같이", "몇 배" 같은 낱말을 찾아요.', kind === 'mul' ? a + ' × ' + n : N + ' ÷ ' + b);
    return mkQ(1, q, ok, wrongs, sol, '', { story: true, kind: 'story' });
  }
  /* 🔗 5-1 연계 (1단원 → 5-1 1·2단원 혼합계산·약수와 배수) */
  function r1_bridge_divisible() {
    var d = pick([2, 3, 4, 5, 6]), N = d * rnd(8, 15);
    var kind = pick(['count', 'biggest', 'check']);
    var q, ok, wrongs, sol;
    if (kind === 'count') {
      var ans = Math.floor(N / d);
      q = BRIDGE_ROW('5-1 2단원 · 약수와 배수 예고') + '1부터 ' + N + '까지의 자연수 중에서 <b>' + d + '로 나누어떨어지는 수</b>는 모두 몇 개일까요?';
      ok = nOpt(ans, '개');
      wrongs = numWrongs(ans, [ans + 1, ans - 1, Math.floor(N / (d + 1)), N - d], '개');
      sol = solPack([
        ['① ' + d + '로 나누어떨어지는 수 = ' + d + '의 배수', d + ', ' + (d * 2) + ', ' + (d * 3) + ', …'],
        ['② 가장 큰 ' + d + '의 배수', d + ' × ' + ans + ' = ' + (d * ans) + ' (≤ ' + N + ')'],
        ['③ 개수 세기', '1배부터 ' + ans + '배까지 → <b>' + ans + '개</b>']
      ], '💡 ' + d + '로 나누어떨어지는 수는 <b>' + d + '의 배수</b>예요. 5-1 2단원 <b>약수와 배수</b>에서 배우는 개념을 미리 맛보는 문제예요!', '배수를 하나씩 다 세면 시간이 오래 걸려요. ' + N + ' ÷ ' + d + '의 몫으로 개수를 구해요!', ans + '개');
    } else if (kind === 'biggest') {
      var k = Math.floor(N / d), ans2 = d * k;
      q = BRIDGE_ROW('5-1 2단원 · 약수와 배수 예고') + N + '보다 작거나 같은 수 중에서 <b>' + d + '의 배수 중 가장 큰 수</b>는?';
      ok = nOpt(ans2);
      wrongs = numWrongs(ans2, [ans2 + d, ans2 - d, N, d * k + 1]);
      sol = solPack([
        ['① ' + d + '의 배수를 찾기', d + ' × ' + k + ' = ' + ans2 + ', ' + d + ' × ' + (k + 1) + ' = ' + (ans2 + d) + ' (너무 커요!)'],
        ['② 가장 큰 배수', '<b>' + ans2 + '</b>'],
        ['③ ' + N + '과 비교', ans2 + ' ≤ ' + N + ' < ' + (ans2 + d) + ' ✓']
      ], '💡 5-1 2단원 <b>약수와 배수</b>의 <b>배수</b>를 미리 맛보는 문제! ' + d + '의 배수는 ' + d + ' × (자연수)로 구해요.', '가장 큰 ' + d + '의 배수는 ' + N + '보다 작거나 같으면서 ' + d + '로 나누어떨어져야 해요.', ans2 + '');
    } else {
      var q0 = rnd(11, 30), rr = rnd(1, d - 1), NN = d * q0 + rr;
      q = BRIDGE_ROW('5-1 1단원 · 자연수의 혼합 계산 예고') + '어떤 수를 ' + d + '로 나누었더니 몫이 ' + q0 + ', 나머지가 ' + rr + '였어요.<br>검산식 <b>(' + q0 + ' × ' + d + ') + ' + rr + '</b>의 값은?';
      ok = nOpt(NN);
      wrongs = numWrongs(NN, [q0 * d, NN + d, NN - rr]);
      sol = solPack([
        ['① 괄호 먼저! ' + q0 + ' × ' + d, q0 + ' × ' + d + ' = ' + (q0 * d)],
        ['② 나머지 더하기', (q0 * d) + ' + ' + rr + ' = <b>' + NN + '</b>'],
        ['③ 검산', NN + ' ÷ ' + d + ' = ' + q0 + '…' + rr + ' ✓']
      ], '💡 괄호가 있으면 <b>괄호 안을 먼저</b> 계산해요! 5-1 1단원 <b>자연수의 혼합 계산</b>과 2단원 <b>약수와 배수</b>를 미리 맛보는 문제예요!', '(몫 × 나누는 수)를 먼저 계산한 뒤 나머지를 더해요.', NN + '');
    }
    return mkQ(1, q, ok, wrongs, sol, '', { story: true, kind: 'bridge', bridge: true, bridgeTo: '5-1 1·2단원 (혼합계산·약수와 배수)', tmpl: 'r1_bridge_divisible' });
  }

  /* ============================================================
     UNIT 2 — 규칙 찾기
     ============================================================ */
  function seqHTML(arr, blankIdx) {
    var cells = [];
    for (var i = 0; i < arr.length; i++) {
      if (i === blankIdx) cells.push('<span class="r4-seq-cell r4-blank">□</span>');
      else cells.push('<span class="r4-seq-cell">' + comma(arr[i]) + '</span>');
    }
    return '<div class="r4-seq">' + cells.join('<span class="r4-seq-arr">→</span>') + '</div>';
  }
  function ruleTableHTML(xs, ys, xsym, ysym) {
    xsym = xsym || '□'; ysym = ysym || '△';
    return '<table class="r4-tbl"><tbody><tr><th>' + xsym + '</th>' + xs.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr>' +
      '<tr><th>' + ysym + '</th>' + ys.map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr></tbody></table>';
  }

  /* ---------- Unit 2 · 루키 기본 ---------- */
  function u2_seq_add() {
    var up = Math.random() < 0.75;
    var d = rnd(2, 9), s = up ? rnd(1, 12) : rnd(50, 80);
    var arr = []; for (var i = 0; i < 5; i++) arr.push(up ? s + i * d : s - i * d);
    var bi = pick([3, 4, 4]);
    var ans = arr[bi];
    var q = '수 배열의 규칙을 찾아 <b>□ 안에 알맞은 수</b>를 구하세요.' + seqHTML(arr, bi);
    var prev = arr[bi - 1];
    var sol = solPack([
      ['① 이웃한 두 수의 차 찾기', arr[0] + ' → ' + arr[1] + ' : ' + (arr[1] - arr[0]) + '만큼 ' + (up ? '커져요' : '작아져요')],
      ['② 규칙', (up ? '+' : '−') + d + '씩 ' + (up ? '커지는' : '작아지는') + ' 규칙!'],
      ['③ □ 구하기', prev + (up ? ' + ' : ' − ') + d + ' = <b>' + ans + '</b>']
    ], '💡 수 배열의 규칙은 <b>이웃한 두 수를 빼서</b> 얼마씩 변하는지 찾으면 보여요.', '첫 수와 □ 사이의 칸 수를 세어 보세요. 한 칸씩 ' + (up ? '더해' : '빼') + ' 가야 해요!', comma(ans));
    return mkQ(2, q, nOpt(ans), numWrongs(ans, [ans + d, ans - d, ans - 1, ans + 1, ans + 2 * d, prev]), sol, '', { kind: 'u2add' });
  }
  function u2_seq_mul() {
    var s = pick([2, 3, 4]), r = pick([2, 2, 3]);
    if (s === 4 && r === 3) r = 2;
    var arr = []; for (var i = 0; i < 5; i++) arr.push(s * Math.pow(r, i));
    var ans = arr[4];
    var q = '수 배열의 규칙을 찾아 <b>□ 안에 알맞은 수</b>를 구하세요.' + seqHTML(arr, 4);
    var sol = solPack([
      ['① 이웃한 두 수의 관계', arr[0] + ' × ' + r + ' = ' + arr[1] + ' · ' + arr[1] + ' × ' + r + ' = ' + arr[2]],
      ['② 규칙', r + '배씩 커지는 규칙!'],
      ['③ □ 구하기', arr[3] + ' × ' + r + ' = <b>' + ans + '</b>']
    ], '💡 더하기(+)로 차이를 보다가 안 되면 <b>곱하기(×) 규칙</b>도 의심해 보세요!', '3배씩 커지는데 덧셈으로 착각하지 말고, 이웃한 두 수를 <b>나눠서</b> 몇 배인지 찾아요!', comma(ans));
    return mkQ(2, q, nOpt(ans), numWrongs(ans, [ans - r, ans + r, ans * r, arr[3] + r, arr[3] * r - r]), sol, '', { kind: 'u2mul' });
  }
  function u2_shape_simple() {
    var a = rnd(2, 5), n = rnd(4, 6), ans = a + (n - 1) * 2;
    var shape = pick([['○', '○'], ['■', '■'], ['★', '★'], ['▲', '▲']]);
    var q = '○ 모양을 첫째 ' + a + '개, 둘째 ' + (a + 2) + '개, 셋째 ' + (a + 4) + '개, … 이렇게 놓습니다.<br>' + n + '째에는 ○가 모두 몇 개일까요?';
    var sol = solPack([
      ['① 규칙 찾기', a + '개 → ' + (a + 2) + '개 → ' + (a + 4) + '개 : 2개씩 늘어요!'],
      ['② ' + n + '째까지 늘리기', a + ' + 2 × ' + (n - 1) + ' = ' + a + ' + ' + (2 * (n - 1))],
      ['③ 계산', '<b>' + ans + '개</b>']
    ], '💡 첫째를 빼고 ' + (n - 1) + '번만큼 2개씩 늘어나요.', '2개씩 ' + n + '번 늘리면 첫째까지 ' + n + '번 세게 돼요. 첫째에서 ' + (n - 1) + '번만 늘어나요!', ans + '개');
    return mkQ(2, q, nOpt(ans, '개'), numWrongs(ans, [ans + 2, ans - 2, a + n * 2, ans + 4], '개'), sol, '', { kind: 'u2shape' });
  }

  /* ---------- Unit 2 · 프로 응용 ---------- */
  function u2_seq_two_step() {
    var s = rnd(1, 3), c = rnd(1, 3), r = 2;
    var arr = [s]; for (var i = 1; i < 5; i++) arr.push(arr[i - 1] * r + c);
    var ans = arr[4];
    var q = '수 배열의 숨은 규칙을 찾아 <b>□ 안에 알맞은 수</b>를 구하세요.' + seqHTML(arr, 4);
    var sol = solPack([
      ['① 곱해지는지 확인', arr[0] + ' × 2 = ' + (arr[0] * 2) + ' → ' + arr[1] + '이 되려면 +' + c],
      ['② 규칙: ×2 + ' + c, arr[1] + ' × 2 + ' + c + ' = ' + arr[2] + ' ✓'],
      ['③ □ 구하기', arr[3] + ' × 2 + ' + c + ' = ' + (arr[3] * 2) + ' + ' + c + ' = <b>' + ans + '</b>']
    ], '💡 두 번 바뀌는 규칙은 <b>×2 하고 +' + c + '</b>처럼 한꺼번에 묶어서 살펴봐요.', arr[3] + ' × 2만 계산하면 +' + c + '를 잊어버려요!', comma(ans));
    return mkQ(2, q, nOpt(ans), numWrongs(ans, [arr[3] * 2, ans + 1, ans - 1, arr[3] + c, ans + c, arr[3] * 3]), sol, '', { kind: 'u2two' });
  }
  function u2_seq_squares() {
    var kind = pick(['sq', 'sq1', 'sq2']);
    var add = kind === 'sq' ? 0 : kind === 'sq1' ? 1 : 2;
    var arr = []; for (var i = 1; i <= 5; i++) arr.push(i * i + add);
    var ans = 36 + add;
    var q = '수 배열의 규칙을 찾아 <b>□ 안에 알맞은 수</b>를 구하세요.' + seqHTML(arr.concat([ans]), 5);
    var sol = solPack([
      ['① 이웃한 두 수의 차', (arr[1] - arr[0]) + ', ' + (arr[2] - arr[1]) + ', ' + (arr[3] - arr[2]) + ', ' + (arr[4] - arr[3]) + ' → 차가 2씩 커져요!'],
      ['② 제곱수로 보기', '1×1' + (add ? '+' + add : '') + '=' + arr[0] + ' · 2×2' + (add ? '+' + add : '') + '=' + arr[1] + ' · 3×3' + (add ? '+' + add : '') + '=' + arr[2] + ' …'],
      ['③ □ 구하기', '6×6' + (add ? ' + ' + add : '') + ' = <b>' + ans + '</b>']
    ], '💡 차가 점점 커지면 <b>제곱수(1, 4, 9, 16, 25…)</b>를 떠올려 보세요!', '차가 일정하지 않아요. 차가 1씩? 아니죠, 3, 5, 7, 9… 홀수만큼 커져요!', comma(ans));
    return mkQ(2, q, nOpt(ans), numWrongs(ans, [ans - 2, ans + 2, ans + 1, 25 + add + 5, ans + 6]), sol, '', { kind: 'u2sq' });
  }
  function u2_shape_table() {
    var kind = pick(['square', 'triangle']);
    var n = rnd(8, 12);
    var a, d, ans, first, name;
    if (kind === 'square') { a = 4; d = 3; name = '정사각형'; }
    else { a = 3; d = 2; name = '삼각형'; }
    ans = a + (n - 1) * d;
    var q = '성냥개비로 ' + name + '을 이어 붙여 만듭니다.<br>1개 만들 때 ' + a + '개, 2개 만들 때 ' + (a + d) + '개, 3개 만들 때 ' + (a + 2 * d) + '개가 필요해요.<br>' + n + '개를 만들 때 필요한 성냥개비는 모두 몇 개일까요?';
    var sol = solPack([
      ['① 표로 정리', ruleTableHTML([1, 2, 3, 4], [a, a + d, a + 2 * d, a + 3 * d], '도형 수', '성냥개비')],
      ['② 규칙', '이어 붙일 때마다 ' + d + '개씩 늘어요 → (' + d + ' × 도형 수) + ' + (a - d)],
      ['③ ' + n + '개일 때', d + ' × ' + n + ' + ' + (a - d) + ' = <b>' + ans + '개</b>']
    ], '💡 이어 붙이는 부분은 성냥개비를 <b>나눠 쓰기</b> 때문에 매번 일정한 개수(' + d + '개)만 늘어나요.', '첫 도형의 ' + a + '개에 ' + d + '씩 ' + (n - 1) + '번 더해요. ' + n + '번 더하면 안 돼요!', ans + '개');
    return mkQ(2, q, nOpt(ans, '개'), numWrongs(ans, [ans + d, ans - d, a * n, ans + 3, ans - 1], '개'), sol, '', { kind: 'u2shapeTbl' });
  }
  function u2_interleave() {
    var a1 = rnd(1, 5), p = rnd(1, 3), b1 = rnd(10, 20), qd = pick([2, 5, 10]);
    // positions: 1:a1, 2:b1, 3:a1+p, 4:b1+qd, 5:a1+2p, 6:b1+2qd, 7: a1+3p  (blank at 7)
    var arr = [a1, b1, a1 + p, b1 + qd, a1 + 2 * p, b1 + 2 * qd, 0];
    var ans = a1 + 3 * p; arr[6] = ans;
    var q = '수 배열의 규칙을 찾아 <b>□ 안에 알맞은 수</b>를 구하세요.' + seqHTML(arr, 6);
    var sol = solPack([
      ['① 짝수 번째와 홀수 번째로 나눠 보기', '홀수 번째: ' + arr[0] + ', ' + arr[2] + ', ' + arr[4] + ' → +' + p + '씩 · 짝수 번째: ' + arr[1] + ', ' + arr[3] + ', ' + arr[5] + ' → +' + qd + '씩'],
      ['② □는 홀수 번째 칸', '홀수 번째 규칙: +' + p + '씩 커져요.'],
      ['③ □ 구하기', arr[4] + ' + ' + p + ' = <b>' + ans + '</b>']
    ], '💡 규칙이 하나로 안 보이면 <b>한 칸 건너 뛰어</b> 짝수 번째·홀수 번째를 따로 살펴보세요!', '짝수 번째 수(' + b1 + ', ' + (b1 + qd) + ')에 +' + p + '를 하면 안 돼요. □는 홀수 번째 칸이에요!', comma(ans));
    return mkQ(2, q, nOpt(ans), numWrongs(ans, [arr[5] + qd, arr[4] + qd, ans + p, ans - p, arr[4]]), sol, '', { kind: 'u2inter' });
  }
  function u2_diff_increasing() {
    var d0 = pick([1, 2]), s = rnd(1, 5);
    var arr = [s]; for (var i = 1; i < 5; i++) arr.push(arr[i - 1] + d0 + (i - 1));
    var ans = arr[4] + (d0 + 4);
    var shown = arr.concat([ans]);
    var q = '수 배열의 규칙을 찾아 <b>□ 안에 알맞은 수</b>를 구하세요.' + seqHTML(shown, 5);
    var sol = solPack([
      ['① 차를 차례로 구하기', (arr[1] - arr[0]) + ', ' + (arr[2] - arr[1]) + ', ' + (arr[3] - arr[2]) + ', ' + (arr[4] - arr[3]) + ' → 차가 1씩 커져요!'],
      ['② 다음 차', '다음에 더할 수는 ' + (d0 + 4) + '예요.'],
      ['③ □ 구하기', arr[4] + ' + ' + (d0 + 4) + ' = <b>' + ans + '</b>']
    ], '💡 두 수의 차가 일정하지 않다면 <b>차끼리의 규칙</b>을 찾아보세요!', '한 번 더한 차가 다음에도 같을 거라고 생각하면 틀려요. 차가 1씩 커지고 있어요.', comma(ans));
    return mkQ(2, q, nOpt(ans), numWrongs(ans, [arr[4] + (d0 + 3), arr[4] + d0, ans + 1, ans - 1, arr[4] * 2]), sol, '', { kind: 'u2diff' });
  }

  /* ---------- Unit 2 · 레전드 심화 ---------- */
  function u2_deep_first_over() {
    var a = rnd(3, 9), d = rnd(3, 7), T = rnd(40, 80);
    var k = Math.floor((T - a) / d) + 2; // (k-1)th term: a + (k-1)d > T first
    var val = a + (k - 1) * d, prevVal = a + (k - 2) * d;
    var q = '수 배열 <b>' + a + ', ' + (a + d) + ', ' + (a + 2 * d) + ', ' + (a + 3 * d) + ', …</b>에서<br>처음으로 <b>' + T + '보다 커지는 수</b>는 얼마일까요?';
    var sol = solPack([
      ['① 규칙', d + '씩 커지는 수 배열 → ' + k + '번째 수는 ' + a + ' + ' + d + ' × ' + (k - 1)],
      ['② ' + T + '보다 큰지 확인', (k - 1) + '번째 수 ' + prevVal + ' ≤ ' + T + ' · ' + k + '번째 수 ' + val + ' > ' + T + ' ✓'],
      ['③ 답', '처음으로 ' + T + '보다 커지는 수는 <b>' + val + '</b>']
    ], '💡 "처음으로 ~보다 커지는 수"는 바로 앞 수가 아직 ' + T + ' 이하인지 꼭 확인해요!', prevVal + '는 아직 ' + T + '보다 크지 않아요. 한 번 더 ' + d + '를 더해야 해요!', comma(val));
    return mkQ(2, q, nOpt(val), numWrongs(val, [prevVal, val + d, val - d, T, T + d]), sol, '', { kind: 'u2firstOver' });
  }
  function u2_deep_sum() {
    var a = rnd(2, 5), d = rnd(2, 4), n = rnd(5, 8);
    var last = a + (n - 1) * d, ans = n * (a + last) / 2;
    var q = '수 배열 <b>' + a + ', ' + (a + d) + ', ' + (a + 2 * d) + ', …, ' + last + '</b>에 있는 모든 수의 합은 얼마일까요?';
    var sol = solPack([
      ['① 수의 개수', a + '부터 ' + last + '까지 ' + d + '씩 커져요 → ' + n + '개'],
      ['② 짝지어 더하기', '(' + a + ' + ' + last + ') × ' + n + ' ÷ 2 = ' + (a + last) + ' × ' + n + ' ÷ 2'],
      ['③ 계산', (a + last) + ' × ' + n + ' = ' + ((a + last) * n) + ' → ÷ 2 = <b>' + ans + '</b>']
    ], '💡 규칙적인 수의 합은 <b>(첫 수 + 끝 수) × 개수 ÷ 2</b>로 빠르게 구해요!', '÷2를 빼먹으면 두 배가 커져요. 짝을 지어 더하면 반만 필요해요!', comma(ans));
    return mkQ(2, q, nOpt(ans), numWrongs(ans, [(a + last) * n, ans + d, ans - a, ans + n, last * n / 2]), sol, '', { kind: 'u2sum' });
  }
  function u2_deep_cycle() {
    var syms = shuf(['🔴', '🔵', '🟡', '🟢', '🟣']).slice(0, 4);
    var n = rnd(20, 45), idx = (n - 1) % syms.length, ansSym = syms[idx];
    var q = '다음 모양이 일정한 순서로 되풀이됩니다.<br><div class="r4-cycle">' + syms.join(' ') + ' ' + syms.join(' ') + ' …</div>' + n + '번째에 오는 모양은?';
    var wrongs = syms.filter(function (s) { return s !== ansSym; }).map(function (s) { return tOpt(s); });
    var sol = solPack([
      ['① 되풀이되는 묶음', syms.join(' ') + ' → ' + syms.length + '개가 한 묶음!'],
      ['② ' + n + '번째 위치 찾기', n + ' ÷ ' + syms.length + ' = ' + Math.floor(n / syms.length) + '…' + (n % syms.length) + ' (' + n + ' = ' + syms.length + ' × ' + Math.floor(n / syms.length) + ' + ' + (n % syms.length) + ')'],
      ['③ 나머지 칸의 모양', '나머지가 ' + (n % syms.length) + ' → ' + (n % syms.length === 0 ? '묶음의 마지막 칸' : (n % syms.length) + '번째 칸') + ' = <b>' + ansSym + '</b>']
    ], '💡 되풀이되는 규칙은 <b>묶음 수로 나눈 나머지</b>로 몇 번째 칸인지 찾아요!', '나머지가 0이면 묶음의 <b>마지막</b> 칸이에요. 첫 번째 칸이 아니에요!', ansSym);
    return mkQ(2, q, tOpt(ansSym), wrongs, sol, '', { kind: 'u2cycle' });
  }
  function u2_deep_reverse_table() {
    var k = rnd(2, 4), c = rnd(1, 5), xs = [1, 2, 3, 4], ys = xs.map(function (x) { return k * x + c; });
    var x0 = rnd(6, 11), target = k * x0 + c;
    var q = '규칙이 있는 대응표입니다.' + ruleTableHTML(xs, ys) + '△가 <b>' + target + '</b>일 때, □ 안에 알맞은 수는?';
    var sol = solPack([
      ['① 규칙 찾기', '□가 1 늘 때 △는 ' + k + '씩 커져요 → △ = □ × ' + k + ' + ' + c + ' (' + k + '×1+' + c + '=' + ys[0] + ' ✓)'],
      ['② 거꾸로 계산', '□ × ' + k + ' = ' + target + ' − ' + c + ' = ' + (target - c)],
      ['③ □ 구하기', (target - c) + ' ÷ ' + k + ' = <b>' + x0 + '</b>']
    ], '💡 대응표에서는 △ = □ × ' + k + ' + ' + c + ' 같은 <b>식</b>을 먼저 만들고, 거꾸로 계산해요!', '△에서 +' + c + '를 빼는 것을 잊지 말고, 계산 순서를 거꾸로 되돌려요!', x0 + '');
    return mkQ(2, q, nOpt(x0), numWrongs(x0, [x0 + 1, x0 - 1, target - c, target - k, x0 + k]), sol, '', { kind: 'u2revTbl' });
  }
  function u2_deep_double_plus() {
    var s = rnd(1, 4), c = rnd(1, 4);
    var arr = [s]; for (var i = 1; i < 5; i++) arr.push(arr[i - 1] * 2 + c);
    var ans = arr[4]; /* v5.7.13 — □는 다섯째 칸 (정답 바로 앞에 같은 수가 보이던 오류 수정) */
    var q = '수 배열의 숨은 규칙을 찾아 <b>□ 안에 알맞은 수</b>를 구하세요.' + seqHTML(arr, 4);
    var sol = solPack([
      ['① 규칙 확인', arr[0] + ' × 2 + ' + c + ' = ' + arr[1] + ' · ' + arr[1] + ' × 2 + ' + c + ' = ' + arr[2] + ' ✓'],
      ['② 규칙: ×2 + ' + c, arr[2] + ' × 2 + ' + c + ' = ' + arr[3] + ' ✓'],
      ['③ □ 구하기', arr[3] + ' × 2 + ' + c + ' = ' + (arr[3] * 2) + ' + ' + c + ' = <b>' + ans + '</b>']
    ], '💡 차이가 점점 커지면 <b>×2 하고 더하기</b> 규칙을 의심해 봐요.', arr[3] + ' × 2만 하면 +' + c + '를 빠뜨려요!', comma(ans));
    return mkQ(2, q, nOpt(ans), numWrongs(ans, [arr[3] * 2, ans + c, ans - 1, ans + 1, arr[4] + arr[3]]), sol, '', { kind: 'u2dbl' });
  }

  /* ---------- Unit 2 · 📝 문장제·서술형 ---------- */
  function u2_story_seats() {
    var a = rnd(6, 12), d = rnd(2, 5), n = rnd(8, 14), ans = a + (n - 1) * d;
    var q = '공연장의 1번째 줄에는 ' + a + '석, 2번째 줄에는 ' + (a + d) + '석, 3번째 줄에는 ' + (a + 2 * d) + '석이 있습니다.<br>줄이 하나 늘어날 때마다 같은 수만큼 늘어난다면, <b>' + n + '번째 줄</b>은 몇 석일까요?';
    var sol = solPack([
      ['① 규칙 찾기', a + '석 → ' + (a + d) + '석 → ' + (a + 2 * d) + '석 : ' + d + '석씩 늘어요!'],
      ['② 식 세우기', '첫째 줄 ' + a + ' + ' + d + ' × (' + n + ' − 1)'],
      ['③ 계산', a + ' + ' + (d * (n - 1)) + ' = <b>' + ans + '석</b>']
    ], '💡 ' + n + '번째 줄 = 첫째 줄 + 늘어나는 수 × (' + n + ' − 1)이에요. 첫째 줄이 있으니 ' + (n - 1) + '번 늘어나요!', n + '번 더하면 첫째 줄을 두 번 세는 셈이에요. ' + (n - 1) + '번만 더해요!', ans + '석');
    return mkQ(2, q, nOpt(ans, '석'), numWrongs(ans, [ans + d, ans - d, a + n * d, ans + a], '석'), sol, '', { story: true, kind: 'story' });
  }
  function u2_story_savings() {
    var names = ['은우', '지우', '서연', '도윤', '하린', '시우'];
    var nm = pick(names), a = pick([100, 200, 300, 500]), d = pick([50, 100, 150, 200]), n = rnd(5, 9), ans = a + (n - 1) * d;
    var q = nm + josa(nm, '은/는') + ' 첫날 ' + comma(a) + '원을 저금했습니다.<br>둘째 날부터 매일 전날보다 ' + comma(d) + '원씩 더 저금한다면, <b>' + n + '일째</b> 저금하는 금액은 얼마일까요?';
    var sol = solPack([
      ['① 규칙', '매일 ' + comma(d) + '원씩 늘어나는 규칙 → 1일째 ' + comma(a) + '원, 2일째 ' + comma(a + d) + '원, …'],
      ['② 식 세우기', comma(a) + ' + ' + comma(d) + ' × (' + n + ' − 1)'],
      ['③ 계산', comma(a) + ' + ' + comma(d * (n - 1)) + ' = <b>' + comma(ans) + '원</b>']
    ], '💡 날마다 일정하게 늘어나는 금액 문제도 <b>규칙 찾기</b>로 풀어요!', '첫날 금액을 빼먹거나, ' + n + '번 더하지 않도록 ' + (n - 1) + '번만 더해요.', comma(ans) + '원');
    return mkQ(2, q, nOpt(ans, '원'), numWrongs(ans, [ans + d, ans - d, a + n * d, ans + a, a * n], '원'), sol, '', { story: true, kind: 'story' });
  }
  function u2_story_tile() {
    var a = rnd(3, 6), d = rnd(2, 4), n = rnd(9, 15), ans = a + (n - 1) * d;
    var q = '타일을 1번째 모양에 ' + a + '장, 2번째 모양에 ' + (a + d) + '장, 3번째 모양에 ' + (a + 2 * d) + '장 놓아 무늬를 만듭니다.<br>같은 규칙으로 늘어날 때, <b>' + n + '번째 모양</b>에는 타일이 모두 몇 장 필요할까요?';
    var sol = solPack([
      ['① 규칙 찾기', a + '장 → ' + (a + d) + '장 → ' + (a + 2 * d) + '장 : ' + d + '장씩 늘어요!'],
      ['② 식 세우기', a + ' + ' + d + ' × (' + n + ' − 1)'],
      ['③ 계산', '<b>' + ans + '장</b>']
    ], '💡 도형이 커지는 규칙도 <b>수의 규칙</b>으로 바꿔서 계산해요!', '3번째 = ' + (a + 2 * d) + '장 ✓ 로 확인하고, 첫째에서 ' + (n - 1) + '번만큼 늘어나요!', ans + '장');
    return mkQ(2, q, nOpt(ans, '장'), numWrongs(ans, [ans + d, ans - d, a + n * d, ans + 2], '장'), sol, '', { story: true, kind: 'story' });
  }
  /* 🔗 5-1 연계 (2단원 → 5-1 3단원 규칙과 대응) */
  function r2_bridge_rule_to() {
    var k = rnd(2, 4), c = rnd(1, 5), xs = [1, 2, 3, 4], ys = xs.map(function (x) { return k * x + c; });
    var kind = pick(['expr', 'value']);
    var q, ok, wrongs, sol;
    if (kind === 'expr') {
      q = BRIDGE_ROW('5-1 3단원 · 규칙과 대응 예고') + '다음 대응표에서 □와 △의 관계를 바르게 나타낸 식은?' + ruleTableHTML(xs, ys);
      var exprs = [
        ['△ = □ × ' + k + ' + ' + c, true],
        ['△ = □ + ' + (k + c), false],
        ['△ = □ × ' + (k + 1) + ' + ' + (c > 1 ? c - 1 : 1), false],
        ['△ = □ × ' + k + ' − ' + (c + 1), false],
        ['△ = □ × ' + (k + c), false]
      ];
      ok = tOpt(exprs[0][0]);
      wrongs = exprs.slice(1).map(function (e) { return tOpt(e[0]); });
      sol = solPack([
        ['① □가 1 늘 때 △의 변화', ys[0] + ' → ' + ys[1] + ' : ' + (ys[1] - ys[0]) + '만큼 커져요 → □ × ' + k + '를 먼저 생각해요.'],
        ['② □ = 1일 때 맞추기', '1 × ' + k + ' = ' + k + '인데 △는 ' + ys[0] + ' → ' + (ys[0] - k) + '(= ' + c + ')를 더해요.'],
        ['③ 식 세우기', '△ = □ × ' + k + ' + ' + c + ' — 확인: □=4 → 4×' + k + '+' + c + '=' + ys[3] + ' ✓']
      ], '💡 5-1 3단원 <b>규칙과 대응</b>에서 배우는 <b>□와 △의 관계를 식으로 나타내기</b>를 미리 맛보는 문제예요!', '곱한 값에 ' + c + '를 더하는 것을 잊지 마세요. □=1일 때로 확인하면 바로 보여요!', '△ = □ × ' + k + ' + ' + c);
    } else {
      var xv = rnd(6, 10), ans = k * xv + c;
      q = BRIDGE_ROW('5-1 3단원 · 규칙과 대응 예고') + '대응표의 규칙이 <b>△ = □ × ' + k + ' + ' + c + '</b>일 때,' + ruleTableHTML(xs, ys) + '□가 <b>' + xv + '</b>이면 △는?';
      ok = nOpt(ans);
      wrongs = numWrongs(ans, [k * xv, ans + k, ans - c, xv + k + c, ans - 1]);
      sol = solPack([
        ['① 식에 □ 대신 ' + xv + ' 넣기', '△ = ' + xv + ' × ' + k + ' + ' + c],
        ['② 곱셈 먼저', xv + ' × ' + k + ' = ' + (k * xv)],
        ['③ 더하기', (k * xv) + ' + ' + c + ' = <b>' + ans + '</b>']
      ], '💡 5-1 3단원 <b>규칙과 대응</b>의 대응 식에 수를 넣어 값을 구하는 것을 미리 맛보는 문제예요!', '곱셈을 먼저 하고 덧셈을 나중에 해요!', comma(ans));
    }
    return mkQ(2, q, ok, wrongs, sol, '', { story: true, kind: 'bridge', bridge: true, bridgeTo: '5-1 3단원 (규칙과 대응)', tmpl: 'r2_bridge_rule_to' });
  }

  /* ============================================================
     UNIT 3 — 분수의 덧셈과 뺄셈 (같은 분모)
     ============================================================ */
  function fAns(n, d) {
    var g = 1;
    var w = Math.floor(n / d), r = n % d, h, txt;
    if (n < d) { h = fracHTML(n, d); txt = n + '/' + d; }
    else if (r === 0) { h = String(w); txt = String(w); }
    else { h = mixedHTML(w, r, d); txt = w + ' ' + r + '/' + d; }
    return { h: h, txt: txt, v: n / d };
  }
  function fWrong(ansN, ansD, pairs) {
    var out = [], av = ansN / ansD;
    for (var i = 0; i < pairs.length; i++) {
      var n = pairs[i][0], d = pairs[i][1];
      if (!(n > 0) || !(d > 0)) continue;
      if (Math.abs(n / d - av) < 1e-9) continue;
      out.push(fAns(n, d));
    }
    return out;
  }

  /* ---------- Unit 3 · 루키 기본 ---------- */
  function u3_add_proper() {
    var d = pick([5, 6, 7, 8, 9, 10, 12]);
    var a = rnd(1, d - 2), b = rnd(1, d - 1 - a);
    var ansN = a + b;
    var q = '다음 분수의 덧셈을 계산해 보세요.<br><span class="r4-big-frac">' + fracHTML(a, d) + ' + ' + fracHTML(b, d) + ' = ?</span>';
    var wrongs = fWrong(ansN, d, [[a + b, 2 * d], [a * b, d], [ansN + 1, d], [ansN - 1, d], [Math.abs(a - b), d], [a + b + 2, d]]);
    var sol = solPack([
      ['① 분모 확인', '두 분수의 분모가 모두 <b>' + d + '</b>로 같아요 → 분모는 그대로!'],
      ['② 분자끼리 더하기', a + ' + ' + b + ' = <b>' + ansN + '</b>'],
      ['③ 답', '분모는 ' + d + ', 분자는 ' + ansN + ' → ' + fracHTML(ansN, d) + ' (분자가 분모보다 작아요 ✓)']
    ], '💡 분모가 같은 분수는 <b>분자끼리만</b> 더하고 분모는 그대로 둬요!', '분모끼리도 더하면 안 돼요! 분모는 ' + d + ' 그대로예요.', ansN + '/' + d);
    return mkQ(3, q, fAns(ansN, d), wrongs, sol, '', { kind: 'u3add' });
  }
  function u3_sub_proper() {
    var d = pick([5, 6, 7, 8, 9, 10, 12]);
    var a = rnd(2, d - 1), b = rnd(1, a - 1), ansN = a - b;
    var q = '다음 분수의 뺄셈을 계산해 보세요.<br><span class="r4-big-frac">' + fracHTML(a, d) + ' − ' + fracHTML(b, d) + ' = ?</span>';
    var wrongs = fWrong(ansN, d, [[a + b, d], [ansN + 1, d], [ansN - 1, d], [b, d], [a, 2 * d], [ansN + 2, d], [a - b, 2 * d]]);
    var sol = solPack([
      ['① 분모 확인', '두 분수의 분모가 모두 <b>' + d + '</b>로 같아요 → 분모는 그대로!'],
      ['② 분자끼리 빼기', a + ' − ' + b + ' = <b>' + ansN + '</b>'],
      ['③ 답', '분모는 ' + d + ', 분자는 ' + ansN + ' → ' + fracHTML(ansN, d)]
    ], '💡 분모가 같은 분수의 뺄셈도 <b>분자끼리만</b> 빼요!', '뺄셈에서는 분자끼리 <b>순서</b>가 중요해요: (' + a + ' − ' + b + ')처럼 앞의 분자에서 뒤의 분자를 빼요.', ansN + '/' + d);
    return mkQ(3, q, fAns(ansN, d), wrongs, sol, '', { kind: 'u3sub' });
  }
  function u3_one_minus() {
    var d = pick([4, 5, 6, 7, 8, 9, 10, 12]), a = rnd(1, d - 1), ansN = d - a;
    var q = '다음 계산을 해 보세요.<br><span class="r4-big-frac">1 − ' + fracHTML(a, d) + ' = ?</span>';
    var wrongs = fWrong(ansN, d, [[a, d], [ansN + 1, d], [ansN - 1, d], [d + a, d], [a, 2 * d], [1, d]]);
    var sol = solPack([
      ['① 1을 분수로 바꾸기', '1 = ' + fracHTML(d, d) + ' → 분모와 분자가 같은 분수는 1이에요!'],
      ['② 분자끼리 빼기', fracHTML(d, d) + ' − ' + fracHTML(a, d) + ' = ' + fracHTML(d + ' − ' + a, d) + ' = ' + fracHTML(ansN, d)],
      ['③ 답', fracHTML(ansN, d) + ' (' + ansN + '/' + d + ')']
    ], '💡 자연수 1은 <b>분모와 분자가 같은 분수(□/□)</b>로 바꿔서 계산해요!', '1 − ' + a + '/' + d + '에서 분자는 ' + d + ' − ' + a + '예요. 1을 그냥 ' + a + '/' + d + '로 여기면 안 돼요!', ansN + '/' + d);
    return mkQ(3, q, fAns(ansN, d), wrongs, sol, '', { kind: 'u3oneminus' });
  }

  /* ---------- Unit 3 · 프로 응용 ---------- */
  function u3_add_to_mixed() {
    var d = pick([5, 6, 7, 8, 9, 10, 12]);
    var a = rnd(2, d - 1), b = rnd(d - a + 1, d - 1); if (b > d - 1) b = d - 1;
    if (a + b <= d) b = Math.min(d - 1, a + 1);
    if (a + b <= d) { a = d - 2; b = d - 1; }
    var ansN = a + b, r = ansN - d;
    var q = '다음 분수의 덧셈을 계산해 보세요.<br><span class="r4-big-frac">' + fracHTML(a, d) + ' + ' + fracHTML(b, d) + ' = ?</span>';
    var wrongs = fWrong(ansN, d, [[r, d], [ansN, 2 * d], [r + 1, d], [r - 1, d], [ansN + 1, d], [d, d]]);
    var sol = solPack([
      ['① 분자끼리 더하기', a + ' + ' + b + ' = <b>' + ansN + '</b> → ' + fracHTML(ansN, d)],
      ['② 가분수를 대분수로', fracHTML(ansN, d) + '에서 ' + ansN + ' = ' + d + ' + ' + r + ' → 1과 ' + fracHTML(r, d)],
      ['③ 답', mixedHTML(1, r, d) + ' (1 ' + r + '/' + d + ')']
    ], '💡 분자의 합이 분모보다 커지면 <b>1만큼 묶어 대분수</b>로 나타내요!', '분자가 분모보다 큰 채로 두면 안 되고, ' + d + '/' + d + ' = 1로 묶어요!', '1 ' + r + '/' + d);
    return mkQ(3, q, fAns(ansN, d), wrongs, sol, '', { kind: 'u3addmixed' });
  }
  function u3_mixed_add() {
    var d = pick([5, 6, 7, 8, 9, 10]), w1 = rnd(1, 4), w2 = rnd(1, 4);
    var n1 = rnd(1, d - 1), n2 = rnd(1, d - 1);
    var N = (w1 + w2) * d + n1 + n2;
    var carry = Math.floor((n1 + n2) / d), rem = (n1 + n2) % d;
    var q = '다음 계산을 해 보세요.<br><span class="r4-big-frac">' + mixedHTML(w1, n1, d) + ' + ' + mixedHTML(w2, n2, d) + ' = ?</span>';
    var wrongs = fWrong(N, d, [[(w1 + w2) * d + (n1 + n2) % d, d], [(w1 + w2) * d + n1 + n2, 2 * d], [N + 1, d], [N - 1, d], [(w1 + w2 + carry) * d + rem + d, d], [N - d, d]]);
    var sol = solPack([
      ['① 자연수끼리 더하기', w1 + ' + ' + w2 + ' = <b>' + (w1 + w2) + '</b>'],
      ['② 분수끼리 더하기', fracHTML(n1, d) + ' + ' + fracHTML(n2, d) + ' = ' + fracHTML(n1 + n2, d) + (carry ? ' = 1 ' + fracHTML(rem, d) : '')],
      ['③ 합치기', (w1 + w2) + (carry ? ' + 1 = ' + (w1 + w2 + carry) + ', 분수 ' + fracHTML(rem, d) : ', 분수 ' + fracHTML(rem, d)) + ' → <b>' + fAns(N, d).txt + '</b>']
    ], '💡 대분수의 덧셈은 <b>자연수끼리, 분수끼리</b> 따로 더한 뒤 분수가 1을 넘으면 자연수로 올려요!', '분수끼리 더해 1이 넘으면 자연수로 <b>올림</b>하는 것을 잊지 마세요!', fAns(N, d).txt);
    return mkQ(3, q, fAns(N, d), wrongs, sol, '', { kind: 'u3mixadd' });
  }
  function u3_mixed_sub_borrow() {
    var d = pick([5, 6, 7, 8, 9, 10]), w = rnd(2, 5);
    var n1 = rnd(1, d - 2), n2 = rnd(n1 + 1, d - 1);
    var N = w * d + n1 - n2; // == (w-1)*d + (d + n1 - n2)
    var q = '다음 계산을 해 보세요.<br><span class="r4-big-frac">' + mixedHTML(w, n1, d) + ' − ' + fracHTML(n2, d) + ' = ?</span>';
    var wrongs = fWrong(N, d, [[w * d + n2 - n1, d], [N + d, d], [N - 1, d], [N + 1, d], [(w - 1) * d + (n2 - n1), d], [(w - 1) * d + n1 + n2, d], [N - d, d]]);
    var sol = solPack([
      ['① 분자를 비교', fracHTML(n1, d) + '에서 ' + fracHTML(n2, d) + '를 바로 뺄 수 없어요 (' + n1 + ' < ' + n2 + ')!'],
      ['② 받아내림!', mixedHTML(w, n1, d) + ' = ' + mixedHTML(w - 1, n1 + d, d) + ' (자연수 1을 ' + fracHTML(d, d) + '로 바꿔 내려줘요)'],
      ['③ 빼기', mixedHTML(w - 1, n1 + d, d) + ' − ' + fracHTML(n2, d) + ' = <b>' + fAns(N, d).txt + '</b>']
    ], '💡 분자가 더 작아 뺄 수 없을 때는 자연수 1을 <b>' + d + '/' + d + '</b>로 받아내려요!', '받아내림을 하면 자연수가 1 줄어요. ' + w + ' 그대로 쓰면 안 돼요!', fAns(N, d).txt);
    return mkQ(3, q, fAns(N, d), wrongs, sol, '', { kind: 'u3mixsubborrow' });
  }
  function u3_mixed_sub() {
    var d = pick([5, 6, 7, 8, 9, 10]), w1 = rnd(3, 6), w2 = rnd(1, w1 - 1);
    var n1 = rnd(1, d - 1), n2 = rnd(1, n1);
    var N = (w1 - w2) * d + (n1 - n2);
    var q = '다음 계산을 해 보세요.<br><span class="r4-big-frac">' + mixedHTML(w1, n1, d) + ' − ' + mixedHTML(w2, n2, d) + ' = ?</span>';
    var wrongs = fWrong(N, d, [[N + d, d], [N - d, d], [N + 1, d], [N - 1, d], [(w1 - w2) * d + (n1 + n2), d], [N + 2, d]]);
    var sol = solPack([
      ['① 자연수끼리 빼기', w1 + ' − ' + w2 + ' = <b>' + (w1 - w2) + '</b>'],
      ['② 분수끼리 빼기', fracHTML(n1, d) + ' − ' + fracHTML(n2, d) + ' = ' + fracHTML(n1 - n2, d)],
      ['③ 합치기', (n1 - n2 === 0 ? '<b>' + (w1 - w2) + '</b>' : '<b>' + fAns(N, d).txt + '</b>')]
    ], '💡 대분수의 뺄셈도 <b>자연수끼리, 분수끼리</b> 따로 빼요! (분자를 뺄 수 있을 때)', '분자끼리 뺄 수 없으면 받아내림을 해야 해요. 여기서는 ' + n1 + ' ≥ ' + n2 + '라서 바로 뺄 수 있어요.', fAns(N, d).txt);
    return mkQ(3, q, fAns(N, d), wrongs, sol, '', { kind: 'u3mixsub' });
  }
  function u3_frac_blank() {
    var d = pick([5, 6, 7, 8, 9, 10]), a = rnd(1, d - 2), b = rnd(1, d - 1 - a), c = a + b;
    var q;
    if (Math.random() < 0.5) q = '□ 안에 알맞은 수를 구하세요.<br><span class="r4-big-frac">□ + ' + fracHTML(b, d) + ' = ' + fracHTML(c, d) + '</span>';
    else q = '□ 안에 알맞은 수를 구하세요.<br><span class="r4-big-frac">' + fracHTML(c, d) + ' − □ = ' + fracHTML(b, d) + '</span>';
    var wrongs = fWrong(a, d, [[a + 1, d], [a - 1, d], [a + b, d], [Math.abs(a - b), d], [a + 2, d], [c, d], [c + 1, d], [c + 2, d], [d - a, d], [a + b + 1, d], [a + 3, d]]);
    var sol = solPack([
      ['① 어떤 계산인지 보기', '□ + ' + fracHTML(b, d) + ' = ' + fracHTML(c, d) + ' → □ = ' + fracHTML(c, d) + ' − ' + fracHTML(b, d)],
      ['② 분자끼리 빼기', c + ' − ' + b + ' = <b>' + a + '</b>'],
      ['③ 답 확인', fracHTML(a, d) + ' + ' + fracHTML(b, d) + ' = ' + fracHTML(c, d) + ' ✓']
    ], '💡 □를 구하려면 <b>거꾸로 계산</b>해요! 덧셈이면 빼기, 뺄셈이면 더하기로요.', '분모는 그대로 두고 분자만 거꾸로 계산해요!', a + '/' + d);
    return mkQ(3, q, fAns(a, d), wrongs, sol, '', { kind: 'u3blank' });
  }

  /* ---------- Unit 3 · 레전드 심화 ---------- */
  function u3_three() {
    var d = pick([7, 8, 9, 10, 12]), a = rnd(2, d - 2), b = rnd(2, d - 2), c = rnd(1, d - 2);
    var N = a + b - c; if (N <= 0 || N === d) return u3_three();
    var q = '다음 계산을 해 보세요.<br><span class="r4-big-frac">' + fracHTML(a, d) + ' + ' + fracHTML(b, d) + ' − ' + fracHTML(c, d) + ' = ?</span>';
    var wrongs = fWrong(N, d, [[a + b + c, d], [a - b + c, d], [N + 1, d], [N - 1, d], [a + b - c, 2 * d], [N + d, d]]);
    var sol = solPack([
      ['① 앞부분 먼저 (왼쪽부터)', fracHTML(a, d) + ' + ' + fracHTML(b, d) + ' = ' + fracHTML(a + b, d)],
      ['② 빼기', fracHTML(a + b, d) + ' − ' + fracHTML(c, d) + ' = ' + fracHTML(a + b - c, d)],
      ['③ 정리', (N >= d ? fracHTML(a + b - c, d) + ' = <b>' + fAns(N, d).txt + '</b>' : '<b>' + fracHTML(N, d) + '</b> (' + N + '/' + d + ')')]
    ], '💡 덧셈과 뺄셈이 섞이면 <b>왼쪽부터 차례대로</b> 계산해요. 분모는 그대로!', '먼저 뺄셈을 하고 싶은 마음이 들어도 <b>왼쪽부터</b> 차례대로 계산해요!', fAns(N, d).txt);
    return mkQ(3, q, fAns(N, d), wrongs, sol, '', { kind: 'u3three' });
  }
  function u3_blank_mixed() {
    var d = pick([5, 6, 7, 8, 9, 10]), w1 = rnd(1, 3), n1 = rnd(1, d - 1), w2 = rnd(2, 4), n2 = rnd(1, d - 1);
    if (w2 < w1) { var t = w1; w1 = w2; w2 = t; }
    if (w2 === w1 && n2 < n1) { var t2 = n1; n1 = n2; n2 = t2; }
    var A = w1 * d + n1, C = w2 * d + n2;
    if (C - A <= 0) { w2 = w1 + 1; C = w2 * d + n2; }
    var ansN = C - A;
    var q = '□ 안에 알맞은 수를 구하세요.<br><span class="r4-big-frac">' + mixedHTML(w1, n1, d) + ' + □ = ' + mixedHTML(w2, n2, d) + '</span>';
    var wrongs = fWrong(ansN, d, [[ansN + d, d], [ansN - d, d], [Math.abs(C - A) + 1, d], [ansN + 1, d], [C + A, d], [n2 - n1 > 0 ? n2 - n1 : n2 + 1, d]]);
    var sol = solPack([
      ['① □ = 뒤 − 앞', mixedHTML(w2, n2, d) + ' − ' + mixedHTML(w1, n1, d)],
      ['② 자연수끼리, 분수끼리 빼기', (w2 - w1) + ' (분수 ' + fracHTML(n2, d) + ' − ' + fracHTML(n1, d) + ')'],
      ['③ 답', '<b>' + fAns(ansN, d).txt + '</b> — 확인: ' + mixedHTML(w1, n1, d) + ' + ' + fAns(ansN, d).h + ' = ' + mixedHTML(w2, n2, d) + ' ✓']
    ], '💡 □를 구할 때는 <b>결과 − 아는 수</b>로 거꾸로 계산해요. 분자가 모자라면 받아내림!', '자연수끼리 뺀 값이 맞는지 확인하고, 분자가 음수가 되지 않게 조심해요.', fAns(ansN, d).txt);
    return mkQ(3, q, fAns(ansN, d), wrongs, sol, '', { kind: 'u3blankMixed' });
  }
  function u3_borrow_blank() {
    var d = pick([5, 6, 7, 8, 9, 10]), w = rnd(2, 5), n1 = rnd(1, d - 1), ans = d + n1;
    var q = '받아내림한 것을 확인해 보세요.<br><span class="r4-big-frac">' + mixedHTML(w, n1, d) + ' = ' + mixedHTML(w - 1, '□', d) + '</span>일 때, □ 안에 알맞은 수는?';
    var sol = solPack([
      ['① 1을 분수로 바꾸기', '자연수 1 = ' + fracHTML(d, d)],
      ['② 받아내림', mixedHTML(w, n1, d) + ' = ' + mixedHTML(w - 1, n1 + d, d)],
      ['③ □ 구하기', n1 + ' + ' + d + ' = <b>' + ans + '</b>']
    ], '💡 대분수에서 받아내림하면 자연수는 1 줄고, 분자는 <b>분모만큼(' + d + '만큼) 커져요</b>!', '자연수만 1 줄이고 분자는 그대로 두면 안 돼요. 분자에 ' + d + '를 더해요!', ans + '');
    return mkQ(3, q, nOpt(ans), numWrongs(ans, [d - n1, d, n1, ans + 1, ans - 1, w + n1]), sol, '', { kind: 'u3borrowBlank' });
  }
  function u3_bigger_result() {
    var d = pick([6, 7, 8, 9, 10]);
    var used = {}, list = [];
    while (list.length < 4) {
      var kind = pick(['add', 'sub']);
      var a = rnd(1, d - 1), b = rnd(1, d - 1), val, html, txt;
      if (kind === 'add') { val = (a + b) / d; html = fracHTML(a, d, 'sm') + ' + ' + fracHTML(b, d, 'sm'); txt = a + '/' + d + ' + ' + b + '/' + d; }
      else { if (a <= b) continue; val = (a - b) / d; html = fracHTML(a, d, 'sm') + ' − ' + fracHTML(b, d, 'sm'); txt = a + '/' + d + ' − ' + b + '/' + d; }
      if (used[val]) continue; used[val] = 1;
      list.push({ val: val, h: '<span class="r4-expr">' + html + '</span>', txt: txt });
    }
    list.sort(function (x, y) { return y.val - x.val; });
    var opts = list.map(function (x) { return { h: x.h, txt: x.txt, ok: x === list[0] }; });
    var q = '계산 결과가 <b>가장 큰 것</b>은?';
    var steps = [['① 모두 계산하기', list.slice().sort(function (x, y) { return x.val - y.val; }).map(function (x) { var t = x.txt; var p = t.split(' '); var nn = (p[2] === '+' ? 1 : -1); return t; }).join(' · ') + ' → ' + list.slice().sort(function (x, y) { return x.val - y.val; }).map(function (x) { return x.txt; }).join(', ') ]];
    steps = [['① 분모가 같으니 분자끼리 계산', list.map(function (x) { return x.txt; }).join(' · ')],
             ['② 가장 큰 결과', list[0].txt + ' (값 ' + list[0].val + ')']];
    var sol = solPack(steps, '💡 분모가 같으면 <b>분자의 크기</b>만 비교해도 돼요!', '분모는 모두 같아요. 분자끼리 계산한 결과가 가장 큰 것을 골라요.', list[0].txt);
    return mkQ(3, q, opts[0], opts.slice(1), sol, '', { kind: 'u3bigger' });
  }

  /* ---------- Unit 3 · 📝 문장제·서술형 ---------- */
  function u3_story_cake() {
    var d = pick([6, 8, 9, 10, 12]), a = rnd(1, d - 3), b = rnd(1, d - 1 - a), N = a + b;
    var names = shuf(['하은', '준서', '지우', '서연', '도윤', '시우']);
    var q = '케이크 1개를 똑같이 ' + d + '조각으로 나누었습니다.<br>' + names[0] + josa(names[0], '이/가') + ' ' + a + '조각, ' + names[1] + josa(names[1], '이/가') + ' ' + b + '조각을 먹었습니다.<br>두 사람이 먹은 케이크는 전체의 몇 분의 몇일까요?';
    var wrongs = fWrong(N, d, [[a + b, 2 * d], [Math.abs(a - b), d], [N + 1, d], [N - 1, d], [d - N, d]]);
    var sol = solPack([
      ['① 먹은 조각 수', a + ' + ' + b + ' = ' + N + '조각'],
      ['② 전체 ' + d + '조각 중 ' + N + '조각', '분모 = 전체 조각 수 ' + d + ', 분자 = 먹은 조각 수 ' + N + ' → ' + fracHTML(N, d)],
      ['③ 답', '<b>' + fracHTML(N, d) + '</b> (' + N + '/' + d + ')']
    ], '💡 전체를 똑같이 나눈 수가 <b>분모</b>, 가져간 조각 수가 <b>분자</b>예요!', '분모(전체 조각 수)는 그대로 두고 분자(먹은 조각 수)끼리 더해요.', N + '/' + d);
    return mkQ(3, q, fAns(N, d), wrongs, sol, '', { story: true, kind: 'story' });
  }
  function u3_story_water() {
    var d = pick([5, 6, 7, 8, 9, 10]), w = rnd(1, 3), n1 = rnd(1, d - 2), n2 = rnd(1, d - 1 - n1);
    var N = w * d + n1 + n2;
    var q = '물통에 물이 ' + mixedHTML(w, n1, d) + ' L 들어 있습니다.<br>물 ' + fracHTML(n2, d) + ' L를 더 부으면 모두 몇 L일까요?';
    var wrongs = fWrong(N, d, [[N + d, d], [N - d, d], [N + 1, d], [N - 1, d], [w * d + n1 + n2, 2 * d], [(w + 1) * d + n1 + n2, d]]);
    var sol = solPack([
      ['① 식 세우기', mixedHTML(w, n1, d) + ' + ' + fracHTML(n2, d)],
      ['② 분수끼리 더하기', fracHTML(n1, d) + ' + ' + fracHTML(n2, d) + ' = ' + fracHTML(n1 + n2, d) + (n1 + n2 >= d ? ' = 1 ' + fracHTML(n1 + n2 - d, d) : '')],
      ['③ 답', '<b>' + fAns(N, d).txt + ' L</b>']
    ], '💡 대분수와 분수의 덧셈은 <b>분수끼리 먼저</b> 더하고, 1이 넘으면 자연수로 올려요!', '분모는 그대로 두고 분자끼리만 더해요!', fAns(N, d).txt + ' L');
    return mkQ(3, q, { h: fAns(N, d).h + ' L', txt: fAns(N, d).txt + ' L' }, wrongs.map(function (w2) { return { h: w2.h + ' L', txt: w2.txt + ' L' }; }), sol, '', { story: true, kind: 'story' });
  }
  function u3_story_ribbon() {
    var d = pick([5, 6, 7, 8, 9, 10]), w1 = rnd(3, 5), n1 = rnd(2, d - 1), w2 = rnd(1, 2), n2 = rnd(1, n1);
    var A = w1 * d + n1, B = w2 * d + n2; if (A - B <= 0) { w1 = w2 + 2; A = w1 * d + n1; }
    var N = A - B;
    var q = '리본이 ' + mixedHTML(w1, n1, d) + ' m 있습니다.<br>그중 ' + mixedHTML(w2, n2, d) + ' m를 잘라 사용했습니다. 남은 리본은 몇 m일까요?';
    var wrongs = fWrong(N, d, [[N + d, d], [N - d, d], [N + 1, d], [N - 1, d], [A + B, d]]);
    var sol = solPack([
      ['① 식 세우기', mixedHTML(w1, n1, d) + ' − ' + mixedHTML(w2, n2, d)],
      ['② 자연수끼리 빼기', (w1 - w2) + ' (분수 ' + fracHTML(n1, d) + ' − ' + fracHTML(n2, d) + ')'],
      ['③ 답', '<b>' + fAns(N, d).txt + ' m</b>']
    ], '💡 전체에서 쓴 만큼을 빼면 남은 양이 돼요. 대분수는 <b>자연수끼리, 분수끼리</b> 빼요!', '분자가 모자라면 받아내림! 분자를 바꿔 빼지 않도록 조심해요.', fAns(N, d).txt + ' m');
    return mkQ(3, q, { h: fAns(N, d).h + ' m', txt: fAns(N, d).txt + ' m' }, wrongs.map(function (w2x) { return { h: w2x.h + ' m', txt: w2x.txt + ' m' }; }), sol, '', { story: true, kind: 'story' });
  }
  function u3_story_juice() {
    var d = pick([8, 9, 10, 12]), a = rnd(1, d - 3), b = rnd(1, d - 2 - a), left = d - a - b;
    var q = '주스 1병을 똑같이 ' + d + '잔에 나누어 담았습니다.<br>아빠가 ' + a + '잔, 엄마가 ' + b + '잔을 마셨다면 남은 주스는 처음 양의 몇 분의 몇일까요?';
    var wrongs = fWrong(left, d, [[a + b, d], [left + 1, d], [left - 1, d], [d - a, d], [left, 2 * d]]);
    var sol = solPack([
      ['① 마신 양', a + ' + ' + b + ' = ' + (a + b) + '잔 → ' + fracHTML(a + b, d)],
      ['② 남은 양', fracHTML(d, d) + ' − ' + fracHTML(a + b, d) + ' = ' + fracHTML(d - a - b, d)],
      ['③ 답', '<b>' + fracHTML(left, d) + '</b> (' + left + '/' + d + ')']
    ], '💡 전체 1은 ' + d + '/' + d + '! 마신 양을 빼면 남은 양이 돼요.', '1에서 마신 양을 빼는 거예요. 마신 양을 그대로 답으로 쓰면 안 돼요!', left + '/' + d);
    return mkQ(3, q, fAns(left, d), wrongs, sol, '', { story: true, kind: 'story' });
  }
  function fbarHTML(parts, on, label, cls) {
    var segs = '';
    for (var i = 0; i < parts; i++) segs += '<span class="r4-fseg' + (i < on ? ' on ' + (cls || '') : '') + '"></span>';
    return '<div class="r4-fbar-row"><div class="r4-fbar" style="grid-template-columns:repeat(' + parts + ',1fr)">' + segs + '</div><div class="r4-fbar-lab">' + label + '</div></div>';
  }
  /* 🔗 5-1 연계 (3단원 → 5-1 4·5단원 약분·통분·이분모) */
  function r3_bridge_equal() {
    var combos = [[1, 2, 2], [1, 2, 3], [1, 2, 4], [1, 3, 2], [1, 3, 3], [2, 3, 2], [2, 3, 3], [1, 4, 2], [3, 4, 2], [2, 5, 2], [3, 5, 2], [1, 5, 2], [2, 4, 2], [3, 6, 2]];
    var c = pick(combos), a = c[0], b = c[1], k = c[2], d = b * k, ans = a * k;
    var vis = '<div class="r4-fbar-wrap">' + fbarHTML(b, a, fracHTML(a, b, 'sm'), 'blue') + fbarHTML(d, ans, '<b>?</b><span class="r4-fbar-whole">/' + d + '</span>', 'orange') + '</div>';
    var q = BRIDGE_ROW('5-1 4단원 · 약분과 통분 예고') + '두 막대의 색칠한 길이는 서로 같습니다.<br>크기가 같은 분수 <b>' + fracHTML(a, b) + ' = ' + fracHTML('□', d) + '</b>일 때, □ 안에 알맞은 수는?' + vis;
    var wrongs = fWrong(ans, d, [[ans + 1, d], [ans - 1, d], [a + k, d], [a + 1, d], [a, d], [b + k, d], [ans + 2, d]]);
    var sol = solPack([
      ['① 두 막대의 길이 비교', '첫 막대는 ' + b + '칸 중 ' + a + '칸, 둘째 막대는 ' + d + '칸 중 ' + ans + '칸이 색칠되어 길이가 같아요.'],
      ['② 분모의 변화', b + ' → ' + d + ' : ' + k + '배 (×' + k + ')'],
      ['③ 분자도 같은 배로', '분모를 ' + k + '배 했으니 분자도 ' + k + '배! ' + a + ' × ' + k + ' = <b>' + ans + '</b>']
    ], '💡 5-1 4단원 <b>약분과 통분</b>에서 배우는 <b>크기가 같은 분수</b>! 분모를 ' + k + '배 하면 분자도 ' + k + '배 해요. (5-1 5단원 이분모 분수 덧셈의 첫걸음!)', '분모만 바꾸고 분자는 그대로 두면 크기가 달라져요. 분모와 분자를 <b>같은 수로</b> 곱해요!', ans + '/' + d + ' (□ = ' + ans + ')');
    return mkQ(3, q, fAns(ans, d), wrongs, sol, vis, { story: true, kind: 'bridge', bridge: true, bridgeTo: '5-1 4·5단원 (약분과 통분·이분모 분수)', tmpl: 'r3_bridge_equal' });
  }

  /* ============================================================
     UNIT 4 — 삼각형 · 사각형 · 다각형
     ============================================================ */
  function triAngleSVG(lab1, lab2, lab3) {
    return '<svg viewBox="0 0 240 150" class="r4-svg r4-svg-tri" role="img" aria-label="삼각형의 세 각">' +
      '<polygon points="120,16 22,130 218,130" fill="#fff7ed" stroke="#0b1930" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M104 34 Q118 44 134 32" fill="none" stroke="#ff6a00" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M46 112 Q56 112 62 124" fill="none" stroke="#16a34a" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M196 116 Q186 116 180 127" fill="none" stroke="#2563eb" stroke-width="3" stroke-linecap="round"/>' +
      '<text x="120" y="56" text-anchor="middle" class="r4-ang">' + lab1 + '</text>' +
      '<text x="76" y="122" text-anchor="middle" class="r4-ang">' + lab2 + '</text>' +
      '<text x="166" y="122" text-anchor="middle" class="r4-ang">' + lab3 + '</text></svg>';
  }
  function quadAngleSVG(lab1, lab2, lab3, lab4) {
    return '<svg viewBox="0 0 240 150" class="r4-svg r4-svg-quad" role="img" aria-label="사각형의 네 각">' +
      '<polygon points="52,20 188,20 218,130 22,130" fill="#eff6ff" stroke="#0b1930" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<text x="84" y="46" text-anchor="middle" class="r4-ang">' + lab1 + '</text>' +
      '<text x="156" y="46" text-anchor="middle" class="r4-ang">' + lab2 + '</text>' +
      '<text x="184" y="110" text-anchor="middle" class="r4-ang">' + lab3 + '</text>' +
      '<text x="58" y="110" text-anchor="middle" class="r4-ang">' + lab4 + '</text></svg>';
  }
  function polyName(n) { return ({ 3: '삼각형', 4: '사각형', 5: '오각형', 6: '육각형', 7: '칠각형', 8: '팔각형', 9: '구각형', 10: '십각형' })[n] || (n + '각형'); }
  function polyCountName(n) { return ({ 3: '삼각형', 4: '사각형', 5: '오각형', 6: '육각형', 7: '칠각형', 8: '팔각형', 9: '구각형', 10: '십각형' })[n] || (n + '각형'); }

  /* ---------- Unit 4 · 루키 기본 ---------- */
  function u4_tri_missing() {
    var a = rnd(35, 80), b = rnd(35, Math.min(80, 150 - a)), c = 180 - a - b;
    if (c < 25 || c > 110) { a = 60; b = 50; c = 70; }
    var q = '삼각형의 세 각의 합은 180°입니다.<br>두 각의 크기가 ' + a + '°, ' + b + '°일 때, <b>나머지 한 각</b>의 크기는?';
    var wrongs = numWrongs(c, [180 - a, 180 - b, a + b, 360 - a - b, c + 10, c - 10, 90], '°');
    var sol = solPack([
      ['① 세 각의 합', '삼각형의 세 각의 합 = <b>180°</b>'],
      ['② 식 세우기', '□ = 180° − ' + a + '° − ' + b + '°'],
      ['③ 계산', '180 − ' + a + ' = ' + (180 - a) + ' → ' + (180 - a) + ' − ' + b + ' = <b>' + c + '°</b> · 확인: ' + a + '+' + b + '+' + c + '=' + (a + b + c) + ' ✓']
    ], '💡 삼각형의 세 각을 모두 더하면 <b>항상 180°</b>, 일직선과 같아요!', '사각형의 합 360°와 헷갈리지 마세요. 삼각형은 <b>180°</b>예요!', c + '°');
    return mkQ(4, q, nOpt(c, '°'), wrongs, sol, triAngleSVG(a + '°', b + '°', '□°'), { kind: 'u4triMissing' });
  }
  function u4_quad_missing() {
    var a, b, c, d, guard = 0;
    do { a = rnd(65, 125); b = rnd(65, 125); c = rnd(65, 125); d = 360 - a - b - c; guard++; }
    while ((d < 30 || d > 150) && guard < 60);
    if (d < 30 || d > 150) { a = 100; b = 90; c = 85; d = 85; }
    var q = '사각형의 네 각의 합은 360°입니다.<br>세 각이 ' + a + '°, ' + b + '°, ' + c + '°일 때, <b>나머지 한 각</b>의 크기는?';
    var wrongs = numWrongs(d, [180 - a - b, 360 - a - b, a + b + c, d + 10, d - 10, 360 - a, 180], '°');
    var sol = solPack([
      ['① 네 각의 합', '사각형의 네 각의 합 = <b>360°</b>'],
      ['② 식 세우기', '□ = 360° − ' + a + '° − ' + b + '° − ' + c + '°'],
      ['③ 계산', a + ' + ' + b + ' + ' + c + ' = ' + (a + b + c) + ' → 360 − ' + (a + b + c) + ' = <b>' + d + '°</b>']
    ], '💡 사각형은 대각선으로 삼각형 2개로 쪼개지니 <b>180° × 2 = 360°</b>!', '삼각형처럼 180°를 쓰면 안 돼요. 사각형은 <b>360°</b>예요!', d + '°');
    return mkQ(4, q, nOpt(d, '°'), wrongs, sol, quadAngleSVG(a + '°', b + '°', c + '°', '□°'), { kind: 'u4quadMissing' });
  }
  function u4_poly_name() {
    var n = rnd(3, 9);
    if (Math.random() < 0.5) {
      var q = '변의 수가 <b>' + n + '개</b>인 다각형의 이름은?';
      var ok = tOpt(polyName(n));
      var wrongs = [3, 4, 5, 6, 7, 8, 9, 10].filter(function (x) { return x !== n; }).map(function (x) { return tOpt(polyName(x)); });
      var sol = solPack([
        ['① 변의 수 세기', n + '개의 선분으로 둘러싸인 도형 → ' + n + '각형'],
        ['② 이름', n + '각형 = <b>' + polyName(n) + '</b>']
      ], '💡 다각형의 이름은 <b>변의 수</b>로 정해요. 변이 ' + n + '개면 ' + polyName(n) + '!', '꼭짓점 수와 변의 수는 항상 같아요. ' + n + '개면 ' + polyName(n) + '이에요.', polyName(n));
      return mkQ(4, q, ok, wrongs, sol, '', { kind: 'u4polyName' });
    }
    var ans = n;
    var q2 = '<b>' + polyName(n) + '</b>의 변은 모두 몇 개일까요?';
    var sol2 = solPack([
      ['① 이름에서 변의 수 찾기', polyName(n) + ' → 변이 ' + n + '개인 다각형'],
      ['② 변의 수와 꼭짓점 수', '다각형은 변의 수와 꼭짓점 수가 같아요 → <b>' + n + '개</b>']
    ], '💡 ' + polyName(n) + '은 변이 ' + n + '개, 꼭짓점도 ' + n + '개예요!', '삼각형(3), 사각형(4), 오각형(5)처럼 하나씩 세어 보면 돼요.', n + '개');
    return mkQ(4, q2, nOpt(ans, '개'), numWrongs(ans, [n + 1, n - 1, n + 2, n * 2], '개'), sol2, '', { kind: 'u4polySides' });
  }

  /* ---------- Unit 4 · 프로 응용 ---------- */
  function u4_isos_vertex() {
    var x = rnd(10, 50) * 2, y = (180 - x) / 2;
    var q = '<b>이등변삼각형</b>에서 두 변의 길이가 같고, 꼭지각의 크기가 <b>' + x + '°</b>입니다.<br>밑각의 크기는?';
    var wrongs = numWrongs(y, [180 - x, x, y + 10, y - 10, 90 - x / 2, 180 - 2 * x], '°');
    var sol = solPack([
      ['① 이등변삼각형의 성질', '두 변이 같으면 그 사이가 아닌 <b>두 밑각의 크기도 같아요</b>!'],
      ['② 밑각 두 개의 합', '180° − ' + x + '° = ' + (180 - x) + '°'],
      ['③ 밑각 하나', (180 - x) + '° ÷ 2 = <b>' + y + '°</b>']
    ], '💡 이등변삼각형은 <b>밑각 두 개가 서로 같아요</b>. (180° − 꼭지각) ÷ 2!', '두 밑각의 합을 구한 뒤 반드시 <b>2로 나눠요</b>. ' + (180 - x) + '°는 밑각 두 개를 합친 크기예요!', y + '°');
    return mkQ(4, q, nOpt(y, '°'), wrongs, sol, triAngleSVG(x + '°', '□°', '□°'), { kind: 'u4isosVertex' });
  }
  function u4_isos_base() {
    var y = rnd(35, 80), v = 180 - 2 * y;
    var q = '<b>이등변삼각형</b>에서 밑각의 크기가 <b>' + y + '°</b>입니다.<br>꼭지각의 크기는?';
    var wrongs = numWrongs(v, [180 - y, y, 2 * y, v + 10, v - 10, 90 - y], '°');
    var sol = solPack([
      ['① 두 밑각의 합', '밑각이 두 개이고 크기가 같아요 → ' + y + '° × 2 = ' + (2 * y) + '°'],
      ['② 꼭지각', '180° − ' + (2 * y) + '° = <b>' + v + '°</b>'],
      ['③ 확인', v + ' + ' + y + ' + ' + y + ' = 180 ✓']
    ], '💡 이등변삼각형의 밑각은 두 개가 <b>똑같이</b> 있어요. 180°에서 밑각 두 개를 빼요!', '밑각이 하나뿐이라고 생각하면 틀려요. <b>두 개</b>예요!', v + '°');
    return mkQ(4, q, nOpt(v, '°'), wrongs, sol, triAngleSVG('□°', y + '°', y + '°'), { kind: 'u4isosBase' });
  }
  var U4_PROPS = [
    ['네 각이 모두 직각이고 네 변의 길이도 모두 같은 사각형', '정사각형'],
    ['두 쌍의 대변이 각각 서로 평행한 사각형', '평행사변형'],
    ['한 쌍의 대변만 서로 평행한 사각형', '사다리꼴'],
    ['네 변의 길이가 모두 같은 사각형', '마름모'],
    ['네 각이 모두 직각인 사각형', '직사각형']
  ];
  function u4_shape_prop() {
    var it = pick(U4_PROPS), ans = it[1];
    var names = ['정사각형', '직사각형', '평행사변형', '사다리꼴', '마름모'].filter(function (x) { return x !== ans; });
    var q = '다음 성질을 모두 만족하는 사각형은?<br><b>"' + it[0] + '"</b>';
    var sol = solPack([
      ['① 성질을 하나씩 확인', it[0]],
      ['② 어떤 도형인지', '그 성질을 모두 만족하는 사각형은 <b>' + ans + '</b>'],
      ['③ 다른 도형과 비교', '직사각형은 네 각이 직각이지만 네 변이 꼭 같지는 않고, 마름모는 네 변이 같지만 네 각이 꼭 직각은 아니에요.']
    ], '💡 사각형의 성질은 <b>변(길이·평행)과 각(직각)</b>을 하나씩 확인해요!', '성질을 <b>모두</b> 만족해야 해요. 하나만 맞는 도형에 속지 마세요!', ans);
    return mkQ(4, q, tOpt(ans), names.map(tOpt), sol, '', { kind: 'u4shapeProp' });
  }
  function u4_diag_from_vertex() {
    var n = rnd(5, 9), ans = n - 3;
    var q = '<b>' + polyName(n) + '</b>에서 한 꼭짓점에서 그을 수 있는 대각선은 모두 몇 개일까요?';
    var sol = solPack([
      ['① 대각선이 될 수 없는 꼭짓점', '자기 자신 + 양옆 이웃한 꼭짓점 2개는 <b>변이 되니까</b> 대각선을 그을 수 없어요.'],
      ['② 빼기', n + ' − 3 = <b>' + ans + '</b>'],
      ['③ 확인', '한 꼭짓점의 대각선 수 = ' + n + ' − 3 = <b>' + ans + '개</b>']
    ], '💡 ' + polyName(n) + '에서 한 꼭짓점의 대각선은 <b>' + n + ' − 3 = ' + ans + '개</b>! 자기 자신과 이웃한 꼭짓점 2개를 빼요!', n + ' − 2라고 생각하기 쉬워요. 이웃한 꼭짓점은 <b>2개</b>고, 자기 자신까지 합해 3개를 빼요!', ans + '개');
    return mkQ(4, q, nOpt(ans, '개'), numWrongs(ans, [n - 2, n - 1, n, n - 4, n + 3], '개'), sol, '', { kind: 'u4diagVertex' });
  }
  function u4_para_angle() {
    var x = rnd(50, 130), other = 180 - x;
    if (Math.random() < 0.5) {
      var q = '평행사변형에서 한 각의 크기가 <b>' + x + '°</b>입니다.<br>그 각에 <b>이웃한 각</b>의 크기는?';
      var sol = solPack([
        ['① 평행사변형의 성질', '이웃한 두 각의 합은 <b>180°</b>예요. (한 변의 양쪽 끝에 있는 두 각이 이웃한 각이에요!)'],
        ['② 계산', '180° − ' + x + '° = <b>' + other + '°</b>'],
        ['③ 확인', x + ' + ' + other + ' = 180 ✓ · 마주 보는 각은 서로 같아요 (' + x + '°, ' + x + '° / ' + other + '°, ' + other + '°)']
      ], '💡 평행사변형은 <b>이웃한 각의 합 = 180°</b>, <b>마주 보는 각은 서로 같아요</b>!', '이웃한 각은 90°에서 나누는 게 아니라 180°에서 빼요!', other + '°');
      return mkQ(4, q, nOpt(other, '°'), numWrongs(other, [90 - x, x, 360 - x, other + 10, other - 10], '°'), sol, '', { kind: 'u4paraNbr' });
    }
    var q2 = '평행사변형에서 한 각의 크기가 <b>' + x + '°</b>입니다.<br>그 각에 <b>마주 보는 각</b>의 크기는?';
    var sol2 = solPack([
      ['① 평행사변형의 성질', '평행사변형은 마주 보는 두 쌍의 각의 크기가 각각 <b>같아요</b>.'],
      ['② 답', '마주 보는 각 = <b>' + x + '°</b>'],
      ['③ 확인', '이웃한 각은 180 − ' + x + ' = ' + other + '°이고, 네 각은 ' + x + ', ' + other + ', ' + x + ', ' + other + ' (합 360°)']
    ], '💡 평행사변형은 마주 보는 각이 <b>똑같아요</b>.', '마주 보는 각은 이웃한 각과 다르게 원래 각과 같아요!', x + '°');
    return mkQ(4, q2, nOpt(x, '°'), numWrongs(x, [other, 90, x + 10, x - 10, 180 - 2 * x], '°'), sol2, '', { kind: 'u4paraOpp' });
  }

  /* ---------- Unit 4 · 레전드 심화 ---------- */
  function u4_poly_angle_sum() {
    var n = rnd(5, 10), ans = (n - 2) * 180;
    var q = '<b>' + polyName(n) + '</b>의 내각의 합은 모두 몇 도일까요?';
    var wrongs = numWrongs(ans, [n * 180, (n - 2) * 90, (n - 1) * 180, ans + 180, ans - 180, 360], '°');
    var sol = solPack([
      ['① 한 꼭짓점에서 대각선 긋기', polyName(n) + '은 삼각형 <b>' + (n - 2) + '개</b>로 쪼개져요. (' + n + ' − 2)'],
      ['② 삼각형마다 180°', '(' + n + ' − 2) × 180° = ' + (n - 2) + ' × 180°'],
      ['③ 계산', '<b>' + comma(ans) + '°</b>']
    ], '💡 ' + n + '각형 내각의 합 = <b>(' + n + ' − 2) × 180°</b> — 대각선으로 나뉜 삼각형이 ' + (n - 2) + '개예요!', n + ' × 180°로 계산하면 안 돼요. 삼각형 개수는 <b>' + (n - 2) + '개</b>예요!', comma(ans) + '°');
    return mkQ(4, q, nOpt(ans, '°'), wrongs, sol, '', { kind: 'u4polySum' });
  }
  function u4_poly_from_sum() {
    var n = rnd(5, 10), S = (n - 2) * 180, ans = n;
    var q = '내각의 합이 <b>' + comma(S) + '°</b>인 다각형은 몇 각형일까요?';
    var ok = tOpt(polyName(n));
    var wrongs = [n + 1, n - 1, n + 2, n - 2, 4, 5, 6].filter(function (x) { return x >= 3 && x !== n; }).map(function (x) { return tOpt(polyName(x)); });
    var sol = solPack([
      ['① 삼각형 개수 구하기', comma(S) + '° ÷ 180° = <b>' + (n - 2) + '개</b>'],
      ['② 다각형의 변의 수', '한 꼭짓점에서 삼각형이 (' + n + ' − 2)개 → ' + (n - 2) + ' + 2 = <b>' + n + '</b>'],
      ['③ 답', n + '각형 = <b>' + polyName(n) + '</b>']
    ], '💡 내각의 합을 180°로 나누면 삼각형 개수, 거기에 <b>+ 2</b>를 하면 변의 수예요!', '180°로 나눈 ' + (n - 2) + '는 삼각형 개수예요. +2를 해서 ' + n + '각형을 찾아요!', polyName(n));
    return mkQ(4, q, ok, wrongs, sol, '', { kind: 'u4polyFromSum' });
  }
  function u4_total_diag() {
    var n = rnd(5, 9), ans = n * (n - 3) / 2;
    var q = '<b>' + polyName(n) + '</b>의 대각선은 모두 몇 개일까요?';
    var wrongs = numWrongs(ans, [n - 3, n * (n - 3), n * (n - 1) / 2, ans + n, ans - n, n * (n - 3) / 2 + 2], '개');
    var sol = solPack([
      ['① 한 꼭짓점에서 대각선', n + ' − 3 = ' + (n - 3) + '개'],
      ['② 꼭짓점이 ' + n + '개니까', n + ' × ' + (n - 3) + ' = ' + (n * (n - 3)) + ' (하지만 양쪽에서 두 번씩 셌어요!)'],
      ['③ ÷ 2', n + ' × ' + (n - 3) + ' ÷ 2 = <b>' + ans + '개</b>']
    ], '💡 전체 대각선 = <b>' + n + ' × (' + n + ' − 3) ÷ 2 = ' + ans + '개</b>. 양쪽 꼭짓점에서 두 번 세었으니 ÷2!', '÷2를 잊으면 대각선을 두 번 세게 돼요. 양쪽에서 세었으니 반으로 나눠요!', ans + '개');
    return mkQ(4, q, nOpt(ans, '개'), wrongs, sol, '', { kind: 'u4totalDiag' });
  }
  function u4_isos_comb() {
    var base = rnd(40, 70), v = 180 - 2 * base;
    if (Math.random() < 0.5) {
      var sum = 2 * base;
      var q = '이등변삼각형에서 <b>두 밑각의 합</b>이 ' + sum + '°입니다.<br>꼭지각의 크기는?';
      var sol = solPack([
        ['① 세 각의 합', '삼각형 세 각의 합 = 180°'],
        ['② 꼭지각', '180° − ' + sum + '° = <b>' + v + '°</b>'],
        ['③ 확인', '밑각 하나는 ' + base + '° → ' + base + ' + ' + base + ' + ' + v + ' = 180 ✓']
      ], '💡 밑각 두 개가 같으니 합의 반이 밑각 하나예요. 꼭지각은 180°에서 두 밑각을 뺀 값!', '밑각의 합을 그대로 빼면 돼요. 한 밑각만 빼면 안 돼요!', v + '°');
      return mkQ(4, q, nOpt(v, '°'), numWrongs(v, [sum, sum / 2, 180 - base, v + 10, v - 10, 90], '°'), sol, '', { kind: 'u4isosSum' });
    }
    var q2 = '이등변삼각형의 꼭지각이 <b>' + v + '°</b>일 때, <b>두 밑각의 합</b>은?';
    var sol2 = solPack([
      ['① 꼭지각을 뺀 나머지', '180° − ' + v + '° = ' + (2 * base) + '°'],
      ['② 두 밑각의 합', '<b>' + (2 * base) + '°</b> (밑각 하나는 ' + base + '°)']
    ], '💡 꼭지각을 빼면 <b>두 밑각의 합</b>이 나와요!', '밑각 하나(' + base + '°)를 안 묻고 <b>두 밑각의 합</b>을 묻고 있어요!', (2 * base) + '°');
    return mkQ(4, q2, nOpt(2 * base, '°'), numWrongs(2 * base, [base, v, 180 - v - base, 2 * base + 10, 2 * base - 10], '°'), sol2, '', { kind: 'u4isosSum2' });
  }
  function u4_quad_equal_or_rest() {
    var x = rnd(55, 125), rest = 360 - x;
    if (Math.random() < 0.5) {
      var q = '사각형의 네 각의 크기가 <b>모두 같습니다</b>.<br>한 각의 크기는?';
      var sol = solPack([
        ['① 네 각의 합', '사각형의 네 각의 합 = 360°'],
        ['② 똑같이 나누기', '360° ÷ 4 = <b>90°</b>'],
        ['③ 어떤 사각형?', '네 각이 모두 90° → 직사각형 (네 변까지 같으면 정사각형)']
      ], '💡 네 각이 모두 같으면 360°를 4등분 → <b>90°</b>!', '삼각형 180 ÷ 3 = 60°처럼, 사각형은 360 ÷ 4 = 90°예요.', '90°');
      return mkQ(4, q, nOpt(90, '°'), numWrongs(90, [180, 60, 120, 100, 80], '°'), sol, '', { kind: 'u4quadEqual' });
    }
    var q2 = '사각형에서 한 각의 크기가 <b>' + x + '°</b>일 때, <b>나머지 세 각의 합</b>은?';
    var sol2 = solPack([
      ['① 네 각의 합', '사각형의 네 각의 합 = 360°'],
      ['② 나머지 세 각의 합', '360° − ' + x + '° = <b>' + rest + '°</b>']
    ], '💡 한 각을 빼면 나머지 세 각의 합이 바로 나와요!', '나머지 세 각의 합을 구하는 거예요. 360 − ' + x + ' = ' + rest + '°예요!', rest + '°');
    return mkQ(4, q2, nOpt(rest, '°'), numWrongs(rest, [180 - x, 360, x, rest + 10, rest - 10], '°'), sol2, '', { kind: 'u4quadRest' });
  }

  /* ---------- Unit 4 · 📝 문장제·서술형 ---------- */
  function u4_story_flag() {
    var v = rnd(20, 60) * 2, base = (180 - v) / 2;
    var q = '이등변삼각형 모양의 깃발을 만들었습니다.<br>꼭지각의 크기를 <b>' + v + '°</b>로 하려고 합니다. 밑각 두 개의 크기는 각각 몇 도여야 할까요?';
    var sol = solPack([
      ['① 이등변삼각형의 밑각', '밑각 두 개의 크기가 서로 같아요.'],
      ['② 밑각 두 개의 합', '180° − ' + v + '° = ' + (180 - v) + '°'],
      ['③ 밑각 하나', (180 - v) + '° ÷ 2 = <b>' + base + '°</b> → 각각 ' + base + '°']
    ], '💡 (180° − 꼭지각) ÷ 2로 밑각을 구해요!', '두 밑각의 합을 구한 뒤 꼭 2로 나눠야 각각의 크기가 나와요!', base + '°');
    return mkQ(4, q, nOpt(base, '°'), numWrongs(base, [180 - v, v, base + 10, base - 10, 90 - v / 2], '°'), sol, '', { story: true, kind: 'story' });
  }
  function u4_story_garden() {
    var a, b, c, d, guard = 0;
    do { a = rnd(70, 115); b = rnd(70, 115); c = rnd(70, 115); d = 360 - a - b - c; guard++; } while ((d < 35 || d > 140) && guard < 60);
    if (d < 35 || d > 140) { a = 95; b = 105; c = 80; d = 80; }
    var q = '사각형 모양의 화단 모서리 세 곳의 각이 ' + a + '°, ' + b + '°, ' + c + '°입니다.<br>나머지 한 모서리의 각은 몇 도일까요?';
    var sol = solPack([
      ['① 사각형 네 각의 합', '360°'],
      ['② 알려진 세 각의 합', a + ' + ' + b + ' + ' + c + ' = ' + (a + b + c) + '°'],
      ['③ 나머지 한 각', '360° − ' + (a + b + c) + '° = <b>' + d + '°</b>']
    ], '💡 실생활 도형 문제도 <b>사각형의 네 각의 합 360°</b>를 이용해요!', '세 각을 더한 뒤 360°에서 빼요. 180°와 헷갈리지 마세요!', d + '°');
    return mkQ(4, q, nOpt(d, '°'), numWrongs(d, [a + b + c, 360 - a - b, d + 10, d - 10, 180 - a], '°'), sol, quadAngleSVG(a + '°', b + '°', c + '°', '□°'), { story: true, kind: 'story' });
  }
  function u4_story_straw() {
    var a = rnd(40, 75), b = rnd(40, 150 - a), c = 180 - a - b;
    if (c < 25 || c > 110) { a = 55; b = 65; c = 60; }
    var q = '빨대를 이어 붙여 삼각형을 만들었습니다.<br>두 각의 크기가 각각 ' + a + '°, ' + b + '°일 때, 나머지 한 각의 크기는 몇 도일까요?';
    var sol = solPack([
      ['① 삼각형 세 각의 합', '180°'],
      ['② 식 세우기', '180° − ' + a + '° − ' + b + '°'],
      ['③ 계산', '180 − ' + a + ' − ' + b + ' = <b>' + c + '°</b>']
    ], '💡 어떤 삼각형이든 세 각의 합은 <b>180°</b>예요!', '두 각을 빼는 순서는 상관없지만, 합은 반드시 180°예요!', c + '°');
    return mkQ(4, q, nOpt(c, '°'), numWrongs(c, [180 - a, 180 - b, a + b, c + 10, c - 10], '°'), sol, triAngleSVG(a + '°', b + '°', '□°'), { story: true, kind: 'story' });
  }
  function u4_story_poly_party() {
    var n = rnd(5, 8), ans = n;
    var q = '친구들이 <b>' + polyName(n) + '</b> 모양의 판을 만들려고 합니다.<br>꼭짓점에 공을 하나씩 놓으려면 공은 모두 몇 개 필요할까요?';
    var sol = solPack([
      ['① ' + polyName(n) + '의 꼭짓점 수', '다각형은 꼭짓점 수와 변의 수가 같아요 → ' + n + '개'],
      ['② 답', '꼭짓점마다 공 1개 → <b>' + n + '개</b>']
    ], '💡 다각형의 꼭짓점 수 = 변의 수예요!', '꼭짓점 수는 변의 수와 같아요. ' + polyName(n) + ' → ' + n + '개!', n + '개');
    return mkQ(4, q, nOpt(ans, '개'), numWrongs(ans, [n + 1, n - 1, n * 2, n + 2], '개'), sol, '', { story: true, kind: 'story' });
  }
  /* 🔗 5-1 연계 (4단원 → 5-1 6단원 다각형의 둘레와 넓이) */
  function r4_bridge_diag_split() {
    var kind = pick(['rectHalf', 'polyTri', 'polySum']);
    var q, ok, wrongs, sol, vis;
    if (kind === 'rectHalf') {
      var a = rnd(6, 14), b = rnd(4, 12); if (a * b % 2) a += 1;
      var area = a * b, ans = area / 2;
      q = BRIDGE_ROW('5-1 6단원 · 다각형의 넓이 예고') + '가로 ' + a + ' cm, 세로 ' + b + ' cm인 직사각형을 <b>대각선 1개</b>로 잘라 똑같은 삼각형 2개를 만들었습니다.<br>삼각형 한 개의 넓이는 몇 cm²일까요?' +
        '<div class="r4-split-vis"><svg viewBox="0 0 220 110" class="r4-svg"><rect x="24" y="16" width="172" height="80" fill="#fff7ed" stroke="#0b1930" stroke-width="3.5"/><line x1="24" y1="96" x2="196" y2="16" stroke="#ff6a00" stroke-width="3.5" stroke-dasharray="8 5"/><text x="110" y="108" text-anchor="middle" class="r4-ang">' + a + ' cm</text></svg></div>';
      ok = nOpt(ans, 'cm²');
      wrongs = numWrongs(ans, [area, area * 2, a + b, ans + 2, ans - 2], 'cm²');
      sol = solPack([
        ['① 직사각형의 넓이', a + ' × ' + b + ' = ' + area + ' cm²'],
        ['② 대각선이 반으로 쪼갰어요', '삼각형 2개가 정확히 같아요 → ' + area + ' ÷ 2 = <b>' + ans + ' cm²</b>'],
        ['③ 5-1 예고', '5-1 6단원에서는 <b>(밑변 × 높이) ÷ 2</b> 공식으로 삼각형 넓이를 구해요! (밑변 ' + a + ' cm, 높이 ' + b + ' cm)']
      ], '💡 5-1 6단원 <b>다각형의 둘레와 넓이</b>에서 배우는 <b>삼각형의 넓이 = (밑변 × 높이) ÷ 2</b>를 미리 맛보는 문제예요! 대각선이 직사각형을 똑같은 삼각형 2개로 나눠요.', '÷2를 빼먹으면 직사각형 전체 넓이가 돼요. 삼각형은 직사각형의 <b>절반</b>!', comma(ans) + ' cm²');
    } else if (kind === 'polyTri') {
      var n = pick([5, 6, 7, 8]), ans2 = n - 2;
      q = BRIDGE_ROW('5-1 6단원 · 다각형의 넓이 예고') + '<b>' + polyName(n) + '</b>의 한 꼭짓점에서 다른 꼭짓점으로 대각선을 모두 그으면<br>삼각형은 모두 몇 개가 될까요?';
      ok = nOpt(ans2, '개');
      wrongs = numWrongs(ans2, [n, n - 3, n - 1, ans2 + 1], '개');
      sol = solPack([
        ['① 한 꼭짓점에서 대각선 수', n + ' − 3 = ' + (n - 3) + '개'],
        ['② 나뉘는 삼각형 수', '대각선 ' + (n - 3) + '개 + 1 → <b>' + n + ' − 2 = ' + ans2 + '개</b>'],
        ['③ 5-1 예고', '5-1 6단원에서는 이렇게 나뉜 삼각형으로 다각형의 넓이를 구해요! 내각의 합도 (' + n + ' − 2) × 180° = ' + ((n - 2) * 180) + '°']
      ], '💡 5-1 6단원 <b>다각형의 둘레와 넓이</b>로 이어지는 대각선 분할! ' + n + '각형은 삼각형 <b>' + (n - 2) + '개</b>로 나뉘어요.', '대각선 수 ' + (n - 3) + '에 1을 더하면 삼각형 수 ' + (n - 2) + '가 돼요!', ans2 + '개');
    } else {
      var n2 = pick([5, 6]), ans3 = (n2 - 2) * 180;
      q = BRIDGE_ROW('5-1 6단원 · 다각형의 넓이 예고') + '<b>' + polyName(n2) + '</b>을 대각선으로 삼각형 ' + (n2 - 2) + '개로 나누었습니다.<br>이 삼각형들의 내각의 합을 모두 더하면 몇 도일까요?';
      ok = nOpt(ans3, '°');
      wrongs = numWrongs(ans3, [n2 * 180, 360, ans3 + 180, ans3 - 180], '°');
      sol = solPack([
        ['① 삼각형 개수', polyName(n2) + ' → 삼각형 <b>' + (n2 - 2) + '개</b>'],
        ['② 삼각형마다 180°', '(' + n2 + ' − 2) × 180° = ' + (n2 - 2) + ' × 180°'],
        ['③ 답', '<b>' + ans3 + '°</b> — 이것이 바로 ' + polyName(n2) + '의 내각의 합!']
      ], '💡 5-1 6단원 <b>다각형의 둘레와 넓이</b>에서 다각형을 삼각형으로 나눠 생각해요! 삼각형 ' + (n2 - 2) + '개 × 180°!', '삼각형 ' + (n2 - 2) + '개를 곱하는 것을 잊지 마세요!', ans3 + '°');
    }
    return mkQ(4, q, ok, wrongs, sol, vis || '', { story: true, kind: 'bridge', bridge: true, bridgeTo: '5-1 6단원 (다각형의 둘레와 넓이)', tmpl: 'r4_bridge_diag_split' });
  }

  /* ============================================================
     UNIT 5 — 소수의 덧셈과 뺄셈 (5-2 1단원 소수의 곱셈 직결!)
     루키(easy) · 프로(hard) · 레전드(deep) · 📝 문장제(story) · 🔗 5-2 연계(bridge)
     내부 계산은 모두 0.01 단위 정수(H)로 해서 부동소수 오차 0
     ============================================================ */
  function decS(H, places) {
    var neg = H < 0; H = Math.abs(H);
    var s = String(H); while (s.length <= places) s = '0' + s;
    var ip = s.slice(0, s.length - places) || '0', fp = places ? s.slice(s.length - places) : '';
    return (neg ? '-' : '') + ip + (places ? '.' + fp : '');
  }
  function decNat(H) { if (H % 100 === 0) return String(H / 100); if (H % 10 === 0) return decS(H / 10, 1); return decS(H, 2); }

  function dWrongsH(ansH, places, cands, unit) {
    var ans = decS(ansH, places) + (unit ? ' ' + unit : ''), out = [];
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i]; var H = Array.isArray(c) ? c[0] : c; var pl = Array.isArray(c) ? c[1] : places;
      if (!(H > 0)) continue;
      var s = decS(H, pl) + (unit ? ' ' + unit : '');
      if (s === ans) continue;
      var dup = false; for (var j = 0; j < out.length; j++) if (out[j].txt === s) dup = true;
      if (!dup) out.push({ h: s, txt: s });
    }
    return out;
  }
  function dUnitOpt(s, unit) { return { h: s + ' ' + unit, txt: s + ' ' + unit }; }
  function dWrongsNat(ansH, cands, unit) {
    var ans = decNat(ansH) + (unit ? ' ' + unit : ''), out = [];
    for (var i = 0; i < cands.length; i++) {
      var H = cands[i]; if (!(H > 0) || Math.floor(H) !== H) continue;
      var s = decNat(H) + (unit ? ' ' + unit : '');
      if (s === ans) continue;
      var dup = false; for (var j = 0; j < out.length; j++) if (out[j].txt === s) dup = true;
      if (!dup) out.push({ h: s, txt: s });
    }
    return out;
  }

  /* ---------- Unit 5 · 루키 기본 ---------- */
  function u5_add_tenths() {
    var a = rnd(2, 9), b = rnd(2, 9);            /* 0.a + 0.b */
    var ansH = (a + b) * 10, ans = decNat(ansH);
    var q = '다음 덧셈을 계산해 보세요.<br><span class="r4-big-calc">0.' + a + ' + 0.' + b + ' = ?</span>';
    var wrongs = dWrongsNat(ansH, [a * 10 + b, ansH + 10, ansH - 10, ansH + 20, ansH - 20, a * b]);
    var sol = solPack([
      ['① 소수점 줄 맞추기', '0.' + a + '<br>+ 0.' + b + '<br>소수 첫째 자리끼리 더해요!'],
      ['② 0.1이 몇 개인지 세기', '0.1이 ' + a + '개 + ' + b + '개 = <b>' + (a + b) + '개</b>'],
      ['③ 답', '0.1이 ' + (a + b) + '개 → <b>' + ans + '</b>' + (a + b >= 10 ? ' (0.1이 10개 모이면 1이 돼요!)' : '')]
    ], '💡 소수는 <b>소수점을 줄 맞춰</b> 같은 자리끼리 더해요. 0.1이 10개 모이면 1이에요!', '소수점을 무시하고 ' + a + ' + ' + b + ' = ' + (a + b) + '처럼 계산하면 안 돼요! ' + (a + b >= 10 ? '0.1이 10개면 받아올림해서 1이 돼요.' : ''), ans);
    return mkQ(5, q, tOpt(ans), wrongs, sol, '', { kind: 'u5addT' });
  }
  function u5_sub_tenths() {
    var a = rnd(6, 18), b = rnd(2, a - 1);        /* a, b 는 0.1의 개수 */
    var ansH = (a - b) * 10, ans = decNat(ansH);
    var q = '다음 뺄셈을 계산해 보세요.<br><span class="r4-big-calc">' + decS(a, 1) + ' − ' + decS(b, 1) + ' = ?</span>';
    var wrongs = dWrongsNat(ansH, [ansH + 10, ansH - 10, ansH + 20, ansH - 20, ansH + 5, (a - b) * 100]);
    var sol = solPack([
      ['① 소수점 줄 맞추기', decS(a, 1) + '<br>− ' + decS(b, 1) + '<br>소수 첫째 자리끼리 빼요!'],
      ['② 0.1이 몇 개인지 세기', '0.1이 ' + a + '개에서 ' + b + '개를 빼면 <b>' + (a - b) + '개</b>'],
      ['③ 답', '0.1이 ' + (a - b) + '개 → <b>' + ans + '</b>']
    ], '💡 뺄셈도 <b>소수점을 줄 맞춰</b> 같은 자리끼리 빼요. 0.1이 10개 모이면 1이에요!', '일의 자리와 소수 첫째 자리를 어긋나게 빼지 않도록 소수점을 꼭 맞춰요!', ans);
    return mkQ(5, q, tOpt(ans), wrongs, sol, '', { kind: 'u5subT' });
  }
  function u5_place_value() {
    var H = rnd(106, 989); if (H % 10 === 0) H += 3;
    var ip = Math.floor(H / 100), t = Math.floor(H / 10) % 10, h = H % 10;
    var V = decS(H, 2);
    var kind = pick(['digit', 'digit', 'value', 'count']);
    var q, ok, wrongs, sol, ansTxt;
    if (kind === 'digit') {
      var which = pick(['tenths', 'hundredths']);
      var d = which === 'tenths' ? t : h, other = which === 'tenths' ? h : t;
      var whichS = which === 'tenths' ? '첫째' : '둘째';
      ansTxt = String(d);
      q = '소수 <b>' + V + '</b>에서 <b>소수 ' + whichS + ' 자리</b>의 숫자는?';
      wrongs = [];
      [other, ip, (d + 1) % 10, (d + 9) % 10, (d + 2) % 10].forEach(function (x) {
        var s = String(x); if (s !== ansTxt && wrongs.every(function (o) { return o.txt !== s; })) wrongs.push({ h: s, txt: s });
      });
      sol = solPack([
        ['① 소수점 찾기', V + ' → 소수점의 <b>오른쪽</b>부터 소수 첫째 자리, 소수 둘째 자리예요.'],
        ['② ' + whichS + ' 자리 숫자 읽기', '소수점 오른쪽 ' + (which === 'tenths' ? '1' : '2') + '번째 숫자는 <b>' + d + '</b>'],
        ['③ 자리값 확인', which === 'tenths' ? '소수 첫째 자리 ' + d + ' → ' + decS(d, 1) + ' (' + d + '는 0.1이 ' + d + '개)' : '소수 둘째 자리 ' + d + ' → ' + decS(d, 2) + ' (' + d + '는 0.01이 ' + d + '개)']
      ], '💡 소수점 바로 오른쪽이 <b>소수 첫째 자리</b>, 그다음이 <b>소수 둘째 자리</b>예요!', '일의 자리 숫자와 헷갈리지 않게 소수점 위치를 먼저 확인해요.', ansTxt);
    } else if (kind === 'value') {
      var dV = pick([t, h]); var isT = dV === t;
      if (isT && t === 0) dV = h;
      ansTxt = isT ? decS(dV, 1) : decS(dV, 2);
      q = '소수 <b>' + V + '</b>에서 숫자 <b>' + dV + '</b>가 나타내는 값은?';
      wrongs = [];
      [decS(dV, isT ? 2 : 1), String(dV), V, isT ? decS(dV * 10, 1) : decS(dV + 1, 2)].forEach(function (s) {
        if (s !== ansTxt && wrongs.every(function (o) { return o.txt !== s; })) wrongs.push({ h: s, txt: s });
      });
      sol = solPack([
        ['① 어느 자리인지 찾기', V + '에서 ' + dV + '는 ' + (isT ? '소수 첫째 자리' : '소수 둘째 자리') + '에 있어요.'],
        ['② 자리의 값', (isT ? '소수 첫째 자리 1칸 = 0.1' : '소수 둘째 자리 1칸 = 0.01') + ' → ' + dV + '칸은 <b>' + ansTxt + '</b>'],
        ['③ 답', V + ' = ' + ip + ' + ' + (isT ? ansTxt : decS(t, 1) + ' + ' + ansTxt) + ' → ' + dV + '의 값은 <b>' + ansTxt + '</b>']
      ], '💡 소수 첫째 자리 숫자는 <b>0.1</b>이 몇 개인지, 소수 둘째 자리 숫자는 <b>0.01</b>이 몇 개인지 나타내요.', '숫자 ' + dV + ' 자체가 아니라 <b>자리의 값</b>(' + ansTxt + ')을 묻는 문제예요!', ansTxt);
    } else {
      ansTxt = String(H);
      q = '소수 <b>' + V + '</b>은 <b>0.01이 모두 몇 개</b>인가요?';
      var cntWrong = [{ h: String(t + h), txt: String(t + h) }, { h: String(t), txt: String(t) }, { h: String(H + 10), txt: String(H + 10) }, { h: String(H - 1), txt: String(H - 1) }, { h: String(H + 1), txt: String(H + 1) }];
      wrongs = cntWrong.filter(function (o, i2) { return o.txt !== ansTxt && cntWrong.findIndex(function (x) { return x.txt === o.txt; }) === i2; });
      ok = nOpt(H, '개');
      sol = solPack([
        ['① 일의 자리', ip + ' = 0.01이 <b>' + (ip * 100) + '개</b>예요.'],
        ['② 소수 첫째 자리', decS(t, 1) + ' = 0.01이 <b>' + (t * 10) + '개</b>'],
        ['③ 소수 둘째 자리', decS(h, 2) + ' = 0.01이 <b>' + h + '개</b> → 모두 <b>' + H + '개</b>']
      ], '💡 0.01이 몇 개인지 셀 때는 <b>소수점을 빼고 전체 숫자를 그대로</b> 읽어요. ' + V + ' → 0.01이 ' + H + '개!', '0.01은 ' + V + ' 안에 ' + H + '개 들어 있어요. 일의 자리·소수 첫째 자리도 0.01로 바꿔서 세요!', H + '개');
      return mkQ(5, q, ok, wrongs, sol, '', { kind: 'u5placeCount' });
    }
    return mkQ(5, q, tOpt(ansTxt), wrongs, sol, '', { kind: 'u5place' });
  }
  function u5_compare() {
    var vals = [], seen = {};
    while (vals.length < 4) {
      var H = rnd(1, 9) * 10 + (Math.random() < 0.45 ? 0 : rnd(1, 9));
      if (H <= 0 || H >= 100 || seen[H]) continue; seen[H] = 1; vals.push(H);
    }
    var askMax = Math.random() < 0.5;
    var sorted = vals.slice().sort(function (a, b) { return a - b; });
    var ansH = askMax ? sorted[sorted.length - 1] : sorted[0];
    var ansS = decNat(ansH);
    var q = '다음 수 중에서 <b>' + (askMax ? '가장 큰 수' : '가장 작은 수') + '</b>는?<br><span class="r4-big-calc">' + vals.map(function (H) { return decNat(H); }).join(', ') + '</span>';
    var wrongs = vals.filter(function (H) { return H !== ansH; }).map(function (H) { var s = decNat(H); return { h: s, txt: s }; });
    var sol = solPack([
      ['① 소수점 줄 맞춰 세우기', vals.map(function (H) { return decNat(H); }).join(', ') + ' → 일의 자리는 모두 0이에요.'],
      ['② 소수 첫째 자리부터 비교', '소수 첫째 자리가 큰 수가 더 커요! 첫째 자리가 같으면 소수 둘째 자리를 비교해요. → ' + sorted.map(function (H) { return decNat(H); }).join(' < ')],
      ['③ 답', (askMax ? '가장 큰 수는 ' : '가장 작은 수는 ') + '<b>' + ansS + '</b>']
    ], '💡 소수 크기 비교는 <b>일의 자리 → 소수 첫째 자리 → 소수 둘째 자리</b> 순서로 해요.', '자릿수가 더 많다고 무조건 큰 수가 아니에요! 0.7 > 0.65처럼 <b>소수 첫째 자리</b>부터 비교해요.', ansS);
    return mkQ(5, q, tOpt(ansS), wrongs, sol, '', { kind: 'u5cmp' });
  }

  /* ---------- Unit 5 · 프로 응용 ---------- */
  function u5_hard_add_align() {
    var A = rnd(105, 396); if (A % 10 === 0) A += 3;
    var Bt = rnd(2, 9), B = Bt * 10;
    var ansH = A + B, ans = decS(ansH, 2);
    var bS = decS(Bt, 1);
    var q = '다음 덧셈을 계산해 보세요.<br><span class="r4-big-calc">' + decS(A, 2) + ' + ' + bS + ' = ?</span>';
    var wrongs = dWrongsH(ansH, 2, [A + Bt, ansH + 10, ansH - 10, ansH + 100, ansH - 100]);
    var sol = solPack([
      ['① 소수점 줄 맞추기', decS(A, 2) + '<br>+ ' + bS + ' → 소수 둘째 자리가 비었으니 <b>0을 채워</b> ' + decS(B, 2) + '으로!'],
      ['② 같은 자리끼리 계산', '소수 둘째 자리: ' + (A % 10) + ' + 0 = ' + (A % 10) + ' → 소수 첫째 자리부터 차례로 더해요!'],
      ['③ 답', decS(A, 2) + ' + ' + decS(B, 2) + ' = <b>' + ans + '</b>']
    ], '💡 자릿수가 다르면 <b>빈자리에 0을 채워</b> 소수점을 줄 맞춘 뒤 계산해요. ' + bS + ' → ' + decS(B, 2) + '!', '0을 채우지 않고 자리를 어긋나게 더하면 답이 달라져요!', ans);
    return mkQ(5, q, tOpt(ans), wrongs, sol, '', { kind: 'u5hardAlign' });
  }
  function u5_hard_carry() {
    var a1 = rnd(2, 9), a2 = rnd(1, 9), a3 = rnd(1, 4);
    var b1 = rnd(10 - a1, 9), b2 = rnd(1, 9), b3 = rnd(1, 4);
    var A = a3 * 100 + a2 * 10 + a1, B = b3 * 100 + b2 * 10 + b1, ansH = A + B, ans = decS(ansH, 2);
    var q = '다음 덧셈을 계산해 보세요.<br><span class="r4-big-calc">' + decS(A, 2) + ' + ' + decS(B, 2) + ' = ?</span>';
    var wrongs = dWrongsH(ansH, 2, [ansH - 10, ansH + 10, ansH + 1, ansH - 1, ansH + 100, ansH - 100]);
    var h1 = a1 + b1, c1 = Math.floor(h1 / 10), h1w = h1 % 10;
    var t1 = a2 + b2 + c1, c2 = Math.floor(t1 / 10), t1w = t1 % 10;
    var o1 = a3 + b3 + c2;
    var sol = solPack([
      ['① 소수 둘째 자리', a1 + ' + ' + b1 + ' = ' + h1 + ' → <b>' + h1w + '</b>을 쓰고 ' + (c1 ? '1을 받아올림!' : '받아올림 없음')],
      ['② 소수 첫째 자리', a2 + ' + ' + b2 + (c1 ? ' + 1(받아올림)' : '') + ' = ' + t1 + ' → <b>' + t1w + '</b>을 쓰고 ' + (c2 ? '1을 받아올림!' : '받아올림 없음')],
      ['③ 일의 자리', a3 + ' + ' + b3 + (c2 ? ' + 1(받아올림)' : '') + ' = <b>' + o1 + '</b> → 답은 <b>' + ans + '</b>']
    ], '💡 소수 덧셈도 받아올림은 자연수와 똑같아요. 자리끼리 더한 값이 10이 넘으면 <b>윗자리로 1을 올려요</b>!', '받아올림한 1을 잊어버리면 답이 0.1만큼 작아져요. 받아올림 표시를 꼭 적어요!', ans);
    return mkQ(5, q, tOpt(ans), wrongs, sol, '', { kind: 'u5hardCarry' });
  }
  function u5_hard_sub_borrow() {
    var A = rnd(250, 589); if (A % 10 >= 8) A -= (A % 10) - 5;
    var a3 = Math.floor(A / 100), a1 = A % 10;
    var b3 = rnd(1, a3 - 1), b1 = rnd(a1 + 1, 9), b2 = rnd(1, 9);
    var B = b3 * 100 + b2 * 10 + b1, ansH = A - B, ans = decS(ansH, 2);
    var q = '다음 뺄셈을 계산해 보세요.<br><span class="r4-big-calc">' + decS(A, 2) + ' − ' + decS(B, 2) + ' = ?</span>';
    var wrongs = dWrongsH(ansH, 2, [ansH + 10, ansH - 10, ansH + 100, ansH - 100, ansH + 1]);
    var sol = solPack([
      ['① 소수점 줄 맞추기', decS(A, 2) + '<br>− ' + decS(B, 2) + '<br>소수점끼리 세로로 맞춰요.'],
      ['② 소수 둘째 자리 받아내림', a1 + ' − ' + b1 + ' → 모자라요! 소수 첫째 자리에서 <b>1(0.1)</b>을 빌려와 ' + (10 + a1) + ' − ' + b1 + ' = <b>' + (10 + a1 - b1) + '</b> (0.1은 0.01이 10개!)'],
      ['③ 답', decS(A, 2) + ' − ' + decS(B, 2) + ' = <b>' + ans + '</b>']
    ], '💡 소수 뺄셈의 받아내림: 윗자리에서 <b>1을 빌려오면 0.01이 10개</b> 생겨요. 0.1 = 0.01 × 10!', '받아내림을 빼먹으면 답이 0.1만큼 커져요. 빌려온 자리에 표시하고 계산해요!', ans);
    return mkQ(5, q, tOpt(ans), wrongs, sol, '', { kind: 'u5hardBorrow' });
  }
  function u5_hard_blank() {
    var bH = rnd(2, 9) * 10 + rnd(1, 9), ansH = rnd(2, 9) * 10 + rnd(1, 9);
    if (ansH === bH) ansH += 10;
    var sumH = bH + ansH, ans = decS(ansH, 2);
    var q = '덧셈식 <span class="r4-big-calc">□ + ' + decS(bH, 2) + ' = ' + decNat(sumH) + '</span>일 때,<br>□ 안에 알맞은 수는?';
    var wrongs = dWrongsH(ansH, 2, [sumH + bH, sumH - bH + 10, ansH + 10, ansH - 10, ansH + 1, sumH]);
    var sol = solPack([
      ['① □ 구하는 방법', '□ = 합 − 더한 수 = ' + decNat(sumH) + ' − ' + decS(bH, 2)],
      ['② 계산', decNat(sumH) + ' − ' + decS(bH, 2) + ' = <b>' + ans + '</b>'],
      ['③ 검산', ans + ' + ' + decS(bH, 2) + ' = ' + decNat(sumH) + ' ✓']
    ], '💡 덧셈식에서 모르는 수는 <b>합에서 더한 수를 빼서</b> 구해요.', '합과 더한 수를 더하면 안 돼요. 거꾸로 <b>뺄셈</b>으로 풀어요!', ans);
    return mkQ(5, q, tOpt(ans), wrongs, sol, '', { kind: 'u5blank' });
  }
  function u5_hard_order_diff() {
    var vals = [], seen = {};
    while (vals.length < 3) {
      var H = rnd(105, 895); if (H % 10 === 0) H += 3;
      if (seen[H]) continue; seen[H] = 1; vals.push(H);
    }
    var sorted = vals.slice().sort(function (a, b) { return a - b; });
    var mn = sorted[0], mid = sorted[1], mx = sorted[2], ansH = mx - mn, ans = decNat(ansH);
    var q = '세 수 <b>' + vals.map(decNat).join(', ') + '</b> 중에서<br><b>가장 큰 수와 가장 작은 수의 차</b>는?';
    var wrongs = dWrongsNat(ansH, [mx - mid, mid - mn, ansH + 10, ansH - 10, ansH + 100, mx + mn]);
    var sol = solPack([
      ['① 가장 큰 수 · 가장 작은 수 찾기', '소수 첫째 자리부터 비교 → 가장 큰 수 <b>' + decNat(mx) + '</b>, 가장 작은 수 <b>' + decNat(mn) + '</b>'],
      ['② 차 구하기', decNat(mx) + ' − ' + decNat(mn) + ' (소수점 줄 맞춰 세로셈!)'],
      ['③ 답', decNat(mx) + ' − ' + decNat(mn) + ' = <b>' + ans + '</b>']
    ], '💡 먼저 크기 비교로 가장 큰 수와 가장 작은 수를 찾고, <b>소수점을 줄 맞춰</b> 뺄셈해요.', '가운데 수를 빼면 안 돼요. 가장 큰 수에서 가장 작은 수를 빼는 거예요!', ans);
    return mkQ(5, q, tOpt(ans), wrongs, sol, '', { kind: 'u5orderDiff' });
  }

  /* ---------- Unit 5 · 레전드 심화 ---------- */
  function u5_deep_three_add() {
    var A = rnd(105, 399), B = rnd(105, 399), C = rnd(3, 9) * 10;
    var ansH = A + B + C, ans = decNat(ansH);
    var q = '다음 계산을 해 보세요.<br><span class="r4-big-calc">' + decS(A, 2) + ' + ' + decS(B, 2) + ' + ' + decNat(C) + ' = ?</span>';
    var wrongs = dWrongsNat(ansH, [A + B, ansH + 10, ansH - 10, ansH + 100, ansH - 100, A + B + Math.round(C / 10)]);
    var sol = solPack([
      ['① 소수점 줄 맞추기', decNat(C) + ' → ' + decS(C, 2) + '으로 0을 채워 세 수의 소수점을 맞춰요.'],
      ['② 앞의 두 수 더하기', decS(A, 2) + ' + ' + decS(B, 2) + ' = <b>' + decS(A + B, 2) + '</b>'],
      ['③ 나머지 더하기', decS(A + B, 2) + ' + ' + decS(C, 2) + ' = <b>' + ans + '</b>']
    ], '💡 세 수를 더할 때도 <b>소수점을 줄 맞춰</b> 차례대로 더해요. 자릿수가 다르면 0을 채워요!', '소수 둘째 자리가 없는 수에 0을 채우지 않으면 자리가 어긋나요!', ans);
    return mkQ(5, q, tOpt(ans), wrongs, sol, '', { kind: 'u5deep3add' });
  }
  function u5_deep_wrong_align() {
    var a10 = rnd(12, 89); if (a10 % 10 === 0) a10 += 3;
    var bH = rnd(1, 4) * 10 + rnd(1, 9);
    var aS = decS(a10, 1), bS = decS(bH, 2);
    var wrongH = a10 + bH, ansH = a10 * 10 + bH, ans = decS(ansH, 2);
    var q = '민수가 <b>' + aS + ' + ' + bS + '</b>를 소수점을 줄 맞추지 않고 계산하여 <b>' + decS(wrongH, 2) + '</b>이라고 했어요.<br>바르게 계산한 값은?';
    var wrongs = dWrongsH(ansH, 2, [wrongH, ansH + 10, ansH - 10, ansH + 100, ansH - 100, ansH + 1]);
    var sol = solPack([
      ['① 틀린 까닭 찾기', '민수: ' + aS + '의 ' + (a10 % 10) + '와 ' + bS + '의 ' + bH + '을 어긋난 자리끼리 더했어요 → ' + decS(wrongH, 2)],
      ['② 소수점 줄 맞추기', aS + ' → ' + decS(a10 * 10, 2) + ' (0을 채워 소수 둘째 자리까지!)<br>' + decS(a10 * 10, 2) + ' + ' + bS],
      ['③ 바른 계산', decS(a10 * 10, 2) + ' + ' + bS + ' = <b>' + ans + '</b>']
    ], '💡 소수점을 줄 맞추지 않으면 ' + decS(wrongH, 2) + '처럼 엉뚱한 답이 나와요. <b>소수점끼리 세로로</b> 맞춰요!', '소수 첫째 자리와 소수 둘째 자리를 같은 자리로 착각하면 안 돼요!', ans);
    return mkQ(5, q, tOpt(ans), wrongs, sol, '', { kind: 'u5deepWrongAlign' });
  }
  function u5_deep_sum_diff() {
    var sum10 = rnd(20, 60), diff10 = rnd(2, sum10 - 2);
    if ((sum10 + diff10) % 2 !== 0) diff10 += 1;
    if (diff10 >= sum10) diff10 -= 2;
    var big10 = (sum10 + diff10) / 2, small10 = (sum10 - diff10) / 2;
    var bigS = decS(big10, 1), smallS = decS(small10, 1), sumS = decS(sum10, 1), diffS = decS(diff10, 1);
    var ansH = big10 * 10;
    var q = '두 소수의 <b>합은 ' + sumS + ', 차는 ' + diffS + '</b>일 때, <b>더 큰 수</b>는?';
    var wrongs = dWrongsNat(ansH, [small10 * 10, sum10 * 10, diff10 * 10, ansH + 10, ansH - 10, (sum10 - diff10) * 10]);
    var sol = solPack([
      ['① 합과 차의 관계', '(더 큰 수) + (더 작은 수) = ' + sumS + '<br>(더 큰 수) − (더 작은 수) = ' + diffS],
      ['② (합 + 차) ÷ 2', '(' + sumS + ' + ' + diffS + ') ÷ 2 = ' + decS(sum10 + diff10, 1) + ' ÷ 2 = <b>' + bigS + '</b>'],
      ['③ 확인', '더 작은 수 = (' + sumS + ' − ' + diffS + ') ÷ 2 = ' + smallS + ' → ' + bigS + ' + ' + smallS + ' = ' + sumS + ' ✓']
    ], '💡 두 수의 합과 차를 알면 <b>(합 + 차) ÷ 2 = 더 큰 수</b>, <b>(합 − 차) ÷ 2 = 더 작은 수</b>예요!', '합과 차를 더한 값을 그대로 답이라고 하면 안 돼요. 반드시 <b>÷ 2</b>!', bigS);
    return mkQ(5, q, tOpt(bigS), wrongs, sol, '', { kind: 'u5deepSumDiff' });
  }
  function u5_deep_digit_count() {
    var tH = rnd(51, 88); if (tH % 10 === 0) tH += 1;
    var lo = Math.floor(tH / 10) + 1;
    var cnt = 10 - lo;
    var q = '부등식 <span class="r4-big-calc">0.□ &gt; ' + decS(tH, 2) + '</span>를 만족하는<br>한 자리 자연수 □는 모두 몇 개일까요?';
    var wrongs = [];
    [cnt + 1, cnt - 1, cnt + 2, 10 - cnt, 9 - cnt, cnt + 3].forEach(function (x) {
      if (x > 0 && x !== cnt && wrongs.every(function (o) { return o.txt !== String(x) + '개'; })) wrongs.push(nOpt(x, '개'));
    });
    var sol = solPack([
      ['① 0.□가 뜻하는 수', '0.□는 소수 첫째 자리에 □가 있는 수 → 0.1, 0.2, …, 0.9'],
      ['② ' + decS(tH, 2) + '보다 커야 해요', '0.' + lo + ' = ' + decS(lo, 1) + ' > ' + decS(tH, 2) + ' → □는 <b>' + lo + '부터 9까지</b>!'],
      ['③ 개수 세기', lo + ', ' + (lo + 1) + ', …, 9 → 모두 <b>' + cnt + '개</b>']
    ], '💡 0.□는 <b>소수 첫째 자리</b> 숫자가 □인 수예요. ' + decS(tH, 2) + '의 소수 첫째 자리 ' + Math.floor(tH / 10) + '보다 큰 숫자를 세요!', '□는 한 자리 자연수(1~9)만 들어갈 수 있어요. 0은 자연수가 아니에요!', cnt + '개');
    return mkQ(5, q, nOpt(cnt, '개'), wrongs, sol, '', { kind: 'u5deepDigitCnt' });
  }
  function u5_deep_pattern() {
    var startH = rnd(2, 6) * 10, stepH = pick([30, 40, 60, 70]);
    var seq = [startH, startH + stepH, startH + 2 * stepH, startH + 3 * stepH];
    var ansH = startH + 4 * stepH, ans = decNat(ansH);
    var stepS = decNat(stepH);
    var q = '수 배열의 규칙을 찾아 <b>□ 안에 알맞은 수</b>를 구하세요.<br><span class="r4-seq">' + seq.map(function (H) { return '<span class="r4-seq-cell">' + decNat(H) + '</span>'; }).join('<span class="r4-seq-arr">→</span>') + '<span class="r4-seq-arr">→</span><span class="r4-seq-cell r4-blank">□</span></span>';
    var wrongs = dWrongsNat(ansH, [ansH + stepH, ansH - 10, ansH + 10, ansH - stepH, seq[3] + 100]);
    var sol = solPack([
      ['① 규칙 찾기', decNat(seq[0]) + ' → ' + decNat(seq[1]) + ' : <b>+' + stepS + '</b>씩 커져요! (' + decNat(seq[1]) + ' → ' + decNat(seq[2]) + '도 +' + stepS + ')'],
      ['② 다음 수 구하기', decNat(seq[3]) + ' + ' + stepS + ' = <b>' + ans + '</b>'],
      ['③ 답', '규칙은 +' + stepS + ' → □ = <b>' + ans + '</b>']
    ], '💡 수 배열의 규칙을 찾을 때는 이웃한 두 수의 <b>차이</b>를 구해요. 소수도 같은 방법!', '마지막 두 수만 보고 넘기지 말고 <b>처음부터 쭉</b> 같은 규칙인지 확인해요!', ans);
    return mkQ(5, q, tOpt(ans), wrongs, sol, '', { kind: 'u5deepPattern' });
  }

  /* ---------- Unit 5 · 📝 문장제·서술형 ---------- */
  function u5_story_ribbon() {
    var A = rnd(105, 295); if (A % 10 === 0) A += 4;
    var B = rnd(3, 9) * 10 + rnd(1, 9);
    var ansH = A + B, ansS = decNat(ansH);
    var q = '빨간 리본은 <b>' + decNat(A) + ' m</b>, 파란 리본은 <b>' + decNat(B) + ' m</b>입니다.<br>두 리본을 이어 붙이면 모두 몇 m일까요?';
    var wrongs = dWrongsNat(ansH, [A + Math.round(B / 10), ansH + 10, ansH - 10, Math.abs(A - B), ansH + 100], 'm');
    var sol = solPack([
      ['① 식 세우기', '빨간 리본 + 파란 리본 = ' + decNat(A) + ' + ' + decNat(B)],
      ['② 소수점 줄 맞춰 계산', decNat(A) + ' + ' + decNat(B) + ' = <b>' + ansS + ' m</b>' + ((A % 10 !== 0 && B % 10 !== 0) ? '' : '')],
      ['③ 답 확인', '두 리본을 이어 붙였으니 더하기! → ' + ansS + ' m']
    ], '💡 "이어 붙이면 모두"는 <b>덧셈</b>이에요. 소수점을 줄 맞춰 계산해요!', '단위(m)를 빼먹지 말고, 소수점 자리를 어긋나게 더하지 않도록 조심해요!', ansS + ' m');
    return mkQ(5, q, dUnitOpt(ansS, 'm'), wrongs, sol, '', { story: true, kind: 'story' });
  }
  function u5_story_bottle() {
    var A = rnd(15, 39) * 10;                     /* 1.5 ~ 3.9 L */
    var B = rnd(45, A - 45); if (B % 10 === 0) B += 1;
    var ansH = A - B, ansS = decNat(ansH);
    var q = '물이 <b>' + decNat(A) + ' L</b> 들어 있는 병에서 <b>' + decNat(B) + ' L</b>를 마셨습니다.<br>남은 물은 몇 L일까요?';
    var wrongs = dWrongsNat(ansH, [A + B, ansH + 10, ansH - 10, ansH + 100, A - Math.round(B / 10)], 'L');
    var sol = solPack([
      ['① 식 세우기', '처음 물 − 마신 물 = ' + decNat(A) + ' − ' + decNat(B)],
      ['② 소수점 줄 맞춰 계산', decS(A, 2) + ' − ' + decNat(B) + ' = <b>' + ansS + ' L</b>'],
      ['③ 답 확인', '남은 물 = ' + ansS + ' L (' + ansS + ' + ' + decNat(B) + ' = ' + decNat(A) + ' ✓)']
    ], '💡 "남은 것"을 구할 때는 <b>뺄셈</b>! ' + decNat(A) + '는 ' + decS(A, 2) + '로 0을 채워 계산해요.', '마신 양을 더하면 안 돼요. 처음 양에서 뺀 것이 남은 양이에요!', ansS + ' L');
    return mkQ(5, q, dUnitOpt(ansS, 'L'), wrongs, sol, '', { story: true, kind: 'story' });
  }
  function u5_story_weight() {
    var A = rnd(205, 495); if (A % 10 === 0) A += 3;
    var B = rnd(3, 9) * 10 + rnd(1, 9);
    var ansH = A + B, ansS = decNat(ansH);
    var q = '사과가 든 상자의 무게는 <b>' + decNat(A) + ' kg</b>이고, 빈 상자만의 무게는 <b>' + decNat(B) + ' kg</b>입니다.<br>사과만의 무게는 몇 kg일까요?';
    var wrongs = dWrongsNat(ansH, [A - B, ansH + 10, ansH - 10, ansH + 100, ansH + 1], 'kg');
    var sol = solPack([
      ['① 식 세우기', '사과만의 무게 = (상자 + 사과) − 빈 상자 = ' + decNat(A) + ' − ' + decNat(B)],
      ['② 소수점 줄 맞춰 계산', decNat(A) + ' − ' + decNat(B) + ' = <b>' + ansS + ' kg</b>'],
      ['③ 답 확인', ansS + ' + ' + decNat(B) + ' = ' + decNat(A) + ' ✓']
    ], '💡 전체 무게에서 <b>빈 상자 무게를 빼면</b> 사과만의 무게예요!', '전체 무게와 빈 상자 무게를 더하면 안 돼요. "사과만의 무게"는 <b>뺄셈</b>!', ansS + ' kg');
    return mkQ(5, q, dUnitOpt(ansS, 'kg'), wrongs, sol, '', { story: true, kind: 'story' });
  }
  function u5_story_distance() {
    var A = rnd(4, 9) * 10 + rnd(1, 9);           /* 0.4x ~ 0.9x km */
    var B = rnd(105, 235); if (B % 10 === 0) B += 4;  /* 1.05 ~ 2.35 km */
    var ansH = B - A, ansS = decNat(ansH);
    var q = '어제는 <b>' + decNat(A) + ' km</b>, 오늘은 <b>' + decNat(B) + ' km</b>를 걸었습니다.<br>오늘 더 많이 걸은 거리는 몇 km일까요?';
    var wrongs = dWrongsNat(ansH, [A + B, ansH + 10, ansH - 10, ansH + 100, ansH - 100], 'km');
    var sol = solPack([
      ['① 식 세우기', '더 많이 걸은 거리 = 오늘 − 어제 = ' + decNat(B) + ' − ' + decNat(A)],
      ['② 소수점 줄 맞춰 계산', decNat(B) + ' − ' + decNat(A) + ' = <b>' + ansS + ' km</b>'],
      ['③ 답 확인', ansS + ' + ' + decNat(A) + ' = ' + decNat(B) + ' ✓']
    ], '💡 "얼마나 더 많이"는 <b>큰 수 − 작은 수</b>로 구해요!', '소수 첫째 자리와 소수 둘째 자리를 어긋나게 빼지 않도록 소수점을 줄 맞춰요.', ansS + ' km');
    return mkQ(5, q, dUnitOpt(ansS, 'km'), wrongs, sol, '', { story: true, kind: 'story' });
  }
  /* 🔗 5-2 연계 (5단원 소수의 덧셈 → 5-2 1단원 소수의 곱셈 예고: 같은 수를 여러 번 더하기 = 곱셈) */
  function r5_bridge_mul() {
    var d = rnd(2, 9), n = rnd(3, 6);
    var ansH = d * n * 10, ansS = decNat(ansH);
    var kind = pick(['repeat', 'ribbon', 'bottle']);
    var q, unit = '', wrongs, sol, ansTxt = ansS;
    if (kind === 'repeat') {
      q = BRIDGE_ROW('5-2 1단원 · 소수의 곱셈 예고') + '<b>0.' + d + '</b>을 <b>' + n + '번</b> 더하면 얼마일까요?<br><span class="r4-big-calc">0.' + d + ' × ' + n + ' = ?</span>';
      sol = solPack([
        ['① 덧셈으로 바꾸기', '0.' + d + ' + 0.' + d + ' + … (' + n + '번) = 0.' + d + ' × ' + n],
        ['② 0.1이 몇 개?', '0.1이 ' + d + '개씩 ' + n + '번 → 0.1이 <b>' + (d * n) + '개</b>'],
        ['③ 답', '0.1이 ' + (d * n) + '개 → <b>' + ansS + '</b>']
      ], '💡 같은 수를 여러 번 더하는 것은 <b>곱셈</b>으로 나타내요! 5-2 1단원 <b>소수의 곱셈</b>을 미리 맛보는 문제예요.', '0.' + d + ' × ' + n + '을 ' + d + ' × ' + n + ' = ' + (d * n) + ' 그대로 쓰면 안 돼요! 0.1이 ' + (d * n) + '개라서 ' + ansS + '이에요.', ansS);
    } else if (kind === 'ribbon') {
      unit = 'm'; ansTxt = ansS + ' m';
      q = BRIDGE_ROW('5-2 1단원 · 소수의 곱셈 예고') + '한 자루에 <b>0.' + d + ' m</b>인 끈이 <b>' + n + '자루</b> 있습니다.<br>모두 이어 붙이면 몇 m일까요?';
      sol = solPack([
        ['① 식 세우기', '0.' + d + ' m씩 ' + n + '자루 → 0.' + d + ' × ' + n],
        ['② 0.1이 몇 개?', '0.1이 ' + d + '개씩 ' + n + '번 → 0.1이 <b>' + (d * n) + '개</b> = ' + ansS + ' m'],
        ['③ 답', '0.' + d + ' × ' + n + ' = <b>' + ansS + ' m</b>']
      ], '💡 "0.' + d + '씩 ' + n + '번"은 <b>0.' + d + ' × ' + n + '</b>! 5-2 1단원 <b>소수의 곱셈</b>을 미리 맛보는 문제예요.', '소수점을 그대로 두는 게 아니라 0.1이 몇 개인지 세서 소수점을 찍어요!', ansTxt);
    } else {
      unit = 'L'; ansTxt = ansS + ' L';
      q = BRIDGE_ROW('5-2 1단원 · 소수의 곱셈 예고') + '한 잔에 <b>0.' + d + ' L</b>씩 들어 있는 음료가 <b>' + n + '잔</b> 있습니다.<br>모두 몇 L일까요?';
      sol = solPack([
        ['① 식 세우기', '0.' + d + ' L씩 ' + n + '잔 → 0.' + d + ' × ' + n],
        ['② 0.1이 몇 개?', '0.1이 ' + d + '개씩 ' + n + '번 → 0.1이 <b>' + (d * n) + '개</b> = ' + ansS + ' L'],
        ['③ 답', '0.' + d + ' × ' + n + ' = <b>' + ansS + ' L</b>']
      ], '💡 같은 수를 ' + n + '번 더하는 것은 <b>곱셈</b>! 5-2 1단원 <b>소수의 곱셈</b>을 미리 맛보는 문제예요.', '0.' + d + ' × ' + n + '에서 0.1이 ' + (d * n) + '개인지 세어 소수점을 찍어요!', ansTxt);
    }
    wrongs = dWrongsNat(ansH, [d * n, ansH + 10, ansH - 10, d + n, ansH + 100], unit);
    var ok = unit ? dUnitOpt(ansS, unit) : tOpt(ansS);
    return mkQ(5, q, ok, wrongs, sol, '', { story: true, kind: 'bridge', bridge: true, bridgeTo: '5-2 1단원 (소수의 곱셈)', tmpl: 'r5_bridge_mul' });
  }

  /* ============================================================
     REGISTRY — 5단원 × 4난이도 (루키·프로·레전드 🔥·📝 문장제) + 🔗 5-1·5-2 연계
     ============================================================ */
  var POOLS = {
    1: {
      easy: [u1_mul3x2, u1_div_qr, u1_check, u1_pack],
      hard: [u1_hard_blank, u1_hard_maxDividend, u1_hard_scale, u1_hard_maxRemainder, u1_hard_real],
      deep: [u1_deep_wrongDiv, u1_deep_remainderSum, u1_deep_biggestQuotient, u1_deep_bothScale, u1_deep_remainderInRange]
    },
    2: {
      easy: [u2_seq_add, u2_seq_mul, u2_shape_simple],
      hard: [u2_seq_two_step, u2_seq_squares, u2_shape_table, u2_interleave, u2_diff_increasing],
      deep: [u2_deep_first_over, u2_deep_sum, u2_deep_cycle, u2_deep_reverse_table, u2_deep_double_plus]
    },
    3: {
      easy: [u3_add_proper, u3_sub_proper, u3_one_minus],
      hard: [u3_add_to_mixed, u3_mixed_add, u3_mixed_sub_borrow, u3_mixed_sub, u3_frac_blank],
      deep: [u3_three, u3_blank_mixed, u3_borrow_blank, u3_bigger_result]
    },
    4: {
      easy: [u4_tri_missing, u4_quad_missing, u4_poly_name],
      hard: [u4_isos_vertex, u4_isos_base, u4_shape_prop, u4_diag_from_vertex, u4_para_angle],
      deep: [u4_poly_angle_sum, u4_poly_from_sum, u4_total_diag, u4_isos_comb, u4_quad_equal_or_rest]
    },
    5: {
      easy: [u5_add_tenths, u5_sub_tenths, u5_place_value, u5_compare],
      hard: [u5_hard_add_align, u5_hard_carry, u5_hard_sub_borrow, u5_hard_blank, u5_hard_order_diff],
      deep: [u5_deep_three_add, u5_deep_wrong_align, u5_deep_sum_diff, u5_deep_digit_count, u5_deep_pattern]
    }
  };
  var STORY_DEFS = {
    1: [['r1_story_bag', u1_story_bag], ['r1_story_price', u1_story_price], ['r1_story_change', u1_story_change], ['r1_story_expression', u1_story_expression], ['r1_bridge_divisible', r1_bridge_divisible]],
    2: [['r2_story_seats', u2_story_seats], ['r2_story_savings', u2_story_savings], ['r2_story_tile', u2_story_tile], ['r2_bridge_rule_to', r2_bridge_rule_to]],
    3: [['r3_story_cake', u3_story_cake], ['r3_story_water', u3_story_water], ['r3_story_ribbon', u3_story_ribbon], ['r3_story_juice', u3_story_juice], ['r3_bridge_equal', r3_bridge_equal]],
    4: [['r4_story_flag', u4_story_flag], ['r4_story_garden', u4_story_garden], ['r4_story_straw', u4_story_straw], ['r4_story_party', u4_story_poly_party], ['r4_bridge_diag_split', r4_bridge_diag_split]],
    5: [['r5_story_ribbon', u5_story_ribbon], ['r5_story_bottle', u5_story_bottle], ['r5_story_weight', u5_story_weight], ['r5_story_distance', u5_story_distance], ['r5_bridge_mul', r5_bridge_mul]]
  };
  var BRIDGES = { 1: r1_bridge_divisible, 2: r2_bridge_rule_to, 3: r3_bridge_equal, 4: r4_bridge_diag_split, 5: r5_bridge_mul };
  var TEMPLATES = [];
  Object.keys(STORY_DEFS).forEach(function (u) { STORY_DEFS[u].forEach(function (t) { TEMPLATES.push({ id: t[0], unit: Number(u), fn: t[1], bridge: /bridge/.test(t[0]) }); }); });
  Object.keys(POOLS).forEach(function (u) {
    ['easy', 'hard', 'deep'].forEach(function (tier) {
      POOLS[u][tier].forEach(function (fn, i) { TEMPLATES.push({ id: 'r' + u + '_' + tier + '_' + i + '_' + (fn.name || 'gen'), unit: Number(u), fn: fn, tier: tier, fnName: fn.name || '' }); });
    });
  });
  var _lastStory = {};
  function deep(unit, variant) {
    var u = Number(unit) || 1, T = POOLS[u]; if (!T || !T.deep) return null;
    if (variant != null && T.deep[variant % T.deep.length]) return T.deep[variant % T.deep.length]();
    if (BRIDGES[u] && Math.random() < 0.12) return BRIDGES[u]();
    return pick(T.deep)();
  }
  function story(unit) {
    var u = Number(unit) || 1, arr = STORY_DEFS[u]; if (!arr || !arr.length) return null;
    var idx = Math.floor(Math.random() * arr.length);
    if (arr.length > 1 && _lastStory[u] === idx) idx = (idx + 1) % arr.length;
    _lastStory[u] = idx;
    var q = arr[idx][1]();
    if (q) { q.meta = q.meta || {}; q.meta.story = true; if (!q.meta.tmpl) q.meta.tmpl = arr[idx][0]; }
    return q;
  }
  function gen(unit, tier, variant) {
    var u = Number(unit) || 1, T = POOLS[u]; if (!T) return null;
    if (tier === 'story') return story(u);
    if (tier === 'deep') return deep(u, variant);
    if (tier === 'hard') {
      if (BRIDGES[u] && Math.random() < 0.2) return BRIDGES[u]();
      return pick(T.hard)();
    }
    return pick(T.easy)();
  }
  function genTemplate(id) {
    for (var i = 0; i < TEMPLATES.length; i++) if (TEMPLATES[i].id === id) return TEMPLATES[i].fn();
    return null;
  }
  var BRIDGE_IDS = TEMPLATES.filter(function (t) { return t.bridge; }).map(function (t) { return t.id; });

  /* ============================================================
     CONCEPT CARDS — 인터랙티브 개념 노트 (Pointer Events · 오프라인)
     ============================================================ */
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function animNum(from, to, dur, onUpdate, onDone) {
    var raf = (typeof window !== 'undefined' && window.requestAnimationFrame) ? window.requestAnimationFrame.bind(window) : function (f) { return setTimeout(function () { f(Date.now()); }, 16); };
    var t0 = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    function frame() {
      var now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
      var t = Math.min(1, (now - t0) / dur), e = easeOutCubic(t);
      onUpdate(from + (to - from) * e, t);
      if (t < 1) raf(frame); else if (onDone) onDone();
    }
    raf(frame);
  }
  function lerpN(a, b, t) { return a + (b - a) * t; }

  /* ---------- 1단원 ① : 세 자리 수 × 두 자리 수 · 검산 한눈에 ---------- */
  function cardR1a(root) {
    root.innerHTML =
      '<div class="cc-title"><span class="badge">1단원 개념 ①</span> ✖️ 세 자리 수 × 두 자리 수 &amp; ➗ 검산</div>' +
      '<div class="viz-box r4-viz2">' +
        '<div class="r4-col-mul" aria-label="세로 곱셈 예시">' +
          '<pre>    246\n  ×  35\n ───────\n  1 230   ← 246 × 5\n  7 380   ← 246 × 30  (0 하나 꼭!)\n ───────\n  8 610</pre>' +
        '</div>' +
        '<div class="r4-col-rule">' +
          '<div class="r4-rule-card"><b>① 십의 자리 끼리</b><span>246 × 30 = 7,380</span></div>' +
          '<div class="r4-rule-card"><b>② 일의 자리 끼리</b><span>246 × 5 = 1,230</span></div>' +
          '<div class="r4-rule-card"><b>③ 두 곱을 더하기</b><span>7,380 + 1,230 = 8,610</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="viz-box r4-checkbox">' +
        '<div class="r4-check-title">🔁 검산 공식 — 나눗셈이 맞는지 거꾸로 확인!</div>' +
        '<div class="r4-check-eq"><span class="r4-cb">몫</span> × <span class="r4-cb">나누는 수</span> + <span class="r4-cb red">나머지</span> = <span class="r4-cb green">나누어지는 수</span></div>' +
        '<div class="r4-check-ex">예) 17 ÷ 5 = 3…2 &nbsp;→&nbsp; <b>3 × 5 + 2 = 17</b> ✓ &nbsp;(나머지 <b>2</b> &lt; 나누는 수 <b>5</b>)</div>' +
      '</div>' +
      '<div class="cc-try" style="border-style:solid;background:#eff6ff;border-color:#93c5fd;">' +
        '<div class="cc-try-q" style="color:#1d4ed8;">💡 꿀팁: 두 자리 수를 곱할 때는 <b>십의 자리 → 일의 자리</b> 순서로, 0의 자리를 맞춰 써요!</div>' +
      '</div>';
  }

  /* ---------- 1단원 ② : 🍎 묶어 보기 — 나눗셈과 나머지 (인터랙티브) ---------- */
  var R1_PRESETS = [{ a: 17, b: 5 }, { a: 14, b: 4 }, { a: 23, b: 6 }, { a: 22, b: 5 }, { a: 19, b: 5 }];
  function cardR1b(root) {
    var cur = 0;
    function draw() {
      var pr = R1_PRESETS[cur], a = pr.a, b = pr.b, groups = Math.floor(a / b), rem = a % b;
      /* v5.7.9: geometry — every dot sits cleanly INSIDE its own dashed box with >=10 units margin.
         Before [묶기 ▶] the apples rest in a neat 2-row tray above the boxes (never on a border);
         after [묶기 ▶] they fly into centered 3-col (group) / 2-col (remainder) slots. */
      var BW = 104, GAP = 10, X0 = 12, Y0 = 84, BH = 120, VW = 560, VH = 238;
      var boxX = function (i) { return X0 + i * (BW + GAP); };
      var slotPos = function (i, s) {
        var col = s % 3, row = Math.floor(s / 3);
        return { x: boxX(i) + 22 + col * 30, y: Y0 + (row === 0 ? 42 : 78) };
      };
      var remX = boxX(groups) + 2, remW = VW - remX - 12;
      var remPos = function (s) {
        var rows = Math.max(1, Math.ceil(rem / 2));
        var row = Math.floor(s / 2), col = s % 2;
        return { x: remX + remW / 2 + (col === 0 ? -17 : 17), y: Y0 + BH / 2 + (row - (rows - 1) / 2) * 38 };
      };
      var startPos = function (k) { var cols = 12; return { x: 30 + (k % cols) * 46, y: 26 + Math.floor(k / cols) * 26 }; };

      var h = '';
      h += '<div class="r4-preset-chips">' + R1_PRESETS.map(function (p, i) { return '<button type="button" class="r4-chip' + (i === cur ? ' on' : '') + '" data-r1-preset="' + i + '">' + p.a + ' ÷ ' + p.b + '</button>'; }).join('') + '</div>';
      h += '<div class="r4-inter r4-group-wrap" data-r1="stage" data-grouped="0" data-a="' + a + '" data-b="' + b + '">';
      h += '<svg viewBox="0 0 ' + VW + ' ' + VH + '" class="r4-svg r4-group-svg" aria-label="' + a + '개를 ' + b + '개씩 묶어 보기">';
      for (var i = 0; i < groups; i++) {
        h += '<rect class="r4-gbox" x="' + boxX(i) + '" y="' + Y0 + '" width="' + BW + '" height="' + BH + '" rx="14"/>';
        h += '<text class="r4-glab" x="' + (boxX(i) + BW / 2) + '" y="' + (Y0 + BH + 20) + '" text-anchor="middle">' + (i + 1) + '묶음·' + b + '개</text>';
      }
      h += '<rect class="r4-gbox rem" x="' + remX + '" y="' + Y0 + '" width="' + remW + '" height="' + BH + '" rx="14"/>';
      h += '<text class="r4-glab rem" x="' + (remX + remW / 2) + '" y="' + (Y0 + BH + 20) + '" text-anchor="middle">' + (remW < 130 ? '남은 ' + rem + '개' : '남은 것·나머지') + '</text>';
      var colors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];
      for (var k = 0; k < a; k++) {
        var sp = startPos(k), gi = Math.floor(k / b), si = k % b, tp;
        if (gi < groups) { tp = slotPos(gi, si); } else { tp = remPos(k - groups * b); }
        h += '<circle class="r4-apple" data-k="' + k + '" data-kind="' + (gi < groups ? 'group' : 'rem') + '" cx="' + sp.x + '" cy="' + sp.y + '" r="11.5" fill="' + colors[gi % colors.length] + '" data-sx="' + sp.x + '" data-sy="' + sp.y + '" data-tx="' + tp.x + '" data-ty="' + tp.y + '"/>';
      }
      h += '</svg>';
      h += '<div class="r4-status" data-r1="status">🍎 ' + a + '개를 ' + b + '개씩 묶어 볼까요? [묶기 ▶]를 눌러 보세요!</div>';
      h += '<div class="r4-ctrl-row"><button type="button" class="r4-btn orange" data-r1="group">묶기 ▶</button><button type="button" class="r4-btn ghost" data-r1="reset">되돌리기 ↺</button></div>';
      h += '</div>';
      h += '<div class="r4-eq" data-r1="eq">' + a + ' ÷ ' + b + ' = <b>?</b></div>';
      root.innerHTML = h;
      var wrap = root.querySelector('[data-r1="stage"]');
      var status = root.querySelector('[data-r1="status"]');
      var eq = root.querySelector('[data-r1="eq"]');
      function apply(grouped) {
        wrap.dataset.grouped = grouped ? '1' : '0';
        var dots = root.querySelectorAll('.r4-apple');
        Array.prototype.forEach.call(dots, function (c) {
          var k = Number(c.getAttribute('data-k'));
          c.style.transitionDelay = (grouped ? (k * 28) + 'ms' : ((a - k) * 10) + 'ms');
          if (grouped) {
            var dx = Number(c.getAttribute('data-tx')) - Number(c.getAttribute('data-sx'));
            var dy = Number(c.getAttribute('data-ty')) - Number(c.getAttribute('data-sy'));
            c.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
          } else { c.style.transform = 'translate(0px,0px)'; }
        });
        if (grouped) {
          status.innerHTML = '🍎 <b>' + groups + '묶음</b>, 남는 것 <b>' + rem + '개</b>! 나머지 ' + rem + ' < 나누는 수 ' + b + ' ✓ ' + (rem === 0 ? '나누어떨어져요!' : '나머지는 항상 나누는 수보다 작아야 해요!');
          eq.innerHTML = a + ' ÷ ' + b + ' = <b>' + groups + '</b>…<b>' + rem + '</b> &nbsp;(몫 ' + groups + ', 나머지 ' + rem + ')';
        } else {
          status.innerHTML = '🍎 ' + a + '개를 ' + b + '개씩 묶어 볼까요? [묶기 ▶]를 눌러 보세요!';
          eq.innerHTML = a + ' ÷ ' + b + ' = <b>?</b>';
        }
      }
      root.querySelector('[data-r1="group"]').addEventListener('click', function () { apply(true); });
      root.querySelector('[data-r1="reset"]').addEventListener('click', function () { apply(false); });
      root.querySelectorAll('[data-r1-preset]').forEach(function (b2) { b2.addEventListener('click', function () { cur = Number(b2.getAttribute('data-r1-preset')); draw(); }); });
      wrap._r4apply = apply;
    }
    draw();
  }

  /* ---------- 2단원 ① : 🦘 점프 아치 (인터랙티브 스텝) ---------- */
  var R2_PRESETS = [{ label: '+3 점프', s: 2, d: 3, mul: 0 }, { label: '+4 점프', s: 3, d: 4, mul: 0 }, { label: '+5 점프', s: 1, d: 5, mul: 0 }, { label: '×2 점프', s: 1, d: 0, mul: 2 }];
  function cardR2a(root) {
    var cur = 0;
    function draw() {
      var p = R2_PRESETS[cur], vals = [p.s];
      for (var i = 1; i < 5; i++) vals.push(p.mul ? vals[i - 1] * p.mul : vals[i - 1] + p.d);
      var cx = function (i) { return 64 + i * 108; }, CY = 118;
      var h = '<div class="r4-preset-chips">' + R2_PRESETS.map(function (q, i) { return '<button type="button" class="r4-chip' + (i === cur ? ' on' : '') + '" data-r2-preset="' + i + '">' + q.label + '</button>'; }).join('') + '</div>';
      h += '<div class="r4-inter r4-jump-wrap" data-r2="wrap" data-step="2">';
      h += '<svg viewBox="0 0 560 160" class="r4-svg r4-jump-svg" aria-label="수 배열 규칙 점프">';
      for (var k = 0; k < 4; k++) {
        var x1 = cx(k) + 30, x2 = cx(k + 1) - 30, mx = (x1 + x2) / 2;
        h += '<path class="r4-arch" data-r2-arch="' + k + '" d="M ' + x1 + ' ' + (CY - 26) + ' Q ' + mx + ' 12 ' + x2 + ' ' + (CY - 26) + '" pathLength="1"/>';
        h += '<text class="r4-arch-lab" data-r2-alab="' + k + '" x="' + mx + '" y="34" text-anchor="middle">' + (p.mul ? '×' + p.mul : '+' + p.d) + '</text>';
      }
      for (var j = 0; j < 5; j++) {
        h += '<rect class="r4-numcell' + (j < 3 ? ' on' : '') + '" data-r2-cell="' + j + '" x="' + (cx(j) - 34) + '" y="' + (CY - 22) + '" width="68" height="48" rx="12"/>';
        h += '<text class="r4-numtxt' + (j < 3 ? ' on' : '') + '" data-r2-txt="' + j + '" x="' + cx(j) + '" y="' + (CY + 10) + '" text-anchor="middle">' + (j < 3 ? vals[j] : '?') + '</text>';
      }
      h += '</svg>';
      h += '<div class="r4-status" data-r2="status">규칙을 찾았나요? [다음 칸 →]를 눌러 점프하는 수를 확인해 보세요!</div>';
      h += '<div class="r4-ctrl-row"><button type="button" class="r4-btn orange" data-r2="next">다음 칸 →</button><button type="button" class="r4-btn ghost" data-r2="reset">처음부터 ↺</button></div>';
      h += '<div class="r4-eq" data-r2="eq">규칙: ' + (p.mul ? '매번 <b>×' + p.mul + '</b>' : '매번 <b>+' + p.d + '</b>') + '</div>';
      h += '</div>';
      root.innerHTML = h;
      var wrap = root.querySelector('[data-r2="wrap"]'), status = root.querySelector('[data-r2="status"]');
      function setStep(n) {
        wrap.dataset.step = String(n);
        root.querySelectorAll('[data-r2-cell]').forEach(function (c) { c.classList.toggle('on', Number(c.getAttribute('data-r2-cell')) < n); });
        root.querySelectorAll('[data-r2-txt]').forEach(function (t) {
          var j = Number(t.getAttribute('data-r2-txt'));
          if (j < n) { t.textContent = vals[j]; t.classList.add('on'); }
          else { t.textContent = '?'; t.classList.remove('on'); }
        });
        root.querySelectorAll('[data-r2-arch]').forEach(function (a2) { a2.classList.toggle('draw', Number(a2.getAttribute('data-r2-arch')) < n - 1); });
        root.querySelectorAll('[data-r2-alab]').forEach(function (lb) { lb.classList.toggle('show', Number(lb.getAttribute('data-r2-alab')) < n - 1); });
        if (n >= 5) status.innerHTML = '🎉 ' + vals.join(', ') + ' — ' + (p.mul ? p.mul + '배씩' : p.d + '씩') + ' 커지는 규칙! 다음 칸은 ' + vals[4] + '이에요!';
        else if (n >= 3) status.innerHTML = '다음 칸은 앞의 ' + vals[n - 1] + (p.mul ? ' × ' + p.mul : ' + ' + p.d) + ' = <b>' + vals[n] + '</b>? [다음 칸 →]을 눌러 확인!';
      }
      root.querySelector('[data-r2="next"]').addEventListener('click', function () { var s = Number(wrap.dataset.step); if (s < 5) setStep(s + 1); });
      root.querySelector('[data-r2="reset"]').addEventListener('click', function () { setStep(2); });
      root.querySelectorAll('[data-r2-preset]').forEach(function (b) { b.addEventListener('click', function () { cur = Number(b.getAttribute('data-r2-preset')); draw(); }); });
      setStep(2);
    }
    draw();
  }

  /* ---------- 2단원 ② : 🔢 도형이 커지는 규칙 — 성냥개비 표 ---------- */
  function cardR2b(root) {
    function draw(n) {
      n = Math.max(1, Math.min(5, n));
      var S = 34, X0 = 40, Y = 46, count = 3 * n + 1;
      var h = '<div class="r4-inter r4-tile-wrap" data-r2b="wrap" data-n="' + n + '">';
      h += '<svg viewBox="0 0 560 100" class="r4-svg r4-tile-svg" aria-label="이어 붙인 정사각형 ' + n + '개">';
      var lines = '';
      for (var i = 0; i < n; i++) {
        var x = X0 + i * S;
        lines += '<line class="r4-stick" x1="' + x + '" y1="' + Y + '" x2="' + x + '" y2="' + (Y + S) + '"/>';
        lines += '<line class="r4-stick new" x1="' + (x + S) + '" y1="' + Y + '" x2="' + (x + S) + '" y2="' + (Y + S) + '"/>';
        lines += '<line class="r4-stick" x1="' + x + '" y1="' + Y + '" x2="' + (x + S) + '" y2="' + Y + '"/>';
        lines += '<line class="r4-stick" x1="' + x + '" y1="' + (Y + S) + '" x2="' + (x + S) + '" y2="' + (Y + S) + '"/>';
      }
      h += lines + '<text class="r4-tile-lab" x="' + (X0 + n * S + 16) + '" y="' + (Y + 24) + '">→ ' + count + '개</text>';
      h += '</svg>';
      h += '<div class="r4-status" data-r2b="status">정사각형이 1개 늘 때마다 성냥개비는 <b>3개씩</b> 늘어요 → <b>3 × ' + n + ' + 1 = ' + count + '개</b></div>';
      h += '<div class="r4-ctrl-row"><button type="button" class="r4-btn orange" data-r2b="step">도형 하나 더 →</button><button type="button" class="r4-btn ghost" data-r2b="reset">처음 ↺</button></div>';
      h += '<table class="r4-tbl r4-tile-tbl"><tbody><tr><th>도형 수</th>' + Array.apply(null, Array(n)).map(function (_, i) { return '<td>' + (i + 1) + '</td>'; }).join('') + '</tr>';
      h += '<tr><th>성냥개비</th>' + Array.apply(null, Array(n)).map(function (_, i) { return '<td>' + (3 * (i + 1) + 1) + '</td>'; }).join('') + '</tr></tbody></table>';
      if (n >= 5) h += '<div class="r4-eq">한 꼭짓점에서 <b>n − 2</b>개, 1개 늘 때마다 <b>+3개</b> → <b>' + (3 * 5 + 1) + '개</b>! 이 규칙은 <b>n = 10</b>일 때도 <b>31개</b>!</div>';
      h += '</div>';
      root.innerHTML = h;
      root.querySelector('[data-r2b="step"]').addEventListener('click', function () { draw(n < 5 ? n + 1 : 5); });
      root.querySelector('[data-r2b="reset"]').addEventListener('click', function () { draw(1); });
    }
    draw(1);
  }

  /* ---------- 3단원 ① : 🍕 조각을 옮겨 합치기 (동분모 덧셈) ---------- */
  var R3_PRESETS = [{ a: 2, b: 1, d: 5 }, { a: 3, b: 2, d: 7 }, { a: 1, b: 2, d: 4 }, { a: 4, b: 1, d: 6 }, { a: 2, b: 3, d: 5 }];
  function cardR3a(root) {
    var cur = 0;
    function draw() {
      var p = R3_PRESETS[cur], d = p.d, a = p.a, b = p.b;
      var X = 30, W = 420, SW = W / d, YA = 26, YB = 96, HB = 34;
      var seg = function (j) { return '<rect class="r4-fseg-svg" data-r3a="segA" data-i="' + j + '" x="' + (X + j * SW) + '" y="' + YA + '" width="' + (SW - 2) + '" height="' + HB + '" rx="4"/>'; };
      var h = '<div class="r4-preset-chips">' + R3_PRESETS.map(function (q, i) { return '<button type="button" class="r4-chip' + (i === cur ? ' on' : '') + '" data-r3-preset="' + i + '">' + q.a + '/' + q.d + ' + ' + q.b + '/' + q.d + '</button>'; }).join('') + '</div>';
      h += '<div class="r4-inter r4-frac-merge" data-r3a="wrap" data-merged="0">';
      h += '<svg viewBox="0 0 560 165" class="r4-svg r4-merge-svg" aria-label="분수 조각 합치기">';
      for (var j = 0; j < d; j++) h += seg(j);
      for (var k = 0; k < d; k++) {
        h += '<rect class="r4-fseg-svg b" data-r3a="segB" data-i="' + k + '" x="' + (X + k * SW) + '" y="' + YB + '" width="' + (SW - 2) + '" height="' + HB + '" rx="4"/>';
        if (k < a) h += '<rect class="r4-fseg-svg fill" data-r3a="fillA" data-i="' + k + '" x="' + (X + k * SW) + '" y="' + YA + '" width="' + (SW - 2) + '" height="' + HB + '" rx="4"/>';
        if (k < b) h += '<rect class="r4-fseg-svg fill green moving" data-r3a="move" data-j="' + k + '" data-from-x="' + (X + k * SW) + '" data-to-x="' + (X + (a + k) * SW) + '" x="' + (X + k * SW) + '" y="' + YB + '" width="' + (SW - 2) + '" height="' + HB + '" rx="4"/>';
      }
      h += '<text class="r4-flab" x="' + (X + W + 8) + '" y="' + (YA + 24) + '">' + fracHTML(a, d, 'sm') + '</text>';
      h += '<text class="r4-flab" x="' + (X + W + 8) + '" y="' + (YB + 24) + '">' + fracHTML(b, d, 'sm') + '</text>';
      h += '</svg>';
      h += '<div class="r4-status" data-r3a="status">두 번째 막대의 <b>초록 조각</b>을 첫 번째 막대의 빈칸으로 옮겨 보세요! ([합치기 ▶])</div>';
      h += '<div class="r4-ctrl-row"><button type="button" class="r4-btn orange" data-r3a="merge">합치기 ▶</button><button type="button" class="r4-btn ghost" data-r3a="reset">되돌리기 ↺</button></div>';
      h += '<div class="r4-eq" data-r3a="eq">' + fracHTML(a, d, 'sm') + ' + ' + fracHTML(b, d, 'sm') + ' = <b>?</b></div>';
      h += '</div>';
      root.innerHTML = h;
      var wrap = root.querySelector('[data-r3a="wrap"]'), status = root.querySelector('[data-r3a="status"]'), eq = root.querySelector('[data-r3a="eq"]');
      function setMerged(m) {
        wrap.dataset.merged = m ? '1' : '0';
        root.querySelectorAll('[data-r3a="move"]').forEach(function (el) {
          var k = Number(el.getAttribute('data-j'));
          el.style.transitionDelay = (k * 140) + 'ms';
          if (m) el.style.transform = 'translate(0px,' + (YA - YB) + 'px)';
          else el.style.transform = 'translate(0px,0px)';
        });
        root.querySelectorAll('[data-r3a="segA"]').forEach(function (el) {
          var i = Number(el.getAttribute('data-i'));
          el.classList.toggle('merged', m && i >= a && i < a + b);
        });
        if (m) {
          status.innerHTML = '🍕 초록 조각 ' + b + '개가 모여서 첫 번째 막대의 ' + (a + 1) + '~' + (a + b) + '번째 칸을 채워요! 분모는 그대로 <b>' + d + '</b>, 분자만 ' + a + ' + ' + b + ' = <b>' + (a + b) + '</b>!';
          eq.innerHTML = fracHTML(a, d, 'sm') + ' + ' + fracHTML(b, d, 'sm') + ' = ' + fracHTML(a + b, d, 'sm') + (a + b > d ? ' = ' + fAns(a + b, d).txt.replace(/(\d+)\/(\d+)/, '') + '' : '');
        } else {
          status.innerHTML = '두 번째 막대의 <b>초록 조각</b>을 첫 번째 막대의 빈칸으로 옮겨 보세요! ([합치기 ▶])';
          eq.innerHTML = fracHTML(a, d, 'sm') + ' + ' + fracHTML(b, d, 'sm') + ' = <b>?</b>';
        }
      }
      root.querySelector('[data-r3a="merge"]').addEventListener('click', function () { setMerged(true); });
      root.querySelector('[data-r3a="reset"]').addEventListener('click', function () { setMerged(false); });
      root.querySelectorAll('[data-r3-preset]').forEach(function (b2) { b2.addEventListener('click', function () { cur = Number(b2.getAttribute('data-r3-preset')); draw(); }); });
    }
    draw();
  }

  /* ---------- 3단원 ② : ✂️ 받아내림 — 1을 d/d로 쪼개기 ---------- */
  var R3B_PRESETS = [{ d: 5, a: 3 }, { d: 4, a: 2 }, { d: 6, a: 4 }, { d: 8, a: 3 }];
  function cardR3b(root) {
    var cur = 0;
    function draw(phase) {
      phase = phase || 'whole';
      var p = R3B_PRESETS[cur], d = p.d, a = p.a;
      var X = 40, W = 400, SW = W / d, Y = 54, HB = 44;
      var h = '<div class="r4-preset-chips">' + R3B_PRESETS.map(function (q, i) { return '<button type="button" class="r4-chip' + (i === cur ? ' on' : '') + '" data-r3b-preset="' + i + '">1 − ' + q.a + '/' + q.d + '</button>'; }).join('') + '</div>';
      h += '<div class="r4-inter r4-borrow" data-r3b="wrap" data-phase="' + phase + '" data-d="' + d + '" data-a="' + a + '">';
      h += '<svg viewBox="0 0 560 165" class="r4-svg r4-borrow-svg" aria-label="1을 ' + d + '조각으로 쪼개기">';
      h += '<rect class="r4-whole" data-r3b="whole" x="' + X + '" y="' + Y + '" width="' + W + '" height="' + HB + '" rx="9"/>';
      for (var i = 0; i < d; i++) {
        h += '<rect class="r4-bseg" data-r3b="seg" data-i="' + i + '" x="' + (X + i * SW) + '" y="' + Y + '" width="' + (SW - 2) + '" height="' + HB + '" rx="5"/>';
      }
      h += '<text class="r4-flab" x="' + (X + W + 14) + '" y="' + (Y + 28) + '" data-r3b="lab">1</text>';
      h += '</svg>';
      h += '<div class="r4-status" data-r3b="status">' + (phase === 'whole' ? '전체 <b>1</b>을 한 덩어리로 그렸어요. [1 쪼개기 ▶]를 눌러 <b>1 = ' + d + '/' + d + '</b>를 확인해 보세요!' : phase === 'split' ? '쪼개졌어요! 1은 ' + d + '/' + d + '과 같아요. 이제 ' + a + '/' + d + '를 빼 볼까요?' : '🎉 1 = ' + d + '/' + d + ' → ' + d + '/' + d + ' − ' + a + '/' + d + ' = <b>' + (d - a) + '/' + d + '</b>! (남은 조각 ' + (d - a) + '개)') + '</div>';
      h += '<div class="r4-ctrl-row"><button type="button" class="r4-btn orange" data-r3b="split">1 쪼개기 ▶</button><button type="button" class="r4-btn orange" data-r3b="take">' + a + '/' + d + ' 빼기 ▶</button><button type="button" class="r4-btn ghost" data-r3b="reset">처음 ↺</button></div>';
      h += '<div class="r4-eq" data-r3b="eq">' + (phase === 'whole' ? '1 = <b>?</b>' : phase === 'split' ? '1 = <b>' + d + '/' + d + '</b> — 조각 ' + d + '개!' : '1 − ' + a + '/' + d + ' = ' + d + '/' + d + ' − ' + a + '/' + d + ' = <b>' + (d - a) + '/' + d + '</b>') + '</div>';
      h += '<div class="r4-tip-line">💡 대분수 받아내림: <b>' + d + ' 1/' + d + ' → ' + (d - 1) + ' ' + (d + 1) + '/' + d + '</b> 처럼 자연수는 1 줄고, 분자는 분모만큼(' + d + ') 커져요!</div>';
      h += '</div>';
      root.innerHTML = h;
      var wrap = root.querySelector('[data-r3b="wrap"]'), whole = root.querySelector('[data-r3b="whole"]');
      var segs = root.querySelectorAll('[data-r3b="seg"]');
      segs.forEach(function (s) {
        var i = Number(s.getAttribute('data-i'));
        if (phase === 'whole') { s.style.opacity = '0'; s.style.transform = 'scaleY(0.2)'; }
        else { s.style.opacity = '1'; s.style.transform = 'none'; s.style.transitionDelay = (i * 60) + 'ms'; }
        if (phase === 'taken') {
          if (i < a) { s.classList.add('gone'); s.style.transform = 'translate(0px, 34px)'; s.style.opacity = '.15'; }
          else s.classList.add('left');
        }
      });
      if (phase !== 'whole') { whole.style.opacity = '0'; }
      wrap.querySelector('[data-r3b="split"]').addEventListener('click', function () { if (wrap.dataset.phase === 'whole') draw('split'); });
      wrap.querySelector('[data-r3b="take"]').addEventListener('click', function () { var ph = wrap.dataset.phase; if (ph === 'whole') draw('split'); else if (ph === 'split') setTimeout(function () { draw('taken'); }, 120); });
      wrap.querySelector('[data-r3b="reset"]').addEventListener('click', function () { draw('whole'); });
      root.querySelectorAll('[data-r3b-preset]').forEach(function (b) { b.addEventListener('click', function () { cur = Number(b.getAttribute('data-r3b-preset')); draw('whole'); }); });
    }
    draw('whole');
  }

  /* ============================================================
     4단원 개념 카드 — 직접 만져 보는 도형 (Pointer Events)
     ============================================================ */

  /* ---------- 4-① : 📐 삼각형 세 각의 합 180° — 세 각을 직선 위로 모으기 (드래그) ---------- */
  function cardR4a(root) {
    var W = 560, H = 328, R = 68, BY = 286, BX = 280;
    var V = [
      { x: 240, y: 18, nm: 'ㄱ', col: '#f97316' },
      { x: 96, y: 198, nm: 'ㄴ', col: '#16a34a' },
      { x: 464, y: 198, nm: 'ㄷ', col: '#2563eb' }
    ];
    function normDeg(a) { a = ((a % 360) + 360) % 360; return a > 180 ? a - 360 : a; }
    var defs = [];
    for (var i = 0; i < 3; i++) {
      var P = V[(i + 1) % 3], Q = V[(i + 2) % 3], W0 = V[i];
      var a1 = Math.atan2(P.y - W0.y, P.x - W0.x) * 180 / Math.PI;
      var a2 = Math.atan2(Q.y - W0.y, Q.x - W0.x) * 180 / Math.PI;
      var diff = ((a1 - a2) % 360 + 360) % 360;
      var phi, theta;
      if (diff < 180) { phi = a1; theta = diff; } else { phi = a2; theta = 360 - diff; }
      phi = normDeg(phi);
      var th = theta * Math.PI / 180;
      var ex = (R * Math.cos(th)).toFixed(2), ey = (-R * Math.sin(th)).toFixed(2);
      var dpath = 'M 0 0 L ' + R + ' 0 A ' + R + ' ' + R + ' 0 0 0 ' + ex + ' ' + ey + ' Z';
      var lx = (R * 0.58 * Math.cos(th / 2)).toFixed(1), ly = (-R * 0.58 * Math.sin(th / 2)).toFixed(1);
      defs.push({ i: i, nm: W0.nm, col: W0.col, phi: phi, theta: theta, deg: 0, shown: false, d: dpath, lx: lx, ly: ly,
        st: { x: W0.x, y: W0.y, rot: phi }, tg: { x: BX, y: BY, rot: 0 }, p: 0, settled: false, token: 0 });
    }
    defs[0].deg = Math.round(defs[0].theta);
    defs[1].deg = Math.round(defs[1].theta);
    defs[2].deg = 180 - defs[0].deg - defs[1].deg;
    /* v5.7 — 세 각 조각을 같은 중심점(BX, BY)에 꼭짓점부터 차례로 붙여 반원(180°) 완성!
       각 조각의 시각 θ 만큼 시계방향으로 이어 붙여 rot_i = -(θ0+…+θ_{i-1}) (꼭짓점 하나에서 만남) */
    var cum = 0;
    for (var i2 = 0; i2 < 3; i2++) {
      defs[i2].tg = { x: BX, y: BY, rot: -(cum + (i2 ? 0.6 : 0)) };
      cum += defs[i2].theta;
    }
    var h = '<div class="cc-title"><span class="badge">4단원 개념 ①</span> 📐 삼각형 세 각의 합은 180° — 직접 모아 보기</div>';
    h += '<div class="r4-inter r4-tri180" data-r4a="wrap" data-state="idle" data-moved="0">';
    h += '<svg viewBox="0 0 ' + W + ' ' + H + '" class="r4-svg r4-tri180-svg" aria-label="삼각형의 세 각 조각을 직선 위로 모으기">';
    h += '<polygon class="r4-tri-outline" points="' + V.map(function (v) { return v.x + ',' + v.y; }).join(' ') + '"/>';
    for (var d0 = 0; d0 < 3; d0++) h += '<path class="r4-ghost" d="' + defs[d0].d + '" transform="translate(' + defs[d0].tg.x + ' ' + BY + ') rotate(' + defs[d0].tg.rot.toFixed(2) + ')"/>';
    h += '<line class="r4-baseline" x1="186" y1="' + BY + '" x2="374" y2="' + BY + '"/>';
    h += '<text class="r4-baseline-lab" x="280" y="' + (BY + 26) + '" text-anchor="middle" data-r4a="sum">직선 = 180°</text>';
    for (var j = 0; j < 3; j++) {
      var D = defs[j];
      h += '<g class="r4-wedge" data-w="' + j + '" data-p="0" data-settled="0" transform="translate(' + D.st.x + ' ' + D.st.y + ') rotate(' + D.st.rot.toFixed(2) + ')">' +
        '<path d="' + D.d + '" fill="' + D.col + '" stroke="' + D.col + '" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<text x="' + D.lx + '" y="' + D.ly + '" text-anchor="middle" dominant-baseline="central" class="r4-wedge-lab" data-r4a="wlab' + j + '" transform="rotate(' + (-D.st.rot).toFixed(2) + ' ' + D.lx + ' ' + D.ly + ')">' + D.nm + '</text></g>';
    }
    for (var t0 = 0; t0 < 3; t0++) h += '<text class="r4-vname" x="' + (V[t0].x + (t0 === 1 ? -22 : t0 === 2 ? 22 : 0)) + '" y="' + (V[t0].y + (t0 === 0 ? 48 : 24)) + '" text-anchor="middle">' + V[t0].nm + '</text>';
    h += '</svg>';
    h += '<div class="r4-ctrl-row" style="gap:6px;margin-bottom:6px">';
    for (var c0 = 0; c0 < 3; c0++) {
      h += '<button type="button" class="r4-btn" data-r4a="chk' + c0 + '" style="border:2px solid ' + defs[c0].col + ';background:#fff;color:#0b1930;padding:4px 10px;font-size:13px;font-weight:800">☐ ' + defs[c0].nm + '</button>';
    }
    h += '</div>';
    h += '<div class="r4-status" data-r4a="status">색깔 각을 <b>누르거나 체크하면 해당 각도</b>가 떠요! 조각을 끌어 아래 직선 위 한 점에 붙여 보세요! (또는 [모아보기 ▶])</div>';
    h += '<div class="r4-ctrl-row"><button type="button" class="r4-btn orange" data-r4a="moa">모아보기 ▶</button><button type="button" class="r4-btn ghost" data-r4a="reset">되돌리기 ↺</button></div>';
    h += '</div>';
    root.innerHTML = h;
    var wrap = root.querySelector('[data-r4a="wrap"]'), svg = wrap.querySelector('svg');
    var status = wrap.querySelector('[data-r4a="status"]');
    var sumEl = wrap.querySelector('[data-r4a="sum"]');
    var gs = wrap.querySelectorAll('.r4-wedge');
    function updateAngleLabels() {
      var parts = [], sum = 0;
      for (var k = 0; k < 3; k++) {
        var D = defs[k];
        var lab = wrap.querySelector('[data-r4a="wlab' + k + '"]');
        var btn = wrap.querySelector('[data-r4a="chk' + k + '"]');
        if (lab) lab.textContent = D.shown ? (D.deg + '°') : D.nm;
        if (btn) {
          btn.textContent = (D.shown ? '☑ ' + D.nm + ' ' + D.deg + '°' : '☐ ' + D.nm);
          btn.style.background = D.shown ? D.col : '#fff';
          btn.style.color = D.shown ? '#fff' : '#0b1930';
        }
        if (D.shown) { parts.push(D.deg + '°'); sum += D.deg; }
      }
      if (sumEl) sumEl.textContent = parts.length ? (parts.join(' + ') + ' = ' + sum + '°') : '직선 = 180°';
    }
    function setW(i, p) {
      var D = defs[i];
      var x = lerpN(D.st.x, D.tg.x, p), y = lerpN(D.st.y, D.tg.y, p), rot = lerpN(D.st.rot, D.tg.rot, p);
      gs[i].setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + rot.toFixed(2) + ')');
      gs[i].setAttribute('data-p', p <= 0.002 ? '0' : (p >= 0.998 ? '1' : p.toFixed(2)));
      var lab = wrap.querySelector('[data-r4a="wlab' + i + '"]');
      if (lab) lab.setAttribute('transform', 'rotate(' + (-rot).toFixed(2) + ' ' + D.lx + ' ' + D.ly + ')');
    }
    function refreshState() {
      var moved = 0; for (var k = 0; k < 3; k++) if (defs[k].settled) moved++;
      wrap.dataset.moved = String(moved);
      updateAngleLabels();
      if (moved >= 3) {
        wrap.dataset.state = 'moa';
        status.innerHTML = '🎉 ' + defs[0].deg + '° + ' + defs[1].deg + '° + ' + defs[2].deg + '° = <b>반듯한 반원 180°</b> 완성! 삼각형 세 각의 합은 언제나 <b>180°</b>예요!';
      } else {
        wrap.dataset.state = 'idle';
        status.innerHTML = '모은 각: <b>' + moved + ' / 3</b> — 색깔 버튼(ㄱ·ㄴ·ㄷ)을 눌러 각도를 확인하거나 조각을 끌어모아 보세요!';
      }
    }
    function animW(i, to, dur, done) {
      var D = defs[i]; var from = D.p, tok = ++D.token;
      animNum(from, to, dur, function (v) { if (D.token !== tok) return; D.p = Math.max(0, Math.min(1, v)); setW(i, D.p); }, function () {
        if (D.token !== tok) return; D.p = to; setW(i, to); D.settled = to >= 1; if (D.settled) D.shown = true; refreshState(); if (done) done();
      });
    }
    for (var ck = 0; ck < 3; ck++) {
      (function (idx) {
        var btn = wrap.querySelector('[data-r4a="chk' + idx + '"]');
        if (btn) btn.addEventListener('click', function () { defs[idx].shown = !defs[idx].shown; updateAngleLabels(); });
      })(ck);
    }
    Array.prototype.forEach.call(gs, function (g, idx) {
      var drag = null;
      g.addEventListener('pointerdown', function (e) {
        if (defs[idx].settled) { defs[idx].shown = !defs[idx].shown; updateAngleLabels(); return; }
        e.preventDefault();
        try { g.setPointerCapture(e.pointerId); } catch (err) {}
        var D = defs[idx];
        drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, p0: D.p };
        g.classList.add('dragging'); wrap.dataset.state = 'drag';
        D.token++;
      });
      g.addEventListener('pointermove', function (e) {
        if (!drag || drag.id !== e.pointerId) return;
        var rect = svg.getBoundingClientRect(); var sc = rect.width / W; if (!sc) return;
        var dx = (e.clientX - drag.sx) / sc, dy = (e.clientY - drag.sy) / sc;
        var D = defs[idx], vx = D.tg.x - D.st.x, vy = D.tg.y - D.st.y;
        var pp = drag.p0 + (dx * vx + dy * vy) / (vx * vx + vy * vy);
        D.p = Math.max(0, Math.min(1, pp));
        setW(idx, D.p);
        wrap.dataset.state = 'drag';
      });
      function end(e) {
        if (!drag || drag.id !== e.pointerId) return;
        drag = null; g.classList.remove('dragging');
        var D = defs[idx];
        if (D.p >= 0.55) animW(idx, 1, 260); else animW(idx, 0, 220);
      }
      g.addEventListener('pointerup', end);
      g.addEventListener('pointercancel', end);
    });
    wrap.querySelector('[data-r4a="moa"]').addEventListener('click', function () {
      for (var k = 0; k < 3; k++) (function (k2) { setTimeout(function () { animW(k2, 1, 420); }, k2 * 240); })(k);
    });
    wrap.querySelector('[data-r4a="reset"]').addEventListener('click', function () {
      for (var k = 0; k < 3; k++) (function (k2) { setTimeout(function () { defs[k2].settled = false; defs[k2].shown = false; animW(k2, 0, 300); }, (2 - k2) * 90); })(k);
    });
    refreshState();
  }

  /* ---------- 4-② : 📐 사각형 네 각의 합 360° — 대각선으로 쪼개기 (드래그/버튼) ---------- */
  function cardR4b(root) {
    var W = 560, H = 300;
    var Q = [{ x: 132, y: 56, nm: 'ㄱ' }, { x: 452, y: 44, nm: 'ㄴ' }, { x: 492, y: 206, nm: 'ㄷ' }, { x: 96, y: 226, nm: 'ㄹ' }];
    var A = Q[0], C = Q[2];
    var h = '<div class="cc-title"><span class="badge">4단원 개념 ②</span> ✂️ 사각형 네 각의 합은 360° — 대각선으로 쪼개기</div>';
    h += '<div class="r4-inter r4-quad360" data-r4b="wrap" data-cut="0">';
    h += '<svg viewBox="0 0 ' + W + ' ' + H + '" class="r4-svg r4-quad360-svg" aria-label="사각형을 대각선으로 삼각형 두 개로 쪼개기">';
    h += '<g class="r4-qtri t1" data-r4b="tri1" transform="translate(0 0)"><polygon points="' + Q[0].x + ',' + Q[0].y + ' ' + Q[1].x + ',' + Q[1].y + ' ' + Q[2].x + ',' + Q[2].y + '" fill="#fde68a" stroke="#0b1930" stroke-width="3.2"/><text class="r4-tri-lab" x="' + (Q[0].x + 140) + '" y="112">① 180°</text></g>';
    h += '<g class="r4-qtri t2" data-r4b="tri2" transform="translate(0 0)"><polygon points="' + Q[0].x + ',' + Q[0].y + ' ' + Q[2].x + ',' + Q[2].y + ' ' + Q[3].x + ',' + Q[3].y + '" fill="#bfdbfe" stroke="#0b1930" stroke-width="3.2"/><text class="r4-tri-lab" x="' + (Q[3].x + 108) + '" y="164">② 180°</text></g>';
    h += '<line class="r4-knife-line" data-r4b="knife" x1="' + A.x + '" y1="' + A.y + '" x2="' + A.x + '" y2="' + A.y + '"/>';
    h += '<circle class="r4-knife-handle" data-r4b="handle" cx="' + A.x + '" cy="' + A.y + '" r="14"/>';
    h += '<text class="r4-vname" x="' + (A.x - 24) + '" y="' + (A.y + 24) + '">' + Q[0].nm + '</text><text class="r4-vname" x="' + (Q[1].x + 18) + '" y="' + (Q[1].y + 4) + '">' + Q[1].nm + '</text><text class="r4-vname" x="' + (C.x + 6) + '" y="' + (C.y + 28) + '">' + Q[2].nm + '</text><text class="r4-vname" x="' + (Q[3].x - 22) + '" y="' + (Q[3].y + 4) + '">' + Q[3].nm + '</text>';
    h += '<text class="r4-formula360" data-r4b="formula" x="280" y="292" text-anchor="middle">180° + 180° = 360°</text>';
    h += '</svg>';
    h += '<div class="r4-status" data-r4b="status">주황 <b>칼 손잡이</b>를 꼭짓점 ㄷ 쪽으로 끌어 보세요! (또는 [대각선 긋기 ▶])</div>';
    h += '<div class="r4-ctrl-row"><button type="button" class="r4-btn orange" data-r4b="cut">대각선 긋기 ▶</button><button type="button" class="r4-btn ghost" data-r4b="reset">되돌리기 ↺</button></div>';
    h += '<div class="r4-tip-line">💡 대각선 하나가 사각형을 <b>삼각형 2개</b>로 쪼개요 → 180° × 2 = 360°! 5-1 6단원에서는 이 삼각형의 넓이를 <b>(밑변 × 높이) ÷ 2</b>로 구해요!</div>';
    h += '</div>';
    root.innerHTML = h;
    var wrap = root.querySelector('[data-r4b="wrap"]'), svg = wrap.querySelector('svg');
    var status = wrap.querySelector('[data-r4b="status"]');
    var knife = wrap.querySelector('[data-r4b="knife"]'), handle = wrap.querySelector('[data-r4b="handle"]');
    var t1 = wrap.querySelector('[data-r4b="tri1"]'), t2 = wrap.querySelector('[data-r4b="tri2"]');
    var curP = 0, token = 0;
    function setP(p) {
      curP = Math.max(0, Math.min(1, p));
      var x = lerpN(A.x, C.x, curP), y = lerpN(A.y, C.y, curP);
      knife.setAttribute('x2', x.toFixed(1)); knife.setAttribute('y2', y.toFixed(1));
      handle.setAttribute('cx', x.toFixed(1)); handle.setAttribute('cy', y.toFixed(1));
      wrap.dataset.p = curP.toFixed(2);
    }
    function setCut(on) {
      wrap.dataset.cut = on ? '1' : '0';
      t1.setAttribute('transform', on ? 'translate(-12 -9)' : 'translate(0 0)');
      t2.setAttribute('transform', on ? 'translate(12 9)' : 'translate(0 0)');
      if (on) {
        status.innerHTML = '✂️ 대각선이 사각형을 <b>삼각형 2개</b>로 쪼갰어요! 삼각형 하나의 각의 합은 180° → <b>180° + 180° = 360°</b>!';
      } else {
        status.innerHTML = '주황 <b>칼 손잡이</b>를 꼭짓점 ㄷ 쪽으로 끌어 보세요! (또는 [대각선 긋기 ▶])';
      }
    }
    function animP(to, dur, cb) {
      var from = curP, tok = ++token;
      animNum(from, to, dur, function (v) { if (token !== tok) return; setP(v); }, function () { if (token !== tok) return; setP(to); if (cb) cb(); });
    }
    var drag = null;
    function ptToP(e) {
      var ctm = svg.getScreenCTM(); if (!ctm) return curP;
      var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      var sp = pt.matrixTransform(ctm.inverse());
      var vx = C.x - A.x, vy = C.y - A.y;
      return ((sp.x - A.x) * vx + (sp.y - A.y) * vy) / (vx * vx + vy * vy);
    }
    handle.addEventListener('pointerdown', function (e) {
      e.preventDefault(); try { handle.setPointerCapture(e.pointerId); } catch (err) {}
      drag = { id: e.pointerId }; token++; wrap.dataset.cut = 'drag';
      if (curP >= 0.99) { setCut(false); }
      wrap.dataset.cut = 'drag';
    });
    handle.addEventListener('pointermove', function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      setP(ptToP(e)); wrap.dataset.cut = 'drag';
      if (curP >= 0.62) {
        var tok = ++token, from = curP;
        animNum(from, 1, 260, function (v) { if (token !== tok) return; setP(v); }, function () { if (token !== tok) return; drag = null; setCut(true); });
      }
    });
    function endDrag(e) {
      if (!drag || drag.id !== e.pointerId) return;
      drag = null;
      if (curP >= 0.6) animP(1, 200, function () { setCut(true); }); else animP(0, 220, function () { setCut(false); });
    }
    handle.addEventListener('pointerup', endDrag);
    handle.addEventListener('pointercancel', endDrag);
    wrap.querySelector('[data-r4b="cut"]').addEventListener('click', function () { animP(1, 480, function () { setCut(true); }); });
    wrap.querySelector('[data-r4b="reset"]').addEventListener('click', function () { setCut(false); animP(0, 320); });
    setP(0);
  }

  /* ---------- 4-③ : 📐 대각선 구조화 빌더 (꼭짓점 탭 → n−3 · n(n−3)÷2 · n−2) ---------- */
  function cardR4c(root) {
    var W = 560, H = 300, CX = 250, CY = 148, RAD = 100;
    var NAMES = { 4: '사각형', 5: '오각형', 6: '육각형', 7: '칠각형' };
    var st = { n: 4, sel: -1 };
    function pts(n) { var out = []; for (var i = 0; i < n; i++) { var a = (-90 + i * 360 / n) * Math.PI / 180; out.push({ x: CX + RAD * Math.cos(a), y: CY + RAD * Math.sin(a) }); } return out; }
    function draw() {
      var n = st.n, P = pts(n);
      var h = '<div class="r4-preset-chips">' + [4, 5, 6, 7].map(function (k) { return '<button type="button" class="r4-chip' + (k === st.n ? ' on' : '') + '" data-r4c="n" data-n="' + k + '">' + NAMES[k] + ' (' + k + ')</button>'; }).join('') + '</div>';
      h += '<div class="r4-inter r4-diagwrap" data-r4c="wrap" data-n="' + n + '" data-sel="' + st.sel + '" data-mode="idle" data-count="0">';
      h += '<svg viewBox="0 0 ' + W + ' ' + H + '" class="r4-svg r4-diag-svg" aria-label="' + NAMES[n] + '의 대각선 그어 보기">';
      h += '<polygon class="r4-poly" points="' + P.map(function (p) { return p.x.toFixed(1) + ',' + p.y.toFixed(1); }).join(' ') + '"/>';
      // 모든 대각선(희미한 점선 밑그림)
      for (var i = 0; i < n; i++) for (var j = i + 2; j < n; j++) {
        if (i === 0 && j === n - 1) continue; // 이웃한 꼭짓점 = 변
        h += '<line class="r4-diag" data-a="' + i + '" data-b="' + j + '" x1="' + P[i].x.toFixed(1) + '" y1="' + P[i].y.toFixed(1) + '" x2="' + P[j].x.toFixed(1) + '" y2="' + P[j].y.toFixed(1) + '" pathLength="1"/>';
      }
      for (var v = 0; v < n; v++) {
        var cls = 'r4-vtx';
        if (st.sel >= 0) {
          if (v === st.sel) cls += ' sel';
          else if (v === (st.sel + 1) % n || v === (st.sel + n - 1) % n) cls += ' nbr';
        }
        h += '<circle class="' + cls + '" data-r4c="vtx" data-i="' + v + '" cx="' + P[v].x.toFixed(1) + '" cy="' + P[v].y.toFixed(1) + '" r="16"/>';
        h += '<text class="r4-vtx-txt" x="' + P[v].x.toFixed(1) + '" y="' + (P[v].y + 4.5).toFixed(1) + '" text-anchor="middle">' + (v + 1) + '</text>';
      }
      h += '<g class="r4-vbadges" data-r4c="badges"></g>';
      h += '</svg>';
      var tri = n - 2, vcnt = n - 3, total = n * (n - 3) / 2, sum = (n - 2) * 180;
      h += '<div class="r4-diag-stats">' +
        '<div class="r4-dstat" data-role="stat-vertex"><span>한 꼭짓점의 대각선</span><b>변 수 − 3 = ' + n + ' − 3 = ' + vcnt + '개</b></div>' +
        '<div class="r4-dstat" data-role="stat-total"><span>전체 대각선</span><b>변 수 × (변 수 − 3) ÷ 2 = ' + n + ' × ' + vcnt + ' ÷ 2 = ' + total + '개</b></div>' +
        '<div class="r4-dstat" data-role="stat-tri"><span>쪼개지는 삼각형 · 내각의 합</span><b>변 수 − 2 = ' + tri + '개 → ' + tri + ' × 180° = ' + sum + '°</b></div>' +
        '</div>';
      h += '<div class="r4-status" data-r4c="status">' + (st.sel >= 0 ? '✏️ 꼭짓점 <b>' + (st.sel + 1) + '</b>에서 대각선을 그었어요! 자기 자신 + 양옆 이웃 2개(변이 됨)를 빼면 <b>' + n + ' − 3 = ' + vcnt + '개</b>!' : '꼭짓점을 <b>콕 눌러</b> 대각선을 그어 보세요! (또는 [대각선 그어 보기 ▶])') + '</div>';
      h += '<div class="r4-ctrl-row"><button type="button" class="r4-btn orange" data-r4c="vertex">대각선 그어 보기 ▶</button><button type="button" class="r4-btn orange" data-r4c="all">전체 대각선 보기 ▶</button><button type="button" class="r4-btn ghost" data-r4c="clear">지우기 ↺</button></div>';
      h += '<div class="r4-tip-line">💡 전체 대각선 = 변 수 × (변 수 − 3) ÷ 2 (양쪽 꼭짓점에서 <b>두 번</b> 세었으니까 ÷2!) · 사각형 대각선 1개 → <b>삼각형 2개</b>로 쪼개져요!</div>';
      h += '</div>';
      root.innerHTML = h;
      var wrap = root.querySelector('[data-r4c="wrap"]');
      var lines = wrap.querySelectorAll('.r4-diag');
      var badgeG = wrap.querySelector('[data-r4c="badges"]');
      function badgesHTML(sel) {
        if (sel < 0) return '';
        var bh = '';
        var sP = P[sel], outX = sP.x - CX, outY = sP.y - CY, olen = Math.sqrt(outX * outX + outY * outY) || 1;
        bh += '<rect class="r4-vbadge sel" x="' + (sP.x + outX / olen * 30 - 20).toFixed(1) + '" y="' + (sP.y + outY / olen * 30 - 11).toFixed(1) + '" width="40" height="22" rx="11"/><text class="r4-vbadge-txt" x="' + (sP.x + outX / olen * 30).toFixed(1) + '" y="' + (sP.y + outY / olen * 30 + 4).toFixed(1) + '" text-anchor="middle">나</text>';
        for (var s2 = 0; s2 < 2; s2++) {
          var ni = (sel + (s2 ? n - 1 : 1)) % n, nP = P[ni], ox = nP.x - CX, oy = nP.y - CY, ol = Math.sqrt(ox * ox + oy * oy) || 1;
          bh += '<rect class="r4-vbadge nbr" x="' + (nP.x + ox / ol * 32 - 26).toFixed(1) + '" y="' + (nP.y + oy / ol * 32 - 11).toFixed(1) + '" width="52" height="22" rx="11"/><text class="r4-vbadge-txt" x="' + (nP.x + ox / ol * 32).toFixed(1) + '" y="' + (nP.y + oy / ol * 32 + 4).toFixed(1) + '" text-anchor="middle">이웃=변</text>';
        }
        return bh;
      }
      function paint(sel, mode) {
        st.sel = sel;
        if (badgeG) badgeG.innerHTML = badgesHTML(sel);
        var on = 0;
        Array.prototype.forEach.call(lines, function (ln) {
          var a = Number(ln.getAttribute('data-a')), b = Number(ln.getAttribute('data-b'));
          var active = mode === 'all' ? true : (sel >= 0 && (a === sel || b === sel));
          ln.classList.toggle('on', !!active);
          ln.classList.toggle('allmode', mode === 'all');
          if (active) { on++; ln.classList.remove('draw'); }
        });
        if (mode === 'vertex') requestAnimationFrame(function () { Array.prototype.forEach.call(lines, function (ln, idx2) { if (ln.classList.contains('on')) { ln.style.transitionDelay = (idx2 * 70) + 'ms'; ln.classList.add('draw'); } }); });
        if (mode === 'all') requestAnimationFrame(function () { Array.prototype.forEach.call(lines, function (ln, idx2) { ln.style.transitionDelay = (idx2 * 45) + 'ms'; ln.classList.add('draw'); }); });
        wrap.dataset.sel = String(sel); wrap.dataset.mode = mode; wrap.dataset.count = String(on);
        var vtxs = wrap.querySelectorAll('.r4-vtx');
        Array.prototype.forEach.call(vtxs, function (c) {
          var v = Number(c.getAttribute('data-i'));
          c.classList.toggle('sel', sel >= 0 && v === sel);
          c.classList.toggle('nbr', sel >= 0 && (v === (sel + 1) % st.n || v === (sel + st.n - 1) % st.n));
        });
        var status = wrap.querySelector('[data-r4c="status"]');
        if (mode === 'all') status.innerHTML = '🌟 ' + NAMES[st.n] + '의 대각선을 <b>모두</b> 그었어요! ' + st.n + ' × ' + (st.n - 3) + ' ÷ 2 = <b>' + on + '개</b> (두 번 세었으니 ÷2!) · 삼각형 ' + (st.n - 2) + '개로 쪼개져요!';
        else if (sel >= 0) status.innerHTML = '✏️ 꼭짓점 <b>' + (sel + 1) + '</b>에서 대각선을 그었어요! 자기 자신 + 양옆 이웃 2개(변이 됨)를 빼면 <b>' + st.n + ' − 3 = ' + (st.n - 3) + '개</b>!';
      }
      wrap.querySelectorAll('[data-r4c="vtx"]').forEach(function (c) {
        c.addEventListener('click', function (e) { e.stopPropagation(); paint(Number(c.getAttribute('data-i')), 'vertex'); });
      });
      wrap.querySelector('[data-r4c="vertex"]').addEventListener('click', function () { paint(st.sel < 0 ? 0 : (st.sel + 1) % st.n, 'vertex'); });
      wrap.querySelector('[data-r4c="all"]').addEventListener('click', function () { for (var k = 0; k < st.n; k++) {} paint(-1, 'all'); });
      wrap.querySelector('[data-r4c="clear"]').addEventListener('click', function () { st.sel = -1; for (var k = 0; k < st.n; k++) {} wrap.dataset.mode = 'idle'; wrap.dataset.count = '0'; st.sel = -1; draw(); });
      root.querySelectorAll('[data-r4c="n"]').forEach(function (b) { b.addEventListener('click', function () { st.n = Number(b.getAttribute('data-n')); st.sel = -1; draw(); }); });
    }
    draw();
  }

  /* ---------- 4-④ : 🔍 도형 성질 탐험 (표시 켜고 끄기) ---------- */
  function _segUnit(p, q) { var dx = q.x - p.x, dy = q.y - p.y, L = Math.sqrt(dx * dx + dy * dy) || 1; return { x: dx / L, y: dy / L, L: L }; }
  function _tickAt(p, q, t, cnt) {
    var u = _segUnit(p, q), mx = p.x + (q.x - p.x) * t, my = p.y + (q.y - p.y) * t, px = -u.y, py = u.x, out = '';
    for (var k = 0; k < cnt; k++) {
      var off = (cnt === 1) ? 0 : (k === 0 ? -3.6 : 3.6);
      var cx = mx + u.x * off, cy = my + u.y * off;
      out += '<line class="r4-mark" data-mk="equal" x1="' + (cx - px * 7).toFixed(1) + '" y1="' + (cy - py * 7).toFixed(1) + '" x2="' + (cx + px * 7).toFixed(1) + '" y2="' + (cy + py * 7).toFixed(1) + '"/>';
    }
    return out;
  }
  function _arrowAt(p, q, t, cnt) {
    var u = _segUnit(p, q), mx = p.x + (q.x - p.x) * t, my = p.y + (q.y - p.y) * t, px = -u.y, py = u.x, out = '';
    for (var k = 0; k < cnt; k++) {
      var off = (cnt === 1) ? 0 : (k === 0 ? -5 : 5);
      var cx = mx + u.x * off, cy = my + u.y * off;
      out += '<path class="r4-mark" data-mk="parallel" d="M ' + (cx - u.x * 7 + px * 6).toFixed(1) + ' ' + (cy - u.y * 7 + py * 6).toFixed(1) + ' L ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' L ' + (cx - u.x * 7 - px * 6).toFixed(1) + ' ' + (cy - u.y * 7 - py * 6).toFixed(1) + '"/>';
    }
    return out;
  }
  function _rightAt(V, P, Q) {
    var up = _segUnit(V, P), uq = _segUnit(V, Q), S = 13;
    return '<path class="r4-mark" data-mk="right" d="M ' + (V.x + up.x * S).toFixed(1) + ' ' + (V.y + up.y * S).toFixed(1) + ' L ' + (V.x + up.x * S + uq.x * S).toFixed(1) + ' ' + (V.y + up.y * S + uq.y * S).toFixed(1) + ' L ' + (V.x + uq.x * S).toFixed(1) + ' ' + (V.y + uq.y * S).toFixed(1) + '"/>';
  }
  var R4D_SHAPES = {
    equi: { name: '정삼각형', pts: [{ x: 280, y: 34 }, { x: 150, y: 212 }, { x: 410, y: 212 }], ticks: [[0, 1], [1, 1], [2, 1]], arrows: [], right: [], diag: false,
      labels: [[280, 66, '60°'], [186, 196, '60°'], [374, 196, '60°']], text: ['세 변의 길이가 모두 같아요', '세 각의 크기도 모두 60°로 같아요'] },
    isos: { name: '이등변삼각형', pts: [{ x: 280, y: 34 }, { x: 120, y: 212 }, { x: 440, y: 212 }], ticks: [[0, 1], [2, 1]], arrows: [], right: [], diag: false,
      labels: [[280, 66, '꼭지각'], [170, 196, '밑각'], [390, 196, '밑각']], text: ['두 변의 길이가 같아요 (같은 표시 |)', '그 두 변 앞의 밑각 두 개도 크기가 같아요', '꼭지각 + 밑각 + 밑각 = 180°'] },
    rect: { name: '직사각형', pts: [{ x: 140, y: 48 }, { x: 420, y: 48 }, { x: 420, y: 208 }, { x: 140, y: 208 }], ticks: [[0, 1], [2, 1], [1, 2], [3, 2]], arrows: [[0, 1], [2, 1], [1, 2], [3, 2]], right: [0, 1, 2, 3], diag: false,
      labels: [], text: ['네 각이 모두 직각(90°)이에요 (∟ 표시)', '마주 보는 두 변의 길이가 같아요 (| 표시 · 1개끼리/2개끼리)', '마주 보는 두 변이 각각 평행해요 (▶ 표시)'] },
    square: { name: '정사각형', pts: [{ x: 195, y: 38 }, { x: 365, y: 38 }, { x: 365, y: 208 }, { x: 195, y: 208 }], ticks: [[0, 1], [1, 1], [2, 1], [3, 1]], arrows: [[0, 1], [2, 1], [1, 1], [3, 1]], right: [0, 1, 2, 3], diag: false,
      labels: [], text: ['네 각이 모두 직각이에요', '네 변의 길이가 모두 같아요', '두 쌍의 대변이 각각 평행해요'] },
    para: { name: '평행사변형', pts: [{ x: 172, y: 46 }, { x: 422, y: 46 }, { x: 352, y: 206 }, { x: 102, y: 206 }], ticks: [[0, 1], [2, 1], [1, 2], [3, 2]], arrows: [[0, 1], [2, 1], [1, 2], [3, 2]], right: [], diag: false,
      labels: [], text: ['두 쌍의 대변이 각각 서로 평행해요', '마주 보는 두 각의 크기가 서로 같아요', '이웃한 두 각의 합은 180°예요'] },
    trap: { name: '사다리꼴', pts: [{ x: 190, y: 46 }, { x: 392, y: 46 }, { x: 470, y: 206 }, { x: 112, y: 206 }], ticks: [], arrows: [[0, 1], [2, 1]], right: [], diag: false,
      labels: [], text: ['한 쌍의 대변만 서로 평행해요 (▶ 표시)', '평행한 두 변은 윗변과 아랫변이에요', '네 각의 합은 360°예요'] },
    rhom: { name: '마름모', pts: [{ x: 280, y: 28 }, { x: 422, y: 132 }, { x: 280, y: 236 }, { x: 138, y: 132 }], ticks: [[0, 1], [1, 1], [2, 1], [3, 1]], arrows: [], right: [], diag: true,
      labels: [], text: ['네 변의 길이가 모두 같아요', '두 대각선은 서로 수직으로 만나요 (∟)', '마주 보는 각의 크기가 서로 같아요'] }
  };
  function cardR4d(root) {
    var st = { shape: 'rect', marks: { equal: true, parallel: true, right: true } };
    function draw() {
      var S = R4D_SHAPES[st.shape], pts = S.pts, n = pts.length;
      var h = '<div class="r4-preset-chips">' + Object.keys(R4D_SHAPES).map(function (k) { return '<button type="button" class="r4-chip' + (k === st.shape ? ' on' : '') + '" data-r4d="shape" data-shape="' + k + '">' + R4D_SHAPES[k].name + '</button>'; }).join('') + '</div>';
      h += '<div class="r4-inter r4-shapewrap" data-r4d="wrap" data-shape="' + st.shape + '" data-equal="' + (st.marks.equal ? 1 : 0) + '" data-parallel="' + (st.marks.parallel ? 1 : 0) + '" data-right="' + (st.marks.right ? 1 : 0) + '">';
      h += '<svg viewBox="0 0 560 260" class="r4-svg r4-shape-svg" aria-label="' + S.name + '의 성질">';
      h += '<polygon class="r4-poly" points="' + pts.map(function (p) { return p.x + ',' + p.y; }).join(' ') + '"/>';
      if (S.diag) h += '<line class="r4-diag on allmode draw" x1="' + pts[0].x + '" y1="' + pts[0].y + '" x2="' + pts[2].x + '" y2="' + pts[2].y + '"/><line class="r4-diag on allmode draw" x1="' + pts[1].x + '" y1="' + pts[1].y + '" x2="' + pts[3].x + '" y2="' + pts[3].y + '"/>' + _rightAt({ x: 280, y: 132 }, pts[0], pts[1]);
      for (var i = 0; i < n; i++) {
        var p = pts[i], q = pts[(i + 1) % n], tk = 0, tkList = S.ticks || [];
        for (var a = 0; a < tkList.length; a++) if (tkList[a][0] === i) tk = tkList[a][1];
        if (tk) h += _tickAt(p, q, 0.5, tk);
        var ar = 0, arList = S.arrows || [];
        for (var b = 0; b < arList.length; b++) if (arList[b][0] === i) ar = arList[b][1];
        if (ar) h += _arrowAt(p, q, 0.38, ar);
      }
      (S.right || []).forEach(function (vi) { h += _rightAt(pts[vi], pts[(vi + 1) % n], pts[(vi + n - 1) % n]); });
      (S.labels || []).forEach(function (lb) { h += '<text class="r4-ang" x="' + lb[0] + '" y="' + lb[1] + '" text-anchor="middle">' + lb[2] + '</text>'; });
      h += '</svg>';
      h += '<div class="r4-ctrl-row"><button type="button" class="r4-chip toggle' + (st.marks.equal ? ' on' : '') + '" data-r4d="mark" data-mk="equal">📏 같은 변 표시</button><button type="button" class="r4-chip toggle' + (st.marks.parallel ? ' on' : '') + '" data-r4d="mark" data-mk="parallel">▶ 평행 표시</button><button type="button" class="r4-chip toggle' + (st.marks.right ? ' on' : '') + '" data-r4d="mark" data-mk="right">∟ 직각 표시</button></div>';
      h += '<div class="r4-status" data-r4d="status"><b>' + S.name + '</b> — ' + S.text.join(' · ') + '</div>';
      h += '</div>';
      root.innerHTML = h;
      var wrap = root.querySelector('[data-r4d="wrap"]');
      function applyMarks() {
        wrap.dataset.equal = st.marks.equal ? '1' : '0'; wrap.dataset.parallel = st.marks.parallel ? '1' : '0'; wrap.dataset.right = st.marks.right ? '1' : '0';
        wrap.querySelectorAll('.r4-mark').forEach(function (m) { var k = m.getAttribute('data-mk'); m.classList.toggle('hide', !st.marks[k]); });
      }
      wrap.querySelectorAll('[data-r4d="mark"]').forEach(function (b) {
        b.addEventListener('click', function () { var k = b.getAttribute('data-mk'); st.marks[k] = !st.marks[k]; draw(); });
      });
      root.querySelectorAll('[data-r4d="shape"]').forEach(function (b) { b.addEventListener('click', function () { st.shape = b.getAttribute('data-shape'); draw(); }); });
      applyMarks();
    }
    draw();
  }

  /* ============================================================
     5단원 개념 카드 — 소수의 덧셈과 뺄셈 (Pointer Events · 오프라인)
     ① 소수점 자리 줄 맞추기 샌드박스 (드래그로 소수점 정렬 → 결과)
     ② 0.1 블록 모으기/빼기 (10개면 1!)
     ============================================================ */
  var R5A_PRESETS = [
    { a: 40, b: 70, op: '+' },
    { a: 125, b: 40, op: '+' },
    { a: 60, b: 35, op: '+' },
    { a: 130, b: 60, op: '-' },
    { a: 120, b: 45, op: '-' }
  ];
  function cardR5a(root) {
    var cur = 0;
    var W = 560, H = 258;
    var X0 = 178, XD = 222, X1 = 268, X2 = 330;
    var YA = 84, YB = 146, YR = 216, LINE = 180;
    var MIS = X1 - XD;   /* 46 — 소수점 한 칸 어긋남 */
    function colX(d) { return d === 1 ? X1 : X2; }
    function placesOf(H) { return (H % 10 === 0) ? 1 : 2; }
    function fmtPad(H, maxP) { return maxP === 2 ? decS(H, 2) : decNat(H); }

    function draw() {
      var pr = R5A_PRESETS[cur];
      var pa = placesOf(pr.a), pb = placesOf(pr.b), maxP = Math.max(pa, pb);
      var ansH = pr.op === '+' ? pr.a + pr.b : pr.a - pr.b;
      var sA = decNat(pr.a), sB = decNat(pr.b);
      function tilesFor(s, places, y) {
        var out = '', ds = [];
        for (var i = 0; i < s.length; i++) {
          var ch = s.charAt(i);
          if (ch === '.') { out += '<circle class="r5-dot" cx="' + XD + '" cy="' + (y + 13) + '" r="5.5"/>'; }
          else { ds.push(ch); }
        }
        /* 정수부 마지막 자리 = 일의 자리(X0), 소수부는 X1, X2 */
        var intLen = s.indexOf('.') < 0 ? s.length : s.indexOf('.');
        for (var k = 0; k < ds.length; k++) { /* placeholder */ }
        var idx = 0;
        var ii = 0;
        for (var j = 0; j < s.length; j++) {
          var c2 = s.charAt(j);
          if (c2 === '.') { continue; }
          if (j < intLen) {
            var off = intLen - 1 - j; /* 0 = 일의 자리 */
            var cx = X0 - off * 54;
            out += '<rect class="r5-tile" x="' + (cx - 19) + '" y="' + (y - 19) + '" width="38" height="38" rx="10"/><text class="r5-digit" x="' + cx + '" y="' + (y + 8) + '" text-anchor="middle">' + c2 + '</text>';
          } else {
            var dIdx = j - intLen; /* 1 → 첫째 자리, 2 → 둘째 자리 */
            var cx2 = colX(dIdx);
            out += '<rect class="r5-tile" x="' + (cx2 - 19) + '" y="' + (y - 19) + '" width="38" height="38" rx="10"/><text class="r5-digit" x="' + cx2 + '" y="' + (y + 8) + '" text-anchor="middle">' + c2 + '</text>';
          }
        }
        return out;
      }
      function padTile(places, y) {
        if (places >= maxP) return '';
        var cx = colX(maxP);
        return '<g class="r5-pad"><rect class="r5-tile pad" x="' + (cx - 19) + '" y="' + (y - 19) + '" width="38" height="38" rx="10"/><text class="r5-digit" x="' + cx + '" y="' + (y + 8) + '" text-anchor="middle">0</text></g>';
      }

      var h = '<div class="r4-preset-chips">' + R5A_PRESETS.map(function (p, i) { return '<button type="button" class="r4-chip' + (i === cur ? ' on' : '') + '" data-r5a="preset" data-i="' + i + '">' + decNat(p.a) + ' ' + p.op + ' ' + decNat(p.b) + '</button>'; }).join('') + '</div>';
      h += '<div class="r4-inter r5-alignwrap" data-r5="wrap" data-aligned="0" data-dx="' + MIS + '" data-preset="' + cur + '">';
      h += '<svg viewBox="0 0 ' + W + ' ' + H + '" class="r4-svg r4-tri180-svg" aria-label="소수점 자리 줄 맞추기 샌드박스">';
      h += '<text class="r5-colhead" x="' + X0 + '" y="24" text-anchor="middle">일의 자리</text>';
      h += '<text class="r5-colhead" x="' + XD + '" y="24" text-anchor="middle">·</text>';
      h += '<text class="r5-colhead" x="' + X1 + '" y="24" text-anchor="middle">첫째 자리</text>';
      h += '<text class="r5-colhead" x="' + X2 + '" y="24" text-anchor="middle">둘째 자리</text>';
      h += '<line class="r5-guide" x1="' + XD + '" y1="36" x2="' + XD + '" y2="' + (LINE - 4) + '"/>';
      h += tilesFor(sA, pa, YA) + padTile(pa, YA);
      h += '<text class="r5-op" x="138" y="' + (YB + 4) + '" text-anchor="middle">' + (pr.op === '+' ? '+' : '−') + '</text>';
      h += '<g class="r5-brow" data-r5="brow" style="cursor:grab" transform="translate(' + MIS + ',0)">' + tilesFor(sB, pb, YB) + padTile(pb, YB) + '</g>';
      h += '<line x1="140" y1="' + LINE + '" x2="372" y2="' + LINE + '" stroke="#0b1930" stroke-width="4" stroke-linecap="round"/>';
      h += '<g class="r5-resrow" data-r5="result">' + tilesFor(fmtPad(ansH, maxP), maxP, YR).replace(/class="r5-tile"/g, 'class="r5-tile ans"') + '</g>';
      h += '</svg>';
      h += '<div class="r4-status" data-r5="status">소수점이 서로 어긋나 있어요! 아래 숫자 줄을 좌우로 <b>끌어서</b> 소수점을 맞춰 보세요. (또는 [줄 맞추기 ▶])</div>';
      h += '<div class="r4-ctrl-row"><button type="button" class="r4-btn orange" data-r5="align">줄 맞추기 ▶</button><button type="button" class="r4-btn ghost" data-r5="reset">되돌리기 ↺</button></div>';
      var padTip = (pa < maxP || pb < maxP) ? ('자릿수가 다르면 빈자리에 <b>0을 채워</b> 계산해요. (' + (pa < maxP ? decNat(pr.a) + ' → ' + fmtPad(pr.a, maxP) : decNat(pr.b) + ' → ' + fmtPad(pr.b, maxP)) + ')') : '소수점끼리 세로로 딱 맞춰요! 같은 자리끼리 더하고 빼요.';
      h += '<div class="r4-tip-line">💡 ' + padTip + '</div>';
      h += '</div>';
      root.innerHTML = h;

      var wrap = root.querySelector('[data-r5="wrap"]'), svg = wrap.querySelector('svg');
      var brow = wrap.querySelector('[data-r5="brow"]'), status = wrap.querySelector('[data-r5="status"]');
      var dxNow = MIS, token = 0, drag = null;
      function setDx(d) {
        dxNow = Math.max(0, Math.min(70, d));
        brow.setAttribute('transform', 'translate(' + dxNow.toFixed(1) + ',0)');
        wrap.dataset.dx = dxNow.toFixed(1);
      }
      function statusAligned() {
        var padNote = (pa < maxP || pb < maxP) ? ('자릿수가 다른 수에는 <b>0을 채워</b> ' + (pa < maxP ? decNat(pr.a) + ' → ' + fmtPad(pr.a, maxP) : decNat(pr.b) + ' → ' + fmtPad(pr.b, maxP)) + '! ') : '';
        status.innerHTML = '✅ 소수점끼리 세로로 줄을 맞췄어요! ' + padNote + '<b>' + fmtPad(pr.a, maxP) + ' ' + (pr.op === '+' ? '+' : '−') + ' ' + fmtPad(pr.b, maxP) + ' = ' + fmtPad(ansH, maxP) + '</b>' + (pr.op === '-' ? ' (받아내림에 주의!)' : (ansH >= 100 ? ' (받아올림!)' : ''));
      }
      function statusIdle() {
        status.innerHTML = '소수점이 서로 어긋나 있어요! 아래 숫자 줄을 좌우로 <b>끌어서</b> 소수점을 맞춰 보세요. (또는 [줄 맞추기 ▶])';
      }
      function setAligned(on) {
        wrap.dataset.aligned = on ? '1' : '0';
        if (on) statusAligned(); else statusIdle();
      }
      function animateTo(to, dur, done) {
        var from = dxNow, tok = ++token;
        animNum(from, to, dur || 340, function (v) { if (token !== tok) return; setDx(v); }, function () { if (token !== tok) return; setDx(to); if (done) done(); });
      }
      function align() { setAligned(false); animateTo(0, 380, function () { setAligned(true); }); }
      function reset() { setAligned(false); animateTo(MIS, 320); }
      brow.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        try { brow.setPointerCapture(e.pointerId); } catch (err) {}
        drag = { id: e.pointerId, sx: e.clientX, d0: dxNow }; token++;
        brow.classList.add('dragging');
        wrap.dataset.aligned = '0'; statusIdle();
      });
      brow.addEventListener('pointermove', function (e) {
        if (!drag || drag.id !== e.pointerId) return;
        var rect = svg.getBoundingClientRect(); var sc = rect.width / W; if (!sc) return;
        setDx(drag.d0 + (e.clientX - drag.sx) / sc);
      });
      function endDrag(e) {
        if (!drag || drag.id !== e.pointerId) return;
        drag = null; brow.classList.remove('dragging');
        if (dxNow <= 24) animateTo(0, 220, function () { setAligned(true); });
        else animateTo(MIS, 240, function () { setAligned(false); });
      }
      brow.addEventListener('pointerup', endDrag);
      brow.addEventListener('pointercancel', endDrag);
      wrap.querySelector('[data-r5="align"]').addEventListener('click', align);
      wrap.querySelector('[data-r5="reset"]').addEventListener('click', reset);
      root.querySelectorAll('[data-r5a="preset"]').forEach(function (b) { b.addEventListener('click', function () { cur = Number(b.getAttribute('data-i')); draw(); }); });
      setDx(MIS);
    }
    draw();
  }

  var R5B_PRESETS = [
    { a: 4, b: 7, op: '+' },
    { a: 8, b: 5, op: '+' },
    { a: 13, b: 6, op: '-' },
    { a: 12, b: 8, op: '-' }
  ];
  function cardR5b(root) {
    var cur = 0;
    var W = 560, H = 200, X0 = 36, STEP = 26, YA = 30, YB = 100, RW = 18, RH = 34;
    function draw() {
      var pr = R5B_PRESETS[cur], a = pr.a, b = pr.b;
      var ans10 = (pr.op === '+') ? (a + b) : (a - b);
      var ansH = ans10 * 10;
      var h = '<div class="r4-preset-chips">' + R5B_PRESETS.map(function (p, i) { return '<button type="button" class="r4-chip' + (i === cur ? ' on' : '') + '" data-r5b="preset" data-i="' + i + '">' + decS(p.a, 1) + ' ' + p.op + ' ' + decS(p.b, 1) + '</button>'; }).join('') + '</div>';
      h += '<div class="r4-inter r5b-wrap" data-r5b="wrap" data-state="idle" data-preset="' + cur + '">';
      h += '<svg viewBox="0 0 ' + W + ' ' + H + '" class="r4-svg r4-tri180-svg" aria-label="0.1 블록을 모아서 더하고 빼기">';
      for (var i = 0; i < a; i++) h += '<rect class="r5b-rod a" data-r5b="roda" data-i="' + i + '" x="' + (X0 + i * STEP) + '" y="' + YA + '" width="' + RW + '" height="' + RH + '" rx="5"/>';
      for (var j = 0; j < b; j++) h += '<rect class="r5b-rod b" data-r5b="rodb" data-i="' + j + '" x="' + (X0 + j * STEP) + '" y="' + YB + '" width="' + RW + '" height="' + RH + '" rx="5"/>';
      if (pr.op === '+') {
        h += '<rect class="r5b-group" data-r5b="group" x="' + (X0 - 6) + '" y="' + (YA - 6) + '" width="' + (10 * STEP - (STEP - RW) + 12) + '" height="' + (RH + 12) + '" rx="10" fill="rgba(22,163,74,.08)" stroke="#16a34a" stroke-width="3" stroke-dasharray="8 5" style="opacity:0;transition:opacity .3s"/>';
        h += '<text class="r5b-glab" data-r5b="glab" x="' + (X0 + (10 * STEP - (STEP - RW)) / 2) + '" y="' + (YA - 12) + '" text-anchor="middle" style="opacity:0;transition:opacity .3s">0.1이 10개 = 1</text>';
      }
      h += '<text class="r5b-label" x="408" y="' + (YA + 23) + '">A = ' + decS(a, 1) + ' (0.1이 ' + a + '개)</text>';
      h += '<text class="r5b-label" x="408" y="' + (YB + 23) + '">B = ' + decS(b, 1) + ' (0.1이 ' + b + '개)</text>';
      h += '</svg>';
      h += '<div class="r4-status" data-r5b="status">0.1 막대 블록이에요. [' + (pr.op === '+' ? '합치기 ▶' : '빼기 ▶') + ']를 눌러 두 줄을 한 줄로 ' + (pr.op === '+' ? '모아 보세요!' : '빼 보세요!') + '</div>';
      h += '<div class="r4-ctrl-row"><button type="button" class="r4-btn orange" data-r5b="go">' + (pr.op === '+' ? '합치기 ▶' : '빼기 ▶') + '</button><button type="button" class="r4-btn ghost" data-r5b="reset">되돌리기 ↺</button></div>';
      h += '<div class="r4-tip-line">💡 0.1이 <b>10개 모이면 1</b>이에요! 0.01도 10개 모이면 0.1이 돼요.</div>';
      h += '</div>';
      root.innerHTML = h;

      var wrap = root.querySelector('[data-r5b="wrap"]'), status = wrap.querySelector('[data-r5b="status"]');
      var rodsA = wrap.querySelectorAll('[data-r5b="roda"]'), rodsB = wrap.querySelectorAll('[data-r5b="rodb"]');
      var group = wrap.querySelector('[data-r5b="group"]'), glab = wrap.querySelector('[data-r5b="glab"]');
      function setState(st) { wrap.dataset.state = st; }
      function go() {
        setState('done');
        if (pr.op === '+') {
          Array.prototype.forEach.call(rodsB, function (r, j) { r.style.transform = 'translate(' + (a * STEP) + 'px,' + (YA - YB) + 'px)'; });
          var total = a + b;
          setTimeout(function () {
            if (total >= 10) { if (group) group.style.opacity = '1'; if (glab) glab.style.opacity = '1'; }
          }, 420);
          status.innerHTML = total >= 10
            ? '0.1이 ' + a + '개 + ' + b + '개 = <b>' + total + '개</b> → 10개를 묶으면 <b>1</b>, 남은 ' + (total - 10) + '개는 0.1 → <b>' + decS(ans10, 1) + '</b>!'
            : '0.1이 ' + a + '개 + ' + b + '개 = <b>' + total + '개</b> → <b>' + decS(ans10, 1) + '</b>!';
        } else {
          Array.prototype.forEach.call(rodsB, function (r) { r.style.transform = 'translate(62px,' + (YB - YA) + 'px)'; r.style.opacity = '0.18'; });
          Array.prototype.forEach.call(rodsA, function (r, i) { if (i < a - b) setTimeout(function () { r.classList.add('left'); }, 380); });
          status.innerHTML = '0.1이 ' + a + '개 중에서 ' + b + '개를 빼면 <b>' + (a - b) + '개</b> → <b>' + decS(ans10, 1) + '</b>! (0.1이 10개면 1이에요)';
        }
      }
      function reset() {
        setState('idle');
        Array.prototype.forEach.call(rodsB, function (r) { r.style.transform = ''; r.style.opacity = ''; });
        Array.prototype.forEach.call(rodsA, function (r) { r.classList.remove('left'); });
        if (group) group.style.opacity = '0'; if (glab) glab.style.opacity = '0';
        status.innerHTML = '0.1 막대 블록이에요. [' + (pr.op === '+' ? '합치기 ▶' : '빼기 ▶') + ']를 눌러 두 줄을 한 줄로 ' + (pr.op === '+' ? '모아 보세요!' : '빼 보세요!') + '';
      }
      wrap.querySelector('[data-r5b="go"]').addEventListener('click', go);
      wrap.querySelector('[data-r5b="reset"]').addEventListener('click', reset);
      root.querySelectorAll('[data-r5b="preset"]').forEach(function (b2) { b2.addEventListener('click', function () { cur = Number(b2.getAttribute('data-i')); draw(); }); });
    }
    draw();
  }

  /* ============================================================
     CSS (한 번만 주입) + exports
     ============================================================ */
  var CSS = [
    '.r4-bridge-row{display:flex;justify-content:center;align-items:center;gap:6px;margin-bottom:5px;flex-wrap:wrap;}',
    '.r4-bridge-chip{display:inline-block;background:linear-gradient(180deg,#38bdf8,#2563eb);color:#fff;font-weight:900;font-size:12.5px;padding:2px 10px;border-radius:999px;border:2px solid #93c5fd;box-shadow:0 2px 0 #1e40af;white-space:nowrap;}',
    '.r4-bridge-to{font-size:12px;font-weight:900;color:#1d4ed8;background:#eff6ff;border:1.5px solid #bfdbfe;border-radius:999px;padding:1px 8px;white-space:nowrap;}',
    '.r4-big-calc{font-size:30px;font-weight:900;color:#0b1930;letter-spacing:1px;display:inline-block;margin:4px 0;}',
    '.r4-big-frac{font-size:26px;display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;}',
    '.r4-expr{display:inline-flex;align-items:center;gap:2px;white-space:nowrap;}',
    '.r4-seq{display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap;margin:8px 0;font-size:24px;font-weight:900;}',
    '.r4-seq-cell{min-width:52px;padding:4px 8px;border:2.5px solid #94a3b8;border-radius:12px;background:#fff;text-align:center;color:#0b1930;}',
    '.r4-seq-cell.r4-blank{border-color:#ff6a00;border-style:dashed;color:#c2410c;background:#fff7ed;}',
    '.r4-seq-arr{color:#94a3b8;font-size:18px;}',
    '.r4-tbl{border-collapse:collapse;margin:6px auto;font-weight:900;}',
    '.r4-tbl th{background:#132645;color:#ffd76a;padding:3px 12px;border:2px solid #0b1930;font-size:16px;}',
    '.r4-tbl td{border:2px solid #94a3b8;background:#fff;padding:3px 12px;min-width:38px;text-align:center;font-size:18px;color:#0b1930;}',
    '.r4-cycle{font-size:30px;letter-spacing:6px;text-align:center;margin:4px 0;}',
    '.r4-svg{width:100%;max-width:560px;height:auto;display:block;margin:0 auto;}',
    '.derby-fig .r4-svg,.derby-qtext .r4-svg{max-height:190px;width:auto;max-width:100%;}',
    '.sol-dock-body .r4-svg{max-height:210px;width:auto;max-width:100%;}',
    '.r4-ang{font-size:17px;font-weight:900;fill:#0b1930;}',
    '.r4-split-vis{max-width:300px;margin:4px auto 0;}',
    /* static card 1 */
    '.r4-viz2{display:flex;gap:14px;align-items:center;flex-wrap:wrap;justify-content:center;}',
    '.r4-col-mul pre{margin:0;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-variant-numeric:tabular-nums;font-feature-settings:"tnum" 1;letter-spacing:0;font-size:24px;font-weight:900;line-height:1.35;color:#0b1930;background:#fff7ed;border:2.5px solid #fdba74;border-radius:14px;padding:8px 16px;white-space:pre;}',
    '.r4-col-rule{display:flex;flex-direction:column;gap:6px;}',
    '.r4-rule-card{display:flex;flex-direction:column;background:#fff;border:2px solid #e2e8f0;border-radius:12px;padding:5px 12px;font-weight:900;color:#0b1930;font-size:15px;}',
    '.r4-rule-card span{color:#c2410c;font-size:17px;}',
    '.r4-checkbox{background:#fff7ed;border-color:#fdba74;text-align:center;}',
    '.r4-check-title{font-size:17px;font-weight:900;color:#9a3412;margin-bottom:4px;}',
    '.r4-check-eq{font-size:22px;font-weight:900;color:#0b1930;display:flex;justify-content:center;align-items:center;gap:6px;flex-wrap:wrap;}',
    '.r4-cb{padding:2px 10px;border-radius:10px;background:#dbeafe;border:2px solid #60a5fa;color:#1e3a8a;}',
    '.r4-cb.red{background:#fee2e2;border-color:#f87171;color:#991b1b;}',
    '.r4-cb.green{background:#dcfce7;border-color:#4ade80;color:#166534;}',
    '.r4-check-ex{font-size:16px;font-weight:800;color:#0b1930;margin-top:6px;}',
    /* interactive common */
    '.r4-inter{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;}',
    '.r4-preset-chips{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 6px;}',
    '.r4-chip{padding:5px 12px;border-radius:999px;font-weight:900;font-size:13.5px;border:2px solid #cbd5e1;background:#fff;color:#0b1930;cursor:pointer;font-family:inherit;box-shadow:0 2px 0 #e2e8f0;touch-action:manipulation;}',
    '.r4-chip.on{background:linear-gradient(180deg,#ff9a3d,#ff6a00);color:#fff;border-color:#b84a00;box-shadow:0 2px 0 #b84a00;}',
    '.r4-btn{padding:7px 18px;border-radius:12px;font-weight:900;font-size:15px;font-family:inherit;cursor:pointer;border:2.5px solid #b84a00;touch-action:manipulation;min-height:44px;}',
    '.r4-btn.orange{background:linear-gradient(180deg,#ff9a3d,#ff6a00);color:#fff;box-shadow:0 3px 0 #b84a00;}',
    '.r4-btn.ghost{background:#f1f5f9;color:#0b1930;border-color:#cbd5e1;box-shadow:0 3px 0 #cbd5e1;}',
    '.r4-btn:active{transform:translateY(2px);}',
    '.r4-status{margin-top:6px;font-size:15px;font-weight:800;color:#0b1930;background:#eff6ff;border:2px solid #bfdbfe;border-radius:12px;padding:6px 10px;text-align:left;line-height:1.45;}',
    '.r4-ctrl-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:6px;}',
    '.r4-eq{text-align:center;font-size:21px;font-weight:900;color:#0b1930;display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;padding:4px 0;}',
    '.r4-tip-line{margin-top:6px;font-size:13.5px;font-weight:800;color:#7c2d12;background:#fff7ed;border:2px dashed #fdba74;border-radius:12px;padding:6px 10px;text-align:left;line-height:1.4;}',
    /* group sandbox */
    '.r4-group-svg{background:#fffdf7;border:2px solid #e2e8f0;border-radius:14px;}',
    '.r4-gbox{fill:#fff;stroke:#f59e0b;stroke-width:2.5;stroke-dasharray:7 5;}',
    '.r4-gbox.rem{stroke:#ef4444;}',
    '.r4-glab{font-size:15px;font-weight:900;fill:#b45309;}',
    '.r4-glab.rem{fill:#b91c1c;}',
    '.r4-apple{transition:transform .55s cubic-bezier(.34,1.25,.64,1);stroke:#fff;stroke-width:2;}',
    /* jump arch */
    '.r4-jump-svg{background:#fffdf7;border:2px solid #e2e8f0;border-radius:14px;}',
    '.r4-arch{fill:none;stroke:#ff6a00;stroke-width:4;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;opacity:.25;transition:stroke-dashoffset .45s ease,opacity .2s;}',
    '.r4-arch.draw{stroke-dashoffset:0;opacity:1;}',
    '.r4-arch-lab{font-size:17px;font-weight:900;fill:#c2410c;opacity:.25;transition:opacity .25s;}',
    '.r4-arch-lab.show{opacity:1;}',
    '.r4-numcell{fill:#f1f5f9;stroke:#94a3b8;stroke-width:2.5;transition:fill .25s;}',
    '.r4-numcell.on{fill:#fff7ed;stroke:#ff6a00;}',
    '.r4-numtxt{font-size:26px;font-weight:900;fill:#94a3b8;transition:fill .25s;}',
    '.r4-numtxt.on{fill:#0b1930;}',
    /* tile */
    '.r4-tile-svg{background:#fffdf7;border:2px solid #e2e8f0;border-radius:14px;}',
    '.r4-stick{stroke:#0b1930;stroke-width:4;stroke-linecap:round;}',
    '.r4-stick.new{stroke:#ff6a00;}',
    '.r4-tile-lab{font-size:20px;font-weight:900;fill:#c2410c;}',
    '.r4-tile-tbl td,.r4-tile-tbl th{font-size:15px;min-width:30px;padding:2px 8px;}',
    /* fraction merge */
    '.r4-merge-svg{background:#fffdf7;border:2px solid #e2e8f0;border-radius:14px;}',
    '.r4-fseg-svg{fill:#f1f5f9;stroke:#94a3b8;stroke-width:2;}',
    '.r4-fseg-svg.fill{fill:#fb923c;stroke:#c2410c;}',
    '.r4-fseg-svg.fill.green{fill:#4ade80;stroke:#15803d;}',
    '.r4-fseg-svg.moving{transition:transform .5s cubic-bezier(.34,1.3,.64,1);}',
    '.r4-fseg-svg.merged{fill:#fb923c;stroke:#c2410c;}',
    '.r4-flab{font-size:22px;font-weight:900;fill:#0b1930;}',
    /* borrow */
    '.r4-borrow-svg{background:#fffdf7;border:2px solid #e2e8f0;border-radius:14px;}',
    '.r4-whole{fill:#fb923c;stroke:#c2410c;stroke-width:2.5;transition:opacity .25s;}',
    '.r4-bseg{fill:#fb923c;stroke:#c2410c;stroke-width:2;opacity:0;transform-box:fill-box;transform-origin:center;transition:opacity .35s,transform .45s cubic-bezier(.34,1.2,.64,1);}',
    '.r4-bseg.gone{fill:#fecaca;stroke:#ef4444;}',
    '.r4-bseg.left{fill:#4ade80;stroke:#15803d;}',
    /* tri 180 */
    '.r4-tri180-svg{background:#fffdf7;border:2px solid #e2e8f0;border-radius:14px;}',
    '.r4-tri-outline{fill:#f8fafc;stroke:#94a3b8;stroke-width:3;stroke-linejoin:round;}',
    '.r4-ghost{fill:#fde68a;opacity:.28;stroke:#b45309;stroke-width:2;stroke-dasharray:5 4;}',
    '.r4-baseline{stroke:#0b1930;stroke-width:4;stroke-linecap:round;}',
    '.r4-baseline-lab{font-size:19px;font-weight:900;fill:#0b1930;}',
    '.r4-tri180[data-state="moa"] .r4-baseline{stroke:#16a34a;}',
    '.r4-tri180[data-state="moa"] .r4-baseline-lab{fill:#15803d;}',
    '.r4-wedge{cursor:grab;touch-action:none;}',
    '.r4-wedge.dragging{cursor:grabbing;}',
    '.r4-wedge path{pointer-events:all;}',
    '.r4-wedge text{pointer-events:none;}',
    '.r4-wedge-lab{font-size:15px;font-weight:900;fill:#fff;pointer-events:none;}',
    '.r4-vname{font-size:15px;font-weight:900;fill:#475569;}',
    /* quad 360 */
    '.r4-quad360-svg{background:#fffdf7;border:2px solid #e2e8f0;border-radius:14px;}',
    '.r4-qtri{transition:transform .4s cubic-bezier(.34,1.2,.64,1);}',
    '.r4-tri-lab{font-size:22px;font-weight:900;fill:#0b1930;opacity:0;transition:opacity .35s;pointer-events:none;}',
    '.r4-quad360[data-cut="1"] .r4-tri-lab{opacity:1;}',
    '.r4-knife-line{stroke:#ff6a00;stroke-width:5;stroke-linecap:round;stroke-dasharray:9 6;}',
    '.r4-knife-handle{fill:#ff6a00;stroke:#fff;stroke-width:3;cursor:grab;touch-action:none;}',
    '.r4-knife-handle:active{cursor:grabbing;}',
    '.r4-quad360[data-cut="1"] .r4-knife-handle{opacity:0;pointer-events:none;}',
    '.r4-quad360[data-cut="1"] .r4-knife-line{opacity:.35;}',
    '.r4-formula360{font-size:24px;font-weight:900;fill:#15803d;opacity:0;transition:opacity .35s;}',
    '.r4-quad360[data-cut="1"] .r4-formula360{opacity:1;}',
    /* diagonal builder */
    '.r4-diag-svg{background:#fffdf7;border:2px solid #e2e8f0;border-radius:14px;}',
    '.r4-poly{fill:#fff7ed;stroke:#0b1930;stroke-width:3.5;stroke-linejoin:round;}',
    '.r4-diag{stroke:#cbd5e1;stroke-width:2;stroke-dasharray:4 6;opacity:.55;stroke-dashoffset:1;pathLength:1;}',
    '.r4-diag.on{stroke:#ff6a00;stroke-width:4;stroke-dasharray:1;stroke-dashoffset:1;opacity:1;}',
    '.r4-diag.on.draw{stroke-dashoffset:0;transition:stroke-dashoffset .45s ease;}',
    '.r4-diag.on.allmode{stroke:#2563eb;}',
    '.r4-vtx{fill:#fff;stroke:#0b1930;stroke-width:3;cursor:pointer;transition:fill .2s,stroke .2s;}',
    '.r4-vtx.sel{fill:#16a34a;stroke:#166534;}',
    '.r4-vtx.nbr{fill:#fdba74;stroke:#c2410c;}',
    '.r4-vtx-txt{font-size:15px;font-weight:900;fill:#0b1930;pointer-events:none;}',
    '.r4-vbadge.sel{fill:#16a34a;}',
    '.r4-vbadge.nbr{fill:#f97316;}',
    '.r4-vbadge-txt{font-size:12.5px;font-weight:900;fill:#fff;pointer-events:none;}',
    '.r4-diag-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:6px;}',
    '.r4-dstat{display:flex;flex-direction:column;gap:2px;background:#fff7ed;border:2px solid #fdba74;border-radius:12px;padding:5px 8px;font-size:12.5px;font-weight:900;color:#9a3412;text-align:center;}',
    '.r4-dstat b{font-size:15px;color:#0b1930;}',
    '@media (max-width: 700px){ .r4-diag-stats{grid-template-columns:1fr;} }',
    /* shape explorer */
    '.r4-shape-svg{background:#fffdf7;border:2px solid #e2e8f0;border-radius:14px;}',
    '.r4-mark{stroke:#2563eb;stroke-width:3.2;fill:none;stroke-linecap:round;stroke-linejoin:round;transition:opacity .2s;}',
    '.r4-mark.hide{opacity:0;}',
    /* bridge fraction bars */
    '.r4-fbar-wrap{max-width:420px;margin:6px auto 0;display:flex;flex-direction:column;gap:6px;}',
    '.r4-fbar-row{display:flex;align-items:center;gap:8px;}',
    '.r4-fbar{flex:1;display:grid;gap:2px;height:34px;background:#cbd5e1;border-radius:9px;padding:2px;}',
    '.r4-fseg{background:#fff;border-radius:4px;}',
    '.r4-fseg.on.blue{background:linear-gradient(180deg,#60a5fa,#2563eb);}',
    '.r4-fseg.on.orange{background:linear-gradient(180deg,#ff9a3d,#ff6a00);}',
    '.r4-fbar-lab{min-width:56px;text-align:center;font-weight:900;font-size:18px;color:#0b1930;}',
    '.r4-fbar-whole{font-size:18px;}',
    /* v5.7 — 5단원 소수 샌드박스 · 0.1 블록 */
    '.r5-guide{stroke:#94a3b8;stroke-width:2;stroke-dasharray:5 5;transition:stroke .25s,stroke-width .25s;}',
    '.r5-alignwrap[data-aligned="1"] .r5-guide{stroke:#16a34a;stroke-width:3.2;}',
    '.r5-resrow,.r5-pad{opacity:0;transition:opacity .35s;}',
    '.r5-alignwrap[data-aligned="1"] .r5-resrow,.r5-alignwrap[data-aligned="1"] .r5-pad{opacity:1;}',
    '.r5-brow{cursor:grab;touch-action:none;}',
    '.r5-brow.dragging{cursor:grabbing;}',
    '.r5-tile{fill:#fff;stroke:#94a3b8;stroke-width:2.5;}',
    '.r5-tile.pad{stroke-dasharray:4 3;stroke:#f59e0b;fill:#fffbeb;}',
    '.r5-tile.ans{fill:#fff7ed;stroke:#ff6a00;}',
    '.r5-digit{font-size:23px;font-weight:900;fill:#0b1930;pointer-events:none;}',
    '.r5-dot{fill:#0b1930;}',
    '.r5-colhead{font-size:12px;font-weight:900;fill:#475569;}',
    '.r5-op{font-size:30px;font-weight:900;fill:#0b1930;}',
    '.r5b-rod{transition:transform .55s cubic-bezier(.34,1.2,.64,1),opacity .45s,stroke .2s;}',
    '.r5b-rod.a{fill:#ff9a3d;stroke:#c2410c;stroke-width:2.5;}',
    '.r5b-rod.b{fill:#60a5fa;stroke:#1d4ed8;stroke-width:2.5;}',
    '.r5b-rod.left{stroke:#15803d;stroke-width:3.5;}',
    '.r5b-label{font-size:13.5px;font-weight:900;fill:#475569;}',
    '.r5b-glab{font-size:14px;font-weight:900;fill:#15803d;}'
  ].join('\n');
  if (typeof document !== 'undefined' && !document.getElementById('r4-css')) {
    var stEl = document.createElement('style'); stEl.id = 'r4-css'; stEl.textContent = CSS;
    (document.head || document.documentElement).appendChild(stEl);
  }

  var CONCEPTS = {
    r1: [{ id: 'r1-c1', render: cardR1a }, { id: 'r1-c2', render: cardR1b }],
    r2: [{ id: 'r2-c1', render: cardR2a }, { id: 'r2-c2', render: cardR2b }],
    r3: [{ id: 'r3-c1', render: cardR3a }, { id: 'r3-c2', render: cardR3b }],
    r4: [{ id: 'r4-c1', render: cardR4a }, { id: 'r4-c2', render: cardR4b }, { id: 'r4-c3', render: cardR4c }, { id: 'r4-c4', render: cardR4d }],
    r5: [{ id: 'r5-c1', render: cardR5a }, { id: 'r5-c2', render: cardR5b }]
  };

  window.EAGLES_4REVIEW = {
    id: '4-review', unitCount: 5, unitsMeta: UNITS_META, concepts: CONCEPTS, terms: TERMS,
    labels: window.EAGLES_SEMESTERS['4-review'].conceptLabels, unitTitles: UNIT_TITLES,
    gen: gen, deep: deep, story: story, genTemplate: genTemplate,
    templates: TEMPLATES.map(function (t) { return { id: t.id, unit: t.unit, tier: t.tier || 'story', bridge: !!t.bridge }; }),
    bridgeIds: BRIDGE_IDS.slice(), pools: POOLS, storyDefs: STORY_DEFS
  };
})();
