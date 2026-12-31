/* ============================================================
   학습야구왕 data/5-2.js — 5학년 2학기 (OPEN · 1~3단원)
   1단원 수의 범위와 올림·버림·반올림 · 2단원 분수의 곱셈 · 3단원 합동과 대칭
   - window.EAGLES_SEMESTERS['5-2'] : 학기 메타 · 단원 · 용어(단어 비밀해독집)
   - window.EAGLES_52 : 문제 생성기(gen/deep/story/genTemplate) + 인터랙티브 개념 카드(concepts)
                        + 오답 진단(diag) + 쉬운 풀이(easy)  ← v5.8.0
   ============================================================ */
(function () {
  'use strict';

  /* ---------- tiny helpers ---------- */
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuf(arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function comma(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function fmtNum(v) { if (typeof v !== 'number' || !isFinite(v)) return String(v); if (Math.floor(v) === v) return comma(v); var parts = String(v).split('.'); return comma(Number(parts[0])) + '.' + parts[1]; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); }
  function gcdN(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function fracHTML(n, d, cls) { return '<span class="frac ' + (cls || 'md') + '"><span class="num">' + n + '</span><span class="mid"></span><span class="den">' + d + '</span></span>'; }
  function mixedHTML(w, n, d, cls) { return '<span class="mfrac ' + (cls || 'md') + '"><span class="w">' + w + '</span>' + fracHTML(n, d, 'f') + '</span>'; }
  function solStep(title, valueHtml) { return '<div class="sol-step"><div class="sol-step-h">' + title + '</div><div class="sol-step-v">' + valueHtml + '</div></div>'; }
  function solPack(steps, why, trap, finalHtml) {
    var s = '';
    for (var i = 0; i < steps.length; i++) s += solStep(steps[i][0], steps[i][1]);
    s += '<div class="sol-why">' + why + '</div>';
    s += '<div class="sol-trap">🚨 실수 포인트: ' + trap + '</div>';
    s += '<div class="sol-final">정답: ' + finalHtml + '</div>';
    return s;
  }
  /* 분수 문제 공통 안내 */
  var REQ = '<span class="s52-req">(기약분수로 나타내세요)</span>';

  /* ---------- 분수 표기: 언제나 약분된 형태, 1/1 금지 ---------- */
  function reduceFrac(n, d) { var g = gcdN(n, d) || 1; return { n: n / g, d: d / g, g: g }; }
  function fracTxtOf(rn, rd) {
    if (rd === 1) return String(rn);
    if (rn > rd) { var w = Math.floor(rn / rd), r = rn % rd; if (r === 0) return String(w); return w + ' ' + r + '/' + rd; }
    return rn + '/' + rd;
  }
  function fracHOf(rn, rd) {
    if (rd === 1) return String(rn);
    if (rn > rd) { var w = Math.floor(rn / rd), r = rn % rd; if (r === 0) return String(w); return mixedHTML(w, r, rd, 'md'); }
    return fracHTML(rn, rd, 'md');
  }
  /* n/d 를 약분해 보기로 (txt는 'a/b' 또는 'w a/b' 또는 정수) */
  function fOpt(n, d) { var r = reduceFrac(n, d); return { h: fracHOf(r.n, r.d), txt: fracTxtOf(r.n, r.d), rn: r.n, rd: r.d }; }
  function fTxt(n, d) { var r = reduceFrac(n, d); return fracTxtOf(r.n, r.d); }
  function fH(n, d) { var r = reduceFrac(n, d); return fracHOf(r.n, r.d); }
  /* 약분 안 한 그대로의 분수 보기 (오답용: '약분 안 함' 실수) */
  function fRaw(n, d) { return { h: fracHOf(n, d) === String(n) ? fracHTML(n, d, 'md') : (n > d ? mixedHTML(Math.floor(n / d), n % d, d, 'md') : fracHTML(n, d, 'md')), txt: (n > d ? (Math.floor(n / d) + ' ' + (n % d) + '/' + d) : (n + '/' + d)) }; }
  function parseFrac(t) {
    var s = String(t == null ? '' : t).trim();
    var m = s.match(/^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)/);
    if (m) { var w = Number(m[1] || 0), n = Number(m[2]), d = Number(m[3]); return { n: w * d + n, d: d, w: w }; }
    m = s.match(/^(\d+)(?![\d.\/])/); if (m) return { n: Number(m[1]), d: 1, w: 0 };
    return null;
  }
  function fracEq(a, b) { return !!a && !!b && a.n * b.d === b.n * a.d; }
  /* 오답 분수 보기 만들기
     - [n, d]        : 값을 약분해 비교 → 정답과 값이 같으면 제외
     - {un:n, d:d}   : '약분 안 함' 오답 → 값이 정답과 같을 때만(아직 기약이 아닐 때만) 넣는다 */
  function fracWrongs(correctN, correctD, cands) {
    var c = reduceFrac(correctN, correctD); var ck = c.n + '/' + c.d;
    var out = [], seenT = {}; seenT[fracTxtOf(c.n, c.d)] = 1;
    for (var i = 0; i < cands.length && out.length < 3; i++) {
      var cd = cands[i]; if (!cd) continue;
      var n, d, allowSame = false;
      if (typeof cd === 'object' && cd.un != null) { n = cd.un; d = cd.d; allowSame = true; }
      else { n = cd[0]; d = cd[1]; }
      if (n == null || d == null || !isFinite(n) || !isFinite(d) || d <= 0 || n <= 0 || Math.floor(n) !== n || Math.floor(d) !== d) continue;
      var r = reduceFrac(n, d); var k = r.n + '/' + r.d;
      var txt, h;
      if (allowSame) {
        if (k !== ck) continue;
        if (n === r.n && d === r.d) continue; /* 이미 기약이면 약분 안 함 오답이 무의미 */
        txt = n + '/' + d; h = fracHTML(n, d, 'md');
      } else {
        if (k === ck) continue;
        txt = fracTxtOf(r.n, r.d); h = fracHOf(r.n, r.d);
      }
      if (seenT[txt]) continue; seenT[txt] = 1;
      out.push({ h: h, txt: txt });
    }
    return out;
  }

  /* ---------- 숫자 보기 helpers ---------- */
  function nOpt(v, unit) { var s = fmtNum(v) + (unit || ''); return { h: s, txt: s }; }
  function tOpt(s) { return { h: s, txt: String(s) }; }
  function numWrongs(ans, extra, unit) {
    unit = unit || '';
    var vals = [], seen = {}; seen[ans] = 1;
    var raw = (extra || []).concat([ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10, ans * 2, Math.floor(ans / 2), ans + 100, ans - 100]);
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var v = raw[i];
      if (typeof v !== 'number' || !isFinite(v) || Math.floor(v) !== v) continue;
      if (seen[v]) continue;
      if (v < 0) continue;
      if (ans > 0 && v <= 0) continue;
      seen[v] = 1; out.push(nOpt(v, unit));
    }
    return out;
  }

  /* ---------- question builder (4 options, exactly 1 ok) ---------- */
  function mkQ(unit, qHtml, correct, wrongs, solHtml, vis, meta) {
    var seenT = {}, seenH = {}, out = [];
    function add(o) {
      if (!o) return false;
      var t = String(o.txt), h = String(o.h);
      if (seenT[t] || seenH[h]) return false;
      seenT[t] = 1; seenH[h] = 1; out.push({ h: h, txt: t, ok: !!o.ok }); return true;
    }
    add({ h: correct.h, txt: correct.txt, ok: true });
    for (var i = 0; i < wrongs.length && out.length < 4; i++) {
      if (!wrongs[i]) continue;
      add({ h: wrongs[i].h, txt: wrongs[i].txt, ok: false });
    }
    if (out.length < 4) throw new Error('EAGLES_52: 보기 4개를 만들지 못했습니다 — ' + correct.txt);
    var shuffled = shuf(out);
    var ansIdx = 0; for (var k = 0; k < shuffled.length; k++) if (shuffled[k].ok) { ansIdx = k; break; }
    var ans = shuffled[ansIdx];
    var q = { unit: unit, q: qHtml, opts: shuffled, ansIdx: ansIdx, ansHtml: ans.h, ansText: ans.txt, sol: solHtml, vis: vis || '' };
    q.meta = meta || {};
    return q;
  }

  /* ---------- 초등 눈높이 조사(을/를·은/는 등) — 수 뒤에만 쓸 때 ---------- */
  var _BAT = { '0': true, '1': true, '2': false, '3': true, '4': false, '5': false, '6': true, '7': true, '8': true, '9': false };
  function hasBatchim(v) {
    var s = String(v == null ? '' : v).trim(); if (!s) return false;
    var ch = s[s.length - 1], code = ch.charCodeAt(0);
    if (code >= 0xAC00 && code <= 0xD7A3) return (code - 0xAC00) % 28 !== 0;
    if (ch >= '0' && ch <= '9') return _BAT[ch];
    return false;
  }
  function josa(v, pair) { var p = String(pair || '').split('/'); return p.length < 2 ? '' : (hasBatchim(v) ? p[0] : p[1]); }

  /* ---------- SVG helpers ---------- */
  /* 수직선: from~to, step tick, labels(배열), marks: [{v, kind:'arrow'|'dot'|'open'|'solid', color, label}] */
  function numberLineSVG(from, to, ticks, labels, marks, opt) {
    opt = opt || {};
    var W = opt.w || 460, H = opt.h || 104, pad = opt.pad || 30, axisY = opt.axisY || (H - 42);
    var X = function (v) { return pad + (v - from) / (to - from) * (W - pad * 2); };
    var s = '<svg class="r4-svg s52-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + (opt.aria || '수직선') + '">';
    s += '<line x1="' + (pad - 14) + '" y1="' + axisY + '" x2="' + (W - pad + 14) + '" y2="' + axisY + '" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>';
    s += '<path d="M ' + (W - pad + 14) + ' ' + axisY + ' l -12 -6 v 12 z" fill="#64748b"/>';
    for (var i = 0; from + i * ticks <= to + 1e-9; i++) {
      var v = from + i * ticks, x = X(v);
      var major = labels.indexOf(v) >= 0;
      s += '<line x1="' + x.toFixed(1) + '" y1="' + (axisY - (major ? 7 : 4)) + '" x2="' + x.toFixed(1) + '" y2="' + (axisY + (major ? 7 : 4)) + '" stroke="' + (major ? '#334155' : '#94a3b8') + '" stroke-width="' + (major ? 2.4 : 1.6) + '"/>';
      if (major) s += '<text x="' + x.toFixed(1) + '" y="' + (axisY + 24) + '" font-size="14" font-weight="900" fill="#334155" text-anchor="middle">' + v + '</text>';
    }
    (marks || []).forEach(function (mk) {
      var x = X(mk.v), col = mk.color || '#ff6a00';
      if (mk.kind === 'arrow') {
        s += '<line x1="' + x.toFixed(1) + '" y1="' + (axisY - 14) + '" x2="' + x.toFixed(1) + '" y2="' + (axisY - 44) + '" stroke="' + col + '" stroke-width="3" stroke-linecap="round"/>';
        s += '<path d="M ' + x.toFixed(1) + ' ' + (axisY - 12) + ' l -8 -12 h 16 z" fill="' + col + '"/>';
        if (mk.label) s += '<text x="' + x.toFixed(1) + '" y="' + (axisY - 50) + '" font-size="13" font-weight="900" fill="' + col + '" text-anchor="middle">' + mk.label + '</text>';
      } else if (mk.kind === 'solid') {
        s += '<circle cx="' + x.toFixed(1) + '" cy="' + axisY + '" r="7" fill="' + col + '" stroke="' + col + '" stroke-width="2.5"/>';
      } else if (mk.kind === 'open') {
        s += '<circle cx="' + x.toFixed(1) + '" cy="' + axisY + '" r="7" fill="#fff" stroke="' + col + '" stroke-width="3"/>';
      } else if (mk.kind === 'dot') {
        s += '<circle cx="' + x.toFixed(1) + '" cy="' + axisY + '" r="5" fill="' + col + '"/>';
      } else if (mk.kind === 'rise') {
        s += '<text x="' + x.toFixed(1) + '" y="' + (axisY - 14) + '" font-size="14" font-weight="900" fill="' + col + '" text-anchor="middle">' + (mk.label || '') + '</text>';
      }
    });
    s += '</svg>';
    return s;
  }

  /* ============================================================
     UNIT 1 — 수의 범위와 올림·버림·반올림
     루키(easy) · 프로(hard) · 레전드(deep) · 📝 문장제(story)
     ============================================================ */
  var PLACE = { 10: '십의 자리', 100: '백의 자리', 1000: '천의 자리' };
  var BELOW = { 10: '일의 자리', 100: '십의 자리', 1000: '백의 자리' };
  function roundTo(n, place, method) {
    var q = n / place, r;
    if (method === '올림') r = Math.ceil(q - 1e-9);
    else if (method === '버림') r = Math.floor(q + 1e-9);
    else r = Math.floor(q + 0.5 + 1e-9);
    return r * place;
  }
  function roundDecTenths(h, method) { /* h = 소수 둘째 자리까지의 정수 값(347→3.47) → 소수 첫째 자리까지(35→3.5) */
    var q = h / 10, r;
    if (method === '올림') r = Math.ceil(q - 1e-9);
    else if (method === '버림') r = Math.floor(q + 1e-9);
    else r = Math.floor(q + 0.5 + 1e-9);
    return r;
  }
  function decTxt(t) { return (t / 10).toFixed(1); }
  function decOpt(t) { var s = decTxt(t); return { h: s, txt: s }; }

  /* ---------- 1-루키 ① : 범위 안의 수 고르기 (이상·이하 / 초과·미만) ---------- */
  function u1_inrange() {
    var a = rnd(2, 9), b = a + rnd(3, 6);
    var lowWord = pick(['이상', '이상', '초과']), highWord = pick(['이하', '이하', '미만']);
    var lo = a + (lowWord === '초과' ? 1 : 0), hi = b - (highWord === '미만' ? 1 : 0);
    if (hi - lo < 1) { b += 2; hi = b - (highWord === '미만' ? 1 : 0); }
    var c = rnd(lo, hi);
    var raw = [];
    if (lowWord === '초과') raw.push(a);
    if (highWord === '미만') raw.push(b);
    raw.push(a - 1, b + 1, a - 2, b + 2);
    var wrongs = [], seen = {}; seen[c] = 1;
    for (var i = 0; i < raw.length && wrongs.length < 3; i++) {
      var v = raw[i]; if (v < 0 || v >= lo && v <= hi || seen[v]) continue; seen[v] = 1; wrongs.push(nOpt(v, ''));
    }
    var q = '다음 중 <b>' + a + ' ' + lowWord + ' ' + b + ' ' + highWord + '</b>인 수는 어느 것일까요?';
    var sol = solStep('① 범위의 양 끝을 확인', a + ' ' + lowWord + ' → ' + (lowWord === '초과' ? a + '는 포함하지 않아요 ○' : a + '도 포함해요 ●') + '<br>' + b + ' ' + highWord + ' → ' + (highWord === '미만' ? b + '는 포함하지 않아요 ○' : b + '도 포함해요 ●'));
    sol += solStep('② 범위 안의 수', lo + '부터 ' + hi + '까지의 수가 답이 될 수 있어요. (' + lo + ', ' + (lo + 1) + ', …, ' + hi + ')');
    sol += solStep('③ 보기 확인', fmtNum(c) + '은 ' + lo + '과 ' + hi + ' 사이에 있어요. → <b>' + fmtNum(c) + '</b>');
    sol += '<div class="sol-why">💡 <b>이상·이하</b>는 끝 수를 <b>포함(●)</b>, <b>초과·미만</b>은 끝 수를 <b>포함하지 않아요(○)</b>.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + (lowWord === '초과' ? a + ' 초과는 ' + a + '를 포함하지 않아요!' : b + ' ' + highWord + '의 끝 수 포함 여부를 꼭 확인하세요!') + '</div>';
    sol += '<div class="sol-final">정답: ' + fmtNum(c) + '</div>';
    return mkQ(1, q, nOpt(c, ''), wrongs, sol, '', { kind: 's1inrange', a: a, b: b, lowWord: lowWord, highWord: highWord, lo: lo, hi: hi, c: c });
  }

  /* ---------- 1-루키 ② : 범위 안의 자연수 개수 세기 ---------- */
  function u1_count_range() {
    var a = rnd(2, 25), dd = rnd(3, 9), b = a + dd;
    var lowWord = pick(['이상', '이상', '초과']), highWord = pick(['이하', '이하', '미만']);
    var lo = a + (lowWord === '초과' ? 1 : 0), hi = b - (highWord === '미만' ? 1 : 0);
    if (hi - lo < 1) { b += 2; hi = b - (highWord === '미만' ? 1 : 0); }
    var cnt = hi - lo + 1;
    var wrongs = numWrongs(cnt, [b - a + 1, b - a, b - a - 1, cnt + 2], '개');
    var q = '<b>' + a + ' ' + lowWord + ' ' + b + ' ' + highWord + '</b>인 자연수는 모두 몇 개일까요?';
    var sol = solStep('① 시작하는 수', (lowWord === '초과' ? a + ' 초과 → ' + a + '는 빼고 <b>' + lo + '</b>부터' : a + ' 이상 → <b>' + lo + '</b>부터'));
    sol += solStep('② 마지막 수', (highWord === '미만' ? b + ' 미만 → ' + b + '는 빼고 <b>' + hi + '</b>까지' : b + ' 이하 → <b>' + hi + '</b>까지'));
    sol += solStep('③ 개수 세기', lo + '부터 ' + hi + '까지 → ' + hi + ' − ' + lo + ' + 1 = <b>' + cnt + '개</b>');
    sol += '<div class="sol-why">💡 개수 = (마지막 수) − (처음 수) + 1! 양 끝 수가 포함되는지부터 따져요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + (lowWord === '초과' || highWord === '미만' ? '초과·미만의 끝 수는 세지 않아요! ○ 표시가 되는 수는 빼요.' : b + ' − ' + a + '만 하면 개수가 하나 모자라요. +1을 꼭!') + '</div>';
    sol += '<div class="sol-final">정답: ' + cnt + '개</div>';
    var vis = numberLineSVG(Math.max(0, a - 2), b + 2, 1, [a, b], [{ v: lo, kind: 'dot', color: '#ff6a00' }, { v: hi, kind: 'dot', color: '#ff6a00' }], { aria: a + '부터 ' + b + '까지의 수직선' });
    return mkQ(1, q, nOpt(cnt, '개'), wrongs, sol, vis, { kind: 's1count', a: a, b: b, lowWord: lowWord, highWord: highWord, lo: lo, hi: hi, cnt: cnt });
  }

  /* ---------- 1-루키 ③ : 수직선 읽기 ---------- */
  function u1_numline() {
    var start = pick([0, 10, 20, 30, 40, 50, 60]);
    var target = rnd(start + 1, start + 9);
    var labels = [start, start + 5, start + 10];
    var vis = numberLineSVG(start, start + 10, 1, labels, [{ v: target, kind: 'arrow', color: '#ff6a00' }], { aria: '수직선에서 화살표가 가리키는 수' });
    var ans = target;
    var wrongs = numWrongs(ans, [ans + 1, ans - 1, ans + 2, ans - 2, start + 5, start + 5 + 1, start + 5 - 1], '');
    var q = '수직선에서 화살표가 가리키는 수는 얼마일까요?<br><span class="s52-sub">작은 눈금 한 칸은 1이에요.</span>';
    var sol = solStep('① 큰 눈금 확인', '큰 눈금은 ' + start + ', ' + (start + 5) + ', ' + (start + 10) + '이에요. 작은 눈금 한 칸은 <b>1</b>이에요.');
    sol += solStep('② 화살표 위치 세기', (start + 5) + '에서 ' + (ans - (start + 5) > 0 ? '오른쪽으로 ' + (ans - (start + 5)) + '칸' : '왼쪽으로 ' + ((start + 5) - ans) + '칸') + ' → <b>' + ans + '</b>');
    sol += '<div class="sol-why">💡 수직선은 오른쪽으로 갈수록 1씩 커져요. 가까운 큰 눈금에서 몇 칸 옮겼는지 세어요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 큰 눈금 ' + (start + 5) + '을 기준으로 한 칸씩 세야 해요. 눈금 사이를 세다 한 칸 밀리기 쉬워요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '</div>';
    return mkQ(1, q, nOpt(ans, ''), wrongs, sol, vis, { kind: 's1numline', start: start, start5: start + 5, ans: ans, target: target });
  }

  /* ---------- 정수 자리값 어림 (올림·버림·반올림) 공통 ---------- */
  function mkRoundQ(unit, n, place, method) {
    var ans = roundTo(n, place, method);
    var oth = {}; ['올림', '버림', '반올림'].forEach(function (m) { oth[m] = roundTo(n, place, m); });
    var others = []; ['올림', '버림', '반올림'].forEach(function (m) { if (m !== method && oth[m] !== ans) others.push(oth[m]); });
    var dg = Math.floor(n / (place / 10)) % 10;
    var dn = BELOW[place], pn = PLACE[place];
    var q = fmtNum(n) + '을 <b>' + method + '</b>하여 ' + pn + '까지 나타내면 얼마일까요?';
    var rule, trap;
    if (method === '올림') { rule = dn + ' 수가 0이 아니면 ' + pn + ' 수를 1 크게 하고 아래를 0으로 만들어요.'; trap = '올림은 ' + dn + ' 수가 1~9이면 무조건 위로 올려요!'; }
    else if (method === '버림') { rule = dn + ' 수와 그 아래를 그냥 버리고 0으로 만들어요.'; trap = '버림은 ' + dn + ' 수가 5보다 커도 무조건 버려요!'; }
    else { rule = dn + ' 수가 5 이상이면 올리고, 4 이하면 버려요.'; trap = '반올림은 ' + dn + ' 수 하나만 봐요. 5부터는 올림!'; }
    var sol = solStep('① 한 자리 아래 수 보기', pn + '보다 한 자리 아래인 <b>' + dn + ' 수는 ' + dg + '</b>' + josa(dg, '이에요/예요') + '.');
    sol += solStep('② ' + method + ' 규칙 적용', rule + ' → <b>' + fmtNum(ans) + '</b>');
    sol += '<div class="sol-why">💡 ' + method + '하여 ' + pn + '까지 나타내면 ' + pn + ' 아래 자리는 모두 0이 돼요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + trap + '</div>';
    sol += '<div class="sol-final">정답: ' + fmtNum(ans) + '</div>';
    var wrongs = numWrongs(ans, others.concat([ans + place, ans - place]), '');
    return mkQ(unit, q, nOpt(ans, ''), wrongs, sol, '', { kind: 's1round', n: n, place: place, method: method, ans: ans, oth: oth });
  }

  function u1_round_easy() {
    var place = pick([10, 10, 100]); var method = pick(['올림', '버림', '반올림']);
    var n; var guard = 0; do { n = place === 10 ? rnd(21, 99) : rnd(110, 980); guard++; } while (n % place === 0 && guard < 30);
    if (n % place === 0) n += 1;
    return mkRoundQ(1, n, place, method);
  }

  /* ---------- 1-프로 : 소수 자리값 어림 ---------- */
  function mkRoundDecQ(unit) {
    var h = rnd(102, 989);
    if (h % 10 === 0) h += 1;
    if (h % 100 === 0) h += 11;
    var method = pick(['올림', '버림', '반올림']);
    var tAns = roundDecTenths(h, method);
    var oth = {}; ['올림', '버림', '반올림'].forEach(function (m) { oth[m] = roundDecTenths(h, m); });
    var dg = h % 10, holdDigit = Math.floor(h / 10) % 10;
    var qv = h / 100;
    var q = qv.toFixed(2) + '을 <b>' + method + '</b>하여 소수 첫째 자리까지 나타내면 얼마일까요?';
    var rule;
    if (method === '올림') rule = '소수 둘째 자리 수가 0이 아니면 소수 첫째 자리 수를 1 크게 해요.';
    else if (method === '버림') rule = '소수 둘째 자리 수와 그 아래를 그냥 버려요.';
    else rule = '소수 둘째 자리 수가 5 이상이면 올리고, 4 이하면 버려요.';
    var sol = solStep('① 한 자리 아래 수 보기', '소수 첫째 자리보다 한 자리 아래인 <b>소수 둘째 자리 수는 ' + dg + '</b>' + josa(dg, '이에요/예요') + '.');
    sol += solStep('② ' + method + ' 규칙 적용', rule + ' → <b>' + decTxt(tAns) + '</b>');
    sol += '<div class="sol-why">💡 소수 첫째 자리까지 나타내면 소수 둘째 자리부터는 없어져요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 소수 첫째 자리 수(' + holdDigit + ')를 그대로 두고 소수 둘째 자리 수(' + dg + ')만 보고 ' + method + '해요!</div>';
    sol += '<div class="sol-final">정답: ' + decTxt(tAns) + '</div>';
    var cands = []; ['올림', '버림', '반올림'].forEach(function (m) { if (m !== method && oth[m] !== tAns) cands.push(decTxt(oth[m])); });
    cands.push(decTxt(tAns + 1), decTxt(tAns - 1), decTxt(tAns + 10), decTxt(tAns - 10), qv.toFixed(2));
    var wrongs = [], seen = {}; seen[decTxt(tAns)] = 1;
    for (var i = 0; i < cands.length && wrongs.length < 3; i++) { var c = cands[i]; if (seen[c] || /^-|^0\.0$/.test(c)) continue; seen[c] = 1; wrongs.push({ h: c, txt: c }); }
    return mkQ(unit, q, { h: decTxt(tAns), txt: decTxt(tAns) }, wrongs, sol, '', { kind: 's1rounddec', h: h, method: method, ans: tAns, oth: oth, qv: q.toFixed ? qv : qv });
  }

  function u1_round_hard() {
    var r = Math.random();
    if (r < 0.24) return mkRoundDecQ(1);
    var place = pick([10, 100, 1000]);
    var method = pick(['올림', '버림', '반올림']);
    var n; var guard = 0;
    do { n = place === 10 ? rnd(121, 989) : place === 100 ? rnd(1120, 9890) : rnd(1120, 9890); guard++; } while (n % place === 0 && guard < 40);
    if (n % place === 0) n += place === 1000 ? 123 : 12;
    if (place === 1000 && n < 1000) n += 2000;
    return mkRoundQ(1, n, place, method);
  }

  /* ---------- 1-프로 : 실생활 어림 (올림·버림) ---------- */
  function u1_real_hard() {
    var kind = pick(['need', 'need', 'pack', 'pack', 'need100']);
    if (kind === 'need') {
      var n = rnd(41, 89); if (n % 10 === 0) n += 3;
      var seats = roundTo(n, 10, '올림'), ans = seats / 10;
      var q = '학생 ' + n + '명이 운동회에 가요. 한 버스에 10명씩 탈 수 있을 때, 모두 타려면 버스는 적어도 몇 대 필요할까요?';
      var sol = solStep('① 반올림할 자리 정하기', '학생 수 ' + n + '명을 <b>십의 자리까지 올림</b>하여 버스 좌석 수를 어림해요.');
      sol += solStep('② 올림하기', '일의 자리 수가 ' + (n % 10) + '이에요. 0이 아니니까 십의 자리를 1 크게 → <b>' + seats + '명</b>');
      sol += solStep('③ 버스 수 구하기', seats + ' ÷ 10 = <b>' + ans + '대</b>');
      sol += '<div class="sol-why">💡 빠지면 안 되니까 <b>올림</b>해서 자리를 넉넉히 잡아요.</div>';
      sol += '<div class="sol-trap">🚨 실수 포인트: 버림하면 ' + roundTo(n, 10, '버림') + '명이라 ' + (n % 10) + '명이 못 타요! 사람은 버릴 수 없어요.</div>';
      sol += '<div class="sol-final">정답: ' + ans + '대</div>';
      var wrongs = numWrongs(ans, [roundTo(n, 10, '버림') / 10, ans + 1, ans - 1, ans + 2], '대');
      return mkQ(1, q, nOpt(ans, '대'), wrongs, sol, '', { kind: 's1real', type: 'need', n: n, seats: seats, ans: ans });
    }
    if (kind === 'need100') {
      var n2 = rnd(1120, 1890); if (n2 % 100 === 0) n2 += 30;
      var seats2 = roundTo(n2, 100, '올림'), ans2 = seats2 / 100;
      var q2 = '어느 공연장에 관객 ' + fmtNum(n2) + '명이 왔어요. 한 구역에 100명씩 앉을 수 있을 때, 모두 앉으려면 구역이 적어도 몇 개 필요할까요?';
      var sol2 = solStep('① 반올림할 자리 정하기', '관객 수 ' + fmtNum(n2) + '명을 <b>백의 자리까지 올림</b>해요.');
      sol2 += solStep('② 올림하기', '십의 자리 수가 ' + (Math.floor(n2 / 10) % 10) + '이에요. 0이 아니니까 백의 자리를 1 크게 → <b>' + fmtNum(seats2) + '명</b>');
      sol2 += solStep('③ 구역 수 구하기', fmtNum(seats2) + ' ÷ 100 = <b>' + ans2 + '개</b>');
      sol2 += '<div class="sol-why">💡 남는 관객이 있으면 안 되니까 <b>올림</b>하여 자리를 넉넉히 잡아요.</div>';
      sol2 += '<div class="sol-trap">🚨 실수 포인트: 버림하면 ' + fmtNum(roundTo(n2, 100, '버림')) + '명이라 나머지 관객이 앉을 곳이 없어요.</div>';
      sol2 += '<div class="sol-final">정답: ' + ans2 + '개</div>';
      var wrongs2 = numWrongs(ans2, [roundTo(n2, 100, '버림') / 100, ans2 + 1, ans2 - 1, ans2 + 10], '개');
      return mkQ(1, q2, nOpt(ans2, '개'), wrongs2, sol2, '', { kind: 's1real', type: 'need100', n: n2, seats: seats2, ans: ans2 });
    }
    var n3 = rnd(41, 89); if (n3 % 10 === 0) n3 += 4;
    var ans3 = Math.floor(n3 / 10);
    var q3 = '사탕 ' + n3 + '개를 10개씩 봉지에 담으려고 해요. 가득 담을 수 있는 봉지는 몇 봉지일까요?';
    var sol3 = solStep('① 반올림할 자리 정하기', '사탕 수 ' + n3 + '개를 <b>십의 자리까지 버림</b>해요.');
    sol3 += solStep('② 버림하기', '일의 자리 수 ' + (n3 % 10) + '을 그냥 버리면 <b>' + (ans3 * 10) + '개</b>');
    sol3 += solStep('③ 봉지 수 구하기', (ans3 * 10) + ' ÷ 10 = <b>' + ans3 + '봉지</b>');
    sol3 += '<div class="sol-why">💡 가득 담을 수 있는 만큼만 세니 <b>버림</b>해요. 남은 ' + (n3 % 10) + '개는 한 봉지가 안 돼요.</div>';
    sol3 += '<div class="sol-trap">🚨 실수 포인트: 올림하면 남은 ' + (n3 % 10) + '개까지 봉지 하나에 담게 되어 실제와 달라요!</div>';
    sol3 += '<div class="sol-final">정답: ' + ans3 + '봉지</div>';
    var wrongs3 = numWrongs(ans3, [roundTo(n3, 10, '올림') / 10, ans3 + 1, ans3 - 1, ans3 + 2], '봉지');
    return mkQ(1, q3, nOpt(ans3, '봉지'), wrongs3, sol3, '', { kind: 's1real', type: 'pack', n: n3, ans: ans3 });
  }

  /* ---------- 1-레전드 ① : 거꾸로! 반올림·올림·버림의 범위 ---------- */
  function revRangeOf(R, place, method) {
    if (method === '반올림') return { lo: R - place / 2, hi: R + place / 2 - 1, hiEx: R + place / 2 };
    if (method === '올림') return { lo: R - place + 1, hi: R, hiEx: R + 1 };
    return { lo: R, hi: R + place - 1, hiEx: R + place };
  }
  function u1_rev_range() {
    var place = pick([10, 100]); var method = pick(['반올림', '올림', '버림']);
    var R; if (place === 10) R = rnd(3, 9) * 10; else R = rnd(2, 9) * 100;
    var rg = revRangeOf(R, place, method);
    var ok = rg.lo + ' 이상 ' + rg.hiEx + ' 미만';
    var optsAlt = {
      반올림: revRangeOf(R, place, '반올림'), 올림: revRangeOf(R, place, '올림'), 버림: revRangeOf(R, place, '버림')
    };
    var candTexts = [];
    ['반올림', '올림', '버림'].forEach(function (m) { if (m !== method) { var r2 = optsAlt[m]; candTexts.push({ t: r2.lo + ' 이상 ' + r2.hiEx + ' 미만', m: m, r: r2 }); } });
    candTexts.push({ t: rg.lo + ' 이상 ' + rg.hi + ' 미만', edge: 'hi' });
    candTexts.push({ t: (rg.lo + 1) + ' 이상 ' + rg.hiEx + ' 미만', edge: 'lo' });
    candTexts.push({ t: R + ' 이상 ' + (R + place) + ' 미만', edge: 'self' });
    candTexts.push({ t: (rg.lo - 1) + ' 이상 ' + rg.hiEx + ' 미만', edge: 'lo2' });
    var wrongs = [], seen = {}; seen[ok] = 1;
    for (var i = 0; i < candTexts.length && wrongs.length < 3; i++) { var c = candTexts[i]; if (seen[c.t]) continue; seen[c.t] = 1; wrongs.push(tOpt(c.t)); }
    var q = '어떤 수를 <b>' + method + '</b>하여 ' + PLACE[place] + '까지 나타내면 <b>' + fmtNum(R) + '</b>이에요. 어떤 수가 될 수 있는 범위를 <b>‘□ 이상 ○ 미만’</b> 꼴로 바르게 나타낸 것은?';
    var sol = solStep('① ' + method + '의 규칙 떠올리기', method === '반올림' ? PLACE[place] + ' 아래 자리 수가 5 이상이면 올라가고 4 이하면 내려와서 ' + fmtNum(R) + '이 돼요.'
      : method === '올림' ? '아래 자리 수가 0이 아니면 위로 올려서 ' + fmtNum(R) + '이 돼요.' : '아래 자리 수를 버려서 ' + fmtNum(R) + '이 돼요.');
    sol += solStep('② 가장 작은 수', '<b>' + fmtNum(rg.lo) + '</b>부터');
    sol += solStep('③ 가장 큰 수', '<b>' + fmtNum(rg.hi) + '</b>까지 → 미만으로 나타내면 ' + fmtNum(rg.hiEx) + ' 미만');
    sol += solStep('④ 범위로 나타내기', '<b>' + ok + '</b>');
    sol += '<div class="sol-why">💡 ' + method + '한 결과가 ' + fmtNum(R) + '이 되는 수는 ' + fmtNum(rg.lo) + '부터 ' + fmtNum(rg.hi) + '까지예요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 가장 큰 수 ' + fmtNum(rg.hi) + '까지 포함이니 ‘미만’ 뒤에는 ' + fmtNum(rg.hiEx) + '을 써야 해요. ' + fmtNum(rg.hi) + ' 미만으로 쓰면 ' + fmtNum(rg.hi) + '이 빠져요!</div>';
    sol += '<div class="sol-final">정답: ' + ok + '</div>';
    return mkQ(1, q, tOpt(ok), wrongs, sol, '', { kind: 's1revrange', R: R, place: place, method: method, lo: rg.lo, hi: rg.hi, hiEx: rg.hiEx, alt: optsAlt });
  }

  /* ---------- 1-레전드 ② : 거꾸로! 가장 큰 수 / 가장 작은 수 ---------- */
  function u1_rev_extreme() {
    var place = pick([10, 10, 100]); var method = pick(['반올림', '올림', '버림']);
    var R; if (place === 10) R = rnd(3, 9) * 10; else R = rnd(2, 9) * 100;
    var rg = revRangeOf(R, place, method);
    var askMax = Math.random() < 0.5;
    var ans = askMax ? rg.hi : rg.lo;
    var q = '어떤 수를 <b>' + method + '</b>하여 ' + PLACE[place] + '까지 나타내면 <b>' + fmtNum(R) + '</b>이에요. 어떤 수가 될 수 있는 자연수 중 <b>' + (askMax ? '가장 큰 수' : '가장 작은 수') + '</b>는 얼마일까요?';
    var sol = solStep('① ' + method + '의 범위', method === '반올림' ? fmtNum(R) + '이 되는 수는 ' + fmtNum(rg.lo) + '부터 ' + fmtNum(rg.hi) + '까지 (아래 자리 5부터 올림!)'
      : method === '올림' ? fmtNum(R) + '이 되는 수는 ' + fmtNum(rg.lo) + '부터 ' + fmtNum(rg.hi) + '까지' : fmtNum(R) + '이 되는 수는 ' + fmtNum(rg.lo) + '부터 ' + fmtNum(rg.hi) + '까지');
    sol += solStep('② ' + (askMax ? '가장 큰 수' : '가장 작은 수'), (askMax ? '범위의 맨 끝인 ' : '범위의 맨 처음인 ') + '<b>' + fmtNum(ans) + '</b>');
    sol += '<div class="sol-why">💡 ' + method + '한 결과가 ' + fmtNum(R) + '이 되는 수를 빠짐없이 범위로 잡은 뒤 양 끝을 봐요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + (method === '반올림' ? '반올림은 아래 자리 5부터 올라가니 ' + fmtNum(rg.lo) + '이 가장 작고 ' + fmtNum(rg.hi) + '이 가장 커요.' : method === '올림' ? '올림은 ' + fmtNum(R) + '까지는 그대로 ' + fmtNum(R) + '이에요. ' + fmtNum(R + 1) + '은 올림하면 ' + fmtNum(R + place) + '이 돼요.' : '버림은 ' + fmtNum(R) + '부터 ' + fmtNum(rg.hi) + '까지 모두 ' + fmtNum(R) + '이 돼요.') + '</div>';
    sol += '<div class="sol-final">정답: ' + fmtNum(ans) + '</div>';
    var wrongs = numWrongs(ans, [askMax ? rg.lo : rg.hi, R, askMax ? ans + 1 : ans - 1, askMax ? ans - 1 : ans + 1], '');
    return mkQ(1, q, nOpt(ans, ''), wrongs, sol, '', { kind: 's1revext', R: R, place: place, method: method, lo: rg.lo, hi: rg.hi, askMax: askMax, ans: ans });
  }

  /* ---------- 1-레전드 ③ : 범위 안의 배수 개수 ---------- */
  function u1_count_mult() {
    var k = pick([3, 4, 5, 6, 7, 8, 9]);
    var a = rnd(11, 45), b = a + rnd(18, 55);
    if (a % k === 0) a += 1; if (b % k === 0) b -= 1;
    var lowWord = pick(['이상', '이상', '초과']), highWord = pick(['이하', '이하', '미만']);
    var lo = a + (lowWord === '초과' ? 1 : 0), hi = b - (highWord === '미만' ? 1 : 0);
    var first = Math.ceil(lo / k) * k, last = Math.floor(hi / k) * k;
    var cnt = last >= first ? (last - first) / k + 1 : 0;
    if (cnt < 2) { b += 20; hi = b - (highWord === '미만' ? 1 : 0); first = Math.ceil(lo / k) * k; last = Math.floor(hi / k) * k; cnt = (last - first) / k + 1; }
    var q = '<b>' + a + ' ' + lowWord + ' ' + b + ' ' + highWord + '</b>인 자연수 중에서 <b>' + k + '의 배수</b>는 모두 몇 개일까요?';
    var sol = solStep('① 범위 확인', lo + '부터 ' + hi + '까지 (양 끝 포함 여부에 주의)');
    sol += solStep('② 첫 배수와 마지막 배수', k + '의 배수 중 처음은 <b>' + first + '</b>, 마지막은 <b>' + last + '</b>');
    sol += solStep('③ 개수 세기', first + ', ' + (first + k) + ', …, ' + last + ' → (' + last + ' − ' + first + ') ÷ ' + k + ' + 1 = <b>' + cnt + '개</b>');
    sol += '<div class="sol-why">💡 범위 양 끝보다 크거나 같은 첫 배수, 작거나 같은 마지막 배수를 찾아 세어요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + k + '의 배수를 ' + lo + '부터 세면 앞의 배수를 놓치거나, 범위 밖 배수(' + first + '−' + k + ', ' + (last + k) + ')까지 세기 쉬워요!</div>';
    sol += '<div class="sol-final">정답: ' + cnt + '개</div>';
    var wrongs = numWrongs(cnt, [Math.floor(hi / k), Math.floor(hi / k) - Math.floor((lo - 1) / k) + 1, cnt + 1, cnt - 1, cnt + 2], '개');
    return mkQ(1, q, nOpt(cnt, '개'), wrongs, sol, '', { kind: 's1countmult', k: k, a: a, b: b, lowWord: lowWord, highWord: highWord, lo: lo, hi: hi, first: first, last: last, cnt: cnt });
  }

  /* ---------- 1-레전드 ④ : 범위 안 자연수의 합 ---------- */
  function u1_sum_range() {
    var a = rnd(2, 12), b = a + rnd(4, 9);
    var lowWord = pick(['이상', '초과']), highWord = pick(['이하', '미만']);
    var lo = a + (lowWord === '초과' ? 1 : 0), hi = b - (highWord === '미만' ? 1 : 0);
    if (hi <= lo) { b += 2; hi = b - (highWord === '미만' ? 1 : 0); }
    var cnt = hi - lo + 1, sum = (lo + hi) * cnt / 2;
    var q = '<b>' + a + ' ' + lowWord + ' ' + b + ' ' + highWord + '</b>인 자연수를 모두 더하면 얼마일까요?';
    var sol = solStep('① 범위 안의 수', lo + '부터 ' + hi + '까지 모두 <b>' + cnt + '개</b>');
    sol += solStep('② 짝지어 더하기', '(' + lo + ' + ' + hi + ') = ' + (lo + hi) + ' → ' + (lo + hi) + ' × ' + cnt + ' ÷ 2');
    sol += solStep('③ 계산', (lo + hi) + ' × ' + cnt + ' ÷ 2 = <b>' + sum + '</b>');
    sol += '<div class="sol-why">💡 양 끝을 짝지어 더하면 (처음 + 끝)이 항상 같아요. 짝의 수 × (처음 + 끝) ÷ 2!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + (lowWord === '초과' ? a + ' 초과라서 ' + a + '을 빼고 더해야 해요.' : highWord === '미만' ? b + ' 미만이라서 ' + b + '을 빼고 더해야 해요.' : '개수를 ' + cnt + '개로 정확히 세야 해요.') + '</div>';
    sol += '<div class="sol-final">정답: ' + fmtNum(sum) + '</div>';
    var wrongs = numWrongs(sum, [sum + lo, sum - lo, sum + hi, sum - hi, Math.round(sum * 2), ((lo + hi) * (cnt + 1) / 2)], '');
    return mkQ(1, q, nOpt(sum, ''), wrongs, sol, '', { kind: 's1sumrange', a: a, b: b, lowWord: lowWord, highWord: highWord, lo: lo, hi: hi, cnt: cnt, sum: sum });
  }

  /* ---------- 1-문장제 ---------- */
  function s1_story_bus() {
    var n = rnd(41, 89); if (n % 10 === 0) n += 3;
    var seats = roundTo(n, 10, '올림'), ans = seats / 10;
    var q = '운동회에 학생 ' + n + '명이 가요. 버스 한 대에 10명씩 탈 수 있을 때, 학생 모두가 타려면 버스는 적어도 몇 대 필요할까요?';
    var sol = solStep('① 어림 방법', '학생 수 ' + n + '명을 십의 자리까지 <b>올림</b>해요.');
    sol += solStep('② 올림', n + ' → <b>' + seats + '명</b>');
    sol += solStep('③ 버스 수', seats + ' ÷ 10 = <b>' + ans + '대</b>');
    sol += '<div class="sol-why">💡 한 명도 빠지면 안 되니 넉넉하게 <b>올림</b>해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 버림하면 ' + roundTo(n, 10, '버림') + '명이라 ' + (n % 10) + '명이 탈 버스가 없어요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '대</div>';
    return mkQ(1, q, nOpt(ans, '대'), numWrongs(ans, [roundTo(n, 10, '버림') / 10, ans + 1, ans - 1], '대'), sol, '', { kind: 's1real', type: 'need', n: n, seats: seats, ans: ans, story: true, tmpl: 's1_story_bus' });
  }
  function s1_story_egg() {
    var n = rnd(41, 89); if (n % 10 === 0) n += 4;
    var ans = Math.floor(n / 10);
    var q = '달걀 ' + n + '개를 10개씩 상자에 담으려고 해요. 가득 담을 수 있는 상자는 몇 상자일까요?';
    var sol = solStep('① 어림 방법', '달걀 수 ' + n + '개를 십의 자리까지 <b>버림</b>해요.');
    sol += solStep('② 버림', n + ' → <b>' + (ans * 10) + '개</b>');
    sol += solStep('③ 상자 수', (ans * 10) + ' ÷ 10 = <b>' + ans + '상자</b>');
    sol += '<div class="sol-why">💡 가득 담을 수 있는 상자만 세니까 남는 ' + (n % 10) + '개는 버려요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 올림하면 남은 ' + (n % 10) + '개까지 상자 하나에 담게 돼요.</div>';
    sol += '<div class="sol-final">정답: ' + ans + '상자</div>';
    return mkQ(1, q, nOpt(ans, '상자'), numWrongs(ans, [roundTo(n, 10, '올림') / 10, ans + 1, ans - 1], '상자'), sol, '', { kind: 's1real', type: 'pack', n: n, ans: ans, story: true, tmpl: 's1_story_egg' });
  }
  function s1_story_money() {
    var n = rnd(1130, 9870); if (n % 100 === 0) n += 40;
    var ans = roundTo(n, 100, '반올림');
    var q = '지수는 저금통에 모은 돈 ' + fmtNum(n) + '원을 백의 자리까지 반올림하여 어림하려고 해요. 약 얼마라고 나타내면 될까요?';
    var sol = solStep('① 어림 방법', fmtNum(n) + '원을 백의 자리까지 <b>반올림</b>해요.');
    sol += solStep('② 한 자리 아래 수 보기', '십의 자리 수는 ' + (Math.floor(n / 10) % 10) + '이에요.');
    sol += solStep('③ 반올림', (Math.floor(n / 10) % 10) >= 5 ? '5 이상이니까 올림 → <b>' + fmtNum(ans) + '원</b>' : '4 이하니까 버림 → <b>' + fmtNum(ans) + '원</b>');
    sol += '<div class="sol-why">💡 반올림은 십의 자리 수가 5 이상이면 올리고, 4 이하면 버려요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 백의 자리 수가 아니라 <b>바로 아래 십의 자리 수</b>를 보고 반올림해요!</div>';
    sol += '<div class="sol-final">정답: ' + fmtNum(ans) + '원</div>';
    return mkQ(1, q, nOpt(ans, '원'), numWrongs(ans, [roundTo(n, 100, '올림'), roundTo(n, 100, '버림'), ans + 100, ans - 100], '원'), sol, '', { kind: 's1round', n: n, place: 100, method: '반올림', ans: ans, oth: { '올림': roundTo(n, 100, '올림'), '버림': roundTo(n, 100, '버림'), '반올림': ans }, story: true, tmpl: 's1_story_money' });
  }
  function s1_story_age() {
    var a = rnd(3, 9), b = a + rnd(4, 8);
    var lowWord = pick(['이상', '이상', '초과']), highWord = pick(['이하', '이하', '미만']);
    var lo = a + (lowWord === '초과' ? 1 : 0), hi = b - (highWord === '미만' ? 1 : 0);
    var cnt = hi - lo + 1;
    var q = '어린이 박물관은 ' + a + '세 ' + lowWord + ' ' + b + '세 ' + highWord + '인 어린이는 무료로 들어갈 수 있어요. 무료로 들어갈 수 있는 나이는 모두 몇 개일까요?';
    var sol = solStep('① 시작하는 나이', (lowWord === '초과' ? a + '세 초과 → ' + a + '세는 빼고 ' + lo + '세부터' : a + '세 이상 → ' + lo + '세부터'));
    sol += solStep('② 마지막 나이', (highWord === '미만' ? b + '세 미만 → ' + b + '세는 빼고 ' + hi + '세까지' : b + '세 이하 → ' + hi + '세까지'));
    sol += solStep('③ 개수', lo + '부터 ' + hi + '까지 → ' + hi + ' − ' + lo + ' + 1 = <b>' + cnt + '개</b>');
    sol += '<div class="sol-why">💡 이상·이하는 끝 수를 넣고, 초과·미만은 끝 수를 빼요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + b + ' − ' + a + '만 하면 개수가 하나 어긋나요. +1까지 꼭!</div>';
    sol += '<div class="sol-final">정답: ' + cnt + '개</div>';
    return mkQ(1, q, nOpt(cnt, '개'), numWrongs(cnt, [b - a + 1, b - a, b - a - 1], '개'), sol, '', { kind: 's1count', a: a, b: b, lowWord: lowWord, highWord: highWord, lo: lo, hi: hi, cnt: cnt, story: true, tmpl: 's1_story_age' });
  }
  function s1_story_shelf() {
    var n = rnd(1120, 1980); if (n % 100 === 0) n += 30;
    var cnt = Math.ceil(n / 100);
    var q = '도서관에 책 ' + fmtNum(n) + '권이 있어요. 책장 한 칸에 100권씩 꽂을 수 있을 때, 책을 모두 꽂으려면 책장은 적어도 몇 칸 필요할까요?';
    var sol = solStep('① 어림 방법', '책 수 ' + fmtNum(n) + '권을 백의 자리까지 <b>올림</b>해요.');
    sol += solStep('② 올림', fmtNum(n) + ' → <b>' + fmtNum(cnt * 100) + '권</b>');
    sol += solStep('③ 칸 수', fmtNum(cnt * 100) + ' ÷ 100 = <b>' + cnt + '칸</b>');
    sol += '<div class="sol-why">💡 남는 책이 있으면 칸이 하나 더 필요하니 <b>올림</b>해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 버림하면 ' + fmtNum(Math.floor(n / 100) * 100) + '권만 꽂을 수 있어요. 나머지 책은 갈 곳이 없어요!</div>';
    sol += '<div class="sol-final">정답: ' + cnt + '칸</div>';
    return mkQ(1, q, nOpt(cnt, '칸'), numWrongs(cnt, [Math.floor(n / 100), cnt + 1, cnt - 1], '칸'), sol, '', { kind: 's1real', type: 'need100', n: n, seats: cnt * 100, ans: cnt, story: true, tmpl: 's1_story_shelf' });
  }

  /* ---------- 1단원 풀 ---------- */
  var S1_EASY = [u1_inrange, u1_count_range, u1_numline, u1_round_easy];
  var S1_HARD = [u1_round_hard, u1_round_hard, u1_real_hard, u1_count_range];
  var S1_DEEP = [u1_rev_range, u1_rev_extreme, u1_count_mult, u1_sum_range];
  var S1_STORY = [['s1_story_bus', s1_story_bus], ['s1_story_egg', s1_story_egg], ['s1_story_money', s1_story_money], ['s1_story_age', s1_story_age], ['s1_story_shelf', s1_story_shelf]];

  /* ============================================================
     UNIT 2 — 분수의 곱셈
     루키(easy) · 프로(hard) · 레전드(deep) · 📝 문장제(story)
     ============================================================ */
  function fracMulQ(unit, a, b, k, kind, reversed) {
    /* frac / whole: (a/b) × k  또는  k × (a/b) */
    var n = a * k, dd = b;
    var ans = fOpt(n, dd); var g = gcdN(n, dd);
    var wrongs = fracWrongs(n, dd, [[a + k, b], [a, b * k], [a, b + k], [n, b + k], [n + b, b], [n + 1, b], [n - 1, b], [a * k, b * k + 1]]);
    var q = reversed
      ? '<span class="s52-eq">' + k + ' × ' + fracHTML(a, b, 'md') + ' = ?</span><br>' + REQ
      : '<span class="s52-eq">' + fracHTML(a, b, 'md') + ' × ' + k + ' = ?</span><br>' + REQ;
    var sol = solStep('① 분자에 자연수 곱하기', '분자 ' + a + ' × ' + k + ' = <b>' + n + '</b>, 분모는 그대로 ' + dd + ' → ' + fracHTML(n, dd, 'md'));
    if (g > 1) sol += solStep('② 약분하기', '분자와 분모를 공약수 ' + g + '으로 나누면 <b>' + ans.h + '</b>');
    else sol += solStep('② 약분 확인', '더 이상 약분할 수 없어요 → <b>' + ans.h + '</b>');
    sol += '<div class="sol-why">💡 분수에 자연수를 곱하면 <b>분자에만</b> 자연수를 곱해요. 분모는 그대로! (분수 ' + k + '묶음이니까요)</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 분모에도 ' + k + '을 곱하면 분수 값이 그대로 ' + fracHTML(a, b, 'sm') + '가 되어 버려요. 분자는 분자끼리만!</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + '</div>';
    return mkQ(unit, q, { h: ans.h, txt: ans.txt }, wrongs, sol, '', { kind: kind, a: a, b: b, k: k, n: n, d: dd, rn: ans.rn, rd: ans.rd, g: g, reversed: !!reversed });
  }
  function u2_frac_x_whole() { var b = rnd(3, 12), a = rnd(1, b - 1), k = rnd(2, 9); if (gcdN(a * k, b) === b) k = k === 9 ? 7 : k + 1; return fracMulQ(2, a, b, k, 's2fxw', false); }
  function u2_whole_x_frac() { var b = rnd(3, 12), a = rnd(1, b - 1), k = rnd(2, 9); if (gcdN(a * k, b) === b) k = k === 9 ? 7 : k + 1; return fracMulQ(2, a, b, k, 's2wxf', true); }
  function u2_unit_frac() {
    var b = rnd(3, 12), k = rnd(2, 9);
    var n = k, dd = b; var ans = fOpt(n, dd); var g = gcdN(n, dd);
    var wrongs = fracWrongs(n, dd, [[1, b * k], [k, b + k], [k + 1, b], [k - 1, b], [1, k], [k, b * k], [k + 1, b + 1]]);
    var q = '<span class="s52-eq">' + fracHTML(1, b, 'md') + ' × ' + k + ' = ?</span><br>' + REQ;
    var sol = solStep('① 분자에 자연수 곱하기', fracHTML('1', b, 'sm') + '은 ' + b + '조각 중 1조각! ' + k + '묶음이면 1 × ' + k + ' = <b>' + k + '</b>조각 → ' + fracHTML(k, b, 'md'));
    if (g > 1) sol += solStep('② 약분하기', '공약수 ' + g + '으로 나누면 <b>' + ans.h + '</b>');
    sol += '<div class="sol-why">💡 단위분수 ' + fracHTML(1, b, 'sm') + '이 ' + k + '개 있으면 분자가 ' + k + '인 분수가 돼요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 분모 ' + b + '에도 ' + k + '을 곱하면 안 돼요! 분모는 조각의 크기라서 그대로예요.</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + '</div>';
    return mkQ(2, q, { h: ans.h, txt: ans.txt }, wrongs, sol, '', { kind: 's2fxw', a: 1, b: b, k: k, n: n, d: dd, rn: ans.rn, rd: ans.rd, g: g, reversed: false });
  }
  function u2_frac_x_whole_big() { var b = pick([8, 9, 10, 12, 14, 15]), a = rnd(2, b - 2), k = rnd(4, 12); if (gcdN(a * k, b) === b) k += 1; return fracMulQ(2, a, b, k, 's2fxw', Math.random() < 0.3); }

  /* ---------- 2-프로 : 분수 × 분수 (격자 넓이) ---------- */
  function fracFracQ(unit, a, b, c, d, kind, opts) {
    opts = opts || {};
    var n = a * c, dd = b * d; var ans = fOpt(n, dd); var g = gcdN(n, dd);
    var wrongs = fracWrongs(n, dd, [{ un: n, d: dd }, [a + c, dd], [n, b + d], [a * d, b * c], [a + c, b + d], [n + 1, dd], [n - 1, dd], [n + b, dd]]);
    var lhs = fracHTML(a, b, 'md') + ' × ' + fracHTML(c, d, 'md');
    var q = (opts.prefix ? opts.prefix : '') + '<span class="s52-eq">' + lhs + ' = ?</span><br>' + REQ;
    var sol = solStep('① 분자끼리, 분모끼리 곱하기', '(' + a + ' × ' + c + ') / (' + b + ' × ' + d + ') = ' + fracHTML(n, dd, 'md'));
    if (g > 1) sol += solStep('② 약분하기', '공약수 ' + g + '으로 나누면 <b>' + ans.h + '</b>');
    else sol += solStep('② 약분 확인', '더 이상 약분할 수 없어요 → <b>' + ans.h + '</b>');
    sol += '<div class="sol-why">💡 가로 ' + fracHTML(a, b, 'sm') + ' × 세로 ' + fracHTML(c, d, 'sm') + ' 직사각형의 넓이: 가로 칸 수 × 세로 칸 수를 세면 (' + a + '×' + c + ')칸 / (' + b + '×' + d + ')칸!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 분모끼리 더하거나(' + (b + d) + '), 가운데끼리 곱하면(×) 안 돼요. 분모는 전체 칸 수라서 곱해요!</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + '</div>';
    return mkQ(unit, q, { h: ans.h, txt: ans.txt }, wrongs, sol, opts.vis || '', { kind: kind, a: a, b: b, c: c, d: d, n: n, dAll: dd, rn: ans.rn, rd: ans.rd, g: g, story: !!opts.story, tmpl: opts.tmpl || '' });
  }
  function u2_proper_x_proper() {
    var b = rnd(2, 9), d = rnd(2, 9), a = rnd(1, b - 1), c = rnd(1, d - 1);
    if (b * d > 60) d = rnd(2, 6);
    if (Math.random() < 0.5) { /* 대각선 약분이 생기도록 분자·분모를 짝지어 고르기 */ var f = pick([2, 3]); if (d * f <= 9) { c = Math.min(d - 1, c); } }
    return fracFracQ(2, a, b, c, d, 's2fxf');
  }

  /* ---------- 2-프로 : 대분수 × 자연수 / 자연수 × 대분수 ---------- */
  function mixedWholeQ(unit, reversed) {
    var d = pick([2, 3, 4, 5, 6]), n = rnd(1, d - 1), w = rnd(1, 4), k = rnd(2, 7);
    var impN = w * d + n;
    var pN = impN * k, pD = d; var g = gcdN(pN, pD); var ans = fOpt(pN, pD);
    var wrongs = fracWrongs(pN, pD, [[w * n * k, d], [impN + k, d], [pN, d * k], [w * d + n * k, d], [pN + 1, d], [pN - 1, d], [impN * k, d * k + 1]]);
    var lhs = reversed ? (k + ' × ' + mixedHTML(w, n, d, 'md')) : (mixedHTML(w, n, d, 'md') + ' × ' + k);
    var q = '<span class="s52-eq">' + lhs + ' = ?</span><br>' + REQ;
    var sol = solStep('① 대분수 → 가분수', '대분수 ' + mixedHTML(w, n, d, 'sm') + ' = (' + w + ' × ' + d + ' + ' + n + ') / ' + d + ' = ' + fracHTML(impN, d, 'md') + ' (' + impN + '조각이에요)');
    sol += solStep('② 분자에 자연수 곱하기', fracHTML(impN, d, 'sm') + ' × ' + k + ' = ' + fracHTML(impN + ' × ' + k, d, 'sm') + ' = ' + fracHTML(pN, d, 'md'));
    if (g > 1) sol += solStep('③ 약분하기', '공약수 ' + g + '으로 나누면 <b>' + ans.h + '</b>');
    else sol += solStep('③ 약분 확인', '더 이상 약분할 수 없어요 → <b>' + ans.h + '</b>');
    sol += '<div class="sol-why">💡 대분수는 먼저 가분수로 바꾸고, 분자에만 자연수를 곱해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 정수 부분 ' + w + '에만 ' + k + '을 곱하거나 분모까지 곱하면 안 돼요! 가분수로 바꾼 뒤 <b>분자에만</b> 곱해요.</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + '</div>';
    return mkQ(unit, q, { h: ans.h, txt: ans.txt }, wrongs, sol, '', { kind: reversed ? 's2wmx' : 's2mxw', w: w, n: n, d: d, k: k, impN: impN, pN: pN, pD: pD, rn: ans.rn, rd: ans.rd, g: g, reversed: !!reversed });
  }
  function u2_mixed_x_whole() { return mixedWholeQ(2, false); }
  function u2_whole_x_mixed() { return mixedWholeQ(2, true); }

  /* ---------- 2-레전드 ① : 대분수 × 대분수 ---------- */
  function u2_mixed_x_mixed() {
    var d1 = pick([2, 3, 4, 5, 6]), n1 = rnd(1, d1 - 1), w1 = rnd(1, 4);
    var d2 = pick([2, 3, 4, 5, 6]), n2 = rnd(1, d2 - 1), w2 = rnd(1, 4);
    var N1 = w1 * d1 + n1, N2 = w2 * d2 + n2;
    var pN = N1 * N2, pD = d1 * d2; var g = gcdN(pN, pD); var ans = fOpt(pN, pD);
    var wrongs = fracWrongs(pN, pD, [{ un: pN, d: pD }, [w1 * n1 * w2 * n2, pD], [pN, d1 + d2], [N1 + N2, pD], [pN + 1, pD], [pN - 1, pD]]);
    var q = '<span class="s52-eq">' + mixedHTML(w1, n1, d1, 'md') + ' × ' + mixedHTML(w2, n2, d2, 'md') + ' = ?</span><br>' + REQ;
    var sol = solStep('① 대분수 → 가분수 (둘 다)', mixedHTML(w1, n1, d1, 'sm') + ' = ' + fracHTML(N1, d1, 'md') + ', ' + mixedHTML(w2, n2, d2, 'sm') + ' = ' + fracHTML(N2, d2, 'md'));
    sol += solStep('② 분자끼리, 분모끼리', '(' + N1 + ' × ' + N2 + ') / (' + d1 + ' × ' + d2 + ') = ' + fracHTML(pN, pD, 'md'));
    if (g > 1) sol += solStep('③ 약분하기', '공약수 ' + g + '으로 나누면 <b>' + ans.h + '</b>');
    else sol += solStep('③ 약분 확인', '더 이상 약분할 수 없어요 → <b>' + ans.h + '</b>');
    sol += '<div class="sol-why">💡 대분수끼리 곱할 때도 순서는 똑같아요: ① 가분수로 바꾸기 → ② 분자끼리·분모끼리 곱하기 → ③ 약분!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 정수 부분끼리, 분수 부분끼리 따로따로 곱하면 안 돼요. 꼭 가분수로 바꿔서 곱해요!</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + '</div>';
    return mkQ(2, q, { h: ans.h, txt: ans.txt }, wrongs, sol, '', { kind: 's2mxm', w1: w1, n1: n1, d1: d1, w2: w2, n2: n2, d2: d2, N1: N1, N2: N2, pN: pN, pD: pD, rn: ans.rn, rd: ans.rd, g: g });
  }

  /* ---------- 2-레전드 ② : □ 안에 알맞은 수 ---------- */
  function u2_blank_num() {
    var b = pick([3, 4, 5, 6, 8, 9]), d = pick([2, 3, 4, 5, 6]), c = rnd(1, d - 1), x = rnd(1, b - 1);
    var prodN = x * c, prodD = b * d; var r = reduceFrac(prodN, prodD);
    var q = '<span class="s52-eq">' + fracHTML('□', b, 'md') + ' × ' + fracHTML(c, d, 'md') + ' = ' + fracHTML(r.n, r.d, 'md') + '</span><br>□ 안에 알맞은 자연수는?';
    var wrongs = numWrongs(x, [b, x + 1, x - 1, x + 2, d, c], '');
    var sol = solStep('① 분자끼리, 분모끼리 곱한 모양', '(□ × ' + c + ') / (' + b + ' × ' + d + ') = ' + fracHTML(r.n, r.d, 'md'));
    sol += solStep('② 분모 계산', b + ' × ' + d + ' = <b>' + prodD + '</b> → ' + fracHTML(r.n, r.d, 'md') + '에 분모가 ' + prodD + '가 되도록 분자를 되돌리면 ' + fracHTML(prodN, prodD, 'md'));
    sol += solStep('③ □ 구하기', '□ × ' + c + ' = ' + prodN + ' → ' + prodN + ' ÷ ' + c + ' = <b>' + x + '</b>');
    sol += '<div class="sol-why">💡 □를 넣은 식을 분자끼리·분모끼리 곱한 식으로 쓰고, 분자를 비교해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: □에 ' + b + '(분모)를 그대로 쓴다든지, 곱해야 할 수를 더하는 실수를 조심해요!</div>';
    sol += '<div class="sol-final">정답: ' + x + '</div>';
    return mkQ(2, q, nOpt(x, ''), wrongs, sol, '', { kind: 's2blank', b: b, c: c, d: d, x: x, prodN: prodN, prodD: prodD, rn: r.n, rd: r.d });
  }

  /* ---------- 2-레전드 ③ : 곱이 가장 큰 것 고르기 ---------- */
  function u2_biggest() {
    var pairs = [], seen = {}, guard = 0;
    while (pairs.length < 4 && guard < 300) {
      guard++;
      var b = rnd(2, 9), d = rnd(2, 9), a = rnd(1, b - 1), c = rnd(1, d - 1);
      var n = a * c, dd = b * d; var r = reduceFrac(n, dd); var key = r.n + '/' + r.d;
      if (seen[key]) continue;
      /* 너무 작거나 너무 큰 값은 제외 (비교를 의미 있게) */
      if (r.n / r.d < 0.1 || r.n / r.d > 0.95) continue;
      seen[key] = 1; pairs.push({ a: a, b: b, c: c, d: d, rn: r.n, rd: r.d, val: r.n / r.d });
    }
    if (pairs.length < 4) return u2_proper_x_proper();
    var best = 0; for (var i = 1; i < 4; i++) if (pairs[i].val > pairs[best].val + 1e-9) best = i;
    pairs.forEach(function (p) { p.txt = p.a + '/' + p.b + ' × ' + p.c + '/' + p.d; p.h = fracHTML(p.a, p.b, 'md') + ' × ' + fracHTML(p.c, p.d, 'md'); });
    var opts = pairs.map(function (p) { return { h: p.h, txt: p.txt, ok: p === pairs[best] }; });
    var correct = pairs[best];
    var wrongs = pairs.filter(function (p) { return p !== correct; }).map(function (p) { return { h: p.h, txt: p.txt }; });
    var q = '다음 중 두 분수의 곱이 <b>가장 큰</b> 것은?';
    var list = pairs.map(function (p) { return p.h + ' = ' + fracHTML(p.rn, p.rd, 'sm'); }).join('&nbsp;&nbsp; ');
    var sol = solStep('① 네 곱을 모두 계산', list);
    sol += solStep('② 크기 비교', pairs.slice().sort(function (x, y) { return y.val - x.val; }).map(function (p) { return p.h + ' = ' + fracHTML(p.rn, p.rd, 'sm'); }).join(' &gt; '));
    sol += solStep('③ 가장 큰 곱', '<b>' + correct.h + ' = ' + fracHTML(correct.rn, correct.rd, 'md') + '</b>');
    sol += '<div class="sol-why">💡 분수의 곱은 분자끼리, 분모끼리 곱해 기약분수로 만든 뒤 분모를 같게 해서 비교하면 정확해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 분모가 큰 분수는 작아 보이지만 곱하는 수에 따라 결과가 달라요. 꼭 계산해서 비교해요!</div>';
    sol += '<div class="sol-final">정답: ' + correct.h + '</div>';
    return mkQ(2, q, { h: correct.h, txt: correct.txt }, wrongs, sol, '', { kind: 's2biggest', pairs: pairs.map(function (p) { return { a: p.a, b: p.b, c: p.c, d: p.d, rn: p.rn, rd: p.rd, txt: p.txt, best: p === correct }; }), ansTxt: correct.txt });
  }

  /* ---------- 2-레전드 ④ : 세 분수의 곱 ---------- */
  function u2_three_frac() {
    var a = rnd(1, 4), b = rnd(a + 1, 6), c = rnd(1, 4), d = rnd(c + 1, 6), e = rnd(1, 4), f = rnd(e + 1, 6);
    var n = a * c * e, dd = b * d * f; var ans = fOpt(n, dd); var g = gcdN(n, dd);
    var wrongs = fracWrongs(n, dd, [{ un: n, d: dd }, [a + c + e, b + d + f], [n, b + d + f], [a + c + e, dd], [n + 1, dd], [n - 1, dd]]);
    var q = '<span class="s52-eq">' + fracHTML(a, b, 'md') + ' × ' + fracHTML(c, d, 'md') + ' × ' + fracHTML(e, f, 'md') + ' = ?</span><br>' + REQ;
    var sol = solStep('① 앞의 두 분수 곱하기', fracHTML(a, b, 'sm') + ' × ' + fracHTML(c, d, 'sm') + ' = ' + fracHTML(a * c, b * d, 'md'));
    sol += solStep('② 세 번째 분수 곱하기', fracHTML(a * c, b * d, 'sm') + ' × ' + fracHTML(e, f, 'sm') + ' = ' + fracHTML(n, dd, 'md'));
    if (g > 1) sol += solStep('③ 약분하기', '공약수 ' + g + '으로 나누면 <b>' + ans.h + '</b>');
    else sol += solStep('③ 약분 확인', '더 이상 약분할 수 없어요 → <b>' + ans.h + '</b>');
    sol += '<div class="sol-why">💡 세 분수를 곱할 때도 분자끼리·분모끼리 한꺼번에 곱해도 똑같아요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 분수를 더하듯 분모를 통일하면 안 돼요! 곱에서는 분모끼리 곱해요.</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + '</div>';
    return mkQ(2, q, { h: ans.h, txt: ans.txt }, wrongs, sol, '', { kind: 's2three', a: a, b: b, c: c, d: d, e: e, f: f, n: n, dAll: dd, rn: ans.rn, rd: ans.rd, g: g });
  }

  /* ---------- 2-문장제 ---------- */
  function s2_story_recipe() {
    var b = pick([2, 3, 4, 5, 6, 8]), a = rnd(1, b - 1), k = rnd(2, 5);
    var n = a * k; var ans = fOpt(n, b); var g = gcdN(n, b);
    var q = '쿠키 1판을 만드는 데 밀가루가 ' + fracHTML(a, b, 'md') + '컵 필요해요. 쿠키 ' + k + '판을 만드려면 밀가루는 몇 컵 필요할까요?<br>' + REQ;
    var sol = solStep('① 무엇을 구하나요?', fracHTML(a, b, 'sm') + '컵이 ' + k + '번, 즉 ' + fracHTML(a, b, 'sm') + ' × ' + k);
    sol += solStep('② 분자에 자연수 곱하기', '(' + a + ' × ' + k + ') / ' + b + ' = ' + fracHTML(n, b, 'md'));
    if (g > 1) sol += solStep('③ 약분하기', '공약수 ' + g + '으로 나누면 <b>' + ans.h + '</b>');
    sol += '<div class="sol-why">💡 1판에 ' + fracHTML(a, b, 'sm') + '컵이면 ' + k + '판은 ' + k + '묶음이에요. 분자에만 ' + k + '을 곱해요!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 분모 ' + b + '에도 ' + k + '을 곱하지 마세요. 분모는 한 판의 조각 수예요.</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + '컵</div>';
    return mkQ(2, q, { h: ans.h, txt: ans.txt }, fracWrongs(n, b, [[a + k, b], [a, b * k], [n, b + k], [n + 1, b], [n - 1, b]]), sol, '', { kind: 's2fxw', a: a, b: b, k: k, n: n, d: b, rn: ans.rn, rd: ans.rd, g: g, story: true, tmpl: 's2_story_recipe' });
  }
  function s2_story_ribbon() {
    var d = pick([2, 3, 4, 5]), n = rnd(1, d - 1), w = rnd(1, 3), k = rnd(2, 5);
    var impN = w * d + n, pN = impN * k, pD = d; var g = gcdN(pN, pD); var ans = fOpt(pN, pD);
    var q = '리본 1개를 만드는 데 ' + mixedHTML(w, n, d, 'md') + ' m가 필요해요. 리본 ' + k + '개를 만드려면 리본은 모두 몇 m 필요할까요?<br>' + REQ;
    var sol = solStep('① 대분수 → 가분수', mixedHTML(w, n, d, 'sm') + ' = ' + fracHTML(impN, d, 'sm'));
    sol += solStep('② 분자에 자연수 곱하기', fracHTML(impN, d, 'sm') + ' × ' + k + ' = ' + fracHTML(pN, d, 'md'));
    if (g > 1) sol += solStep('③ 약분하기', '공약수 ' + g + '으로 나누면 <b>' + ans.h + '</b>');
    sol += '<div class="sol-why">💡 대분수는 가분수로 바꾼 뒤 분자에만 ' + k + '을 곱해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 정수 부분 ' + w + '에만 ' + k + '을 곱하면 분수 부분을 빼먹게 돼요!</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + ' m</div>';
    return mkQ(2, q, { h: ans.h, txt: ans.txt }, fracWrongs(pN, pD, [[w * n * k, d], [impN + k, d], [pN, d * k], [pN + 1, d], [pN - 1, d]]), sol, '', { kind: 's2mxw', w: w, n: n, d: d, k: k, impN: impN, pN: pN, pD: pD, rn: ans.rn, rd: ans.rd, g: g, story: true, tmpl: 's2_story_ribbon' });
  }
  function s2_story_use() {
    var b = pick([3, 4, 5, 6, 8, 9, 10]), a = rnd(1, b - 1), d = pick([2, 3, 4, 5, 6]), c = rnd(1, d - 1);
    return fracFracQ(2, a, b, c, d, 's2fxf', { prefix: '리본 ' + fracHTML(a, b, 'md') + ' m 중에서 ' + fracHTML(c, d, 'md') + '만큼을 사용했어요. 사용한 리본은 몇 m일까요?<br>', story: true, tmpl: 's2_story_use' });
  }
  function s2_story_field() {
    var b = pick([2, 3, 4, 5, 6]), a = rnd(1, b - 1), d = pick([2, 3, 4, 5, 6]), c = rnd(1, d - 1);
    return fracFracQ(2, a, b, c, d, 's2fxf', { prefix: '가로 ' + fracHTML(a, b, 'md') + ' m, 세로 ' + fracHTML(c, d, 'md') + ' m인 직사각형 모양 화단의 넓이는 몇 m²일까요?<br>', story: true, tmpl: 's2_story_field' });
  }
  function s2_story_walk() {
    var d1 = pick([2, 3, 4]), n1 = rnd(1, d1 - 1), w1 = rnd(1, 3), d2 = pick([2, 3, 4]), n2 = rnd(1, d2 - 1), w2 = rnd(1, 2);
    var N1 = w1 * d1 + n1, N2 = w2 * d2 + n2; var pN = N1 * N2, pD = d1 * d2; var g = gcdN(pN, pD); var ans = fOpt(pN, pD);
    var q = '1시간에 ' + mixedHTML(w1, n1, d1, 'md') + ' km를 걷는 사람이 ' + mixedHTML(w2, n2, d2, 'md') + '시간 동안 걸었어요. 걸은 거리는 모두 몇 km일까요?<br>' + REQ;
    var sol = solStep('① 대분수 → 가분수', mixedHTML(w1, n1, d1, 'sm') + ' = ' + fracHTML(N1, d1, 'sm') + ', ' + mixedHTML(w2, n2, d2, 'sm') + ' = ' + fracHTML(N2, d2, 'sm'));
    sol += solStep('② 분자끼리, 분모끼리', '(' + N1 + ' × ' + N2 + ') / (' + d1 + ' × ' + d2 + ') = ' + fracHTML(pN, pD, 'md'));
    if (g > 1) sol += solStep('③ 약분하기', '공약수 ' + g + '으로 나누면 <b>' + ans.h + '</b>');
    sol += '<div class="sol-why">💡 (1시간에 걸은 거리) × (걸은 시간) = 전체 거리! 대분수는 가분수로 바꿔서 곱해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 정수 부분끼리 따로 곱하면 안 돼요. 가분수로 바꾼 뒤 분자끼리·분모끼리!</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + ' km</div>';
    return mkQ(2, q, { h: ans.h, txt: ans.txt }, fracWrongs(pN, pD, [{ un: pN, d: pD }, [w1 * n1 * w2 * n2, pD], [pN, d1 + d2], [N1 + N2, pD], [pN + 1, pD], [pN - 1, pD]]), sol, '', { kind: 's2mxm', w1: w1, n1: n1, d1: d1, w2: w2, n2: n2, d2: d2, N1: N1, N2: N2, pN: pN, pD: pD, rn: ans.rn, rd: ans.rd, g: g, story: true, tmpl: 's2_story_walk' });
  }

  /* ---------- 2단원 풀 ---------- */
  var S2_EASY = [u2_frac_x_whole, u2_whole_x_frac, u2_unit_frac, u2_frac_x_whole];
  var S2_HARD = [u2_proper_x_proper, u2_proper_x_proper, u2_mixed_x_whole, u2_whole_x_mixed, u2_frac_x_whole_big];
  var S2_DEEP = [u2_mixed_x_mixed, u2_blank_num, u2_biggest, u2_three_frac];
  var S2_STORY = [['s2_story_recipe', s2_story_recipe], ['s2_story_ribbon', s2_story_ribbon], ['s2_story_use', s2_story_use], ['s2_story_field', s2_story_field], ['s2_story_walk', s2_story_walk]];

  /* ============================================================
     UNIT 3 — 합동과 대칭
     루키(easy) · 프로(hard) · 레전드(deep) · 📝 문장제(story)
     ============================================================ */
  var S52_SHAPES = {
    equi: { name: '정삼각형', axes: 3, trap: 1, line: true, point: false },
    isos: { name: '이등변삼각형', axes: 1, trap: 3, line: true, point: false },
    square: { name: '정사각형', axes: 4, trap: 2, line: true, point: true },
    rect: { name: '직사각형', axes: 2, trap: 4, line: true, point: true },
    rhom: { name: '마름모', axes: 2, trap: 4, line: true, point: true },
    para: { name: '평행사변형', axes: 0, trap: 2, line: false, point: true }
  };
  function shapeSVG(key, opt) {
    opt = opt || {};
    var fill = opt.fill || '#e0f2fe', stroke = opt.stroke || '#1d4ed8', sw = opt.sw || 3.2;
    var pts, extra = '';
    if (key === 'equi') pts = [[120, 18], [28, 150], [212, 150]];
    else if (key === 'isos') pts = [[120, 14], [64, 150], [176, 150]];
    else if (key === 'square') pts = [[62, 22], [178, 22], [178, 138], [62, 138]];
    else if (key === 'rect') pts = [[28, 40], [212, 40], [212, 122], [28, 122]];
    else if (key === 'para') pts = [[66, 32], [224, 32], [174, 130], [16, 130]];
    else if (key === 'rhom') pts = [[120, 14], [204, 80], [120, 146], [36, 80]];
    else if (key === 'trap') pts = [[72, 36], [168, 36], [216, 140], [24, 140]];
    else pts = [[120, 18], [28, 150], [212, 150]];
    var pstr = pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ');
    var s = '<svg class="r4-svg s52-svg" viewBox="0 0 240 168" role="img" aria-label="' + (S52_SHAPES[key] ? S52_SHAPES[key].name : '도형') + '">';
    s += '<polygon points="' + pstr + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
    if (key === 'isos') { /* 같은 두 변에 짧은 눈금 */ s += '<line x1="85" y1="86" x2="91" y2="78" stroke="#c2410c" stroke-width="3"/><line x1="149" y1="86" x2="155" y2="78" stroke="#c2410c" stroke-width="3"/>'; }
    if (key === 'equi') { s += '<line x1="68" y1="92" x2="74" y2="84" stroke="#c2410c" stroke-width="3"/><line x1="88" y1="138" x2="94" y2="130" stroke="#c2410c" stroke-width="3"/><line x1="148" y1="130" x2="154" y2="138" stroke="#c2410c" stroke-width="3"/>'; }
    if (key === 'square' || key === 'rect') { /* 네 각 직각 표시 */ pts.forEach(function (p, i) { var q = pts[(i + 1) % 4], r = pts[(i + 3) % 4]; var ux = (q[0] - p[0]) / 10, uy = (q[1] - p[1]) / 10, vx = (r[0] - p[0]) / 10, vy = (r[1] - p[1]) / 10; s += '<path d="M ' + (p[0] + ux * 1) + ' ' + (p[1] + uy * 1) + ' L ' + (p[0] + ux + vx) + ' ' + (p[1] + uy + vy) + ' L ' + (p[0] + vx * 1) + ' ' + (p[1] + vy * 1) + '" fill="none" stroke="#0b1930" stroke-width="2"/>'; }); }
    s += extra;
    s += '</svg>';
    return s;
  }
  /* 합동인 두 삼각형 (꼭짓점 ㄱㄴㄷ · ㄹㅁㅂ) */
  function congruentSVG(opt) {
    opt = opt || {};
    var A = [[112, 24], [30, 142], [206, 128]];
    var B = A.map(function (p) { return [p[0] + 232, p[1]]; });
    var la = ['ㄱ', 'ㄴ', 'ㄷ'], lb = ['ㄹ', 'ㅁ', 'ㅂ'];
    var s = '<svg class="r4-svg s52-svg" viewBox="0 0 460 176" role="img" aria-label="합동인 두 삼각형 ㄱㄴㄷ과 ㄹㅁㅂ">';
    [A, B].forEach(function (T, ti) {
      s += '<polygon points="' + T.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') + '" fill="' + (ti ? 'rgba(250,204,21,.32)' : 'rgba(56,189,248,.28)') + '" stroke="' + (ti ? '#b45309' : '#1d4ed8') + '" stroke-width="3" stroke-linejoin="round"/>';
    });
    var off = [[0, -10], [-16, 14], [16, 12]];
    [A, B].forEach(function (T, ti) {
      T.forEach(function (p, i) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="' + (ti ? '#b45309' : '#1d4ed8') + '"/>'; s += '<text x="' + (p[0] + off[i][0]) + '" y="' + (p[1] + off[i][1]) + '" font-size="17" font-weight="900" fill="#0b1930" text-anchor="middle">' + (ti ? lb[i] : la[i]) + '</text>'; });
    });
    s += '</svg>';
    return s;
  }

  /* ---------- 3-루키 : 대응변 · 대응각 · 대응변 길이 ---------- */
  function u3_corr_side() {
    var sidesA = ['ㄱㄴ', 'ㄴㄷ', 'ㄷㄱ'], sidesB = ['ㄹㅁ', 'ㅁㅂ', 'ㅂㄹ'];
    var idx = rnd(0, 2);
    var correct = sidesB[idx];
    var wrongs = tOptArr([sidesB[(idx + 1) % 3], sidesA[(idx + 1) % 3], sidesB[(idx + 2) % 3]]);
    var q = '삼각형 ㄱㄴㄷ과 삼각형 ㄹㅁㅂ은 서로 <b>합동</b>입니다.<br>변 ' + sidesA[idx] + '에 대응하는 변은 어느 것일까요?';
    var ax = ['ㄱ', 'ㄴ', 'ㄷ'][idx], ay = ['ㄱ', 'ㄴ', 'ㄷ'][(idx + 1) % 3], bx = ['ㄹ', 'ㅁ', 'ㅂ'][idx], by = ['ㄹ', 'ㅁ', 'ㅂ'][(idx + 1) % 3];
    var sol = solStep('① 대응점 찾기', '합동인 삼각형은 꼭짓점 순서대로 대응해요: ㄱ↔ㄹ, ㄴ↔ㅁ, ㄷ↔ㅂ');
    sol += solStep('② 변의 양 끝 점을 대응시키기', '변 ' + sidesA[idx] + '의 양 끝 점은 ' + ax + ', ' + ay + '. 대응점은 ' + bx + ', ' + by + ' → 대응변은 <b>' + correct + '</b>');
    sol += '<div class="sol-why">💡 대응점끼리 이으면 대응변이 돼요. 꼭짓점을 쓰인 순서 그대로 짝지어요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + wrongs[0].txt + '은 ' + sidesA[(idx + 1) % 3] + '의 대응변이에요. 변의 양 끝 점을 꼭 대응점으로 바꿔 보세요!</div>';
    sol += '<div class="sol-final">정답: ' + correct + '</div>';
    return mkQ(3, q, tOpt(correct), wrongs, sol, congruentSVG(), { kind: 's3corrside', idx: idx, correct: correct });
  }
  function tOptArr(arr) { var out = [], seen = {}; for (var i = 0; i < arr.length; i++) { if (seen[arr[i]]) continue; seen[arr[i]] = 1; out.push(tOpt(arr[i])); } return out; }

  function u3_corr_angle() {
    var angA = ['ㄱ', 'ㄴ', 'ㄷ'], angB = ['ㄹ', 'ㅁ', 'ㅂ']; var idx = rnd(0, 2);
    var correct = '각 ' + angB[idx];
    var wrongs = ['각 ' + angA[idx], '각 ' + angB[(idx + 1) % 3], '각 ' + angA[(idx + 1) % 3]].map(tOpt);
    var q = '삼각형 ㄱㄴㄷ과 삼각형 ㄹㅁㅂ은 서로 <b>합동</b>입니다.<br>' + correct.replace(angB[idx], angA[idx]) + '에 대응하는 각은 어느 것일까요?';
    var sol = solStep('① 대응점 찾기', '꼭짓점 순서대로 ㄱ↔ㄹ, ㄴ↔ㅁ, ㄷ↔ㅂ');
    sol += solStep('② 대응각 찾기', '각 ' + angA[idx] + '은 꼭짓점 ' + angA[idx] + '에 있는 각 → 대응점 ' + angB[idx] + '에 있는 각 → <b>' + correct + '</b>');
    sol += '<div class="sol-why">💡 대응점에 있는 각이 대응각이에요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + wrongs[0].txt + '은 같은 삼각형의 각이에요. 다른 삼각형에서 대응하는 각을 찾아야 해요!</div>';
    sol += '<div class="sol-final">정답: ' + correct + '</div>';
    return mkQ(3, q, tOpt(correct), wrongs, sol, congruentSVG(), { kind: 's3corrangle', idx: idx, correct: correct });
  }

  function u3_corr_len() {
    var sidesA = ['ㄱㄴ', 'ㄴㄷ', 'ㄷㄱ'], sidesB = ['ㄹㅁ', 'ㅁㅂ', 'ㅂㄹ'];
    var idx = rnd(0, 2); var x = rnd(4, 12);
    var q = '삼각형 ㄱㄴㄷ과 삼각형 ㄹㅁㅂ은 서로 <b>합동</b>입니다.<br>변 ' + sidesA[idx] + '의 길이가 ' + x + ' cm일 때, 변 ' + sidesB[idx] + '의 길이는 몇 cm일까요?';
    var sol = solStep('① 대응변 찾기', '변 ' + sidesA[idx] + '에 대응하는 변은 <b>변 ' + sidesB[idx] + '</b>');
    sol += solStep('② 합동의 성질', '합동인 두 도형은 <b>대응변의 길이가 서로 같아요</b>.');
    sol += solStep('③ 답', '변 ' + sidesB[idx] + '의 길이 = 변 ' + sidesA[idx] + '의 길이 = <b>' + x + ' cm</b>');
    sol += '<div class="sol-why">💡 합동이면 대응변의 길이는 항상 같아요. 모양이 같으니 길이도 그대로!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 대응변을 찾지 않으면 다른 변의 길이를 고르기 쉬워요. 먼저 대응관계를 확인!</div>';
    sol += '<div class="sol-final">정답: ' + x + ' cm</div>';
    return mkQ(3, q, nOpt(x, 'cm'), numWrongs(x, [x + 1, x - 1, x + 2, x * 2], 'cm'), sol, congruentSVG(), { kind: 's3corrlen', idx: idx, x: x });
  }

  /* ---------- 3-루키·프로 : 대칭축 개수 ---------- */
  function axesQ(unit, key) {
    var sh = S52_SHAPES[key]; var ans = sh.axes;
    var wrongs = numWrongs(ans, [sh.trap, ans + 1, ans - 1, ans + 2], '개');
    var q = '오른쪽 <b>' + sh.name + '</b>의 대칭축은 모두 몇 개일까요?';
    var sol = solStep('① 대칭축이 뭐예요?', '도형을 그 선을 따라 접었을 때 <b>완전히 겹치는 선</b>이에요.');
    if (key === 'equi') sol += solStep('② 접어 보기', '세 꼭짓점에서 마주 보는 변의 한가운데를 지나는 선 3개 → <b>3개</b>');
    else if (key === 'isos') sol += solStep('② 접어 보기', '두 같은 변이 만나는 꼭짓점에서 밑변의 한가운데를 지나는 선 1개 → <b>1개</b>');
    else if (key === 'square') sol += solStep('② 접어 보기', '가로·세로·두 대각선, 모두 4개 → <b>4개</b>');
    else if (key === 'rect') sol += solStep('② 접어 보기', '가로 한가운데·세로 한가운데 2개 (대각선으로 접으면 겹치지 않아요!) → <b>2개</b>');
    else if (key === 'rhom') sol += solStep('② 접어 보기', '두 대각선 2개 → <b>2개</b>');
    else sol += solStep('② 접어 보기', '어느 방향으로 접어도 정확히 겹치지 않아요 → <b>0개</b>');
    sol += '<div class="sol-why">💡 도형을 움직이지 말고, 접었을 때 양쪽이 포개지는 선을 하나씩 찾아요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + (key === 'rect' ? '직사각형의 대각선으로 접으면 꼭짓점이 빗나가요! 대칭축은 2개뿐.' : key === 'square' ? '정사각형은 대각선도 대칭축이에요! 가로·세로만 세면 2개에서 멈추게 돼요.' : key === 'para' ? '평행사변형은 접으면 겹치지 않아요. 대각선은 대칭축이 아니에요!' : key === 'rhom' ? '마름모는 대각선 2개만 대칭축이에요 (정사각형처럼 4개가 아님!).' : key === 'equi' ? '정삼각형은 1개가 아니라 3개!' : '이등변삼각형은 1개뿐이에요.') + '</div>';
    sol += '<div class="sol-final">정답: ' + ans + '개</div>';
    return mkQ(unit, q, nOpt(ans, '개'), wrongs, sol, shapeSVG(key), { kind: 's3axes', shape: key, ans: ans });
  }
  function u3_axes_easy() { return axesQ(3, pick(['equi', 'square', 'rect', 'isos'])); }
  function u3_axes_hard() { return axesQ(3, pick(['rhom', 'para', 'rect', 'square', 'isos', 'equi'])); }

  /* ---------- 3-프로 : 선대칭도형 / 점대칭도형 구분 ---------- */
  var SYM_TYPES = ['선대칭도형만', '점대칭도형만', '둘 다 해당', '둘 다 아님'];
  function symTypeOf(key) { var s = S52_SHAPES[key]; return s.line && s.point ? '둘 다 해당' : s.line ? '선대칭도형만' : s.point ? '점대칭도형만' : '둘 다 아님'; }
  function u3_sym_type() {
    var key = pick(['square', 'rect', 'rhom', 'para', 'isos', 'equi']);
    var sh = S52_SHAPES[key]; var correct = symTypeOf(key);
    var wrongs = SYM_TYPES.filter(function (t) { return t !== correct; }).map(tOpt);
    var q = '오른쪽 <b>' + sh.name + '</b>은 선대칭도형과 점대칭도형 중 어느 것일까요?';
    var sol = solStep('① 선대칭도형일까?', (sh.line ? '접으면 겹치는 선(대칭축)이 ' + sh.axes + '개 있어요 → ⭕ 선대칭도형' : '어느 방향으로 접어도 겹치지 않아요 → ❌ 선대칭도형 아님'));
    sol += solStep('② 점대칭도형일까?', (sh.point ? '한 점을 중심으로 180° 돌리면 처음 모양과 똑같아요 → ⭕ 점대칭도형' : '180° 돌리면 처음과 겹치지 않아요 → ❌ 점대칭도형 아님'));
    sol += solStep('③ 결론', '<b>' + correct + '</b>');
    sol += '<div class="sol-why">💡 선대칭은 <b>접어서</b> 겹치는지, 점대칭은 <b>180° 돌려서</b> 겹치는지로 판단해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + (key === 'para' ? '평행사변형은 접으면 겹치지 않지만(선대칭 X), 180° 돌리면 똑같이 겹쳐요(점대칭 O)!' : key === 'rect' || key === 'square' || key === 'rhom' ? sh.name + '은 180° 돌려도 그대로라서 점대칭도형이기도 해요! 선대칭만 있는 게 아니에요.' : sh.name + '은 접으면 겹치지만(선대칭 O), 180° 돌리면 꼭짓점이 반대편으로 가서 겹치지 않아요(점대칭 X)!') + '</div>';
    sol += '<div class="sol-final">정답: ' + correct + '</div>';
    return mkQ(3, q, tOpt(correct), wrongs, sol, shapeSVG(key), { kind: 's3symtype', shape: key, correct: correct });
  }

  /* ---------- 3-프로 : 대칭의 성질 (선대칭 · 점대칭) ---------- */
  function u3_axis_rel() {
    var correct = '대칭축과 수직으로 만나고, 대칭축에 의해 이등분돼요';
    var wrongs = ['대칭축과 서로 평행해요', '대칭축 위에 놓여 있어요', '길이가 서로 달라요'].map(tOpt);
    var q = '선대칭도형에서 <b>대응점을 이은 선분</b>과 <b>대칭축</b>은 어떤 관계일까요?';
    var sol = solStep('① 접어서 생각하기', '대응점 두 개가 대칭축을 따라 접으면 딱 포개져요.');
    sol += solStep('② 두 점을 이은 선분', '접힌 자리(대칭축)와 <b>수직</b>으로 만나고, 대칭축이 선분을 <b>반으로(이등분)</b> 나눠요 → <b>' + correct + '</b>');
    sol += '<div class="sol-why">💡 대칭축은 대응점을 이은 선분의 수직이등분선이에요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 대응점은 대칭축 양쪽에 있어요. 대칭축 위에 있는 점은 자기 자신과 대응해요.</div>';
    sol += '<div class="sol-final">정답: ' + correct + '</div>';
    return mkQ(3, q, tOpt(correct), wrongs, sol, '', { kind: 's3axisrel', correct: correct });
  }
  function u3_center_rel() {
    var correct = '대칭의 중심에 의해 반으로 나뉘어요(중심까지의 길이가 같아요)';
    var wrongs = ['대칭축에 의해 반으로 나뉘어요', '항상 수직으로 만나요', '길이가 서로 달라요'].map(tOpt);
    var q = '점대칭도형에서 <b>대응점을 이은 선분</b>은 <b>대칭의 중심</b>에 의해 어떻게 될까요?';
    var sol = solStep('① 180° 돌려 보기', '대응점은 대칭의 중심을 사이에 두고 서로 반대편에 있어요.');
    sol += solStep('② 선분의 길이', '중심에서 두 대응점까지의 거리가 같아서 중심이 선분을 <b>반으로</b> 나눠요 → <b>' + correct + '</b>');
    sol += '<div class="sol-why">💡 대응점을 이은 선분은 꼭 대칭의 중심을 지나고, 중심이 그 선분의 가운데예요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 점대칭에는 대칭축이 없어요! 대칭의 <b>중심</b>이 기준이에요.</div>';
    sol += '<div class="sol-final">정답: ' + correct + '</div>';
    return mkQ(3, q, tOpt(correct), wrongs, sol, '', { kind: 's3centerrel', correct: correct });
  }
  function u3_center_len() {
    var half = rnd(5, 15), full = half * 2;
    var q = '점대칭도형에서 대응점 ㅁ와 ㅂ을 이은 선분의 길이가 <b>' + full + ' cm</b>예요.<br>점 ㅁ에서 대칭의 중심까지의 거리는 몇 cm일까요?';
    var sol = solStep('① 성질 떠올리기', '점대칭도형에서 대응점을 이은 선분은 <b>대칭의 중심에 의해 반으로 나뉘어요</b>.');
    sol += solStep('② 반으로 나누기', full + ' ÷ 2 = <b>' + half + ' cm</b>');
    sol += '<div class="sol-why">💡 중심에서 ㅁ까지와 중심에서 ㅂ까지의 거리가 같아요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + full + ' cm는 두 대응점 사이 <b>전체</b> 길이예요. 중심까지의 거리는 그 절반!</div>';
    sol += '<div class="sol-final">정답: ' + half + ' cm</div>';
    return mkQ(3, q, nOpt(half, 'cm'), numWrongs(half, [full, half + 1, half - 1, half + 2, full * 2], 'cm'), sol, '', { kind: 's3centerlen', full: full, half: half });
  }
  function u3_half_len() {
    var d = rnd(3, 12);
    var q = '선대칭도형에서 대응점 ㄱ에서 대칭축까지의 거리가 <b>' + d + ' cm</b>예요.<br>점 ㄱ과 그 대응점 ㄹ 사이의 거리는 몇 cm일까요?';
    var sol = solStep('① 성질 떠올리기', '선대칭도형에서 대응점은 대칭축에서 <b>같은 거리</b>에 있어요.');
    sol += solStep('② 두 점 사이 거리', 'ㄱ에서 대칭축까지 ' + d + ' cm, 대칭축에서 ㄹ까지 ' + d + ' cm → ' + d + ' × 2 = <b>' + (d * 2) + ' cm</b>');
    sol += '<div class="sol-why">💡 대칭축이 ㄱㄹ 선분의 한가운데를 수직으로 지나요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + d + ' cm는 대칭축까지의 거리 <b>하나</b>예요. 두 점 사이는 두 배!</div>';
    sol += '<div class="sol-final">정답: ' + (d * 2) + ' cm</div>';
    return mkQ(3, q, nOpt(d * 2, 'cm'), numWrongs(d * 2, [d, d * 2 + 1, d * 2 - 1, d * 2 + 2, d * 2 - 2], 'cm'), sol, '', { kind: 's3halflen', d: d });
  }

  /* ---------- 3-레전드 : 절반에서 전체 둘레 구하기 ---------- */
  function u3_half_perim() {
    var ax = rnd(2, 7), outer = rnd(9, 22), hp = outer + ax;
    var ans = 2 * outer;
    var q = '선대칭도형의 절반인 오른쪽 도형의 둘레가 <b>' + hp + ' cm</b>예요.<br>대칭축 위에 있는 변의 길이가 <b>' + ax + ' cm</b>일 때, 전체 선대칭도형의 둘레는 몇 cm일까요?';
    var sol = solStep('① 절반의 둘레에는 무엇이 있나요?', '바깥쪽 변의 길이 + 대칭축 위의 변 ' + ax + ' cm → 바깥쪽 변의 합 = ' + hp + ' − ' + ax + ' = <b>' + outer + ' cm</b>');
    sol += solStep('② 전체 도형의 겉둘레', '대칭축 위의 변은 <b>겉둘레에 들어가지 않아요</b>! 바깥쪽 변이 좌우로 두 번 → ' + outer + ' × 2 = <b>' + ans + ' cm</b>');
    sol += '<div class="sol-why">💡 절반의 둘레에서 대칭축 위의 변을 빼면 바깥쪽 변만 남고, 전체 둘레는 그것의 2배예요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 절반의 둘레 ' + hp + ' cm를 그냥 2배 하면 대칭축 위의 변까지 세게 돼요. 먼저 ' + ax + ' cm를 빼고 2배!</div>';
    sol += '<div class="sol-final">정답: ' + ans + ' cm</div>';
    return mkQ(3, q, nOpt(ans, 'cm'), numWrongs(ans, [hp * 2, hp * 2 - ax, outer, hp + ax, ans + 2, ans - 2], 'cm'), sol, '', { kind: 's3halfperim', hp: hp, ax: ax, outer: outer, ans: ans });
  }
  function u3_perim_edges() {
    var a = rnd(3, 8), b = rnd(4, 9), c = rnd(2, 7), ax = rnd(2, 6);
    var outer = a + b + c, ans = 2 * outer;
    var q = '선대칭도형의 왼쪽 절반에서 바깥쪽 변의 길이가 각각 <b>' + a + ' cm, ' + b + ' cm, ' + c + ' cm</b>이고,<br>대칭축 위의 변의 길이가 <b>' + ax + ' cm</b>예요. 전체 선대칭도형의 둘레는 몇 cm일까요?';
    var sol = solStep('① 바깥쪽 변의 합', a + ' + ' + b + ' + ' + c + ' = <b>' + outer + ' cm</b>');
    sol += solStep('② 대칭축 위의 변은 빼요', '대칭축 위의 변 ' + ax + ' cm는 도형 안쪽(접힌 선)이라 전체 겉둘레에 들어가지 않아요.');
    sol += solStep('③ 전체 둘레', '바깥쪽 변이 좌우로 두 번 → ' + outer + ' × 2 = <b>' + ans + ' cm</b>');
    sol += '<div class="sol-why">💡 선대칭도형의 둘레 = (한쪽 바깥 변의 합) × 2!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 대칭축 위의 변 ' + ax + ' cm까지 더하면 안 돼요. 도형의 겉을 한 바퀴 도는 길이만 세요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + ' cm</div>';
    return mkQ(3, q, nOpt(ans, 'cm'), numWrongs(ans, [2 * (outer + ax), outer, outer + ax, ans + 2, ans - 2], 'cm'), sol, '', { kind: 's3perimedges', a: a, b: b, c: c, ax: ax, outer: outer, ans: ans });
  }
  function u3_coord_sym() {
    var k = 5, x = rnd(1, 9), y = rnd(1, 4);
    var mirY = 2 * k - y;
    var which = pick(['가로', '세로']);
    var ansTxt, wrongMirror;
    if (which === '가로') { ansTxt = '(' + x + ', ' + mirY + ')'; wrongMirror = '(' + (2 * k - x) + ', ' + y + ')'; }
    else { ansTxt = '(' + (2 * k - x) + ', ' + y + ')'; wrongMirror = '(' + x + ', ' + mirY + ')'; }
    var q = '격자에서 점 ㅁ의 위치가 <b>(' + x + ', ' + y + ')</b>예요.<br><b>' + which + '선 ' + (which === '가로' ? 'y=' + k : 'x=' + k) + '</b>을 대칭축으로 하는 선대칭에서 점 ㅁ의 대응점의 좌표는?';
    var sol = solStep('① 대칭축 확인', which + '선 ' + (which === '가로' ? 'y=' + k : 'x=' + k) + '은 ' + (which === '가로' ? '위아래' : '왼쪽·오른쪽') + '을 뒤집는 선이에요.');
    if (which === '가로') sol += solStep('② 좌표 바꾸기', 'x좌표는 그대로 ' + x + ', y좌표는 대칭축 ' + k + '에서 ' + (k - y) + '칸 반대쪽 → ' + k + ' + ' + (k - y) + ' = <b>' + mirY + '</b> → (' + x + ', ' + mirY + ')');
    else sol += solStep('② 좌표 바꾸기', 'y좌표는 그대로 ' + y + ', x좌표는 대칭축 ' + k + '에서 ' + (k - x) + '칸 반대쪽 → ' + k + ' + ' + (k - x) + ' = <b>' + (2 * k - x) + '</b> → (' + (2 * k - x) + ', ' + y + ')');
    sol += '<div class="sol-why">💡 가로선 대칭은 위아래만, 세로선 대칭은 왼쪽·오른쪽만 뒤집어요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + wrongMirror + '는 반대 방향 대칭축의 대응점이에요! ' + which + '선 대칭에서는 ' + (which === '가로' ? 'x좌표가 그대로' : 'y좌표가 그대로') + '예요.</div>';
    sol += '<div class="sol-final">정답: ' + ansTxt + '</div>';
    var cands = [wrongMirror, '(' + y + ', ' + x + ')', '(' + x + ', ' + k + ')', '(' + k + ', ' + y + ')', '(' + x + ', ' + (mirY - 1) + ')', '(' + x + ', ' + (mirY + 1) + ')', '(' + (x + 1) + ', ' + (which === '가로' ? mirY : y) + ')'];
    var wrongs = [], seen = {}; seen[ansTxt] = 1;
    for (var i = 0; i < cands.length && wrongs.length < 3; i++) { var t = cands[i]; if (seen[t]) continue; seen[t] = 1; wrongs.push(tOpt(t)); }
    return mkQ(3, q, tOpt(ansTxt), wrongs, sol, coordGridSVG(x, y, k, which), { kind: 's3coord', x: x, y: y, k: k, which: which, ansTxt: ansTxt, mir: wrongMirror });
  }
  function coordGridSVG(x, y, k, which, showMirror) {
    var W = 200, s = '<svg class="r4-svg s52-svg" viewBox="0 0 200 200" role="img" aria-label="격자와 대칭축">';
    for (var i = 0; i <= 10; i++) { var p = 10 + i * 18; s += '<line x1="' + p + '" y1="10" x2="' + p + '" y2="190" stroke="#cbd5e1" stroke-width="1.2"/>'; s += '<line x1="10" y1="' + p + '" x2="190" y2="' + p + '" stroke="#cbd5e1" stroke-width="1.2"/>'; }
    for (var j = 0; j <= 10; j += 1) { var q = 10 + j * 18; if (j % 1 === 0) { s += '<text x="' + q + '" y="199" font-size="8" fill="#64748b" text-anchor="middle">' + j + '</text>'; s += '<text x="2" y="' + (q + 3) + '" font-size="8" fill="#64748b">' + (10 - j) + '</text>'; } }
    var ax = which === '가로' ? 'y' : 'x';
    if (which === '가로') s += '<line x1="10" y1="' + (10 + k * 18) + '" x2="190" y2="' + (10 + k * 18) + '" stroke="#ff6a00" stroke-width="2.5" stroke-dasharray="6 4"/>';
    else s += '<line x1="' + (10 + k * 18) + '" y1="10" x2="' + (10 + k * 18) + '" y2="190" stroke="#ff6a00" stroke-width="2.5" stroke-dasharray="6 4"/>';
    s += '<circle cx="' + (10 + x * 18) + '" cy="' + (190 - y * 18) + '" r="5.5" fill="#2563eb"/>';
    s += '<text x="' + (10 + x * 18 + 9) + '" y="' + (190 - y * 18 - 7) + '" font-size="12" font-weight="900" fill="#1e40af">ㅁ(' + x + ', ' + y + ')</text>';
    if (showMirror) {
      var mx = which === '가로' ? x : 2 * k - x, my = which === '가로' ? 2 * k - y : y;
      s += '<circle cx="' + (10 + mx * 18) + '" cy="' + (190 - my * 18) + '" r="5.5" fill="#fff" stroke="#16a34a" stroke-width="3"/>';
      s += '<text x="' + (10 + mx * 18 + 9) + '" y="' + (190 - my * 18 + 15) + '" font-size="12" font-weight="900" fill="#166534">대응점(' + mx + ', ' + my + ')</text>';
    }
    s += '</svg>';
    return s;
  }
  function u3_both_which() {
    var correct = pick(['정사각형', '직사각형', '마름모']);
    var wrongs = ['평행사변형', '이등변삼각형', '정삼각형'];
    var q = '다음 중 <b>선대칭도형이면서 점대칭도형인</b> 것을 고르세요.';
    var sol = solStep('① 선대칭도형인가?', '접으면 겹치는 선이 있어야 해요. 정사각형·직사각형·마름모는 모두 있어요.');
    sol += solStep('② 점대칭도형인가?', '180° 돌려도 똑같아야 해요. 정사각형·직사각형·마름모는 모두 180° 돌려도 그대로예요.');
    sol += solStep('③ 결론', '<b>' + correct + '</b>' + josa(correct, '은/는') + ' 두 가지 성질을 모두 가지고 있어요!');
    sol += '<div class="sol-why">💡 선대칭은 접어서, 점대칭은 180° 돌려서 겹치는지 확인해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 평행사변형은 점대칭이지만 선대칭이 아니고, 이등변삼각형·정삼각형은 선대칭이지만 점대칭이 아니에요.</div>';
    sol += '<div class="sol-final">정답: ' + correct + '</div>';
    return mkQ(3, q, tOpt(correct), wrongs.map(tOpt), sol, '', { kind: 's3both', correct: correct });
  }

  /* ---------- 3-문장제 ---------- */
  function s3_story_fence() {
    var a = rnd(4, 8), b = rnd(3, 7), c = rnd(2, 6), ax = rnd(2, 5);
    var outer = a + b + c, ans = 2 * outer;
    var q = '선대칭 모양의 꽃밭이 있어요. 꽃밭의 한쪽 절반은 바깥쪽 변의 길이가 각각 ' + a + ' m, ' + b + ' m, ' + c + ' m이고, 대칭축 위의 변은 ' + ax + ' m예요.<br>꽃밭 전체의 둘레는 몇 m일까요?';
    var sol = solStep('① 바깥쪽 변의 합', a + ' + ' + b + ' + ' + c + ' = <b>' + outer + ' m</b>');
    sol += solStep('② 대칭축 위의 변은 겉둘레가 아니에요', '대칭축 위의 ' + ax + ' m는 꽃밭 가운데 접힌 선이라 울타리를 두르지 않아요.');
    sol += solStep('③ 전체 둘레', outer + ' × 2 = <b>' + ans + ' m</b>');
    sol += '<div class="sol-why">💡 선대칭도형은 한쪽 바깥 변의 합의 2배가 전체 둘레예요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 대칭축 위의 변 ' + ax + ' m까지 더하면 가운데에도 울타리를 두르게 돼요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + ' m</div>';
    return mkQ(3, q, nOpt(ans, 'm'), numWrongs(ans, [2 * (outer + ax), outer, outer + ax, ans + 2], 'm'), sol, '', { kind: 's3perimedges', a: a, b: b, c: c, ax: ax, outer: outer, ans: ans, story: true, tmpl: 's3_story_fence' });
  }
  function s3_story_paper() {
    var d = rnd(4, 11);
    var q = '색종이를 반으로 접어 오려 펼치면 선대칭 모양이 돼요. 접었을 때 대칭축에서 ' + d + ' cm 떨어진 곳에 구멍을 뚫었어요.<br>펼치면 두 구멍 사이의 거리는 몇 cm일까요?';
    var sol = solStep('① 대응점의 성질', '펼치면 두 구멍은 대응점이 돼요. 대칭축에서 두 점까지의 거리가 같아요.');
    sol += solStep('② 두 구멍 사이 거리', d + ' cm + ' + d + ' cm = <b>' + (d * 2) + ' cm</b>');
    sol += '<div class="sol-why">💡 대칭축이 두 구멍 사이의 한가운데예요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + d + ' cm는 대칭축까지의 거리 하나예요. 두 구멍 사이는 두 배!</div>';
    sol += '<div class="sol-final">정답: ' + (d * 2) + ' cm</div>';
    return mkQ(3, q, nOpt(d * 2, 'cm'), numWrongs(d * 2, [d, d * 2 + 1, d * 2 - 1, d * 2 + 2], 'cm'), sol, '', { kind: 's3halflen', d: d, story: true, tmpl: 's3_story_paper' });
  }
  function s3_story_kite() {
    var correct = '점대칭도형';
    var q = '바람개비 모양 종이를 중심점을 잡고 180° 돌렸더니 처음 모양과 똑같아졌어요.<br>이 모양은 무엇이라고 할까요?';
    var wrongs = ['선대칭도형', '대칭축이 4개인 도형', '합동이 아닌 도형'].map(tOpt);
    var sol = solStep('① 어떤 움직임인가요?', '접은 것이 아니라 <b>한 점을 중심으로 180° 돌렸어요</b>.');
    sol += solStep('② 이름 붙이기', '180° 돌려도 처음과 겹치면 <b>점대칭도형</b>, 그 기준점이 <b>대칭의 중심</b>이에요.');
    sol += '<div class="sol-why">💡 선대칭은 접기, 점대칭은 180° 돌리기!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 180° 돌려서 겹친다고 해서 접었을 때도 겹치는 건 아닐 수 있어요!</div>';
    sol += '<div class="sol-final">정답: ' + correct + '</div>';
    return mkQ(3, q, tOpt(correct), wrongs, sol, '', { kind: 's3symtype', shape: 'kite180', correct: correct, story: true, tmpl: 's3_story_kite' });
  }
  function s3_story_tile() {
    var key = pick(['square', 'equi', 'rect']);
    var sh = S52_SHAPES[key]; var ans = sh.axes;
    var q = '예쁜 타일 ' + sh.name + ' 모양이 있어요. 이 타일을 접어서 완전히 겹치게 하는 대칭축은 모두 몇 개일까요?';
    var sol = solStep('① 대칭축이 뭐예요?', '접었을 때 양쪽이 완전히 포개지는 선이에요.');
    sol += solStep('② ' + sh.name + ' 접어 보기', key === 'square' ? '가로·세로·두 대각선 → <b>4개</b>' : key === 'equi' ? '세 꼭짓점에서 마주 보는 변의 가운데로 → <b>3개</b>' : '가로·세로 한가운데 → <b>2개</b>');
    sol += '<div class="sol-why">💡 도형을 여러 방향으로 접어 보며 겹치는 선을 빠짐없이 세요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + (key === 'rect' ? '직사각형은 대각선으로 접으면 겹치지 않아요!' : key === 'square' ? '정사각형은 대각선도 대칭축이에요!' : '정삼각형은 1개가 아니라 3개예요!') + '</div>';
    sol += '<div class="sol-final">정답: ' + ans + '개</div>';
    return mkQ(3, q, nOpt(ans, '개'), numWrongs(ans, [sh.trap, ans + 1, ans - 1], '개'), sol, shapeSVG(key), { kind: 's3axes', shape: key, ans: ans, story: true, tmpl: 's3_story_tile' });
  }

  /* ---------- 3단원 풀 ---------- */
  var S3_EASY = [u3_corr_side, u3_corr_angle, u3_corr_len, u3_axes_easy];
  var S3_HARD = [u3_sym_type, u3_axes_hard, u3_axis_rel, u3_center_rel, u3_center_len, u3_half_len];
  var S3_DEEP = [u3_half_perim, u3_perim_edges, u3_coord_sym, u3_both_which];
  var S3_STORY = [['s3_story_fence', s3_story_fence], ['s3_story_paper', s3_story_paper], ['s3_story_kite', s3_story_kite], ['s3_story_tile', s3_story_tile]];

  /* ============================================================
     UNIT 4 — 소수의 곱셈 (v5.8.1)
     · 모든 소수 계산은 '정수 × 10^n' 스케일 정수 연산으로만 → 부동소수 오류 0
     · 소수점은 dTxt(m, d) 로 항상 깔끔하게(끝의 0 제거)
     ============================================================ */
  function dTxt(m, d) {
    if (d <= 0) return String(m * Math.pow(10, -d));
    var neg = m < 0, s = String(Math.abs(m));
    while (s.length <= d) s = '0' + s;
    var ip = s.slice(0, s.length - d), fp = s.slice(s.length - d).replace(/0+$/, '');
    return (neg ? '-' : '') + ip + (fp ? '.' + fp : '');
  }
  function dParse(s) {
    var mm = String(s == null ? '' : s).replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
    if (!mm) return null;
    var t = mm[0], neg = t.charAt(0) === '-'; if (neg) t = t.slice(1);
    var pp = t.split('.'), fp = pp[1] || '';
    return { m: (neg ? -1 : 1) * Number(pp[0] + fp), d: fp.length };
  }
  function dScaled(x, d) { return x.m * Math.pow(10, d - x.d); }
  function dEqP(a, b) { if (!a || !b) return false; var d = Math.max(a.d, b.d); return dScaled(a, d) === dScaled(b, d); }
  function dCmpP(a, b) { var d = Math.max(a.d, b.d), x = dScaled(a, d), y = dScaled(b, d); return x < y ? -1 : x > y ? 1 : 0; }
  function dIs(p, m, d) { return !!p && dEqP(p, { m: m, d: d }); }
  function dOpt(m, d, unit) { var s = dTxt(m, d) + (unit || ''); return { h: s, txt: s }; }
  /* 소수 숫자를 '아래 맞춤 소수점' 타일 HTML 로 */
  function decDnum(m, d) {
    var neg = m < 0, s = String(Math.abs(m)); if (d > 0) while (s.length <= d) s = '0' + s;
    var ip = d > 0 ? s.slice(0, s.length - d) : s, fp = d > 0 ? s.slice(s.length - d) : '';
    var h = '<span class="s52-dnum">' + (neg ? '<b>−</b>' : '');
    for (var i = 0; i < ip.length; i++) h += '<b>' + ip.charAt(i) + '</b>';
    if (d > 0) { h += '<i></i>'; for (var j = 0; j < fp.length; j++) h += '<b>' + fp.charAt(j) + '</b>'; }
    return h + '</span>';
  }

  /* 소수 곱셈 공통 오답: 자리 이동(÷10, ×10), 자연수 곱셈 어긋남, 더하기 실수 */
  function decMulWrongCands(a, ad, b, bd) {
    var P = a * b, D = ad + bd, out = [];
    out.push({ m: P, d: D + 1, tag: 'shiftL' });
    if (D >= 1) out.push({ m: P, d: D - 1, tag: 'shiftR' });
    out.push({ m: P * 10, d: D, tag: 'shiftR' });
    out.push({ m: P + b, d: D, tag: 'mulUp' });
    if (P - b > 0) out.push({ m: P - b, d: D, tag: 'mulDown' });
    out.push({ m: a * Math.pow(10, bd) + b * Math.pow(10, ad), d: D, tag: 'add' });
    return out;
  }
  function decMulWrongs(a, ad, b, bd, unit) {
    var P = a * b, D = ad + bd, ansT = dTxt(P, D) + (unit || '');
    var cands = decMulWrongCands(a, ad, b, bd), out = [], seen = {};
    seen[ansT] = 1;
    for (var i = 0; i < cands.length && out.length < 3; i++) {
      var c = cands[i], t = dTxt(c.m, c.d) + (unit || '');
      if (seen[t] || c.m <= 0) continue; seen[t] = 1; out.push(dOpt(c.m, c.d, unit));
    }
    return out;
  }
  /* 풀이 공통 문장 (소수 × 소수 / 소수 × 자연수 모두) */
  function decMulSolHtml(m, opts) {
    opts = opts || {};
    var P = m.a * m.b, D = m.ad + m.bd, aT = dTxt(m.a, m.ad), bT = dTxt(m.b, m.bd), ansT = dTxt(P, D), unit = m.unit || '';
    var s = '';
    if (m.ad === 1 && m.bd === 0 && m.a < 10) {
      s += solStep('① 0.1이 몇 개인지 세어요', aT + '은 0.1이 <b>' + m.a + '개</b>예요.');
      s += solStep('② 자연수처럼 곱해요', m.a + ' × ' + m.b + ' = <b>' + P + '</b> → 0.1이 ' + P + '개');
      s += solStep('③ 소수점 찍기', '0.1이 ' + P + '개이면 <b>' + ansT + unit + '</b>이에요.');
    } else {
      s += solStep('① 소수점을 빼고 자연수처럼 곱해요', aT + ' → ' + m.a + ', ' + bT + ' → ' + m.b + '<br>' + m.a + ' × ' + m.b + ' = <b>' + P + '</b>');
      s += solStep('② 소수점 자리 수 세기', aT + '는 소수 ' + m.ad + '자리, ' + bT + '는 소수 ' + m.bd + '자리 → ' + m.ad + ' + ' + m.bd + ' = <b>' + D + '자리</b>');
      s += solStep('③ 소수점을 왼쪽으로 ' + D + '칸 옮겨요', P + ' → <b>' + ansT + unit + '</b>' + (P % 10 === 0 && D > 0 && m.bd > 0 ? ' (끝의 0은 지워요!)' : ''));
    }
    s += '<div class="sol-why">💡 ' + (opts.why || ('소수 × 소수는 자연수로 곱한 뒤, 두 소수의 소수 자리 수를 합한 만큼 소수점을 왼쪽으로 옮겨요.')) + '</div>';
    s += '<div class="sol-trap">🚨 실수 포인트: ' + (opts.trap || ('소수 자리 수는 ' + m.ad + ' + ' + m.bd + ' = ' + D + '자리! 소수점을 ' + D + '칸 옮겨 ' + ansT + unit + josa(ansT, '으로/로') + '.')) + '</div>';
    s += '<div class="sol-final">정답: ' + ansT + unit + '</div>';
    return s;
  }

  /* ---------- 소수 SVG 그림 ---------- */
  function decBarsSVG(a, n) { /* 0.a × n : 0.1이 a개인 막대 n묶음 */
    var cw = 15, ch = 16, gap = 2, W = 46 + 10 * (cw + gap) + 12, rowH = ch + 6, H = 14 + n * rowH + 14;
    var s = '<svg class="r4-svg s52-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + a + '칸씩 ' + n + '묶음">';
    for (var r = 0; r < n; r++) {
      var y = 10 + r * rowH;
      s += '<text x="40" y="' + (y + 13) + '" font-size="11" font-weight="900" fill="#475569" text-anchor="end">' + (r + 1) + '묶음</text>';
      for (var c = 0; c < 10; c++) {
        var x = 46 + c * (cw + gap);
        s += '<rect x="' + x + '" y="' + y + '" width="' + cw + '" height="' + ch + '" rx="3" fill="' + (c < a ? '#fb923c' : '#fff') + '" stroke="' + (c < a ? '#c2410c' : '#cbd5e1') + '" stroke-width="1.6"/>';
      }
    }
    s += '<text x="' + (46 + 5 * (cw + gap)) + '" y="' + (H - 3) + '" font-size="11" font-weight="900" fill="#64748b" text-anchor="middle">한 막대 = 1 (0.1이 10개)</text>';
    return s + '</svg>';
  }
  function grid100SVG(a, b, opt) { /* 가로 0.a × 세로 0.b : 10×10 모눈 겹침 */
    opt = opt || {};
    var cell = opt.cell || 13, ox = 66, oy = 32, N = 10;
    var W = ox + N * cell + 14, H = oy + N * cell + 14;
    var s = '<svg class="r4-svg s52-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="가로 0.' + a + ', 세로 0.' + b + '인 100칸 모눈">';
    for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
      var inX = c < a, inY = r < b;
      var fill = inX && inY ? '#fb923c' : inX ? '#bfdbfe' : inY ? '#ddd6fe' : '#ffffff';
      s += '<rect x="' + (ox + c * cell) + '" y="' + (oy + r * cell) + '" width="' + cell + '" height="' + cell + '" fill="' + fill + '" stroke="#cbd5e1" stroke-width="0.8"/>';
    }
    s += '<rect x="' + ox + '" y="' + oy + '" width="' + (N * cell) + '" height="' + (N * cell) + '" fill="none" stroke="#334155" stroke-width="2"/>';
    s += '<path d="M ' + ox + ' ' + (oy - 8) + ' H ' + (ox + a * cell) + '" stroke="#2563eb" stroke-width="4" stroke-linecap="round"/>';
    s += '<text x="' + (ox + a * cell / 2) + '" y="' + (oy - 12) + '" font-size="12" font-weight="900" fill="#1d4ed8" text-anchor="middle">가로 0.' + a + '</text>';
    s += '<path d="M ' + (ox - 8) + ' ' + oy + ' V ' + (oy + b * cell) + '" stroke="#7c3aed" stroke-width="4" stroke-linecap="round"/>';
    s += '<text x="' + (ox - 12) + '" y="' + (oy + b * cell / 2 + 4) + '" font-size="12" font-weight="900" fill="#6d28d9" text-anchor="end">세로 0.' + b + '</text>';
    return s + '</svg>';
  }
  function decRectSVG(aTxt, bTxt, u) {
    var w = 176, h = 88, x = 30, y = 24, W = x + w + 98, H = y + h + 36;
    var s = '<svg class="r4-svg s52-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="가로 ' + aTxt + ' 세로 ' + bTxt + ' 직사각형">';
    s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#e0f2fe" stroke="#1d4ed8" stroke-width="3"/>';
    s += '<text x="' + (x + w / 2) + '" y="' + (y + h + 24) + '" font-size="14" font-weight="900" fill="#1e3a8a" text-anchor="middle">가로 ' + aTxt + ' ' + u + '</text>';
    s += '<text x="' + (x + w + 8) + '" y="' + (y + h / 2 + 5) + '" font-size="14" font-weight="900" fill="#1e3a8a" text-anchor="start">세로 ' + bTxt + ' ' + u + '</text>';
    return s + '</svg>';
  }

  /* ---------- 4-루키 ① : 소수 × 자연수 ---------- */
  function u4_dec_x_nat() {
    var mode = pick(['tenth', 'tenth', 'mixed']);
    var a, ad = 1, b;
    if (mode === 'tenth') { a = rnd(2, 9); b = rnd(2, 6); }
    else { do { a = rnd(11, 39); } while (a % 10 === 0); b = rnd(2, 4); }
    var P = a * b, D = ad, aT = dTxt(a, ad), ansT = dTxt(P, D);
    var q = '<span class="s52-eq">' + aT + ' × ' + b + ' = ?</span><br><span class="s52-sub">' + (a < 10 ? aT + '은 0.1이 ' + a + '개예요.' : aT + '은 1이 ' + Math.floor(a / 10) + '개, 0.1이 ' + (a % 10) + '개예요.') + '</span>';
    var sol = decMulSolHtml({ a: a, ad: ad, b: b, bd: 0 });
    var vis = a < 10 ? decBarsSVG(a, b) : '';
    return mkQ(4, q, dOpt(P, D), decMulWrongs(a, ad, b, 0), sol, vis, { kind: 'u4decxn', a: a, ad: ad, b: b, bd: 0, unit: '' });
  }

  /* ---------- 4-루키 ② : 자연수 × 소수 ---------- */
  function u4_nat_x_dec() {
    var a, ad = 1, b;
    if (Math.random() < 0.6) { b = rnd(2, 9); a = rnd(2, 6); }
    else { do { b = rnd(11, 39); } while (b % 10 === 0); a = rnd(2, 4); }
    var P = a * b, D = ad, bT = dTxt(b, ad), ansT = dTxt(P, D);
    var q = '<span class="s52-eq">' + a + ' × ' + bT + ' = ?</span><br><span class="s52-sub">' + bT + josa(bT, '은/는') + ' 0.1이 ' + b + '개예요. ' + b + '개씩 ' + a + '묶음!</span>';
    var sol = decMulSolHtml({ a: b, ad: ad, b: a, bd: 0 });
    var vis = b < 10 ? decBarsSVG(b, a) : '';
    return mkQ(4, q, dOpt(P, D), decMulWrongs(b, ad, a, 0), sol, vis, { kind: 'u4natxdec', a: b, ad: ad, b: a, bd: 0, unit: '' });
  }

  /* ---------- 4-루키 ③ : (소수 첫째 자리) × (소수 첫째 자리) ---------- */
  function u4_dec_x_dec() {
    var a = rnd(2, 9), b = rnd(2, 9);
    var P = a * b, D = 2, aT = dTxt(a, 1), bT = dTxt(b, 1), ansT = dTxt(P, D);
    var q = '<span class="s52-eq">' + aT + ' × ' + bT + ' = ?</span><br><span class="s52-sub">100칸 모눈으로 넓이를 구해 봐요 — 가로 ' + aT + ', 세로 ' + bT + '</span>';
    var sol = decMulSolHtml({ a: a, ad: 1, b: b, bd: 1 });
    var vis = grid100SVG(a, b, { cell: 12 });
    return mkQ(4, q, dOpt(P, D), decMulWrongs(a, 1, b, 1), sol, vis, { kind: 'u4decxd', a: a, ad: 1, b: b, bd: 1, unit: '' });
  }

  /* ---------- 4-루키 ④ : 소수 × 10, 100, 1000 (소수점 오른쪽 이동) ---------- */
  function u4_pow10() {
    var k = pick([10, 10, 100, 100, 1000]);
    var kd = k === 10 ? 1 : k === 100 ? 2 : 3;
    var ad = pick([1, 2, 2, 3]);
    var a; do { a = rnd(Math.pow(10, ad - 1), Math.pow(10, ad) - 1); } while (a % 10 === 0);
    var aT = dTxt(a, ad);
    var newD = ad - kd, ansM = newD >= 0 ? a : a * Math.pow(10, -newD), ansD = newD >= 0 ? newD : 0;
    var ansT = dTxt(ansM, ansD);
    var q = '<span class="s52-eq">' + aT + ' × ' + comma(k) + ' = ?</span><br><span class="s52-sub">소수점이 오른쪽으로 ' + kd + '칸 움직여요!</span>';
    var sol = solStep('① 소수점의 이동 방향', '× ' + comma(k) + ' → 소수점이 <b>오른쪽</b>으로 ' + kd + '칸 옮겨요.');
    sol += solStep('② 소수점 옮기기', aT + ' → 오른쪽으로 ' + kd + '칸 → <b>' + ansT + '</b>' + (newD < 0 ? ' (빈 자리는 0으로 채워요)' : ''));
    sol += '<div class="sol-why">💡 10배, 100배, 1000배는 소수점을 오른쪽으로 1칸, 2칸, 3칸 옮기는 것과 같아요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: × ' + comma(k) + '는 수가 ' + comma(k) + '배 커지니 소수점을 <b>오른쪽</b>으로 옮겨야 해요! (왼쪽으로 옮기면 ÷ ' + comma(k) + ')</div>';
    sol += '<div class="sol-final">정답: ' + ansT + '</div>';
    var cands = [{ m: a, d: ad + kd }, { m: a, d: ad - (kd - 1) }, { m: a, d: ad - (kd + 1) }, { m: a, d: ad + kd + 1 }, { m: a + 1, d: ad }];
    if (ad - (kd - 1) < 0) cands[1] = { m: a * Math.pow(10, (kd - 1) - ad), d: 0 };
    if (ad - (kd + 1) < 0) cands[2] = { m: a * Math.pow(10, (kd + 1) - ad), d: 0 };
    var wrongs = [], seen = {}; seen[ansT] = 1;
    for (var i = 0; i < cands.length && wrongs.length < 3; i++) {
      var c = cands[i]; if (c.d < 0) continue; var t = dTxt(c.m, c.d);
      if (seen[t]) continue; seen[t] = 1; wrongs.push({ h: t, txt: t });
    }
    return mkQ(4, q, { h: ansT, txt: ansT }, wrongs, sol, '', { kind: 'u4pow10', a: a, ad: ad, k: k, kd: kd, ansM: ansM, ansD: ansD, unit: '' });
  }

  /* ---------- 4-프로 ① : 소수 × 자연수 (소수 둘째 자리까지) ---------- */
  function u4_dec_x_nat_pro() {
    var ad = pick([1, 2, 2]);
    var a; do { a = ad === 1 ? rnd(11, 49) : rnd(105, 499); } while (a % 10 === 0);
    var b = rnd(3, 9);
    var P = a * b, D = ad, aT = dTxt(a, ad), ansT = dTxt(P, D);
    var q = '<span class="s52-eq">' + aT + ' × ' + b + ' = ?</span>';
    var sol = decMulSolHtml({ a: a, ad: ad, b: b, bd: 0 });
    return mkQ(4, q, dOpt(P, D), decMulWrongs(a, ad, b, 0), sol, '', { kind: 'u4decxnatp', a: a, ad: ad, b: b, bd: 0, unit: '' });
  }

  /* ---------- 4-프로 ② : 소수 × 소수 (받아올림·0 지우기) ---------- */
  var U4_MUL_PAIRS = [[15, 1, 6, 1], [25, 1, 4, 1], [12, 1, 5, 1], [35, 1, 2, 1], [45, 1, 6, 1], [125, 2, 4, 1], [25, 2, 8, 1],
    [75, 2, 4, 1], [85, 1, 4, 1], [24, 1, 15, 1], [16, 1, 25, 1], [35, 1, 24, 1], [45, 1, 12, 1], [15, 1, 14, 1], [65, 1, 12, 1], [125, 2, 8, 1]];
  function u4_dec_x_dec_pro() {
    var p = pick(U4_MUL_PAIRS), a = p[0], ad = p[1], b = p[2], bd = p[3];
    var P = a * b, D = ad + bd, aT = dTxt(a, ad), bT = dTxt(b, bd), ansT = dTxt(P, D);
    var q = '<span class="s52-eq">' + aT + ' × ' + bT + ' = ?</span><br><span class="s52-sub">' + aT + '은 소수 ' + ad + '자리, ' + bT + '는 소수 ' + bd + '자리!</span>';
    var sol = decMulSolHtml({ a: a, ad: ad, b: b, bd: bd });
    return mkQ(4, q, dOpt(P, D), decMulWrongs(a, ad, b, bd), sol, '', { kind: 'u4decxdecp', a: a, ad: ad, b: b, bd: bd, unit: '' });
  }

  /* ---------- 4-프로 ③ : 직사각형의 넓이 (소수 변) ---------- */
  var U4_AREA_PAIRS = [[24, 1, 15, 1], [15, 1, 12, 1], [35, 1, 24, 1], [12, 1, 45, 1], [25, 1, 18, 1], [45, 1, 12, 1], [8, 1, 25, 1], [125, 2, 8, 1]];
  function u4_area_rect() {
    var p = pick(U4_AREA_PAIRS), a = p[0], ad = p[1], b = p[2], bd = p[3];
    var P = a * b, D = ad + bd, aT = dTxt(a, ad), bT = dTxt(b, bd), ansT = dTxt(P, D);
    var q = '가로 <b>' + aT + ' cm</b>, 세로 <b>' + bT + ' cm</b>인 직사각형의 넓이는 몇 cm²일까요?';
    var sol = decMulSolHtml({ a: a, ad: ad, b: b, bd: bd, unit: ' cm²' }, { why: '직사각형의 넓이 = 가로 × 세로. 소수끼리 곱해도 자연수처럼 곱한 뒤 소수점을 자리 수만큼 옮겨요.' });
    var vis = decRectSVG(aT, bT, 'cm');
    return mkQ(4, q, dOpt(P, D, ' cm²'), decMulWrongs(a, ad, b, bd, ' cm²'), sol, vis, { kind: 'u4area', a: a, ad: ad, b: b, bd: bd, unit: ' cm²', ctx: '가로 ' + aT + ' cm × 세로 ' + bT + ' cm' });
  }

  /* ---------- 4-프로 ④ : 계산하지 않고 곱의 크기 비교 ---------- */
  function u4_compare_pro() {
    var As = [[24, 1], [35, 1], [42, 1], [18, 1], [56, 1], [64, 1], [75, 1]];
    var ap = pick(As), A = ap[0], Ad = ap[1], AT = dTxt(A, Ad);
    var small = [[8, 1], [5, 1], [2, 1], [9, 1], [4, 1], [6, 1]], big = [[12, 1], [15, 1], [2, 0], [25, 1], [11, 1], [3, 0]];
    function facTxt(f) { return dTxt(f[0], f[1]); }
    var s1 = pick(small), s2, g1 = pick(big);
    do { s2 = pick(small); } while (facTxt(s2) === facTxt(s1));
    var pool = [[s1, true], [s2, true], [g1, false], [[1, 0], false]];
    var dup = {}; var list = [];
    for (var i = 0; i < pool.length; i++) { var ft = facTxt(pool[i][0]); if (dup[ft]) continue; dup[ft] = 1; list.push(pool[i][0]); }
    if (list.length < 4) { list.push([s1[0] === 8 ? 7 : 8, 1]); }
    list = shuf(list);
    var askMax = Math.random() < 0.6;
    /* 곱하는 수의 대소 = 곱의 대소 (A > 0) */
    var best = 0;
    for (var k = 1; k < 4; k++) { var c = dCmpP({ m: list[k][0], d: list[k][1] }, { m: list[best][0], d: list[best][1] }); if (askMax ? c > 0 : c < 0) best = k; }
    var expr = function (f) { return AT + ' × ' + facTxt(f); };
    var order = list.slice().sort(function (x, y) { return dCmpP({ m: x[0], d: x[1] }, { m: y[0], d: y[1] }); });
    var orderTxt = order.map(facTxt).join(' < ');
    var q = '계산하지 않고 생각해요. <b>' + AT + '</b>에 곱했을 때 결과가 <b>' + (askMax ? '가장 큰' : '가장 작은') + '</b> 것은?';
    var sol = solStep('① 곱하는 수를 1과 비교', '1보다 큰 수를 곱하면 ' + AT + '보다 <b>커지고</b>, 1보다 작은 수를 곱하면 <b>작아져요</b>. 1을 곱하면 그대로!');
    sol += solStep('② 곱하는 수의 크기 비교', '곱하는 수를 작은 것부터 늘어놓으면 ' + orderTxt + ' → 가장 ' + (askMax ? '큰' : '작은') + ' 수는 <b>' + facTxt(list[best]) + '</b>');
    sol += solStep('③ 결과가 가장 ' + (askMax ? '큰' : '작은') + ' 식', '<b>' + expr(list[best]) + '</b>');
    sol += '<div class="sol-why">💡 같은 수 ' + AT + '에 곱하니까 곱하는 수가 클수록 결과도 커져요. 계산을 하지 않아도 크기를 비교할 수 있어요!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 1보다 작은 수를 곱하면 ' + AT + '보다 작아진다는 걸 잊지 마세요! 곱하는 수가 1보다 큰지 작은지부터 봐요.</div>';
    sol += '<div class="sol-final">정답: ' + expr(list[best]) + '</div>';
    var correct = { h: expr(list[best]), txt: expr(list[best]) };
    var wrongs = [];
    for (var j = 0; j < 4; j++) if (j !== best) wrongs.push({ h: expr(list[j]), txt: expr(list[j]) });
    var ansTxtFinal = expr(list[best]);
    list = list.map(function (f) { return { m: f[0], d: f[1], txt: facTxt(f) }; });
    var meta = { kind: 'u4compare', A: A, Ad: Ad, AT: AT, ask: askMax ? 'max' : 'min', list: list, best: list[best], orderTxt: orderTxt, ansTxt: ansTxtFinal };
    return mkQ(4, q, correct, wrongs, sol, '', meta);
  }

  /* ---------- 4-레전드 ① : 자연수 곱셈 결과로 소수점 옮기기 ---------- */
  function u4_dot_shift() {
    var A, B; do { A = rnd(12, 48); B = rnd(12, 39); } while (A % 10 === 0 || B % 10 === 0 || A === B);
    var P = A * B;
    var d1 = pick([1, 1, 2]), d2 = pick([1, 1, 2]);
    var D = d1 + d2, aT = dTxt(A, d1), bT = dTxt(B, d2), ansT = dTxt(P, D);
    var q = '<b>' + A + ' × ' + B + ' = ' + P + '</b>일 때, <b>' + aT + ' × ' + bT + '</b>의 계산 결과는 얼마일까요?';
    var sol = solStep('① 자연수 곱셈을 이용해요', A + ' × ' + B + ' = <b>' + P + '</b>');
    sol += solStep('② 소수점을 얼마나 옮겼나요?', aT + '는 ' + A + '를 10으로 나눈 수(소수 ' + d1 + '자리), ' + bT + '는 ' + B + '를 ' + (d2 === 1 ? '10' : '100') + josa(d2 === 1 ? '10' : '100', '으로/로') + ' 나눈 수(소수 ' + d2 + '자리) → 모두 <b>' + D + '자리</b> 왼쪽으로');
    sol += solStep('③ 결과', P + ' → 소수점을 왼쪽으로 ' + D + '칸 → <b>' + ansT + '</b>');
    sol += '<div class="sol-why">💡 소수 × 소수는 자연수끼리 곱한 결과에서 두 수의 소수 자리 수를 더한 만큼 소수점을 왼쪽으로 옮겨요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + P + ' 그대로 답하면 안 돼요! 소수 자리 수 ' + d1 + ' + ' + d2 + ' = ' + D + '칸을 꼭 옮겨요.</div>';
    sol += '<div class="sol-final">정답: ' + ansT + '</div>';
    var cands = [{ m: P, d: D + 1 }, { m: P, d: D - 1 }, { m: P, d: 0 }, { m: P, d: D + 2 }, { m: P * 10, d: D }];
    var wrongs = [], seen = {}; seen[ansT] = 1;
    for (var i = 0; i < cands.length && wrongs.length < 3; i++) {
      var c = cands[i]; if (c.d < 0) continue; var t = dTxt(c.m, c.d);
      if (seen[t]) continue; seen[t] = 1; wrongs.push({ h: t, txt: t });
    }
    return mkQ(4, q, { h: ansT, txt: ansT }, wrongs, sol, '', { kind: 'u4dotshift', A: A, B: B, P: P, d1: d1, d2: d2, D: D, ansM: P, ansD: D, unit: '' });
  }

  /* ---------- 4-레전드 ② : 곱해서 나온 수로 곱하기 전 수 찾기(거꾸로) ---------- */
  function u4_missing_factor() {
    var k = rnd(2, 9), md = pick([1, 1, 2]);
    var m; do { m = md === 1 ? rnd(2, 9) : rnd(11, 49); } while (m % 10 === 0);
    var bT = dTxt(m, md), P = k * m, D = md, pT = dTxt(P, D);
    var q = '어떤 수에 <b>' + bT + josa(bT, '을/를') + '</b> 곱했더니 <b>' + pT + '</b>' + josa(pT, '이/가') + ' 되었어요. 어떤 수는 얼마일까요?';
    var sol = solStep('① □를 이용해 식 쓰기', '□ × ' + bT + ' = ' + pT);
    sol += solStep('② 거꾸로 생각해요', '□ = ' + pT + ' ÷ ' + bT + ' → 자연수처럼 소수점을 빼고 ' + P + ' ÷ ' + m + ' = <b>' + k + '</b>');
    sol += solStep('③ 확인', k + ' × ' + bT + ' = ' + pT + ' ✓');
    sol += '<div class="sol-why">💡 곱해서 나온 수를 곱한 수로 나누면 곱하기 전 수가 나와요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + pT + '에서 ' + bT + '을 빼면 안 돼요! 곱셈을 거꾸로 할 때는 나눗셈(자연수 ' + P + ' ÷ ' + m + ')!</div>';
    sol += '<div class="sol-final">정답: ' + k + '</div>';
    var wrongs = numWrongs(k, [P, k + 1, k * 10, k - 1, P - m], '');
    return mkQ(4, q, nOpt(k, ''), wrongs, sol, '', { kind: 'u4missfac', k: k, m: m, md: md, P: P, D: D, unit: '' });
  }

  /* ---------- 4-레전드 ③ : 세 수의 곱 (소수 × 소수 × 자연수) ---------- */
  var U4_TRIPLES = [[5, 1, 6, 1, 4, 0], [15, 1, 4, 1, 2, 0], [8, 1, 5, 1, 3, 0], [25, 1, 3, 1, 2, 0], [12, 1, 5, 1, 6, 0], [3, 1, 7, 1, 10, 0], [35, 1, 2, 1, 4, 0], [45, 1, 2, 1, 5, 0]];
  function u4_three_mul() {
    var p = pick(U4_TRIPLES), a = p[0], ad = p[1], b = p[2], bd = p[3], c = p[4], cd = p[5];
    var P1 = a * b, D1 = ad + bd, P = P1 * c, D = D1 + cd;
    var aT = dTxt(a, ad), bT = dTxt(b, bd), cT = dTxt(c, cd), ansT = dTxt(P, D);
    var q = '<span class="s52-eq">' + aT + ' × ' + bT + ' × ' + cT + ' = ?</span><br><span class="s52-sub">왼쪽부터 두 수씩 차례대로 곱해요.</span>';
    var sol = solStep('① 앞의 두 수를 곱해요', aT + ' × ' + bT + ' → ' + a + ' × ' + b + ' = ' + P1 + ' → 소수 ' + D1 + '자리 = <b>' + dTxt(P1, D1) + '</b>');
    sol += solStep('② 나온 수에 세 번째 수를 곱해요', dTxt(P1, D1) + ' × ' + cT + ' → ' + P1 + ' × ' + c + ' = ' + P + ' → 소수 ' + D + '자리 = <b>' + ansT + '</b>');
    sol += '<div class="sol-why">💡 세 수의 곱도 두 수씩 차례대로! 소수 자리 수는 ' + D1 + ' + ' + cd + ' = ' + D + '자리예요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 두 수만 곱하고 멈추면 ' + dTxt(P1, D1) + '이 돼요. ' + cT + josa(cT, '도/도') + ' 꼭 곱해요!</div>';
    sol += '<div class="sol-final">정답: ' + ansT + '</div>';
    var cands = [{ m: P, d: D + 1 }, { m: P, d: D - 1 }, { m: P1, d: D1 }, { m: P + P1, d: D }, { m: (a + 1) * b * c, d: D }];
    var wrongs = [], seen = {}; seen[ansT] = 1;
    for (var i = 0; i < cands.length && wrongs.length < 3; i++) {
      var cc = cands[i]; if (cc.d < 0) continue; var t = dTxt(cc.m, cc.d);
      if (seen[t]) continue; seen[t] = 1; wrongs.push({ h: t, txt: t });
    }
    return mkQ(4, q, { h: ansT, txt: ansT }, wrongs, sol, '', { kind: 'u4three', a: a, ad: ad, b: b, bd: bd, c: c, cd: cd, P1: P1, D1: D1, P: P, D: D, unit: '' });
  }

  /* ---------- 4-레전드 ④ : 거꾸로! 넓이와 한 변으로 다른 변 구하기 ---------- */
  function u4_area_side_reverse() {
    var m = rnd(3, 9), k = rnd(2, 9), P = m * k;
    var aT = dTxt(m, 1), areaT = dTxt(P, 1);
    var q = '넓이가 <b>' + areaT + ' cm²</b>인 직사각형이 있어요. 가로가 <b>' + aT + ' cm</b>일 때 세로는 몇 cm일까요?';
    var sol = solStep('① 식 쓰기', aT + ' × □ = ' + areaT);
    sol += solStep('② 자연수처럼 계산해요', '소수점을 빼고 ' + P + ' ÷ ' + m + ' = <b>' + k + '</b>');
    sol += solStep('③ 확인', aT + ' × ' + k + ' = ' + areaT + ' ✓ → 세로는 <b>' + k + ' cm</b>');
    sol += '<div class="sol-why">💡 직사각형의 넓이 = 가로 × 세로. 넓이를 가로로 나누면 세로가 나와요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + areaT + '에서 소수점을 빼지 않으면 ' + k + '이 안 나와요. ' + P + ' ÷ ' + m + ' = ' + k + '로 계산하고 세로는 자연수가 돼요!</div>';
    sol += '<div class="sol-final">정답: ' + k + ' cm</div>';
    var wrongs = numWrongs(k, [P, k + 1, k - 1, k * 10, k + 2], ' cm');
    return mkQ(4, q, nOpt(k, ' cm'), wrongs, sol, '', { kind: 'u4siderev', m: m, k: k, P: P, D: 1, unit: ' cm' });
  }

  /* ---------- 4-문장제 ---------- */
  function s4_story_ribbon() {
    var a = rnd(4, 9), n = rnd(4, 8), P = a * n, aT = dTxt(a, 1), ansT = dTxt(P, 1);
    var q = '색 테이프를 한 도막에 <b>' + aT + ' m</b>씩 잘라 ' + n + '도막을 만들었어요. 테이프는 모두 몇 m일까요?';
    var sol = decMulSolHtml({ a: a, ad: 1, b: n, bd: 0, unit: ' m' }, { why: aT + '이 ' + n + '묶음 → 0.1이 ' + a + '개씩 ' + n + '묶음 = ' + P + '개 = ' + ansT + ' m' });
    var vis = decBarsSVG(a, n);
    return mkQ(4, q, dOpt(P, 1, ' m'), decMulWrongs(a, 1, n, 0, ' m'), sol, vis, { kind: 'u4decxn', a: a, ad: 1, b: n, bd: 0, unit: ' m', story: true, tmpl: 's4_story_ribbon', ctx: '색 테이프 ' + aT + ' m씩 ' + n + '도막' });
  }
  function s4_story_juice() {
    var a = rnd(12, 25); if (a % 10 === 0) a += 2; var n = rnd(3, 6), P = a * n, aT = dTxt(a, 1), ansT = dTxt(P, 1);
    var q = '주스가 한 병에 <b>' + aT + ' L</b>씩 들어 있어요. 이런 주스 ' + n + '병에는 모두 몇 L가 들어 있을까요?';
    var sol = decMulSolHtml({ a: a, ad: 1, b: n, bd: 0, unit: ' L' }, { why: '한 병의 양 ' + aT + ' L를 ' + n + '번 더하는 것과 같아요: ' + aT + ' × ' + n + ' = ' + ansT + ' L' });
    return mkQ(4, q, dOpt(P, 1, ' L'), decMulWrongs(a, 1, n, 0, ' L'), sol, '', { kind: 'u4decxn', a: a, ad: 1, b: n, bd: 0, unit: ' L', story: true, tmpl: 's4_story_juice', ctx: '주스 ' + aT + ' L씩 ' + n + '병' });
  }
  function s4_story_weight() {
    var a; do { a = rnd(115, 399); } while (a % 10 === 0); var n = rnd(3, 7), P = a * n, aT = dTxt(a, 2), ansT = dTxt(P, 2), D = 2;
    var q = '상자 한 개의 무게가 <b>' + aT + ' kg</b>이에요. 이런 상자 ' + n + '개의 무게는 모두 몇 kg일까요?';
    var sol = decMulSolHtml({ a: a, ad: 2, b: n, bd: 0, unit: ' kg' }, { why: '상자 한 개 무게 ' + aT + ' kg × ' + n + '개 = ' + ansT + ' kg' });
    return mkQ(4, q, dOpt(P, D, ' kg'), decMulWrongs(a, 2, n, 0, ' kg'), sol, '', { kind: 'u4decxnatp', a: a, ad: 2, b: n, bd: 0, unit: ' kg', story: true, tmpl: 's4_story_weight', ctx: '상자 ' + aT + ' kg × ' + n + '개' });
  }
  function s4_story_walk() {
    var a = rnd(23, 48); if (a % 10 === 0) a += 3; var n = rnd(3, 6), P = a * n, aT = dTxt(a, 1), ansT = dTxt(P, 1);
    var q = '민호는 한 시간 동안 <b>' + aT + ' km</b>씩 걸었어요. 같은 빠르기로 ' + n + '시간을 걸으면 모두 몇 km를 걸을까요?';
    var sol = decMulSolHtml({ a: a, ad: 1, b: n, bd: 0, unit: ' km' }, { why: '한 시간에 ' + aT + ' km × ' + n + '시간 = ' + ansT + ' km' });
    return mkQ(4, q, dOpt(P, 1, ' km'), decMulWrongs(a, 1, n, 0, ' km'), sol, '', { kind: 'u4decxn', a: a, ad: 1, b: n, bd: 0, unit: ' km', story: true, tmpl: 's4_story_walk', ctx: '한 시간 ' + aT + ' km × ' + n + '시간' });
  }
  function s4_story_area() {
    var p = pick([[24, 1, 15, 1], [15, 1, 12, 1], [25, 1, 14, 1], [12, 1, 35, 1]]);
    var a = p[0], ad = p[1], b = p[2], bd = p[3], P = a * b, D = ad + bd, aT = dTxt(a, ad), bT = dTxt(b, bd), ansT = dTxt(P, D);
    var q = '직사각형 모양 화단의 가로는 <b>' + aT + ' m</b>, 세로는 <b>' + bT + ' m</b>예요. 화단의 넓이는 몇 m²일까요?';
    var sol = decMulSolHtml({ a: a, ad: ad, b: b, bd: bd, unit: ' m²' }, { why: '직사각형의 넓이 = 가로 × 세로 = ' + aT + ' × ' + bT + ' = ' + ansT + ' m²' });
    var vis = decRectSVG(aT, bT, 'm');
    return mkQ(4, q, dOpt(P, D, ' m²'), decMulWrongs(a, ad, b, bd, ' m²'), sol, vis, { kind: 'u4area', a: a, ad: ad, b: b, bd: bd, unit: ' m²', story: true, tmpl: 's4_story_area', ctx: '화단 가로 ' + aT + ' m × 세로 ' + bT + ' m' });
  }

  /* ---------- 4단원 풀 ---------- */
  var S4_EASY = [u4_dec_x_nat, u4_nat_x_dec, u4_dec_x_dec, u4_pow10];
  var S4_HARD = [u4_dec_x_nat_pro, u4_dec_x_dec_pro, u4_area_rect, u4_compare_pro];
  var S4_DEEP = [u4_dot_shift, u4_missing_factor, u4_three_mul, u4_area_side_reverse];
  var S4_STORY = [['s4_story_ribbon', s4_story_ribbon], ['s4_story_juice', s4_story_juice], ['s4_story_weight', s4_story_weight], ['s4_story_walk', s4_story_walk], ['s4_story_area', s4_story_area]];

  /* ============================================================
     UNIT 5 — 직육면체와 정육면체 (v5.8.1 · 라벨 배치 v5.8.7)
     ============================================================ */
  function cuboidSVG(w, d, h, opt) {
    opt = opt || {};
    var s = opt.scale || Math.min(10, 180 / (w + d * 0.5), 110 / h);
    if (!isFinite(s) || s < 3) s = 4;
    var W = w * s, H = h * s;
    var dd = Math.max(14, d * s * 0.5);
    var FS = 12.5, FFS = 11.5;
    /* 라벨 글자 폭 어림(한글 1em · 숫자/영문 0.64em · 공백/쉼표/마침표 0.32em) — 라벨이 뷰박스 밖으로 잘리지 않게 여백 계산용 */
    function tw(t, fs) {
      var n = 0;
      for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); n += (c === 32 || c === 44 || c === 46) ? 0.32 : (c >= 0x3131 ? 1.0 : 0.64); }
      return n * fs + 3;
    }
    var FL = opt.faceLabels || null;
    /* 치수 라벨(opt.dim일 때만): ''을 넘기면 그 라벨은 그리지 않는다 */
    var lw = opt.dim ? (opt.lw !== undefined ? opt.lw : ('가로 ' + w + ' cm')) : '';
    var ld = opt.dim ? (opt.ld !== undefined ? opt.ld : ('세로 ' + d + ' cm')) : '';
    var lh = opt.dim ? (opt.lh !== undefined ? opt.lh : ('높이 ' + h + ' cm')) : '';
    var wLw = lw ? tw(lw, FS) : 0, wLd = ld ? tw(ld, FS) : 0, wLh = lh ? tw(lh, FS) : 0;
    var PAD = 8;
    /* 왼쪽 여백: A–A2 모서리 바깥(왼쪽 위)에 놓는 '세로' 라벨과 아래 '가로' 라벨이 잘리지 않게 */
    var x0 = 26;
    if (ld) x0 = Math.max(x0, PAD + 8 + wLd - dd / 2);
    if (lw) x0 = Math.max(x0, PAD + wLw / 2 - W / 2);
    /* v5.8.7 — 면 이름(윗면·앞면…)은 도형 바깥 위/아래에 놓으므로 상·하 여백을 조금 더 쓴다(숨은 모서리 점선과 겹치지 않게) */
    var topExtra = FL && FL.top ? 18 : 0, bottomExtra = FL && FL.front ? 18 : 0;
    var y0 = 16 + topExtra + dd;
    var A = [x0, y0], B = [x0 + W, y0], C = [x0 + W, y0 + H], D = [x0, y0 + H];
    var A2 = [x0 + dd, y0 - dd], B2 = [x0 + W + dd, y0 - dd], C2 = [x0 + W + dd, y0 + H - dd], D2 = [x0 + dd, y0 + H - dd];
    /* 라벨 자리 — 모두 도형 바깥: 가로=아래 모서리 D–C 아래 가운데 · 세로=A–A2 왼쪽 위 바깥 · 높이=B2–C2 오른쪽 바깥 */
    var ldPos = [((A[0] + A2[0]) / 2) - 8, (A[1] + A2[1]) / 2 - 4];
    var lhPos = [B2[0] + 9, (B2[1] + C2[1]) / 2 + 4];
    /* 면 이름 자리: 윗면=뒤쪽 위 모서리 A2–B2 위 · 앞면=D–C 아래 가운데 · 오른쪽 면=B2–C2 오른쪽 바깥 */
    var topPos = [x0 + W / 2 + dd, (y0 - dd) - 6];
    var frontPos = [x0 + W / 2, (y0 + H) + 15];
    var sideTxt = FL && FL.side ? FL.side : '';
    var sidePos = [B2[0] + 7, (B2[1] + C2[1]) / 2 + 4];
    var VW = x0 + W + dd + 12, VH = y0 + H + bottomExtra + 12;
    if (lw) { VW = Math.max(VW, x0 + W / 2 + wLw / 2 + PAD); VH = Math.max(VH, D[1] + 17 + 4 + PAD); }
    if (lh) VW = Math.max(VW, lhPos[0] + wLh + PAD);
    if (FL && FL.top) VW = Math.max(VW, topPos[0] + tw(FL.top, FFS) / 2 + PAD);
    if (FL && FL.front) VW = Math.max(VW, frontPos[0] + tw(FL.front, FFS) / 2 + PAD);
    if (sideTxt) VW = Math.max(VW, sidePos[0] + tw(sideTxt, FFS) + PAD);
    VW = Math.round(VW); VH = Math.round(VH);
    function P(p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }
    function L(p, q, dash) { return '<line x1="' + p[0].toFixed(1) + '" y1="' + p[1].toFixed(1) + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '" stroke="' + (dash ? '#94a3b8' : '#1e3a8a') + '" stroke-width="' + (dash ? 2 : 2.6) + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="5 4"' : '') + '/>'; }
    var sv = '<svg class="r4-svg s52-svg s52-cuboid" viewBox="0 0 ' + VW + ' ' + VH + '" role="img" aria-label="직육면체 겨냥도">';
    sv += '<polygon points="' + P(A) + ' ' + P(B) + ' ' + P(C) + ' ' + P(D) + '" fill="#e0f2fe" stroke="none"/>';
    sv += '<polygon points="' + P(A2) + ' ' + P(B2) + ' ' + P(B) + ' ' + P(A) + '" fill="#bae6fd" stroke="none"/>';
    sv += '<polygon points="' + P(B2) + ' ' + P(C2) + ' ' + P(C) + ' ' + P(B) + '" fill="#93c5fd" stroke="none"/>';
    if (!opt.noHidden) sv += L(D2, A2, true) + L(D2, C2, true) + L(D, D2, true);
    [[A, B], [B, C], [C, D], [D, A], [A, A2], [B, B2], [C, C2], [A2, B2], [B2, C2]].forEach(function (e) { sv += L(e[0], e[1], false); });
    if (FL) {
      if (FL.top) sv += '<text x="' + topPos[0].toFixed(1) + '" y="' + topPos[1].toFixed(1) + '" font-size="' + FFS + '" font-weight="900" fill="#075985" text-anchor="middle">' + FL.top + '</text>';
      if (FL.front) sv += '<text x="' + frontPos[0].toFixed(1) + '" y="' + frontPos[1].toFixed(1) + '" font-size="' + FFS + '" font-weight="900" fill="#1e3a8a" text-anchor="middle">' + FL.front + '</text>';
      if (FL.side) sv += '<text x="' + sidePos[0].toFixed(1) + '" y="' + sidePos[1].toFixed(1) + '" font-size="' + FFS + '" font-weight="900" fill="#1e40af" text-anchor="start">' + FL.side + '</text>';
    }
    if (lw) sv += '<text x="' + (x0 + W / 2).toFixed(1) + '" y="' + (D[1] + 17).toFixed(1) + '" font-size="' + FS + '" font-weight="900" fill="#0b1930" text-anchor="middle">' + lw + '</text>';
    if (ld) sv += '<text x="' + ldPos[0].toFixed(1) + '" y="' + ldPos[1].toFixed(1) + '" font-size="' + FS + '" font-weight="900" fill="#0b1930" text-anchor="end">' + ld + '</text>';
    if (lh) sv += '<text x="' + lhPos[0].toFixed(1) + '" y="' + lhPos[1].toFixed(1) + '" font-size="' + FS + '" font-weight="900" fill="#0b1930" text-anchor="start">' + lh + '</text>';
    return sv + '</svg>';
  }

  function netSVG(cells, opt) {
    opt = opt || {};
    var cs = opt.cs || 20, pad = 3;
    var minC = 99, maxC = -99, minR = 99, maxR = -99, i;
    for (i = 0; i < cells.length; i++) { var c = cells[i].c, r = cells[i].r; if (c < minC) minC = c; if (c > maxC) maxC = c; if (r < minR) minR = r; if (r > maxR) maxR = r; }
    var cols = maxC - minC + 1, rows = maxR - minR + 1;
    var VW = cols * cs + pad * 2, VH = rows * cs + pad * 2;
    var s = '<svg class="r4-svg s52-svg s52-netsvg" viewBox="0 0 ' + VW + ' ' + VH + '" role="img" aria-label="전개도">';
    for (i = 0; i < cells.length; i++) {
      var f = cells[i], x = pad + (f.c - minC) * cs, y = pad + (f.r - minR) * cs;
      s += '<rect x="' + x + '" y="' + y + '" width="' + cs + '" height="' + cs + '" fill="' + (f.fill || '#e0f2fe') + '" stroke="' + (f.stroke || '#1e3a8a') + '" stroke-width="' + (opt.sw || 1.8) + '"/>';
      if (f.label) s += '<text x="' + (x + cs / 2).toFixed(1) + '" y="' + (y + cs / 2 + cs * 0.19).toFixed(1) + '" font-size="' + Math.round(cs * 0.52) + '" font-weight="900" fill="#0b1930" text-anchor="middle">' + f.label + '</text>';
    }
    return s + '</svg>';
  }
  function cellsOf(arr) { var o = []; for (var i = 0; i < arr.length; i++) o.push({ c: arr[i][0], r: arr[i][1] }); return o; }
  /* 접었을 때 정육면체가 되는 전개도(11종 중 8종) · 안 되는 모양 8종(이유 포함) */
  var U5_NETS_OK = [
    [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]],
    [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [2, 2]],
    [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]],
    [[2, 0], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2]],
    [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]],
    [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]],
    [[1, 0], [0, 1], [1, 1], [2, 1], [2, 2], [3, 2]],
    [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2]]
  ];
  var U5_NETS_BAD = [
    { cells: [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [2, 0]], why: '네 칸 줄의 <b>같은 쪽</b>에 붙은 두 면이 있어서 접으면 두 면이 겹쳐요.' },
    { cells: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], why: '2×3 직사각형 모양은 접으면 두 면이 겹치고 빈 곳이 생겨요.' },
    { cells: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]], why: '여섯 면이 한 줄로 이어지면 둘러쌀 수 있는 옆면이 모자라요(면이 겹쳐요).' },
    { cells: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [0, 1]], why: '다섯 면이 한 줄이면 접었을 때 두 면이 겹쳐요.' },
    { cells: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [2, 1]], why: '2×3 직사각형과 같은 모양이라 접으면 면이 겹쳐요.' },
    { cells: [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2], [1, 2]], why: 'ㄱ자처럼 꺾인 두 면이 접었을 때 같은 자리로 와서 겹쳐요.' },
    { cells: [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2], [0, 3]], why: '한 줄이 네 칸인데 옆으로 붙은 면이 같은 쪽에 몰려 있어 겹쳐요.' },
    { cells: [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [2, 3]], why: '아래쪽 세 면이 한 방향으로 꺾여 접으면 두 면이 겹쳐요.' }
  ];
  function netOptH(cells, lab) {
    return '<span class="s52-netopt"><span class="s52-netlab">' + lab + '</span>' + netSVG(cells, { cs: 12, sw: 1.6 }) + '</span>';
  }

  /* ---------- 5-루키 ① : 면·모서리·꼭짓점 개수 ---------- */
  function u5_count_elem() {
    var ask = pick(['면', '모서리', '꼭짓점']);
    var isCube = Math.random() < 0.4;
    var ans = ask === '면' ? 6 : ask === '모서리' ? 12 : 8;
    var others = ask === '면' ? [8, 12, 4] : ask === '모서리' ? [6, 8, 10] : [6, 12, 4];
    var name = isCube ? '정육면체' : '직육면체';
    var q = name + '에서 <b>' + ask + josa(ask, '은/는') + '</b> 모두 몇 개일까요?';
    var sol = solStep('① ' + ask + '가 무엇인지 떠올려요', ask === '면' ? '면 = 입체도형을 둘러싸고 있는 평평한 부분 (위·아래·앞·뒤·왼쪽·오른쪽)' : ask === '모서리' ? '모서리 = 두 면이 만나는 선' : '꼭짓점 = 세 모서리가 만나는 점');
    sol += solStep('② 세어 보기', ask === '면' ? '위, 아래, 앞, 뒤, 왼쪽, 오른쪽 → <b>6개</b>' : ask === '모서리' ? '가로 4개 + 세로 4개 + 높이 4개 → <b>12개</b>' : '위 4개 + 아래 4개 → <b>8개</b>');
    sol += '<div class="sol-why">💡 ' + name + (isCube ? '는 면·모서리·꼭짓점의 개수가 직육면체와 <b>똑같아요</b>: 면 6개, 모서리 12개, 꼭짓점 8개!' : '는 면 6개, 모서리 12개, 꼭짓점 8개예요.') + '</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 모서리(12개)와 꼭짓점(8개)을 헷갈리지 마세요. 선은 모서리, 점은 꼭짓점!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '개</div>';
    var vis = cuboidSVG(isCube ? 4 : 5, isCube ? 4 : 3, isCube ? 4 : 3, { lw: '', ld: '', lh: '' });
    return mkQ(5, q, nOpt(ans, '개'), numWrongs(ans, others, '개'), sol, vis, { kind: 'u5count', ask: ask, ans: ans, cube: isCube });
  }

  /* ---------- 5-루키 ② : 한 꼭짓점에 모이는 면·모서리 / 한 면의 꼭짓점·모서리 ---------- */
  function u5_meet() {
    var t = pick(['faceAtVertex', 'edgeAtVertex', 'vertexOnFace', 'edgeOnFace']);
    var ans = (t === 'faceAtVertex' || t === 'edgeAtVertex') ? 3 : 4;
    var qt = t === 'faceAtVertex' ? '한 꼭짓점에 모이는 면' : t === 'edgeAtVertex' ? '한 꼭짓점에 모이는 모서리' : t === 'vertexOnFace' ? '한 면에 있는 꼭짓점' : '한 면에 있는 모서리';
    var q = '직육면체에서 <b>' + qt + josa(qt, '은/는') + '</b> 모두 몇 개일까요?';
    var sol = solStep('① 무엇을 세는지 확인', t === 'faceAtVertex' ? '꼭짓점 하나에 평평한 면이 몇 장 모이는지 세어요.' : t === 'edgeAtVertex' ? '꼭짓점 하나에서 뻗어 나가는 모서리가 몇 개인지 세어요.' : t === 'vertexOnFace' ? '한 면(직사각형)의 꼭짓점을 세어요.' : '한 면(직사각형)의 변(모서리)을 세어요.');
    sol += solStep('② 세어 보기', ans === 3 ? '위·앞·옆에서 하나씩 → <b>3개</b>' : '네 모서리(꼭짓점) → <b>4개</b>');
    sol += '<div class="sol-why">💡 꼭짓점에는 면 3개와 모서리 3개가 모여요. 한 면은 직사각형이므로 꼭짓점 4개, 모서리 4개예요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 꼭짓점에 모이는 것은 3개, 한 면에 있는 것은 4개! 3과 4를 구별해요.</div>';
    sol += '<div class="sol-final">정답: ' + ans + '개</div>';
    var vis = cuboidSVG(5, 3, 3);
    var others = ans === 3 ? [4, 2, 6] : [3, 6, 2];
    return mkQ(5, q, nOpt(ans, '개'), numWrongs(ans, others, '개'), sol, vis, { kind: 'u5meet', t: t, ans: ans });
  }

  /* ---------- 5-루키 ③ : 마주 보는 면(합동인 면) ---------- */
  function u5_facepair() {
    var t = pick(['pairs', 'cubeFace', 'oppRel']);
    if (t === 'pairs') {
      var q = '직육면체에서 서로 합동인 면은 모두 몇 쌍일까요?';
      var sol = solStep('① 마주 보는 면끼리 짝지어요', '위↔아래, 앞↔뒤, 왼쪽↔오른쪽 → 마주 보는 면끼리 모양과 크기가 같아요.');
      sol += solStep('② 쌍 세기', '3쌍 → 모두 <b>6개</b>의 면이 2개씩 3쌍으로 짝을 이뤄요.');
      sol += '<div class="sol-why">💡 직육면체는 마주 보는 면이 서로 합동이에요.</div>';
      sol += '<div class="sol-trap">🚨 실수 포인트: 면은 6개지만 쌍은 <b>3쌍</b>이에요. 6과 3을 구별해요!</div>';
      sol += '<div class="sol-final">정답: 3쌍</div>';
      return mkQ(5, q, nOpt(3, '쌍'), numWrongs(3, [6, 2, 4], '쌍'), sol, cuboidSVG(5, 3, 3), { kind: 'u5facepair', t: t, ans: 3, ansTxt: '3쌍' });
    }
    if (t === 'cubeFace') {
      var q2 = '정육면체에서 한 면의 모양과 크기가 같은 면은 모두 몇 개일까요?';
      var sol2 = solStep('① 정육면체의 면', '정육면체는 모두 합동인 정사각형 6개로 둘러싸여 있어요.');
      sol2 += solStep('② 세어 보기', '한 면과 모양·크기가 같은 면 = <b>6개 모두</b>');
      sol2 += '<div class="sol-why">💡 정육면체는 6개의 면이 모두 합동인 정사각형이에요.</div>';
      sol2 += '<div class="sol-trap">🚨 실수 포인트: 정육면체는 <b>모든</b> 면이 합동이에요. 직육면체처럼 3쌍만 같은 게 아니에요.</div>';
      sol2 += '<div class="sol-final">정답: 6개</div>';
      return mkQ(5, q2, nOpt(6, '개'), numWrongs(6, [3, 4, 8], '개'), sol2, cuboidSVG(4, 4, 4), { kind: 'u5facepair', t: t, ans: 6, ansTxt: '6개' });
    }
    var q3 = '직육면체에서 마주 보는 두 면은 서로 어떻게 될까요?';
    var opts = ['서로 합동이다', '항상 수직이다', '모양이 다르다', '크기가 다르다'];
    var sol3 = solStep('① 마주 보는 면 찾기', '위↔아래, 앞↔뒤, 왼쪽↔오른쪽 면은 서로 마주 보고 있어 만나지 않아요.');
    sol3 += solStep('② 모양과 크기', '마주 보는 두 면은 모양도 크기도 똑같아서 포개어져요 → <b>서로 합동이다</b>');
    sol3 += '<div class="sol-why">💡 직육면체에서 마주 보는 면은 서로 합동이에요.</div>';
    sol3 += '<div class="sol-trap">🚨 실수 포인트: 마주 보는 면은 만나지 않으니 수직이 아니에요. 평행하고 서로 합동이에요!</div>';
    sol3 += '<div class="sol-final">정답: 서로 합동이다</div>';
    var wrongs = [];
    for (var i = 1; i < 4; i++) wrongs.push(tOpt(opts[i]));
    return mkQ(5, q3, tOpt(opts[0]), wrongs, sol3, cuboidSVG(5, 3, 3), { kind: 'u5facepair', t: t, ans: 0, ansTxt: opts[0], opts: opts });
  }

  /* ---------- 5-루키 ④ : 입체도형 이름·성질 ---------- */
  function u5_shape_name() {
    var t = pick(['find', 'common']);
    if (t === 'find') {
      var q = '면이 모두 합동인 정사각형 6개로 둘러싸인 입체도형은 무엇일까요?';
      var opts = ['정육면체', '직육면체', '원기둥', '삼각기둥'];
      var sol = solStep('① 단서 확인', '면이 6개이고, 그 면이 모두 정사각형이며 서로 합동이에요.');
      sol += solStep('② 어떤 도형?', '모든 면이 합동인 정사각형 6개로 둘러싸인 도형 = <b>정육면체</b>');
      sol += '<div class="sol-why">💡 정육면체는 직육면체 중에서 모든 면이 정사각형인 특별한 직육면체예요.</div>';
      sol += '<div class="sol-trap">🚨 실수 포인트: 직육면체는 마주 보는 면끼리만 합동이에요. 면 6개가 <b>모두</b> 합동이면 정육면체!</div>';
      sol += '<div class="sol-final">정답: 정육면체</div>';
      var wrongs = [];
      for (var i = 1; i < 4; i++) wrongs.push(tOpt(opts[i]));
      return mkQ(5, q, tOpt('정육면체'), wrongs, sol, cuboidSVG(4, 4, 4), { kind: 'u5shape', t: t, ansTxt: '정육면체' });
    }
    var q2 = '직육면체와 정육면체의 공통점으로 알맞은 것은?';
    var opts2 = ['면이 6개이다', '모서리의 길이가 모두 같다', '면이 모두 정사각형이다', '꼭짓점이 12개이다'];
    var sol2 = solStep('① 공통점 찾기', '직육면체든 정육면체든 면은 <b>6개</b>, 모서리는 <b>12개</b>, 꼭짓점은 <b>8개</b>예요.');
    sol2 += solStep('② 틀린 설명 가려내기', '모서리 길이가 모두 같은 것과 면이 모두 정사각형인 것은 <b>정육면체만</b>의 특징! 꼭짓점은 12개가 아니라 8개예요.');
    sol2 += '<div class="sol-why">💡 정육면체는 직육면체의 성질을 모두 가지고 있으면서, 모든 면이 정사각형인 도형이에요.</div>';
    sol2 += '<div class="sol-trap">🚨 실수 포인트: 꼭짓점은 8개, 모서리가 12개예요. 12는 꼭짓점이 아니에요!</div>';
    sol2 += '<div class="sol-final">정답: 면이 6개이다</div>';
    var wrongs2 = [];
    for (var j = 1; j < 4; j++) wrongs2.push(tOpt(opts2[j]));
    return mkQ(5, q2, tOpt(opts2[0]), wrongs2, sol2, cuboidSVG(4, 4, 4), { kind: 'u5shape', t: t, ansTxt: opts2[0], opts: opts2 });
  }

  /* ---------- 5-프로 ① : 모든 모서리 길이의 합 ---------- */
  function u5_edge_sum() {
    var cube = Math.random() < 0.35;
    if (cube) {
      var e = rnd(3, 12), ans = 12 * e;
      var q = '한 모서리의 길이가 <b>' + e + ' cm</b>인 정육면체가 있어요. 모든 모서리 길이의 합은 몇 cm일까요?';
      var sol = solStep('① 모서리의 수', '정육면체의 모서리는 모두 <b>12개</b>이고 길이가 모두 같아요.');
      sol += solStep('② 계산', e + ' × 12 = <b>' + ans + ' cm</b>');
      sol += '<div class="sol-why">💡 정육면체는 길이가 같은 모서리가 12개 → (한 모서리) × 12!</div>';
      sol += '<div class="sol-trap">🚨 실수 포인트: 면은 6개지만 모서리는 <b>12개</b>예요. ' + e + ' × 6 = ' + (e * 6) + '은 면의 수로 곱한 실수!</div>';
      sol += '<div class="sol-final">정답: ' + ans + ' cm</div>';
      var wrongs = numWrongs(ans, [e * 6, e * 4, e * 8, ans + 12, ans - 12], ' cm');
      return mkQ(5, q, nOpt(ans, ' cm'), wrongs, sol, cuboidSVG(e, e, e, { dim: true, lw: '한 모서리 ' + e + ' cm', ld: '', lh: '' }), { kind: 'u5edgesum', shape: 'cube', e: e, per: e, sum: ans, unit: ' cm' });
    }
    var w = rnd(4, 12), d = rnd(3, 10), h = rnd(2, 9), per = w + d + h, ans2 = 4 * per;
    var q2 = '가로 <b>' + w + ' cm</b>, 세로 <b>' + d + ' cm</b>, 높이 <b>' + h + ' cm</b>인 직육면체의 모든 모서리 길이의 합은 몇 cm일까요?';
    var sol2 = solStep('① 모서리를 종류별로 묶어요', '가로 모서리 4개, 세로 모서리 4개, 높이 모서리 4개 → 한 묶음에 ' + w + ' + ' + d + ' + ' + h + ' = <b>' + per + ' cm</b>');
    sol2 += solStep('② 4묶음이에요', '(' + w + ' + ' + d + ' + ' + h + ') × 4 = ' + per + ' × 4 = <b>' + ans2 + ' cm</b>');
    sol2 += '<div class="sol-why">💡 직육면체는 가로·세로·높이 모서리가 각각 4개씩 있어요. (가로 + 세로 + 높이) × 4!</div>';
    sol2 += '<div class="sol-trap">🚨 실수 포인트: ' + per + ' × 4를 빼먹고 ' + per + '에서 멈추면 한 묶음의 길이만 구한 거예요!</div>';
    sol2 += '<div class="sol-final">정답: ' + ans2 + ' cm</div>';
    var wrongs2 = numWrongs(ans2, [per, 2 * per, ans2 + 4, ans2 - 4, w * d * h], ' cm');
    return mkQ(5, q2, nOpt(ans2, ' cm'), wrongs2, sol2, cuboidSVG(w, d, h, { dim: true }), { kind: 'u5edgesum', shape: 'cuboid', w: w, d: d, h: h, per: per, sum: ans2, unit: ' cm' });
  }

  /* ---------- 5-프로 ② : 모서리 합으로 남은 모서리 찾기 ---------- */
  function u5_missing_edge() {
    var w = rnd(4, 12), d = rnd(3, 10), h = rnd(2, 9);
    var per = w + d + h, S = 4 * per;
    var q = '모든 모서리 길이의 합이 <b>' + S + ' cm</b>인 직육면체가 있어요. 가로가 <b>' + w + ' cm</b>, 세로가 <b>' + d + ' cm</b>일 때 높이는 몇 cm일까요?';
    var sol = solStep('① 한 묶음의 길이 구하기', '모서리는 4묶음이니까 ' + S + ' ÷ 4 = <b>' + per + ' cm</b> (가로 + 세로 + 높이)');
    sol += solStep('② 높이 구하기', per + ' − ' + w + ' − ' + d + ' = <b>' + h + ' cm</b>');
    sol += solStep('③ 확인', '(' + w + ' + ' + d + ' + ' + h + ') × 4 = ' + per + ' × 4 = ' + S + ' cm ✓');
    sol += '<div class="sol-why">💡 (가로 + 세로 + 높이) × 4 = 모든 모서리 길이의 합이에요. 거꾸로 ÷ 4부터!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + S + ' ÷ 4 = ' + per + '를 빼먹고 ' + S + '에서 바로 빼면 안 돼요!</div>';
    sol += '<div class="sol-final">정답: ' + h + ' cm</div>';
    var wrongs = numWrongs(h, [per - w, per - d, S - w - d, h + 1, h - 1], ' cm');
    return mkQ(5, q, nOpt(h, ' cm'), wrongs, sol, cuboidSVG(w, d, h, { dim: true, lw: '가로 ' + w + ' cm', ld: '세로 ' + d + ' cm', lh: '높이 ? cm' }), { kind: 'u5missedge', w: w, d: d, h: h, per: per, S: S, unit: ' cm' });
  }

  /* ---------- 5-프로 ③ / 5-레전드 ④ : 전개도 판별 ---------- */
  function u5_net_pick(askValid) {
    var i;
    var okCells = shuf(U5_NETS_OK.slice()).slice(0, 3);
    var bad = shuf(U5_NETS_BAD.slice()).slice(0, 3);
    var entries = [];
    var OKWHY = '접으면 6개의 면이 겹치지 않고 모두 덮여요.';
    if (askValid) {
      entries.push({ cells: okCells[0], valid: true, why: OKWHY });
      for (i = 0; i < 3; i++) entries.push({ cells: bad[i].cells, valid: false, why: bad[i].why });
    } else {
      var tb = bad[0];
      entries.push({ cells: tb.cells, valid: false, why: tb.why });
      for (i = 0; i < 3; i++) entries.push({ cells: okCells[i], valid: true, why: OKWHY });
    }
    entries = shuf(entries);
    var labs = ['가', '나', '다', '라'];
    var optList = [], correctLab = '', correctEntry = null, all = [];
    for (i = 0; i < 4; i++) {
      var e = entries[i], lab = labs[i];
      all.push({ lab: lab, valid: e.valid, why: e.why, cells: e.cells });
      optList.push({ h: netOptH(cellsOf(e.cells), lab), txt: lab });
      if (e.valid === askValid) { correctLab = lab; correctEntry = e; }
    }
    var q = askValid ? '직육면체의 <b>전개도가 될 수 있는 것</b>은 어느 것일까요?' : '직육면체의 <b>전개도가 될 수 없는 것</b>은 어느 것일까요?';
    var sol = solStep('① 전개도가 되려면?', '접었을 때 6개의 면이 서로 겹치지 않고 빈 곳 없이 직육면체를 모두 덮어야 해요.');
    sol += solStep('② 하나씩 접어 보기', all.map(function (x) { return x.lab + ': ' + (x.valid ? '⭕ 전개도가 돼요' : '❌ ' + x.why); }).join('<br>'));
    sol += solStep('③ 답 고르기', '<b>' + correctLab + '</b> — ' + (askValid ? correctEntry.why : correctEntry.why));
    sol += '<div class="sol-why">💡 전개도는 접었을 때 6개의 면이 겹치지 않고 정육면체·직육면체를 빈틈없이 만들어야 해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 네 칸 줄의 같은 쪽에 붙은 면은 접으면 겹쳐요! 접었을 때 어떤 면이 어디로 가는지 손으로 접어 보며 생각해요.</div>';
    sol += '<div class="sol-final">정답: ' + correctLab + '</div>';
    var wrongs = [];
    for (i = 0; i < 4; i++) if (labs[i] !== correctLab) wrongs.push({ h: netOptH(cellsOf(entries[i].cells), labs[i]), txt: labs[i] });
    return mkQ(5, q, { h: netOptH(cellsOf(correctEntry.cells), correctLab), txt: correctLab }, wrongs, sol, '', { kind: 'u5net', askValid: askValid, all: all, ansLab: correctLab, ansWhy: correctEntry.why });
  }
  function u5_net_valid() { return u5_net_pick(true); }
  function u5_net_invalid() { return u5_net_pick(false); }

  /* ---------- 5-프로 ④ : 전개도에서 마주 보는 면 ---------- */
  var U5_OPP = { '가': '바', '바': '가', '나': '라', '라': '나', '다': '마', '마': '다' };
  function u5_labeledNet(idx) {
    /* 읽는 순서(위→아래, 왼→오른)로 가~바 라벨을 붙인다 */
    var raw = U5_NETS_OK[idx].slice().sort(function (a, b) { return (a[1] - b[1]) || (a[0] - b[0]); });
    var labs = ['가', '나', '다', '라', '마', '바'];
    var out = [];
    for (var i = 0; i < raw.length; i++) out.push({ c: raw[i][0], r: raw[i][1], label: labs[i], fill: (i % 2 === 0 ? '#e0f2fe' : '#fef3c7') });
    return out;
  }
  function u5_net_opp() {
    var idx = pick([0, 1, 2]);
    var cells = u5_labeledNet(idx);
    var faces = ['가', '나', '다', '라', '마', '바'];
    var askFace = pick(faces), ans = U5_OPP[askFace];
    var q = '다음 전개도를 접어 직육면체를 만들었어요. 면 <b>' + askFace + '</b>' + josa(askFace, '과/와') + ' 마주 보는 면은 어느 것일까요?';
    var sol = solStep('① 네 칸 줄에서 찾기', '가운데 네 칸 줄(나·다·라·마)에서 한 칸 건너뛴 면끼리 마주 봐요: <b>나↔라</b>, <b>다↔마</b>');
    sol += solStep('② 양쪽 날개', '위아래로 붙은 두 날개는 서로 마주 봐요: <b>가↔바</b>');
    sol += solStep('③ 답', '면 ' + askFace + josa(askFace, '과/와') + ' 마주 보는 면은 <b>' + ans + '</b>');
    sol += '<div class="sol-why">💡 전개도에서 마주 보는 면은 접었을 때 서로 반대쪽에 있는 면이에요. 네 칸 줄에서는 한 칸 건너뛴 면끼리 마주 봐요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 이웃한 면(바로 옆 칸)은 접으면 <b>수직</b>으로 만나요. 마주 보는 면은 한 칸 건너뛰어야 해요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '</div>';
    var cand = shuf(faces.filter(function (f) { return f !== askFace && f !== ans; })).slice(0, 3);
    var wrongs = cand.map(function (f) { return tOpt(f); });
    var vis = netSVG(cells, { cs: 30, sw: 2.2 });
    return mkQ(5, q, tOpt(ans), wrongs, sol, vis, { kind: 'u5netopp', askFace: askFace, ans: ans, opp: U5_OPP, cells: cells, netIdx: idx });
  }

  /* ---------- 5-프로 ⑤ : 평행·수직 ---------- */
  function u5_parallel() {
    var t = pick(['parallelFace', 'perpCount']);
    if (t === 'parallelFace') {
      var q = '직육면체에서 <b>윗면</b>과 평행한 면은 어느 것일까요?';
      var opts = ['아랫면', '앞면', '왼쪽 면', '오른쪽 면'];
      var sol = solStep('① 평행이란?', '두 면이 만나지 않고 아무리 늘여도 만나지 않을 때 평행하다고 해요.');
      sol += solStep('② 윗면과 만나지 않는 면', '윗면의 반대쪽에 있는 면은 <b>아랫면</b>이에요.');
      sol += '<div class="sol-why">💡 윗면과 아랫면은 서로 만나지 않아요 → 평행! 앞면·뒤면·왼쪽 면·오른쪽 면은 윗면과 만나면서 <b>수직</b>이에요.</div>';
      sol += '<div class="sol-trap">🚨 실수 포인트: 윗면과 수직인 면은 앞·뒤·왼쪽·오른쪽 4개예요. 평행한 면은 딱 1개(아랫면)!</div>';
      sol += '<div class="sol-final">정답: 아랫면</div>';
      var wrongs = [];
      for (var i = 1; i < 4; i++) wrongs.push(tOpt(opts[i]));
      return mkQ(5, q, tOpt('아랫면'), wrongs, sol, cuboidSVG(5, 3, 3, { faceLabels: { top: '윗면', front: '앞면', side: '오른쪽 면' } }), { kind: 'u5parallel', t: t, ansTxt: '아랫면', opts: opts });
    }
    var q2 = '직육면체에서 <b>윗면</b>과 수직인 면은 모두 몇 개일까요?';
    var sol2 = solStep('① 수직이란?', '두 면이 직각으로 만날 때 수직이라고 해요.');
    sol2 += solStep('② 윗면과 직각으로 만나는 면', '앞면, 뒷면, 왼쪽 면, 오른쪽 면 → 모두 <b>4개</b>');
    sol2 += '<div class="sol-why">💡 윗면의 네 변을 따라 만나는 면(앞·뒤·왼쪽·오른쪽)이 모두 윗면과 수직이에요.</div>';
    sol2 += '<div class="sol-trap">🚨 실수 포인트: 평행한 면은 1개(아랫면), 수직인 면은 4개예요! 1과 4를 구별해요.</div>';
    sol2 += '<div class="sol-final">정답: 4개</div>';
    var wrongs2 = numWrongs(4, [1, 2, 6, 3], '개');
    return mkQ(5, q2, nOpt(4, '개'), wrongs2, sol2, cuboidSVG(5, 3, 3, { faceLabels: { top: '윗면', front: '앞면', side: '오른쪽 면' } }), { kind: 'u5parallel', t: t, ans: 4, ansTxt: '4개' });
  }

  /* ---------- 5-레전드 ① : 정육면체 모서리 합 → 한 모서리 ---------- */
  function u5_cube_edge_from_sum(pref) {
    var e = rnd(3, 12), S = 12 * e;
    var q = (pref || '') + '정육면체의 모든 모서리 길이의 합이 <b>' + S + ' cm</b>일 때, 한 모서리의 길이는 몇 cm일까요?';
    var sol = solStep('① 모서리의 수', '정육면체의 모서리는 길이가 모두 같은 <b>12개</b>예요.');
    sol += solStep('② 한 모서리 구하기', S + ' ÷ 12 = <b>' + e + ' cm</b>');
    sol += solStep('③ 확인', e + ' × 12 = ' + S + ' cm ✓');
    sol += '<div class="sol-why">💡 (한 모서리) × 12 = 모든 모서리 길이의 합 → 거꾸로 ÷ 12!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ÷ 4를 하면 직육면체의 한 묶음처럼 계산한 거예요. 정육면체는 모서리가 12개!</div>';
    sol += '<div class="sol-final">정답: ' + e + ' cm</div>';
    var wrongs = numWrongs(e, [S / 4, S / 6, Math.round(S / 8), e + 1, e - 1, S / 2], ' cm');
    return mkQ(5, q, nOpt(e, ' cm'), wrongs, sol, cuboidSVG(e, e, e, { dim: true, lw: '한 모서리 ? cm', ld: '', lh: '' }), { kind: 'u5cubeedge', e: e, S: S, unit: ' cm' });
  }

  /* ---------- 5-레전드 ② : 평행·수직 개수 세기 ---------- */
  function u5_relcount() {
    var t = pick(['paraEdge', 'paraFace', 'perpFace']);
    var ans = t === 'paraEdge' ? 3 : t === 'paraFace' ? 1 : 4;
    var q = t === 'paraEdge' ? '직육면체에서 한 모서리와 <b>평행한 모서리</b>는 모두 몇 개일까요? <span class="s52-sub">(그 모서리 자신은 빼고)</span>'
      : t === 'paraFace' ? '직육면체에서 한 면과 <b>평행한 면</b>은 모두 몇 개일까요?'
      : '직육면체에서 한 면과 <b>수직인 면</b>은 모두 몇 개일까요?';
    var sol = t === 'paraEdge' ? solStep('① 평행한 모서리 찾기', '가로 모서리는 4개인데, 그중 자기 자신을 빼면 <b>3개</b>가 나와 평행해요.')
      : t === 'paraFace' ? solStep('① 평행한 면 찾기', '한 면과 만나지 않는 면은 반대쪽에 있는 <b>1개</b>뿐이에요.')
      : solStep('① 수직인 면 찾기', '한 면의 네 변을 따라 만나는 면(앞·뒤·양옆처럼)이 4개 있어요.');
    sol += t === 'paraEdge' ? solStep('② 확인', '나와 같은 방향의 모서리는 모두 4개 → 4 − 1(자기 자신) = <b>3개</b>')
      : t === 'paraFace' ? solStep('② 확인', '윗면과 평행한 면은 아랫면 1개뿐이에요.')
      : solStep('② 확인', '윗면을 기준으로 앞면·뒷면·왼쪽 면·오른쪽 면 → <b>4개</b>');
    sol += '<div class="sol-why">💡 모서리는 같은 방향끼리 4개가 서로 평행해요. 면은 마주 보는 1개와 평행하고, 네 옆면과 수직이에요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 평행한 모서리를 셀 때 <b>자기 자신</b>을 넣어 4개라고 하면 안 돼요! 평행한 면은 1개, 수직인 면은 4개!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '개</div>';
    var others = t === 'paraEdge' ? [4, 2, 8] : t === 'paraFace' ? [2, 3, 4] : [2, 3, 6];
    return mkQ(5, q, nOpt(ans, '개'), numWrongs(ans, others, '개'), sol, cuboidSVG(5, 3, 3, { faceLabels: { top: '윗면', front: '앞면', side: '오른쪽 면' } }), { kind: 'u5relcount', t: t, ans: ans });
  }

  /* ---------- 5-레전드 ③ : 겨냥도에 보이는 / 가려진 모서리 ---------- */
  function u5_hidden_edge() {
    var ask = pick(['hidden', 'visible']);
    var ans = ask === 'hidden' ? 3 : 9;
    var q = ask === 'hidden' ? '직육면체를 겨냥도로 그릴 때, 보이지 않아서 그리지 않는 모서리는 모두 몇 개일까요?'
      : '직육면체를 겨냥도로 그릴 때, 겨냥도에 그리는 모서리(보이는 모서리)는 모두 몇 개일까요?';
    var sol = solStep('① 겨냥도란?', '입체도형을 한쪽에서 본 모습을 그린 그림으로, <b>보이는 모서리만</b> 그려요.');
    sol += solStep('② 모서리 12개 중', ask === 'hidden' ? '보이는 모서리 9개를 빼면 가려진 모서리는 12 − 9 = <b>3개</b>' : '앞면 4개 + 옆·위로 뻗은 3개 + 위·옆 뒤쪽 2개 = <b>9개</b>');
    sol += '<div class="sol-why">💡 겨냥도에서 보이는 모서리는 9개, 가려져서 그리지 않는 모서리는 3개예요. 9 + 3 = 12개!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 겨냥도에는 <b>보이는 모서리만</b> 그려요. 모서리 12개를 다 그리면 겨냥도가 아니에요.</div>';
    sol += '<div class="sol-final">정답: ' + ans + '개</div>';
    var others = ask === 'hidden' ? [1, 2, 4] : [6, 8, 10];
    return mkQ(5, q, nOpt(ans, '개'), numWrongs(ans, others, '개'), sol, cuboidSVG(5, 3, 3, { noHidden: true }), { kind: 'u5hidden', ask: ask, ans: ans });
  }

  /* ---------- 5-문장제 ---------- */
  function s5_story_frame() {
    var w = rnd(10, 20), d = rnd(6, 15), h = rnd(3, 10), per = w + d + h, ans = 4 * per;
    var q = '직육면체 모양의 선물 상자(가로 ' + w + ' cm, 세로 ' + d + ' cm, 높이 ' + h + ' cm)의 모든 모서리를 따라 리본을 붙이려고 해요. 필요한 리본은 모두 몇 cm일까요?';
    var sol = solStep('① 구하는 것', '모든 모서리 길이의 합 = 리본의 길이');
    sol += solStep('② 한 묶음의 길이', w + ' + ' + d + ' + ' + h + ' = <b>' + per + ' cm</b>');
    sol += solStep('③ 4묶음', per + ' × 4 = <b>' + ans + ' cm</b>');
    sol += '<div class="sol-why">💡 가로·세로·높이 모서리가 각각 4개씩 있어서 (가로 + 세로 + 높이) × 4를 해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + per + ' × 4를 잊지 마세요! 4를 곱해야 모든 모서리예요.</div>';
    sol += '<div class="sol-final">정답: ' + ans + ' cm</div>';
    return mkQ(5, q, nOpt(ans, ' cm'), numWrongs(ans, [per, 2 * per, ans + 4, ans - 4, w * d * h], ' cm'), sol, cuboidSVG(w, d, h, { dim: true }), { kind: 'u5edgesum', shape: 'cuboid', w: w, d: d, h: h, per: per, sum: ans, unit: ' cm', story: true, tmpl: 's5_story_frame' });
  }
  function s5_story_cube_wire() {
    var e = rnd(5, 15), ans = 12 * e;
    var q = '길이가 같은 철사 막대 ' + e + ' cm짜리로 정육면체의 틀을 만들려고 해요. 정육면체의 모든 모서리에는 철사가 몇 개 필요하고, 모두 몇 cm일까요?';
    var sol = solStep('① 필요한 모서리 수', '정육면체의 모서리는 모두 <b>12개</b>예요.');
    sol += solStep('② 필요한 철사의 길이', e + ' × 12 = <b>' + ans + ' cm</b>');
    sol += '<div class="sol-why">💡 정육면체는 길이가 같은 모서리 12개로 만들어져요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 면이 6개라고 × 6을 하면 안 돼요. 틀을 만들 때 필요한 건 모서리 12개!</div>';
    sol += '<div class="sol-final">정답: ' + ans + ' cm</div>';
    return mkQ(5, q, nOpt(ans, ' cm'), numWrongs(ans, [e * 6, e * 4, e * 8, ans + 12, ans - 12], ' cm'), sol, cuboidSVG(e, e, e, { dim: true, lw: '한 모서리 ' + e + ' cm', ld: '', lh: '' }), { kind: 'u5edgesum', shape: 'cube', e: e, per: e, sum: ans, unit: ' cm', story: true, tmpl: 's5_story_cube_wire' });
  }
  function s5_story_missing() {
    var w = rnd(6, 14), d = rnd(4, 10), h = rnd(2, 9), per = w + d + h, S = 4 * per;
    var q = '모든 모서리 길이의 합이 ' + S + ' cm인 직육면체 모양의 과자 상자가 있어요. 가로가 ' + w + ' cm, 세로가 ' + d + ' cm일 때 높이는 몇 cm일까요?';
    var sol = solStep('① 한 묶음의 길이', S + ' ÷ 4 = ' + per + ' cm');
    sol += solStep('② 높이', per + ' − ' + w + ' − ' + d + ' = <b>' + h + ' cm</b>');
    sol += solStep('③ 확인', '(' + w + ' + ' + d + ' + ' + h + ') × 4 = ' + S + ' cm ✓');
    sol += '<div class="sol-why">💡 모든 모서리 길이의 합 ÷ 4 = (가로 + 세로 + 높이)예요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + S + '을 4로 나누는 것을 잊지 마세요!</div>';
    sol += '<div class="sol-final">정답: ' + h + ' cm</div>';
    return mkQ(5, q, nOpt(h, ' cm'), numWrongs(h, [per - w, per - d, S - w - d, h + 1, h - 1], ' cm'), sol, cuboidSVG(w, d, h, { dim: true, lw: '가로 ' + w + ' cm', ld: '세로 ' + d + ' cm', lh: '높이 ? cm' }), { kind: 'u5missedge', w: w, d: d, h: h, per: per, S: S, unit: ' cm', story: true, tmpl: 's5_story_missing' });
  }
  function s5_story_compare() {
    var e, w, d, h, S1, S2, guard = 0;
    do { e = rnd(4, 12); w = rnd(6, 16); d = rnd(4, 10); h = rnd(3, 9); S1 = 12 * e; S2 = 4 * (w + d + h); guard++; } while (S1 === S2 && guard < 40);
    if (S1 === S2) S2 += 4;
    var ansTxt = S1 > S2 ? '정육면체' : '직육면체';
    var q = '한 모서리가 ' + e + ' cm인 정육면체와 가로 ' + w + ' cm, 세로 ' + d + ' cm, 높이 ' + h + ' cm인 직육면체가 있어요. 모든 모서리 길이의 합이 더 큰 것은 어느 것일까요?';
    var sol = solStep('① 정육면체의 모든 모서리 길이의 합', e + ' × 12 = <b>' + S1 + ' cm</b>');
    sol += solStep('② 직육면체의 모든 모서리 길이의 합', '(' + w + ' + ' + d + ' + ' + h + ') × 4 = ' + (w + d + h) + ' × 4 = <b>' + S2 + ' cm</b>');
    sol += solStep('③ 비교', S1 + ' cm와 ' + S2 + ' cm → <b>' + ansTxt + '</b>' + josa(ansTxt, '이/가') + ' 더 커요!');
    sol += '<div class="sol-why">💡 정육면체는 × 12, 직육면체는 (가로 + 세로 + 높이) × 4로 각각 구한 뒤 비교해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 직육면체도 모서리가 12개지만 종류별로 4개씩이에요. 구한 뒤 크기를 꼭 비교해요!</div>';
    sol += '<div class="sol-final">정답: ' + ansTxt + '</div>';
    var opts = ['정육면체', '직육면체', '같다', '알 수 없다'];
    var wrongs = [];
    for (var i = 0; i < opts.length; i++) if (opts[i] !== ansTxt) wrongs.push(tOpt(opts[i]));
    return mkQ(5, q, tOpt(ansTxt), wrongs, sol, '', { kind: 'u5edgecmp', e: e, w: w, d: d, h: h, S1: S1, S2: S2, ansTxt: ansTxt, story: true, tmpl: 's5_story_compare' });
  }
  function s5_story_wire_cube() {
    var e = rnd(4, 12), S = 12 * e;
    var q = '길이가 ' + S + ' cm인 철사를 남는 부분 없이 모두 사용해 정육면체 모양의 틀을 만들었어요. 이 정육면체의 한 모서리는 몇 cm일까요?';
    var sol = solStep('① 모서리의 수', '정육면체의 모서리는 <b>12개</b>이고 길이가 모두 같아요.');
    sol += solStep('② 한 모서리', S + ' ÷ 12 = <b>' + e + ' cm</b>');
    sol += '<div class="sol-why">💡 철사 전체 길이를 모서리 12개로 똑같이 나눠요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ÷ 6(면의 수)으로 나누면 안 돼요. 틀은 모서리 12개!</div>';
    sol += '<div class="sol-final">정답: ' + e + ' cm</div>';
    return mkQ(5, q, nOpt(e, ' cm'), numWrongs(e, [S / 4, S / 6, Math.round(S / 8), e + 1, e - 1], ' cm'), sol, cuboidSVG(e, e, e, { dim: true, lw: '한 모서리 ? cm', ld: '', lh: '' }), { kind: 'u5cubeedge', e: e, S: S, unit: ' cm', story: true, tmpl: 's5_story_wire_cube' });
  }

  /* ---------- 5단원 풀 ---------- */
  var S5_EASY = [u5_count_elem, u5_meet, u5_facepair, u5_shape_name];
  var S5_HARD = [u5_edge_sum, u5_missing_edge, u5_net_valid, u5_net_opp, u5_parallel];
  var S5_DEEP = [u5_cube_edge_from_sum, u5_relcount, u5_hidden_edge, u5_net_invalid];
  var S5_STORY = [['s5_story_frame', s5_story_frame], ['s5_story_cube_wire', s5_story_cube_wire], ['s5_story_missing', s5_story_missing], ['s5_story_compare', s5_story_compare], ['s5_story_wire_cube', s5_story_wire_cube]];

  /* ============================================================
     UNIT 6 — 평균과 가능성 (v5.8.1)
     · 평균은 항상 깔끔한 값(정수 또는 소수 한 자리)만 나오도록 생성
     ============================================================ */
  function tOptL(s) { return { h: '<span class="s52-optx">' + s + '</span>', txt: String(s) }; }
  function u6_sum(nums) { var s = 0; for (var i = 0; i < nums.length; i++) s += nums[i]; return s; }
  var U6_LEVELS = ['불가능하다', '아닐 것 같다', '반반이다', '일 것 같다', '확실하다'];
  var U6_LEVEL_SHORT = ['불가능', '아닐 것 같다', '반반이다', '일 것 같다', '확실'];
  var U6_LEVEL_HUE = ['#94a3b8', '#38bdf8', '#a78bfa', '#fb923c', '#22c55e'];

  function u6RulerHTML(level) {
    var h = '<div class="s52-ruler"><span class="s52-rline"></span>';
    for (var i = 0; i < 5; i++) h += '<div class="s52-rstop' + (i === level ? ' on' : '') + '" style="--k:' + U6_LEVEL_HUE[i] + '"><i></i><b>' + U6_LEVEL_SHORT[i] + '</b></div>';
    return h + '</div>';
  }
  function jarHTML(label, red, blue) {
    var h = '<div class="s52-jar"><span class="s52-jar-l">' + label + '</span><div class="s52-jar-b">', i;
    for (i = 0; i < red; i++) h += '<i class="r"></i>';
    for (i = 0; i < blue; i++) h += '<i class="b"></i>';
    return h + '</div><span class="s52-jar-c">빨간 ' + red + ' · 파란 ' + blue + '</span></div>';
  }
  function hbarHTML(parts) {
    var h = '<div class="s52-hbar">';
    for (var i = 0; i < parts.length; i++) h += '<span class="s52-hseg ' + (parts[i].cls || '') + '" style="flex:' + parts[i].v + '">' + parts[i].label + '</span>';
    return h + '</div>';
  }
  function meanBarsSVG(nums, mean10) {
    var n = nums.length, mx = mean10 / 10, i;
    for (i = 0; i < n; i++) if (nums[i] > mx) mx = nums[i];
    var H0 = 88, scale = H0 / (Math.ceil(mx) + 1);
    var bw = 24, gap = 10, ox = 22, oy = 12, W = ox + n * (bw + gap) + 14, H = oy + H0 + 24;
    var s = '<svg class="r4-svg s52-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="평균 막대그래프">';
    for (i = 0; i < n; i++) {
      var h = nums[i] * scale, x = ox + i * (bw + gap);
      s += '<rect x="' + x + '" y="' + (oy + H0 - h).toFixed(1) + '" width="' + bw + '" height="' + h.toFixed(1) + '" rx="4" fill="#bfdbfe" stroke="#2563eb" stroke-width="1.6"/>';
      s += '<text x="' + (x + bw / 2) + '" y="' + (oy + H0 + 16) + '" font-size="12" font-weight="900" fill="#1e3a8a" text-anchor="middle">' + nums[i] + '</text>';
    }
    var y = oy + H0 - (mean10 / 10) * scale;
    s += '<line x1="' + (ox - 6) + '" y1="' + y.toFixed(1) + '" x2="' + (W - 6) + '" y2="' + y.toFixed(1) + '" stroke="#ff6a00" stroke-width="2.6" stroke-dasharray="7 5"/>';
    s += '<text x="' + (W - 8) + '" y="' + (y - 5).toFixed(1) + '" font-size="12" font-weight="900" fill="#c2410c" text-anchor="end">평균 ' + dTxt(mean10, 1) + '</text>';
    return s + '</svg>';
  }

  /* ---------- 6 공통: 평균 문제 만들기 (tenths 단위) ---------- */
  function u6_meanQ(nums, opts) {
    opts = opts || {};
    var n = nums.length, sum = u6_sum(nums), mean10 = sum * 10 / n, meanT = dTxt(mean10, 1);
    var listT = nums.join(', ');
    var q = (opts.pre || '') + '<b>' + listT + '</b>' + josa(listT, '의/의') + ' 평균은 얼마일까요?';
    var sol = solStep('① 모두 더해요', listT + ' → 합은 <b>' + sum + '</b>');
    sol += solStep('② 개수로 똑같이 나눠요', '수의 개수는 <b>' + n + '개</b> → ' + sum + ' ÷ ' + n + ' = <b>' + meanT + '</b>');
    sol += '<div class="sol-why">💡 평균 = (모두 더한 값) ÷ (수의 개수). 어느 수 하나에 치우치지 않은 ‘고르게 나눈 값’이에요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + sum + josa(sum, '은/는') + ' 모두 더한 값(합)이에요! 개수 ' + n + '으로 한 번 더 나눠야 평균!</div>';
    sol += '<div class="sol-final">정답: ' + meanT + '</div>';
    var cands = [sum * 10, mean10 + 10, mean10 - 10, Math.floor(mean10 / 10) * 10, Math.ceil(mean10 / 10) * 10, mean10 + 5, mean10 - 5];
    var wrongs = [], seen = {}; seen[meanT] = 1;
    for (var i = 0; i < cands.length && wrongs.length < 3; i++) {
      var c = cands[i]; if (c <= 0 || c === mean10) continue;
      var t = dTxt(c, 1); if (seen[t]) continue; seen[t] = 1; wrongs.push({ h: t, txt: t });
    }
    return mkQ(6, q, { h: meanT, txt: meanT }, wrongs, sol, meanBarsSVG(nums, mean10), { kind: 'u6mean', nums: nums, n: n, sum: sum, mean10: mean10, unit: '' });
  }

  /* ---------- 6-루키 ① : 평균 구하기 (정수 평균) ---------- */
  function u6_mean_basic() {
    var n = pick([3, 4]), nums = [], sum = 0, guard = 0;
    do { nums = []; for (var i = 0; i < n; i++) nums.push(rnd(2, 16)); sum = u6_sum(nums); guard++; } while (sum % n !== 0 && guard < 80);
    if (sum % n !== 0) { nums[n - 1] += (n - sum % n); }
    return u6_meanQ(nums, {});
  }

  /* ---------- 6-프로 ① : 평균 구하기 (소수 한 자리 평균·5개) ---------- */
  function u6_mean_dec() {
    var n = pick([4, 5]), nums = [], sum = 0, mean10 = 0, guard = 0;
    do { nums = []; for (var i = 0; i < n; i++) nums.push(rnd(3, 18)); sum = u6_sum(nums); mean10 = sum * 10 / n; guard++; } while ((sum * 10) % n !== 0 && guard < 120);
    if ((sum * 10) % n !== 0) { nums[n - 1] += (n - (sum * 10) % n) / 10; }
    return u6_meanQ(nums, {});
  }
  function u6_mean5() {
    var n = 5, nums = [], sum = 0, guard = 0;
    do { nums = []; for (var i = 0; i < n; i++) nums.push(rnd(11, 30)); sum = u6_sum(nums); guard++; } while ((sum * 10) % n !== 0 && guard < 120);
    if ((sum * 10) % n !== 0) { nums[n - 1] += (n - (sum * 10) % n) / 10; }
    return u6_meanQ(nums, { pre: '어느 야구 선수가 5경기에서 얻은 점수예요. ' });
  }

  /* ---------- 6-프로 ② : 빠진 수 찾기 (전체 합 = 평균 × 개수) ---------- */
  function u6_missing() {
    var n = pick([3, 4]), others = [], sum = 0, i;
    for (i = 0; i < n - 1; i++) others.push(rnd(3, 14));
    sum = u6_sum(others);
    var ans = 4 + ((n - (sum + 4) % n) % n);
    var total = sum + ans, mean = total / n;
    var q = '<b>' + others.join(', ') + '</b>, 그리고 어떤 수 — 모두 <b>' + n + '개</b>의 수의 평균이 <b>' + mean + '</b>' + josa(mean, '일/일') + ' 때, 어떤 수는 얼마일까요?';
    var sol = solStep('① 전체 합 구하기', '평균 ' + mean + ' × 개수 ' + n + ' = <b>' + total + '</b> (전체 합 = 평균 × 개수)');
    sol += solStep('② 어떤 수 구하기', '전체 합 ' + total + ' − ' + others.join(' − ') + ' = <b>' + ans + '</b>');
    sol += solStep('③ 확인', '(' + others.join(' + ') + ' + ' + ans + ') ÷ ' + n + ' = ' + total + ' ÷ ' + n + ' = ' + mean + ' ✓');
    sol += '<div class="sol-why">💡 평균에서 거꾸로 생각해요: 전체 합 = 평균 × 개수! 전체 합에서 나머지 수들을 빼면 빠진 수가 나와요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 평균 ' + mean + '에 ' + n + '을 곱하는 것을 잊고 ' + mean + '에서 바로 빼면 안 돼요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '</div>';
    var wrongs = numWrongs(ans, [total, sum, ans + 1, ans - 1, ans + 2, mean], '');
    return mkQ(6, q, nOpt(ans, ''), wrongs, sol, hbarHTML([{ v: sum, cls: 'blue', label: '나머지 합 ' + sum }, { v: ans, cls: 'orange', label: '?' }]), { kind: 'u6missing', n: n, others: others, sum: sum, mean: mean, total: total, ans: ans, unit: '' });
  }

  /* ---------- 6-루키 ② : 가능성 5단계 ---------- */
  function u6_prob_word(pref) {
    var kind = pick(['jar', 'jar', 'jar', 'die', 'card']);
    var level = 0, desc = '', why = '', red = 0, blue = 0, total = 0, ask = '';
    if (kind === 'jar') {
      var jk = pick(['certain', 'likely', 'half', 'unlikely', 'impossible']);
      if (jk === 'certain') { red = rnd(3, 6); blue = 0; level = 4; }
      else if (jk === 'likely') { red = rnd(3, 5); blue = rnd(1, red - 1); level = 3; }
      else if (jk === 'half') { red = rnd(2, 5); blue = red; level = 2; }
      else if (jk === 'unlikely') { blue = rnd(3, 5); red = rnd(1, blue - 1); level = 1; }
      else { red = 0; blue = rnd(3, 6); level = 0; }
      total = red + blue;
      var has = []; if (red > 0) has.push('빨간 공 ' + red + '개'); if (blue > 0) has.push('파란 공 ' + blue + '개');
      desc = '주머니에 ' + has.join(', ') + '가 들어 있어요.';
      ask = '주머니에서 공을 한 개 꺼낼 때, 빨간 공이 나올 가능성은?';
      if (level === 4) why = '빨간 공만 ' + red + '개 들어 있어서 <b>반드시</b> 빨간 공이 나와요.';
      else if (level === 0) why = '빨간 공이 <b>하나도 없어서</b> 절대로 빨간 공이 나올 수 없어요.';
      else if (level === 2) why = '빨간 공 ' + red + '개, 파란 공 ' + blue + '개로 <b>수가 같아</b> 반반이에요.';
      else if (level === 3) why = '빨간 공 ' + red + '개 > 파란 공 ' + blue + '개 → 빨간 공이 나올 쪽이 <b>반보다 커요</b>.';
      else why = '빨간 공 ' + red + '개 < 파란 공 ' + blue + '개 → 빨간 공이 나올 쪽이 <b>반보다 작아요</b>.';
    } else if (kind === 'die') {
      var dk = pick(['seven', 'any', 'odd', 'one', 'big']);
      if (dk === 'seven') { level = 0; ask = '주사위를 한 번 던져 7의 눈이 나올 가능성은?'; why = '주사위의 눈은 1~6뿐이라서 7은 <b>절대로</b> 나오지 않아요.'; }
      else if (dk === 'any') { level = 4; ask = '주사위를 한 번 던져 1부터 6까지의 눈 중 하나가 나올 가능성은?'; why = '주사위를 던지면 1~6 중 <b>반드시</b> 하나가 나와요.'; }
      else if (dk === 'odd') { level = 2; ask = '주사위를 한 번 던져 홀수가 나올 가능성은?'; why = '홀수 1·3·5 (3가지), 짝수 2·4·6 (3가지)으로 <b>수가 같아</b> 반반이에요.'; }
      else if (dk === 'one') { level = 1; ask = '주사위를 한 번 던져 1의 눈이 나올 가능성은?'; why = '6가지 중 1의 눈은 <b>1가지뿐</b>이라 반보다 작아요.'; }
      else { level = 2; ask = '주사위를 한 번 던져 4 이상의 수가 나올 가능성은?'; why = '4 이상은 4·5·6 (3가지), 나머지 1·2·3 (3가지)으로 <b>수가 같아</b> 반반이에요.'; }
      desc = '주사위의 눈은 1부터 6까지 여섯 가지예요.';
    } else {
      var ck = pick(['ten', 'even', 'any', 'three']);
      if (ck === 'ten') { level = 1; ask = '1부터 10까지 수가 적힌 카드에서 10이 적힌 카드가 나올 가능성은?'; why = '10가지 중 1가지뿐이라 반보다 작아요.'; }
      else if (ck === 'even') { level = 2; ask = '1부터 10까지 수가 적힌 카드에서 짝수가 나올 가능성은?'; why = '짝수 2·4·6·8·10 (5가지), 홀수 (5가지)로 <b>수가 같아</b> 반반이에요.'; }
      else if (ck === 'three') { level = 1; ask = '1부터 10까지 수가 적힌 카드에서 3의 배수가 나올 가능성은?'; why = '3의 배수는 3·6·9 (3가지)로 10가지 중 3가지 → 반보다 작아요.'; }
      else { level = 4; ask = '1부터 10까지 수가 적힌 카드에서 한 장을 뽑았을 때, 1부터 10까지 중 하나가 나올 가능성은?'; why = '카드가 모두 1~10이라 <b>반드시</b> 그중 하나가 나와요.'; }
      desc = '1부터 10까지 수가 적힌 카드가 1장씩 있어요.';
    }
    var q = (pref || '') + desc + '<br><b>' + ask + '</b>';
    var sol = solStep('① 어떤 일이 일어날 수 있나요?', desc + '<br>' + ask.replace(/은\?$/, ''));
    sol += solStep('② 경우의 수 비교', why);
    sol += solStep('③ 5단계로 나타내기', '불가능 · 아닐 것 같다 · 반반이다 · 일 것 같다 · 확실 → <b>' + U6_LEVELS[level] + '</b>');
    sol += '<div class="sol-why">💡 가능성은 ‘불가능 · 아닐 것 같다 · 반반이다 · 일 것 같다 · 확실’의 5단계로 나타내요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ‘확실’은 반드시 일어날 때, ‘불가능’은 절대로 일어나지 않을 때만! 반반(같은 수)과 비교해서 크면 ‘일 것 같다’, 작으면 ‘아닐 것 같다’예요.</div>';
    sol += '<div class="sol-final">정답: ' + U6_LEVELS[level] + '</div>';
    var others = shuf([0, 1, 2, 3, 4].filter(function (x) { return x !== level; })).slice(0, 3);
    var wrongs = others.map(function (i) { return tOptL(U6_LEVELS[i]); });
    return mkQ(6, q, tOptL(U6_LEVELS[level]), wrongs, sol, u6RulerHTML(level), { kind: 'u6prob', level: level, desc: desc, ask: ask, why: why, word: true });
  }

  /* ---------- 6-루키③/프로④ : 두 주머니 가능성 비교 ---------- */
  function u6_prob_compare(pref) {
    var hard = Math.random() < 0.6, ra, ba, rb, bb, type;
    if (!hard) {
      type = 'same';
      var tot = pick([4, 5, 6]);
      do { ra = rnd(1, tot - 1); rb = rnd(1, tot - 1); } while (ra === rb);
      ba = tot - ra; bb = tot - rb;
    } else {
      type = 'half';
      var ta = pick([3, 4, 5, 7]), tb = pick([4, 5, 6, 8]);
      ra = Math.floor(ta / 2) + 1 + rnd(0, ta - Math.floor(ta / 2) - 1); ba = ta - ra;
      rb = rnd(1, Math.max(1, Math.ceil(tb / 2) - 1)); bb = tb - rb;
      if (ra / ta <= 0.5 || rb / tb >= 0.5) { ra = Math.floor(ta / 2) + 1; ba = ta - ra; rb = Math.max(1, Math.floor((tb - 1) / 2)); bb = tb - rb; }
    }
    var aBig = type === 'same' ? ra > rb : true;
    if (Math.random() < 0.5) { var tr = ra; ra = rb; rb = tr; tr = ba; ba = bb; bb = tr; aBig = !aBig; }
    var ta2 = ra + ba, tb2 = rb + bb;
    var ansTxt = aBig ? '가 주머니' : '나 주머니';
    var q = (pref || '') + '가 주머니에는 빨간 공 ' + ra + '개, 파란 공 ' + ba + '개, 나 주머니에는 빨간 공 ' + rb + '개, 파란 공 ' + bb + '개가 들어 있어요. 각 주머니에서 공을 한 개 꺼낼 때, <b>빨간 공이 나올 가능성이 더 큰</b> 주머니는?';
    var whyA = type === 'same' ? ('두 주머니 모두 공이 ' + ta2 + '개로 같아요. 빨간 공이 ' + ra + '개인 가 주머니와 ' + rb + '개인 나 주머니 중 빨간 공이 더 많은 쪽이 가능성이 커요.')
      : ('가 주머니: ' + ta2 + '개 중 빨간 공 ' + ra + '개 → ' + (ra * 2 > ta2 ? '반(절반)보다 많아요' : ra * 2 === ta2 ? '반반이에요' : '반보다 적어요') + '<br>나 주머니: ' + tb2 + '개 중 빨간 공 ' + rb + '개 → ' + (rb * 2 > tb2 ? '반(절반)보다 많아요' : rb * 2 === tb2 ? '반반이에요' : '반보다 적어요'));
    var sol = solStep('① 두 주머니의 공 수를 확인', '가 주머니: 빨간 ' + ra + '개, 파란 ' + ba + '개 (전체 ' + ta2 + '개)<br>나 주머니: 빨간 ' + rb + '개, 파란 ' + bb + '개 (전체 ' + tb2 + '개)');
    sol += solStep('② 빨간 공이 나올 가능성 비교', whyA);
    sol += solStep('③ 답', '<b>' + ansTxt + '</b>' + josa(ansTxt, '이/가') + ' 빨간 공이 나올 가능성이 더 커요.');
    sol += '<div class="sol-why">💡 가능성은 ‘빨간 공이 전체의 얼마큼인지’로 비교해요. 전체 수가 같으면 빨간 공이 많은 쪽, 전체 수가 다르면 반반(절반)보다 많은지 적은지를 먼저 봐요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 빨간 공의 개수만 보고 고르면 안 돼요! 전체 공 수와 함께 비교해요.</div>';
    sol += '<div class="sol-final">정답: ' + ansTxt + '</div>';
    var opts = ['가 주머니', '나 주머니', '같다', '알 수 없다'];
    var wrongs = [];
    for (var i = 0; i < 4; i++) if (opts[i] !== ansTxt) wrongs.push(tOptL(opts[i]));
    var pic = jarHTML('가', ra, ba) + jarHTML('나', rb, bb);
    return mkQ(6, q, tOptL(ansTxt), wrongs, sol, pic, { kind: 'u6probcmp', type: type, ra: ra, ba: ba, rb: rb, bb: bb, ta: ta2, tb: tb2, aBig: aBig, ansTxt: ansTxt, word: !!pref });
  }

  /* ---------- 6-레전드 ① : 목표 평균이 되려면 필요한 점수 ---------- */
  function u6_target(pref) {
    var n = pick([3, 4]), games = [], i, cur, ans, total, target, guard = 0;
    do {
      games = []; for (i = 0; i < n; i++) games.push(rnd(8, 20));
      cur = u6_sum(games);
      ans = rnd(8, 26); total = cur + ans;
      ans += ((n + 1) - total % (n + 1)) % (n + 1); total = cur + ans; target = total / (n + 1);
      guard++;
    } while (target * n <= cur && guard < 60);
    if (target * n <= cur) { target += 1; total = target * (n + 1); ans = total - cur; }
    var q = (pref || '') + '지난 ' + n + '경기에서 각각 <b>' + games.join(', ') + '점</b>을 얻었어요. ' + (n + 1) + '번째 경기 후 평균이 <b>' + target + '점</b>이 되려면, ' + (n + 1) + '번째 경기에서 몇 점을 얻어야 할까요?';
    var sol = solStep('① 목표로 하는 전체 합', '평균 ' + target + '점 × ' + (n + 1) + '경기 = <b>' + total + '점</b>');
    sol += solStep('② 지금까지의 합', games.join(' + ') + ' = <b>' + cur + '점</b>');
    sol += solStep('③ 새 경기에서 필요한 점수', total + ' − ' + cur + ' = <b>' + ans + '점</b>');
    sol += '<div class="sol-why">💡 평균 목표는 ‘전체 합’으로 바꿔 생각해요: 목표 평균 × 경기 수 = 목표 전체 합!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + target + '점을 그대로 답하면 안 돼요. 목표 전체 합 ' + total + '점에서 지금까지 합 ' + cur + '점을 빼야 해요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '점</div>';
    var wrongs = numWrongs(ans, [total, cur, target, ans + 1, ans - 1, ans + 2, total - ans], '점');
    var vis = hbarHTML([{ v: cur, cls: 'blue', label: '지금까지 ' + cur + '점' }, { v: ans, cls: 'orange', label: '새 경기 ?점' }, { v: target, cls: 'green', label: '목표 합 ' + total }]);
    return mkQ(6, q, nOpt(ans, '점'), wrongs, sol, vis, { kind: 'u6target', n: n, games: games, cur: cur, target: target, total: total, ans: ans, unit: '점', word: !!pref });
  }

  /* ---------- 6-레전드 ② : 평균 × 개수 = 전체 합 ---------- */
  function u6_total(pref) {
    var n = pick([4, 5, 6]), m10 = rnd(55, 95), total10 = m10 * n;
    var meanT = dTxt(m10, 1), totalT = dTxt(total10, 1);
    var q = (pref || '') + n + '명의 평균 점수가 <b>' + meanT + '점</b>이에요. ' + n + '명의 점수를 모두 더하면 몇 점일까요?';
    var sol = solStep('① 평균의 뜻', '평균 ' + meanT + '점은 ' + n + '명이 ' + meanT + '점씩 똑같이 나눴다는 뜻이에요.');
    sol += solStep('② 전체 합 구하기', '전체 합 = 평균 × 사람 수 = ' + meanT + ' × ' + n + ' = <b>' + totalT + '점</b>');
    sol += '<div class="sol-why">💡 (전체 합) ÷ (개수) = 평균 → 거꾸로 (전체 합) = 평균 × 개수!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 평균 ' + meanT + '점은 한 사람 몫이에요. ' + n + '명 전체를 구하려면 곱해야 해요!</div>';
    sol += '<div class="sol-final">정답: ' + totalT + '점</div>';
    var cands = [m10, total10 + 10, total10 - 10, Math.round(total10 / n) * 10, total10 + n * 10];
    var wrongs = [], seen = {}; seen[totalT] = 1;
    for (var i = 0; i < cands.length && wrongs.length < 3; i++) {
      var c = cands[i]; if (c <= 0) continue; var t = dTxt(c, 1) + '점'; if (seen[t]) continue; seen[t] = 1; wrongs.push({ h: t, txt: t });
    }
    return mkQ(6, q, { h: totalT + '점', txt: totalT + '점' }, wrongs, sol, '', { kind: 'u6total', n: n, m10: m10, total10: total10, unit: '점', word: !!pref });
  }

  /* ---------- 6-레전드 ③ : 두 팀 전체의 평균 ---------- */
  function u6_twoteams() {
    var pairs = [[3, 2], [3, 4], [4, 2], [4, 3], [5, 2], [5, 3], [5, 4], [4, 5], [2, 3], [3, 5]];
    var pr = pick(pairs), a1 = pr[0], a2 = pr[1], cnt = a1 + a2;
    var m1 = rnd(5, 9), s1 = a1 * m1, m2 = 8, s2 = 0, tot = 0, ans10 = 0, k;
    for (var t = 0; t < 40; t++) {
      m2 = rnd(7, 14); s2 = a2 * m2; tot = s1 + s2; ans10 = tot * 10 / cnt;
      if ((tot * 10) % cnt === 0 && Math.floor(ans10) === ans10 && (m1 + m2) * 5 !== ans10) break;
      if (t === 39) { m2 = m1 - 2 > 0 ? m1 - 2 : m1 + 2; s2 = a2 * m2; tot = s1 + s2; ans10 = tot * 10 / cnt; }
    }
    if ((tot * 10) % cnt !== 0 || (m1 + m2) * 5 === ans10) { a1 = 3; a2 = 2; cnt = 5; m1 = 6; m2 = 9; s1 = 18; s2 = 18; tot = 36; ans10 = 72; }
    var ansT = dTxt(ans10, 1), avg2T = dTxt((m1 + m2) * 5, 1);
    var q = '가 팀 ' + a1 + '명의 평균은 <b>' + m1 + '점</b>, 나 팀 ' + a2 + '명의 평균은 <b>' + m2 + '점</b>이에요. 두 팀 ' + cnt + '명 전체의 평균은 몇 점일까요?';
    var sol = solStep('① 각 팀의 점수 합 구하기', '가 팀: ' + m1 + ' × ' + a1 + ' = <b>' + s1 + '점</b><br>나 팀: ' + m2 + ' × ' + a2 + ' = <b>' + s2 + '점</b>');
    sol += solStep('② 전체 합과 전체 인원', '전체 합 = ' + s1 + ' + ' + s2 + ' = <b>' + tot + '점</b>, 전체 인원 = ' + a1 + ' + ' + a2 + ' = <b>' + cnt + '명</b>');
    sol += solStep('③ 전체 평균', tot + ' ÷ ' + cnt + ' = <b>' + ansT + '점</b>');
    sol += '<div class="sol-why">💡 팀마다 인원이 다르면 평균을 바로 더해 2로 나눌 수 없어요. 전체 합을 전체 인원으로 나눠야 해요!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: (' + m1 + ' + ' + m2 + ') ÷ 2 = ' + avg2T + '점은 인원이 다를 때 틀린 답이에요!</div>';
    sol += '<div class="sol-final">정답: ' + ansT + '점</div>';
    var cands = [(m1 + m2) * 5, ans10 + 10, ans10 - 10, ans10 + 5, tot * 10];
    var wrongs = [], seen = {}; seen[ansT] = 1;
    for (var i = 0; i < cands.length && wrongs.length < 3; i++) {
      var c = cands[i]; if (c <= 0) continue; var t = dTxt(c, 1) + '점'; if (seen[t]) continue; seen[t] = 1; wrongs.push({ h: t, txt: t });
    }
    return mkQ(6, q, { h: ansT + '점', txt: ansT + '점' }, wrongs, sol, '', { kind: 'u6teams', a1: a1, a2: a2, m1: m1, m2: m2, s1: s1, s2: s2, tot: tot, cnt: cnt, ans10: ans10, unit: '점' });
  }

  /* ---------- 6-레전드 ④ : 가능성이 가장 큰 것 고르기 ---------- */
  var U6_EVENTS = [
    { txt: '주사위 1의 눈', num: 1, den: 6 }, { txt: '주사위 짝수', num: 3, den: 6 }, { txt: '주사위 4 이상', num: 3, den: 6 },
    { txt: '동전 앞면', num: 1, den: 2 }, { txt: '1~5 카드에서 3', num: 1, den: 5 }, { txt: '1~10 카드에서 7', num: 1, den: 10 },
    { txt: '1~10 카드에서 짝수', num: 5, den: 10 }, { txt: '1~5 카드에서 짝수', num: 2, den: 5 }, { txt: '빨간 3·파란 2에서 빨간 공', num: 3, den: 5 },
    { txt: '빨간 1·파란 4에서 빨간 공', num: 1, den: 5 }, { txt: '빨간 2·파란 4에서 빨간 공', num: 2, den: 6 }, { txt: '빨간 1·파란 2에서 빨간 공', num: 1, den: 3 },
    { txt: '빨간 1·파란 3에서 빨간 공', num: 1, den: 4 }, { txt: '빨간 3·파란 1에서 파란 공', num: 1, den: 4 }, { txt: '빨간 5·파란 1에서 빨간 공', num: 5, den: 6 },
    { txt: '주사위 3 이하', num: 3, den: 6 }
  ];
  function u6_prob_most() {
    var chosen = [], used = {}, guard = 0, i;
    function valKey(e) { return e.num + '/' + e.den; }
    function sameVal(a, b) { return a.num * b.den === b.num * a.den; }
    while (chosen.length < 4 && guard < 200) {
      var e = pick(U6_EVENTS); guard++;
      var dup = false;
      for (i = 0; i < chosen.length; i++) if (sameVal(chosen[i], e)) { dup = true; break; }
      if (dup || used[e.txt]) continue; used[e.txt] = 1; chosen.push(e);
    }
    while (chosen.length < 4) chosen.push({ txt: '주사위 ' + (chosen.length + 2) + ' 이하', num: 1, den: 6 });
    var askMax = Math.random() < 0.55;
    var sorted = chosen.slice().sort(function (a, b) { return b.num * a.den - a.num * b.den; });
    var best = askMax ? sorted[0] : sorted[sorted.length - 1];
    var orderTxt = sorted.map(function (x) { return x.txt + ' (' + x.den + '가지 중 ' + x.num + '가지)'; }).join(' > ');
    var q = '다음 중 일어날 <b>가능성이 ' + (askMax ? '가장 큰' : '가장 작은') + '</b> 것은?';
    var sol = solStep('① 전체 경우와 일어나는 경우', chosen.map(function (x) { return x.txt + ' → ' + x.den + '가지 중 ' + x.num + '가지'; }).join('<br>'));
    sol += solStep('② 크기 비교', orderTxt);
    sol += solStep('③ 답', '<b>' + best.txt + '</b> (' + best.den + '가지 중 ' + best.num + '가지)');
    sol += '<div class="sol-why">💡 가능성의 크기를 비교할 때는 전체 경우가 몇 가지이고 그중 일어나는 경우가 몇 가지인지 함께 봐요. 반반(1/2)보다 큰지 작은지로 나눠 봐도 좋아요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 일어나는 경우의 수만 보고 고르면 안 돼요! 전체 경우의 수도 함께 비교해요.</div>';
    sol += '<div class="sol-final">정답: ' + best.txt + '</div>';
    var correct = tOptL(best.txt);
    var wrongs = chosen.filter(function (x) { return x !== best; }).map(function (x) { return tOptL(x.txt); });
    return mkQ(6, q, correct, wrongs, sol, '', { kind: 'u6probmost', ask: askMax ? 'max' : 'min', events: chosen, best: best.txt, unit: '' });
  }

  /* ---------- 6-문장제 ---------- */
  function s6_story_games() {
    var n = 5, nums = [], sum = 0, guard = 0;
    do { nums = []; for (var i = 0; i < n; i++) nums.push(rnd(2, 12)); sum = u6_sum(nums); guard++; } while (sum % n !== 0 && guard < 80);
    if (sum % n !== 0) nums[n - 1] += (n - sum % n);
    var q = '지난 5경기에서 우리 팀이 얻은 점수는 <b>' + nums.join(', ') + '점</b>이에요. 한 경기당 평균 득점은 몇 점일까요?';
    var mean = u6_sum(nums) / n, sm = u6_sum(nums);
    var sol = solStep('① 5경기 점수 더하기', nums.join(' + ') + ' = <b>' + sm + '점</b>');
    sol += solStep('② 경기 수로 똑같이 나누기', sm + ' ÷ 5 = <b>' + mean + '점</b>');
    sol += '<div class="sol-why">💡 평균 득점 = (전체 득점) ÷ (경기 수). 경기마다 점수가 달라도 고르게 나누면 한 경기 평균이 나와요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + sm + '점은 5경기 전체 점수예요. 5로 나눠야 한 경기 평균!</div>';
    sol += '<div class="sol-final">정답: ' + mean + '점</div>';
    var cands = [sm * 10, mean * 10 + 10, mean * 10 - 10, mean * 10 + 5];
    var wrongs = [], seen = {}; seen[String(mean)] = 1;
    for (var j = 0; j < cands.length && wrongs.length < 3; j++) { var t = dTxt(cands[j], 1) + '점'; if (seen[t]) continue; seen[t] = 1; wrongs.push({ h: t, txt: t }); }
    return mkQ(6, q, { h: mean + '점', txt: mean + '점' }, wrongs, sol, meanBarsSVG(nums, mean * 10), { kind: 'u6mean', nums: nums, n: 5, sum: sm, mean10: mean * 10, unit: '점', story: true, tmpl: 's6_story_games', ctx: '5경기 득점 평균' });
  }
  function s6_story_score() {
    var n = 3, sc = [], guard = 0, cur, ans, total, target;
    do {
      sc = [rnd(70, 88), rnd(72, 90), rnd(68, 86)]; cur = u6_sum(sc);
      ans = rnd(80, 100); total = cur + ans;
      if (total % 4 !== 0) { ans += (4 - total % 4) % 4; total = cur + ans; }
      target = total / 4; guard++;
    } while ((target <= cur / n || ans > 100) && guard < 80);
    if (target <= cur / n || ans > 100) { sc = [80, 84, 82]; cur = 246; target = 86; total = 344; ans = 98; }
    var q = '지민이는 수학 쪽지 시험을 ' + n + '번 봐서 <b>' + sc.join('점, ') + '점</b>을 받았어요. 4번째 시험을 본 후 평균이 <b>' + target + '점</b>이 되려면 4번째 시험에서 몇 점을 받아야 할까요?';
    var sol = solStep('① 목표 전체 점수', '평균 ' + target + '점 × 4번 = <b>' + total + '점</b>');
    sol += solStep('② 지금까지 받은 점수', sc.join(' + ') + ' = <b>' + cur + '점</b>');
    sol += solStep('③ 4번째 시험에 필요한 점수', total + ' − ' + cur + ' = <b>' + ans + '점</b>');
    sol += '<div class="sol-why">💡 목표 평균으로 만들기 위해 필요한 전체 점수를 먼저 구하고, 지금까지의 점수 합을 빼요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + target + '점을 그대로 답하지 말고 목표 전체 점수 ' + total + '점에서 빼야 해요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '점</div>';
    var wrongs = numWrongs(ans, [total, cur, target, ans + 1, ans - 1, ans + 2, total - ans], '점');
    var vis = hbarHTML([{ v: cur, cls: 'blue', label: '지금까지 ' + cur + '점' }, { v: ans, cls: 'orange', label: '4번째 ?점' }, { v: target, cls: 'green', label: '목표 합 ' + total }]);
    return mkQ(6, q, nOpt(ans, '점'), wrongs, sol, vis, { kind: 'u6target', n: 3, games: sc, cur: cur, target: target, total: total, ans: ans, unit: '점', story: true, tmpl: 's6_story_score', ctx: '목표 평균을 위한 점수' });
  }
  function s6_story_marble() {
    var red = rnd(3, 5), blue = rnd(1, red - 1); if (blue < 1) blue = 1;
    var level = 3, total = red + blue;
    var q = '주머니에 빨간 구슬 ' + red + '개와 파란 구슬 ' + blue + '개가 들어 있어요. 주머니에서 구슬을 한 개 꺼낼 때, 빨간 구슬이 나올 가능성을 가장 알맞게 나타낸 것은?';
    var why = '빨간 구슬 ' + red + '개 > 파란 구슬 ' + blue + '개 → 빨간 구슬이 나올 쪽이 반보다 커요.';
    var sol = solStep('① 구슬의 수 비교', '전체 ' + total + '개 중 빨간 구슬 ' + red + '개, 파란 구슬 ' + blue + '개');
    sol += solStep('② 반반과 비교', '빨간 구슬이 파란 구슬보다 많아요 → 반반(' + (total / 2) + '개씩)보다 빨간 구슬이 나올 가능성이 커요!');
    sol += solStep('③ 5단계로', '불가능 · 아닐 것 같다 · 반반이다 · <b>일 것 같다</b> · 확실');
    sol += '<div class="sol-why">💡 빨간 구슬이 파란 구슬보다 많으면 ‘일 것 같다’, 적으면 ‘아닐 것 같다’, 같으면 ‘반반이다’예요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 빨간 구슬만 보고 ‘확실하다’고 하면 안 돼요. 파란 구슬도 들어 있으니 반드시 나오지는 않아요!</div>';
    sol += '<div class="sol-final">정답: 일 것 같다</div>';
    var others = shuf([0, 1, 2, 4]).slice(0, 3);
    var wrongs = others.map(function (i) { return tOptL(U6_LEVELS[i]); });
    return mkQ(6, q, tOptL(U6_LEVELS[level]), wrongs, sol, u6RulerHTML(level) + jarHTML('주머니', red, blue), { kind: 'u6prob', level: level, desc: '주머니에 빨간 구슬 ' + red + '개, 파란 구슬 ' + blue + '개', ask: '빨간 구슬이 나올 가능성은?', why: why, word: true, story: true, tmpl: 's6_story_marble' });
  }
  function s6_story_height() {
    var n = 5, m10 = rnd(1300, 1480), total10 = m10 * n;
    var meanT = dTxt(m10, 1), totalT = dTxt(total10, 1);
    var q = '어느 반 5명의 평균 키가 <b>' + meanT + ' cm</b>이에요. 이 5명의 키를 모두 더하면 몇 cm일까요?';
    var sol = solStep('① 평균의 뜻', '평균 키 ' + meanT + ' cm는 5명이 ' + meanT + ' cm씩 고르게 나눴다는 뜻이에요.');
    sol += solStep('② 전체 합 구하기', '평균 × 사람 수 = ' + meanT + ' × 5 = <b>' + totalT + ' cm</b>');
    sol += '<div class="sol-why">💡 키의 합 = 평균 키 × 사람 수!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 평균 키 ' + meanT + ' cm는 한 사람 정도의 키예요. 5명 전체를 구하려면 5를 곱해야 해요!</div>';
    sol += '<div class="sol-final">정답: ' + totalT + ' cm</div>';
    var cands = [m10, total10 + 10, total10 - 10, Math.round(total10 / 5) * 10, total10 + 50];
    var wrongs = [], seen = {}; seen[totalT] = 1;
    for (var i = 0; i < cands.length && wrongs.length < 3; i++) { var c = cands[i]; if (c <= 0) continue; var t = dTxt(c, 1) + ' cm'; if (seen[t]) continue; seen[t] = 1; wrongs.push({ h: t, txt: t }); }
    return mkQ(6, q, { h: totalT + ' cm', txt: totalT + ' cm' }, wrongs, sol, '', { kind: 'u6total', n: 5, m10: m10, total10: total10, unit: ' cm', story: true, tmpl: 's6_story_height' });
  }
  function s6_story_bread() {
    var n = 4, mean = rnd(40, 55), total = mean * n, others = [], i, sum = 0;
    for (i = 0; i < n - 1; i++) others.push(rnd(mean - 8, mean + 8));
    sum = u6_sum(others); var ans = total - sum; if (ans < 5 || ans > 90) { others[0] += ans - 30; sum = u6_sum(others); ans = total - sum; }
    var q = '어느 가게에서 4일 동안 판 붕어빵 수의 평균은 ' + mean + '개였어요. 첫 3일 동안 판 붕어빵 수가 ' + others.join('개, ') + '개일 때, 넷째 날 판 붕어빵은 몇 개일까요?';
    var sol = solStep('① 4일 전체의 합', '평균 ' + mean + '개 × 4일 = <b>' + total + '개</b>');
    sol += solStep('② 첫 3일의 합', others.join(' + ') + ' = <b>' + sum + '개</b>');
    sol += solStep('③ 넷째 날', total + ' − ' + sum + ' = <b>' + ans + '개</b>');
    sol += '<div class="sol-why">💡 평균에서 전체 합을 구한 뒤, 나머지 날의 합을 빼면 넷째 날이 나와요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 평균 ' + mean + '개에 4를 곱하지 않고 바로 빼면 안 돼요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '개</div>';
    var wrongs = numWrongs(ans, [total, sum, ans + 1, ans - 1, mean], '개');
    return mkQ(6, q, nOpt(ans, '개'), wrongs, sol, hbarHTML([{ v: sum, cls: 'blue', label: '첫 3일 ' + sum + '개' }, { v: ans, cls: 'orange', label: '?개' }]), { kind: 'u6missing', n: 4, others: others, sum: sum, mean: mean, total: total, ans: ans, unit: '개', story: true, tmpl: 's6_story_bread' });
  }
  function s6_story_compare() {
    var q = '', meta = null;
    for (var tries = 0; tries < 30; tries++) {
      var total = pick([5, 6]); var ra = rnd(1, total - 1), rb = rnd(1, total - 1); if (ra === rb) continue;
      var ba = total - ra, bb = total - rb;
      if (Math.random() < 0.5) { var tr = ra; ra = rb; rb = tr; tr = ba; ba = bb; bb = tr; }
      var aBig = ra > rb, ansTxt = aBig ? '가 주머니' : '나 주머니';
      q = '가 주머니에는 빨간 구슬 ' + ra + '개와 파란 구슬 ' + ba + '개, 나 주머니에는 빨간 구슬 ' + rb + '개와 파란 구슬 ' + bb + '개가 들어 있어요. 각 주머니에서 구슬을 한 개 꺼낼 때, 빨간 구슬이 나올 가능성이 더 큰 주머니는?';
      var whyA = '두 주머니 모두 구슬이 ' + total + '개로 같아요. 빨간 구슬이 가 주머니는 ' + ra + '개, 나 주머니는 ' + rb + '개 → 빨간 구슬이 더 많은 쪽이 가능성이 커요.';
      var sol = solStep('① 구슬 수 확인', '가 주머니: 빨간 ' + ra + '개, 파란 ' + ba + '개 (전체 ' + total + '개)<br>나 주머니: 빨간 ' + rb + '개, 파란 ' + bb + '개 (전체 ' + total + '개)');
      sol += solStep('② 비교', whyA);
      sol += solStep('③ 답', '<b>' + ansTxt + '</b>' + josa(ansTxt, '이/가') + ' 더 커요.');
      sol += '<div class="sol-why">💡 전체 구슬 수가 같으면 빨간 구슬이 많은 쪽이 빨간 구슬이 나올 가능성이 커요.</div>';
      sol += '<div class="sol-trap">🚨 실수 포인트: 빨간 구슬 수만 세지 말고 파란 구슬까지 합친 전체 수를 함께 확인해요!</div>';
      sol += '<div class="sol-final">정답: ' + ansTxt + '</div>';
      var opts = ['가 주머니', '나 주머니', '같다', '알 수 없다'];
      var wrongs = []; for (var i = 0; i < 4; i++) if (opts[i] !== ansTxt) wrongs.push(tOptL(opts[i]));
      return mkQ(6, q, tOptL(ansTxt), wrongs, sol, jarHTML('가', ra, ba) + jarHTML('나', rb, bb), { kind: 'u6probcmp', type: 'same', ra: ra, ba: ba, rb: rb, bb: bb, ta: total, tb: total, aBig: aBig, ansTxt: ansTxt, word: true, story: true, tmpl: 's6_story_compare' });
    }
    return u6_prob_compare('야구 연습에서 ');
  }

  /* ---------- 6단원 풀 ---------- */
  var S6_EASY = [u6_mean_basic, u6_prob_word, u6_prob_compare];
  var S6_HARD = [u6_mean_dec, u6_mean5, u6_missing, u6_prob_compare];
  var S6_DEEP = [u6_target, u6_total, u6_twoteams, u6_prob_most];
  var S6_STORY = [['s6_story_games', s6_story_games], ['s6_story_score', s6_story_score], ['s6_story_marble', s6_story_marble], ['s6_story_height', s6_story_height], ['s6_story_bread', s6_story_bread], ['s6_story_compare', s6_story_compare]];

  /* ============================================================
     5-2 오답 진단 (EaglesDiag 확장: window.EAGLES_52.diag)
     fn(v, N, o, q, T, A, At) → { s: 원인, t: 힌트 }
     ============================================================ */
  function O(s, t) { return { s: s, t: t || '' }; }
  function eqVal(f, n, d) { return !!f && f.n * d === n * f.d; }
  function dFracCommon(m, f) {
    var fr = reduceFrac(f.n, f.d);
    if (fr.n === m.rn && fr.d === m.rd) return O('값은 ' + fracTxtOf(m.rn, m.rd) + '으로 같지만 <b>기약분수가 아니에요</b>!', '분자와 분모를 공약수 ' + gcdN(f.n, f.d) + josa(gcdN(f.n, f.d), '으로/로') + ' 나누면 ' + fracTxtOf(m.rn, m.rd) + ' (기약분수)가 돼요.');
    return null;
  }
  function s2fxwDiag(o, q) {
    var m = q.meta, f = parseFrac(o.txt); if (!m || !f) return null;
    var a = m.a, b = m.b, k = m.k, n = m.n, ft = fracTxtOf(m.rn, m.rd);
    if (eqVal(f, a + k, b)) return O('분자에 ' + k + '을 <b>더했어요</b>!', '분수 × 자연수는 분자에 <b>곱해요</b>: ' + a + ' × ' + k + ' = ' + n + ' → ' + ft);
    if (eqVal(f, a, b * k)) return O('분모에도 ' + k + '을 곱했어요!', '분모는 조각의 크기라서 그대로 ' + b + '예요. 분자 ' + a + '에만 ' + k + '을 곱해요 → ' + ft);
    if (eqVal(f, a, b + k)) return O('분모에 ' + k + '을 더했어요!', '분모는 그대로 ' + b + ': (' + a + ' × ' + k + ')/' + b + ' → ' + ft);
    if (eqVal(f, n + b, b)) return O('분자가 ' + b + '만큼 많아요 — 한 묶음을 더 세었어요.', a + ' × ' + k + ' = ' + n + ' → ' + ft);
    if (eqVal(f, n + 1, b) || eqVal(f, n - 1, b)) return O('분자 곱셈이 한 칸 어긋났어요.', a + ' × ' + k + ' = ' + n + ' → ' + n + '/' + b + (m.g > 1 ? ' = ' + ft : ''));
    return O('정답 ' + ft + '과 값이 달라요.', '분자 ' + a + ' × ' + k + ' = ' + n + ', 분모 ' + b + (m.g > 1 ? ' → 공약수 ' + m.g + '으로 약분하면 ' + ft : '') + '!');
  }
  function s2fxfDiag(o, q) {
    var m = q.meta, f = parseFrac(o.txt); if (!m || !f) return null;
    var hit = dFracCommon(m, f); if (hit) return hit;
    var a = m.a, b = m.b, c = m.c, d = m.d, n = m.n, dd = m.dAll, ft = fracTxtOf(m.rn, m.rd);
    if (eqVal(f, a * d, b * c)) return O('대각선(가운데)끼리 곱했어요!', '분자는 <b>분자끼리</b>(' + a + '×' + c + '), 분모는 <b>분모끼리</b>(' + b + '×' + d + ') 곱해요 → ' + ft);
    if (eqVal(f, a + c, dd)) return O('분자끼리 곱하지 않고 더했어요!', '곱셈이니까 ' + a + ' × ' + c + ' = ' + n + '. 분모는 ' + b + ' × ' + d + ' = ' + dd + ' → ' + ft);
    if (eqVal(f, n, b + d)) return O('분모끼리 곱하지 않고 더했어요!', '분모는 ' + b + ' × ' + d + ' = ' + dd + ' → ' + ft);
    if (eqVal(f, a + c, b + d)) return O('분자·분모를 모두 더했어요!', '곱셈은 분자끼리·분모끼리 <b>곱해요</b> → ' + ft);
    if (eqVal(f, n + 1, dd) || eqVal(f, n - 1, dd)) return O('분자 곱셈이 한 칸 어긋났어요.', a + ' × ' + c + ' = ' + n + ', ' + b + ' × ' + d + ' = ' + dd + ' → ' + ft);
    if (eqVal(f, n + dd, dd)) return O('한 칸(1)을 더 세었어요.', '분자 ' + n + ', 분모 ' + dd + ' → ' + ft);
    return O('정답 ' + ft + '과 값이 달라요.', '(' + a + ' × ' + c + ') / (' + b + ' × ' + d + ') = ' + n + '/' + dd + (m.g > 1 ? ' = ' + ft : '') + '!');
  }
  function s2mxwDiag(o, q) {
    var m = q.meta, f = parseFrac(o.txt); if (!m || !f) return null;
    var hit = dFracCommon(m, f); if (hit) return hit;
    var w = m.w, n = m.n, d = m.d, k = m.k, impN = m.impN, pN = m.pN, ft = fracTxtOf(m.rn, m.rd);
    if (eqVal(f, w * n * k, d)) return O('정수 부분과 분수 부분을 따로따로 곱했어요!', '대분수를 <b>가분수</b>로 바꿔야 해요: ' + w + ' ' + n + '/' + d + ' = ' + impN + '/' + d + ' → ' + impN + ' × ' + k + ' = ' + pN + ' → ' + ft);
    if (eqVal(f, impN + k, d)) return O('자연수 ' + k + '을 분자에 <b>더했어요</b>!', '분자에 곱해요: ' + impN + ' × ' + k + ' = ' + pN + ' → ' + ft);
    if (eqVal(f, pN, d * k)) return O('분모에도 ' + k + '을 곱했어요!', '분모는 그대로 ' + d + '예요 → ' + ft);
    if (eqVal(f, w * d + n * k, d)) return O('정수 부분은 그대로 두고 분수 부분만 곱했어요!', '대분수 전체를 가분수 ' + impN + '/' + d + '로 바꾼 뒤 분자에 ' + k + '을 곱해요 → ' + ft);
    if (eqVal(f, pN, d * k + 1)) return O('분모를 잘못 계산했어요.', '분모는 그대로 ' + d + '예요 → ' + ft);
    if (eqVal(f, pN + 1, d) || eqVal(f, pN - 1, d)) return O('분자 곱셈이 한 칸 어긋났어요.', impN + ' × ' + k + ' = ' + pN + ' → ' + ft);
    return O('정답 ' + ft + '과 값이 달라요.', mixedTxt(w, n, d) + ' = ' + impN + '/' + d + ' → ' + impN + ' × ' + k + ' = ' + pN + '/' + d + (m.g > 1 ? ' = ' + ft : ''));
  }
  function mixedTxt(w, n, d) { return w + ' ' + n + '/' + d; }
  function s2mxmDiag(o, q) {
    var m = q.meta, f = parseFrac(o.txt); if (!m || !f) return null;
    var hit = dFracCommon(m, f); if (hit) return hit;
    var N1 = m.N1, N2 = m.N2, d1 = m.d1, d2 = m.d2, pN = m.pN, pD = m.pD, ft = fracTxtOf(m.rn, m.rd);
    if (eqVal(f, m.w1 * m.n1 * m.w2 * m.n2, pD)) return O('대분수의 정수 부분끼리, 분수 부분끼리 따로 곱했어요!', '대분수는 먼저 가분수로! ' + mixedTxt(m.w1, m.n1, d1) + ' = ' + N1 + '/' + d1 + ', ' + mixedTxt(m.w2, m.n2, d2) + ' = ' + N2 + '/' + d2 + ' → ' + ft);
    if (eqVal(f, pN, d1 + d2)) return O('분모끼리 <b>곱하지 않고 더했어요</b>!', '분모는 ' + d1 + ' × ' + d2 + ' = ' + pD + ' → ' + ft);
    if (eqVal(f, N1 + N2, pD)) return O('분자끼리 <b>곱하지 않고 더했어요</b>!', '분자는 ' + N1 + ' × ' + N2 + ' = ' + pN + ' → ' + ft);
    if (eqVal(f, pN, pD + 1) || eqVal(f, pN, pD * 2)) return O('분자·분모를 잘못 계산했어요.', N1 + ' × ' + N2 + ' = ' + pN + ', ' + d1 + ' × ' + d2 + ' = ' + pD + ' → ' + ft);
    if (eqVal(f, pN + 1, pD) || eqVal(f, pN - 1, pD)) return O('분자 곱셈이 한 칸 어긋났어요.', N1 + ' × ' + N2 + ' = ' + pN + ' → ' + ft);
    return O('정답 ' + ft + '과 값이 달라요.', mixedTxt(m.w1, m.n1, d1) + ' × ' + mixedTxt(m.w2, m.n2, d2) + ' = (' + N1 + ' × ' + N2 + ')/(' + d1 + ' × ' + d2 + ') = ' + pN + '/' + pD + (m.g > 1 ? ' = ' + ft : ''));
  }
  function s2threeDiag(o, q) {
    var m = q.meta, f = parseFrac(o.txt); if (!m || !f) return null;
    var hit = dFracCommon(m, f); if (hit) return hit;
    var a = m.a, b = m.b, c = m.c, d = m.d, e = m.e, ff = m.f, n = m.n, dd = m.dAll, ft = fracTxtOf(m.rn, m.rd);
    if (eqVal(f, a + c + e, b + d + ff)) return O('분자·분모를 모두 더했어요!', '세 분수도 분자끼리·분모끼리 곱해요: (' + a + '×' + c + '×' + e + ')/(' + b + '×' + d + '×' + ff + ') = ' + n + '/' + dd + ' → ' + ft);
    if (eqVal(f, n, b + d + ff)) return O('분모끼리 곱하지 않고 더했어요!', '분모는 ' + b + ' × ' + d + ' × ' + ff + ' = ' + dd + ' → ' + ft);
    if (eqVal(f, a + c + e, dd)) return O('분자끼리 곱하지 않고 더했어요!', '분자는 ' + a + ' × ' + c + ' × ' + e + ' = ' + n + ' → ' + ft);
    if (eqVal(f, n + 1, dd) || eqVal(f, n - 1, dd)) return O('분자 곱셈이 한 칸 어긋났어요.', a + ' × ' + c + ' × ' + e + ' = ' + n + ' → ' + ft);
    return O('정답 ' + ft + '과 값이 달라요.', '분자끼리 ' + n + ', 분모끼리 ' + dd + ' → ' + n + '/' + dd + (m.g > 1 ? ' = ' + ft : ''));
  }

  var S52_DIAG = {
    /* ---------- 1단원 ---------- */
    s1inrange: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null;
      var t = '범위 안의 수는 ' + m.lo + '부터 ' + m.hi + '까지예요. 보기마다 범위 안인지 확인해요.';
      if (v === m.a && m.lowWord === '초과') return O(m.a + ' 초과는 ' + m.a + '를 <b>포함하지 않아요</b>! 초과는 ○(빈 동그라미)예요.', m.a + '보다 큰 수 중 가장 작은 수는 ' + (m.a + 1) + '이에요.');
      if (v === m.b && m.highWord === '미만') return O(m.b + ' 미만은 ' + m.b + '를 <b>포함하지 않아요</b>! 미만은 ○(빈 동그라미)예요.', m.b + '보다 작은 수까지가 범위예요: ' + m.lo + ' ~ ' + m.hi);
      if (v < m.lo) return O(m.a + ' ' + m.lowWord + ' ' + m.b + ' ' + m.highWord + '인 수는 ' + m.lo + '보다 작으면 안 돼요.', '가장 작은 수 ' + m.lo + '부터 하나씩 확인해요.');
      if (v > m.hi) return O(m.a + ' ' + m.lowWord + ' ' + m.b + ' ' + m.highWord + '인 수는 ' + m.hi + '보다 크면 안 돼요.', '가장 큰 수 ' + m.hi + '까지가 범위예요.');
      return O('그 수는 ' + m.a + ' ' + m.lowWord + ' ' + m.b + ' ' + m.highWord + ' 범위에 들어가요?', t);
    },
    s1count: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null;
      var t = m.lo + '부터 ' + m.hi + '까지 하나씩 세어 봐: ' + m.hi + ' − ' + m.lo + ' + 1 = ' + m.cnt + '개!';
      if (v === m.cnt + 1) {
        if (m.lowWord === '초과') return O(m.a + ' 초과라서 ' + m.a + '를 빼야 해요! ' + m.a + '를 하나 더 세었어요.', '범위 안의 수는 ' + m.lo + '부터 ' + m.hi + '까지 → ' + m.cnt + '개');
        if (m.highWord === '미만') return O(m.b + ' 미만이라서 ' + m.b + '를 빼야 해요! ' + m.b + '를 하나 더 세었어요.', '범위 안의 수는 ' + m.lo + '부터 ' + m.hi + '까지 → ' + m.cnt + '개');
        return O('하나 더 세었어요. 양 끝 수가 포함되는지 다시 확인해요.', t);
      }
      if (v === m.cnt - 1) {
        if (m.lowWord === '이상') return O(m.a + ' 이상은 ' + m.a + '도 포함해요! ' + m.a + '를 빼먹었어요.', '범위 안의 수는 ' + m.lo + '부터 ' + m.hi + '까지 → ' + m.cnt + '개');
        if (m.highWord === '이하') return O(m.b + ' 이하는 ' + m.b + '도 포함해요! ' + m.b + '를 빼먹었어요.', '범위 안의 수는 ' + m.lo + '부터 ' + m.hi + '까지 → ' + m.cnt + '개');
        return O('하나 덜 세었어요.', t);
      }
      if (v === m.b - m.a + 1 || v === m.b - m.a) return O('‘이상·이하·초과·미만’을 무시하고 개를 셌어요!', (m.lowWord === '초과' ? m.a + '는 빼고 ' + m.lo + '부터, ' : m.lo + '부터, ') + (m.highWord === '미만' ? m.b + '는 빼고 ' + m.hi + '까지' : m.hi + '까지') + ' → ' + m.cnt + '개');
      return O('개수가 정답 ' + m.cnt + '개와 달라요.', t);
    },
    s1numline: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null;
      if (v === m.ans + 1) return O('화살표보다 한 칸 <b>오른쪽</b> 수를 골랐어요.', '작은 눈금 한 칸은 1이에요. 화살표에서 ' + m.start5 + '까지 몇 칸인지 다시 세어 봐요.');
      if (v === m.ans - 1) return O('화살표보다 한 칸 <b>왼쪽</b> 수를 골랐어요.', '작은 눈금 한 칸은 1이에요. 화살표에서 ' + m.start5 + '까지 몇 칸인지 다시 세어 봐요.');
      if (v === m.start5) return O('가운데 <b>큰 눈금</b>을 그대로 골랐어요. 화살표는 그 옆이에요.', '큰 눈금 ' + m.start5 + '에서 화살표까지 몇 칸 옮겼는지 세어요.');
      return O('화살표가 가리키는 수는 ' + m.ans + '이에요.', '큰 눈금 ' + m.start5 + '에서 한 칸씩(1씩) 세어 봐요 → ' + m.ans + '.');
    },
    s1round: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null;
      var dn = ({ 10: '일의 자리', 100: '십의 자리', 1000: '백의 자리' })[m.place], pn = PLACE[m.place];
      var dg = Math.floor(m.n / (m.place / 10)) % 10;
      if (m.oth['올림'] === v) return O('그건 <b>올림</b>한 결과예요! 문제는 ' + m.method + '이에요.', '올림: ' + dn + ' 수가 0이 아니면 위로. 버림: 무조건 버림. 반올림: ' + dn + ' 수가 5 이상이면 올림!');
      if (m.oth['버림'] === v) return O('그건 <b>버림</b>한 결과예요! 문제는 ' + m.method + '이에요.', '올림: ' + dn + ' 수가 0이 아니면 위로. 버림: 무조건 버림. 반올림: ' + dn + ' 수가 5 이상이면 올림!');
      if (m.oth['반올림'] === v) return O('그건 <b>반올림</b>한 결과예요! 문제는 ' + m.method + '이에요.', '올림: ' + dn + ' 수가 0이 아니면 위로. 버림: 무조건 버림. 반올림: ' + dn + ' 수가 5 이상이면 올림!');
      if (v === m.n) return O('어림하지 않고 원래 수를 그대로 골랐어요.', dn + ' 수는 ' + dg + '. ' + m.method + '하여 ' + pn + '까지 나타내면 ' + pn + ' 아래는 모두 0이 돼요.');
      if (v === m.ans + m.place) return O(pn + ' 수를 너무 크게 했어요(한 칸 위).', dn + ' 수가 ' + dg + '일 때 ' + m.method + '이면 ' + m.ans + '이에요.');
      if (v === m.ans - m.place) return O(pn + ' 수를 너무 작게 했어요(한 칸 아래).', dn + ' 수가 ' + dg + '일 때 ' + m.method + '이면 ' + m.ans + '이에요.');
      return O('정답 ' + fmtNum(m.ans) + '과 달라요.', dn + ' 수 ' + dg + '만 보고 ' + m.method + ' 규칙을 적용해요 → ' + fmtNum(m.ans));
    },
    s1rounddec: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null;
      var dg = m.h % 10;
      if (Math.abs(v - m.oth['올림'] / 10) < 1e-9) return O('그건 <b>올림</b>한 결과예요! 문제는 ' + m.method + '이에요.', '소수 첫째 자리까지: 소수 둘째 자리 수가 5 이상이면 올림, 4 이하면 버림(반올림).');
      if (Math.abs(v - m.oth['버림'] / 10) < 1e-9) return O('그건 <b>버림</b>한 결과예요! 문제는 ' + m.method + '이에요.', '소수 첫째 자리까지: 소수 둘째 자리 수가 5 이상이면 올림, 4 이하면 버림(반올림).');
      if (Math.abs(v - m.oth['반올림'] / 10) < 1e-9) return O('그건 <b>반올림</b>한 결과예요! 문제는 ' + m.method + '이에요.', '소수 첫째 자리까지: 소수 둘째 자리 수가 5 이상이면 올림, 4 이하면 버림(반올림).');
      if (Math.abs(v - m.h / 100) < 1e-9) return O('어림하지 않고 원래 소수를 그대로 골랐어요.', '소수 둘째 자리 수는 ' + dg + '. 소수 첫째 자리까지 나타내면 소수 둘째 자리부터는 없어져요.');
      return O('정답 ' + decTxt(m.ans) + '과 달라요.', '소수 둘째 자리 수 ' + dg + '만 보고 ' + m.method + '해요 → ' + decTxt(m.ans));
    },
    s1real: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null;
      if (m.type === 'need' || m.type === 'need100') {
        var place = m.type === 'need' ? 10 : 100;
        var fl = roundTo(m.n, place, '버림') / place;
        if (v === fl) return O('그건 <b>버림</b>해서 나온 수예요! 남는 사람이 못 타게 돼요.', '모두 타야 하니 <b>올림</b>: ' + fmtNum(m.n) + ' → ' + fmtNum(m.seats) + ' → ' + fmtNum(m.ans));
        if (v === m.ans + 1) return O('한 칸 더 필요하다고 생각했어요.', '올림한 ' + fmtNum(m.seats) + '만으로 충분해요: ' + fmtNum(m.seats) + ' ÷ ' + place + ' = ' + m.ans);
        if (v === m.ans - 1) return O('한 칸 부족해요! 올림한 수를 다시 확인해요.', fmtNum(m.n) + '을 ' + place + ' 자리까지 올림하면 ' + fmtNum(m.seats) + ' → ' + m.ans);
        return O('정답 ' + m.ans + '과 달라요.', fmtNum(m.n) + '을 ' + (place === 10 ? '십' : '백') + '의 자리까지 올림 → ' + fmtNum(m.seats) + ' → ' + m.ans);
      }
      var ce = roundTo(m.n, 10, '올림') / 10;
      if (v === ce) return O('그건 <b>올림</b>해서 나온 수예요! 남는 것은 봉지가 안 돼요.', '가득 담긴 봉지만 세니 <b>버림</b>: ' + fmtNum(m.n) + ' → ' + fmtNum(m.ans * 10) + ' → ' + m.ans + '봉지');
      if (v === m.ans + 1) return O('남는 것까지 한 봉지로 세었어요.', m.n + '개 중 가득 담긴 봉지는 ' + m.ans + '봉지, 남는 ' + (m.n % 10) + '개는 봉지가 안 돼요.');
      return O('정답 ' + m.ans + '과 달라요.', m.n + '을 십의 자리까지 버림 → ' + (m.ans * 10) + ' → ' + m.ans + '봉지');
    },
    s1revrange: function (v, N, o, q) {
      var m = q.meta; if (!m) return null;
      var mt = String(o.txt).match(/(\d+)\s*이상\s*(\d+)\s*미만/); if (!mt) return null;
      var lo = Number(mt[1]), hiEx = Number(mt[2]);
      for (var i = 0; i < 3; i++) {
        var mm = ['반올림', '올림', '버림'][i]; if (mm === m.method) continue;
        var r2 = m.alt[mm];
        if (lo === r2.lo && hiEx === r2.hiEx) return O('그건 <b>' + mm + '</b>했을 때의 범위예요! 문제는 ' + m.method + '이에요.', m.method + '하여 ' + fmtNum(m.R) + '이 되는 수: ' + fmtNum(m.lo) + ' 이상 ' + fmtNum(m.hiEx) + ' 미만');
      }
      if (lo === m.lo && hiEx === m.hi) return O('가장 큰 수 ' + fmtNum(m.hi) + '까지 포함인데 ‘미만’ 뒤에 ' + fmtNum(m.hi) + '을 썼어요!', '‘' + fmtNum(m.hi) + ' 미만’은 ' + fmtNum(m.hi) + '이 빠져요. ‘' + fmtNum(m.hiEx) + ' 미만’이어야 ' + fmtNum(m.hi) + '까지 들어가요.');
      if (lo === m.lo + 1) return O('가장 작은 수를 하나 빼먹었어요!', '가장 작은 수는 ' + fmtNum(m.lo) + '이에요.');
      if (lo === m.lo - 1) return O('가장 작은 수가 하나 더 작아요.', '가장 작은 수는 ' + fmtNum(m.lo) + '이에요.');
      if (lo === m.R) return O(fmtNum(m.R) + '부터 ' + fmtNum(m.R + m.place) + '까지는 ' + (m.method === '버림' ? '버림일 때만 맞는 범위예요!' : '아니에요!'), '가장 작은 수 ' + fmtNum(m.lo) + ', 가장 큰 수 ' + fmtNum(m.hi) + ' → ' + fmtNum(m.lo) + ' 이상 ' + fmtNum(m.hiEx) + ' 미만');
      return O('범위의 양 끝이 정답과 달라요.', fmtNum(m.lo) + ' 이상 ' + fmtNum(m.hiEx) + ' 미만이 정답이에요.');
    },
    s1revext: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null;
      if (v === m.R) return O(fmtNum(m.R) + '은 ' + m.method + '한 <b>결과</b>예요. 범위의 끝 수를 찾아야 해요.', '범위: ' + fmtNum(m.lo) + ' ~ ' + fmtNum(m.hi));
      if (m.askMax && v === m.hi + 1) return O('범위보다 하나 커요! ' + (m.hi + 1) + '을 ' + m.method + '하면 ' + fmtNum(m.R) + '이 아니게 돼요.', (m.method === '반올림' ? '아래 자리 수가 5부터 올라가요.' : m.method === '올림' ? '아래 자리 수가 0이 아니면 올라가요.' : '결과는 ' + fmtNum(m.lo) + '부터 ' + fmtNum(m.hi) + '까지예요.'));
      if (m.askMax && v === m.lo) return O('그건 가장 <b>작은</b> 수예요!', '가장 큰 수는 범위의 맨 끝 ' + fmtNum(m.hi) + '이에요.');
      if (!m.askMax && v === m.hi) return O('그건 가장 <b>큰</b> 수예요!', '가장 작은 수는 범위의 맨 처음 ' + fmtNum(m.lo) + '이에요.');
      if (!m.askMax && v === m.lo - 1) return O('범위보다 하나 작아요!', '범위: ' + fmtNum(m.lo) + ' ~ ' + fmtNum(m.hi));
      return O('정답 ' + fmtNum(m.ans) + '과 달라요.', '범위는 ' + fmtNum(m.lo) + '부터 ' + fmtNum(m.hi) + '까지 → ' + (m.askMax ? '가장 큰 수는 ' + fmtNum(m.hi) : '가장 작은 수는 ' + fmtNum(m.lo)));
    },
    s1countmult: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null;
      if (v === Math.floor(m.hi / m.k)) return O(m.lo + '보다 작은 ' + m.k + '의 배수까지 다 셌어요!', m.lo + ' 이상인 첫 배수는 ' + m.first + '이에요. ' + m.first + '부터 ' + m.last + '까지 세요.');
      if (v === m.cnt + 1) return O('범위 밖 ' + m.k + '의 배수를 하나 더 셌어요!', m.k + '의 배수: ' + m.first + ' ~ ' + m.last + ' → ' + m.cnt + '개');
      if (v === m.cnt - 1) return O('양 끝의 ' + m.k + '의 배수를 하나 빼먹었어요!', m.first + '과 ' + m.last + '이 범위 안에 있어요 → ' + m.cnt + '개');
      if (v === m.cnt + 2) return O('범위 밖 배수를 더 셌어요.', m.k + '의 배수: ' + m.first + ' ~ ' + m.last + ' → ' + m.cnt + '개');
      return O('정답 ' + m.cnt + '개와 달라요.', m.first + ', ' + (m.first + m.k) + ', …, ' + m.last + ' → (' + m.last + ' − ' + m.first + ') ÷ ' + m.k + ' + 1 = ' + m.cnt + '개');
    },
    s1sumrange: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null;
      if (v === m.sum - m.lo) return O(m.lo + josa(m.lo, '을/를') + ' 빼먹었어요!', '범위 안의 수는 ' + m.lo + '부터 ' + m.hi + '까지 모두 ' + m.cnt + '개예요.');
      if (v === m.sum - m.hi) return O(m.hi + josa(m.hi, '을/를') + ' 빼먹었어요!', '범위 안의 수는 ' + m.lo + '부터 ' + m.hi + '까지 모두 ' + m.cnt + '개예요.');
      if (v === m.sum + m.lo) return O(m.lo + josa(m.lo, '을/를') + ' 두 번 더했어요!', (m.lowWord === '초과' ? m.a + ' 초과라서 ' + m.a + '는 빼야 해요.' : '양 끝 수를 한 번씩만 더해요.'));
      if (v === m.sum + m.hi) return O(m.hi + josa(m.hi, '을/를') + ' 두 번 더했어요!', (m.highWord === '미만' ? m.b + ' 미만이라서 ' + m.b + '는 빼야 해요.' : '양 끝 수를 한 번씩만 더해요.'));
      return O('정답 ' + fmtNum(m.sum) + '과 달라요.', '(' + m.lo + ' + ' + m.hi + ') × ' + m.cnt + ' ÷ 2 = ' + fmtNum(m.sum));
    },
    /* ---------- 2단원 ---------- */
    s2fxw: function (v, N, o, q) { return s2fxwDiag(o, q); },
    s2wxf: function (v, N, o, q) { return s2fxwDiag(o, q); },
    s2fxf: function (v, N, o, q) { return s2fxfDiag(o, q); },
    s2mxw: function (v, N, o, q) { return s2mxwDiag(o, q); },
    s2wmx: function (v, N, o, q) { return s2mxwDiag(o, q); },
    s2mxm: function (v, N, o, q) { return s2mxmDiag(o, q); },
    s2blank: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null;
      if (v === m.b) return O('분모 ' + m.b + '를 그대로 골랐어요! □는 <b>분자</b>에 있는 수예요.', '□ × ' + m.c + ' = ' + m.prodN + ' → ' + m.prodN + ' ÷ ' + m.c + ' = ' + m.x);
      if (v === m.x + 1 || v === m.x - 1) return O('한 칸 어긋났어요.', '□ × ' + m.c + ' = ' + m.prodN + ' → □ = ' + m.x + ' (' + m.x + ' × ' + m.c + ' = ' + m.prodN + ' ✓)');
      if (v === m.c || v === m.d) return O('문제에 이미 있는 수를 그대로 골랐어요.', '(□ × ' + m.c + ') / (' + m.b + ' × ' + m.d + ') = ' + m.rn + '/' + m.rd + '에서 □ × ' + m.c + ' = ' + m.prodN);
      return O('정답 ' + m.x + '와 달라요.', '분자끼리 곱한 식: (□ × ' + m.c + ') / ' + m.prodD + ' = ' + m.rn + '/' + m.rd + ' → □ = ' + m.x);
    },
    s2biggest: function (v, N, o, q) {
      var m = q.meta; if (!m || !m.pairs) return null;
      var sel = null, best = null;
      for (var i = 0; i < m.pairs.length; i++) { var p = m.pairs[i]; if (p.txt === String(o.txt)) sel = p; if (p.best) best = p; }
      if (!sel || !best) return null;
      return O('고른 곱 ' + sel.txt + ' = ' + fracTxtOf(sel.rn, sel.rd) + '은 가장 큰 곱이 아니에요.', '가장 큰 곱은 ' + best.txt + ' = ' + fracTxtOf(best.rn, best.rd) + '. 네 곱을 모두 계산해 기약분수로 만든 뒤 비교해요.');
    },
    s2three: function (v, N, o, q) { return s2threeDiag(o, q); },
    /* ---------- 3단원 ---------- */
    s3corrside: function (v, N, o, q) {
      var m = q.meta; if (!m) return null;
      var sidesA = ['ㄱㄴ', 'ㄴㄷ', 'ㄷㄱ'], sidesB = ['ㄹㅁ', 'ㅁㅂ', 'ㅂㄹ'], txt = String(o.txt);
      if (sidesB.indexOf(txt) >= 0) {
        var j = sidesB.indexOf(txt);
        return O(txt + '은 ' + sidesA[j] + '의 대응변이에요! 문제는 ' + sidesA[m.idx] + '에 대응하는 변이에요.', '변 ' + sidesA[m.idx] + '의 양 끝 점은 ' + ['ㄱ', 'ㄴ', 'ㄷ'][m.idx] + ', ' + ['ㄱ', 'ㄴ', 'ㄷ'][(m.idx + 1) % 3] + '. 대응점은 ' + ['ㄹ', 'ㅁ', 'ㅂ'][m.idx] + ', ' + ['ㄹ', 'ㅁ', 'ㅂ'][(m.idx + 1) % 3] + ' → ' + sidesB[m.idx]);
      }
      if (sidesA.indexOf(txt) >= 0) return O('같은 삼각형 안의 변이에요! 다른 삼각형에서 <b>대응하는 변</b>을 찾아야 해요.', 'ㄱ↔ㄹ, ㄴ↔ㅁ, ㄷ↔ㅂ 순서대로 대응해요 → 변 ' + sidesA[m.idx] + '의 대응변은 ' + sidesB[m.idx]);
      return null;
    },
    s3corrangle: function (v, N, o, q) {
      var m = q.meta; if (!m) return null;
      var txt = String(o.txt), angA = ['ㄱ', 'ㄴ', 'ㄷ'], angB = ['ㄹ', 'ㅁ', 'ㅂ'];
      var bi = angB.indexOf(txt.replace(/^각\s*/, '')); var ai = angA.indexOf(txt.replace(/^각\s*/, ''));
      if (ai >= 0 && angA.indexOf(angA[m.idx]) >= 0) return O(txt + '은 같은 삼각형 ㄱㄴㄷ의 각이에요!', '각 ' + angA[m.idx] + '에 대응하는 각은 다른 삼각형의 ' + angB[m.idx] + '에 있는 각이에요 → 각 ' + angB[m.idx]);
      if (bi >= 0) return O('각 ' + angA[m.idx] + '은 꼭짓점 순서에서 ' + (m.idx + 1) + '번째예요. ' + angB[bi] + '은 ' + (bi + 1) + '번째예요.', 'ㄱ↔ㄹ, ㄴ↔ㅁ, ㄷ↔ㅂ → 각 ' + angA[m.idx] + '의 대응각은 각 ' + angB[m.idx]);
      return null;
    },
    s3corrlen: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null;
      if (v > m.x) return O('대응변의 길이는 ' + m.x + ' cm예요. 더 크게 골랐어요.', '합동인 두 도형은 대응변의 길이가 서로 같아요 → ' + m.x + ' cm');
      if (v < m.x) return O('대응변의 길이는 ' + m.x + ' cm예요. 더 작게 골랐어요.', '합동인 두 도형은 대응변의 길이가 서로 같아요 → ' + m.x + ' cm');
      return null;
    },
    s3axes: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null;
      var sh = S52_SHAPES[m.shape]; if (!sh) return null;
      var name = sh.name;
      if (v === sh.trap) {
        var msg = m.shape === 'rect' ? '직사각형은 대각선으로 접으면 꼭짓점이 빗나가요! 가로·세로 2개뿐이에요.'
          : m.shape === 'square' ? '정사각형의 대칭축은 4개예요 (가로·세로·대각선 2개).'
          : m.shape === 'rhom' ? '마름모는 대각선 2개만 대칭축이에요. 정사각형처럼 4개가 아니에요!'
          : m.shape === 'para' ? '평행사변형은 접어서 겹치는 선이 없어요 → 0개!'
          : m.shape === 'equi' ? '정삼각형은 꼭짓점마다 하나씩, 총 3개예요!'
          : '이등변삼각형은 꼭지각에서 밑변 가운데로 가는 1개뿐이에요.';
        return O(msg, name + '의 대칭축은 모두 ' + sh.axes + '개예요.');
      }
      if (v === m.ans + 1) return O('대칭축을 하나 더 셌어요.', name + '을 접어서 겹치는 선만 세면 ' + m.ans + '개예요.');
      if (v === m.ans - 1) return O('대칭축을 하나 덜 셌어요.', name + '을 여러 방향으로 접어 보면 ' + m.ans + '개예요.');
      return O('정답 ' + m.ans + '개와 달라요.', name + '을 접었을 때 완전히 포개지는 선을 세요 → ' + m.ans + '개');
    },
    s3symtype: function (v, N, o, q) {
      var m = q.meta; if (!m) return null;
      var txt = String(o.txt); if (txt === m.correct) return null;
      if (m.shape === 'kite180') return O('180° 돌려서 겹치는 건 <b>점대칭</b>이에요!', '한 점을 중심으로 180° 돌렸을 때 처음과 겹치면 점대칭도형이에요.');
      var sh = S52_SHAPES[m.shape]; if (!sh) return null;
      var why = (sh.line ? '접으면 겹치는 대칭축이 ' + sh.axes + '개 있고, ' : '어느 방향으로 접어도 겹치지 않고, ') + (sh.point ? '180° 돌려도 그대로예요.' : '180° 돌리면 겹치지 않아요.');
      return O(sh.name + '은 ' + m.correct + '이에요!', why);
    },
    s3axisrel: function (v, N, o, q) {
      var m = q.meta; if (!m) return null; var txt = String(o.txt); if (txt === m.correct) return null;
      if (txt.indexOf('평행') >= 0) return O('대응점을 이은 선분은 대칭축과 평행하지 않아요!', '대응점 두 개를 이으면 대칭축을 <b>가로질러 수직</b>으로 만나고, 대칭축이 그 선분을 반으로 나눠요.');
      if (txt.indexOf('대칭축 위') >= 0) return O('대응점이 대칭축 위에 있으면 자기 자신과 대응해요. 보통의 대응점은 대칭축 양쪽에 있어요.', '대응점을 이은 선분은 대칭축과 수직으로 만나고, 대칭축에 의해 이등분돼요.');
      if (txt.indexOf('길이가') >= 0) return O('대칭축에서 두 대응점까지의 거리는 서로 같아요!', '대칭축은 대응점을 이은 선분을 반으로 나눠요 → 두 부분의 길이가 같아요.');
      return null;
    },
    s3centerrel: function (v, N, o, q) {
      var m = q.meta; if (!m) return null; var txt = String(o.txt); if (txt === m.correct) return null;
      if (txt.indexOf('대칭축') >= 0) return O('점대칭에는 대칭축이 없어요! 기준이 되는 점이 <b>대칭의 중심</b>이에요.', '대응점을 이은 선분은 대칭의 중심을 지나고, 중심에 의해 반으로 나뉘어요.');
      if (txt.indexOf('수직') >= 0) return O('점대칭에서는 항상 수직으로 만나지 않아요. 대응점은 중심을 사이에 두고 반대편에 있어요.', '중심에서 두 대응점까지의 거리가 같아서 중심이 선분을 반으로 나눠요.');
      if (txt.indexOf('길이가') >= 0) return O('중심까지의 길이가 서로 같아요!', '중심이 선분의 한가운데 → 두 부분의 길이가 같아요.');
      return null;
    },
    s3centerlen: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null;
      if (v === m.full) return O(m.full + ' cm는 두 대응점 사이 <b>전체</b> 길이예요!', '대칭의 중심이 선분을 반으로 나눠요 → ' + m.full + ' ÷ 2 = ' + m.half + ' cm');
      if (v === m.full * 2) return O('전체 길이를 두 배나 했어요.', '중심까지의 거리는 전체의 <b>절반</b>이에요 → ' + m.half + ' cm');
      return O('정답 ' + m.half + ' cm와 달라요.', '중심까지의 거리 = (' + m.full + ' cm) ÷ 2 = ' + m.half + ' cm');
    },
    s3halflen: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null;
      if (v === m.d) return O(m.d + ' cm는 대칭축까지의 거리 <b>하나</b>예요!', '대칭축에서 다른 쪽 대응점까지도 ' + m.d + ' cm → ' + m.d + ' × 2 = ' + (m.d * 2) + ' cm');
      if (v === m.d * 2 + 1 || v === m.d * 2 - 1) return O('한 칸 어긋났어요.', m.d + ' × 2 = ' + (m.d * 2) + ' cm');
      return O('정답 ' + (m.d * 2) + ' cm와 달라요.', m.d + ' + ' + m.d + ' = ' + (m.d * 2) + ' cm');
    },
    s3halfperim: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null;
      if (v === m.hp * 2) return O('절반의 둘레를 그냥 2배 했어요! <b>대칭축 위의 변</b>까지 두 번 세게 돼요.', m.hp + ' cm에서 대칭축 위의 변 ' + m.ax + ' cm를 빼면 바깥쪽 변 ' + m.outer + ' cm! 전체 둘레 = ' + m.outer + ' × 2 = ' + m.ans + ' cm');
      if (v === m.hp * 2 - m.ax) return O('대칭축 위의 변을 한 번만 뺐어요!', '절반마다 대칭축 위의 변이 각각 있으니 두 번 빠져야 해요: (' + m.hp + ' − ' + m.ax + ') × 2 = ' + m.ans + ' cm');
      if (v === m.outer || v === m.hp - m.ax) return O('그건 <b>절반</b>의 바깥쪽 변의 합이에요!', '전체 둘레는 바깥쪽 변이 좌우로 두 번 → ' + m.outer + ' × 2 = ' + m.ans + ' cm');
      if (v === m.hp) return O('그건 절반의 둘레예요. 전체가 아니에요.', '(' + m.hp + ' − ' + m.ax + ') × 2 = ' + m.ans + ' cm');
      return O('정답 ' + m.ans + ' cm와 달라요.', '(절반의 둘레 ' + m.hp + ' − 대칭축 위의 변 ' + m.ax + ') × 2 = ' + m.ans + ' cm');
    },
    s3perimedges: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null;
      if (v === 2 * (m.outer + m.ax)) return O('대칭축 위의 변 ' + m.ax + ' cm까지 더했어요! 그 변은 도형 <b>안쪽</b>이라 겉둘레에 없어요.', '바깥쪽 변의 합 = ' + m.outer + ' cm → 전체 둘레 = ' + m.outer + ' × 2 = ' + m.ans + ' cm');
      if (v === m.outer) return O('절반의 바깥쪽 변의 합이에요! 전체는 그 <b>2배</b>예요.', m.outer + ' × 2 = ' + m.ans + ' cm');
      if (v === m.outer + m.ax) return O('그건 절반의 둘레(대칭축 위의 변 포함)예요!', '대칭축 위의 변은 빼고 바깥쪽 변만 2배 → ' + m.ans + ' cm');
      if (v === m.ans + m.ax) return O('대칭축 위의 변을 한 번 더했어요!', '겉둘레에는 바깥쪽 변만: ' + m.outer + ' × 2 = ' + m.ans + ' cm');
      return O('정답 ' + m.ans + ' cm와 달라요.', '(' + m.a + ' + ' + m.b + ' + ' + m.c + ') × 2 = ' + m.ans + ' cm');
    },
    s3coord: function (v, N, o, q) {
      var m = q.meta; if (!m) return null; var txt = String(o.txt).replace(/\s+/g, ''); if (txt === m.ansTxt.replace(/\s+/g, '')) return null;
      if (txt === m.mir.replace(/\s+/g, '')) return O('그건 <b>' + (m.which === '가로' ? '세로선 x=' + m.k : '가로선 y=' + m.k) + '</b>에 대한 대응점이에요!', m.which + '선 대칭에서는 ' + (m.which === '가로' ? 'x좌표는 그대로, y좌표만' : 'y좌표는 그대로, x좌표만') + ' 바뀌어요 → ' + m.ansTxt);
      if (txt === '(' + m.y + ',' + m.x + ')') return O('x좌표와 y좌표의 순서를 바꿨어요!', '좌표는 (가로, 세로) 순서예요 → ' + m.ansTxt);
      if (txt === '(' + m.x + ',' + m.k + ')' || txt === '(' + m.k + ',' + m.y + ')') return O('그 점은 대칭축 위에 있어요(대칭축까지의 거리를 그대로 쓴 것).', '대칭축에서 점 ㅁ까지의 거리만큼 <b>반대쪽으로</b> 옮겨요 → ' + m.ansTxt);
      return O('정답 ' + m.ansTxt + '와 달라요.', m.which + '선 ' + (m.which === '가로' ? 'y=' + m.k : 'x=' + m.k) + ' 대칭: ' + (m.which === '가로' ? 'x는 그대로 ' + m.x + ', y는 ' + m.k + '에서 ' + Math.abs(m.k - m.y) + '칸 반대' : 'y는 그대로 ' + m.y + ', x는 ' + m.k + '에서 ' + Math.abs(m.k - m.x) + '칸 반대') + ' → ' + m.ansTxt);
    },
    s3both: function (v, N, o, q) {
      var m = q.meta; if (!m) return null; var txt = String(o.txt); if (txt === m.correct) return null;
      if (txt === '평행사변형') return O('평행사변형은 <b>점대칭</b>이지만 선대칭은 아니에요!', '접으면 겹치지 않아요(선대칭 X). 180° 돌리면 똑같이 겹쳐요(점대칭 O).');
      if (txt === '이등변삼각형' || txt === '정삼각형') return O(txt + '은 <b>선대칭</b>이지만 점대칭은 아니에요!', '접으면 겹치지만(선대칭 O), 180° 돌리면 꼭짓점이 반대편으로 가서 겹치지 않아요(점대칭 X).');
      return O('정답 ' + m.correct + '와 달라요.', '선대칭이면서 점대칭인 도형: 정사각형 · 직사각형 · 마름모!');
    }
  };

  /* ============================================================
     5-2 4~6단원 오답 진단 (v5.8.1) — S52_DIAG 에 이어 붙임
     ============================================================ */
  function dgDecMul(o, m) {
    if (!m) return null;
    var p = dParse(o.txt); if (!p) return null;
    var P = m.a * m.b, D = m.ad + m.bd;
    var aT = dTxt(m.a, m.ad), bT = dTxt(m.b, m.bd), ansT = dTxt(P, D), unit = m.unit || '';
    if (dIs(p, P, D)) return null;
    var ctx = m.ctx ? ('(' + m.ctx + ') ') : '';
    var ansV = ansT + unit;
    var full = ctx + m.a + ' × ' + m.b + ' = ' + P + ' → 소수점을 ' + D + '칸 왼쪽으로 → ' + ansV;
    if (dIs(p, P, D + 1)) return O('소수점을 한 자리 <b>더 왼쪽으로</b> 옮겼어요! (' + ansT + unit + '의 10분의 1)', '소수 자리 수는 ' + m.ad + ' + ' + m.bd + ' = ' + D + '자리예요. ' + full);
    if (D >= 1 && (dIs(p, P, D - 1) || dIs(p, P * 10, D))) return O('소수점을 한 자리 <b>덜 옮겼어요</b> (자연수처럼 계산했어요).', full);
    var sumM = m.a * Math.pow(10, m.bd) + m.b * Math.pow(10, m.ad);
    if (dIs(p, sumM, D)) return O('곱하지 않고 <b>더했어요</b>!', '곱셈은 ' + aT + ' × ' + bT + ' → ' + full);
    if (dIs(p, P + m.b, D) || dIs(p, P - m.b, D) || dIs(p, P + m.a, D) || dIs(p, P - m.a, D)) return O('자연수 곱셈 ' + m.a + ' × ' + m.b + ' = ' + P + '에서 한 번 어긋났어요.', '다시 곱해 보고 소수점을 ' + D + '칸 옮겨요: ' + full);
    return O('정답 ' + ansV + '과 소수점 위치나 값이 달라요.', full);
  }

  var S52_DIAG_456 = {
    /* ================= 4단원 · 소수의 곱셈 ================= */
    u4decxn: function (v, N, o, q) { return dgDecMul(o, q.meta); },
    u4natxdec: function (v, N, o, q) { return dgDecMul(o, q.meta); },
    u4decxd: function (v, N, o, q) { return dgDecMul(o, q.meta); },
    u4decxnatp: function (v, N, o, q) { return dgDecMul(o, q.meta); },
    u4decxdecp: function (v, N, o, q) { return dgDecMul(o, q.meta); },
    u4area: function (v, N, o, q) { return dgDecMul(o, q.meta); },
    u4pow10: function (v, N, o, q) {
      var m = q.meta; if (!m) return null; var p = dParse(o.txt); if (!p) return null;
      var ansT = dTxt(m.ansM, m.ansD), aT = dTxt(m.a, m.ad), kS = comma(m.k);
      if (dEqP(p, { m: m.ansM, d: m.ansD })) return null;
      if (dIs(p, m.a, m.ad + m.kd)) return O('소수점을 <b>왼쪽</b>으로 옮겼어요! (÷ ' + kS + '할 때와 같아요)', '× ' + kS + '는 ' + kS + '배 <b>커지는</b> 것이니 소수점을 오른쪽으로 ' + m.kd + '칸 → ' + ansT);
      if (dEqP(p, { m: m.ansM, d: m.ansD + 1 })) return O('소수점을 한 칸 <b>더 왼쪽</b>으로 옮겼어요!', aT + ' × ' + kS + ' → 소수점을 오른쪽으로 ' + m.kd + '칸 → ' + ansT);
      if (dEqP(p, { m: m.ansM * 10, d: m.ansD })) return O('소수점을 한 칸 <b>덜</b> 옮겼어요!', aT + ' × ' + kS + ' → 소수점을 오른쪽으로 ' + m.kd + '칸 → ' + ansT);
      return O('정답 ' + ansT + '과 달라요.', '× ' + kS + ' → 소수점을 오른쪽으로 ' + m.kd + '칸 옮겨요: ' + aT + ' → ' + ansT);
    },
    u4compare: function (v, N, o, q) {
      var m = q.meta; if (!m) return null; var txt = String(o.txt); if (txt === m.ansTxt) return null;
      var ch = null, i; for (i = 0; i < m.list.length; i++) if (m.AT + ' × ' + m.list[i].txt === txt) ch = m.list[i];
      if (!ch) return null;
      var hint = '곱하는 수를 크기순으로: ' + m.orderTxt + ' → 가장 ' + (m.ask === 'max' ? '큰' : '작은') + ' 식은 ' + m.ansTxt;
      var one = { m: 1, d: 0 }, cmp1 = dCmpP({ m: ch.m, d: ch.d }, one);
      if (cmp1 < 0) return O('1보다 작은 수 ' + ch.txt + '를 곱하면 ' + m.AT + '보다 <b>작아져요</b>!', hint);
      if (cmp1 === 0) return O('1을 곱하면 ' + m.AT + ' <b>그대로</b>예요.', hint);
      if (m.ask === 'max') return O('곱하는 수 ' + ch.txt + '보다 ' + m.best.txt + josa(m.best.txt, '이/가') + ' 더 커요!', '같은 수 ' + m.AT + '에 곱하니까 곱하는 수가 클수록 결과도 커져요. ' + hint);
      return O('곱하는 수 ' + ch.txt + '보다 ' + m.best.txt + josa(m.best.txt, '이/가') + ' 더 작아요!', '같은 수 ' + m.AT + '에 곱하니까 곱하는 수가 작을수록 결과도 작아져요. ' + hint);
    },
    u4dotshift: function (v, N, o, q) {
      var m = q.meta; if (!m) return null; var p = dParse(o.txt); if (!p) return null;
      var ansT = dTxt(m.P, m.D), P = m.P, D = m.D;
      if (dIs(p, P, D)) return null;
      var aT = dTxt(m.A, m.d1), bT = dTxt(m.B, m.d2);
      var hint = aT + '는 소수 ' + m.d1 + '자리, ' + bT + '는 소수 ' + m.d2 + '자리 → ' + m.d1 + ' + ' + m.d2 + ' = ' + D + '칸 왼쪽으로 → ' + ansT;
      if (dIs(p, P, 0)) return O('자연수 곱 ' + m.A + ' × ' + m.B + ' = ' + P + ' 그대로 답했어요!', hint);
      if (dIs(p, P, D + 1)) return O('소수점을 한 칸 <b>더 왼쪽</b>으로 옮겼어요!', hint);
      if (D >= 1 && dIs(p, P, D - 1)) return O('소수점을 한 칸 <b>덜</b> 옮겼어요!', hint);
      if (dIs(p, P, D + 2)) return O('소수점을 두 칸 더 왼쪽으로 옮겼어요.', hint);
      return O('정답 ' + ansT + '과 달라요.', hint);
    },
    u4missfac: function (v, N, o, q) {
      var m = q.meta; if (!m) return null; if (!isFinite(v)) return null;
      var bT = dTxt(m.m, m.md), pT = dTxt(m.P, m.D), k = m.k;
      if (v === k) return null;
      if (v === m.P) return O('곱한 결과 ' + pT + '를 그대로 답했어요. 곱하기 전 수를 찾아야 해요!', '□ = ' + pT + ' ÷ ' + bT + ' → 소수점을 빼고 ' + m.P + ' ÷ ' + m.m + ' = ' + k);
      if (v === k * 10) return O('10배 큰 수를 골랐어요. 소수점 위치를 확인해요.', k + ' × ' + bT + ' = ' + pT + ' ✓');
      if (v === m.P - m.m) return O('곱하는 대신 <b>뺐어요</b>! 곱셈을 거꾸로 할 때는 나눗셈이에요.', m.P + ' ÷ ' + m.m + ' = ' + k);
      if (Math.abs(v - k) === 1 || Math.abs(v - k) === 2) return O('계산이 한 번 어긋났어요.', k + ' × ' + bT + ' = ' + pT + '인지 확인해요.');
      return O('정답 ' + k + '과 달라요.', '□ × ' + bT + ' = ' + pT + ' → □ = ' + m.P + ' ÷ ' + m.m + ' = ' + k);
    },
    u4three: function (v, N, o, q) {
      var m = q.meta; if (!m) return null; var p = dParse(o.txt); if (!p) return null;
      var P = m.P, D = m.D, P1 = m.P1, D1 = m.D1, ansT = dTxt(P, D), oneT = dTxt(P1, D1), cT = dTxt(m.c, m.cd);
      if (dIs(p, P, D)) return null;
      var hint = '두 수씩 차례대로: ' + oneT + ' × ' + cT + ' = ' + ansT;
      if (dIs(p, P1, D1)) return O('두 수만 곱하고 멈췄어요! ' + cT + josa(cT, '도/도') + ' 곱해야 해요.', hint);
      if (dIs(p, P, D + 1)) return O('소수점을 한 칸 더 왼쪽으로 옮겼어요!', '소수 자리 수 ' + D1 + ' + ' + m.cd + ' = ' + D + '칸 → ' + ansT);
      if (D >= 1 && dIs(p, P, D - 1)) return O('소수점을 한 칸 덜 옮겼어요!', '소수 자리 수 ' + D + '칸 → ' + ansT);
      return O('정답 ' + ansT + '과 달라요.', hint);
    },
    u4siderev: function (v, N, o, q) {
      var m = q.meta; if (!m) return null; if (!isFinite(v)) return null;
      var aT = dTxt(m.m, 1), areaT = dTxt(m.P, 1), k = m.k;
      if (v === k) return null;
      if (v === m.P) return O(m.P + '은 ' + aT + ' × □에서 소수점을 뺀 값이에요. 소수점을 빼고 ' + m.P + ' ÷ ' + m.m + ' = ' + k + '!', '확인: ' + aT + ' × ' + k + ' = ' + areaT);
      if (v === k * 10) return O('10배 큰 수를 골랐어요.', '확인: ' + aT + ' × ' + k + ' = ' + areaT);
      if (Math.abs(v - k) === 1 || Math.abs(v - k) === 2) return O('한 번 더 확인해요.', aT + ' × ' + k + ' = ' + areaT + ' ✓');
      return O('정답 ' + k + ' cm와 달라요.', '세로 = 넓이 ÷ 가로 → ' + areaT + ' ÷ ' + aT + ' → ' + m.P + ' ÷ ' + m.m + ' = ' + k);
    },

    /* ================= 5단원 · 직육면체와 정육면체 ================= */
    u5count: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null; var ask = m.ask;
      if (v === m.ans) return null;
      if (ask === '면') { if (v === 12) return O('12개는 <b>모서리</b>의 수예요!', '면은 입체도형을 둘러싼 평평한 부분: 위·아래·앞·뒤·왼쪽·오른쪽 → 6개'); if (v === 8) return O('8개는 <b>꼭짓점</b>의 수예요!', '면은 평평한 부분 → 6개'); return O('면은 6개예요.', '위·아래, 앞·뒤, 왼쪽·오른쪽 → 6개'); }
      if (ask === '모서리') { if (v === 6) return O('6개는 <b>면</b>의 수예요!', '모서리는 두 면이 만나는 선: 가로 4 + 세로 4 + 높이 4 = 12개'); if (v === 8) return O('8개는 <b>꼭짓점</b>의 수예요!', '모서리는 선 → 12개'); return O('모서리는 12개예요.', '가로 4 + 세로 4 + 높이 4 = 12개'); }
      if (v === 6) return O('6개는 <b>면</b>의 수예요!', '꼭짓점은 모서리가 만나는 점: 위 4개 + 아래 4개 = 8개');
      if (v === 12) return O('12개는 <b>모서리</b>의 수예요!', '꼭짓점은 점 → 8개');
      return O('꼭짓점은 8개예요.', '위 4개 + 아래 4개 = 8개');
    },
    u5meet: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null; if (v === m.ans) return null;
      var hint = m.ans === 3 ? '한 꼭짓점에 면 3개·모서리 3개가 모여요.' : '한 면은 직사각형이라 꼭짓점 4개, 모서리 4개예요.';
      if (v === 4 || v === 3) return O((v === 4 ? '4개는 <b>한 면</b>에 있는 수예요.' : '3개는 <b>한 꼭짓점</b>에 모이는 수예요.'), hint);
      return O('정답 ' + m.ans + '개와 달라요.', hint);
    },
    u5facepair: function (v, N, o, q) {
      var m = q.meta; if (!m) return null; var txt = String(o.txt); if (txt === m.ansTxt || v === m.ans) return null;
      if (m.t === 'pairs') {
        if (v === 6) return O('6은 <b>면</b>의 수예요! 마주 보는 면끼리 2개씩 짝지어요.', '위↔아래, 앞↔뒤, 왼쪽↔오른쪽 → 3쌍');
        if (v === 2) return O('2쌍이 아니라 3쌍이에요.', '6개의 면이 2개씩 3쌍으로 짝을 이뤄요.');
        return O('합동인 면은 3쌍이에요.', '위↔아래, 앞↔뒤, 왼쪽↔오른쪽 → 3쌍');
      }
      if (m.t === 'cubeFace') {
        if (v === 3) return O('3은 직육면체에서 합동인 면의 <b>쌍 수</b>예요!', '정육면체는 6개의 면이 모두 합동인 정사각형이에요 → 6개');
        if (v === 8) return O('8은 <b>꼭짓점</b>의 수예요.', '정육면체의 면은 모두 6개이고 서로 합동이에요.');
        return O('정육면체는 면 6개가 모두 합동이에요.', '모든 면이 합동인 정사각형 → 6개');
      }
      if (txt === '항상 수직이다') return O('마주 보는 면은 서로 만나지 않아요. 만나지 않으면 수직이 아니에요!', '마주 보는 면은 평행하고 모양·크기가 같아서 합동이에요.');
      if (txt === '모양이 다르다' || txt === '크기가 다르다') return O('마주 보는 두 면은 모양도 크기도 똑같아요!', '포개어지는 두 면은 서로 합동이에요.');
      return O('마주 보는 면은 서로 합동이에요.', '위↔아래, 앞↔뒤, 왼쪽↔오른쪽 면은 서로 합동이에요.');
    },
    u5shape: function (v, N, o, q) {
      var m = q.meta; if (!m) return null; var txt = String(o.txt); if (txt === m.ansTxt) return null;
      if (m.t === 'find') {
        if (txt === '직육면체') return O('직육면체는 마주 보는 면끼리만 합동이에요. 면 6개가 <b>모두</b> 합동인 정사각형이면 정육면체!', '정육면체의 모든 면은 합동인 정사각형이에요.');
        if (txt === '원기둥') return O('원기둥은 둥근 면(굽은 면)이 있어요.', '면이 모두 정사각형 6개로 둘러싸인 도형 → 정육면체');
        if (txt === '삼각기둥') return O('삼각기둥은 면이 5개예요.', '면 6개가 모두 합동인 정사각형 → 정육면체');
      } else {
        if (txt === '모서리의 길이가 모두 같다') return O('모서리 길이가 모두 같은 것은 <b>정육면체만</b>의 특징이에요.', '직육면체와 정육면체 모두 면 6개, 모서리 12개, 꼭짓점 8개예요.');
        if (txt === '면이 모두 정사각형이다') return O('면이 모두 정사각형인 것은 <b>정육면체만</b>의 특징이에요.', '공통점은 면이 6개라는 것!');
        if (txt === '꼭짓점이 12개이다') return O('꼭짓점은 <b>8개</b>예요! 12개는 모서리의 수예요.', '면 6개 · 모서리 12개 · 꼭짓점 8개가 공통점!');
      }
      return O('정답 ' + m.ansTxt + '와 달라요.', '직육면체와 정육면체의 성질을 하나씩 따져 봐요.');
    },
    u5edgesum: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null; if (v === m.sum) return null;
      var hint = m.shape === 'cube' ? '정육면체는 길이가 같은 모서리가 12개 → ' + m.e + ' × 12 = ' + m.sum + ' cm' : '(' + m.w + ' + ' + m.d + ' + ' + m.h + ') × 4 = ' + m.per + ' × 4 = ' + m.sum + ' cm';
      if (m.shape === 'cuboid') {
        if (v === m.per) return O('한 묶음(가로 + 세로 + 높이)만 구했어요! ×4를 빠뜨렸어요.', '가로·세로·높이 모서리가 각각 4개씩 → ' + hint);
        if (v === 2 * m.per) return O('2배만 했어요. 모서리는 4묶음이에요.', hint);
        if (v === m.w * m.d * m.h) return O('그건 <b>부피</b>(가로 × 세로 × 높이)예요! 문제는 모든 모서리 길이의 합이에요.', hint);
        if (Math.abs(v - m.sum) === 4 || Math.abs(v - m.sum) === 8) return O('계산이 한 번 어긋났어요.', hint);
        return O('정답 ' + m.sum + ' cm와 달라요.', hint);
      }
      if (v === m.e * 6) return O('6은 <b>면</b>의 수예요! 모서리는 12개!', hint);
      if (v === m.e * 4) return O('직육면체처럼 ×4를 했어요. 정육면체는 모서리가 12개!', hint);
      if (v === m.e * 8) return O('8은 <b>꼭짓점</b>의 수예요! 모서리는 12개!', hint);
      return O('정답 ' + m.sum + ' cm와 달라요.', hint);
    },
    u5missedge: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null; if (v === m.h) return null;
      var hint = '(' + m.w + ' + ' + m.d + ' + ' + m.h + ') × 4 = ' + m.S + ' cm이므로 ' + m.S + ' ÷ 4 = ' + m.per + ', ' + m.per + ' − ' + m.w + ' − ' + m.d + ' = ' + m.h + ' cm';
      if (v === m.per - m.w) return O('세로를 빼는 것을 잊었어요! ' + m.per + ' − ' + m.w + ' = ' + (m.d + m.h) + '는 세로 + 높이예요.', hint);
      if (v === m.per - m.d) return O('가로를 빼는 것을 잊었어요! ' + m.per + ' − ' + m.d + ' = ' + (m.w + m.h) + '는 가로 + 높이예요.', hint);
      if (v === m.S - m.w - m.d) return O('모서리 합 ' + m.S + '에서 바로 뺐어요. 먼저 ÷ 4를 해서 한 묶음의 길이를 구해요.', hint);
      if (Math.abs(v - m.h) === 1) return O('계산이 한 번 어긋났어요.', hint);
      return O('정답 ' + m.h + ' cm와 달라요.', hint);
    },
    u5net: function (v, N, o, q) {
      var m = q.meta; if (!m) return null; var lab = String(o.txt); if (lab === m.ansLab) return null;
      var e = null, i; for (i = 0; i < m.all.length; i++) if (m.all[i].lab === lab) e = m.all[i];
      if (!e) return null;
      if (m.askValid && !e.valid) return O('"' + lab + '" 모양은 전개도가 될 수 없어요. ' + e.why, '전개도는 접었을 때 6개의 면이 겹치지 않고 모두 덮여야 해요. 정답은 "' + m.ansLab + '"!');
      if (!m.askValid && e.valid) return O('"' + lab + '" 모양은 접으면 직육면체가 되는 전개도예요!', '접었을 때 면이 겹치거나 빈 곳이 생기는 모양을 골라야 해요. 정답은 "' + m.ansLab + '"!');
      return O('정답 "' + m.ansLab + '"와 달라요.', '전개도는 접었을 때 면이 겹치지 않고 빈틈없이 덮어야 해요.');
    },
    u5netopp: function (v, N, o, q) {
      var m = q.meta; if (!m) return null; var f = String(o.txt); if (f === m.ans) return null;
      var hint = '네 칸 줄에서 한 칸 건너뛴 면끼리 마주 봐요: 나↔라, 다↔마 / 양쪽 날개: 가↔바 → 면 ' + m.askFace + josa(m.askFace, '과/와') + ' 마주 보는 면은 ' + m.ans;
      if (f === m.askFace) return O('그건 문제에서 고른 면 자신이에요!', hint);
      return O('면 ' + f + josa(f, '은/는') + ' 면 ' + m.askFace + josa(m.askFace, '과/와') + ' 이웃한 면이에요. 접으면 만나서 <b>수직</b>이 돼요!', hint);
    },
    u5parallel: function (v, N, o, q) {
      var m = q.meta; if (!m) return null;
      if (m.t === 'parallelFace') {
        var txt = String(o.txt); if (txt === m.ansTxt) return null;
        return O(txt + josa(txt, '은/는') + ' 윗면과 만나면서 <b>수직</b>으로 만나요! 평행은 만나지 않아야 해요.', '윗면의 반대쪽에 있는 면은 아랫면 하나예요.');
      }
      if (!isFinite(v) || v === m.ans) return null;
      if (v === 1) return O('1개는 윗면과 <b>평행한</b> 면(아랫면)의 수예요!', '윗면과 수직인 면: 앞면·뒷면·왼쪽 면·오른쪽 면 → 4개');
      if (v === 6) return O('자기 자신(윗면)은 수직이 아니에요. 네 옆면만 세요.', '앞·뒤·왼쪽·오른쪽 → 4개');
      return O('정답 4개와 달라요.', '윗면과 직각으로 만나는 네 옆면 → 4개');
    },
    u5cubeedge: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null; if (v === m.e) return null;
      var hint = m.S + ' ÷ 12 = ' + m.e + ' cm (정육면체의 모서리는 12개)';
      if (v === m.S / 4) return O('÷4는 직육면체의 한 묶음처럼 계산한 거예요. 정육면체의 모서리는 <b>12개</b>!', hint);
      if (v === m.S / 6) return O('÷6은 면의 수로 나눈 거예요. 모서리는 12개!', hint);
      if (v === Math.round(m.S / 8)) return O('÷8은 꼭짓점의 수로 나눈 거예요!', hint);
      return O('정답 ' + m.e + ' cm와 달라요.', hint);
    },
    u5relcount: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null; if (v === m.ans) return null;
      var hint = m.t === 'paraEdge' ? '같은 방향 모서리 4개 중 자기 자신을 빼면 3개!' : m.t === 'paraFace' ? '한 면과 마주 보는 반대쪽 면 1개!' : '한 면의 네 변을 따라 만나는 면 4개!';
      if (m.t === 'paraEdge') {
        if (v === 4) return O('자기 자신을 포함해 4개로 셌어요. 평행한 <b>다른</b> 모서리는 3개!', hint);
        if (v === 8) return O('8은 꼭짓점의 수예요.', hint);
      }
      if (m.t === 'paraFace') {
        if (v === 4) return O('4개는 한 면과 <b>수직인</b> 면의 수예요!', hint);
        if (v === 3) return O('3은 한 꼭짓점에 모이는 면의 수예요.', hint);
      }
      if (m.t === 'perpFace') {
        if (v === 1) return O('1개는 한 면과 <b>평행한</b> 면의 수예요!', hint);
        if (v === 3) return O('3은 한 꼭짓점에 모이는 면의 수예요.', hint);
        if (v === 6) return O('자기 자신은 빼고 세요.', hint);
      }
      return O('정답 ' + m.ans + '개와 달라요.', hint);
    },
    u5hidden: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null; if (v === m.ans) return null;
      if (m.ask === 'hidden') return O('가려진 모서리는 뒤쪽 아래에 모인 <b>3개</b>예요.', '모서리 12개 = 겨냥도에 그리는 9개 + 그리지 않는 3개');
      if (v === 12) return O('12개는 모든 모서리예요. 겨냥도에는 <b>보이는 모서리만</b> 그려요.', '보이는 모서리 9개 + 가려진 모서리 3개 = 12개');
      if (v === 6) return O('6은 면의 수예요! 보이는 모서리는 9개!', '보이는 모서리 9개 + 가려진 모서리 3개 = 12개');
      return O('정답 ' + m.ans + '개와 달라요.', '보이는 모서리 9개, 가려진 모서리 3개 → 9 + 3 = 12개');
    },
    u5edgecmp: function (v, N, o, q) {
      var m = q.meta; if (!m) return null; var txt = String(o.txt); if (txt === m.ansTxt) return null;
      var calc = '정육면체: ' + m.e + ' × 12 = ' + m.S1 + ' cm / 직육면체: (' + m.w + ' + ' + m.d + ' + ' + m.h + ') × 4 = ' + m.S2 + ' cm';
      if (txt === '같다') return O('두 합이 같지 않아요! ' + calc, '더 큰 것은 ' + m.ansTxt + '!');
      if (txt === '알 수 없다') return O('두 도형의 모든 모서리 길이의 합을 각각 구할 수 있어요.', calc);
      return O('정답은 ' + m.ansTxt + '예요. ' + calc, '정육면체는 × 12, 직육면체는 (가로 + 세로 + 높이) × 4로 구해 비교해요.');
    },

    /* ================= 6단원 · 평균과 가능성 ================= */
    u6mean: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null;
      var meanV = m.mean10 / 10, meanT = dTxt(m.mean10, 1);
      if (Math.abs(v - meanV) < 1e-9) return null;
      var hint = m.nums.join(' + ') + ' = ' + m.sum + ' → ' + m.sum + ' ÷ ' + m.n + ' = ' + meanT;
      if (Math.abs(v - m.sum) < 1e-9) return O('모두 더한 값(합) ' + m.sum + '에서 멈췄어요! 평균 = 합 ÷ 개수', hint);
      if ((m.n - 1) > 0 && m.sum % (m.n - 1) === 0 && Math.abs(v - m.sum / (m.n - 1)) < 1e-9) return O('개수를 하나 적게 나눴어요! 수는 ' + m.n + '개예요.', hint);
      if (Math.abs(v - meanV) === 1 || Math.abs(v - meanV) === 2) return O('나눗셈이 한 번 어긋났어요.', hint);
      return O('정답 ' + meanT + '과 달라요.', hint);
    },
    u6missing: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null; if (v === m.ans) return null;
      var hint = '전체 합 = 평균 ' + m.mean + ' × ' + m.n + '개 = ' + m.total + ' → ' + m.total + ' − ' + m.sum + ' = ' + m.ans;
      if (v === m.total) return O('전체 합 ' + m.total + '을 그대로 답했어요! 전체 합에서 주어진 수들의 합 ' + m.sum + '을 빼야 해요.', hint);
      if (v === m.sum) return O('주어진 수들의 합 ' + m.sum + '이에요. 전체 합에서 빼야 빠진 수가 나와요.', hint);
      if (v === m.mean) return O('평균 ' + m.mean + '을 그대로 답했어요. 평균 × 개수로 전체 합부터 구해요.', hint);
      if (Math.abs(v - m.ans) <= 2) return O('뺄셈이 한 번 어긋났어요.', hint);
      return O('정답 ' + m.ans + '과 달라요.', hint);
    },
    u6prob: function (v, N, o, q) {
      var m = q.meta; if (!m) return null; var lv = U6_LEVELS.indexOf(String(o.txt)); if (lv < 0 || lv === m.level) return null;
      var head;
      if (lv === 4) head = '‘확실하다’는 <b>반드시</b> 일어날 때만 써요.';
      else if (lv === 0) head = '‘불가능하다’는 <b>절대로</b> 일어나지 않을 때만 써요.';
      else if (lv === 2) head = '‘반반이다’는 두 경우의 수가 <b>똑같을</b> 때예요.';
      else if (lv === 3) head = '‘일 것 같다’는 반(절반)이 넘을 때예요.';
      else head = '‘아닐 것 같다’는 반(절반)보다 작을 때예요.';
      return O(head + ' ' + m.why, '5단계: 불가능 · 아닐 것 같다 · 반반이다 · 일 것 같다 · 확실 → 정답은 ‘' + U6_LEVELS[m.level] + '’');
    },
    u6probcmp: function (v, N, o, q) {
      var m = q.meta; if (!m) return null; var t = String(o.txt); if (t === m.ansTxt) return null;
      var why = m.type === 'same' ? ('두 주머니 모두 전체 ' + m.ta + '개로 같아요. 빨간 공이 더 많은 쪽이 가능성이 커요: 가 ' + m.ra + '개, 나 ' + m.rb + '개 → ' + m.ansTxt + '!')
        : ('가: ' + m.ta + '개 중 빨간 공 ' + m.ra + '개 → 반보다 ' + (m.ra * 2 > m.ta ? '많아요' : m.ra * 2 === m.ta ? '반반이에요' : '적어요') + ' / 나: ' + m.tb + '개 중 빨간 공 ' + m.rb + '개 → 반보다 ' + (m.rb * 2 > m.tb ? '많아요' : m.rb * 2 === m.tb ? '반반이에요' : '적어요'));
      if (t === '같다') return O('두 주머니의 빨간 공이 나올 가능성은 <b>같지 않아요</b>.', why);
      if (t === '알 수 없다') return O('공의 수를 세어 보면 가능성을 비교할 수 있어요.', why);
      return O('가 주머니: 빨간 공 ' + m.ra + '개 / 전체 ' + m.ta + '개, 나 주머니: 빨간 공 ' + m.rb + '개 / 전체 ' + m.tb + '개 → 가능성이 더 큰 쪽은 ' + m.ansTxt + '!', why);
    },
    u6target: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null; if (v === m.ans) return null;
      var hint = '목표 전체 합 = ' + m.target + ' × ' + (m.n + 1) + ' = ' + m.total + ' → ' + m.total + ' − ' + m.cur + ' = ' + m.ans + m.unit;
      if (v === m.total) return O('목표로 하는 <b>전체 합</b> ' + m.total + m.unit + '이에요. 거기서 지금까지의 합 ' + m.cur + m.unit + '을 빼야 새 경기 점수가 나와요.', hint);
      if (v === m.cur) return O('지금까지 ' + m.n + '경기의 <b>합</b> ' + m.cur + m.unit + '이에요.', hint);
      if (v === m.target) return O('목표 <b>평균</b> ' + m.target + m.unit + '을 그대로 답했어요. 평균 × 경기 수로 전체 합부터 구해요.', hint);
      if (Math.abs(v - m.ans) <= 2) return O('뺄셈이 한 번 어긋났어요.', hint);
      return O('정답 ' + m.ans + m.unit + '와 달라요.', hint);
    },
    u6total: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null;
      var meanT = dTxt(m.m10, 1), totalT = dTxt(m.total10, 1), meanV = m.m10 / 10;
      if (Math.abs(v - m.total10 / 10) < 1e-9) return null;
      var hint = '전체 합 = 평균 × 사람 수 = ' + meanT + ' × ' + m.n + ' = ' + totalT + m.unit;
      if (Math.abs(v - meanV) < 1e-9) return O('평균 ' + meanT + m.unit + '은 <b>한 사람 몫</b>이에요. ' + m.n + '명 전체는 곱해야 해요!', hint);
      if (Math.abs(v - meanV / m.n) < 0.011) return O('평균을 다시 ' + m.n + '으로 나눴어요. 전체 합은 <b>곱하기</b>!', hint);
      return O('정답 ' + totalT + m.unit + '와 달라요.', hint);
    },
    u6teams: function (v, N, o, q) {
      var m = q.meta; if (!m || !isFinite(v)) return null;
      var ansT = dTxt(m.ans10, 1), avg2 = (m.m1 + m.m2) / 2;
      if (Math.abs(v - m.ans10 / 10) < 1e-9) return null;
      var hint = '전체 합 ' + m.s1 + ' + ' + m.s2 + ' = ' + m.tot + '점 ÷ 전체 인원 ' + m.cnt + '명 = ' + ansT + '점';
      if (Math.abs(v - avg2) < 1e-9) return O('(' + m.m1 + ' + ' + m.m2 + ') ÷ 2 = ' + avg2 + '점은 두 팀의 <b>인원이 다를 때</b> 틀려요!', hint);
      if (Math.abs(v - m.tot) < 1e-9) return O('전체 합 ' + m.tot + '점을 그대로 답했어요. 전체 인원 ' + m.cnt + '명으로 나눠야 해요.', hint);
      return O('정답 ' + ansT + '점과 달라요.', hint);
    },
    u6probmost: function (v, N, o, q) {
      var m = q.meta; if (!m) return null; var txt = String(o.txt); if (txt === m.best) return null;
      var ch = null, be = null, i; for (i = 0; i < m.events.length; i++) { if (m.events[i].txt === txt) ch = m.events[i]; if (m.events[i].txt === m.best) be = m.events[i]; }
      if (!ch || !be) return null;
      var cmp = ch.num * be.den - be.num * ch.den;
      var say = '“‘' + ch.txt + '’는 ' + ch.den + '가지 중 ' + ch.num + '가지, ‘' + be.txt + '’는 ' + be.den + '가지 중 ' + be.num + '가지예요.';
      if (m.ask === 'max') return O(say + ' 고른 쪽이 정답보다 <b>작아요</b>!', '전체 경우 수가 다르면 함께 비교해요. 반반(절반)보다 큰지 작은지로 나눠 보면 찾기 쉬워요 → ' + m.best);
      return O(say + ' 고른 쪽이 정답보다 <b>커요</b>!', '전체 경우 수가 다르면 함께 비교해요. 반반(절반)보다 큰지 작은지로 나눠 보면 찾기 쉬워요 → ' + m.best);
    }
  };
  Object.keys(S52_DIAG_456).forEach(function (k) { S52_DIAG[k] = S52_DIAG_456[k]; });

  /* ============================================================
     5-2 쉬운 풀이 (EaglesEasy 확장: window.EAGLES_52.easy)
     builder(q, meta, ansText) → HTML (.sol-step > .sol-easy / .sol-pic / sol-why / sol-trap / sol-final)
     ============================================================ */
  var EZ_NO = ['①', '②', '③', '④', '⑤', '⑥', '⑦'];
  function ezPack(steps, pic, why, trap, fin) {
    var h = '';
    var idx = 0;
    for (var i = 0; i < steps.length; i++) {
      var s = steps[i]; if (!s) continue;
      h += '<div class="sol-step"><div class="sol-step-h">' + EZ_NO[idx++] + ' ' + s[0] + '</div><div class="sol-easy">' + s[1] + '</div>' + (s[2] ? '<div class="sol-pic">' + s[2] + '</div>' : '') + '</div>';
    }
    if (pic) h += '<div class="sol-pic">' + pic + '</div>';
    return h + '<div class="sol-why">💡 왜 그럴까요? ' + why + '</div><div class="sol-trap">🚨 실수 포인트: ' + trap + '</div><div class="sol-final">정답: ' + fin + '</div>';
  }
  function ezBar(n, d, cls, label) {
    var full = Math.max(1, Math.ceil(n / d)), h = '';
    for (var k = 0; k < full; k++) {
      var c = Math.min(d, n - k * d);
      if (d <= 24) { var cells = ''; for (var i = 0; i < d; i++) cells += '<i class="' + (i < c ? (cls || 'on') : '') + '"></i>'; h += '<span class="ez-bar">' + cells + '</span>'; }
      else h += '<span class="ez-bar"><i class="' + (cls || 'on') + '" style="flex:' + c + '"></i><i style="flex:' + (d - c) + '"></i></span>';
    }
    return '<div class="ez-line bar">' + (label ? '<span class="ez-name">' + label + '</span>' : '') + '<span class="ez-bars">' + h + '</span></div>';
  }
  function ezBoxes(count, text, cls) {
    var h = ''; for (var i = 0; i < count; i++) h += '<span class="ez-box' + (cls ? ' ' + cls : '') + '">' + text + '</span>';
    return '<div class="ez-row">' + h + '</div>';
  }
  function ezChips(name, list, on, best) {
    return '<div class="ez-line"><span class="ez-name">' + name + '</span>' + list.map(function (v) { return '<span class="ez-chip' + (v === best ? ' best' : (on && on(v) ? ' on' : '')) + '">' + v + '</span>'; }).join('') + '</div>';
  }
  function ezFracGrid(a, b, c, d) {
    var h = '<div class="s52-egrid" style="grid-template-columns:repeat(' + b + ',1fr)">';
    for (var r = 0; r < d; r++) for (var col = 0; col < b; col++) { var inX = col < a, inY = r < c; h += '<i class="' + (inX && inY ? 'both' : inX ? 'x' : inY ? 'y' : '') + '"></i>'; }
    h += '</div>';
    return '<div class="ez-row" style="align-items:center;gap:10px">' + h + '<div class="cap">가로 ' + a + '/' + b + ' × 세로 ' + c + '/' + d + '<br>겹친 칸 ' + (a * c) + '개 / 전체 ' + (b * d) + '칸</div></div>';
  }
  function rangeLine(a, b, lowWord, highWord, c) {
    var from = Math.max(0, a - 2), to = b + 2; var labels = [a, b];
    var marks = [{ v: a, kind: lowWord === '초과' ? 'open' : 'solid', color: '#2563eb' }, { v: b, kind: highWord === '미만' ? 'open' : 'solid', color: '#2563eb' }];
    if (c != null) marks.push({ v: c, kind: 'arrow', color: '#ff6a00' });
    return numberLineSVG(from, to, 1, labels, marks, { aria: a + '과 ' + b + ' 범위 수직선' });
  }
  var EZ_SHAPE_PTS = {
    equi: [[120, 18], [28, 150], [212, 150]], isos: [[120, 14], [64, 150], [176, 150]],
    square: [[62, 22], [178, 22], [178, 138], [62, 138]], rect: [[28, 40], [212, 40], [212, 122], [28, 122]],
    rhom: [[120, 14], [204, 80], [120, 146], [36, 80]], para: [[66, 32], [224, 32], [174, 130], [16, 130]]
  };
  function axesSVG(key) {
    var pts = EZ_SHAPE_PTS[key] || EZ_SHAPE_PTS.equi; var L = [];
    if (key === 'equi') { [0, 1, 2].forEach(function (i) { var p = pts[i], q = pts[(i + 1) % 3], r = pts[(i + 2) % 3]; L.push([p[0], p[1], (q[0] + r[0]) / 2, (q[1] + r[1]) / 2]); }); }
    else if (key === 'isos') L.push([120, 14, 120, 150]);
    else if (key === 'square') L.push([62, 80, 178, 80], [120, 22, 120, 138], [62, 22, 178, 138], [178, 22, 62, 138]);
    else if (key === 'rect') L.push([28, 81, 212, 81], [120, 40, 120, 122]);
    else if (key === 'rhom') L.push([120, 14, 120, 146], [36, 80, 204, 80]);
    var s = '<svg class="r4-svg s52-svg" viewBox="0 0 240 170" role="img" aria-label="대칭축 그어 보기">';
    s += '<polygon points="' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') + '" fill="#e0f2fe" stroke="#1d4ed8" stroke-width="3" stroke-linejoin="round"/>';
    L.forEach(function (l) { s += '<line x1="' + l[0] + '" y1="' + l[1] + '" x2="' + l[2] + '" y2="' + l[3] + '" stroke="#ff6a00" stroke-width="2.6" stroke-dasharray="7 5"/>'; });
    if (!L.length) s += '<text x="120" y="92" font-size="16" font-weight="900" fill="#b91c1c" text-anchor="middle">대칭축 0개</text>';
    s += '</svg>';
    return s;
  }
  function symHalfSVG(ax, outerLabel, axLabel) {
    var s = '<svg class="r4-svg s52-svg" viewBox="0 0 300 170" role="img" aria-label="선대칭도형 절반과 대칭축">';
    s += '<polygon points="60,30 150,30 150,140 30,140" fill="#e0f2fe" stroke="#1d4ed8" stroke-width="3" stroke-linejoin="round"/>';
    s += '<polygon points="150,30 240,30 270,140 150,140" fill="#e0f2fe" stroke="#1d4ed8" stroke-width="3" stroke-linejoin="round" stroke-dasharray="0"/>';
    s += '<line x1="150" y1="16" x2="150" y2="154" stroke="#ff6a00" stroke-width="3.2" stroke-dasharray="8 5"/>';
    s += '<text x="150" y="12" font-size="12" font-weight="900" fill="#c2410c" text-anchor="middle">' + (axLabel || ('대칭축 위의 변 ' + ax + ' cm')) + '</text>';
    s += '<text x="70" y="92" font-size="12" font-weight="900" fill="#1e40af" text-anchor="middle">바깥쪽 변</text>';
    s += '</svg>';
    return s;
  }
  function halfLenSVG(d) {
    var s = '<svg class="r4-svg s52-svg" viewBox="0 0 300 150" role="img" aria-label="대칭축과 대응점">';
    s += '<line x1="150" y1="14" x2="150" y2="136" stroke="#ff6a00" stroke-width="3" stroke-dasharray="8 5"/>';
    s += '<line x1="80" y1="75" x2="220" y2="75" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 4"/>';
    s += '<circle cx="80" cy="75" r="7" fill="#2563eb"/><circle cx="220" cy="75" r="7" fill="#16a34a"/>';
    s += '<text x="80" y="58" font-size="15" font-weight="900" fill="#1e40af" text-anchor="middle">ㄱ</text><text x="220" y="58" font-size="15" font-weight="900" fill="#166534" text-anchor="middle">ㄹ</text>';
    s += '<text x="112" y="100" font-size="13" font-weight="900" fill="#b91c1c" text-anchor="middle">' + d + ' cm</text><text x="188" y="100" font-size="13" font-weight="900" fill="#b91c1c" text-anchor="middle">' + d + ' cm</text>';
    s += '</svg>';
    return s;
  }

  var S52_EASY = {
    /* ---------- 1단원 ---------- */
    s1inrange: function (q, m) {
      var list = []; for (var v = m.lo; v <= m.hi; v++) list.push(v);
      return ezPack([
        ['끝 수가 포함될까요?', '<b>' + m.a + ' ' + m.lowWord + '</b> → ' + (m.lowWord === '초과' ? m.a + '는 포함하지 않아요 ○' : m.a + '도 포함해요 ●') + '<br><b>' + m.b + ' ' + m.highWord + '</b> → ' + (m.highWord === '미만' ? m.b + '는 포함하지 않아요 ○' : m.b + '도 포함해요 ●')],
        ['범위 안의 수를 찾아요', m.lo + '부터 ' + m.hi + '까지: ' + list.join(', '), rangeLine(m.a, m.b, m.lowWord, m.highWord, m.c)],
        ['보기에서 고르기', '이 중에서 ' + m.c + josa(m.c, '은/는') + ' 범위 안에 있어요!']
      ], '', '이상·이하는 끝 수를 포함(●), 초과·미만은 포함하지 않아요(○).', m.lowWord === '초과' ? m.a + ' 초과는 ' + m.a + '를 빼고 ' + (m.a + 1) + '부터!' : m.b + ' ' + m.highWord + '의 끝 수 포함 여부를 확인!', String(m.c));
    },
    s1count: function (q, m) {
      var list = []; for (var v = m.lo; v <= m.hi; v++) list.push(v);
      return ezPack([
        ['시작하는 수', m.lowWord === '초과' ? m.a + ' 초과 → ' + m.a + '는 빼고 ' + m.lo + '부터' : m.a + ' 이상 → ' + m.lo + '부터'],
        ['마지막 수', m.highWord === '미만' ? m.b + ' 미만 → ' + m.b + '는 빼고 ' + m.hi + '까지' : m.b + ' 이하 → ' + m.hi + '까지'],
        ['하나씩 세요', list.join(', ') + '<br>' + m.hi + ' − ' + m.lo + ' + 1 = <b>' + m.cnt + '개</b>', rangeLine(m.a, m.b, m.lowWord, m.highWord, null)]
      ], '', '개수는 (마지막 수 − 처음 수) + 1이에요.', (m.lowWord === '초과' || m.highWord === '미만') ? '초과·미만의 끝 수(○)는 세지 않아요!' : '+1을 빼먹지 마세요!', m.cnt + '개');
    },
    s1numline: function (q, m) {
      return ezPack([
        ['큰 눈금을 봐요', '큰 눈금은 ' + m.start + ', ' + m.start5 + ', ' + (m.start + 10) + '이에요.'],
        ['작은 눈금 한 칸', '작은 눈금 한 칸은 <b>1</b>이에요.'],
        ['세어 보기', m.start5 + '에서 ' + (m.ans >= m.start5 ? '오른쪽으로 ' + (m.ans - m.start5) + '칸' : '왼쪽으로 ' + (m.start5 - m.ans) + '칸') + ' → <b>' + m.ans + '</b>']
      ], numberLineSVG(m.start, m.start + 10, 1, [m.start, m.start5, m.start + 10], [{ v: m.ans, kind: 'arrow', color: '#ff6a00' }], { aria: '수직선' }), '오른쪽으로 갈수록 1씩 커져요.', m.start5 + '에서 한 칸씩 세요!', String(m.ans));
    },
    s1round: function (q, m) {
      var dn = BELOW[m.place], pn = PLACE[m.place];
      var dg = Math.floor(m.n / (m.place / 10)) % 10;
      var from = m.ans - m.place, to = m.ans + m.place;
      var pic = numberLineSVG(from, to, m.place / 10, [from, m.ans, to], [{ v: m.n, kind: 'arrow', color: '#ff6a00', label: fmtNum(m.n) }, { v: m.ans, kind: 'solid', color: '#16a34a' }], { aria: '어림 방향 수직선' });
      var mid = m.method === '올림' ? '위로 올려요 ↑' : m.method === '버림' ? '아래로 버려요 ↓' : (dg >= 5 ? '5 이상 → 위로 올려요 ↑' : '4 이하 → 아래로 버려요 ↓');
      return ezPack([
        ['한 자리 아래 수를 봐요', pn + '보다 한 자리 아래인 <b>' + dn + ' 수는 ' + dg + '</b>예요.'],
        [m.method + ' 규칙', m.method === '올림' ? dn + ' 수가 0이 아니면 ' + pn + ' 수를 1 크게 해요.' : m.method === '버림' ? dn + ' 수를 그냥 버려요.' : dn + ' 수가 5 이상이면 올리고 4 이하면 버려요.', pic],
        ['어림값', fmtNum(m.n) + ' → ' + mid + ' → <b>' + fmtNum(m.ans) + '</b> (아래 자리는 모두 0)']
      ], '', m.method + '하여 ' + pn + '까지 나타내면 ' + pn + ' 아래는 모두 0이 돼요.', m.method === '올림' ? '올림은 한 자리도 0이 아니면 무조건 위로!' : m.method === '버림' ? '버림은 5보다 큰 수라도 무조건 버림!' : '반올림은 ' + dn + ' 수 하나만 봐요 (5부터 올림).', fmtNum(m.ans));
    },
    s1rounddec: function (q, m) {
      var dg = m.h % 10;
      return ezPack([
        ['한 자리 아래 수를 봐요', '소수 첫째 자리보다 아래인 <b>소수 둘째 자리 수는 ' + dg + '</b>예요.'],
        [m.method + ' 규칙', m.method === '올림' ? '소수 둘째 자리 수가 0이 아니면 소수 첫째 자리를 1 크게 해요.' : m.method === '버림' ? '소수 둘째 자리부터는 그냥 버려요.' : '소수 둘째 자리 수가 5 이상이면 올리고, 4 이하면 버려요.'],
        ['어림값', (m.h / 100).toFixed(2) + ' → <b>' + decTxt(m.ans) + '</b>']
      ], '', '소수 첫째 자리까지 나타내면 소수 둘째 자리부터는 없어져요.', '소수 첫째 자리 수는 그대로 두고 소수 둘째 자리만 보고 어림해요!', decTxt(m.ans));
    },
    s1real: function (q, m) {
      if (m.type === 'need') {
        return ezPack([
          ['왜 올림할까요?', '학생 ' + m.n + '명이 <b>모두</b> 타야 해요. 빠지면 안 되니 넉넉하게 <b>올림</b>!'],
          ['십의 자리까지 올림', m.n + ' → <b>' + m.seats + '명</b>'],
          ['버스 수', '10명씩 ' + m.seats + '명 → ' + m.seats + ' ÷ 10 = <b>' + m.ans + '대</b>', ezBoxes(m.ans, '10명', '')]
        ], '', '사람은 버릴 수 없으니 올림해서 자리를 넉넉히 잡아요.', '버림하면 ' + (m.n % 10) + '명이 탈 버스가 없어요!', m.ans + '대');
      }
      if (m.type === 'need100') {
        return ezPack([
          ['왜 올림할까요?', '관객 모두가 앉아야 해요. 남는 사람이 있으면 안 되니 <b>올림</b>!'],
          ['백의 자리까지 올림', fmtNum(m.n) + ' → <b>' + fmtNum(m.seats) + '명</b>'],
          ['구역 수', fmtNum(m.seats) + ' ÷ 100 = <b>' + m.ans + '개</b>', ezBoxes(Math.min(m.ans, 8), '100명', '')]
        ], '', '자리가 모자라면 안 되니 올림해요.', '버림하면 ' + fmtNum(roundTo(m.n, 100, '버림')) + '명만 들어가요!', m.ans + '개');
      }
      return ezPack([
        ['왜 버림할까요?', '사탕 ' + m.n + '개를 10개씩 담을 때 <b>가득</b> 담긴 봉지만 세요. 남는 것은 봉지가 아니니 <b>버림</b>!'],
        ['십의 자리까지 버림', m.n + ' → <b>' + (m.ans * 10) + '개</b>'],
        ['봉지 수', (m.ans * 10) + ' ÷ 10 = <b>' + m.ans + '봉지</b> (남는 ' + (m.n % 10) + '개는 봉지가 안 돼요)', ezBoxes(m.ans, '10개', '')]
      ], '', '가득 찬 묶음만 셀 때는 버림해요.', '올림하면 남는 ' + (m.n % 10) + '개까지 봉지 하나에 담게 돼요!', m.ans + '봉지');
    },
    s1revrange: function (q, m) {
      var pic = numberLineSVG(m.lo - 2, m.hiEx + 2, Math.max(1, (m.place / 10) | 0), [m.lo, m.hiEx], [{ v: m.lo, kind: 'solid', color: '#2563eb' }, { v: m.hiEx, kind: 'open', color: '#2563eb' }], { aria: '어림값이 되는 수의 범위' });
      return ezPack([
        [m.method + '의 규칙', m.method === '반올림' ? '아래 자리 수가 5 이상이면 올라가고 4 이하면 내려와요.' : m.method === '올림' ? '아래 자리 수가 0이 아니면 위로 올려요.' : '아래 자리 수를 버려요.'],
        ['가장 작은 수', '<b>' + fmtNum(m.lo) + '</b>부터 (이상 → 포함 ●)'],
        ['가장 큰 수', '<b>' + fmtNum(m.hi) + '</b>까지 (미만으로 쓰면 ' + fmtNum(m.hiEx) + ' 미만)', pic]
      ], '', m.method + '한 결과가 ' + fmtNum(m.R) + '이 되는 수는 ' + fmtNum(m.lo) + ' 이상 ' + fmtNum(m.hiEx) + ' 미만이에요.', '가장 큰 수 ' + fmtNum(m.hi) + '까지 포함이니 ‘' + fmtNum(m.hiEx) + ' 미만’으로 써야 해요!', m.lo + ' 이상 ' + m.hiEx + ' 미만');
    },
    s1revext: function (q, m) {
      var pic = numberLineSVG(m.lo - 2, m.hi + 2, 1, [m.lo, m.hi], [{ v: m.ans, kind: 'arrow', color: '#ff6a00' }], { aria: '범위 안의 수' });
      return ezPack([
        ['범위를 먼저 구해요', m.method + '하여 ' + fmtNum(m.R) + '이 되는 수: ' + fmtNum(m.lo) + ' ~ ' + fmtNum(m.hi)],
        [m.askMax ? '가장 큰 수' : '가장 작은 수', '범위의 ' + (m.askMax ? '맨 끝 ' : '맨 처음 ') + '<b>' + fmtNum(m.ans) + '</b>', pic]
      ], '', m.method + '의 규칙으로 범위를 잡은 뒤 양 끝을 봐요.', (m.method === '반올림' ? '아래 자리 5부터 올라가요.' : m.method === '올림' ? '아래 자리가 0이 아닐 때만 올라가요.' : '아래 자리는 모두 버려요.') + ' ' + fmtNum(m.R) + '이 아닌 수가 범위 밖으로 나가지 않게!', fmtNum(m.ans));
    },
    s1countmult: function (q, m) {
      var list = []; for (var v = m.first; v <= m.last; v += m.k) list.push(v);
      return ezPack([
        ['범위 확인', m.lo + '부터 ' + m.hi + '까지'],
        ['첫 배수와 마지막 배수', m.k + '의 배수 중 범위 안: ' + m.first + ' ~ ' + m.last, ezChips(m.k + '배수', list, function () { return true; }, null)],
        ['개수 세기', list.length + '개 → (' + m.last + ' − ' + m.first + ') ÷ ' + m.k + ' + 1 = <b>' + m.cnt + '개</b>']
      ], '', '범위 안의 배수만 빠짐없이 세요.', '범위 밖 배수(' + (m.first - m.k) + ', ' + (m.last + m.k) + ')까지 세지 마세요!', m.cnt + '개');
    },
    s1sumrange: function (q, m) {
      var list = []; for (var v = m.lo; v <= m.hi; v++) list.push(v);
      return ezPack([
        ['범위 안의 수', list.join(', ') + ' (' + m.cnt + '개)'],
        ['짝지어 더하기', '(' + m.lo + ' + ' + m.hi + ') = ' + (m.lo + m.hi) + ' → ' + (m.lo + m.hi) + ' × ' + m.cnt + ' ÷ 2'],
        ['계산', '<b>' + fmtNum(m.sum) + '</b>']
      ], '', '양 끝을 짝지어 더하면 항상 같은 수가 돼요.', '초과·미만의 끝 수는 빼고 더해요!', fmtNum(m.sum));
    },
    /* ---------- 2단원 ---------- */
    s2fxw: function (q, m) {
      var a = m.a, b = m.b, k = m.k, n = m.n, ft = fracTxtOf(m.rn, m.rd);
      var bars = ''; for (var i = 0; i < Math.min(k, 6); i++) bars += ezBar(a, b, 'on', i === 0 ? '1묶음' : '');
      return ezPack([
        ['무슨 뜻일까요?', fracHTML(a, b, 'sm') + '이 <b>' + k + '묶음</b>이라는 뜻이에요. (분수 ' + k + '개를 더한 것)',
          '<div style="display:flex;flex-direction:column;gap:4px">' + ezBar(a, b, 'on', '1묶음') + (k <= 6 ? ezBar(a * k, b, 'on2', '합치면') : ezBar(a * k, b, 'on2', '합치면')) + '</div>'],
        ['분자에만 곱해요', '분자 ' + a + ' × ' + k + ' = <b>' + n + '</b>, 분모는 그대로 ' + b + ' → ' + fracHTML(n, b, 'md')],
        [m.g > 1 ? '약분해요' : '약분 확인', m.g > 1 ? '공약수 ' + m.g + '으로 나누면 <b>' + fracHOf(m.rn, m.rd) + '</b>' : '더 약분되지 않아요 → <b>' + fracHOf(m.rn, m.rd) + '</b>']
      ], '', '분수 × 자연수는 분수 ' + k + '묶음! 분자에만 자연수를 곱해요.', '분모 ' + b + '에도 ' + k + '을 곱하면 값이 그대로 ' + fracTxtOf(reduceFrac(a, b).n, reduceFrac(a, b).d) + '가 돼요!', ft);
    },
    s2wxf: function (q, m) { return S52_EASY.s2fxw(q, m); },
    s2fxf: function (q, m) {
      var a = m.a, b = m.b, c = m.c, d = m.d, n = m.n, dd = m.dAll, ft = fracTxtOf(m.rn, m.rd);
      return ezPack([
        ['넓이로 생각해요', '가로 ' + fracHTML(a, b, 'sm') + ' × 세로 ' + fracHTML(c, d, 'sm') + ' 직사각형이에요.'],
        ['겹친 칸을 세어요', '가로 ' + a + '칸, 세로 ' + c + '칸 겹쳐요 → 분자 ' + a + ' × ' + c + ' = <b>' + n + '</b><br>전체 칸은 가로 ' + b + '칸 × 세로 ' + d + '칸 = <b>' + dd + '</b>', ezFracGrid(a, b, c, d)],
        [m.g > 1 ? '약분해요' : '약분 확인', m.g > 1 ? fracHTML(n, dd, 'md') + ' = <b>' + fracHOf(m.rn, m.rd) + '</b> (공약수 ' + m.g + '으로 나눠요)' : fracHTML(n, dd, 'md') + ' → <b>' + fracHOf(m.rn, m.rd) + '</b>']
      ], '', '분자끼리 곱하면 겹친 칸 수, 분모끼리 곱하면 전체 칸 수!', '분모끼리 더하거나 가운데끼리 곱하지 마세요!', ft);
    },
    s2mxw: function (q, m) {
      var w = m.w, n = m.n, d = m.d, k = m.k, impN = m.impN, pN = m.pN, ft = fracTxtOf(m.rn, m.rd);
      var wholeBars = ''; for (var i = 0; i < w; i++) wholeBars += '<span class="ez-pair"><b>' + d + '/' + d + '</b></span>';
      return ezPack([
        ['대분수를 가분수로', mixedHTML(w, n, d, 'sm') + ' = ' + w + '개(' + w + '×' + d + '칸) + ' + n + '칸 = ' + fracHTML(impN, d, 'md'), '<div class="ez-row">' + wholeBars + '<span class="ez-op">＋</span><span class="ez-box loose">' + fracHTML(n, d, 'sm') + '</span></div>'],
        ['분자에만 곱해요', fracHTML(impN, d, 'sm') + ' × ' + k + ' = ' + fracHTML(impN + ' × ' + k, d, 'sm') + ' = ' + fracHTML(pN, d, 'md')],
        [m.g > 1 ? '약분해요' : '약분 확인', m.g > 1 ? '공약수 ' + m.g + '으로 나누면 <b>' + fracHOf(m.rn, m.rd) + '</b>' : '→ <b>' + fracHOf(m.rn, m.rd) + '</b>']
      ], '', '대분수는 가분수로 바꾼 뒤 분자에만 자연수를 곱해요.', '정수 부분 ' + w + '에만 곱하거나 분모까지 곱하면 안 돼요!', ft);
    },
    s2wmx: function (q, m) { return S52_EASY.s2mxw(q, m); },
    s2mxm: function (q, m) {
      var ft = fracTxtOf(m.rn, m.rd);
      return ezPack([
        ['둘 다 가분수로', mixedHTML(m.w1, m.n1, m.d1, 'sm') + ' = ' + fracHTML(m.N1, m.d1, 'sm') + ', ' + mixedHTML(m.w2, m.n2, m.d2, 'sm') + ' = ' + fracHTML(m.N2, m.d2, 'sm')],
        ['분자끼리, 분모끼리', '(' + m.N1 + ' × ' + m.N2 + ') / (' + m.d1 + ' × ' + m.d2 + ') = ' + fracHTML(m.pN, m.pD, 'md')],
        [m.g > 1 ? '약분해요' : '약분 확인', m.g > 1 ? fracHTML(m.pN, m.pD, 'sm') + ' = <b>' + fracHOf(m.rn, m.rd) + '</b> (공약수 ' + m.g + ')' : '→ <b>' + fracHOf(m.rn, m.rd) + '</b>']
      ], '', '대분수끼리도 ① 가분수 → ② 분자끼리·분모끼리 → ③ 약분!', '정수끼리·분수끼리 따로 곱하면 안 돼요!', ft);
    },
    s2blank: function (q, m) {
      return ezPack([
        ['식을 분자·분모로 나눠 써요', '(□ × ' + m.c + ') / (' + m.b + ' × ' + m.d + ') = ' + fracHTML(m.rn, m.rd, 'md')],
        ['분모를 계산해요', m.b + ' × ' + m.d + ' = <b>' + m.prodD + '</b> → ' + fracHTML(m.rn, m.rd, 'md') + ' = ' + fracHTML(m.prodN, m.prodD, 'md') + ' 이니 분자는 ' + m.prodN],
        ['□ 구하기', '□ × ' + m.c + ' = ' + m.prodN + ' → ' + m.prodN + ' ÷ ' + m.c + ' = <b>' + m.x + '</b>']
      ], '', '□가 든 식을 분자끼리·분모끼리 곱한 모양으로 바꿔서 분자를 비교해요.', '분모 ' + m.b + '를 그대로 답으로 쓰지 마세요!', String(m.x));
    },
    s2biggest: function (q, m) {
      var sorted = m.pairs.slice().sort(function (x, y) { return y.rn / y.rd - x.rn / x.rd; });
      var rows = m.pairs.map(function (p) { return '<div class="ez-line">' + fracHTML(p.a, p.b, 'sm') + ' × ' + fracHTML(p.c, p.d, 'sm') + ' = <b>' + fracHTML(p.rn, p.rd, 'sm') + '</b>' + (p.best ? ' ⭐ 가장 큼' : '') + '</div>'; }).join('');
      return ezPack([
        ['네 곱을 모두 계산해요', '분자끼리, 분모끼리 곱하고 기약분수로 만들어요.', rows],
        ['가장 큰 곱 찾기', sorted.map(function (p) { return fracTxtOf(p.rn, p.rd); }).join(' > ') + ' → <b>' + fracTxtOf(sorted[0].rn, sorted[0].rd) + '</b>']
      ], '', '곱을 계산해 비교할 수 있는 분수로 만든 뒤 크기를 비교해요.', '분모가 크다고 무조건 작은 게 아니에요! 직접 계산해서 비교하세요.', fracTxtOf(sorted[0].rn, sorted[0].rd));
    },
    s2three: function (q, m) {
      var ft = fracTxtOf(m.rn, m.rd);
      return ezPack([
        ['세 분수의 분자·분모를 봐요', fracHTML(m.a, m.b, 'sm') + ' × ' + fracHTML(m.c, m.d, 'sm') + ' × ' + fracHTML(m.e, m.f, 'sm')],
        ['분자끼리·분모끼리 곱해요', '(' + m.a + ' × ' + m.c + ' × ' + m.e + ') / (' + m.b + ' × ' + m.d + ' × ' + m.f + ') = ' + fracHTML(m.n, m.dAll, 'md')],
        [m.g > 1 ? '약분해요' : '약분 확인', m.g > 1 ? '공약수 ' + m.g + '으로 나누면 <b>' + fracHOf(m.rn, m.rd) + '</b>' : '→ <b>' + fracHOf(m.rn, m.rd) + '</b>']
      ], '', '세 분수를 곱할 때도 분자끼리·분모끼리 한꺼번에 곱해요.', '분수를 더하듯 분모를 통일하면 안 돼요!', ft);
    },
    /* ---------- 3단원 ---------- */
    s3corrside: function (q, m) {
      var sidesA = ['ㄱㄴ', 'ㄴㄷ', 'ㄷㄱ'], sidesB = ['ㄹㅁ', 'ㅁㅂ', 'ㅂㄹ'];
      return ezPack([
        ['대응점을 찾아요', 'ㄱ ↔ ㄹ, ㄴ ↔ ㅁ, ㄷ ↔ ㅂ (쓰인 순서대로 짝!)', congruentSVG()],
        ['변의 양 끝 점을 바꿔요', '변 ' + sidesA[m.idx] + '의 양 끝 점에 대응하는 점을 이으면 <b>변 ' + sidesB[m.idx] + '</b>']
      ], '', '합동인 도형은 대응점끼리 이으면 대응변이 돼요.', sidesA[(m.idx + 1) % 3] + '의 대응변 ' + sidesB[(m.idx + 1) % 3] + '과 헷갈리지 마세요!', sidesB[m.idx]);
    },
    s3corrangle: function (q, m) {
      var angA = ['ㄱ', 'ㄴ', 'ㄷ'], angB = ['ㄹ', 'ㅁ', 'ㅂ'];
      return ezPack([
        ['대응점을 찾아요', 'ㄱ ↔ ㄹ, ㄴ ↔ ㅁ, ㄷ ↔ ㅂ', congruentSVG()],
        ['대응각 찾기', '각 ' + angA[m.idx] + '은 꼭짓점 ' + angA[m.idx] + '에 있는 각 → 대응점 ' + angB[m.idx] + '의 각 → <b>각 ' + angB[m.idx] + '</b>']
      ], '', '대응점에 있는 각이 대응각이에요.', '각 ' + angA[m.idx] + '은 같은 삼각형의 각이에요. 다른 삼각형에서 찾아야 해요!', '각 ' + angB[m.idx]);
    },
    s3corrlen: function (q, m) {
      var sidesA = ['ㄱㄴ', 'ㄴㄷ', 'ㄷㄱ'], sidesB = ['ㄹㅁ', 'ㅁㅂ', 'ㅂㄹ'];
      return ezPack([
        ['대응변 찾기', '변 ' + sidesA[m.idx] + '의 대응변은 <b>변 ' + sidesB[m.idx] + '</b>', congruentSVG()],
        ['합동의 성질', '합동인 두 도형은 대응변의 길이가 서로 <b>같아요</b>. → ' + m.x + ' cm']
      ], '', '합동이면 모양도 크기도 같아요. 대응변의 길이는 그대로!', '대응변을 먼저 찾아야 다른 변의 길이를 고르지 않아요.', m.x + ' cm');
    },
    s3axes: function (q, m) {
      var sh = S52_SHAPES[m.shape];
      var how = m.shape === 'equi' ? '꼭짓점 3개에서 마주 보는 변의 가운데로 가는 선 3개'
        : m.shape === 'isos' ? '꼭지각에서 밑변의 가운데로 가는 선 1개'
        : m.shape === 'square' ? '가로·세로 가운데 선 2개 + 대각선 2개 = 4개'
        : m.shape === 'rect' ? '가로·세로 가운데 선 2개 (대각선은 접으면 안 겹쳐요!)'
        : m.shape === 'rhom' ? '두 대각선 2개'
        : '어느 방향으로 접어도 겹치지 않아요 → 0개';
      return ezPack([
        ['대칭축이 뭐예요?', '도형을 그 선을 따라 접었을 때 <b>완전히 포개지는 선</b>이에요.', axesSVG(m.shape)],
        [sh.name + ' 접어 보기', how + ' → <b>' + sh.axes + '개</b>']
      ], '', '접었을 때 양쪽이 똑같이 겹치는 선만 대칭축이에요.', m.shape === 'rect' ? '직사각형 대각선은 대칭축이 아니에요! 2개뿐.' : m.shape === 'para' ? '평행사변형은 대칭축이 0개예요!' : m.shape === 'square' ? '정사각형은 4개! 대각선도 세요.' : m.shape === 'rhom' ? '마름모는 2개 (정사각형처럼 4개 아님!)' : m.shape === 'equi' ? '정삼각형은 3개!' : '이등변삼각형은 1개예요.', sh.axes + '개');
    },
    s3symtype: function (q, m) {
      if (m.shape === 'kite180') return ezPack([
        ['어떤 움직임?', '접은 게 아니라 중심점을 잡고 <b>180° 돌렸어요</b>.'],
        ['이름 붙이기', '180° 돌려서 처음과 겹치면 <b>점대칭도형</b> → ' + m.correct]
      ], '', '선대칭은 접기, 점대칭은 180° 돌리기!', '돌려서 겹친다고 접어도 겹치는 건 아닐 수 있어요.', m.correct);
      var sh = S52_SHAPES[m.shape];
      return ezPack([
        ['선대칭도형일까요?', sh.line ? '접으면 겹치는 대칭축이 ' + sh.axes + '개 → ⭕' : '어느 방향으로 접어도 겹치지 않아요 → ❌', shapeSVG(m.shape)],
        ['점대칭도형일까요?', sh.point ? '180° 돌리면 처음과 똑같아요 → ⭕' : '180° 돌리면 처음과 겹치지 않아요 → ❌'],
        ['결론', '<b>' + m.correct + '</b>']
      ], '', '접어서 겹치면 선대칭, 180° 돌려서 겹치면 점대칭!', m.shape === 'para' ? '평행사변형은 점대칭이지만 선대칭은 아니에요!' : (sh.line && sh.point) ? sh.name + '은 180° 돌려도 그대로라서 점대칭도형이기도 해요!' : sh.name + '은 180° 돌리면 꼭짓점이 반대로 가서 겹치지 않아요!', m.correct);
    },
    s3axisrel: function (q, m) {
      return ezPack([
        ['접어서 생각해요', '대응점 두 개가 대칭축을 따라 접으면 딱 포개져요.'],
        ['두 점을 이은 선분', '대칭축과 <b>수직</b>으로 만나고, 대칭축이 선분을 <b>반으로</b> 나눠요 → ' + m.correct]
      ], '', '대칭축은 대응점을 이은 선분의 수직이등분선!', '대응점은 대칭축 양쪽에 있어요. 대칭축 위의 점은 자기 자신과 대응해요.', m.correct);
    },
    s3centerrel: function (q, m) {
      return ezPack([
        ['180° 돌려 생각해요', '대응점은 대칭의 중심을 사이에 두고 서로 반대편에 있어요.'],
        ['선분의 길이', '중심까지의 거리가 같아서 중심이 선분을 <b>반으로</b> 나눠요 → ' + m.correct]
      ], '', '대응점을 이은 선분은 대칭의 중심을 지나고 중심이 한가운데예요.', '점대칭에는 대칭축이 없어요! 기준은 대칭의 중심.', m.correct);
    },
    s3centerlen: function (q, m) {
      return ezPack([
        ['전체 길이를 반으로', '대응점 ㅁ, ㅂ을 이은 선분 ' + m.full + ' cm는 대칭의 중심이 반으로 나눠요.'],
        ['계산', m.full + ' ÷ 2 = <b>' + m.half + ' cm</b>']
      ], '', '중심에서 두 대응점까지의 거리가 같아요.', m.full + ' cm는 전체 길이! 중심까지는 절반이에요.', m.half + ' cm');
    },
    s3halflen: function (q, m) {
      return ezPack([
        ['대칭축에서 같은 거리', '대응점 ㄱ과 ㄹ은 대칭축에서 똑같이 ' + m.d + ' cm 떨어져 있어요.', halfLenSVG(m.d)],
        ['두 점 사이 거리', m.d + ' + ' + m.d + ' = <b>' + (m.d * 2) + ' cm</b>']
      ], '', '대칭축이 두 점 사이의 한가운데예요.', m.d + ' cm는 한쪽 거리! 두 점 사이는 두 배!', (m.d * 2) + ' cm');
    },
    s3halfperim: function (q, m) {
      return ezPack([
        ['절반의 둘레에서 대칭축 위의 변 빼기', '절반의 둘레 ' + m.hp + ' cm는 바깥쪽 변 + 대칭축 위의 변 ' + m.ax + ' cm → 바깥쪽 변 = ' + m.hp + ' − ' + m.ax + ' = <b>' + m.outer + ' cm</b>', symHalfSVG(m.ax)],
        ['전체 둘레', '대칭축 위의 변은 겉둘레가 아니에요! 바깥쪽 변이 좌우로 두 번 → ' + m.outer + ' × 2 = <b>' + m.ans + ' cm</b>']
      ], '', '선대칭도형의 둘레 = (한쪽 바깥쪽 변의 합) × 2', '절반의 둘레를 그냥 2배 하면 대칭축 위의 변까지 세게 돼요!', m.ans + ' cm');
    },
    s3perimedges: function (q, m) {
      return ezPack([
        ['바깥쪽 변의 합', m.a + ' + ' + m.b + ' + ' + m.c + ' = <b>' + m.outer + ' cm</b>', symHalfSVG(m.ax)],
        ['대칭축 위의 변은 빼요', '대칭축 위의 변 ' + m.ax + ' cm는 도형 안쪽(접힌 선)이라 겉둘레에 안 들어가요.'],
        ['전체 둘레', m.outer + ' × 2 = <b>' + m.ans + ' cm</b>']
      ], '', '한쪽 바깥 변을 2배 하면 전체 겉둘레!', '대칭축 위의 변 ' + m.ax + ' cm를 더하지 마세요!', m.ans + ' cm');
    },
    s3coord: function (q, m) {
      var mir = m.which === '가로' ? '(' + m.x + ', ' + (m.k + (m.k - m.y)) + ')' : '(' + (m.k + (m.k - m.x)) + ', ' + m.y + ')';
      return ezPack([
        ['대칭축 확인', m.which + '선 ' + (m.which === '가로' ? 'y=' + m.k : 'x=' + m.k) + '은 ' + (m.which === '가로' ? '위아래' : '왼쪽·오른쪽') + '을 뒤집어요.', coordGridSVG(m.x, m.y, m.k, m.which, true)],
        ['좌표 옮기기', m.which === '가로' ? 'x는 그대로 ' + m.x + ', y는 ' + m.k + '에서 ' + Math.abs(m.k - m.y) + '칸 반대쪽 → ' + m.ansTxt : 'y는 그대로 ' + m.y + ', x는 ' + m.k + '에서 ' + Math.abs(m.k - m.x) + '칸 반대쪽 → ' + m.ansTxt]
      ], '', m.which + '선 대칭은 ' + (m.which === '가로' ? 'x좌표가 그대로' : 'y좌표가 그대로') + '!', '반대 방향 대칭축의 대응점 ' + m.mir + '과 헷갈리지 마세요!', m.ansTxt);
    },
    s3both: function (q, m) {
      return ezPack([
        ['두 가지 성질', '선대칭 = 접으면 겹침 / 점대칭 = 180° 돌리면 겹침'],
        ['하나씩 확인', '정사각형·직사각형·마름모 → 둘 다 ⭕<br>평행사변형 → 점대칭만 ⭕<br>이등변삼각형·정삼각형 → 선대칭만 ⭕'],
        ['답', '<b>' + m.correct + '</b>']
      ], '', '접어서 겹치고 180° 돌려도 겹치면 두 성질을 다 가져요.', '평행사변형(점대칭만)과 이등변삼각형(선대칭만)을 조심!', m.correct);
    }
  };

  /* ============================================================
     5-2 4~6단원 쉬운 풀이 (v5.8.1) — S52_EASY 에 이어 붙임
     builder(q, meta, ansText) → ezPack HTML
     ============================================================ */
  function ezDecMul(q, m) {
    if (!m) return null;
    var P = m.a * m.b, D = m.ad + m.bd, aT = dTxt(m.a, m.ad), bT = dTxt(m.b, m.bd), ansT = dTxt(P, D), unit = m.unit || '';
    if (!P) return null;
    var pic = '<div class="s52-jpic">' + decDnum(m.a, m.ad) + '<span class="s52-jop">×</span>' + decDnum(m.b, m.bd) + '<span class="s52-jop">=</span>' + decDnum(m.a, 0) + '<span class="s52-jop">×</span>' + decDnum(m.b, 0) + '<span class="s52-jop">=</span>' + decDnum(P, 0) + '<span class="s52-jarr">소수점 ' + D + '칸 ←</span>' + decDnum(P, D) + '</div>';
    var steps = [
      [m.ctx ? ('무엇을 구하나요? — ' + m.ctx) : '소수점을 빼고 자연수처럼 계산해요', (m.ctx ? m.ctx + '<br>' : '') + aT + ' → ' + m.a + ', ' + bT + ' → ' + m.b + '<br><b>' + m.a + ' × ' + m.b + ' = ' + P + '</b>'],
      ['소수점 자리 수를 세요', aT + '는 소수 ' + m.ad + '자리, ' + bT + '는 소수 ' + m.bd + '자리 → ' + m.ad + ' + ' + m.bd + ' = <b>' + D + '자리</b>', pic],
      ['소수점을 왼쪽으로 ' + D + '칸 옮겨요', P + ' → <b>' + ansT + unit + '</b>' + (P % 10 === 0 && D > 0 && m.bd > 0 ? ' <span class="s52-sub">(끝의 0은 지워요!)</span>' : '')]
    ];
    var trap = (m.ad === 0 || m.bd === 0)
      ? '소수 자리 수만큼 소수점을 꼭 옮겨요: ' + D + '칸 왼쪽 → ' + ansT + unit
      : '소수 자리 수는 ' + m.ad + ' + ' + m.bd + ' = ' + D + '자리! 자연수 곱 ' + P + '에서 소수점을 ' + D + '칸 왼쪽으로 옮겨요.';
    return ezPack(steps, '', '소수끼리 곱해도 자연수처럼 먼저 곱한 뒤, 두 수의 소수 자리 수를 합한 만큼 소수점을 왼쪽으로 옮겨요.', trap, ansT + unit);
  }

  var S52_EASY_456 = {
    /* ================= 4단원 · 소수의 곱셈 ================= */
    u4decxn: ezDecMul, u4natxdec: ezDecMul, u4decxd: ezDecMul, u4decxnatp: ezDecMul, u4decxdecp: ezDecMul, u4area: ezDecMul,
    u4pow10: function (q, m) {
      var aT = dTxt(m.a, m.ad), ansT = dTxt(m.ansM, m.ansD), kS = comma(m.k);
      return ezPack([
        ['× ' + kS + '는 소수점을 어느 쪽으로?', '× ' + kS + '는 ' + kS + '배 <b>커지는</b> 것 → 소수점이 <b>오른쪽</b>으로 ' + m.kd + '칸 이동해요.'],
        ['소수점 옮기기', aT + '의 소수점을 오른쪽으로 ' + m.kd + '칸 → <b>' + ansT + '</b>' + (m.ad < m.kd ? '<br>자리가 모자라면 빈 자리를 0으로 채워요!' : ''), '<div class="s52-jpic">' + decDnum(m.a, m.ad) + '<span class="s52-jop">× ' + kS + ' →</span>' + decDnum(m.ansM, m.ansD) + '</div>']
      ], '', '10배·100배·1000배는 소수점을 오른쪽으로 1·2·3칸 옮기는 것과 같아요.', '× ' + kS + '는 커지는 것! 소수점을 왼쪽으로 옮기면 ÷ ' + kS + '예요.', ansT);
    },
    u4compare: function (q, m) {
      var rows = m.list.map(function (x) { var c = dCmpP({ m: x.m, d: x.d }, { m: 1, d: 0 }); return x.txt + ' → ' + (c > 0 ? '1보다 큼 ↑ ' + m.AT + '보다 커져요' : c === 0 ? '1과 같음 = ' + m.AT + ' 그대로' : '1보다 작음 ↓ ' + m.AT + '보다 작아져요'); }).join('<br>');
      return ezPack([
        ['곱하는 수를 1과 비교해요', '1보다 큰 수를 곱하면 ' + m.AT + '보다 커지고, 1보다 작은 수를 곱하면 작아져요. 1을 곱하면 그대로예요.'],
        ['보기마다 비교해요', rows],
        ['가장 ' + (m.ask === 'max' ? '큰' : '작은') + ' 것', '곱하는 수의 크기 순서: ' + m.orderTxt + ' → <b>' + m.ansTxt + '</b>']
      ], '', '같은 수 ' + m.AT + '에 곱하니까 곱하는 수가 클수록 곱한 결과도 커져요.', '1보다 작은 수를 곱하면 결과가 ' + m.AT + '보다 작아진다는 걸 잊지 마세요!', m.ansTxt);
    },
    u4dotshift: function (q, m) {
      var ansT = dTxt(m.P, m.D), aT = dTxt(m.A, m.d1), bT = dTxt(m.B, m.d2);
      var ta = m.d1 === 1 ? '10' : '100', tb = m.d2 === 1 ? '10' : '100';
      return ezPack([
        ['자연수 곱셈을 이용해요', m.A + ' × ' + m.B + ' = <b>' + m.P + '</b>'],
        ['소수점을 몇 칸 옮겼나요?', aT + '는 ' + m.A + '를 ' + ta + josa(ta, '으로/로') + ' 나눈 수(소수 ' + m.d1 + '자리), ' + bT + '는 ' + m.B + '를 ' + tb + josa(tb, '으로/로') + ' 나눈 수(소수 ' + m.d2 + '자리) → 모두 ' + m.d1 + ' + ' + m.d2 + ' = <b>' + m.D + '자리</b>'],
        ['소수점을 왼쪽으로 ' + m.D + '칸', m.P + ' → <b>' + ansT + '</b>']
      ], '', '두 소수의 소수 자리 수를 더한 만큼 자연수 곱의 결과에서 소수점을 왼쪽으로 옮겨요.', m.P + ' 그대로 답하지 말고 소수점을 ' + m.D + '칸 옮겨요!', ansT);
    },
    u4missfac: function (q, m) {
      var bT = dTxt(m.m, m.md), pT = dTxt(m.P, m.D);
      return ezPack([
        ['식으로 써 봐요', '□ × ' + bT + ' = ' + pT],
        ['거꾸로 생각해요', '□ = ' + pT + ' ÷ ' + bT + ' → 소수점을 빼고 <b>' + m.P + ' ÷ ' + m.m + ' = ' + m.k + '</b>'],
        ['확인해요', m.k + ' × ' + bT + ' = ' + pT + ' ✓']
      ], '', '곱해서 나온 수를 곱한 수로 나누면 곱하기 전 수가 나와요.', pT + '에서 ' + bT + '을 빼면 안 돼요! 곱셈을 거꾸로 하면 나눗셈이에요.', String(m.k));
    },
    u4three: function (q, m) {
      var oneT = dTxt(m.P1, m.D1), ansT = dTxt(m.P, m.D), cT = dTxt(m.c, m.cd), aT = dTxt(m.a, m.ad), bT = dTxt(m.b, m.bd);
      return ezPack([
        ['① 앞의 두 수를 곱해요', aT + ' × ' + bT + ' → ' + m.a + ' × ' + m.b + ' = ' + m.P1 + ' → 소수 ' + m.D1 + '자리 = <b>' + oneT + '</b>'],
        ['② 나온 수에 세 번째 수를 곱해요', oneT + ' × ' + cT + ' → ' + m.P1 + ' × ' + m.c + ' = ' + m.P + ' → 소수 ' + m.D + '자리 = <b>' + ansT + '</b>'],
        ['③ 소수 자리 수 확인', '소수 자리 수 = ' + m.D1 + ' + ' + m.cd + ' = <b>' + m.D + '자리</b>']
      ], '', '세 수의 곱도 두 수씩 차례로 곱하고, 소수 자리 수는 더해 가요.', '두 수만 곱하고 멈추지 말고 ' + cT + josa(cT, '도/도') + ' 곱해요!', ansT);
    },
    u4siderev: function (q, m) {
      var aT = dTxt(m.m, 1), areaT = dTxt(m.P, 1), k = m.k;
      return ezPack([
        ['직사각형의 넓이 공식', '가로 × 세로 = 넓이 → ' + aT + ' × □ = ' + areaT],
        ['자연수처럼 계산해요', '소수점을 빼고 ' + m.P + ' ÷ ' + m.m + ' = <b>' + k + '</b>'],
        ['확인해요', aT + ' × ' + k + ' = ' + areaT + ' ✓ → 세로는 <b>' + k + ' cm</b>']
      ], '', '넓이를 가로로 나누면 세로가 나와요. 소수점을 빼고 자연수처럼 계산한 뒤 확인해요.', '세로는 자연수가 돼요. ' + aT + ' × ' + k + ' = ' + areaT + '인지 꼭 확인해요!', k + ' cm');
    },

    /* ================= 5단원 · 직육면체와 정육면체 ================= */
    u5count: function (q, m) {
      var name = m.cube ? '정육면체' : '직육면체';
      return ezPack([
        [m.ask + josa(m.ask, '이/가') + ' 무엇일까요?', m.ask === '면' ? '면 = 입체도형을 둘러싼 평평한 부분이에요.' : m.ask === '모서리' ? '모서리 = 두 면이 만나는 선이에요.' : '꼭짓점 = 세 모서리가 만나는 점이에요.'],
        ['하나씩 세어 봐요', m.ask === '면' ? '위, 아래, 앞, 뒤, 왼쪽, 오른쪽 → <b>6개</b>' : m.ask === '모서리' ? '가로 4개 + 세로 4개 + 높이 4개 → <b>12개</b>' : '위 4개 + 아래 4개 → <b>8개</b>', cuboidSVG(m.cube ? 4 : 5, m.cube ? 4 : 3, m.cube ? 4 : 3)],
        [name + '도 같아요', name + '의 면 6개, 모서리 12개, 꼭짓점 8개!']
      ], '', name + '와 직육면체는 면·모서리·꼭짓점의 개수가 똑같아요.', '선은 모서리(12개), 점은 꼭짓점(8개), 평평한 부분은 면(6개)!', m.ans + '개');
    },
    u5meet: function (q, m) {
      var isV = m.t === 'faceAtVertex' || m.t === 'edgeAtVertex';
      return ezPack([
        ['무엇을 세나요?', m.t === 'faceAtVertex' ? '꼭짓점 하나에 모이는 평평한 면' : m.t === 'edgeAtVertex' ? '꼭짓점 하나에서 뻗어 나가는 모서리' : m.t === 'vertexOnFace' ? '한 면(직사각형)에 있는 꼭짓점' : '한 면(직사각형)의 변(모서리)'],
        ['세어 봐요', isV ? '위·앞·옆 방향에서 하나씩 → <b>3개</b>' : '직사각형의 꼭짓점(모서리)은 → <b>4개</b>']
      ], '', isV ? '한 꼭짓점에 면 3개, 모서리 3개가 모여요.' : '한 면은 직사각형이라 꼭짓점 4개, 모서리 4개예요.', isV ? '4개는 한 면에 있는 수예요! 꼭짓점에 모이는 건 3개!' : '3개는 한 꼭짓점에 모이는 수예요! 한 면은 4개!', m.ans + '개');
    },
    u5facepair: function (q, m) {
      if (m.t === 'pairs') return ezPack([
        ['마주 보는 면끼리 짝지어요', '위↔아래, 앞↔뒤, 왼쪽↔오른쪽'],
        ['쌍의 수', '6개의 면이 2개씩 짝을 이뤄 <b>3쌍</b>', cuboidSVG(5, 3, 3)]
      ], '', '직육면체는 마주 보는 면끼리 서로 합동이에요.', '6은 면의 수! 쌍은 3쌍이에요.', '3쌍');
      if (m.t === 'cubeFace') return ezPack([
        ['정육면체의 면', '6개의 면이 모두 합동인 정사각형이에요.'],
        ['같은 면의 수', '한 면과 모양·크기가 같은 면은 <b>6개 모두</b>', cuboidSVG(4, 4, 4)]
      ], '', '정육면체는 모든 면이 합동이에요.', '직육면체처럼 3쌍만 같은 게 아니에요. 6개 모두 같아요!', '6개');
      return ezPack([
        ['마주 보는 두 면', '위↔아래, 앞↔뒤, 왼쪽↔오른쪽 면은 서로 마주 보고 만나지 않아요.'],
        ['모양과 크기', '마주 보는 두 면은 포개어져요 → <b>서로 합동이다</b>']
      ], '', '마주 보는 면은 평행하고 서로 합동이에요.', '만나지 않으니 수직이 아니에요!', '서로 합동이다');
    },
    u5shape: function (q, m) {
      if (m.t === 'find') return ezPack([
        ['단서를 찾아요', '면이 6개이고, 모두 정사각형이며 서로 합동이에요.'],
        ['어떤 도형?', '모든 면이 합동인 정사각형 6개로 둘러싸인 도형 → <b>정육면체</b>', cuboidSVG(4, 4, 4)]
      ], '', '정육면체는 직육면체 중 모든 면이 정사각형인 도형이에요.', '직육면체는 마주 보는 면끼리만 합동이에요. 모두 합동이면 정육면체!', '정육면체');
      return ezPack([
        ['공통점을 찾아요', '직육면체와 정육면체 모두 면 6개, 모서리 12개, 꼭짓점 8개예요.'],
        ['틀린 설명을 가려요', '모서리 길이가 모두 같은 것, 면이 모두 정사각형인 것은 정육면체만! 꼭짓점은 8개(12개 아님) → <b>면이 6개이다</b>']
      ], '', '정육면체는 직육면체의 성질을 모두 가져요.', '꼭짓점은 8개, 모서리가 12개예요!', '면이 6개이다');
    },
    u5edgesum: function (q, m) {
      if (m.shape === 'cube') return ezPack([
        ['모서리의 수', '정육면체의 모서리는 길이가 모두 같은 <b>12개</b>예요.'],
        ['계산', m.e + ' × 12 = <b>' + m.sum + ' cm</b>', cuboidSVG(m.e, m.e, m.e, { dim: true, lw: '한 모서리 ' + m.e + ' cm', ld: '', lh: '' })]
      ], '', '정육면체는 길이가 같은 모서리가 12개 → (한 모서리) × 12!', '면은 6개지만 모서리는 12개! ' + m.e + ' × 12 = ' + m.sum + ' cm', m.sum + ' cm');
      return ezPack([
        ['모서리를 종류별로 묶어요', '가로 4개, 세로 4개, 높이 4개 → 한 묶음 = ' + m.w + ' + ' + m.d + ' + ' + m.h + ' = <b>' + m.per + ' cm</b>'],
        ['4묶음이에요', '(' + m.w + ' + ' + m.d + ' + ' + m.h + ') × 4 = ' + m.per + ' × 4 = <b>' + m.sum + ' cm</b>', cuboidSVG(m.w, m.d, m.h, { dim: true })]
      ], '', '직육면체는 가로·세로·높이 모서리가 각각 4개씩 → (가로 + 세로 + 높이) × 4!', m.per + ' × 4를 빼먹지 마세요! 한 묶음만 구하면 ' + m.per + ' cm예요.', m.sum + ' cm');
    },
    u5missedge: function (q, m) {
      return ezPack([
        ['한 묶음의 길이부터', '모서리는 4묶음 → ' + m.S + ' ÷ 4 = <b>' + m.per + ' cm</b> (가로 + 세로 + 높이)'],
        ['높이 구하기', m.per + ' − ' + m.w + ' − ' + m.d + ' = <b>' + m.h + ' cm</b>'],
        ['확인', '(' + m.w + ' + ' + m.d + ' + ' + m.h + ') × 4 = ' + m.S + ' cm ✓', cuboidSVG(m.w, m.d, m.h, { dim: true })]
      ], '', '(가로 + 세로 + 높이) × 4 = 모든 모서리 길이의 합 → 거꾸로 ÷ 4부터!', m.S + '에서 바로 빼지 말고 먼저 ÷ 4 = ' + m.per + '!', m.h + ' cm');
    },
    u5net: function (q, m) {
      var rows = m.all.map(function (x) { return x.lab + ': ' + (x.valid ? '⭕ 전개도가 돼요' : '❌ ' + x.why); }).join('<br>');
      var pic = '';
      for (var i = 0; i < m.all.length; i++) if (m.all[i].lab === m.ansLab) pic = netSVG(cellsOf(m.all[i].cells), { cs: 16, sw: 1.8 });
      return ezPack([
        ['전개도가 되려면?', '접었을 때 6개의 면이 서로 겹치지 않고 빈 곳 없이 모두 덮어야 해요.'],
        ['하나씩 접어 봐요', rows],
        ['정답', '<b>' + m.ansLab + '</b> — ' + m.ansWhy, pic]
      ], '', '전개도는 접었을 때 6개의 면이 겹치지 않고 입체도형을 빈틈없이 만들어야 해요.', '네 칸 줄의 같은 쪽에 붙은 면은 접으면 겹쳐요!', m.ansLab);
    },
    u5netopp: function (q, m) {
      return ezPack([
        ['네 칸 줄에서 찾기', '가운데 네 칸 줄(나·다·라·마)에서 한 칸 건너뛴 면끼리 마주 봐요: <b>나↔라</b>, <b>다↔마</b>'],
        ['양쪽 날개', '위아래로 붙은 날개는 서로 마주 봐요: <b>가↔바</b>'],
        ['답', '면 ' + m.askFace + josa(m.askFace, '과/와') + ' 마주 보는 면은 <b>' + m.ans + '</b>', netSVG(m.cells, { cs: 24, sw: 2 })]
      ], '', '전개도에서 마주 보는 면은 접었을 때 서로 반대쪽에 있는 면이에요.', '이웃한 면은 접으면 수직으로 만나요. 마주 보는 면은 한 칸 건너뛰어요!', m.ans);
    },
    u5parallel: function (q, m) {
      if (m.t === 'parallelFace') return ezPack([
        ['평행이란?', '두 면이 만나지 않고 아무리 늘여도 만나지 않을 때 평행해요.'],
        ['윗면과 만나지 않는 면', '반대쪽에 있는 <b>아랫면</b> 하나뿐이에요.', cuboidSVG(5, 3, 3, { faceLabels: { top: '윗면', front: '앞면', side: '오른쪽 면' } })]
      ], '', '윗면과 아랫면은 서로 만나지 않아 평행해요.', '앞면·뒤면·왼쪽 면·오른쪽 면은 윗면과 만나서 수직이에요.', '아랫면');
      return ezPack([
        ['수직이란?', '두 면이 직각으로 만날 때 수직이라고 해요.'],
        ['윗면과 직각으로 만나는 면', '앞면, 뒷면, 왼쪽 면, 오른쪽 면 → <b>4개</b>', cuboidSVG(5, 3, 3, { faceLabels: { top: '윗면', front: '앞면', side: '오른쪽 면' } })]
      ], '', '윗면의 네 변을 따라 만나는 면들이 모두 윗면과 수직이에요.', '평행한 면은 1개(아랫면), 수직인 면은 4개예요!', '4개');
    },
    u5cubeedge: function (q, m) {
      return ezPack([
        ['모서리의 수', '정육면체의 모서리는 길이가 모두 같은 <b>12개</b>예요.'],
        ['한 모서리 구하기', m.S + ' ÷ 12 = <b>' + m.e + ' cm</b>'],
        ['확인', m.e + ' × 12 = ' + m.S + ' cm ✓']
      ], '', '(한 모서리) × 12 = 모든 모서리 길이의 합 → 거꾸로 ÷ 12!', '÷ 4(직육면체 한 묶음)나 ÷ 6(면의 수)이 아니라 ÷ 12예요!', m.e + ' cm');
    },
    u5relcount: function (q, m) {
      if (m.t === 'paraEdge') return ezPack([
        ['같은 방향 모서리는 4개', '가로 모서리 4개는 서로 평행해요.'],
        ['자기 자신은 빼요', '4개 − 자기 자신 1개 = <b>3개</b>']
      ], '', '같은 방향의 모서리 4개 중 자기 자신을 뺀 3개가 평행한 모서리예요.', '자기 자신을 포함해 4개로 세면 안 돼요!', '3개');
      if (m.t === 'paraFace') return ezPack([
        ['만나지 않는 면을 찾아요', '한 면과 마주 보는 반대쪽 면은 딱 1개예요.'],
        ['답', '<b>1개</b> — 평행한 면은 1개, 수직인 면은 4개!']
      ], '', '직육면체에서 한 면과 평행한 면은 반대쪽 1개뿐이에요.', '4개는 수직인 면의 수예요!', '1개');
      return ezPack([
        ['직각으로 만나는 면', '한 면의 네 변을 따라 만나는 면이 4개 있어요.'],
        ['답', '앞·뒤·왼쪽·오른쪽 → <b>4개</b>']
      ], '', '한 면과 수직인 면은 네 옆면 4개예요.', '1개는 평행한 면의 수예요!', '4개');
    },
    u5hidden: function (q, m) {
      return ezPack([
        ['겨냥도란?', '입체도형을 한쪽에서 본 모습으로, <b>보이는 모서리만</b> 그려요.'],
        ['12개를 나눠요', '보이는 모서리 9개 + 가려지고 그리지 않는 모서리 3개 = 12개'],
        ['답', m.ask === 'hidden' ? '가려진 모서리 → <b>3개</b>' : '겨냥도에 그리는 모서리 → <b>9개</b>', cuboidSVG(5, 3, 3, { noHidden: true })]
      ], '', '겨냥도에는 보이는 모서리 9개만 그려요. 가려진 모서리 3개는 그리지 않아요.', '모서리 12개를 다 그리면 겨냥도가 아니에요!', m.ans + '개');
    },
    u5edgecmp: function (q, m) {
      return ezPack([
        ['정육면체의 모든 모서리 길이의 합', m.e + ' × 12 = <b>' + m.S1 + ' cm</b>'],
        ['직육면체의 모든 모서리 길이의 합', '(' + m.w + ' + ' + m.d + ' + ' + m.h + ') × 4 = ' + m.S2 + ' cm'],
        ['비교', m.S1 + ' cm와 ' + m.S2 + ' cm → <b>' + m.ansTxt + '</b>' + josa(m.ansTxt, '이/가') + ' 더 커요!']
      ], '', '정육면체는 × 12, 직육면체는 (가로 + 세로 + 높이) × 4로 각각 구한 뒤 비교해요.', '직육면체도 모서리는 12개지만 종류별로 4개씩이에요.', m.ansTxt);
    },

    /* ================= 6단원 · 평균과 가능성 ================= */
    u6missing: function (q, m) {
      var u = m.unit || '';
      return ezPack([
        ['전체 합 구하기', '평균 ' + m.mean + ' × 개수 ' + m.n + ' = <b>' + m.total + u + '</b> (전체 합 = 평균 × 개수)'],
        ['빠진 수 구하기', m.others.join(' + ') + ' = ' + m.sum + u + '<br>' + m.total + ' − ' + m.sum + ' = <b>' + m.ans + u + '</b>'],
        ['확인', '(' + m.others.join(' + ') + ' + ' + m.ans + ') ÷ ' + m.n + ' = ' + m.mean + ' ✓', hbarHTML([{ v: m.sum, cls: 'blue', label: '나머지 합 ' + m.sum }, { v: m.ans, cls: 'orange', label: '?' }])]
      ], '', '평균에서 거꾸로: 전체 합 = 평균 × 개수! 전체 합에서 나머지 수들의 합을 빼면 빠진 수가 나와요.', '평균 ' + m.mean + '에 ' + m.n + '을 곱하는 것을 잊고 바로 빼면 안 돼요!', m.ans + u);
    },
    u6mean: function (q, m) {
      var meanT = dTxt(m.mean10, 1);
      return ezPack([
        ['모두 더해요', m.nums.join(' + ') + ' = <b>' + m.sum + '</b>'],
        ['개수로 똑같이 나눠요', '수의 개수 <b>' + m.n + '개</b> → ' + m.sum + ' ÷ ' + m.n + ' = <b>' + meanT + '</b>', meanBarsSVG(m.nums, m.mean10)],
        ['평균 확인', '막대 높이를 모두 같게 맞추면 ' + meanT + '!']
      ], '', '평균 = (모두 더한 값) ÷ (수의 개수). 고르게 나눈 값이에요.', m.sum + '은 합이에요! ' + m.n + '으로 나눠야 평균!', meanT + (m.unit || ''));
    },
    u6prob: function (q, m) {
      return ezPack([
        ['어떤 일이 일어날 수 있나요?', m.desc + '<br>' + m.ask],
        ['경우의 수 비교', m.why],
        ['5단계 위치', '불가능 · 아닐 것 같다 · 반반이다 · 일 것 같다 · 확실 → <b>' + U6_LEVELS[m.level] + '</b>', u6RulerHTML(m.level)]
      ], '', '가능성은 ‘불가능 · 아닐 것 같다 · 반반이다 · 일 것 같다 · 확실’ 5단계로 나타내요.', '‘확실’은 반드시 일어날 때, ‘불가능’은 절대로 일어나지 않을 때만!', U6_LEVELS[m.level]);
    },
    u6probcmp: function (q, m) {
      var why2 = m.type === 'same' ? ('두 주머니 모두 전체 ' + m.ta + '개로 같아요. 빨간 공이 더 많은 쪽이 가능성이 커요: 가 ' + m.ra + '개, 나 ' + m.rb + '개')
        : ('가: ' + m.ta + '개 중 빨간 공 ' + m.ra + '개 → 반보다 ' + (m.ra * 2 > m.ta ? '많아요' : m.ra * 2 === m.ta ? '반반이에요' : '적어요') + '<br>나: ' + m.tb + '개 중 빨간 공 ' + m.rb + '개 → 반보다 ' + (m.rb * 2 > m.tb ? '많아요' : m.rb * 2 === m.tb ? '반반이에요' : '적어요'));
      return ezPack([
        ['두 주머니의 공을 세어요', '가 주머니: 빨간 ' + m.ra + '개, 파란 ' + m.ba + '개 (전체 ' + m.ta + '개)<br>나 주머니: 빨간 ' + m.rb + '개, 파란 ' + m.bb + '개 (전체 ' + m.tb + '개)', jarHTML('가', m.ra, m.ba) + jarHTML('나', m.rb, m.bb)],
        ['가능성 비교', why2],
        ['답', '<b>' + m.ansTxt + '</b>' + josa(m.ansTxt, '이/가') + ' 빨간 공이 나올 가능성이 더 커요!']
      ], '', '가능성은 빨간 공이 전체의 얼마큼인지로 비교해요. 전체 수가 같으면 빨간 공이 많은 쪽, 다르면 반반(절반)과 비교해요.', '빨간 공의 개수만 보지 말고 전체 공 수와 함께 비교해요!', m.ansTxt);
    },
    u6target: function (q, m) {
      var u = m.unit || '점';
      return ezPack([
        ['목표로 하는 전체 합', '평균 ' + m.target + u + ' × ' + (m.n + 1) + '경기 = <b>' + m.total + u + '</b>'],
        ['지금까지의 합', m.games.join(' + ') + ' = <b>' + m.cur + u + '</b>'],
        ['새 경기에서 필요한 점수', m.total + ' − ' + m.cur + ' = <b>' + m.ans + u + '</b>', hbarHTML([{ v: m.cur, cls: 'blue', label: '지금까지 ' + m.cur }, { v: m.ans, cls: 'orange', label: '새 경기 ?' }, { v: m.target, cls: 'green', label: '목표 합 ' + m.total }])]
      ], '', '평균 목표는 전체 합으로 바꿔 생각해요: 목표 평균 × 경기 수 = 목표 전체 합!', m.target + u + '을 그대로 답하면 안 돼요. 목표 전체 합에서 지금까지 합을 빼요.', m.ans + u);
    },
    u6total: function (q, m) {
      var meanT = dTxt(m.m10, 1), totalT = dTxt(m.total10, 1), u = m.unit || '점';
      return ezPack([
        ['평균의 뜻', '평균 ' + meanT + u + josa(meanT + u, '은/는') + ' ' + m.n + '명이 ' + meanT + u + '씩 똑같이 나눴다는 뜻이에요.'],
        ['전체 합 구하기', '전체 합 = 평균 × 사람 수 = ' + meanT + ' × ' + m.n + ' = <b>' + totalT + u + '</b>']
      ], '', '(전체 합) ÷ (개수) = 평균 → 거꾸로 (전체 합) = 평균 × 개수!', '평균은 한 사람 몫이에요. ' + m.n + '명 전체는 곱해야 해요!', totalT + u);
    },
    u6teams: function (q, m) {
      var ansT = dTxt(m.ans10, 1), avg2 = (m.m1 + m.m2) / 2;
      return ezPack([
        ['각 팀의 점수 합', '가 팀: ' + m.m1 + ' × ' + m.a1 + ' = ' + m.s1 + '점<br>나 팀: ' + m.m2 + ' × ' + m.a2 + ' = ' + m.s2 + '점'],
        ['전체 합과 전체 인원', '전체 합 = ' + m.s1 + ' + ' + m.s2 + ' = <b>' + m.tot + '점</b>, 전체 인원 = ' + m.a1 + ' + ' + m.a2 + ' = <b>' + m.cnt + '명</b>'],
        ['전체 평균', m.tot + ' ÷ ' + m.cnt + ' = <b>' + ansT + '점</b>']
      ], '', '팀마다 인원이 다르면 전체 합을 전체 인원으로 나눠야 해요.', '(' + m.m1 + ' + ' + m.m2 + ') ÷ 2 = ' + avg2 + '점처럼 평균끼리 더해 2로 나누면 틀려요!', ansT + '점');
    },
    u6probmost: function (q, m) {
      var sorted = m.events.slice().sort(function (a, b) { return b.num * a.den - a.num * b.den; });
      var rows = sorted.map(function (x) { return x.txt + ' → ' + x.den + '가지 중 ' + x.num + '가지 (' + (x.num * 2 > x.den ? '반반보다 커요' : x.num * 2 === x.den ? '반반' : '반반보다 작아요') + ')'; }).join('<br>');
      return ezPack([
        ['전체 경우와 일어나는 경우를 봐요', m.events.map(function (x) { return x.txt + ' → ' + x.den + '가지 중 ' + x.num + '가지'; }).join('<br>')],
        ['크기순으로 늘어놓아요', rows],
        ['정답', '<b>' + m.best + '</b> (' + (m.ask === 'max' ? '가장 큰' : '가장 작은') + ' 가능성)']
      ], '', '가능성은 전체 경우가 몇 가지이고 그중 일어나는 경우가 몇 가지인지 함께 비교해요.', '일어나는 경우의 수만 보지 말고 전체 경우의 수도 함께 봐요!', m.best);
    }
  };
  Object.keys(S52_EASY_456).forEach(function (k) { S52_EASY[k] = S52_EASY_456[k]; });

  /* ============================================================
     인터랙티브 개념 카드 (1단원 2장 · 2단원 2장 · 3단원 2장)
     ============================================================ */
  var S52 = { sandbox: {} };
  function S52_CSS() { return window.__s52css || ''; }

  /* ---------- 1단원 개념 ① : 이상·이하 vs 초과·미만 ---------- */
  function rangeCardSVG(mode) {
    var W = 520, H = 132, pad = 30, axisY = 78, from = 0, to = 12;
    var X = function (v) { return pad + v / to * (W - pad * 2); };
    var incl = mode === 0;
    var s = '<svg class="r4-svg s52-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="4와 8 사이 수직선">';
    s += '<rect x="' + X(4) + '" y="' + (axisY - 26) + '" width="' + (X(8) - X(4)) + '" height="52" rx="14" fill="#ffedd5" stroke="#fdba74" stroke-width="2"/>';
    s += '<line x1="' + (pad - 12) + '" y1="' + axisY + '" x2="' + (W - pad + 12) + '" y2="' + axisY + '" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>';
    for (var v = from; v <= to; v++) {
      var x = X(v);
      s += '<line x1="' + x.toFixed(1) + '" y1="' + (axisY - 6) + '" x2="' + x.toFixed(1) + '" y2="' + (axisY + 6) + '" stroke="#64748b" stroke-width="2"/>';
      s += '<text x="' + x.toFixed(1) + '" y="' + (axisY + 24) + '" font-size="14" font-weight="900" fill="#475569" text-anchor="middle">' + v + '</text>';
    }
    for (var k = 5; k <= 7; k++) s += '<circle cx="' + X(k).toFixed(1) + '" cy="' + axisY + '" r="9" fill="#22c55e" stroke="#166534" stroke-width="2.2"/>';
    [4, 8].forEach(function (b) {
      s += incl ? '<circle cx="' + X(b).toFixed(1) + '" cy="' + axisY + '" r="10" fill="#ff6a00" stroke="#b84a00" stroke-width="2.5"/>'
        : '<circle cx="' + X(b).toFixed(1) + '" cy="' + axisY + '" r="10" fill="#fff" stroke="#ff6a00" stroke-width="3.5"/>';
    });
    s += '<text x="' + X(4).toFixed(1) + '" y="' + (axisY - 34) + '" font-size="13" font-weight="900" fill="#c2410c" text-anchor="middle">' + (incl ? '● 포함' : '○ 포함 안 함') + '</text>';
    s += '<text x="' + X(8).toFixed(1) + '" y="' + (axisY - 34) + '" font-size="13" font-weight="900" fill="#c2410c" text-anchor="middle">' + (incl ? '● 포함' : '○ 포함 안 함') + '</text>';
    s += '</svg>';
    return s;
  }
  function cardS1a(root) {
    if (!S52.sandbox.s1a) S52.sandbox.s1a = { mode: 0, last: null };
    function member(v, mode) { return mode === 0 ? (v >= 4 && v <= 8) : (v > 4 && v < 8); }
    function paint() {
      var st = S52.sandbox.s1a; var mode = st.mode;
      var chips = [3, 4, 5, 8, 9].map(function (v) {
        var cls = 'concept-chip' + (st.last === v ? (member(v, mode) ? ' right' : ' nope') : '');
        return '<button type="button" class="' + cls + '" data-s1a="' + v + '">' + v + '</button>';
      }).join('');
      var msg = '수를 눌러서 범위 안에 있는지 확인해 보세요!';
      if (st.last != null) {
        var v = st.last, ok = member(v, mode);
        if (mode === 0) msg = ok ? '✅ ' + v + josa(v, '은/는') + ' 4 이상 8 이하에 들어가요! (● 끝 수 포함)' : '❌ ' + v + josa(v, '은/는') + ' 4보다 작거나 8보다 커요.';
        else msg = ok ? '✅ ' + v + josa(v, '은/는') + ' 4 초과 8 미만 안에 있어요!' : (v === 4 ? '❌ 4 초과는 4를 포함하지 않아요! (○ 빈 동그라미)' : v === 8 ? '❌ 8 미만은 8을 포함하지 않아요! (○ 빈 동그라미)' : '❌ ' + v + josa(v, '은/는') + ' 범위 밖이에요.');
      }
      root.innerHTML =
        '<div class="cc-title"><span class="badge">1단원 개념 ①</span> 이상·이하 vs 초과·미만</div>' +
        '<div class="s52-tabs">' +
          '<button type="button" class="s52-tab' + (mode === 0 ? ' on' : '') + '" data-s1a-mode="0">4 이상 8 이하 ●</button>' +
          '<button type="button" class="s52-tab' + (mode === 1 ? ' on' : '') + '" data-s1a-mode="1">4 초과 8 미만 ○</button>' +
        '</div>' +
        '<div class="s52-split s52-s1-split">' +
          '<div class="s52-split-l"><div class="viz-box s52-s1-viz">' + rangeCardSVG(mode) +
            '<div class="s52-legend"><span><i style="background:#ff6a00"></i>● 끝 수를 <b>포함</b> (이상·이하)</span><span><i style="background:#fff;border:2px solid #ff6a00"></i>○ 끝 수를 <b>포함 안 함</b> (초과·미만)</span></div>' +
          '</div></div>' +
          '<div class="s52-split-r"><div class="cc-try">' +
            '<div class="cc-try-q">👉 이 수가 범위 안에 들어갈까요? 눌러서 확인!</div>' +
            '<div class="try-grid">' + chips + '</div>' +
            '<div class="try-msg ' + (st.last != null && member(st.last, mode) ? 'good' : 'warn') + '">' + msg + '</div>' +
          '</div></div>' +
        '</div>';
      root.querySelectorAll('[data-s1a-mode]').forEach(function (b) { b.addEventListener('click', function () { S52.sandbox.s1a.mode = Number(b.getAttribute('data-s1a-mode')); S52.sandbox.s1a.last = null; try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-s1a]').forEach(function (b) { b.addEventListener('click', function () { S52.sandbox.s1a.last = Number(b.getAttribute('data-s1a')); try { if (member(S52.sandbox.s1a.last, mode)) SFX.correct(); else SFX.wrong(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 1단원 개념 ② : 올림·버림·반올림 비교 ---------- */
  function digitsHTML(n, place) {
    var str = String(n), placeIdx = str.length - String(place).length; /* place 자리의 인덱스 */
    var h = '<div class="s52-digits">';
    for (var i = 0; i < str.length; i++) {
      var cls = 's52-digit';
      if (i === placeIdx) cls += ' place';
      if (i === placeIdx + 1) cls += ' round';
      h += '<span class="' + cls + '">' + str[i] + '</span>';
    }
    h += '</div>';
    return h;
  }
  function cardS1b(root) {
    if (!S52.sandbox.s1b) S52.sandbox.s1b = { place: 10, n: 472 };
    function newNum(place) {
      var n; do { n = place === 10 ? rnd(120, 989) : rnd(110, 980); } while (n % place === 0);
      return n;
    }
    function paint() {
      var st = S52.sandbox.s1b, place = st.place, n = st.n;
      var oth = { '올림': roundTo(n, place, '올림'), '버림': roundTo(n, place, '버림'), '반올림': roundTo(n, place, '반올림') };
      var dn = BELOW[place], dg = Math.floor(n / (place / 10)) % 10;
      var cards = ['올림', '버림', '반올림'].map(function (m) {
        var note = m === '올림' ? (dn + ' 수가 1~9 → 올려요 ↑') : m === '버림' ? (dn + ' 수를 그대로 버려요 ↓') : (dg >= 5 ? dg + ' ≥ 5 → 올려요 ↑' : dg + ' ≤ 4 → 버려요 ↓');
        return '<div class="s52-rcard"><div class="s52-rc-h">' + m + '</div><div class="s52-rc-v">' + fmtNum(oth[m]) + '</div><div class="s52-rc-note">' + note + '</div></div>';
      }).join('');
      var from = oth['버림'] - place, to = oth['올림'] + place;
      var line = numberLineSVG(from, to, place / 10, [oth['버림'], oth['올림']], [{ v: n, kind: 'arrow', color: '#ff6a00', label: fmtNum(n) }], { aria: '어림 수직선', w: 520, h: 110 });
      root.innerHTML =
        '<div class="cc-title"><span class="badge">1단원 개념 ②</span> 올림·버림·반올림 비교</div>' +
        '<div class="s52-tabs">' +
          '<button type="button" class="s52-tab' + (place === 10 ? ' on' : '') + '" data-s1b-place="10">십의 자리</button>' +
          '<button type="button" class="s52-tab' + (place === 100 ? ' on' : '') + '" data-s1b-place="100">백의 자리</button>' +
          '<button type="button" class="s52-tab s52-tab-refresh" data-s1b-new="1">새 숫자 ↻</button>' +
        '</div>' +
        '<div class="s52-split s52-s1b-split">' +
          '<div class="s52-split-l">' +
            '<div class="s52-round-top">' + digitsHTML(n, place) +
              '<div class="s52-round-legend"><span class="lg place">밑줄 = 구하려는 자리 (' + PLACE[place] + ')</span><span class="lg round">동그라미 = 보고 판단하는 수 (' + dn + ')</span></div>' +
            '</div>' +
            '<div class="viz-box">' + line + '</div>' +
          '</div>' +
          '<div class="s52-split-r">' +
            '<div class="s52-rcards">' + cards + '</div>' +
            '<div class="s52-tip">💡 세 방법 모두 <b>' + PLACE[place] + '</b>까지 나타내요. <b>' + dn + ' 수</b>를 0~9 중 무엇으로 보느냐만 달라요!</div>' +
          '</div>' +
        '</div>';
      root.querySelectorAll('[data-s1b-place]').forEach(function (b) { b.addEventListener('click', function () { S52.sandbox.s1b.place = Number(b.getAttribute('data-s1b-place')); S52.sandbox.s1b.n = newNum(S52.sandbox.s1b.place); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-s1b-new]').forEach(function (b) { b.addEventListener('click', function () { S52.sandbox.s1b.n = newNum(S52.sandbox.s1b.place); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 2단원 개념 ① : 분수 × 자연수 ---------- */
  function cardS2a(root) {
    if (!S52.sandbox.s2a) S52.sandbox.s2a = { a: 3, b: 8, k: 2 };
    function paint() {
      var st = S52.sandbox.s2a, a = st.a, b = st.b, k = st.k;
      var n = a * k, g = gcdN(n, b), r = reduceFrac(n, b);
      var bars = '';
      for (var i = 0; i < k; i++) bars += '<div class="s52-rep-row"><span class="s52-rep-n">' + (i + 1) + '묶음</span>' + ezBar(a, b, 'on', '') + '</div>';
      var reducedTxt = g > 1 ? fracHTML(n, b, 'md') + ' <span class="s52-eq-op">=</span> ' + fracHTML(n / g, b / g, 'md') + '<span class="s52-gcd">÷' + g + ' 약분</span>' : fracHTML(n, b, 'md');
      root.innerHTML =
        '<div class="cc-title"><span class="badge">2단원 개념 ①</span> 분수 × 자연수 (자연수 × 분수)</div>' +
        '<div class="s52-tabs">' +
          '<button type="button" class="s52-tab' + (a === 3 && b === 8 ? ' on' : '') + '" data-s2a-p="3,8">' + fracHTML(3, 8, 'sm') + '</button>' +
          '<button type="button" class="s52-tab' + (a === 2 && b === 5 ? ' on' : '') + '" data-s2a-p="2,5">' + fracHTML(2, 5, 'sm') + '</button>' +
          '<button type="button" class="s52-tab' + (a === 5 && b === 9 ? ' on' : '') + '" data-s2a-p="5,9">' + fracHTML(5, 9, 'sm') + '</button>' +
        '</div>' +
        '<div class="s52-tabs s52-tabs-sm">' +
          [2, 3, 4, 5].map(function (kk) { return '<button type="button" class="s52-tab s52-tab-k' + (k === kk ? ' on' : '') + '" data-s2a-k="' + kk + '">× ' + kk + '</button>'; }).join('') +
        '</div>' +
        '<div class="s52-split s52-s2a-split">' +
          '<div class="s52-split-l"><div class="s52-rep-rows">' + bars + '</div></div>' +
          '<div class="s52-split-r s52-rep-side">' +
            '<div class="s52-rep-sum"><span class="s52-eq-big">' + fracHTML(a, b, 'md') + ' × ' + k + ' = ' + reducedTxt + '</span></div>' +
            '<div class="s52-rep-note">분자 ' + a + ' × ' + k + ' = <b>' + n + '</b>, 분모는 그대로 <b>' + b + '</b>' + (g > 1 ? ' → 공약수 ' + g + '으로 약분!' : ' (더 약분할 수 없어요)') + '</div>' +
            '<div class="s52-tip">💡 분수 ' + fracHTML(a, b, 'sm') + '이 <b>' + k + '묶음</b> → 칠한 칸이 ' + a + '칸 × ' + k + ' = <b>' + n + '칸</b>! 분모(한 묶음의 칸 수)는 그대로예요.</div>' +
          '</div>' +
        '</div>';
      root.querySelectorAll('[data-s2a-p]').forEach(function (b2) { b2.addEventListener('click', function () { var p = b2.getAttribute('data-s2a-p').split(','); S52.sandbox.s2a.a = Number(p[0]); S52.sandbox.s2a.b = Number(p[1]); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-s2a-k]').forEach(function (b2) { b2.addEventListener('click', function () { S52.sandbox.s2a.k = Number(b2.getAttribute('data-s2a-k')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 2단원 개념 ② : 분수 × 분수 (격자 넓이 겹침) — v5.8.3 3단계 이야기 + 가로 2열 ---------- */
  function fracGridStepSVG(a, b, c, d, step) {
    var S = 52, ox = 58, oy = 42, W = ox + b * S + 96, H = oy + d * S + 16;
    var s = '<svg class="r4-svg s52-svg s52-s2b-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="분수 곱셈 격자 ' + (step + 1) + '단계">';
    var r, col;
    if (step === 0) {
      for (col = 0; col < b; col++) {
        s += '<rect x="' + (ox + col * S) + '" y="' + oy + '" width="' + S + '" height="' + (d * S) + '" fill="' + (col < a ? '#bfdbfe' : '#ffffff') + '" stroke="#475569" stroke-width="2.4"/>';
      }
    } else if (step === 1) {
      for (col = 0; col < b; col++) {
        if (col < a) {
          for (r = 0; r < d; r++) {
            s += '<rect x="' + (ox + col * S) + '" y="' + (oy + r * S) + '" width="' + S + '" height="' + S + '" fill="' + (r < c ? '#fb923c' : '#bfdbfe') + '" stroke="#475569" stroke-width="2.2"/>';
          }
        } else {
          s += '<rect x="' + (ox + col * S) + '" y="' + oy + '" width="' + S + '" height="' + (d * S) + '" fill="#ffffff" stroke="#475569" stroke-width="2.4"/>';
          for (r = 1; r < d; r++) s += '<line x1="' + (ox + col * S) + '" y1="' + (oy + r * S) + '" x2="' + (ox + (col + 1) * S) + '" y2="' + (oy + r * S) + '" stroke="#cbd5e1" stroke-width="1.8" stroke-dasharray="5 4"/>';
        }
      }
    } else {
      for (r = 0; r < d; r++) for (col = 0; col < b; col++) {
        var fill = (col < a && r < c) ? '#fb923c' : '#ffffff';
        s += '<rect x="' + (ox + col * S) + '" y="' + (oy + r * S) + '" width="' + S + '" height="' + S + '" fill="' + fill + '" stroke="#475569" stroke-width="2"/>';
      }
    }
    var xw = a * S;
    s += '<path d="M ' + ox + ' ' + (oy - 9) + ' H ' + (ox + xw) + '" stroke="#2563eb" stroke-width="6" stroke-linecap="round"/>';
    s += '<text x="' + (ox + xw / 2) + '" y="' + (oy - 18) + '" text-anchor="middle" font-size="19" font-weight="900" fill="#1d4ed8">' + a + '/' + b + '</text>';
    if (step >= 1) {
      var yh = c * S;
      s += '<path d="M ' + (ox - 11) + ' ' + oy + ' V ' + (oy + yh) + '" stroke="#7c3aed" stroke-width="6" stroke-linecap="round"/>';
      s += '<text x="' + (ox - 19) + '" y="' + (oy + yh / 2 + 7) + '" text-anchor="end" font-size="19" font-weight="900" fill="#6d28d9">' + c + '/' + d + '</text>';
    }
    if (step === 1) {
      s += '<text x="' + (ox + b * S + 8) + '" y="' + (oy + d * S / 2 - 2) + '" font-size="15" font-weight="900" fill="#c2410c">' + (a * c) + '칸</text>';
      s += '<text x="' + (ox + b * S + 8) + '" y="' + (oy + d * S / 2 + 17) + '" font-size="14" font-weight="900" fill="#c2410c">주황 칸</text>';
    } else if (step === 2) {
      s += '<text x="' + (ox + b * S + 8) + '" y="' + (oy + d * S / 2 - 2) + '" font-size="15" font-weight="900" fill="#c2410c">' + (a * c) + '/' + (b * d) + '</text>';
      s += '<text x="' + (ox + b * S + 8) + '" y="' + (oy + d * S / 2 + 17) + '" font-size="14" font-weight="900" fill="#c2410c">겹친 칸</text>';
    }
    return s + '</svg>';
  }
  function cardS2b(root) {
    var presets = [[2, 3, 3, 4], [1, 2, 2, 3], [3, 5, 2, 3]];
    if (!S52.sandbox.s2b) S52.sandbox.s2b = { idx: 0, cancel: false, step: 0 };
    function paint() {
      var st = S52.sandbox.s2b, p = presets[st.idx]; var a = p[0], b = p[1], c = p[2], d = p[3];
      var step = st.step || 0;
      var n = a * c, dd = b * d, r = reduceFrac(n, dd);
      var g1 = gcdN(a, d), g2 = gcdN(c, b);
      var tabs = presets.map(function (pp, i) { return '<button type="button" class="s52-tab' + (st.idx === i ? ' on' : '') + '" data-s2b-p="' + i + '">' + fracHTML(pp[0], pp[1], 'sm') + ' × ' + fracHTML(pp[2], pp[3], 'sm') + '</button>'; }).join('');
      var stepDefs = [
        { t: '① ' + a + '/' + b + ' 먼저 칠하기', cap: '먼저 전체 1판을 <b>' + b + '조각</b>으로 나눠서 <b>' + a + '조각</b>만 챙겨요 (<b>' + a + '/' + b + '</b>).' },
        { t: '② 그중 ' + c + '/' + d + ' 칠하기', cap: '이제 챙긴 <b>' + a + '/' + b + '의 ' + c + '/' + d + '</b>만큼(' + d + '줄 중 ' + c + '줄) 주황으로 칠해요!' },
        { t: '③ 전체 몇 칸?', cap: '빈칸까지 똑같이 나눠야 전체 크기를 알 수 있어요 → 전체 <b>' + dd + '칸</b> 중 주황 <b>' + n + '칸</b> = <b>' + n + '/' + dd + (r.g > 1 ? ' = ' + r.n + '/' + r.d : '') + '</b>!' }
      ];
      var stepBar = '<div class="s52-tabs s52-tabs-sm s52-s2b-steps">' +
        stepDefs.map(function (sd, i) { return '<button type="button" class="s52-tab s52-tab-k' + (step === i ? ' on' : '') + '" data-s2b-step="' + i + '">' + sd.t + '</button>'; }).join('') +
        '<button type="button" class="s52-tab s52-tab-k s52-s2b-prev" data-s2b-prev="1"' + (step === 0 ? ' disabled' : '') + '>◀ 이전</button>' +
        '<button type="button" class="s52-tab s52-tab-k s52-s2b-next" data-s2b-next="1"' + (step >= 2 ? ' disabled' : '') + '>다음 단계 ▶</button>' +
        '</div>';
      var legRows =
        '<div class="s52-gs-row"><span class="dot blue"></span>가로 ' + fracHTML(a, b, 'sm') + ' → ' + b + '칸 중 ' + a + '칸</div>' +
        (step >= 1 ? '<div class="s52-gs-row"><span class="dot purple"></span>세로 ' + fracHTML(c, d, 'sm') + ' → ' + d + '줄 중 ' + c + '줄</div>' : '') +
        (step >= 1 ? '<div class="s52-gs-row"><span class="dot orange"></span>' + (step === 2 ? '겹친' : '주황') + ' 칸 = ' + a + ' × ' + c + ' = <b>' + n + '칸</b></div>' : '') +
        (step === 2 ? '<div class="s52-gs-row"><span class="dot white"></span>전체 칸 = ' + b + ' × ' + d + ' = <b>' + dd + '칸</b></div>' : '');
      var eqArea = '';
      if (step === 2) {
        var cancelHTML = '';
        if (st.cancel) {
          var ca = a / g1, cd = d / g1, cc = c / g2, cb = b / g2;
          var any = (g1 > 1 || g2 > 1);
          function cel(o, nn, cut) { return cut ? '<span class="s52-cx"><s>' + o + '</s><i>' + nn + '</i></span>' : String(o); }
          var f1 = '<span class="frac md s52-cfrac"><span class="num">' + cel(a, ca, g1 > 1) + '</span><span class="mid"></span><span class="den">' + cel(b, cb, g2 > 1) + '</span></span>';
          var f2 = '<span class="frac md s52-cfrac"><span class="num">' + cel(c, cc, g2 > 1) + '</span><span class="mid"></span><span class="den">' + cel(d, cd, g1 > 1) + '</span></span>';
          cancelHTML = '<div class="s52-cancel cc">' +
            '<span class="s52-cc-hint">' + (any ? (g1 > 1 ? a + '와 ' + d + '를 ' + g1 + josa(g1, '으로/로') + ' ' : '') + (g2 > 1 ? (g1 > 1 ? ', ' : '') + c + '와 ' + b + '를 ' + g2 + josa(g2, '으로/로') + ' ' : '') + '약분!' : '대각선으로 약분할 수 없어요') + '</span>' +
            '<span class="s52-cc-row">' + f1 + ' <span class="s52-eq-op">×</span> ' + f2 + ' <span class="s52-eq-op">=</span> <b>' + fracHTML(ca * cc, cb * cd, 'md') + '</b>' +
            (ca * cc === r.n && cb * cd === r.d ? '' : ' <span class="s52-eq-op">=</span> ' + fracHTML(r.n, r.d, 'md')) + '</span></div>';
        } else {
          cancelHTML = '<div class="s52-cancel">' + fracHTML(a, b, 'md') + ' <span class="s52-eq-op">×</span> ' + fracHTML(c, d, 'md') + ' <span class="s52-eq-op">=</span> ' + fracHTML(n, dd, 'md') +
            (r.g > 1 ? ' <span class="s52-eq-op">=</span> ' + fracHTML(r.n, r.d, 'md') + '<span class="s52-gcd">÷' + r.g + ' 약분</span>' : '') + '</div>';
        }
        eqArea =
          '<div class="s52-cancel-wrap">' + cancelHTML + '</div>' +
          '<div class="s52-s2b-ctrl"><button type="button" class="s52-toggle' + (st.cancel ? ' on' : '') + '" data-s2b-cancel="1">' + (st.cancel ? '✓ 대각선 약분 먼저! (켜짐)' : '✂️ 대각선 약분 먼저!') + '</button>' +
          '<button type="button" class="s52-tab s52-tab-k s52-c2c-link" data-s2b-why="1">왜 대각선으로 약분돼요? →</button></div>';
      }
      root.innerHTML =
        '<div class="cc-title"><span class="badge">2단원 개념 ②</span> 분수 × 분수 (격자 넓이 겹침)</div>' +
        '<div class="s52-tabs">' + tabs + '</div>' +
        stepBar +
        '<div class="s52-split s52-s2b-split">' +
          '<div class="s52-split-l s52-s2b-grid">' + fracGridStepSVG(a, b, c, d, step) + '</div>' +
          '<div class="s52-split-r s52-s2b-side">' +
            legRows +
            '<div class="s52-s2b-cap">' + stepDefs[step].cap + '</div>' +
            eqArea +
          '</div>' +
        '</div>';
      root.querySelectorAll('[data-s2b-p]').forEach(function (b2) { b2.addEventListener('click', function () { S52.sandbox.s2b.idx = Number(b2.getAttribute('data-s2b-p')); S52.sandbox.s2b.step = 0; S52.sandbox.s2b.cancel = false; try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-s2b-step]').forEach(function (b2) { b2.addEventListener('click', function () { S52.sandbox.s2b.step = Number(b2.getAttribute('data-s2b-step')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      var pv = root.querySelector('[data-s2b-prev]'); if (pv) pv.addEventListener('click', function () { if (S52.sandbox.s2b.step > 0) { S52.sandbox.s2b.step--; try { SFX.swoosh(); } catch (e) {} paint(); } });
      var nx = root.querySelector('[data-s2b-next]'); if (nx) nx.addEventListener('click', function () { if (S52.sandbox.s2b.step < 2) { S52.sandbox.s2b.step++; try { SFX.correct(); } catch (e) {} paint(); } });
      root.querySelectorAll('[data-s2b-cancel]').forEach(function (b2) { b2.addEventListener('click', function () { S52.sandbox.s2b.cancel = !S52.sandbox.s2b.cancel; try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-s2b-why]').forEach(function (b2) { b2.addEventListener('click', function () { try { SFX.swoosh(); } catch (e) {} var nx2 = document.getElementById('concept-next'); if (nx2 && !nx2.hidden) nx2.click(); }); });
    }
    paint();
  }

  /* ---------- 3단원 개념 ① : 도형의 합동 ---------- */
  function congruenceSVG(tab, overlap) {
    var A = [[150, 40], [70, 166], [240, 152]];
    var B = A.map(function (p) { return [p[0] + 276, p[1]]; });
    var la = ['ㄱ', 'ㄴ', 'ㄷ'], lb = ['ㄹ', 'ㅁ', 'ㅂ'];
    var cols = ['#dc2626', '#2563eb', '#16a34a'];
    var pairs = [[0, 1], [1, 2], [2, 0]];
    var off = [[0, -17], [-26, 21], [26, 19]];
    function pts(T) { return T.map(function (p) { return p[0] + ',' + p[1]; }).join(' '); }
    function arc(T, i, col) {
      var p = T[i], u = T[(i + 1) % 3], v = T[(i + 2) % 3];
      var r = 30;
      var a1 = Math.atan2(u[1] - p[1], u[0] - p[0]), a2 = Math.atan2(v[1] - p[1], v[0] - p[0]);
      var da = a2 - a1; while (da <= -Math.PI) da += 2 * Math.PI; while (da > Math.PI) da -= 2 * Math.PI;
      var x1 = p[0] + r * Math.cos(a1), y1 = p[1] + r * Math.sin(a1), x2 = p[0] + r * Math.cos(a1 + da), y2 = p[1] + r * Math.sin(a1 + da);
      return '<path d="M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' A ' + r + ' ' + r + ' 0 0 ' + (da > 0 ? 1 : 0) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '" fill="none" stroke="' + col + '" stroke-width="5" stroke-linecap="round"/>';
    }
    function group(T, ti) {
      var names = ti ? lb : la, h = '';
      h += '<polygon points="' + pts(T) + '" fill="' + (ti ? 'rgba(250,204,21,.28)' : 'rgba(56,189,248,.25)') + '" stroke="' + (ti ? '#b45309' : '#1d4ed8') + '" stroke-width="2.6" stroke-linejoin="round"/>';
      if (tab === 'side') pairs.forEach(function (pr, i) { h += '<line x1="' + T[pr[0]][0] + '" y1="' + T[pr[0]][1] + '" x2="' + T[pr[1]][0] + '" y2="' + T[pr[1]][1] + '" stroke="' + cols[i] + '" stroke-width="7" stroke-linecap="round" opacity=".85"/>'; });
      if (tab === 'angle') [0, 1, 2].forEach(function (i) { h += arc(T, i, cols[i]); });
      T.forEach(function (p, i) {
        var c = tab === 'pt' ? cols[i] : '#0b1930';
        var rad = tab === 'pt' ? 5.5 : 3.6;
        h += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + rad + '" fill="' + c + '"/>';
        if (tab === 'pt') h += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="11" fill="none" stroke="' + cols[i] + '" stroke-width="2.5" opacity=".7"/>';
        h += '<text class="s52-vl' + (ti ? ' lbl-p' + i : '') + '" x="' + (p[0] + off[i][0]) + '" y="' + (p[1] + off[i][1]) + '" font-size="18" font-weight="900" fill="' + (tab === 'pt' ? cols[i] : '#0b1930') + '" text-anchor="middle">' + names[i] + '</text>';
      });
      return h;
    }
    var s = '<svg class="r4-svg s52-svg" viewBox="0 0 580 208" role="img" aria-label="합동인 두 삼각형">';
    s += '<g class="s52-cong-a">' + group(A, 0) + '</g>';
    s += '<g class="s52-cong-b">' + group(B, 1) + '</g>';
    s += '</svg>';
    return s;
  }
  function cardS3a(root) {
    if (!S52.sandbox.s3a) S52.sandbox.s3a = { tab: 'pt', overlap: false, _shown: false };
    function paint() {
      var st = S52.sandbox.s3a;
      var from = (st._shown !== st.overlap) ? st._shown : st.overlap;
      var tabs = [['pt', '대응점'], ['side', '대응변'], ['angle', '대응각']].map(function (t) {
        return '<button type="button" class="s52-tab' + (st.tab === t[0] ? ' on' : '') + '" data-s3a-tab="' + t[0] + '">' + t[1] + '</button>';
      }).join('');
      var explain = st.tab === 'pt' ? '같은 색 점끼리 대응해요: <b>ㄱ↔ㄹ</b>, <b>ㄴ↔ㅁ</b>, <b>ㄷ↔ㅂ</b> — 꼭짓점을 쓰인 순서대로 짝지어요!'
        : st.tab === 'side' ? '같은 색 변끼리 대응해요: <b>ㄱㄴ↔ㄹㅁ</b>, <b>ㄴㄷ↔ㅁㅂ</b>, <b>ㄷㄱ↔ㅂㄹ</b> — 대응변의 길이는 서로 같아요!'
        : '같은 색 호끼리 대응해요: <b>각 ㄱ↔각 ㄹ</b>, <b>각 ㄴ↔각 ㅁ</b>, <b>각 ㄷ↔각 ㅂ</b> — 대응각의 크기는 서로 같아요!';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">3단원 개념 ①</span> 도형의 합동 — 대응점·대응변·대응각</div>' +
        '<div class="s52-tabs">' + tabs +
          '<button type="button" class="s52-toggle' + (st.overlap ? ' on' : '') + '" data-s3a-overlap="1">' + (st.overlap ? '✓ 겹쳐 보기 (포개짐)' : '🔁 겹쳐 보기') + '</button>' +
        '</div>' +
        '<div class="s52-split s52-s3a-split">' +
          '<div class="s52-split-l"><div class="viz-box s52-cong-box">' +
            '<div class="s52-cong-stage' + (from ? ' overlap' : '') + '">' + congruenceSVG(st.tab, st.overlap) + '</div>' +
          '</div></div>' +
          '<div class="s52-split-r">' +
            '<div class="s52-cong-note">' + explain + '</div>' +
            '<div class="s52-tip">💡 <b>합동</b>: 모양과 크기가 완전히 같아서 <b>포개어지는</b> 두 도형! 대응변의 길이, 대응각의 크기가 모두 같아요.</div>' +
          '</div>' +
        '</div>';
      root.querySelectorAll('[data-s3a-tab]').forEach(function (b) { b.addEventListener('click', function () { S52.sandbox.s3a.tab = b.getAttribute('data-s3a-tab'); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-s3a-overlap]').forEach(function (b) { b.addEventListener('click', function () { S52.sandbox.s3a.overlap = !S52.sandbox.s3a.overlap; try { (S52.sandbox.s3a.overlap ? SFX.correct : SFX.swoosh)(); } catch (e) {} paint(); }); });
      st._shown = st.overlap;
      if (from !== st.overlap) {
        var stageEl = root.querySelector('.s52-cong-stage');
        if (stageEl) requestAnimationFrame(function () { requestAnimationFrame(function () { if (stageEl) stageEl.classList.toggle('overlap', st.overlap); }); });
      }
    }
    paint();
  }

  /* ---------- 3단원 개념 ② : 선대칭도형 vs 점대칭도형 ---------- */
  function lineSymSVG(folded) {
    var s = '<svg class="r4-svg s52-svg" viewBox="0 0 320 180" role="img" aria-label="선대칭 접기">';
    s += '<g class="s52-half left"><polygon points="150,28 98,28 62,90 100,152 150,152" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="3" stroke-linejoin="round"/></g>';
    s += '<g class="s52-half right' + (folded ? ' folded' : '') + '"><polygon points="150,28 202,28 238,90 200,152 150,152" fill="#fde68a" stroke="#b45309" stroke-width="3" stroke-linejoin="round"/></g>';
    s += '<line x1="150" y1="14" x2="150" y2="166" stroke="#ff6a00" stroke-width="3.2" stroke-dasharray="8 5"/>';
    s += '<text x="150" y="12" font-size="12" font-weight="900" fill="#c2410c" text-anchor="middle">대칭축</text>';
    s += '</svg>';
    return s;
  }
  function pointSymSVG(angle) {
    var P = [[46, 46], [100, 30], [116, 70], [76, 100], [52, 78]];
    var Q = P.map(function (p) { return [300 - p[0], 160 - p[1]]; });
    function pts(a) { return a.map(function (p) { return p[0] + ',' + p[1]; }).join(' '); }
    var s = '<svg class="r4-svg s52-svg" viewBox="0 0 320 180" role="img" aria-label="점대칭 180도 회전">';
    s += '<g class="s52-ptrot" data-angle="' + angle + '" style="transform-origin:150px 80px;transform:rotate(' + angle + 'deg)">';
    s += '<polygon points="' + pts(P) + '" fill="#fdba74" stroke="#c2410c" stroke-width="3" stroke-linejoin="round"/>';
    s += '<polygon points="' + pts(Q) + '" fill="#fdba74" stroke="#c2410c" stroke-width="3" stroke-linejoin="round"/>';
    s += '<circle cx="46" cy="46" r="5.5" fill="#7c2d12"/><circle cx="254" cy="114" r="5.5" fill="#7c2d12"/>';
    s += '</g>';
    s += '<circle cx="150" cy="80" r="6" fill="#ff6a00" stroke="#7c2d00" stroke-width="2"/>';
    s += '<text x="150" y="102" font-size="13" font-weight="900" fill="#c2410c" text-anchor="middle">중심 ㅇ</text>';
    s += '</svg>';
    return s;
  }
  function cardS3b(root) {
    if (!S52.sandbox.s3b) S52.sandbox.s3b = { tab: 'line', folded: false, angle: 0, _shownFold: false };
    var raf = null;
    function paint() {
      var st = S52.sandbox.s3b;
      var foldFrom = (st._shownFold !== st.folded) ? st._shownFold : st.folded;
      if (st.tab === 'line') {
        root.innerHTML =
          '<div class="cc-title"><span class="badge">3단원 개념 ②</span> 선대칭도형 vs 점대칭도형</div>' +
          '<div class="s52-tabs">' +
            '<button type="button" class="s52-tab on" data-s3b-tab="line">🪞 선대칭 (접기)</button>' +
            '<button type="button" class="s52-tab" data-s3b-tab="point">🔄 점대칭 (180° 돌리기)</button>' +
          '</div>' +
          '<div class="s52-split s52-s3b-split">' +
            '<div class="s52-split-l"><div class="s52-sym-stage">' + lineSymSVG(foldFrom) + '</div></div>' +
            '<div class="s52-split-r">' +
              '<div class="s52-sym-side">' +
                '<div class="s52-sym-note">' + (st.folded ? '✂️ 오른쪽을 접었더니 왼쪽과 <b>정확히 포개졌어요</b> → 선대칭도형! 대칭축은 대응점을 이은 선분을 수직으로 이등분해요.' : '대칭축(점선)을 따라 오른쪽을 접으면 왼쪽과 포개질까요?') + '</div>' +
                '<button type="button" class="s52-toggle' + (st.folded ? ' on' : '') + '" data-s3b-fold="1">' + (st.folded ? '↩️ 펼치기' : '🪞 접어 보기') + '</button>' +
              '</div>' +
              '<div class="s52-tip">💡 <b>선대칭도형</b>: 어떤 직선(대칭축)을 따라 접었을 때 양쪽이 완전히 포개지는 도형!</div>' +
            '</div>' +
          '</div>';
      } else {
        root.innerHTML =
          '<div class="cc-title"><span class="badge">3단원 개념 ②</span> 선대칭도형 vs 점대칭도형</div>' +
          '<div class="s52-tabs">' +
            '<button type="button" class="s52-tab" data-s3b-tab="line">🪞 선대칭 (접기)</button>' +
            '<button type="button" class="s52-tab on" data-s3b-tab="point">🔄 점대칭 (180° 돌리기)</button>' +
          '</div>' +
          '<div class="s52-split s52-s3b-split">' +
            '<div class="s52-split-l"><div class="s52-sym-stage" id="s52-pt-stage">' + pointSymSVG(st.angle) + '</div></div>' +
            '<div class="s52-split-r">' +
              '<div class="s52-sym-side">' +
                '<div class="s52-sym-note">' + (Math.round(st.angle) >= 179 ? '🎯 180° 돌렸더니 처음 모양과 <b>똑같이 겹쳤어요</b> → 점대칭도형! 대응점을 이은 선분은 중심 ㅇ에 의해 반으로 나뉘어요.' : '중심 ㅇ을 잡고 ' + Math.round(st.angle) + '° 돌렸어요. 180°까지 돌려 보세요!') + '</div>' +
                '<input type="range" min="0" max="180" step="1" value="' + Math.round(st.angle) + '" class="s52-slider" id="s52-pt-range" aria-label="회전 각도">' +
                '<button type="button" class="s52-toggle" data-s3b-spin="1">🔄 180° 회전!</button>' +
              '</div>' +
              '<div class="s52-tip">💡 <b>점대칭도형</b>: 한 점(대칭의 중심)을 중심으로 180° 돌렸을 때 처음과 똑같이 포개지는 도형!</div>' +
            '</div>' +
          '</div>';
      }
      root.querySelectorAll('[data-s3b-tab]').forEach(function (b) { b.addEventListener('click', function () { S52.sandbox.s3b.tab = b.getAttribute('data-s3b-tab'); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-s3b-fold]').forEach(function (b) { b.addEventListener('click', function () { S52.sandbox.s3b.folded = !S52.sandbox.s3b.folded; try { (S52.sandbox.s3b.folded ? SFX.correct : SFX.swoosh)(); } catch (e) {} paint(); }); });
      if (st.tab === 'line' && foldFrom !== st.folded) {
        var halfEl = root.querySelector('.s52-half.right');
        if (halfEl) requestAnimationFrame(function () { requestAnimationFrame(function () { if (halfEl) halfEl.classList.toggle('folded', st.folded); }); });
      }
      st._shownFold = st.folded;
      var rg = root.querySelector('#s52-pt-range');
      if (rg) rg.addEventListener('input', function () { setAngle(Number(rg.value)); });
      root.querySelectorAll('[data-s3b-spin]').forEach(function (b) { b.addEventListener('click', function () { spinTo(180); }); });
    }
    function setAngle(deg) {
      var st = S52.sandbox.s3b; st.angle = deg;
      var g = root.querySelector('.s52-ptrot'); if (g) g.style.transform = 'rotate(' + deg + 'deg)';
      var nt = root.querySelector('.s52-sym-note'); if (nt) nt.innerHTML = Math.round(deg) >= 179 ? '🎯 180° 돌렸더니 처음 모양과 <b>똑같이 겹쳤어요</b> → 점대칭도형! 대응점을 이은 선분은 중심 ㅇ에 의해 반으로 나뉘어요.' : '중심 ㅇ을 잡고 ' + Math.round(deg) + '° 돌렸어요. 180°까지 돌려 보세요!';
      var rg2 = root.querySelector('#s52-pt-range'); if (rg2) rg2.value = Math.round(deg);
    }
    function spinTo(target) {
      if (raf) cancelAnimationFrame(raf);
      var st = S52.sandbox.s3b; var from = st.angle, t0 = null, dur = 1200;
      function step(ts) {
        if (t0 == null) t0 = ts; var t = Math.min(1, (ts - t0) / dur); var e = 1 - Math.pow(1 - t, 3);
        setAngle(from + (target - from) * e);
        if (t < 1) raf = requestAnimationFrame(step); else { raf = null; try { SFX.correct(); } catch (e2) {} }
      }
      raf = requestAnimationFrame(step);
    }
    paint();
  }

  /* ============================================================
     v5.8.1 추가 인터랙티브 개념 카드
     · 2단원 개념 ③ 왜 대각선으로 약분돼요?
     · 4단원 개념 ①~④ (묶음·분수 / 100칸 모눈 / 왜 작아질까 / 소수점 이동·0 채우기)
     · 5단원 개념 ①~② (면·모서리·꼭짓점·평행·수직 / 겨냥도 vs 전개도)
     · 6단원 개념 ①~② (평균 고르게 나누기 / 가능성 0~1 눈금)
     ============================================================ */

  /* ---------- 2단원 개념 ③ : 왜 대각선으로 약분돼요? (v5.8.3 B안 2탭) ---------- */
  function s52Cfr(nH, dH, cls) { return '<span class="s52-cfr ' + (cls || '') + '"><span class="n">' + nH + '</span><span class="bar"></span><span class="d">' + dH + '</span></span>'; }
  function s52RotCall(rot) {
    return rot
      ? '<b>2×3을 90° 돌리면 3×2!</b> 가로 3칸이 한 줄 꽉 차서 결국 <b>4줄 중 2줄 = 2/4 = 1/2!</b>'
      : '👇 겹친 <b>2×3</b> 직사각형(가로 2칸 × 세로 3줄)을 <b>↻ 90°</b> 돌려 보세요!';
  }
  function s52RotGridSVG(rot) {
    var S = 54, C = 3, R = 4, ox = 76, oy = 52;
    var gw = C * S, gh = R * S, W = ox + gw + 98, H = oy + gh + 30;
    var s = '<svg class="r4-svg s52-svg s52-rot-svg' + (rot ? ' rot' : '') + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="2/3 곱하기 3/4 격자 90도 회전">';
    s += '<g class="s52-rot-base">';
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
      var cls = 's52-rot-cell';
      if (c < 2 && r < 3) cls += ' ov';
      else if (c < 2) cls += ' blue';
      else if (r < 3) cls += ' purple';
      else cls += ' white';
      s += '<rect class="' + cls + '" x="' + (ox + c * S) + '" y="' + (oy + r * S) + '" width="' + S + '" height="' + S + '" fill="#fff" stroke="#94a3b8" stroke-width="2.2"/>';
    }
    s += '</g>';
    s += '<g class="s52-rot-b23">';
    s += '<path d="M ' + ox + ' ' + (oy - 12) + ' v -6 H ' + (ox + 2 * S) + ' v 6" fill="none" stroke="#2563eb" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<text x="' + (ox + S) + '" y="' + (oy - 24) + '" font-size="22" font-weight="900" fill="#1d4ed8" text-anchor="middle">2/3</text>';
    s += '</g>';
    s += '<g class="s52-rot-b34">';
    s += '<path d="M ' + (ox - 12) + ' ' + oy + ' h -6 V ' + (oy + 3 * S) + ' h 6" fill="none" stroke="#7c3aed" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<text x="' + (ox - 22) + '" y="' + (oy + 1.5 * S + 8) + '" font-size="22" font-weight="900" fill="#6d28d9" text-anchor="end">3/4</text>';
    s += '</g>';
    s += '<g class="s52-rot-block">';
    for (var rr = 0; rr < 3; rr++) for (var cc = 0; cc < 2; cc++) {
      s += '<rect x="' + (ox + cc * S) + '" y="' + (oy + rr * S) + '" width="' + S + '" height="' + S + '" fill="#fb923c" stroke="#c2410c" stroke-width="2.4"/>';
    }
    s += '</g>';
    s += '<g class="s52-rot-res">';
    s += '<path d="M ' + ox + ' ' + (oy - 12) + ' v -6 H ' + (ox + gw) + ' v 6" fill="none" stroke="#15803d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<text x="' + (ox + 1.5 * S) + '" y="' + (oy - 24) + '" font-size="17" font-weight="900" fill="#15803d" text-anchor="middle">가로 3칸 꽉!</text>';
    var bx = ox + gw + 10;
    s += '<path d="M ' + bx + ' ' + (oy + 4) + ' h 6 v ' + (2 * S - 8) + ' h -6" fill="none" stroke="#c2410c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<text x="' + (bx + 14) + '" y="' + (oy + S + 6) + '" font-size="17" font-weight="900" fill="#c2410c">2줄</text>';
    s += '<path d="M ' + bx + ' ' + (oy + 2 * S + 4) + ' h 6 v ' + (2 * S - 8) + ' h -6" fill="none" stroke="#94a3b8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<text x="' + (bx + 14) + '" y="' + (oy + 3 * S + 6) + '" font-size="17" font-weight="900" fill="#64748b">2줄</text>';
    s += '<text x="' + (ox + gw / 2) + '" y="' + (oy + gh + 23) + '" font-size="18" font-weight="900" fill="#c2410c" text-anchor="middle">4줄 중 2줄 = 2/4 = 1/2</text>';
    s += '</g>';
    s += '</svg>';
    return s;
  }
  function cardS2c(root) {
    var presets = [[2, 3, 3, 4], [5, 6, 9, 10], [3, 5, 5, 6]];
    if (!S52.sandbox.s2c) S52.sandbox.s2c = { idx: 0, tab: 0, rot: false };
    function paint() {
      var st = S52.sandbox.s2c, p = presets[st.idx], a = p[0], b = p[1], c = p[2], d = p[3];
      var tab = st.tab || 0;
      var tabHTML =
        '<div class="s52-tabs s52-c2x-tabs">' +
          '<button type="button" class="s52-tab s52-tab-k s52-c2x-tab' + (tab === 0 ? ' on' : '') + '" data-s2c-tab="0">÷3 · ×3 상쇄!</button>' +
          '<button type="button" class="s52-tab s52-tab-k s52-c2x-tab' + (tab === 1 ? ' on' : '') + '" data-s2c-tab="1">↻ 90° 회전으로 보기</button>' +
        '</div>';
      var body = '';
      if (tab === 0) {
        var g1 = gcdN(a, d), g2 = gcdN(c, b);
        var complete2 = (g2 > 1 && c === b), complete1 = (g1 > 1 && a === d);
        var tk = [];
        tk.push('<span class="s52-c2x-tk' + (g1 > 1 ? (a === d ? ' hit' : ' soft') : '') + '">' + a + '</span>');
        tk.push('<span class="s52-c2x-op div">÷</span>');
        tk.push('<span class="s52-c2x-tk' + (g2 > 1 ? (c === b ? ' hit' : ' soft') : '') + '">' + b + '</span>');
        tk.push('<span class="s52-c2x-op mul">×</span>');
        tk.push('<span class="s52-c2x-tk' + (g2 > 1 ? (c === b ? ' hit' : ' soft') : '') + '">' + c + '</span>');
        tk.push('<span class="s52-c2x-op div">÷</span>');
        tk.push('<span class="s52-c2x-tk' + (g1 > 1 ? (a === d ? ' hit' : ' soft') : '') + '">' + d + '</span>');
        var chain = tk.join('');
        var notes = [];
        function pairNote(num, den, g) {
          if (g <= 1) return;
          if (num === den) {
            notes.push('<span class="s52-c2x-pill mul">× ' + num + '</span> ↔ <span class="s52-c2x-pill div">÷ ' + num + '</span> <b>' + num + '으로 나눴다가 다시 ' + num + '을 곱하면 제자리!</b>');
          } else {
            var rn2 = num / g, rd2 = den / g, txt = '';
            if (rn2 > 1) txt += '× ' + rn2 + ' ';
            if (rd2 > 1) txt += '÷ ' + rd2;
            notes.push('<span class="s52-c2x-pill mul">× ' + num + '</span> ↔ <span class="s52-c2x-pill div">÷ ' + den + '</span> <b>' + g + josa(g, '으로/로') + ' 약분 → ' + txt + '</b>');
          }
        }
        pairNote(c, b, g2);
        pairNote(a, d, g1);
        var leftNum, leftDen;
        if (complete2) { leftNum = a; leftDen = d; }
        else if (complete1) { leftNum = c; leftDen = b; }
        else { leftNum = (a / g1) * (c / g2); leftDen = (b / g2) * (d / g1); }
        var eq3;
        if (leftNum === leftDen) eq3 = '<b>' + leftNum + ' ÷ ' + leftDen + ' = 1</b>';
        else {
          var lr = reduceFrac(leftNum, leftDen);
          eq3 = '<b>' + leftNum + ' ÷ ' + leftDen + '</b> <span class="s52-eq-op">=</span> ' + s52Cfr(leftNum, leftDen) +
            (lr.g > 1 ? ' <span class="s52-gcd">÷' + lr.g + '</span> <span class="s52-eq-op">=</span> ' + s52Cfr(lr.n, lr.d, 'xs') : '');
        }
        var presetBtns = presets.map(function (pp, i) {
          return '<button type="button" class="s52-tab' + (st.idx === i ? ' on' : '') + '" data-s2c-p="' + i + '">' + fracHTML(pp[0], pp[1], 'sm') + '<span class="s52-c2x-x">×</span>' + fracHTML(pp[2], pp[3], 'sm') + '</button>';
        }).join('');
        var wayA = '<div class="s52-c2x-cc wayA">' +
            '<div class="s52-c2x-cc-h">방법 A · 끝에서 약분</div>' +
            '<div class="s52-c2x-cc-eq">' + fracHTML(5, 6, 'sm') + ' <span class="s52-c2x-smop">×</span> ' + fracHTML(9, 10, 'sm') + ' <span class="s52-c2x-smop">=</span> ' + fracHTML(45, 60, 'sm') + '</div>' +
            '<div class="s52-c2x-cc-eq">' + fracHTML(45, 60, 'sm') + ' <span class="s52-gcd">÷15</span> <span class="s52-c2x-smop">→</span> ' + fracHTML(3, 4, 'sm') + '</div>' +
            '<div class="s52-c2x-cc-n bad">숫자가 커져서 번거로움!</div>' +
          '</div>';
        var wayB = '<div class="s52-c2x-cc wayB">' +
            '<div class="s52-c2x-cc-h">방법 B · 미리(대각선) 약분</div>' +
            '<div class="s52-c2x-cc-eq">' + fracHTML(1, 2, 'sm') + ' <span class="s52-c2x-smop">×</span> ' + fracHTML(3, 2, 'sm') + ' <span class="s52-c2x-smop">=</span> ' + fracHTML(3, 4, 'sm') + '</div>' +
            '<div class="s52-c2x-cc-sub"><b>5</b>와 <b>10</b> <span class="s52-gcd">÷5</span> → 1, 2 &nbsp;·&nbsp; <b>9</b>와 <b>6</b> <span class="s52-gcd">÷3</span> → 3, 2</div>' +
            '<div class="s52-c2x-cc-n good">마법 공식이 아니라, 큰 수 약분하기 귀찮아서 <b>앞으로 당겨 온 지름길!</b></div>' +
          '</div>';
        body =
          '<div class="s52-tabs s52-tabs-sm s52-c2x-pre">' + presetBtns + '</div>' +
          '<div class="s52-split s52-c2x-split">' +
            '<div class="s52-split-l s52-c2x-stage">' +
              '<div class="s52-c2x-step"><div class="s52-c2x-k">① 분수를 나눗셈으로!</div>' +
                '<div class="s52-c2x-eq">' + fracHTML(a, b, 'md') + '<span class="s52-c2x-op">×</span>' + fracHTML(c, d, 'md') + '<span class="s52-eq-op">=</span><span class="s52-c2x-paren">(' + a + ' ÷ ' + b + ')</span><span class="s52-c2x-op">×</span><span class="s52-c2x-paren">(' + c + ' ÷ ' + d + ')</span></div>' +
                '<div class="s52-c2x-sub">' + a + '/' + b + ' = ' + a + '÷' + b + ', &nbsp;' + c + '/' + d + ' = ' + c + '÷' + d + '</div>' +
              '</div>' +
              '<div class="s52-c2x-step hot"><div class="s52-c2x-k">② ÷ 와 × 짝 맞추기 — 상쇄!</div>' +
                '<div class="s52-c2x-chain">' + chain + '</div>' +
                '<div class="s52-c2x-cn">' + notes.join('<br>') + '</div>' +
              '</div>' +
              '<div class="s52-c2x-step res"><div class="s52-c2x-k">③ 남은 것만 계산!</div>' +
                '<div class="s52-c2x-eq big">' + eq3 + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="s52-split-r s52-c2x-side">' +
              '<div class="s52-c2x-cmphead">⚡ 계산 방법 비교 — ' + fracHTML(5, 6, 'sm') + '<span class="s52-c2x-x">×</span>' + fracHTML(9, 10, 'sm') + '</div>' +
              '<div class="s52-c2x-cmp">' + wayA + wayB + '</div>' +
              '<div class="s52-warn">⚠️ <b>주의!</b> 덧셈(' + a + '/' + b + ' + ' + c + '/' + d + ')에선 절대 안 돼요! <b>곱셈(×)</b>일 때만 가능!</div>' +
              '<div class="s52-take"><b>💡 핵심!</b> 한 분수로 합치면 어차피 위·아래 짝! 대각선 약분은 그걸 미리 지워 두는 지름길이에요!</div>' +
            '</div>' +
          '</div>';
      } else {
        body =
          '<div class="s52-split s52-c2x-rotsplit">' +
            '<div class="s52-split-l s52-c2x-rotsvg">' + s52RotGridSVG(st.rot) + '</div>' +
            '<div class="s52-split-r s52-c2x-rotside">' +
              '<div class="s52-c2x-roteq">' + fracHTML(2, 3, 'md') + ' <span class="s52-eq-op">×</span> ' + fracHTML(3, 4, 'md') + ' <span class="s52-eq-op">=</span> ' + fracHTML(6, 12, 'md') + ' <span class="s52-eq-op">=</span> ' + fracHTML(1, 2, 'md') + '</div>' +
              '<div class="s52-c2x-legs">' +
                '<div class="s52-gs-row"><span class="dot blue"></span>가로 <b style="color:#1d4ed8">2/3</b> → 3칸 중 2칸</div>' +
                '<div class="s52-gs-row"><span class="dot purple"></span>세로 <b style="color:#6d28d9">3/4</b> → 4줄 중 3줄</div>' +
                '<div class="s52-gs-row"><span class="dot orange"></span>겹친 칸 = 2 × 3 = <b>6칸</b></div>' +
                '<div class="s52-gs-row"><span class="dot white"></span>전체 칸 = 3 × 4 = <b>12칸</b></div>' +
              '</div>' +
              '<div class="s52-c2x-rotrow"><button type="button" class="s52-toggle s52-c2x-rotbtn' + (st.rot ? ' on' : '') + '" data-s2c-rot="1">' + (st.rot ? '↩ 원래대로' : '↻ 90° 돌리기!') + '</button></div>' +
              '<div class="s52-insight s52-c2x-call">' + s52RotCall(st.rot) + '</div>' +
              '<div class="s52-tip">💡 2×3 격자를 90° 돌려도 넓이는 그대로 <b>6칸</b>! 모양만 <b>3×2</b>로 바뀌어요.</div>' +
            '</div>' +
          '</div>';
      }
      root.innerHTML =
        '<div class="cc-title"><span class="badge">2단원 개념 ③</span> 왜 대각선으로 약분돼요?</div>' +
        tabHTML + body;
      root.querySelectorAll('[data-s2c-tab]').forEach(function (bt) { bt.addEventListener('click', function () { S52.sandbox.s2c.tab = Number(bt.getAttribute('data-s2c-tab')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-s2c-p]').forEach(function (bt) { bt.addEventListener('click', function () { S52.sandbox.s2c.idx = Number(bt.getAttribute('data-s2c-p')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      var rb = root.querySelector('[data-s2c-rot]');
      if (rb) rb.addEventListener('click', function () {
        var s2 = S52.sandbox.s2c; s2.rot = !s2.rot;
        var svg = root.querySelector('.s52-rot-svg'); if (svg) svg.classList.toggle('rot', s2.rot);
        rb.classList.toggle('on', s2.rot); rb.textContent = s2.rot ? '↩ 원래대로' : '↻ 90° 돌리기!';
        var cl = root.querySelector('.s52-c2x-call'); if (cl) cl.innerHTML = s52RotCall(s2.rot);
        try { (s2.rot ? SFX.correct : SFX.swoosh)(); } catch (e2) {}
      });
    }
    paint();
  }

  /* ---------- 4단원 개념 ① : 소수 × 자연수 — 0.1 조각이 10개 모여 1로 합체! (v5.8.3) ---------- */
  function s52U01Tiles(cnt, cls) {
    var h = '';
    for (var i = 0; i < cnt; i++) h += '<i class="s52-u01-t' + (cls ? ' ' + cls : '') + '"></i>';
    return h;
  }
  function s52U01Stage(a, n, P, merged) {
    if (!merged) {
      var rows = '';
      for (var g = 0; g < n; g++) {
        rows += '<div class="s52-u01-row"><span class="s52-u01-rn">' + (g + 1) + '묶음</span><span class="s52-u01-rw">' + s52U01Tiles(a) + '</span></div>';
      }
      return '<div class="s52-u01-rows">' + rows + '</div>' +
        '<div class="s52-u01-cap">0.1 조각 <b>' + a + '개</b>씩 <b>' + n + '묶음</b> → 모두 <b>' + P + '개</b></div>';
    }
    var wholes = Math.floor(P / 10), rem = P % 10;
    var bars = '';
    for (var w = 0; w < wholes; w++) {
      bars += '<div class="s52-u01-bar"><span class="s52-u01-bar1">1</span><span class="s52-u01-barcells">' + s52U01Tiles(10, 'cell') + '</span></div>';
    }
    var left = rem > 0
      ? '<div class="s52-u01-left"><span class="s52-u01-leftl">남은 0.1 <b>' + rem + '개</b></span><span class="s52-u01-rw">' + s52U01Tiles(rem) + '</span></div>'
      : '<div class="s52-u01-norem">남는 조각 <b>0개</b> — 딱 맞았어요!</div>';
    return '<div class="s52-u01-merged">' + bars + left + '</div>' +
      '<div class="s52-u01-cap">0.1이 <b>' + P + '개</b> → ' + (wholes > 0 ? '1이 <b>' + wholes + '개</b>' : '') + (rem > 0 ? (wholes > 0 ? ', ' : '') + '0.1이 <b>' + rem + '개</b>' : '') + ' = <b class="s52-u01-ans">' + decDnum(P, 1) + '</b></div>';
  }
  function cardS4a(root) {
    var presets = [{ a: 5, n: 2 }, { a: 2, n: 5 }, { a: 6, n: 3 }, { a: 12, n: 4 }];
    if (!S52.sandbox.s4a) S52.sandbox.s4a = { idx: 2, merged: false };
    function paint() {
      var st = S52.sandbox.s4a, p = presets[st.idx], a = p.a, n = p.n;
      var P = a * n, wholes = Math.floor(P / 10), rem = P % 10;
      var exact = (P === 10);
      var aT = dTxt(a, 1), ansT = dTxt(P, 1);
      var tabs = presets.map(function (pp, i) {
        return '<button type="button" class="s52-tab s52-tab-k s52-u01-tab' + (st.idx === i ? ' on' : '') + '" data-s4a-p="' + i + '">' + dTxt(pp.a, 1) + ' × ' + pp.n + '</button>';
      }).join('');
      var eqBig = fracHTML(a, 10, 'md') + ' <span class="s52-eq-op">×</span> ' + n + ' <span class="s52-eq-op">=</span> ' + fracHTML(P, 10, 'md') + ' <span class="s52-eq-op">=</span> ' + (exact ? decDnum(10, 1) + ' <span class="s52-eq-op">→</span> ' + decDnum(1, 0) : decDnum(P, 1));
      var regTxt = exact ? decDnum(10, 1) + ' <b>=</b> ' + decDnum(1, 0) : decDnum(P, 1);
      var ins;
      if (!st.merged) ins = '🤔 0.1 조각이 <b>' + P + '개</b> 있어요. <b>10개를 모아 1로 합체</b>해 볼까요?';
      else if (rem === 0) ins = '<b>0.1이 10개 모이면 소수점 자리 올림 → 딱 1!</b><br><span class="s52-u01-tz">' + decDnum(10, 1) + ' <b>=</b> ' + decDnum(1, 0) + ' <em>(뒤의 0은 떼어요!)</em></span>';
      else ins = '0.1이 <b>10개</b> 모이면 <b>소수점 자리 올림</b> → 1이 <b>' + wholes + '개</b>, 남은 0.1이 <b>' + rem + '개</b> → <b>' + ansT + '</b>';
      var tip = '💡 ' + aT + josa(aT, '은/는') + ' 0.1이 <b>' + a + '개</b>! ' + n + '묶음이면 0.1이 ' + a + ' × ' + n + ' = <b>' + P + '개</b> → ' + (P >= 10 ? '10개가 모이면 1이 되어 <b>' + ansT + '</b>!' : '<b>' + ansT + '</b>!');
      root.innerHTML =
        '<div class="cc-title"><span class="badge">4단원 개념 ①</span> 소수 × 자연수 — 0.1이 모여 1이 돼요!</div>' +
        '<div class="s52-tabs">' + tabs + '</div>' +
        '<div class="s52-split s52-u01-split">' +
          '<div class="s52-split-l s52-u01-stage' + (st.merged ? ' merged' : '') + '">' + s52U01Stage(a, n, P, st.merged) + '</div>' +
          '<div class="s52-split-r s52-u01-side">' +
            '<div class="s52-u01-eqbox"><span class="s52-u01-eqt">분수로 바꾸면 똑같아요!</span>' +
              '<div class="s52-eq-big s52-u01-geq">' + eqBig + '</div></div>' +
            '<div class="s52-u01-regroup">0.1이 <b>' + P + '개</b> → 1이 <b>' + wholes + '개</b>' + (rem > 0 ? ', 0.1이 <b>' + rem + '개</b>' : '') + ' = ' + regTxt + '</div>' +
            '<div class="s52-u01-btnrow"><button type="button" class="s52-toggle s52-u01-mbtn' + (st.merged ? ' on' : '') + '" data-s4a-merge="1">' + (st.merged ? '↩ 조각으로 펼치기' : '⚡ 합체해서 1 만들기!') + '</button></div>' +
            '<div class="s52-insight s52-u01-ins">' + ins + '</div>' +
            '<div class="s52-tip s52-u01-tip">' + tip + '</div>' +
          '</div>' +
        '</div>';
      root.querySelectorAll('[data-s4a-p]').forEach(function (bt) { bt.addEventListener('click', function () { S52.sandbox.s4a.idx = Number(bt.getAttribute('data-s4a-p')); S52.sandbox.s4a.merged = false; try { SFX.swoosh(); } catch (e) {} paint(); }); });
      var mb = root.querySelector('[data-s4a-merge]'); if (mb) mb.addEventListener('click', function () { S52.sandbox.s4a.merged = !S52.sandbox.s4a.merged; try { (S52.sandbox.s4a.merged ? SFX.correct : SFX.swoosh)(); } catch (e) {} paint(); });
    }
    paint();
  }

  /* ---------- 4단원 개념 ② : 100칸 모눈 넓이 겹침 ---------- */
  function cardS4b(root) {
    var presets = [[4, 8], [6, 4], [7, 3], [5, 5]];
    if (!S52.sandbox.s4b) S52.sandbox.s4b = { idx: 1 };
    function paint() {
      var st = S52.sandbox.s4b, p = presets[st.idx], a = p[0], b = p[1], P = a * b;
      var ansT = dTxt(P, 2);
      var tabs = presets.map(function (pp, i) { return '<button type="button" class="s52-tab' + (st.idx === i ? ' on' : '') + '" data-s4b-p="' + i + '">0.' + pp[0] + ' × 0.' + pp[1] + '</button>'; }).join('');
      root.innerHTML =
        '<div class="cc-title"><span class="badge">4단원 개념 ②</span> 100칸 모눈 겹침 — 왜 0.1 × 0.1 = 0.01?</div>' +
        '<div class="s52-tabs">' + tabs + '</div>' +
        '<div class="s52-split s52-c2m-split">' +
          '<div class="s52-split-l s52-c2m-left">' + grid100SVG(a, b, { cell: 13 }) + '</div>' +
          '<div class="s52-split-r s52-c2m-side">' +
            '<div class="s52-gs-row"><span class="dot blue"></span>가로 0.' + a + ' = 10칸 중 ' + a + '칸</div>' +
            '<div class="s52-gs-row"><span class="dot purple"></span>세로 0.' + b + ' = 10칸 중 ' + b + '칸</div>' +
            '<div class="s52-gs-row"><span class="dot orange"></span>겹친 작은 칸 = ' + a + ' × ' + b + ' = <b>' + P + '칸</b></div>' +
            '<div class="s52-gs-row"><span class="s52-onecell">한 칸 = 0.01</span></div>' +
            '<div class="s52-insight">🤔 ' + a + ' × ' + b + ' = ' + P + josa(P, '은/는') + ' 맞아요! 그런데 ' + P + josa(P, '은/는') + ' <b>뭐의 ' + P + '개</b>? → 작은 칸 <b>0.01이 ' + P + '개</b> = <b>' + ansT + '</b>!</div>' +
            '<div class="s52-eq3"><span class="s52-eq3-i">모눈 <b>' + P + '칸</b></span><span class="s52-eq-op">↔</span><span class="s52-eq3-i">' + fracHTML(a, 10, 'sm') + ' × ' + fracHTML(b, 10, 'sm') + ' = ' + fracHTML(P, 100, 'sm') + '</span><span class="s52-eq-op">↔</span><span class="s52-eq3-i">소수 <b>' + ansT + '</b></span></div>' +
            '<div class="s52-tip">💡 한 변이 0.1인 작은 정사각형은 1을 100칸으로 나눈 <b>한 칸(0.01)</b>! 그래서 0.1 × 0.1 = 0.01이에요.</div>' +
          '</div>' +
        '</div>';
      root.querySelectorAll('[data-s4b-p]').forEach(function (bt) { bt.addEventListener('click', function () { S52.sandbox.s4b.idx = Number(bt.getAttribute('data-s4b-p')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }
  /* ---------- 4단원 개념 ③ : 곱했는데 왜 더 작아질까? (v5.8.3 고정 눈금 MAX=4.8 m + 기준선 2.4 m) ---------- */
  function cardS4c(root) {
    var base10 = 240;   /* 2.4 m (0.01 m 단위 정수) */
    var MAX10 = 480;    /* 모든 막대 공통 최대 눈금 = 4.8 m */
    var mults = [{ m: 2, d: 0, t: '× 2' }, { m: 12, d: 1, t: '× 1.2' }, { m: 1, d: 0, t: '× 1' }, { m: 5, d: 1, t: '× 0.5' }, { m: 2, d: 1, t: '× 0.2' }];
    if (!S52.sandbox.s4c) S52.sandbox.s4c = { mi: 3, picked: null };
    function paint() {
      var st = S52.sandbox.s4c, mu = mults[st.mi];
      var res10 = Math.round(base10 * mu.m / Math.pow(10, mu.d));
      var baseT = dTxt(base10, 2), muT = dTxt(mu.m, mu.d), resT = dTxt(res10, 2);
      var dir = res10 > base10 ? 'up' : res10 === base10 ? 'same' : 'down';
      var wBase = (base10 / MAX10 * 100).toFixed(1), wRes = (res10 / MAX10 * 100).toFixed(1);
      var chips = mults.map(function (x, i) { return '<button type="button" class="s52-tab s52-tab-k' + (st.mi === i ? ' on' : '') + '" data-s4c-m="' + i + '">' + x.t + '</button>'; }).join('');
      var preds = [['up', '커져요 ↗', '#16a34a'], ['same', '그대로 =', '#2563eb'], ['down', '작아져요 ↘', '#c2410c']].map(function (pr) {
        var cls = 'try-opt s52-pred' + (st.picked === pr[0] ? (pr[0] === dir ? ' right' : ' nope') : '');
        return '<button type="button" class="' + cls + '" data-s4c-pick="' + pr[0] + '" style="border-color:' + pr[2] + ';color:' + pr[2] + '">' + pr[1] + '</button>';
      }).join('');
      var revealed = st.picked != null;
      var ok = st.picked === dir;
      var msg = !revealed ? '먼저 결과가 ' + baseT + '보다 커질지, 그대로일지, 작아질지 <b>맞혀 보세요!</b>'
        : (ok ? '✅ 정답! ' : '❌ 아쉬워요! ') + baseT + ' × ' + muT + ' = ' + resT + ' → 처음 ' + baseT + '보다 <b>' + (dir === 'up' ? '커졌어요' : dir === 'same' ? '그대로예요' : '작아졌어요') + '</b>!' +
          (dir === 'down' ? ' (1보다 작은 수를 곱했으니 ' + baseT + '보다 작아져요)' : dir === 'up' ? ' (1보다 큰 수를 곱했으니 ' + baseT + '보다 커져요)' : ' (1을 곱했으니 그대로예요)');
      var ticks = [['0', '0%'], ['1.2', '25%'], ['2.4', '50%'], ['3.6', '75%'], ['4.8 m', '100%']].map(function (tk) {
        return '<span style="left:' + tk[1] + '">' + tk[0] + '</span>';
      }).join('');
      root.innerHTML =
        '<div class="cc-title"><span class="badge">4단원 개념 ③</span> 곱했는데 왜 더 작아질까?</div>' +
        '<div class="s52-tabs">' + chips + '</div>' +
        '<div class="s52-split s52-u43-split">' +
          '<div class="s52-split-l s52-u43-viz">' +
            '<div class="s52-u43-q">결과가 처음 막대 <b>' + baseT + ' m</b>보다 어떻게 될까요?</div>' +
            '<div class="try-options s52-preds">' + preds + '</div>' +
            '<div class="s52-u43-chart">' +
              '<div class="s52-u43-col lab"><span>처음</span><span>결과</span></div>' +
              '<div class="s52-u43-plot">' +
                '<div class="s52-u43-reftag" style="left:50%">기준 2.4 m</div>' +
                '<div class="s52-btrack"><i class="s52-u43-bar base" style="width:' + wBase + '%"></i></div>' +
                '<div class="s52-btrack"><i class="s52-u43-bar res ' + dir + (revealed ? ' grow' : '') + '" style="width:' + (revealed ? wRes : '0') + '%"></i></div>' +
                '<div class="s52-u43-refline" style="left:50%"></div>' +
                '<div class="s52-u43-ticks">' + ticks + '</div>' +
              '</div>' +
              '<div class="s52-u43-col val"><b>' + baseT + ' m</b><b>' + (revealed ? resT + ' m' : '? m') + '</b></div>' +
            '</div>' +
            '<div class="try-msg ' + (revealed ? (ok ? 'good' : 'warn') : 'warn') + '">' + msg + '</div>' +
          '</div>' +
          '<div class="s52-split-r s52-u43-side">' +
            '<div class="s52-u43-eq">' + baseT + ' m × ' + muT + ' = ' + (revealed ? '<b>' + resT + ' m</b>' : '<b>? m</b>') + '</div>' +
            '<div class="s52-rules"><span class="' + (dir === 'up' ? 'on' : '') + '">1보다 큰 수 → 커짐 ↗</span><span class="' + (dir === 'same' ? 'on' : '') + '">1 → 그대로 =</span><span class="' + (dir === 'down' ? 'on' : '') + '">1보다 작은 수 → 작아짐 ↘</span></div>' +
            '<div class="s52-tip">💡 곱셈이 항상 커지는 건 아니에요! <b>1보다 작은 수</b>를 곱하면 처음 수보다 <b>작아져요</b>. 막대 길이는 <b>같은 눈금(0~4.8 m)</b>이라 두 막대를 바로 비교할 수 있어요!</div>' +
          '</div>' +
        '</div>';
      root.querySelectorAll('[data-s4c-m]').forEach(function (bt) { bt.addEventListener('click', function () { S52.sandbox.s4c.mi = Number(bt.getAttribute('data-s4c-m')); S52.sandbox.s4c.picked = null; try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-s4c-pick]').forEach(function (bt) { bt.addEventListener('click', function () {
        st.picked = bt.getAttribute('data-s4c-pick'); try { (st.picked === dir ? SFX.correct : SFX.wrong)(); } catch (e) {} paint();
      }); });
    }
    paint();
  }
  /* ---------- 4단원 개념 ④ : 자연수 곱셈 + 소수점 이동 & 앞자리 0 채우기 (v5.8.3 Step② '왜 더해요?' 분수 설명) ---------- */
  /* v5.8.4 — 소수점 자리 타일: 실제 소수 표기 그대로!
     · 1.9 × 2.8 → 5.32  : [5] . [3] [2]         (소수점이 5와 3 사이)
     · 0.04 × 0.7 → 0.028: [0] . [0] [2] [8]     (일의 자리 0 + 채운 0 강조 → 0.028) */
  /* v5.8.5 — 자리값 표(1 · 0.1 · 0.01 · 0.001): 소수점 이동 뒤 어느 자리가 비었는지 한눈에 */
  function pvTable(c) {
    var parts = c.ans.split('.'), frac = parts[1] || '', v = [parts[0]].concat(frac.split(''));
    var hd = '', val = '';
    for (var i = 0; i < v.length; i++) {
      var lab = i === 0 ? '1' : '0.' + new Array(i).join('0') + '1';
      var isFill = i > 0 && i <= (c.zero || 0);
      if (i === 1) { hd += '<span class="s52-pv-dot">·</span>'; val += '<span class="s52-pv-dot s52-pv-vdot"><i></i></span>'; }
      hd += '<span' + (isFill ? ' class="hl"' : '') + '>' + lab + '</span>';
      val += isFill
        ? '<span class="s52-pv-c fill"><i class="s52-pv-pill">' + v[i] + '</i><em class="s52-pv-tag">빈 자리 채움!</em></span>'
        : '<span class="s52-pv-c">' + v[i] + '</span>';
    }
    var note = '';
    if (c.zero) {
      var mis = '0.' + c.digits.replace(/^0+/, '');   /* 28 → 0.28 (0 하나 모자랄 때 나오는 실수) */
      note = '<div class="s52-pv-note">0.1 자리가 비어 있어서 0을 채웠어요! (<span class="no">' + mis + ' ❌</span> → <span class="ok">' + c.ans + ' ⭕</span>)</div>';
    }
    return '<div class="s52-pvbox"><div class="s52-pv' + (v.length >= 4 ? ' c4' : '') + '">' +
      '<div class="s52-pv-row s52-pv-hd">' + hd + '</div>' +
      '<div class="s52-pv-row s52-pv-val">' + val + '</div>' +
      '</div>' + note + '</div>';
  }
  var S52_TILE_W = 30, S52_SLIDE_PAD = 2, S52_DOT_W = 9;
  function slideRow(c, D) {
    var leadZero = c.digits.length <= D;               /* 일의 자리가 0인 소수인가 */
    var dotAfter = leadZero ? 1 : (c.digits.length - D); /* 소수점 왼쪽 타일 수 */
    var h = '<div class="s52-dslide">';
    if (leadZero) h += '<span class="s52-dtile lead0">0</span>';
    for (var i = 0; i < c.digits.length; i++) h += '<span class="s52-dtile' + (i < (c.zero || 0) ? ' fill0' : '') + '">' + c.digits.charAt(i) + '</span>';
    var nTiles = c.digits.length + (leadZero ? 1 : 0);
    var endX = S52_SLIDE_PAD + nTiles * S52_TILE_W, toX = S52_SLIDE_PAD + dotAfter * S52_TILE_W;
    h += '<span class="s52-sdot" data-to="' + (toX - S52_DOT_W / 2) + '" style="left:' + (endX - S52_DOT_W / 2) + 'px"></span></div>';
    return h;
  }
  function cardS4d(root) {
    var cases = [
      { label: '기본 · 1.9 × 2.8', aTxt: '1.9', bTxt: '2.8', a: 19, ad: 1, b: 28, bd: 1, digits: '532', toPos: 1, ans: '5.32', zero: 0, note: '소수 자리 1 + 1 = 2자리 → 소수점을 왼쪽으로 2칸!' },
      { label: '주의! · 0.04 × 0.7', aTxt: '0.04', bTxt: '0.7', a: 4, ad: 2, b: 7, bd: 1, digits: '028', toPos: 1, ans: '0.028', zero: 1, note: '4 × 7 = 28은 2자리뿐! 필요한 3자리를 채우려고 앞에 0을 채워요!' }
    ];
    if (!S52.sandbox.s4d) S52.sandbox.s4d = { tab: 0, step: 0 };
    var st = S52.sandbox.s4d;
    function paint() {
      var c = cases[st.tab], P = c.a * c.b, D = c.ad + c.bd, step = st.step;
      var tabs = cases.map(function (x, i) { return '<button type="button" class="s52-tab s52-tab-k' + (st.tab === i ? ' on' : '') + '" data-s4d-tab="' + i + '">' + x.label + '</button>'; }).join('');
      var stepTabs = ['① 자연수처럼 곱', '② 자리 수 세기', '③ 소수점 옮기기'].map(function (t, i) { return '<button type="button" class="s52-tab s52-tab-k' + (step === i ? ' on' : '') + '" data-s4d-step="' + i + '">' + t + '</button>'; }).join('');
      var stage = '', cap = '', capCls = 's52-c4-note';
      if (step === 0) {
        stage = '<div class="s52-sbig">' + c.a + ' × ' + c.b + ' = <b>' + P + '</b></div>';
        cap = '소수점을 빼고 자연수처럼 곱해요: ' + c.a + ' × ' + c.b + ' = <b>' + P + '</b>';
      } else if (step === 1) {
        var d1 = Math.pow(10, c.ad), d2 = Math.pow(10, c.bd), dT = Math.pow(10, D);
        stage = '<div class="s52-c4w">' +
          '<div class="s52-c4w-row">' +
            '<span class="s52-c4w-tag">' + c.aTxt + '</span><span class="s52-eq-op">=</span>' +
            s52Cfr(c.a, d1) +
            '<span class="s52-c4w-note">10으로 ' + c.ad + '번 나눔 · <b>0 ' + c.ad + '개</b></span>' +
          '</div>' +
          '<div class="s52-c4w-row">' +
            '<span class="s52-c4w-tag">' + c.bTxt + '</span><span class="s52-eq-op">=</span>' +
            s52Cfr(c.b, d2) +
            '<span class="s52-c4w-note">10으로 ' + c.bd + '번 나눔 · <b>0 ' + c.bd + '개</b></span>' +
          '</div>' +
          '<div class="s52-c4w-row big">' +
            '<span class="s52-eq-op">→</span>' +
            s52Cfr('(' + c.a + ' × ' + c.b + ')', '(' + d1 + ' × ' + d2 + ')', 'xs') +
            '<span class="s52-eq-op">=</span>' +
            s52Cfr(P, dT) +
            '<span class="s52-c4w-z">0이 <b>' + c.ad + ' + ' + c.bd + ' = ' + D + '개</b> → ' + D + '자리' + (st.tab === 1 ? ' = ' + c.ans + '!' : '!') + '</span>' +
          '</div>' +
        '</div>';
        cap = '💡 <b>왜 더해요?</b> 분모끼리 곱하면 <b>' + d1 + ' × ' + d2 + ' = ' + dT + '</b>! 뒤에 붙는 <b>0의 개수</b>가 ' + c.ad + '개 + ' + c.bd + '개 = <b>' + D + '개</b>라서, 소수 자리 수도 ' + c.ad + ' + ' + c.bd + ' = <b>' + D + '자리</b>를 더하는 거예요!';
        capCls = 's52-insight s52-c4w-cap';
      } else {
        stage = slideRow(c, D) + '<div class="s52-sbig res">= <b>' + c.ans + '</b></div>' + pvTable(c);
        cap = c.note;
      }
      root.innerHTML =
        '<div class="cc-title"><span class="badge">4단원 개념 ④</span> 자연수 곱셈 + 소수점 이동</div>' +
        '<div class="s52-tabs">' + tabs + '</div>' +
        '<div class="s52-tabs s52-tabs-sm">' + stepTabs + '</div>' +
        '<div class="s52-split s52-c4-split">' +
          '<div class="s52-split-l s52-c4-left">' + stage + '</div>' +
          '<div class="s52-split-r s52-c4-right">' +
            '<div class="' + capCls + '">' + cap + '</div>' +
            '<div class="s52-stepbtns"><button type="button" class="s52-toggle" data-s4d-prev="1"' + (step === 0 ? ' disabled' : '') + '>◀ 이전</button>' +
            '<button type="button" class="s52-toggle on" data-s4d-next="1"' + (step === 2 ? ' disabled' : '') + '>' + (step < 2 ? '다음 단계 ▶' : '완료!') + '</button></div>' +
            (st.tab === 1 ? '<div class="s52-warn">⚠️ <b>자주 하는 실수!</b> 0.5 × 0.5 = 2.5 ❌ → 소수 1 + 1 = 2자리 → <b>0.25</b> ⭕</div>'
              : '<div class="s52-take"><b>💡 핵심!</b> 자연수처럼 곱한 뒤, 소수 자리 수를 <b>더한 만큼</b> 소수점을 왼쪽으로 옮겨요. 자리가 모자라면 <b>0을 채워요</b>!</div>') +
          '</div>' +
        '</div>';
      root.querySelectorAll('[data-s4d-tab]').forEach(function (bt) { bt.addEventListener('click', function () { st.tab = Number(bt.getAttribute('data-s4d-tab')); st.step = 0; try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-s4d-step]').forEach(function (bt) { bt.addEventListener('click', function () { st.step = Number(bt.getAttribute('data-s4d-step')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      var pv = root.querySelector('[data-s4d-prev]'); if (pv) pv.addEventListener('click', function () { if (st.step > 0) { st.step--; try { SFX.swoosh(); } catch (e) {} paint(); } });
      var nx = root.querySelector('[data-s4d-next]'); if (nx) nx.addEventListener('click', function () { if (st.step < 2) { st.step++; try { SFX.correct(); } catch (e) {} paint(); } });
      if (step === 2) {
        setTimeout(function () {
          var d = root.querySelector('.s52-sdot');
          if (d) { try { SFX.swoosh(); } catch (e) {} d.style.left = d.getAttribute('data-to') + 'px'; }
        }, 80);
      }
    }
    paint();
  }
  /* ---------- 5단원 개념 ① : 면·모서리·꼭짓점 & 평행/수직 (v5.8.3 면 6개: 겨냥도+전개도 동시 하이라이트 · 수직: 3D 직각 표시) ---------- */
  var S52_FACE = {
    top:    { name: '윗면',   col: '#0369a1', bg: '#bae6fd', bright: '#7dd3fc', vis: true },
    front:  { name: '앞면',   col: '#c2410c', bg: '#fed7aa', bright: '#fdba74', vis: true },
    right:  { name: '오른쪽', col: '#6d28d9', bg: '#ddd6fe', bright: '#c4b5fd', vis: true },
    bottom: { name: '아랫면', col: '#b45309', bg: '#fde68a', bright: '#fcd34d', vis: false },
    back:   { name: '뒷면',   col: '#be123c', bg: '#fecdd3', bright: '#fda4af', vis: false },
    left:   { name: '왼쪽',   col: '#15803d', bg: '#bbf7d0', bright: '#86efac', vis: false }
  };
  function cubePartsSVG(mode, sel) {
    var s = 19, w = 6, d = 4, h = 5;
    var W = w * s, H = h * s, dd = d * s * 0.5, x0 = 42, y0 = 24 + dd;
    var A = [x0, y0], B = [x0 + W, y0], C = [x0 + W, y0 + H], D = [x0, y0 + H];
    var A2 = [x0 + dd, y0 - dd], B2 = [x0 + W + dd, y0 - dd], C2 = [x0 + W + dd, y0 + H - dd], D2 = [x0 + dd, y0 + H - dd];
    var VW = Math.round(x0 + W + dd + 26), VH = Math.round(y0 + H + 18);
    function P(p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }
    function ptsOf(arr) { return arr.map(P).join(' '); }
    function poly(pts, fill, stroke, sw, dash, op) {
      return '<polygon points="' + ptsOf(pts) + '" fill="' + fill + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (sw || 0) + '" stroke-linejoin="round"' + (dash ? ' stroke-dasharray="6 4"' : '') + (op ? ' fill-opacity="' + op + '"' : '') + '/>';
    }
    function line(a, b, col, sw, dash) { return '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke="' + col + '" stroke-width="' + sw + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="6 4"' : '') + '/>'; }
    function vtx(p, r, fill, stroke, sw) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + r + '" fill="' + fill + '" stroke="' + (stroke || '#fff') + '" stroke-width="' + (sw || 2) + '"/>'; }
    var sv = '<svg class="r4-svg s52-svg s52-fit s52-u5cube" viewBox="0 0 ' + VW + ' ' + VH + '" role="img" aria-label="직육면체에서 ' + mode + ' 보기">';
    var visE = [[A, B], [B, C], [C, D], [D, A], [A, A2], [B, B2], [C, C2], [A2, B2], [B2, C2]];
    var hidE = [[D, D2], [D2, A2], [D2, C2]];
    if (mode === 'faces') {
      var FQ = { top: [A2, B2, B, A], front: [A, B, C, D], right: [B2, C2, C, B], bottom: [D, C, C2, D2], back: [A2, B2, C2, D2], left: [A, D, D2, A2] };
      var FL = { top: [118, 47], front: [99, 114], right: [175, 95], bottom: [118, 142], back: [137, 76], left: [61, 95] };
      var ORDER = ['top', 'front', 'right', 'bottom', 'back', 'left'];
      function facePoly(k) {
        var c = S52_FACE[k], isSel = (sel === k), fill, stroke, sw, op = 1, dash = '';
        if (!sel) { if (!c.vis) return ''; fill = c.bg; stroke = c.col; sw = 2.4; }
        else if (isSel) { fill = c.bright; stroke = c.col; sw = 3.2; op = c.vis ? 0.96 : 0.86; dash = c.vis ? '' : '7 4'; }
        else { if (!c.vis) return ''; fill = '#f8fafc'; stroke = '#cbd5e1'; sw = 1.8; }
        return '<polygon data-s5a-facepick="' + k + '" points="' + ptsOf(FQ[k]) + '" fill="' + fill + '" fill-opacity="' + op + '" stroke="' + stroke + '" stroke-width="' + sw + '" stroke-linejoin="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' style="cursor:pointer"/>';
      }
      function faceLbl(k, halo) {
        var c = S52_FACE[k], l = FL[k];
        return '<text x="' + l[0] + '" y="' + l[1] + '" font-size="' + (halo ? 13 : 12) + '" font-weight="900" fill="' + (halo ? '#0b1930' : c.col) + '" text-anchor="middle"' + (halo ? ' paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round"' : '') + ' style="pointer-events:none">' + c.name + '</text>';
      }
      ORDER.forEach(function (k) { if (k !== sel) sv += facePoly(k); });
      hidE.forEach(function (e) { sv += line(e[0], e[1], '#94a3b8', 1.8, true); });
      if (!sel) { ['top', 'front', 'right'].forEach(function (k) { sv += faceLbl(k, false); }); }
      else { sv += facePoly(sel); sv += faceLbl(sel, true); }
    } else if (mode === 'edges') {
      sv += poly([A, B, C, D], '#f8fafc', 'none'); sv += poly([A2, B2, B, A], '#f1f5f9', 'none'); sv += poly([B2, C2, C, B], '#e2e8f0', 'none');
      hidE.forEach(function (e) { sv += line(e[0], e[1], '#94a3b8', 3, true); });
      visE.forEach(function (e) { sv += line(e[0], e[1], '#ff6a00', 5, false); });
    } else if (mode === 'vertices') {
      sv += poly([A, B, C, D], '#f8fafc', 'none'); sv += poly([A2, B2, B, A], '#f1f5f9', 'none'); sv += poly([B2, C2, C, B], '#e2e8f0', 'none');
      hidE.forEach(function (e) { sv += line(e[0], e[1], '#cbd5e1', 1.8, true); });
      visE.forEach(function (e) { sv += line(e[0], e[1], '#94a3b8', 1.8, false); });
      sv += vtx(D2, 6.5, '#fff', '#64748b', 3);
      [A, B, C, D, A2, B2, C2].forEach(function (p) { sv += vtx(p, 6.5, '#ff6a00', '#fff', 2.2); });
    } else if (mode === 'parallel') {
      sv += poly([A, B, C, D], '#f1f5f9', '#cbd5e1', 1.6);
      sv += poly([B2, C2, C, B], '#f1f5f9', '#cbd5e1', 1.6);
      sv += poly([A2, B2, B, A], '#fdba74', '#c2410c', 3.2, false, 0.92);
      sv += poly([D, C, C2, D2], '#fdba74', '#c2410c', 3.2, true, 0.38);
      hidE.forEach(function (e) { if (!(e[0] === D && e[1] === D2)) sv += line(e[0], e[1], '#334155', 2.2, false); });
      sv += line(D, D2, '#94a3b8', 1.8, true);
      sv += '<text x="' + ((A2[0] + B2[0] + B[0] + A[0]) / 4).toFixed(1) + '" y="' + ((A2[1] + B2[1] + B[1] + A[1]) / 4 + 4).toFixed(1) + '" font-size="11.5" font-weight="900" fill="#7c2d12" text-anchor="middle">윗면</text>';
      sv += '<text x="' + ((D[0] + C[0] + C2[0] + D2[0]) / 4 - 4).toFixed(1) + '" y="' + ((D[1] + C[1] + C2[1] + D2[1]) / 4 + 16).toFixed(1) + '" font-size="11.5" font-weight="900" fill="#c2410c" text-anchor="middle">아랫면</text>';
    } else if (mode === 'perp') {
      sv += poly([A2, B2, C2, D2], '#f8fafc', 'none'); sv += poly([D, C, C2, D2], '#f1f5f9', 'none'); sv += poly([A, D, D2, A2], '#f1f5f9', 'none');
      sv += poly([A2, B2, B, A], '#bae6fd', '#0369a1', 3);
      sv += poly([A, B, C, D], '#fdba74', '#c2410c', 3);
      sv += poly([B2, C2, C, B], '#f1f5f9', '#cbd5e1', 1.6);
      hidE.forEach(function (e) { sv += line(e[0], e[1], '#94a3b8', 2, true); });
      /* v5.8.4: 앞-오른쪽 위 꼭짓점 B에서 ‘오른쪽’ 면 안쪽으로 진짜 3D 직각 표시!
         v_down = B→C (앞면 세로 모서리 방향), v_back = B→B2 (윗면 깊이 모서리 방향, 단위벡터).
         p1 = B + 16·v_down, p2 = p1 + 16·v_back, p3 = B + 16·v_back
         → 오른쪽 면의 두 모서리(B→C · B→B2)에 딱 붙은 작은 직각 사각형 [B, p1, p2, p3] */
      var L90 = 16;
      var vDown = [0, 1];
      var bLen = Math.sqrt(Math.pow(B2[0] - B[0], 2) + Math.pow(B2[1] - B[1], 2));
      var vBack = [(B2[0] - B[0]) / bLen, (B2[1] - B[1]) / bLen];
      var p1 = [B[0] + L90 * vDown[0], B[1] + L90 * vDown[1]];
      var p3 = [B[0] + L90 * vBack[0], B[1] + L90 * vBack[1]];
      var p2 = [B[0] + L90 * vDown[0] + L90 * vBack[0], B[1] + L90 * vDown[1] + L90 * vBack[1]];
      sv += '<polygon points="' + ptsOf([B, p1, p2, p3]) + '" fill="rgba(22,163,74,0.14)" stroke="none"/>';
      sv += '<polyline points="' + ptsOf([p1, p2, p3]) + '" fill="none" stroke="#16a34a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>';
      sv += '<text x="' + (p2[0] + 13).toFixed(1) + '" y="' + (p2[1] + 15).toFixed(1) + '" font-size="11.5" font-weight="900" fill="#15803d" text-anchor="middle" paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round">90°</text>';
      sv += '<text x="' + ((A2[0] + B2[0] + B[0] + A[0]) / 4).toFixed(1) + '" y="' + ((A2[1] + B2[1] + B[1] + A[1]) / 4 + 4).toFixed(1) + '" font-size="11.5" font-weight="900" fill="#075985" text-anchor="middle">윗면</text>';
      sv += '<text x="' + ((A[0] + B[0] + C[0] + D[0]) / 4 - 1).toFixed(1) + '" y="' + ((A[1] + B[1] + C[1] + D[1]) / 4 - 1).toFixed(1) + '" font-size="11.5" font-weight="900" fill="#7c2d12" text-anchor="middle">앞면</text>';
    }
    return sv + '</svg>';
  }
  function s52NetSVG(sel) {
    var CS = 50, W = 4 * CS + 8, H = 3 * CS + 8, off = 4;
    var cells = [
      { k: 'top', c: 1, r: 0 }, { k: 'left', c: 0, r: 1 }, { k: 'front', c: 1, r: 1 }, { k: 'right', c: 2, r: 1 }, { k: 'back', c: 3, r: 1 }, { k: 'bottom', c: 1, r: 2 }
    ];
    var s = '<svg class="r4-svg s52-svg s52-net-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="직육면체 전개도 면 6개">';
    cells.forEach(function (ce) {
      var f = S52_FACE[ce.k], isSel = (sel === ce.k);
      var fill, stroke, sw = 2.2, txtCol = f.col;
      if (!sel) { fill = f.bg; stroke = f.col; sw = 2.4; }
      else if (isSel) { fill = f.bright; stroke = f.col; sw = 3.8; txtCol = '#0b1930'; }
      else { fill = '#ffffff'; stroke = '#cbd5e1'; sw = 1.6; txtCol = '#94a3b8'; }
      var x = off + ce.c * CS, y = off + ce.r * CS;
      s += '<rect data-s5a-facepick="' + ce.k + '" x="' + x + '" y="' + y + '" width="' + CS + '" height="' + CS + '" rx="4" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '" style="cursor:pointer"/>';
      s += '<text x="' + (x + CS / 2) + '" y="' + (y + CS / 2 + 5) + '" font-size="14" font-weight="900" fill="' + txtCol + '" text-anchor="middle" style="pointer-events:none">' + f.name + '</text>';
    });
    return s + '</svg>';
  }
  function cardS5a(root) {
    if (!S52.sandbox.s5a) S52.sandbox.s5a = { mode: 'faces', sel: null };
    var modes = [['faces', '면 6개'], ['edges', '모서리 12개'], ['vertices', '꼭짓점 8개'], ['parallel', '평행한 면'], ['perp', '수직인 면']];
    var ST = S52.sandbox.s5a;
    function chip(k) {
      var f = S52_FACE[k], on = (ST.sel === k);
      return '<button type="button" class="s52-fchip' + (on ? ' on' : '') + '" data-s5a-face="' + k + '" style="--fc:' + f.col + ';--fb:' + f.bg + ';--fbr:' + f.bright + '">' + f.name + '</button>';
    }
    function paint() {
      var mode = ST.mode, sel = ST.sel;
      var tabs = modes.map(function (m) { return '<button type="button" class="s52-tab s52-tab-k' + (mode === m[0] ? ' on' : '') + '" data-s5a-m="' + m[0] + '">' + m[1] + '</button>'; }).join('');
      var body = '';
      if (mode === 'faces') {
        var sname = sel ? S52_FACE[sel].name : '';
        var cap = !sel
          ? '면은 입체도형을 둘러싼 <b>평평한 부분</b>! 보이는 면 3개 + 가려진 면 3개(점선) = <b>6개</b>. 면 이름을 눌러 하나씩 확인해 보세요!'
          : '✅ <b>' + sname + '</b>' + josa(sname, '은/는') + (S52_FACE[sel].vis ? ' 앞에서 보여요.' : ' 가려진 면이라 점선으로 보여요.') + ' 3D 상자와 전개도에서 <b>같은 색</b>인 곳이 바로 그 면!';
        var chips = '<div class="s52-fc-groups">' +
          '<div class="s52-fc-row"><span class="s52-fc-lab vis">보이는 면 3개</span>' + chip('top') + chip('front') + chip('right') + '</div>' +
          '<div class="s52-fc-row"><span class="s52-fc-lab hid">가려진 면 3개</span>' + chip('bottom') + chip('back') + chip('left') + '</div>' +
          '<div class="s52-fc-row"><button type="button" class="s52-fchip all' + (!sel ? ' on' : '') + '" data-s5a-face="all">🔄 전체 보기</button></div>' +
        '</div>';
        body = '<div class="s52-split s52-faces-split">' +
          '<div class="s52-split-l s52-faces-figs">' +
            '<div class="s52-facebox"><div class="s52-face3d">' + cubePartsSVG('faces', sel) + '</div><span class="s52-figcap">🧊 겨냥도 (3D)</span></div>' +
            '<div class="s52-facebox"><div class="s52-facenet">' + s52NetSVG(sel) + '</div><span class="s52-figcap">📐 전개도 (펼친 모습)</span></div>' +
          '</div>' +
          '<div class="s52-split-r s52-faces-side">' + chips +
            '<div class="s52-cong-note">' + cap + '</div>' +
            '<div class="s52-tip">💡 직육면체와 정육면체 모두 <b>면 6개 · 모서리 12개 · 꼭짓점 8개</b>!</div>' +
          '</div>' +
        '</div>';
      } else {
        var cap2 = mode === 'edges' ? '모서리는 <b>두 면이 만나는 선</b>이에요. 가로 4 + 세로 4 + 높이 4 = <b>12개</b>!'
          : mode === 'vertices' ? '꼭짓점은 <b>세 모서리가 만나는 점</b>이에요. 위 4개 + 아래 4개 = <b>8개</b>!'
          : mode === 'parallel' ? '윗면과 아랫면은 아무리 늘여도 만나지 않아요 → <b>평행</b>! (앞↔뒤, 왼쪽↔오른쪽도 평행)'
          : '윗면과 앞면은 <b>직각</b>으로 만나요 → <b>수직</b>! 한 면과 수직인 면은 네 옆면 <b>4개</b>예요.';
        body = '<div class="s52-split s52-u5-split">' +
          '<div class="s52-split-l s52-u5stage">' + cubePartsSVG(mode, null) + '</div>' +
          '<div class="s52-split-r s52-u5side">' +
            '<div class="s52-cong-note">' + cap2 + '</div>' +
            '<div class="s52-tip">💡 직육면체와 정육면체 모두 <b>면 6개 · 모서리 12개 · 꼭짓점 8개</b>! 탭을 눌러 직접 확인해 보세요.</div>' +
          '</div>' +
        '</div>';
      }
      root.innerHTML =
        '<div class="cc-title"><span class="badge">5단원 개념 ①</span> 면 · 모서리 · 꼭짓점 & 평행/수직</div>' +
        '<div class="s52-tabs">' + tabs + '</div>' + body;
      root.querySelectorAll('[data-s5a-m]').forEach(function (bt) { bt.addEventListener('click', function () { ST.mode = bt.getAttribute('data-s5a-m'); ST.sel = null; try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-s5a-face]').forEach(function (bt) { bt.addEventListener('click', function () { var k = bt.getAttribute('data-s5a-face'); ST.mode = 'faces'; ST.sel = (k === 'all') ? null : (ST.sel === k ? null : k); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-s5a-facepick]').forEach(function (bt) { bt.addEventListener('click', function () { var k = bt.getAttribute('data-s5a-facepick'); ST.mode = 'faces'; ST.sel = (ST.sel === k ? null : k); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 5단원 개념 ② : 겨냥도 vs 전개도 (v5.8.3 PC/태블릿 ≥900px: 겨냥도+전개도 나란히 · 폰: 2탭) ---------- */
  function cardS5b(root) {
    if (!S52.sandbox.s5b) S52.sandbox.s5b = { tab: 'iso' };
    function paint() {
      var tab = S52.sandbox.s5b.tab;
      var tabs = '<button type="button" class="s52-tab' + (tab === 'iso' ? ' on' : '') + '" data-s5b-t="iso">📦 겨냥도</button><button type="button" class="s52-tab' + (tab === 'net' ? ' on' : '') + '" data-s5b-t="net">📐 전개도</button>';
      var isoBlock = '<div class="s52-s5b-panel iso">' +
        '<div class="s52-s5b-ptitle">📦 겨냥도 <span>(한쪽에서 본 모습)</span></div>' +
        '<div class="viz-box s52-u5stage">' + cuboidSVG(6, 4, 4, { scale: 21 }) +
          '<div class="s52-legend s52-iso-leg"><span><i style="background:#1e3a8a"></i>실선 = 보이는 모서리 <b>9개</b></span><span><i style="background:#94a3b8"></i>점선 = 가려진 모서리 <b>3개</b></span></div>' +
          '<div class="s52-cong-note">겨냥도는 한쪽에서 본 모습 그대로, <b>보이는 모서리 9개</b>만 그리고 가려진 3개는 그리지 않아요. (점선은 ‘숨은 모서리’를 보여 주는 표시!)</div></div>' +
        '</div>';
      var cells = [
        { c: 1, r: 0, label: '가', fill: '#fecaca', stroke: '#b91c1c' },
        { c: 0, r: 1, label: '나', fill: '#bfdbfe', stroke: '#1d4ed8' },
        { c: 1, r: 1, label: '다', fill: '#bbf7d0', stroke: '#15803d' },
        { c: 2, r: 1, label: '라', fill: '#bfdbfe', stroke: '#1d4ed8' },
        { c: 3, r: 1, label: '마', fill: '#bbf7d0', stroke: '#15803d' },
        { c: 1, r: 2, label: '바', fill: '#fecaca', stroke: '#b91c1c' }
      ];
      var netBlock = '<div class="s52-s5b-panel net">' +
        '<div class="s52-s5b-ptitle">📐 전개도 <span>(펼친 모습)</span></div>' +
        '<div class="viz-box s52-u5stage">' + netSVG(cells, { cs: 36, sw: 2.4 }) +
          '<div class="s52-legend s52-net-leg"><span><i style="background:#fecaca;border:2px solid #b91c1c"></i>가 ↔ 바</span><span><i style="background:#bfdbfe;border:2px solid #1d4ed8"></i>나 ↔ 라</span><span><i style="background:#bbf7d0;border:2px solid #15803d"></i>다 ↔ 마</span></div>' +
          '<div class="s52-cong-note">전개도를 접으면 <b>같은 색 면끼리 마주 보는 면(평행)</b>이 돼요! 네 칸 줄에서는 <b>한 칸 건너뛴</b> 면끼리 마주 봐요.</div></div>' +
        '</div>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">5단원 개념 ②</span> 겨냥도 vs 전개도</div>' +
        '<div class="s52-tabs s52-s5b-tabs">' + tabs + '</div>' +
        '<div class="s52-s5b-grid ' + (tab === 'iso' ? 'show-iso' : 'show-net') + '">' + isoBlock + netBlock + '</div>' +
        '<div class="s52-tip">💡 <b>겨냥도</b>는 입체도형을 본 모습 그대로 그린 그림, <b>전개도</b>는 접었을 때 입체도형이 되는 펼친 그림이에요. 지금은 <b>직육면체(가로 6 · 세로 4 · 높이 4)</b>를 비교 중!</div>';
      root.querySelectorAll('[data-s5b-t]').forEach(function (bt) { bt.addEventListener('click', function () { S52.sandbox.s5b.tab = bt.getAttribute('data-s5b-t'); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 6단원 개념 ① : 평균 — 고르게 나누기 (v5.8.3 옮긴 돌 색 구분 + 같음 표시 + 가로 2열) ---------- */
  function cardS6a(root) {
    function makeNums() {
      for (var t = 0; t < 60; t++) {
        var n = pick([3, 4]), m = rnd(4, 7);
        var nums = [], s = 0, i;
        for (i = 0; i < n - 1; i++) { var v = rnd(Math.max(1, m - 2), m + 3); nums.push(v); s += v; }
        var last = m * n - s; if (last < 1 || last > m + 4) continue;
        nums.push(last);
        var allSame = true, below = false, above = false;
        for (i = 0; i < n; i++) { if (nums[i] !== m) allSame = false; if (nums[i] < m) below = true; if (nums[i] > m) above = true; }
        if (allSame || !below || !above) continue;
        return { nums: nums, mean: m };
      }
      return { nums: [2, 5, 8], mean: 5 };
    }
    if (!S52.sandbox.s6a) { var g0 = makeNums(); S52.sandbox.s6a = { nums: g0.nums, mean: g0.mean, leveled: false }; }
    function paint() {
      var st = S52.sandbox.s6a, n = st.nums.length, sum = u6_sum(st.nums), mean = st.mean;
      var cols = '';
      for (var i = 0; i < n; i++) {
        var orig = st.nums[i], h = st.leveled ? mean : orig, blocks = '';
        for (var k = 0; k < h; k++) {
          var mv = st.leveled && k >= orig;
          blocks += '<i class="s52-mblk' + (mv ? ' moved' : '') + '" data-k="' + k + '"' + (mv ? ' style="animation-delay:' + ((k - orig) * 90) + 'ms"' : '') + '></i>';
        }
        var tag = '';
        if (st.leveled) {
          if (orig > mean) tag = '<span class="s52-mtag out">↗ ' + (orig - mean) + '개 보냄</span>';
          else if (orig < mean) tag = '<span class="s52-mtag in">↘ ' + (mean - orig) + '개 받음</span>';
          else tag = '<span class="s52-mtag same">그대로</span>';
        }
        cols += '<div class="s52-mcol">' + tag + '<div class="s52-mstack">' + blocks + '</div><b class="s52-mnum">' + h + '</b></div>';
      }
      var eq1 = st.nums.join(' + ') + ' = <b>' + sum + '</b>개';
      var eq2 = sum + ' ÷ ' + n + ' = <b>' + mean + '</b>개!';
      var same = []; for (var j = 0; j < n; j++) same.push(mean);
      var eqAll = st.leveled ? '<div class="s52-meqall">' + same.join(' = ') + ' <span>· 모두 똑같이 ' + mean + '!</span></div>' : '<div class="s52-meqall off">평균은 몇 개일까요? 🤔</div>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">6단원 개념 ①</span> 평균의 뜻 — 고르게 나누기</div>' +
        '<div class="s52-split s52-m-split">' +
          '<div class="s52-split-l s52-m-chartwrap">' +
            '<div class="s52-mchart' + (st.leveled ? ' leveled' : '') + '">' +
              '<div class="s52-mcols">' + cols + '</div>' +
              (st.leveled ? '<div class="s52-mline"><span>평균 = ' + mean + '</span></div>' : '') +
            '</div>' +
            eqAll +
          '</div>' +
          '<div class="s52-split-r s52-m-side">' +
            '<div class="s52-meq"><span class="s52-meq1">① 다 모으면: ' + eq1 + '</span></div>' +
            '<div class="s52-meq"><span class="s52-meq1">② ' + n + '줄에 똑같이 나누면: ' + eq2 + '</span></div>' +
            '<div class="s52-stepbtns">' +
              '<button type="button" class="s52-toggle' + (st.leveled ? ' on' : '') + '" data-s6a-lv="1">' + (st.leveled ? '↩ 되돌리기' : '✨ 고르게 만들기!') + '</button>' +
              '<button type="button" class="s52-toggle" data-s6a-new="1">새 숫자 ↻</button>' +
            '</div>' +
            '<div class="s52-tip">💡 ' + (st.leveled ? '주황색으로 표시된 돌이 <b>높은 곳에서 옮겨 온 돌</b>이에요! 이제 모든 줄이 <b>' + mean + '개</b>로 똑같아졌어요 — 이 값이 <b>평균</b>이에요. (합계) ÷ (개수) = ' + sum + ' ÷ ' + n + ' = ' + mean : '블록 높이가 제각각이에요. <b>고르게 만들기!</b>를 눌러 높은 곳의 돌을 낮은 곳으로 옮겨 모두 같은 높이로 맞춰 보세요.') + '</div>' +
          '</div>' +
        '</div>';
      if (st.leveled) {
        var ch = root.querySelector('.s52-mchart');
        var ref = root.querySelector('.s52-mblk[data-k="' + (mean - 1) + '"]');
        var ln = root.querySelector('.s52-mline');
        if (ch && ref && ln) { var bb = ch.getBoundingClientRect(), rb = ref.getBoundingClientRect(); ln.style.top = (rb.top - bb.top - 2) + 'px'; }
      }
      root.querySelectorAll('[data-s6a-lv]').forEach(function (bt) { bt.addEventListener('click', function () { st.leveled = !st.leveled; try { (st.leveled ? SFX.correct : SFX.swoosh)(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-s6a-new]').forEach(function (bt) { bt.addEventListener('click', function () { var g = makeNums(); st.nums = g.nums; st.mean = g.mean; st.leveled = false; try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 6단원 개념 ② : 가능성 (불가능~확실) — v5.8.3 분수·소수·야구 타율 확률 브리지 + 가로 2열 ---------- */
  function cardS6b(root) {
    var ex = [
      { chip: '빨간 공만 5개', red: 5, blue: 0, lv: 4, rn: 5, tot: 5, dm: 1, dd: 0, cmp: '확실 = 1!', why: '빨간 공만 있으니 반드시 빨간 공이 나와요 → 확실!', hit: 5, ab: 5, avg: '1.000', avgline: '5타수 5안타! · 매 타석 안타!' },
      { chip: '빨간 4 · 파란 1', red: 4, blue: 1, lv: 3, rn: 4, tot: 5, dm: 8, dd: 1, cmp: '절반 0.5보다 커요!', why: '빨간 공이 파란 공보다 많아요 → 반보다 커요 → 일 것 같다!', hit: 4, ab: 5, avg: '0.800', avgline: '5타수 4안타! · 8할 타자!' },
      { chip: '빨간 2 · 파란 2', red: 2, blue: 2, lv: 2, rn: 2, tot: 4, dm: 5, dd: 1, cmp: '딱 절반!', why: '빨간 공과 파란 공의 수가 같아요 → 반반이다!', hit: 2, ab: 4, avg: '0.500', avgline: '4타수 2안타! · 딱 절반 5할!' },
      { chip: '빨간 1 · 파란 4', red: 1, blue: 4, lv: 1, rn: 1, tot: 5, dm: 2, dd: 1, cmp: '절반 0.5보다 작아요!', why: '빨간 공이 파란 공보다 적어요 → 반보다 작아요 → 아닐 것 같다!', hit: 1, ab: 5, avg: '0.200', avgline: '5타수 1안타! · 2할 타자!' },
      { chip: '빨간 0 · 파란 4', red: 0, blue: 4, lv: 0, rn: 0, tot: 4, dm: 0, dd: 0, cmp: '절대로 안 나와요!', why: '빨간 공이 하나도 없으면 절대로 안 나와요 → 불가능!', hit: 0, ab: 4, avg: '0.000', avgline: '4타수 0안타! · 안타 없음!' }
    ];
    if (!S52.sandbox.s6b) S52.sandbox.s6b = { idx: 2 };
    function paint() {
      var st = S52.sandbox.s6b, e = ex[st.idx];
      var chips = ex.map(function (x, i) { return '<button type="button" class="s52-tab s52-tab-k' + (st.idx === i ? ' on' : '') + '" data-s6b-i="' + i + '">' + x.chip + '</button>'; }).join('');
      var pos = e.lv * 25;
      var stops = U6_LEVEL_SHORT.map(function (t, i) { return '<div class="s52-pstop' + (i === e.lv ? ' on' : '') + '" style="left:' + (i * 25) + '%"><i></i><span>' + t + '</span></div>'; }).join('');
      var rr = reduceFrac(e.rn, e.tot);
      var chain = fracHTML(e.rn, e.tot, 'sm');
      if (rr.d !== 1 && rr.d !== e.tot) chain += ' <span class="s52-eq-op">=</span> ' + fracHTML(rr.n, rr.d, 'sm');
      chain += ' <span class="s52-eq-op">=</span> <span class="s52-pdec">' + dTxt(e.dm, e.dd) + '</span>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">6단원 개념 ②</span> 가능성 — 불가능부터 확실까지</div>' +
        '<div class="s52-tabs s52-tabs-sm">' + chips + '</div>' +
        '<div class="s52-split s52-p-split">' +
          '<div class="s52-split-l s52-p-fig">' +
            '<div class="s52-pjar">' + jarHTML('주머니', e.red, e.blue) + '</div>' +
            '<div class="s52-pruler"><span class="s52-prline"></span><span class="s52-pr0">0</span><span class="s52-pr1">1</span>' +
              '<span class="s52-pneedle" style="left:' + pos + '%"></span>' + stops + '</div>' +
          '</div>' +
          '<div class="s52-split-r s52-p-side">' +
            '<div class="s52-pask">공을 한 개 꺼낼 때, <b>빨간 공이 나올 가능성은?</b></div>' +
            '<div class="s52-pans"><span class="s52-pterm">📘 교과서 표현</span> <b>' + U6_LEVELS[e.lv] + '</b> — ' + e.why + '</div>' +
            '<div class="s52-p2col">' +
              '<div class="s52-pfrac">' +
                '<div class="s52-pfrac-h">📊 수로 보면? (분수 · 소수)</div>' +
                '<div class="s52-pfrac-chain">' + chain + '</div>' +
                '<div class="s52-pfrac-cmp">' + e.cmp + '</div>' +
              '</div>' +
              '<div class="s52-pavg">' +
                '<div class="s52-pavg-h">⚾ 야구 타율로 보면?</div>' +
                '<div class="s52-pavg-chain">' + fracHTML(e.hit, e.ab, 'sm') + ' <span class="s52-eq-op">=</span> <b>' + e.avg + '</b></div>' +
                '<div class="s52-pavg-sub">' + e.avgline + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="s52-tip">💡 가능성은 0(불가능)부터 1(확실)까지의 눈금! 눈금자 위 ‘말’을 수로 바꾸면 바로 <b>(원하는 공 ÷ 전체 공)</b> 분수 확률이에요.<br>⚾ 로비에 뜨는 타율도 똑같은 확률이에요! (안타 수 ÷ 타수)</div>' +
          '</div>' +
        '</div>';
      root.querySelectorAll('[data-s6b-i]').forEach(function (bt) { bt.addEventListener('click', function () { S52.sandbox.s6b.idx = Number(bt.getAttribute('data-s6b-i')); try { SFX.swoosh(); } catch (e2) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 6단원 개념 ③ : 왜 '말' 말고 분수·소수로 써야 할까? — 두 주머니 승부! (v5.8.4) ---------- */
  function s52U6cDec(num, den) {
    var dm = Math.round(num / den * 1000);
    var exact = (num * 1000) % den === 0;
    return { sym: exact ? '=' : '≈', str: (dm / 1000).toFixed(3), dm: dm, exact: exact };
  }
  function s52U6cAvg(dm) { /* 0.667 → 6할 6푼 7리 */
    var h = Math.floor(dm / 100), p = Math.floor(dm / 10) % 10, r = dm % 10, s = h + '할';
    if (p || r) s += ' ' + p + '푼';
    if (r) s += ' ' + r + '리';
    return s;
  }
  function cardS6c(root) {
    var presets = [
      { chip: '주머니 승부 1', kind: 'pouch',
        a: { label: 'A', red: 3, blue: 2, num: 3, den: 5, lv: 3 },
        b: { label: 'B', red: 4, blue: 3, num: 4, den: 7, lv: 3 },
        note: '말만 보면 똑같지만 수로 비교하면 A가 더 높아요!' },
      { chip: '주머니 승부 2', kind: 'pouch',
        a: { label: 'A', red: 2, blue: 1, num: 2, den: 3, lv: 3 },
        b: { label: 'B', red: 3, blue: 3, num: 3, den: 6, lv: 2 },
        note: '빨간 공은 B가 1개 더 많지만 전체 중 비율은 A가 훨씬 높아요!' },
      { chip: '⚾ 타자 승부', kind: 'bat',
        a: { label: 'A', hit: 2, ab: 3, num: 2, den: 3, lv: 3 },
        b: { label: 'B', hit: 3, ab: 5, num: 3, den: 5, lv: 3 },
        note: '안타 수는 B가 많지만 타율은 A가 더 높아요!' }
    ];
    if (!S52.sandbox.s6c) S52.sandbox.s6c = { idx: 0, ans: null };
    function paint() {
      var st = S52.sandbox.s6c, P = presets[st.idx], a = P.a, b = P.b;
      var isBat = P.kind === 'bat', revealed = st.ans !== null;
      var da = s52U6cDec(a.num, a.den), db = s52U6cDec(b.num, b.den);
      var va = a.num / a.den, vb = b.num / b.den;
      var win = va > vb ? 'A' : (vb > va ? 'B' : 'T');
      var pct = Math.max(va, vb) * 100;
      var chips = presets.map(function (p, i) {
        return '<button type="button" class="s52-tab s52-tab-k' + (st.idx === i ? ' on' : '') + '" data-s6c-i="' + i + '">' + p.chip + '</button>';
      }).join('');
      function figBox(s) {
        var isWin = revealed && win === s.label, inner;
        if (!isBat) {
          var balls = '';
          for (var i = 0; i < s.red; i++) balls += '<i class="r"></i>';
          for (var j = 0; j < s.blue; j++) balls += '<i class="b"></i>';
          inner = '<div class="s52-u6c-jar">' + balls + '</div><div class="s52-u6c-fc">빨강 ' + s.red + ' · 파랑 ' + s.blue + '</div>';
        } else {
          var slots = '';
          for (var k = 0; k < s.hit; k++) slots += '<span class="s52-u6c-hb hit">안타</span>';
          for (var m = 0; m < s.ab - s.hit; m++) slots += '<span class="s52-u6c-hb out">아웃</span>';
          inner = '<div class="s52-u6c-bats">' + slots + '</div><div class="s52-u6c-fc">' + s.ab + '타수 ' + s.hit + '안타</div>';
        }
        return '<div class="s52-u6c-fig' + (isWin ? ' win' : '') + '">' +
          '<div class="s52-u6c-fh"><span class="s52-u6c-tag ' + s.label + '">' + s.label + '</span>' + (isBat ? '타자' : '주머니') + (isWin ? ' <span class="s52-u6c-crown">🏆</span>' : '') + '</div>' +
          inner + '</div>';
      }
      function barRow(s, row) {
        var isWin = revealed && win === s.label, segs = '';
        for (var i = 0; i < s.den; i++) segs += '<i class="' + (i < s.num ? 'on' : '') + '" style="animation-delay:' + (i * 45) + 'ms"></i>';
        return '<span class="s52-u6c-tag ' + s.label + '" style="grid-area:' + row + '/1">' + s.label + '</span>' +
          '<div class="s52-u6c-bar' + (isWin ? ' win' : '') + (revealed ? ' open' : '') + '" style="grid-area:' + row + '/2">' + segs + '</div>' +
          '<span class="s52-u6c-fl" style="grid-area:' + row + '/3">' + fracHTML(s.num, s.den, 'sm') + '</span>';
      }
      var line = (revealed && win !== 'T')
        ? '<div class="s52-u6c-line" style="grid-area:2/2/4/3"><i style="left:' + pct.toFixed(2) + '%"></i><b style="left:' + pct.toFixed(2) + '%">🏆 ' + win + '가 더 길어요!</b></div>'
        : '';
      var left =
        '<div class="s52-u6c-figs">' + figBox(a) + figBox(b) + '</div>' +
        '<div class="s52-u6c-plot">' +
          '<div class="s52-u6c-scale"><span>0</span><span>½</span><span>1 (전체)</span></div>' +
          barRow(a, 2) + barRow(b, 3) + line +
        '</div>' +
        '<div class="s52-tip s52-u6c-tip">' + (!revealed
          ? '🔒 답을 고르면 <b>전체 = 1</b> 막대가 펼쳐져요!'
          : '💡 두 막대는 <b>똑같은 1(전체)</b>를 나눈 거예요. 칠해진 부분이 <b>더 길수록</b> 가능성이 커요!') + '</div>';
      var ansDefs = [['A', 'A가 높아요!'], ['T', '똑같아요 ='], ['B', 'B가 높아요!']];
      var btns = ansDefs.map(function (d) {
        var cls = 's52-u6c-btn ' + d[0];
        if (revealed && d[0] === win) cls += ' ok';
        if (revealed && st.ans === d[0] && d[0] !== win) cls += ' no';
        if (revealed && st.ans === d[0]) cls += ' sel';
        return '<button type="button" class="' + cls + '" data-s6c-ans="' + d[0] + '">' + d[1] + '</button>';
      }).join('');
      var fb;
      if (!revealed) {
        fb = '<div class="s52-u6c-hint">👆 답을 고르면 <b>분수 막대</b>와 <b>정확한 수</b>가 바로 펼쳐져요!</div>';
      } else {
        var ok = st.ans === win;
        var resTxt = ok
          ? '✅ 정답! ' + (win === 'T' ? '두 주머니의 가능성은 똑같아요!' : win + '가 더 높아요!')
          : '❌ 아쉬워요! 정답은 ‘' + (win === 'T' ? '똑같아요' : win + '가 높아요') + '’ — 수로 비교해 보세요!';
        function cmpCard(s, d) {
          var isWin = win === s.label;
          var what = isBat ? ('안타 ' + s.hit + ' ÷ 타수 ' + s.ab) : ('빨간 ' + s.red + ' ÷ 전체 ' + (s.red + s.blue));
          var rr = reduceFrac(s.num, s.den);
          var chain = fracHTML(s.num, s.den, 'sm');
          if (rr.d !== s.den) chain += '<span class="s52-eq-op">=</span>' + fracHTML(rr.n, rr.d, 'sm');
          chain += ' <b>' + d.sym + ' ' + d.str + '</b>';
          var sub = isBat ? '<div class="s52-u6c-ccsub">⚾ 타율 ' + d.sym + ' ' + s52U6cAvg(d.dm) + '</div>'
            : '<div class="s52-u6c-ccsub">' + (d.exact ? '딱 떨어지는 소수!' : '딱 안 떨어져요 → ≈') + '</div>';
          return '<div class="s52-u6c-cc' + (isWin ? ' win' : '') + '">' +
            '<div class="s52-u6c-cch"><span class="s52-u6c-tag ' + s.label + '">' + s.label + '</span><span class="s52-u6c-lv">' + U6_LEVELS[s.lv] + '</span>' + (isWin ? '<span class="s52-u6c-crown">🏆</span>' : '') + '</div>' +
            '<div class="s52-u6c-cceq">' + what + '</div>' +
            '<div class="s52-u6c-ccnum">' + chain + '</div>' +
            sub +
          '</div>';
        }
        fb = '<div class="s52-u6c-fb' + (ok ? ' ok' : ' no') + '">' +
          '<div class="s52-u6c-res">' + resTxt + '</div>' +
          '<div class="s52-u6c-cmp">' + cmpCard(a, da) + cmpCard(b, db) + '</div>' +
          '<div class="s52-u6c-why">💬 ' + P.note + '</div>' +
          '<div class="s52-u6c-trap"><b>⚠️ 함정 주의</b> — 빨간 공(또는 안타) 개수만 보고 고르면 낚여요! 반드시 <b>(원하는 수 ÷ 전체 수)</b>로 비교!</div>' +
        '</div>';
      }
      var right =
        '<div class="s52-u6c-ask">🤔 어느 쪽이 <b>더 잘 나올까요?</b></div>' +
        '<div class="s52-u6c-btns">' + btns + '</div>' + fb;
      root.innerHTML =
        '<div class="cc-title"><span class="badge">6단원 개념 ③</span> 왜 \'말\' 말고 분수·소수로 써야 할까? — 두 주머니 승부!</div>' +
        '<div class="s52-tabs s52-tabs-sm">' + chips + '</div>' +
        '<div class="s52-split s52-u6c-split">' +
          '<div class="s52-split-l s52-u6c-left">' + left + '</div>' +
          '<div class="s52-split-r s52-u6c-side">' + right + '</div>' +
        '</div>';
      root.querySelectorAll('[data-s6c-i]').forEach(function (bt) { bt.addEventListener('click', function () { S52.sandbox.s6c.idx = Number(bt.getAttribute('data-s6c-i')); S52.sandbox.s6c.ans = null; try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-s6c-ans]').forEach(function (bt) { bt.addEventListener('click', function () {
        var v = bt.getAttribute('data-s6c-ans'); S52.sandbox.s6c.ans = v;
        try { (v === win ? SFX.correct : SFX.wrong)(); } catch (e) {}
        paint();
      }); });
    }
    paint();
  }

  /* ============================================================
     메타데이터 · 용어(단어 비밀해독집) · 학기 등록
     ============================================================ */
  var UNITS_META = [
    { id: 's1', num: 1, kicker: '1단원', title: '수의 범위와 올림·버림·반올림', desc: '이상·이하·초과·미만으로 범위를 나타내고, 올림·버림·반올림으로 수를 어림해요!', mech: '📏 수직선 범위 ●○ · 🎯 자리값 어림', playable: true },
    { id: 's2', num: 2, kicker: '2단원', title: '분수의 곱셈', desc: '분수 × 자연수부터 분수 × 분수, 대분수의 곱셈까지 한 번에!', mech: '🍕 막대 묶음 · 🟧 격자 겹침', playable: true },
    { id: 's3', num: 3, kicker: '3단원', title: '합동과 대칭', desc: '합동인 도형의 성질부터 선대칭도형·점대칭도형을 직접 접고 돌려 보며!', mech: '🔁 겹쳐 보기 · 🪞 접기 · 🔄 180° 회전', playable: true },
    { id: 's4', num: 4, kicker: '4단원', title: '소수의 곱셈', desc: '소수 × 자연수·소수 × 소수 — 100칸 모눈과 분수 연결로 원리부터 차근차근!', mech: '🔟 0.1 막대 묶음 · 🟧 100칸 모눈 겹침 · ↔ 분수 연결', playable: true },
    { id: 's5', num: 5, kicker: '5단원', title: '직육면체와 정육면체', desc: '면·모서리·꼭짓점, 평행과 수직, 겨냥도와 전개도까지 입체도형 한 번에!', mech: '🧊 겨냥도 · 📐 전개도 · 📏 모서리 길이의 합', playable: true },
    { id: 's6', num: 6, kicker: '6단원', title: '평균과 가능성', desc: '고르게 나누는 평균의 뜻부터 5단계 가능성과 평균 구하기까지!', mech: '🧱 블록 고르게 나누기 · 🎯 가능성 눈금 0~1', playable: true }
  ];
  var UNIT_TITLES = { 1: '수의 범위와 올림·버림·반올림', 2: '분수의 곱셈', 3: '합동과 대칭', 4: '소수의 곱셈', 5: '직육면체와 정육면체', 6: '평균과 가능성' };
  var CONCEPT_LABELS = { s1: '1단원 · 수의 범위와 올림·버림·반올림', s2: '2단원 · 분수의 곱셈', s3: '3단원 · 합동과 대칭', s4: '4단원 · 소수의 곱셈', s5: '5단원 · 직육면체와 정육면체', s6: '6단원 · 평균과 가능성' };
  var GLOSSARY_TITLES = { 1: '1단원 · 수의 범위와 올림·버림·반올림', 2: '2단원 · 분수의 곱셈', 3: '3단원 · 합동과 대칭', 4: '4단원 · 소수의 곱셈', 5: '5단원 · 직육면체와 정육면체', 6: '6단원 · 평균과 가능성' };

  var TERMS52 = [
    /* ---- 1단원 ---- */
    { term: '이상', unit: 1, label: '이상', easy: '어떤 수보다 크거나 같은 것을 뜻해요. 그 수를 포함해요.', hook: '● 채워진 동그라미! 큰 쪽으로 같아도 OK.', hanja: '以 써 이 + 上 위 상', ex: '4 이상 8 이하 → 4, 5, 6, 7, 8 (4와 8 모두 포함 ●)' },
    { term: '이하', unit: 1, label: '이하', easy: '어떤 수보다 작거나 같은 것을 뜻해요. 그 수를 포함해요.', hook: '● 채워진 동그라미! 작은 쪽으로 같아도 OK.', hanja: '以 써 이 + 下 아래 하', ex: '8 이하 → 8도 포함 ●' },
    { term: '초과', unit: 1, label: '초과', easy: '어떤 수보다 큰 것을 뜻해요. 그 수는 포함하지 않아요.', hook: '○ 빈 동그라미! 딱 그 수는 빼요.', hanja: '超 넘을 초 + 過 지날 과', ex: '4 초과 → 4는 빼고 5부터 (○)' },
    { term: '미만', unit: 1, label: '미만', easy: '어떤 수보다 작은 것을 뜻해요. 그 수는 포함하지 않아요.', hook: '○ 빈 동그라미! 딱 그 수는 빼요.', hanja: '未 아닐 미 + 滿 찰 만', ex: '8 미만 → 8은 빼고 7까지 (○)' },
    { term: '올림', unit: 1, label: '올림', easy: '구하려는 자리 아래 수가 0이 아니면 자리 수를 1 크게 해요.', hook: '⬆️ 한 자리도 남으면 무조건 위로!', hanja: '올림 — 순우리말', ex: '472를 십의 자리까지 올림 → 480' },
    { term: '버림', unit: 1, label: '버림', easy: '구하려는 자리 아래 수를 그냥 버려요.', hook: '⬇️ 5보다 커도 무조건 버려요!', hanja: '버림 — 순우리말', ex: '472를 십의 자리까지 버림 → 470' },
    { term: '반올림', unit: 1, label: '반올림', easy: '구하려는 자리 아래 수가 5 이상이면 올리고, 4 이하면 버려요.', hook: '5부터는 올림! 4까지는 버림!', hanja: '半 반 반 + 올림', ex: '472를 십의 자리까지 반올림 → 470 (7은 버림)' },
    { term: '어림', unit: 1, label: '어림', easy: '복잡한 수를 구하기 쉬운 가까운 수로 대강 나타내는 것이에요.', hook: '🎯 대강 맞게! 대략의 값을 구하는 것.', hanja: '어림 — 순우리말', ex: '학생 47명이 10명씩 타면 버스는 약 5대 (올림!)' },
    /* ---- 2단원 ---- */
    { term: '분자', unit: 2, label: '분자', easy: '분수에서 가로선 위에 있는 수예요. 전체 중에서 몇 조각인지.', hook: '⬆️ 위에 있는 수! 분수에 자연수를 곱하면 분자에만 곱해요.', hanja: '分 나눌 분 + 子 아들 자', ex: '3/8에서 3이 분자!' },
    { term: '분모', unit: 2, label: '분모', easy: '분수에서 가로선 아래에 있는 수예요. 전체를 몇 조각으로 나눈 수.', hook: '⬇️ 아래에 있는 수! 곱셈에서도 그대로예요.', hanja: '分 나눌 분 + 母 어미 모', ex: '3/8에서 8이 분모!' },
    { term: '대분수', unit: 2, label: '대분수', easy: '자연수와 진분수를 합쳐 놓은 분수예요.', hook: '🧩 2 1/2 → 곱하기 전에 가분수 5/2로 바꿔요!', hanja: '帶 띠 대 + 分數', ex: '2 1/2 = 5/2 → 5/2 × 3 = 15/2 = 7 1/2' },
    { term: '가분수', unit: 2, label: '가분수', easy: '분자가 분모보다 크거나 같은 분수예요. 1보다 크거나 같아요.', hook: '1보다 커요! 대분수를 바꾸면 가분수가 돼요.', hanja: '假 거짓 가 + 分數', ex: '5/2, 8/8' },
    { term: '약분', unit: 2, label: '약분', easy: '분자와 분모를 같은 수(공약수)로 나눠 더 간단하게 만드는 거예요.', hook: '✂️ 곱하고 나서 약분, 또는 대각선으로 먼저 약분!', hanja: '約 줄일 약 + 分 나눌 분', ex: '6/8 = 3/4 (÷2)' },
    { term: '기약분수', unit: 2, label: '기약분수', easy: '더 이상 약분할 수 없는 분수예요.', hook: '✅ 분자와 분모의 공약수가 1뿐!', hanja: '旣 이미 기 + 約 + 分數', ex: '3/4 → 기약분수 / 6/8 → 아직 약분 필요' },
    /* ---- 3단원 ---- */
    { term: '합동', unit: 3, label: '합동', easy: '모양과 크기가 같아서 완전히 포개어지는 두 도형의 관계예요.', hook: '🔁 겹쳐 놓으면 딱! 대응변·대응각이 모두 같아요.', hanja: '合 합할 합 + 同 같을 동', ex: '△ㄱㄴㄷ ≡ △ㄹㅁㅂ → 변 ㄱㄴ = 변 ㄹㅁ' },
    { term: '대응점', unit: 3, label: '대응점', easy: '합동인 두 도형에서 꼭짓점이 옮겨지는 같은 자리의 점이에요.', hook: '🔵 같은 색 점끼리! ㄱ↔ㄹ, ㄴ↔ㅁ, ㄷ↔ㅂ', hanja: '對 마주할 대 + 應 응할 응 + 點 점 점', ex: '△ㄱㄴㄷ ≡ △ㄹㅁㅂ에서 ㄱ의 대응점은 ㄹ' },
    { term: '대응변', unit: 3, label: '대응변', easy: '합동인 두 도형에서 서로 대응하는 변이에요. 길이가 같아요.', hook: '📏 대응변의 길이는 서로 같아요!', hanja: '對 + 應 + 邊 가 변', ex: '변 ㄱㄴ ↔ 변 ㄹㅁ' },
    { term: '대응각', unit: 3, label: '대응각', easy: '합동인 두 도형에서 서로 대응하는 각이에요. 크기가 같아요.', hook: '📐 대응각의 크기는 서로 같아요!', hanja: '對 + 應 + 角 각 각', ex: '각 ㄴ ↔ 각 ㅁ' },
    { term: '선대칭', unit: 3, label: '선대칭', easy: '어떤 직선을 따라 접었을 때 양쪽이 완전히 겹치는 성질이에요.', hook: '🪞 접어서 겹치면 선대칭!', hanja: '線 선 선 + 對 마주할 대 + 稱 일컬을 칭', ex: '정사각형은 선대칭도 점대칭도 돼요' },
    { term: '점대칭', unit: 3, label: '점대칭', easy: '한 점을 중심으로 180° 돌렸을 때 처음과 겹치는 성질이에요.', hook: '🔄 180° 돌려서 겹치면 점대칭!', hanja: '點 점 점 + 對 + 稱', ex: '평행사변형은 점대칭이에요 (선대칭은 아니에요!)' },
    { term: '선대칭도형', unit: 3, label: '선대칭도형', easy: '어떤 직선을 따라 접었을 때 양쪽이 완전히 겹치는 도형이에요.', hook: '🪞 접어서 겹치면 선대칭!', hanja: '線 선 선 + 對 + 稱 일컬을 칭', ex: '정사각형(대칭축 4개), 직사각형(2개), 이등변삼각형(1개)' },
    { term: '점대칭도형', unit: 3, label: '점대칭도형', easy: '한 점을 중심으로 180° 돌렸을 때 처음과 똑같이 겹치는 도형이에요.', hook: '🔄 180° 돌려서 겹치면 점대칭!', hanja: '點 점 점 + 對 + 稱', ex: '평행사변형(점대칭), 마름모(선대칭+점대칭)' },
    { term: '대칭축', unit: 3, label: '대칭축', easy: '선대칭도형을 접었을 때 완전히 포개지게 하는 직선이에요.', hook: '➖ 대응점을 이은 선분을 수직으로 이등분해요.', hanja: '對 + 稱 + 軸 굴대 축', ex: '직사각형의 대칭축은 2개 (대각선은 대칭축이 아니에요!)' },
    { term: '대칭의 중심', unit: 3, label: '대칭의 중심', easy: '점대칭도형에서 180° 돌리는 기준이 되는 점이에요.', hook: '⭕ 대응점을 이은 선분의 한가운데!', hanja: '對 + 稱 + 中 가운데 중 + 心 마음 심', ex: '대응점 사이 12 cm → 중심까지 6 cm' },
    /* ---- 4단원 ---- */
    { term: '소수점', unit: 4, label: '소수점', easy: '소수에서 정수 부분과 소수 부분을 가르는 점이에요.', hook: '소수 × 소수는 두 소수의 소수 자리 수를 <b>더한 만큼</b> 소수점을 왼쪽으로 옮겨요!', hanja: '小 작을 소 + 數 셈 수 + 點 점 점', ex: '1.2 × 0.4 → 소수 1 + 1 = 2자리 → 0.48' },
    { term: '소수 첫째 자리', unit: 4, label: '소수 첫째 자리', easy: '소수점 아래 첫 번째 자리예요. 0.1이 몇 개인지 나타내는 자리예요.', hook: '0.1의 자리!', hanja: '小 + 數 + 첫째 + 字 글자 자', ex: '0.4에서 4, 1.2에서 2가 소수 첫째 자리 수' },
    { term: '소수 둘째 자리', unit: 4, label: '소수 둘째 자리', easy: '소수점 아래 두 번째 자리예요. 0.01이 몇 개인지 나타내는 자리예요.', hook: '0.01의 자리! 0.1 × 0.1 = 0.01', hanja: '小 + 數 + 둘째 + 字 글자 자', ex: '0.35에서 5가 소수 둘째 자리 수' },
    { term: '소수 셋째 자리', unit: 4, label: '소수 셋째 자리', easy: '소수점 아래 세 번째 자리예요. 0.001이 몇 개인지 나타내는 자리예요.', hook: '0.001의 자리! 자리가 모자라면 앞에 0을 채워요', hanja: '小 + 數 + 셋째 + 字 글자 자', ex: '0.04 × 0.7 = 0.028 (2 + 1 = 3자리)' },
    /* ---- 5단원 ---- */
    { term: '직육면체', unit: 5, label: '직육면체', easy: '면이 6개인 상자 모양 입체도형이에요. 마주 보는 면끼리 서로 합동이에요.', hook: '면 6 · 모서리 12 · 꼭짓점 8!', hanja: '直 곧을 직 + 六 여섯 육 + 面 낯 면 + 體 몸 체', ex: '가로 4 cm, 세로 3 cm, 높이 2 cm 직육면체' },
    { term: '정육면체', unit: 5, label: '정육면체', easy: '모든 면이 합동인 정사각형 6개로 둘러싸인 입체도형이에요.', hook: '직육면체의 특별한 친구 — 모든 면이 정사각형!', hanja: '正 바를 정 + 六 여섯 육 + 面 + 體', ex: '주사위 모양' },
    { term: '면', unit: 5, label: '면', easy: '입체도형을 둘러싸고 있는 평평한 부분이에요.', hook: '평평한 부분! 직육면체는 면이 6개', hanja: '面 낯 면', ex: '위, 아래, 앞, 뒤, 왼쪽, 오른쪽 면' },
    { term: '모서리', unit: 5, label: '모서리', easy: '두 면이 만나는 선이에요.', hook: '선! 직육면체는 모서리가 12개', hanja: '모서리 — 순우리말', ex: '가로 4 + 세로 4 + 높이 4 = 12개' },
    { term: '꼭짓점', unit: 5, label: '꼭짓점', easy: '세 모서리가 만나는 점이에요.', hook: '점! 직육면체는 꼭짓점이 8개', hanja: '꼭짓점 — 순우리말', ex: '위 4개 + 아래 4개 = 8개' },
    { term: '평행', unit: 5, label: '평행', easy: '두 면이 만나지 않고 아무리 늘여도 만나지 않는 관계예요.', hook: '∥ 만나지 않아요! 마주 보는 면', hanja: '平 평평할 평 + 行 다닐 행', ex: '윗면과 아랫면은 평행' },
    { term: '수직', unit: 5, label: '수직', easy: '두 면이 직각으로 만나는 관계예요.', hook: '⊥ 직각으로 만나요! 한 면에 수직인 면은 4개', hanja: '垂 드리울 수 + 直 곧을 직', ex: '윗면과 앞면은 수직' },
    { term: '겨냥도', unit: 5, label: '겨냥도', easy: '입체도형을 한쪽에서 본 모습 그대로 그린 그림이에요.', hook: '보이는 모서리만 9개 그려요! 가려진 3개는 안 그려요', hanja: '겨냥도 — 순우리말', ex: '보이는 모서리 9개 + 가려진 모서리 3개 = 12개' },
    { term: '전개도', unit: 5, label: '전개도', easy: '입체도형을 잘라서 펼친 그림이에요. 접으면 입체도형이 돼요.', hook: '접으면 상자! 겹치지 않고 6개의 면을 모두 덮어야 해요', hanja: '展 펼칠 전 + 開 열 개 + 圖 그림 도', ex: '전개도에서 한 칸 건너뛴 면끼리 마주 봐요' },
    { term: '밑면', unit: 5, label: '밑면', easy: '입체도형에서 위아래에 있는 면이에요.', hook: '위아래 면! 기둥 모양은 밑면이 2개', hanja: '밑 — 순우리말 + 面 낯 면', ex: '직육면체의 밑면은 윗면과 아랫면' },
    { term: '옆면', unit: 5, label: '옆면', easy: '밑면을 제외하고 옆을 둘러싸고 있는 면이에요.', hook: '옆을 둘러싼 면!', hanja: '옆 — 순우리말 + 面 낯 면', ex: '직육면체를 둘러싼 앞·뒤·왼쪽·오른쪽 면' },
    /* ---- 6단원 ---- */
    { term: '평균', unit: 6, label: '평균', easy: '여러 수를 고르게 나눈 값이에요.', hook: '(합계) ÷ (개수) = 평균!', hanja: '平 평평할 평 + 均 고를 균', ex: '4, 7, 10의 평균 → 21 ÷ 3 = 7' },
    { term: '가능성', unit: 6, label: '가능성', easy: '어떤 일이 일어날 수 있는 정도를 5단계로 나타낸 것이에요.', hook: '불가능 · 아닐 것 같다 · 반반이다 · 일 것 같다 · 확실!', hanja: '可 옳을 가 + 能 능할 능 + 性 성질 성', ex: '빨간 공만 있으면 빨간 공이 나올 가능성은 확실하다' },
    { term: '확실하다', unit: 6, label: '확실하다', easy: '어떤 일이 반드시 일어나는 것이에요. 가능성이 1이에요.', hook: '100% 반드시 일어나요!', hanja: '確 확실할 확 + 實 열매 실', ex: '빨간 공만 5개 → 빨간 공이 나온다 = 확실하다' },
    { term: '반반이다', unit: 6, label: '반반이다', easy: '일어날 가능성과 일어나지 않을 가능성이 똑같은 것이에요. 가능성이 절반이에요.', hook: '두 경우의 수가 같을 때! 예) 빨간 2개, 파란 2개', hanja: '半 반 반 + 半 반 반', ex: '주사위 홀수 3가지, 짝수 3가지 → 반반이다' },
    { term: '아닐 것 같다', unit: 6, label: '아닐 것 같다', easy: '일어나지 않을 가능성이 더 큰 것이에요. 가능성이 반보다 작아요.', hook: '반(절반)보다 작아요!', hanja: '아닐 것 같다 — 순우리말', ex: '빨간 공 1개, 파란 공 4개 → 아닐 것 같다' },
    { term: '일 것 같다', unit: 6, label: '일 것 같다', easy: '일어날 가능성이 더 큰 것이에요. 가능성이 반보다 커요.', hook: '반(절반)보다 커요!', hanja: '일 것 같다 — 순우리말', ex: '빨간 공 4개, 파란 공 1개 → 일 것 같다' },
    { term: '불가능하다', unit: 6, label: '불가능하다', easy: '어떤 일이 절대로 일어나지 않는 것이에요. 가능성이 0이에요.', hook: '0! 절대로 일어나지 않아요', hanja: '不 아닐 불 + 可 + 能', ex: '빨간 공이 없는데 빨간 공이 나온다 → 불가능하다' }
  ];

  /* ---------- 개념 카드 등록 (s1·s2·s3) ---------- */
  var CONCEPTS52 = {
    s1: [{ id: 's1-c1', render: cardS1a }, { id: 's1-c2', render: cardS1b }],
    s2: [{ id: 's2-c1', render: cardS2a }, { id: 's2-c2', render: cardS2b }, { id: 's2-c3', render: cardS2c }],
    s3: [{ id: 's3-c1', render: cardS3a }, { id: 's3-c2', render: cardS3b }],
    s4: [{ id: 's4-c1', render: cardS4a }, { id: 's4-c2', render: cardS4b }, { id: 's4-c3', render: cardS4c }, { id: 's4-c4', render: cardS4d }],
    s5: [{ id: 's5-c1', render: cardS5a }, { id: 's5-c2', render: cardS5b }],
    s6: [{ id: 's6-c1', render: cardS6a }, { id: 's6-c2', render: cardS6b }, { id: 's6-c3', render: cardS6c }]
  };

  /* ---------- 5-2 CSS (한 번만 주입) ---------- */
  var S52_CSS = [
    '#lobby-soon-note{font-size:13px;font-weight:800;color:#ffd76a;text-align:center;padding:0 16px 10px;line-height:1.4;}',
    '#lobby-soon-note[hidden]{display:none !important;}',
    '@media (min-width: 641px){ .unit-map.units-3{grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:1fr;} }',
    '@media (max-width: 640px){ .unit-map.units-3{grid-template-columns:1fr;grid-template-rows:none;grid-auto-rows:auto;} }',
    '.s52-eq{display:inline-flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;font-size:24px;font-weight:900;color:#0b1930;line-height:1.25;}',
    '.s52-req{display:block;font-size:13.5px;font-weight:900;color:#c2410c;margin-top:3px;}',
    '.s52-sub{font-size:13px;font-weight:800;color:#64748b;}',
    '.s52-svg{width:100%;max-width:560px;height:auto;display:block;margin:0 auto;}',
    '.derby-fig .s52-svg{max-height:170px;width:auto;max-width:100%;}',
    '@media (max-width: 640px){ .derby-fig .s52-svg{max-height:96px;} .s52-eq{font-size:20px;gap:5px;} .s52-eq .frac.md{font-size:26px;} }',
    '.sol-dock-body .s52-svg,.sol-body .s52-svg{max-height:210px;width:auto;max-width:100%;}',
    /* 개념 카드 공통 */
    '.s52-tabs{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:2px 0 4px;}',
    '.s52-tabs-sm{gap:6px;}',
    '.s52-tab{min-height:46px;padding:0 16px;border-radius:14px;border:2.5px solid #fdba74;background:#fff7ed;color:#9a3412;font-weight:900;font-size:15px;font-family:inherit;line-height:1.15;box-shadow:0 4px 0 #fdba74;cursor:pointer;touch-action:manipulation;display:inline-flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap;}',
    '.s52-tab:active{transform:translateY(2px);box-shadow:0 2px 0 #fdba74;}',
    '.s52-tab.on{background:linear-gradient(180deg,#ff9a3d,#ff6a00);color:#fff;border-color:#ffd76a;box-shadow:0 4px 0 #b84a00;}',
    '.s52-tab-k{min-height:40px;padding:0 14px;font-size:15px;border-radius:12px;}',
    '.s52-tab .frac.sm{font-size:19px;}',
    '.s52-toggle{min-height:42px;padding:0 14px;border-radius:12px;border:2.5px solid #93c5fd;background:#eff6ff;color:#1d4ed8;font-weight:900;font-size:14px;font-family:inherit;box-shadow:0 3px 0 #93c5fd;cursor:pointer;touch-action:manipulation;}',
    '.s52-toggle.on{background:linear-gradient(180deg,#38bdf8,#2563eb);color:#fff;border-color:#bfdbfe;box-shadow:0 3px 0 #1e40af;}',
    '.s52-tip{font-size:13.5px;font-weight:800;color:#334155;text-align:center;line-height:1.45;background:#f1f5f9;border-radius:12px;padding:5px 10px;}',
    '.s52-legend{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;font-size:12.5px;font-weight:800;color:#475569;margin-top:2px;}',
    '.s52-legend i{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:4px;vertical-align:middle;}',
    /* 1단원 ② 숫자 카드 */
    '.s52-round-top{display:flex;flex-direction:column;align-items:center;gap:2px;}',
    '.s52-digits{display:flex;gap:8px;justify-content:center;}',
    '.s52-digit{width:52px;height:62px;border-radius:14px;background:#fff;border:2.5px solid #cbd5e1;display:inline-flex;align-items:center;justify-content:center;font-size:36px;font-weight:900;color:#0b1930;position:relative;line-height:1;}',
    '.s52-digit.place{border-color:#ff6a00;background:#fff7ed;text-decoration:underline;text-decoration-color:#ff6a00;text-decoration-thickness:3px;text-underline-offset:6px;}',
    '.s52-digit.round{border-color:#2563eb;background:#eff6ff;color:#1d4ed8;border-radius:50%;}',
    '.s52-round-legend{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;font-size:12px;font-weight:800;color:#475569;}',
    '.s52-round-legend .lg.place{color:#c2410c;} .s52-round-legend .lg.round{color:#1d4ed8;}',
    '.s52-rcards{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;}',
    '.s52-rcard{background:#fff;border:2.5px solid #e2e8f0;border-radius:14px;padding:4px 6px;text-align:center;}',
    '.s52-rc-h{font-size:15px;font-weight:900;color:#fff;background:#132645;border-radius:999px;padding:1px 8px;display:inline-block;}',
    '.s52-rc-v{font-size:29px;font-weight:900;color:#0b1930;line-height:1.15;}',
    '.s52-rc-note{font-size:11.5px;font-weight:800;color:#64748b;line-height:1.25;}',
    /* 2단원 ① 막대 묶음 */
    '.s52-rep-box{display:flex;flex-direction:column;gap:5px;}',
    '.s52-rep-row{display:flex;align-items:center;gap:8px;}',
    '.s52-rep-n{font-size:12.5px;font-weight:900;color:#475569;min-width:44px;text-align:right;flex:none;}',
    '.s52-rep-row .ez-line{flex:1;min-width:0;}',
    '.s52-rep-sum{display:flex;justify-content:center;margin-top:2px;}',
    '.s52-eq-big{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;font-size:24px;font-weight:900;color:#0b1930;}',
    '.s52-eq-op{color:#94a3b8;font-weight:900;padding:0 2px;}',
    '.s52-gcd{background:#fde047;color:#713f12;font-size:12.5px;font-weight:900;border-radius:999px;padding:2px 9px;margin-left:4px;}',
    '.s52-rep-note{font-size:13px;font-weight:800;color:#334155;text-align:center;}',
    /* 2단원 ② 격자 */
    '.s52-grid-wrap{display:flex;align-items:center;justify-content:center;gap:20px;flex-wrap:wrap;}',
    '.concept-card .s52-grid-wrap .s52-svg{width:100%;max-width:336px;height:auto;margin:0 !important;flex:0 1 auto;}',
    '.s52-grid-side{display:flex;flex-direction:column;gap:5px;align-items:flex-start;min-width:176px;flex:0 0 auto;}',
    '.s52-gs-row{font-size:13.5px;font-weight:900;color:#1e293b;display:flex;align-items:center;gap:6px;flex-wrap:wrap;}',
    '.s52-gs-row .dot{display:inline-block;width:14px;height:14px;border-radius:4px;border:2px solid #475569;flex:none;}',
    '.s52-gs-row .dot.blue{background:#bfdbfe;} .s52-gs-row .dot.purple{background:#ddd6fe;} .s52-gs-row .dot.orange{background:#fb923c;} .s52-gs-row .dot.white{background:#fff;}',
    '.s52-cancel-wrap{display:flex;justify-content:center;margin-top:4px;}',
    '.s52-cancel{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;font-size:21px;font-weight:900;color:#0b1930;background:#fff;border:2px solid #e2e8f0;border-radius:14px;padding:4px 14px;}',
    '.s52-cancel.cc{flex-direction:column;gap:2px;padding:4px 16px;}',
    '.s52-cc-hint{font-size:12.5px;font-weight:900;color:#15803d;}',
    '.s52-cc-row{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;}',
    '.s52-cfrac .num,.s52-cfrac .den{white-space:nowrap;}',
    '.s52-cx{display:inline-flex;align-items:baseline;gap:2px;}',
    '.s52-cx s{color:#94a3b8;font-size:16px;text-decoration-thickness:2.5px;text-decoration-color:#ef4444;}',
    '.s52-cx i{font-style:normal;font-size:16px;color:#15803d;font-weight:900;}',
    /* 3단원 ① 합동 */
    '.s52-cong-box{display:flex;flex-direction:column;gap:4px;}',
    '.s52-cong-stage .s52-cong-b{transition:transform 1.1s cubic-bezier(.4,0,.2,1);}',
    '.s52-cong-stage .s52-cong-b polygon{transition:opacity .7s ease;}',
    '.s52-cong-stage .s52-cong-a polygon{transition:opacity .7s ease;}',
    '.s52-cong-stage.overlap .s52-cong-b{transform:translate(-276px,0);}',
    '.s52-cong-stage.overlap .s52-cong-a polygon{opacity:.72;}',
    '.s52-cong-stage.overlap .s52-cong-b polygon{opacity:.58;}',
    '.s52-cong-stage .s52-cong-b text{transition:transform .6s ease;}',
    '.s52-cong-stage.overlap .s52-cong-b text.lbl-p0{transform:translate(24px,0);}',
    '.s52-cong-stage.overlap .s52-cong-b text.lbl-p1{transform:translate(-24px,0);}',
    '.s52-cong-stage.overlap .s52-cong-b text.lbl-p2{transform:translate(24px,0);}',
    '.s52-cong-note{font-size:14px;font-weight:900;color:#1e293b;text-align:center;line-height:1.4;}',
    /* 3단원 ② 대칭 */
    '.s52-sym-box{display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;}',
    '.s52-sym-stage{flex:0 1 330px;min-width:0;}',
    '.concept-card .s52-sym-stage .s52-svg{max-height:230px;}',
    '.s52-sym-side{display:flex;flex-direction:column;gap:8px;align-items:center;flex:1 1 190px;min-width:170px;}',
    '.s52-sym-note{font-size:14px;font-weight:900;color:#1e293b;text-align:center;line-height:1.45;}',
    '.s52-half{transition:transform 1s ease-in-out;}',
    '.s52-half.right{transform-box:view-box;transform-origin:150px 90px;}',
    '.s52-half.right.folded{transform:scaleX(-1);}',
    '.s52-ptrot{transform-box:view-box;transform-origin:150px 80px;}',
    '.s52-slider{width:100%;max-width:220px;accent-color:#ff6a00;}',
    /* ===== v5.8.1 추가 카드·옵션 CSS ===== */
    '.s52-optx{font-size:17px;font-weight:900;line-height:1.22;display:inline-block;}',
    '.derby-opt:has(.s52-optx){min-height:64px;height:auto;padding:8px 14px;max-width:300px;}',
    '.derby-opt:has(.s52-netopt){min-height:64px;height:auto;padding:6px 10px;}',
    '.s52-netopt{display:inline-flex;flex-direction:column;align-items:center;gap:2px;}',
    '.s52-netlab{font-size:13px;font-weight:900;color:#132645;line-height:1;}',
    '.derby-opt .s52-netsvg{height:42px;width:auto;max-width:92px;display:block;margin:0 !important;max-height:none !important;}',
    '.s52-dnum{display:inline-flex;align-items:flex-end;height:42px;font-size:28px;font-weight:900;color:#0b1930;line-height:1;}',
    '.s52-dnum b{display:inline-flex;align-items:center;justify-content:center;height:42px;min-width:15px;font-weight:900;}',
    '.s52-dnum i{display:inline-block;width:11px;height:42px;position:relative;flex:none;}',
    '.s52-dnum i::after{content:"";position:absolute;left:50%;bottom:4px;width:7px;height:7px;border-radius:50%;background:#ff6a00;transform:translateX(-50%);}',
    '.s52-jpic{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;}',
    '.s52-jop{font-size:22px;font-weight:900;color:#64748b;}',
    '.s52-jarr{font-size:12.5px;font-weight:900;color:#c2410c;background:#ffedd5;border-radius:999px;padding:3px 8px;}',
    '.sol-pic .s52-jpic{margin:2px 0;} .sol-pic .s52-dnum{height:34px;font-size:22px;} .sol-pic .s52-dnum b{height:34px;} .sol-pic .s52-dnum i{height:34px;}',
    '.s52-ruler{position:relative;display:flex;justify-content:space-between;gap:4px;margin:4px auto 2px;max-width:520px;padding:10px 6px 2px;}',
    '.s52-ruler::before{content:"";position:absolute;left:8%;right:8%;top:14px;height:6px;border-radius:999px;background:linear-gradient(90deg,#cbd5e1,#38bdf8,#a78bfa,#fb923c,#22c55e);}',
    '.s52-rstop{position:relative;z-index:1;flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;}',
    '.s52-rstop i{width:13px;height:13px;border-radius:50%;background:#fff;border:3px solid var(--k);margin-top:0;}',
    '.s52-rstop b{font-size:11px;font-weight:900;color:#475569;text-align:center;line-height:1.15;white-space:nowrap;}',
    '.s52-rstop.on i{background:var(--k);box-shadow:0 0 0 3px rgba(255,106,0,.25);} .s52-rstop.on b{color:#0b1930;}',
    '.s52-jar{display:inline-flex;align-items:center;gap:6px;background:#f8fafc;border:2px solid #cbd5e1;border-radius:12px;padding:4px 8px;margin:2px 3px;}',
    '.s52-jar-l{font-size:12.5px;font-weight:900;color:#334155;} .s52-jar-b{display:inline-flex;flex-wrap:wrap;gap:3px;max-width:120px;}',
    '.s52-jar-b i{width:12px;height:12px;border-radius:50%;display:inline-block;} .s52-jar-b i.r{background:#ef4444;} .s52-jar-b i.b{background:#3b82f6;}',
    '.s52-jar-c{font-size:11px;font-weight:800;color:#64748b;white-space:nowrap;}',
    '.s52-hbar{display:flex;width:100%;max-width:420px;height:34px;border-radius:10px;overflow:hidden;border:2px solid #cbd5e1;margin:4px auto;}',
    '.s52-hseg{display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;color:#fff;white-space:nowrap;min-width:34px;}',
    '.s52-hseg.blue{background:#3b82f6;} .s52-hseg.orange{background:#fb923c;} .s52-hseg.green{background:#22c55e;}',
    '.sol-pic .s52-hbar{max-width:300px;height:28px;} .sol-pic .s52-hseg{font-size:11px;}',
    /* 2단원 ③ */
    '.s52-c2c-box{display:flex;flex-direction:column;align-items:center;gap:6px;}',
    '.s52-eqrow{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;font-size:26px;font-weight:900;color:#0b1930;}',
    '.s52-eq-o{font-style:normal;color:#94a3b8;font-weight:900;font-size:24px;}',
    '.s52-cfr{display:inline-flex;flex-direction:column;align-items:center;line-height:1.05;padding:0 4px;}',
    '.s52-cfr .n,.s52-cfr .d{display:inline-flex;align-items:center;gap:2px;padding:1px 3px;font-size:30px;font-weight:900;}',
    '.s52-cfr .bar{display:block;width:100%;min-width:30px;height:3.5px;background:#0b1930;border-radius:2px;}',
    '.s52-cfr em{font-style:normal;color:#94a3b8;font-size:.8em;padding:0 2px;}',
    '.s52-cfr.xs .n,.s52-cfr.xs .d{font-size:22px;}',
    '.s52-cres{display:inline-flex;align-items:center;font-size:34px;font-weight:900;color:#0b1930;background:#fde047;border-radius:10px;padding:1px 8px;}',
    '.s52-cfr .s52-cx s{font-size:24px;} .s52-cfr .s52-cx i{font-size:19px;} .s52-cfr.xs .s52-cx s{font-size:17px;} .s52-cfr.xs .s52-cx i{font-size:14px;}',
    '.s52-bubble{font-size:13.5px;font-weight:900;color:#1d4ed8;background:#eff6ff;border:2px solid #93c5fd;border-radius:999px;padding:3px 12px;text-align:center;}',
    '.s52-c2c-note{font-size:14px;font-weight:900;color:#1e293b;text-align:center;line-height:1.45;}',
    '.s52-stepbtns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;}',
    '.s52-tab[disabled],.s52-toggle[disabled]{opacity:.38;cursor:default;pointer-events:none;}',
    '.s52-take{font-size:13.5px;font-weight:800;color:#166534;background:#dcfce7;border:2px solid #86efac;border-radius:12px;padding:5px 12px;line-height:1.45;text-align:center;margin-top:6px;}',
    '.s52-warn{font-size:13.5px;font-weight:800;color:#9a3412;background:#ffedd5;border:2px solid #fdba74;border-radius:12px;padding:5px 12px;line-height:1.45;text-align:center;margin-top:5px;}',
    '.s52-c2c-link{min-height:34px !important;margin-left:6px;font-size:12.5px !important;}',
    /* 4단원 카드 */
    '.s52-tgroups{display:flex;flex-direction:column;align-items:center;gap:4px;}',
    '.s52-tgrp{display:flex;align-items:center;gap:4px;}',
    '.s52-tgn{font-size:12px;font-weight:900;color:#475569;width:16px;text-align:right;}',
    '.s52-twhole{display:inline-flex;gap:1px;padding:2px;border:2.5px solid #2563eb;border-radius:5px;margin-right:3px;background:#eff6ff;}',
    '.s52-tpart{display:inline-flex;gap:1px;padding:2px 0;}',
    '.s52-tgrp i{width:13px;height:16px;border:1.2px solid #cbd5e1;border-radius:2px;background:#fff;display:inline-block;}',
    '.s52-tgrp i.on{background:#fb923c;border-color:#c2410c;}',
    '.s52-tregroup{font-size:15px;font-weight:900;color:#1e293b;text-align:center;margin-top:4px;}',
    '.s52-big{font-size:24px;color:#c2410c;}',
    '.s52-c2m-box{display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;}',
    '.concept-card .s52-c2m-box .s52-svg{width:100%;max-width:210px;margin:0 !important;}',
    '.s52-c2m-side{display:flex;flex-direction:column;gap:5px;align-items:flex-start;min-width:150px;}',
    '.s52-onecell{font-size:12.5px;font-weight:900;color:#fff;background:#c2410c;border-radius:999px;padding:2px 9px;}',
    '.s52-insight{font-size:14px;font-weight:900;color:#7c2d12;background:#fef3c7;border:2px solid #fbbf24;border-radius:12px;padding:5px 12px;text-align:center;margin-top:6px;line-height:1.45;}',
    '.s52-eq3{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:6px;font-weight:900;font-size:14px;color:#0b1930;}',
    '.s52-eq3-i{display:inline-flex;align-items:center;gap:4px;background:#fff;border:2px solid #e2e8f0;border-radius:10px;padding:3px 8px;}',
    '.s52-c3-box{display:flex;flex-direction:column;gap:6px;align-items:center;}',
    '.s52-preds{gap:8px !important;}',
    '.s52-pred{min-width:104px !important;height:46px !important;font-size:17px !important;box-shadow:none !important;}',
    '.s52-bars{width:100%;max-width:460px;display:flex;flex-direction:column;gap:4px;}',
    '.s52-brow{display:flex;align-items:center;gap:6px;}',
    '.s52-bl{font-size:12px;font-weight:900;color:#475569;width:30px;flex:none;}',
    '.s52-btrack{flex:1;height:20px;background:#f1f5f9;border-radius:8px;overflow:hidden;border:2px solid #e2e8f0;}',
    '.s52-bfill{display:block;height:100%;border-radius:6px;transition:width .55s cubic-bezier(.4,0,.2,1);}',
    '.s52-bfill.base{background:#93c5fd;} .s52-bfill.res.up{background:#4ade80;} .s52-bfill.res.same{background:#60a5fa;} .s52-bfill.res.down{background:#fb923c;}',
    '.s52-bv{font-size:13px;font-weight:900;color:#0b1930;width:62px;flex:none;}',
    '.s52-rules{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:6px;}',
    '.s52-rules span{font-size:12.5px;font-weight:900;color:#64748b;background:#f1f5f9;border-radius:999px;padding:3px 10px;border:2px solid transparent;}',
    '.s52-rules span.on{color:#fff;background:#ff6a00;border-color:#c2410c;}',
    '.s52-sbig{font-size:34px;font-weight:900;color:#0b1930;} .s52-sbig.res{font-size:30px;color:#c2410c;}',
    '.s52-sbadges{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;}',
    '.s52-sb{font-size:14px;font-weight:900;color:#1e3a8a;background:#eff6ff;border:2px solid #93c5fd;border-radius:12px;padding:4px 10px;}',
    '.s52-sb.tot{color:#fff;background:#2563eb;border-color:#1d4ed8;}',
    '.s52-c4-box{display:flex;flex-direction:column;align-items:center;gap:6px;}',
    '.s52-c4-note{font-size:14px;font-weight:900;color:#1e293b;text-align:center;line-height:1.45;}',
    '.s52-dslide{position:relative;display:inline-flex;align-items:center;height:56px;padding:0 2px;}',
    '.s52-dtile{width:30px;height:48px;display:inline-flex;align-items:center;justify-content:center;font-size:36px;font-weight:900;color:#0b1930;line-height:1;}',
    '.s52-dtile.fill0{color:#c2410c;background:#fde68a;border-radius:8px;box-shadow:0 0 0 2px #f59e0b;}',
    '.s52-sdot{position:absolute;bottom:8px;width:9px;height:9px;border-radius:50%;background:#ff6a00;transition:left .7s cubic-bezier(.4,0,.2,1);}',
    /* v5.8.5 — 4단원④ Step③ 자리값 표 (1 · 0.1 · 0.01 · 0.001) */
    '.s52-pvbox{display:flex;flex-direction:column;align-items:center;gap:3px;margin-top:4px;max-width:100%;}',
    '.s52-pv{--pvc:54px;--pvd:14px;--pvh:84px;display:inline-block;background:#fff;border:2px solid #dbe3ee;border-radius:14px;padding:2px 10px 4px;box-shadow:0 2px 0 #e2e8f0;}',
    '.s52-pv-row{display:grid;grid-template-columns:var(--pvc) var(--pvd) var(--pvc) var(--pvc);justify-content:center;align-items:start;justify-items:center;}',
    '.s52-pv.c4 .s52-pv-row{grid-template-columns:var(--pvc) var(--pvd) var(--pvh) var(--pvc) var(--pvc);}',
    '.s52-pv-hd{border-bottom:2px dashed #e2e8f0;padding-bottom:1px;margin-bottom:2px;}',
    '.s52-pv-hd span{font-size:13px;font-weight:900;color:#475569;line-height:22px;height:22px;white-space:nowrap;letter-spacing:-.2px;}',
    '.s52-pv-hd .hl{color:#b45309;background:#fde68a;border-radius:999px;padding:0 7px;}',
    '.s52-pv-hd .s52-pv-dot{display:flex;align-items:center;justify-content:center;font-size:24px;line-height:22px;color:#ff6a00;padding:0;}',
    '.s52-pv-c,.s52-pv-pill{height:46px;display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:900;color:#0b1930;line-height:1;font-style:normal;}',
    '.s52-pv-pill{width:38px;color:#c2410c;background:#fde68a;border-radius:9px;box-shadow:0 0 0 2px #f59e0b;animation:s52pvpop .35s ease both;}',
    '.s52-pv-c.fill{height:auto;flex-direction:column;justify-content:flex-start;font-size:inherit;font-weight:inherit;}',
    '.s52-pv-tag{font-style:normal;margin-top:3px;font-size:10.5px;font-weight:900;line-height:15px;color:#b45309;background:#fef3c7;border:1.5px solid #f59e0b;border-radius:999px;padding:0 6px;white-space:nowrap;}',
    '.s52-pv-vdot{height:46px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:8px;box-sizing:border-box;}',
    '.s52-pv-vdot i{display:block;width:9px;height:9px;border-radius:50%;background:#ff6a00;}',
    '.s52-pv-note{font-size:12.5px;font-weight:900;color:#1e293b;text-align:center;line-height:1.4;}',
    '.s52-pv-note .no{color:#dc2626;} .s52-pv-note .ok{color:#15803d;}',
    '@keyframes s52pvpop{0%{transform:scale(.55);opacity:0;}100%{transform:scale(1);opacity:1;}}',
    /* 5단원 카드 */
    '.concept-card .s52-fit{width:auto !important;height:260px !important;max-width:100% !important;max-height:260px;margin:0 auto !important;display:block;}',
    '@media (min-width: 641px) and (min-height: 680px){ .concept-card .viz-box svg.s52-fit{height:clamp(150px,34vh,300px) !important;max-height:clamp(150px,34vh,300px) !important;} }',
    '.s52-u5stage{display:flex;flex-direction:column;align-items:center;gap:6px;}',
    '.s52-iso-leg i{display:inline-block;width:18px;height:4px;border-radius:2px;margin-right:4px;vertical-align:middle;}',
    '.s52-net-leg i{display:inline-block;width:14px;height:14px;border-radius:4px;margin-right:4px;vertical-align:middle;}',
    /* 6단원 카드 */
    '.s52-m-box{display:flex;flex-direction:column;align-items:center;gap:4px;}',
    '.s52-mcols{display:flex;align-items:flex-end;justify-content:center;gap:22px;padding:4px 0 2px;border-bottom:3px dashed #ff6a00;}',
    '.s52-mcol{display:flex;flex-direction:column;align-items:center;gap:3px;}',
    '.s52-mstack{display:flex;flex-direction:column-reverse;gap:2px;align-items:center;}',
    '.s52-mblk{display:block;width:30px;height:11px;border-radius:4px;background:#bfdbfe;border:1.5px solid #2563eb;}',
    '.s52-mblk.add{animation:s52pop .5s ease;}',
    '@keyframes s52pop{0%{transform:scale(.4);opacity:0;background:#fde047;}100%{transform:scale(1);opacity:1;}}',
    '.s52-mnum{font-size:14px;font-weight:900;color:#1e3a8a;}',
    '.s52-mmeanline{font-size:12px;font-weight:900;color:#c2410c;}',
    '.s52-meq{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;font-size:17px;font-weight:900;color:#0b1930;}',
    '.s52-meq2{background:#fde047;border-radius:999px;padding:2px 12px;color:#713f12;}',
    '.s52-p-box{display:flex;flex-direction:column;align-items:center;gap:6px;}',
    '.s52-pjar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;}',
    '.s52-pask{font-size:13.5px;font-weight:900;color:#1e293b;line-height:1.35;}',
    '.s52-pruler{position:relative;width:calc(100% - 70px);max-width:440px;height:66px;margin:12px 0 2px;}',
    '.s52-prline{position:absolute;left:0;right:0;top:14px;height:8px;border-radius:999px;background:linear-gradient(90deg,#cbd5e1,#38bdf8,#a78bfa,#fb923c,#22c55e);}',
    '.s52-pr0,.s52-pr1{position:absolute;top:-8px;font-size:12px;font-weight:900;color:#64748b;} .s52-pr0{left:-14px;} .s52-pr1{right:-14px;}',
    '.s52-pneedle{position:absolute;top:-8px;width:0;height:0;border-left:9px solid transparent;border-right:9px solid transparent;border-top:15px solid #0b1930;transform:translateX(-9px);transition:left .55s cubic-bezier(.4,0,.2,1);z-index:2;}',
    '.s52-pstop{position:absolute;top:8px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11px;font-weight:900;color:#475569;white-space:nowrap;}',
    '.s52-pstop i{width:15px;height:15px;border-radius:50%;background:#fff;border:3.5px solid #64748b;display:block;}',
    '.s52-pstop.on i{border-color:#ff6a00;background:#ff6a00;} .s52-pstop.on span{color:#0b1930;}',
    '.s52-pans{font-size:14px;font-weight:800;color:#1e293b;text-align:center;line-height:1.45;} .s52-pans b{font-size:16px;color:#c2410c;}',
    /* 폰 세로 */
    '@media (max-width: 640px){',
    '  .s52-tab{min-height:38px;padding:0 10px;font-size:12.5px;border-radius:11px;box-shadow:0 2px 0 #fdba74;}',
    '  .s52-toggle{min-height:36px;padding:0 10px;font-size:12px;}',
    '  .s52-tip{font-size:11.5px;padding:4px 8px;}',
    '  .s52-digit{width:40px;height:48px;font-size:28px;border-radius:11px;}',
    '  .s52-rc-v{font-size:22px;} .s52-rc-note{font-size:10px;} .s52-rc-h{font-size:12.5px;}',
    '  .s52-eq-big{font-size:19px;} .s52-cancel{font-size:17px;}',
    '  .concept-card .s52-grid-wrap{gap:10px;} .concept-card .s52-grid-wrap .s52-svg{max-width:220px;}',
    '  .concept-card .s52-sym-stage .s52-svg{max-height:170px;}',
    '  .s52-cong-note,.s52-sym-note{font-size:12.5px;}',
    '  .s52-optx{font-size:14px;} .derby-opt .s52-netsvg{height:34px;max-width:76px;}',
    '  .s52-eqrow{font-size:20px;gap:6px;} .s52-cfr .n,.s52-cfr .d{font-size:22px;} .s52-cfr.xs .n,.s52-cfr.xs .d{font-size:17px;} .s52-cres{font-size:24px;} .s52-eq-o{font-size:18px;}',
    '  .s52-c2c-note{font-size:12px;} .s52-bubble{font-size:11.5px;padding:2px 8px;} .s52-take,.s52-warn{font-size:11.5px;padding:4px 8px;}',
    '  .s52-tgrp i{width:8px;height:11px;} .s52-tregroup{font-size:12.5px;} .s52-big{font-size:19px;}',
    '  .concept-card .s52-c2m-box .s52-svg{max-width:168px;} .s52-c2m-side{min-width:0;} .s52-c2m-box{gap:6px;}',
    '  .s52-insight{font-size:11.5px;padding:4px 8px;} .s52-eq3{font-size:11.5px;gap:4px;} .s52-eq3-i{padding:2px 5px;gap:2px;}',
    '  .s52-pred{min-width:84px !important;height:40px !important;font-size:14px !important;}',
    '  .s52-bv{width:52px;font-size:12px;} .s52-sbig{font-size:26px;} .s52-sb{font-size:11.5px;padding:3px 7px;} .s52-c4-note{font-size:12px;}',
    '  .s52-dtile{font-size:30px;height:42px;} .s52-dslide{height:48px;}',
    '  .s52-pv{--pvc:42px;--pvd:10px;--pvh:70px;padding:2px 8px 3px;border-radius:12px;}',
    '  .s52-pv-hd span{font-size:11px;height:19px;line-height:19px;} .s52-pv-hd .hl{padding:0 5px;}',
    '  .s52-pv-hd .s52-pv-dot{font-size:20px;line-height:19px;}',
    '  .s52-pv-c,.s52-pv-pill{height:38px;font-size:29px;} .s52-pv-pill{width:32px;border-radius:8px;}',
    '  .s52-pv-vdot{height:38px;padding-bottom:6px;} .s52-pv-vdot i{width:8px;height:8px;}',
    '  .s52-pv-tag{font-size:9.5px;line-height:13px;padding:0 5px;margin-top:2px;} .s52-pv-note{font-size:11px;}',
    '  .s52-rules span{font-size:11px;padding:2px 7px;}',
    '  .concept-card .s52-fit{height:190px !important;max-height:190px;}',
    '  .s52-meq{font-size:14px;gap:5px;} .s52-pask{font-size:11.5px;} .s52-pans{font-size:12px;} .s52-pans b{font-size:14px;}',
    '  .s52-pruler{width:calc(100% - 56px);height:62px;} .s52-pstop{font-size:9.5px;} .s52-pstop i{width:13px;height:13px;}',
    '  .s52-jar-b{max-width:96px;} .s52-jar-b i{width:10px;height:10px;} .s52-jar-c{font-size:10px;}',
    '}',
    '/* ============ v5.8.3 — 공용 가로 2단(PC/태블릿) · 폰 세로 1열 ============ */',
    '.s52-split{display:flex;flex-direction:column;gap:8px;min-width:0;background:#fff;border:2px solid #e2e8f0;border-radius:16px;padding:10px 12px;margin-top:6px;text-align:center;}',
    '.s52-split-l,.s52-split-r{display:flex;flex-direction:column;gap:8px;min-width:0;align-items:stretch;}',
    '.s52-split .viz-box{margin-top:0;padding:8px 10px;}',
    '.s52-split .s52-tip,.s52-split .s52-warn,.s52-split .s52-take,.s52-split .s52-insight{margin-top:0;}',
    '@media (min-width: 641px){',
    '  .s52-split{display:grid;grid-template-columns:minmax(0,1.06fr) minmax(0,1fr);gap:24px;align-items:center;padding:14px 20px;margin-top:0;}',
    '  .s52-split-l,.s52-split-r{gap:10px;justify-content:center;}',
    '  .s52-split-l{align-items:stretch;}',
    '  .s52-split-l .viz-box{width:100%;}',
    '  .concept-card .s52-split .viz-box{padding:10px 12px;background:#f8fafc;}',
    '  .concept-card .s52-split .viz-box svg{max-height:clamp(150px,34vh,280px) !important;}',
    '  .s52-s2a-split{grid-template-columns:minmax(0,1.16fr) minmax(0,1fr);}',
    '  .s52-s1-split{grid-template-columns:minmax(0,1.18fr) minmax(0,1fr);}',
    '  .s52-s1b-split .s52-rcards{grid-template-columns:repeat(3,minmax(0,1fr));}',
    '  .s52-s1b-split .s52-round-top{gap:2px;}',
    '  .s52-s1b-split .viz-box svg{max-height:clamp(120px,22vh,200px) !important;}',
    '}',
    '/* --- 1단원 --- */',
    '.s52-s1-viz .s52-legend{margin-top:2px;}',
    '/* --- 2단원 ① --- */',
    '.s52-rep-rows{display:flex;flex-direction:column;gap:5px;width:100%;}',
    '.s52-rep-side{align-items:center;}',
    '/* --- 2단원 ② 3단계 --- */',
    '.s52-s2b-steps{align-items:center;}',
    '.s52-s2b-next{background:linear-gradient(180deg,#38bdf8,#2563eb) !important;color:#fff !important;border-color:#bfdbfe !important;box-shadow:0 3px 0 #1e40af !important;animation:s52glow 1.1s ease-in-out infinite;}',
    '@keyframes s52glow{0%,100%{filter:brightness(1);}50%{filter:brightness(1.22);}}',
    '.s52-s2b-cap{font-size:13px;font-weight:900;color:#1e293b;line-height:1.4;background:#fff7ed;border:2px solid #fdba74;border-radius:12px;padding:4px 9px;text-align:center;}',
    '.s52-s2b-ctrl{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;}',
    '.s52-s2b-grid .s52-svg{width:100%;max-width:330px;max-height:300px;}',
    '.s52-s2b-side{align-items:stretch;}',
    '@media (min-width: 641px){ .s52-s2b-grid .s52-svg{max-width:356px;max-height:306px;} .s52-s2b-steps .s52-tab-k{min-height:36px;font-size:14px;padding:0 12px;} .s52-s2b-side{gap:6px;} .s52-s2b-side .s52-cancel{font-size:19px;padding:3px 12px;} .s52-s2b-side .s52-gs-row{font-size:13px;} .s52-s2b-side .s52-gs-row .frac.sm{font-size:15px;} .s52-s2b-side .s52-gs-row .frac .mid{margin:1px 0;height:3px;} #co-body .s52-c2x-eq .frac.md{font-size:19px;} #co-body .s52-c2x-sub{font-size:11px;} #co-body .s52-c2x-cn{font-size:11.5px;line-height:1.35;} #co-body .s52-c2x-k{font-size:11.5px;padding:0 8px;} #co-body .s52-s2b-side .s52-cancel .frac.md{font-size:22px;} #co-body .s52-s2b-side .s52-cancel .frac .mid{margin:2px 0;height:3px;} #co-body .s52-s2b-ctrl .s52-toggle,#co-body .s52-s2b-ctrl .s52-tab{min-height:34px;font-size:13px;padding:0 10px;} #co-body .s52-s2b-cap{font-size:12px;padding:3px 8px;} }',
    '/* --- 2단원 ③ B안 2탭 --- */',
    '.s52-c2x-tabs .s52-c2x-tab{font-size:15px;padding:0 16px;min-height:38px;}',
    '.s52-c2x-x{display:inline-block;margin:0 4px;color:#94a3b8;font-weight:900;}',
    '.s52-c2x-pre{margin-top:0;} .s52-c2x-pre .s52-tab{min-height:38px;font-size:13.5px;padding:0 12px;} .s52-c2x-pre .s52-tab .frac.sm{font-size:16px;}',
    '.s52-c2x-stage{gap:6px;text-align:center;align-items:stretch;}',
    '.s52-c2x-step{background:#fff;border:2px solid #e2e8f0;border-radius:12px;padding:4px 9px;display:flex;flex-direction:column;align-items:center;gap:1px;}',
    '.s52-c2x-step.hot{border-color:#fdba74;background:#fff7ed;}',
    '.s52-c2x-step.res{border-color:#86efac;background:#f0fdf4;}',
    '.s52-c2x-k{font-size:12.5px;font-weight:900;color:#c2410c;background:#ffedd5;border-radius:999px;padding:1px 10px;line-height:1.4;}',
    '.s52-c2x-eq{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px;font-size:21px;font-weight:900;color:#0b1930;line-height:1.15;}',
    '.s52-c2x-eq .frac.md{font-size:26px;}',
    '.s52-c2x-eq.big{font-size:25px;}',
    '.s52-c2x-eq.big .s52-cfr .n,.s52-c2x-eq.big .s52-cfr .d{font-size:28px;}',
    '.s52-c2x-op{font-size:19px;color:#94a3b8;font-weight:900;}',
    '.s52-c2x-paren{display:inline-block;background:#eff6ff;border:2px solid #93c5fd;border-radius:10px;padding:1px 7px;color:#1d4ed8;font-size:19px;}',
    '.s52-c2x-sub{font-size:12px;font-weight:800;color:#475569;}',
    '.s52-c2x-chain{display:flex;align-items:center;justify-content:center;gap:4px;font-size:28px;font-weight:900;color:#0b1930;}',
    '.s52-c2x-tk{display:inline-flex;align-items:center;justify-content:center;min-width:38px;height:42px;border-radius:10px;border:2.5px solid #cbd5e1;background:#fff;padding:0 5px;}',
    '.s52-c2x-tk.hit{background:#fde68a;border-color:#f59e0b;color:#7c2d12;box-shadow:0 0 0 4px rgba(251,191,36,.3);text-decoration:line-through;text-decoration-color:#dc2626;text-decoration-thickness:3px;}',
    '.s52-c2x-tk.soft{background:#e0f2fe;border-color:#38bdf8;color:#075985;}',
    '.s52-c2x-op.div{color:#c2410c;} .s52-c2x-op.mul{color:#2563eb;}',
    '.s52-c2x-cn{font-size:12.5px;font-weight:900;color:#1e293b;line-height:1.5;}',
    '.s52-c2x-pill{display:inline-block;border-radius:999px;padding:0 8px;font-size:14px;font-weight:900;}',
    '.s52-c2x-pill.mul{background:#dbeafe;color:#1d4ed8;} .s52-c2x-pill.div{background:#ffedd5;color:#c2410c;}',
    '.s52-c2x-side{align-items:stretch;gap:6px;}',
    '.s52-c2x-cmphead{font-size:13px;font-weight:900;color:#1d4ed8;text-align:center;display:flex;align-items:center;justify-content:center;gap:2px;flex-wrap:wrap;}',
    '.s52-c2x-cmp{display:grid;grid-template-columns:1fr 1fr;gap:8px;}',
    '.s52-c2x-cc{background:#fff;border:2.5px solid #e2e8f0;border-radius:12px;padding:4px 5px;display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center;}',
    '.s52-c2x-cc.wayA{border-color:#fca5a5;background:#fef2f2;} .s52-c2x-cc.wayB{border-color:#86efac;background:#f0fdf4;}',
    '.s52-c2x-cc-sub{font-size:11px;font-weight:900;color:#475569;line-height:1.3;}',
    '.s52-c2x-cc-sub .s52-gcd{margin-left:0;padding:1px 5px;font-size:10.5px;}',
    '.s52-c2x-cc-h{font-size:12px;font-weight:900;color:#334155;line-height:1.25;}',
    '.s52-c2x-cc-eq{display:flex;align-items:center;justify-content:center;gap:3px;flex-wrap:wrap;font-size:14px;font-weight:900;color:#0b1930;}',
    '.s52-c2x-cc-eq .frac.sm{font-size:19px;}',
    '.s52-c2x-smop{color:#94a3b8;font-weight:900;font-size:13px;}',
    '.s52-c2x-cc-n{font-size:11px;font-weight:900;line-height:1.3;}',
    '.s52-c2x-cc-n.bad{color:#b91c1c;} .s52-c2x-cc-n.good{color:#15803d;}',
    '/* 2단원 ③ Tab2 90° 회전 */',
    '.s52-rot-svg{overflow:visible;}',
    '.s52-rot-svg .s52-rot-block{transform-box:view-box;transform-origin:130px 133px;transition:transform .8s ease-in-out;}',
    '.s52-rot-svg.rot .s52-rot-block{transform:translate(27px,-27px) rotate(90deg);}',
    '.s52-rot-svg .s52-rot-res{opacity:0;transition:opacity .5s ease .35s;}',
    '.s52-rot-svg.rot .s52-rot-res{opacity:1;}',
    '.s52-rot-svg .s52-rot-b23,.s52-rot-svg .s52-rot-b34{opacity:1;transition:opacity .4s ease;}',
    '.s52-rot-svg.rot .s52-rot-b23,.s52-rot-svg.rot .s52-rot-b34{opacity:0;}',
    '.s52-rot-svg .s52-rot-cell.blue{fill:#bfdbfe;} .s52-rot-svg .s52-rot-cell.purple{fill:#ddd6fe;}',
    '.s52-rot-svg .s52-rot-cell.blue,.s52-rot-svg .s52-rot-cell.purple{transition:opacity .5s ease .2s;}',
    '.s52-rot-svg.rot .s52-rot-cell.blue,.s52-rot-svg.rot .s52-rot-cell.purple{opacity:.16;}',
    '.s52-c2x-rotsvg .s52-rot-svg{width:100%;max-width:300px;height:auto;}',
    '.s52-c2x-roteq{display:flex;align-items:center;justify-content:center;gap:5px;flex-wrap:wrap;font-weight:900;color:#0b1930;}',
    '.s52-c2x-roteq .frac.md{font-size:27px;}',
    '.s52-c2x-legs{display:flex;flex-direction:column;gap:4px;align-items:center;}',
    '.s52-c2x-legs .s52-gs-row{justify-content:center;}',
    '.s52-c2x-rotrow{display:flex;justify-content:center;}',
    '.s52-c2x-rotbtn{font-size:15px;min-height:42px;}',
    '.s52-c2x-call{min-height:42px;}',
    '@media (min-width: 641px){',
    '  .concept-card .s52-c2x-rotsvg .s52-rot-svg{max-width:372px !important;}',
    '  .s52-c2x-eq{font-size:20px;}',
    '  .s52-c2x-chain{font-size:26px;}',
    '  #co-body .s52-c2x-tk{min-width:34px;height:36px;border-radius:9px;}',
    '  #co-body .s52-c2x-eq.big{font-size:24px;}',
    '  #co-body .s52-c2x-cmphead{font-size:12px;}',
    '  #co-body .s52-c2x-cc-eq .frac.sm{font-size:17px;}',
    '  #co-body .s52-c2x-cmp{gap:6px;}',
    '}',
    '/* --- 4단원 ① 0.1 합체 --- */',
    '.s52-u01-stage{align-items:center;gap:6px;}',
    '.s52-u01-rows{display:flex;flex-direction:column;gap:4px;align-items:flex-start;}',
    '.s52-u01-row{display:flex;align-items:center;gap:6px;}',
    '.s52-u01-rn{font-size:12px;font-weight:900;color:#475569;width:42px;text-align:right;flex:none;}',
    '.s52-u01-rw{display:inline-flex;gap:3px;align-items:center;flex-wrap:nowrap;}',
    '.s52-u01-t{display:inline-block;width:15px;height:21px;border-radius:4px;background:#fb923c;border:1.5px solid #c2410c;}',
    '.s52-u01-cap{font-size:14px;font-weight:900;color:#1e293b;line-height:1.4;}',
    '.s52-u01-merged{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 10px;}',
    '.s52-u01-bar{display:inline-flex;align-items:center;gap:4px;padding:3px 5px 3px 4px;border:3px solid #2563eb;border-radius:9px;background:#eff6ff;box-shadow:0 0 0 3px #fde68a;animation:s52u01pop .55s ease both;}',
    '.s52-u01-bar1{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:#2563eb;color:#fff;font-size:14px;font-weight:900;flex:none;}',
    '.s52-u01-barcells{display:inline-flex;gap:0;}',
    '.s52-u01-barcells .s52-u01-t.cell{width:13px;height:20px;border-radius:0;margin-left:-1.5px;}',
    '.s52-u01-barcells .s52-u01-t.cell:first-child{border-radius:4px 0 0 4px;margin-left:0;}',
    '.s52-u01-barcells .s52-u01-t.cell:last-child{border-radius:0 4px 4px 0;}',
    '.s52-u01-left{display:inline-flex;align-items:center;gap:6px;padding:3px 8px;border:2px dashed #c2410c;border-radius:10px;background:#fff7ed;}',
    '.s52-u01-leftl{font-size:12px;font-weight:900;color:#9a3412;}',
    '.s52-u01-norem{font-size:13px;font-weight:900;color:#15803d;background:#dcfce7;border-radius:999px;padding:2px 10px;}',
    '.s52-u01-ans .s52-dnum{font-size:24px;height:30px;} .s52-u01-ans .s52-dnum b{height:30px;} .s52-u01-ans .s52-dnum i{height:30px;}',
    '.s52-u01-side{align-items:stretch;gap:6px;}',
    '.s52-u01-eqbox{background:#eff6ff;border:2px solid #93c5fd;border-radius:12px;padding:4px 10px;display:flex;flex-direction:column;gap:2px;align-items:center;}',
    '.s52-u01-eqt{font-size:12.5px;font-weight:900;color:#1d4ed8;}',
    '.s52-u01-geq{font-size:20px;gap:5px;} .s52-u01-geq .frac.md{font-size:25px;}',
    '.s52-u01-geq .s52-dnum{font-size:25px;height:32px;} .s52-u01-geq .s52-dnum b{height:32px;} .s52-u01-geq .s52-dnum i{height:32px;}',
    '.s52-u01-regroup{font-size:14px;font-weight:900;color:#1e293b;}',
    '.s52-u01-regroup .s52-dnum{font-size:22px;height:28px;} .s52-u01-regroup .s52-dnum b{height:28px;} .s52-u01-regroup .s52-dnum i{height:28px;}',
    '.s52-u01-btnrow{display:flex;justify-content:center;}',
    '.s52-u01-mbtn{font-size:15px;min-height:42px;}',
    '.s52-u01-ins{line-height:1.55;}',
    '.s52-u01-tz{display:inline-flex;align-items:center;gap:4px;justify-content:center;flex-wrap:wrap;font-size:15px;font-weight:900;color:#7c2d12;}',
    '.s52-u01-tz em{font-style:normal;font-size:12px;color:#92400e;}',
    '.s52-u01-tz .s52-dnum{font-size:22px;height:28px;} .s52-u01-tz .s52-dnum b{height:28px;} .s52-u01-tz .s52-dnum i{height:28px;}',
    '@keyframes s52u01pop{0%{transform:scale(.6);opacity:0;box-shadow:0 0 0 8px #fde047;}60%{transform:scale(1.06);}100%{transform:scale(1);opacity:1;box-shadow:0 0 0 3px #fde68a;}}',
    '/* --- 4단원 ② 100칸 모눈 --- */',
    '.s52-c2m-left .s52-svg{width:100%;max-width:320px;max-height:300px;}',
    '.s52-c2m-side{align-items:stretch;gap:6px;}',
    '.s52-c2m-side .s52-gs-row{justify-content:center;}',
    '@media (min-width: 641px){ .s52-c2m-left .s52-svg{max-width:360px;} }',
    '/* --- 4단원 ③ 작아지는 곱셈 (고정 눈금) --- */',
    '.s52-u43-viz{align-items:center;gap:6px;}',
    '.s52-u43-q{font-size:15px;font-weight:900;color:#1d4ed8;}',
    '.s52-u43-chart{display:grid;grid-template-columns:40px minmax(0,1fr) 66px;column-gap:6px;align-items:stretch;width:100%;max-width:560px;margin:0 auto;}',
    '.s52-u43-col{display:flex;flex-direction:column;justify-content:space-between;font-size:13px;font-weight:900;color:#475569;padding:20px 0 20px;}',
    '.s52-u43-col.val{color:#0b1930;align-items:flex-start;padding-left:4px;}',
    '.s52-u43-plot{position:relative;display:flex;flex-direction:column;gap:8px;padding:20px 0 20px;}',
    '.s52-u43-plot .s52-btrack{height:24px;}',
    '.s52-u43-reftag{position:absolute;top:0;transform:translateX(-50%);font-size:11.5px;font-weight:900;color:#dc2626;white-space:nowrap;background:#fee2e2;border:1.5px solid #fca5a5;border-radius:999px;padding:0 7px;line-height:17px;z-index:2;}',
    '.s52-u43-refline{position:absolute;top:20px;bottom:20px;width:0;border-left:2.5px dashed #dc2626;transform:translateX(-50%);pointer-events:none;}',
    '.s52-u43-ticks{position:absolute;left:0;right:0;bottom:2px;height:14px;font-size:10px;font-weight:900;color:#64748b;}',
    '.s52-u43-ticks span{position:absolute;top:0;transform:translateX(-50%);white-space:nowrap;}',
    '.s52-u43-ticks span:first-child{transform:translateX(-20%);}',
    '.s52-u43-ticks span:last-child{transform:translateX(-80%);}',
    '.s52-u43-bar{display:block;height:100%;border-radius:6px;transform-origin:left center;}',
    '.s52-u43-bar.base{background:#93c5fd;border:2px solid #2563eb;}',
    '.s52-u43-bar.res.up{background:#4ade80;border:2px solid #16a34a;} .s52-u43-bar.res.same{background:#60a5fa;border:2px solid #2563eb;} .s52-u43-bar.res.down{background:#fb923c;border:2px solid #c2410c;}',
    '.s52-u43-bar.grow{animation:s52u43grow .35s ease-out both;}',
    '@keyframes s52u43grow{from{transform:scaleX(0);}to{transform:scaleX(1);}}',
    '.s52-u43-side{align-items:stretch;gap:8px;}',
    '.s52-u43-eq{font-size:21px;font-weight:900;color:#0b1930;text-align:center;background:#fff;border:2px solid #e2e8f0;border-radius:12px;padding:4px 8px;}',
    '.s52-u43-eq b{color:#c2410c;}',
    '.s52-u43-side .s52-rules{margin-top:0;}',
    '/* --- 4단원 ④ Step② 분수로 왜 더해요? --- */',
    '.s52-c4-left{align-items:center;gap:6px;min-height:150px;justify-content:center;}',
    '.s52-c4-right{align-items:stretch;gap:8px;}',
    '.s52-c4w{display:flex;flex-direction:column;gap:4px;align-items:center;width:100%;}',
    '.s52-c4w-row{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;font-weight:900;color:#0b1930;}',
    '.s52-c4w-tag{font-size:20px;color:#1d4ed8;background:#eff6ff;border:2px solid #93c5fd;border-radius:10px;padding:1px 10px;}',
    '.s52-c4w-note{font-size:12.5px;color:#475569;background:#f1f5f9;border-radius:999px;padding:2px 9px;}',
    '.s52-c4w-note b{color:#c2410c;}',
    '.s52-c4w-row.big{gap:5px;}',
    '.s52-c4w-row.big .s52-eq-op{font-size:19px;}',
    '.s52-c4w-row .s52-cfr .n,.s52-c4w-row .s52-cfr .d{font-size:30px;}',
    '.s52-c4w-row .s52-cfr.xs .n,.s52-c4w-row .s52-cfr.xs .d{font-size:21px;}',
    '.s52-c4w-z{font-size:13px;color:#15803d;background:#dcfce7;border:2px solid #86efac;border-radius:999px;padding:2px 9px;}',
    '.s52-c4w-cap{font-size:13px;}',
    '.s52-c4-note{font-size:14px;font-weight:900;color:#1e293b;text-align:center;line-height:1.45;}',
    '/* --- 5단원 ① 면 6개 + 전개도 --- */',
    '.s52-faces-figs{align-items:center;gap:8px;}',
    '.s52-facebox{display:flex;flex-direction:column;align-items:center;gap:2px;}',
    '.s52-figcap{font-size:12px;font-weight:900;color:#475569;}',
    '.s52-face3d .s52-fit{height:225px !important;max-height:225px !important;width:auto !important;}',
    '.s52-facenet .s52-net-svg{width:100%;max-width:220px;height:auto;}',
    '.s52-faces-side{align-items:stretch;gap:8px;}',
    '.s52-fc-groups{display:flex;flex-direction:column;gap:5px;align-items:center;}',
    '.s52-fc-row{display:flex;align-items:center;justify-content:center;gap:5px;flex-wrap:wrap;}',
    '.s52-fc-lab{font-size:11.5px;font-weight:900;border-radius:999px;padding:1px 8px;white-space:nowrap;}',
    '.s52-fc-lab.vis{background:#dcfce7;color:#166534;} .s52-fc-lab.hid{background:#f1f5f9;color:#475569;}',
    '.s52-fchip{min-height:36px;padding:0 10px;border-radius:10px;border:2.5px solid var(--fc);background:var(--fb);color:var(--fc);font-weight:900;font-size:14px;font-family:inherit;cursor:pointer;touch-action:manipulation;box-shadow:0 3px 0 var(--fc);}',
    '.s52-fchip.on{background:var(--fbr);color:#0b1930;border-color:#0b1930;box-shadow:0 0 0 3px #fde68a;}',
    '.s52-fchip.all{border-color:#94a3b8;background:#f8fafc;color:#334155;box-shadow:0 3px 0 #94a3b8;font-size:12.5px;min-height:32px;}',
    '.s52-fchip.all.on{border-color:#2563eb;background:#dbeafe;color:#1d4ed8;box-shadow:0 3px 0 #2563eb;}',
    '.s52-u5-side{align-items:stretch;gap:8px;}',
    '.s52-u5stage{align-items:center;}',
    '@media (min-width: 641px){',
    '  .s52-faces-figs{flex-direction:row;gap:14px;}',
    '  .s52-face3d .s52-fit{height:250px !important;max-height:250px !important;}',
    '  .s52-facenet .s52-net-svg{max-width:230px;}',
    '  .s52-fchip{min-height:40px;font-size:15px;padding:0 13px;}',
    '  .s52-fc-lab{font-size:12.5px;}',
    '}',
    '/* --- 5단원 ② 겨냥도 vs 전개도 --- */',
    '.s52-s5b-grid{display:flex;flex-direction:column;gap:8px;}',
    '.s52-s5b-panel{display:flex;flex-direction:column;gap:4px;min-width:0;}',
    '.s52-s5b-ptitle{display:none;font-size:15px;font-weight:900;color:#0b1930;text-align:center;}',
    '.s52-s5b-ptitle span{font-size:12px;color:#64748b;}',
    '@media (max-width: 899px){',
    '  .s52-s5b-grid.show-iso .s52-s5b-panel.net{display:none;}',
    '  .s52-s5b-grid.show-net .s52-s5b-panel.iso{display:none;}',
    '  .s52-s5b-grid .s52-s5b-panel .viz-box{margin-top:0;}',
    '}',
    '@media (min-width: 900px){',
    '  .s52-s5b-tabs{display:none !important;}',
    '  .s52-s5b-ptitle{display:block;}',
    '  .s52-s5b-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:stretch;}',
    '  .concept-card .s52-s5b-panel .viz-box{flex:1;justify-content:center;background:#fff;border-radius:16px;padding:10px 14px;}',
    '  .concept-card .s52-s5b-panel .viz-box svg{max-height:clamp(180px,40vh,300px) !important;}',
    '}',
    '/* --- 6단원 ① 평균 --- */',
    '.s52-m-chartwrap{align-items:center;gap:4px;}',
    '.s52-mchart{position:relative;width:100%;display:flex;justify-content:center;padding:26px 0 0;}',
    '.s52-mchart .s52-mcols{align-items:flex-end;justify-content:center;gap:22px;width:100%;margin:0;padding:0 0 4px;border-bottom:3px dashed #ff6a00;}',
    '.s52-mchart .s52-mcol{display:flex;flex-direction:column;align-items:center;gap:3px;}',
    '.s52-mchart .s52-mstack{display:flex;flex-direction:column-reverse;gap:2px;align-items:center;}',
    '.s52-mchart .s52-mnum{font-size:15px;font-weight:900;color:#0b1930;line-height:18px;}',
    '.s52-mtag{font-size:10.5px;font-weight:900;border-radius:999px;padding:0 6px;white-space:nowrap;line-height:15px;}',
    '.s52-mtag.out{background:#ffedd5;color:#c2410c;border:1.5px solid #fdba74;}',
    '.s52-mtag.in{background:#dcfce7;color:#15803d;border:1.5px solid #86efac;}',
    '.s52-mtag.same{background:#f1f5f9;color:#64748b;border:1.5px solid #e2e8f0;}',
    '.s52-mline{position:absolute;left:6%;right:6%;height:0;border-top:3px dashed #16a34a;pointer-events:none;}',
    '.s52-mline span{position:absolute;right:0;top:-12px;background:#dcfce7;color:#166534;border:2px solid #86efac;border-radius:999px;font-size:12px;font-weight:900;padding:0 8px;line-height:18px;white-space:nowrap;}',
    '.s52-mblk.moved{background:linear-gradient(180deg,#ffb347,#ff6a00) !important;border-color:#b84a00 !important;box-shadow:0 0 0 2px #fde68a;animation:s52pop .45s ease both;}',
    '.s52-meqall{font-size:20px;font-weight:900;color:#166534;text-align:center;}',
    '.s52-meqall span{font-size:13.5px;font-weight:900;color:#15803d;}',
    '.s52-meqall.off{color:#64748b;font-size:15px;}',
    '.s52-m-side{align-items:stretch;gap:8px;}',
    '.s52-m-side .s52-meq{justify-content:center;flex-wrap:wrap;font-size:16px;background:#fff;border:2px solid #e2e8f0;border-radius:12px;padding:4px 8px;}',
    '.s52-m-side .s52-meq1{display:inline-block;}',
    '@media (min-width: 641px){',
    '  .s52-mchart .s52-mblk{width:44px;height:17px;}',
    '  .s52-mchart .s52-mcols{gap:34px;}',
    '  .s52-meqall{font-size:23px;}',
    '}',
    '/* --- 6단원 ② 가능성 --- */',
    '.s52-p-split .s52-p-fig{align-items:center;gap:4px;}',
    '.s52-p-side{align-items:stretch;gap:6px;}',
    '.s52-p-side .s52-pask{text-align:center;}',
    '.s52-pterm{display:inline-block;font-size:11px;font-weight:900;color:#64748b;background:#f1f5f9;border-radius:999px;padding:0 7px;margin-right:2px;}',
    '.s52-pfrac,.s52-pavg{background:#fff;border:2px solid #93c5fd;border-radius:12px;padding:4px 8px;display:flex;flex-direction:column;align-items:center;gap:2px;}',
    '.s52-pavg{border-color:#86efac;background:#f0fdf4;}',
    '.s52-pfrac-h,.s52-pavg-h{font-size:12px;font-weight:900;color:#1d4ed8;}',
    '.s52-pavg-h{color:#15803d;}',
    '.s52-pfrac-chain,.s52-pavg-chain{display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap;font-size:18px;font-weight:900;color:#0b1930;}',
    '.s52-pfrac-chain .frac.sm,.s52-pavg-chain .frac.sm{font-size:23px;}',
    '.s52-pfrac-chain .s52-dnum{font-size:23px;height:30px;} .s52-pfrac-chain .s52-dnum b{height:30px;} .s52-pfrac-chain .s52-dnum i{height:30px;}',
    '.s52-pfrac-cmp{font-size:12px;font-weight:900;color:#c2410c;}',
    '.s52-pavg-chain b{font-size:22px;color:#15803d;}',
    '.s52-pavg-sub{font-size:12.5px;font-weight:900;color:#166534;}',
    '.s52-p2col{display:grid;grid-template-columns:1fr;gap:6px;min-width:0;}',
    '.s52-p2col>.s52-pfrac,.s52-p2col>.s52-pavg{min-width:0;}',
    '.s52-pdec{font-size:23px;font-weight:900;color:#0b1930;line-height:1;}',
    '@media (min-width: 641px){',
    '  .s52-p2col{grid-template-columns:1fr 1fr;gap:12px;align-items:stretch;}',
    '  .s52-p2col>.s52-pfrac,.s52-p2col>.s52-pavg{justify-content:center;}',
    '}',
    '@media (min-width: 641px) and (max-width: 899px){',
    '  .s52-p2col .s52-pfrac-chain,.s52-p2col .s52-pavg-chain{gap:2px;font-size:16px;}',
    '  .s52-p2col .s52-pfrac-chain .frac.sm,.s52-p2col .s52-pavg-chain .frac.sm{font-size:19px;}',
    '  .s52-p2col .s52-pdec{font-size:19px;}',
    '  .s52-p2col .s52-pavg-chain b{font-size:19px;}',
    '  .s52-p2col .s52-eq-op{padding:0 1px;}',
    '  .s52-p2col .s52-pfrac-h,.s52-p2col .s52-pavg-h{font-size:11px;}',
    '  .s52-p2col .s52-pfrac-cmp,.s52-p2col .s52-pavg-sub{font-size:11px;}',
    '}',
    '@media (min-width: 641px) and (max-width: 739px){',
    '  .s52-p2col>.s52-pfrac,.s52-p2col>.s52-pavg{padding:4px 4px;}',
    '  .s52-p2col .s52-pfrac-chain,.s52-p2col .s52-pavg-chain{gap:1px;font-size:14px;}',
    '  .s52-p2col .s52-pfrac-chain .frac.sm,.s52-p2col .s52-pavg-chain .frac.sm{font-size:16px;}',
    '  .s52-p2col .s52-pdec{font-size:16px;}',
    '  .s52-p2col .s52-pavg-chain b{font-size:16px;}',
    '}',
    '@media (max-width: 640px){',
    '  .s52-p2col{grid-template-columns:1fr;}',
    '}',
    '@media (min-width: 900px){',
    '  .s52-p-split{grid-template-columns:minmax(0,1fr) minmax(0,1.08fr);gap:26px;}',
    '  .s52-p-split .s52-pjar{flex-direction:column;}',
    '  .s52-p-side{gap:8px;}',
    '  .s52-p-side .s52-pask{font-size:15px;}',
    '  .s52-p-side .s52-pans{font-size:14.5px;}',
    '  .s52-p-side .s52-pans b{font-size:17px;}',
    '  .s52-pfrac-chain,.s52-pavg-chain{font-size:20px;}',
    '  .s52-pdec{font-size:24px;}',
    '  .s52-pavg-chain b{font-size:24px;}',
    '  .s52-pruler{width:calc(100% - 44px);max-width:460px;height:78px;margin:18px 0 6px;}',
    '  .s52-pstop{font-size:12px;}',
    '  .s52-pstop i{width:17px;height:17px;}',
    '}',
    '/* --- 6단원 ③ 두 주머니·타자 승부 — 전체 = 1 분수 막대 (v5.8.4) --- */',
    '.s52-u6c-split{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);}',
    '.s52-u6c-left{align-items:stretch;gap:6px;}',
    '.s52-u6c-figs{display:grid;grid-template-columns:1fr 1fr;gap:8px;}',
    '.s52-u6c-fig{display:flex;flex-direction:column;align-items:center;gap:3px;background:#fff;border:2.5px solid #e2e8f0;border-radius:12px;padding:5px 6px;}',
    '.s52-u6c-fig.win{border-color:#22c55e;background:#f0fdf4;box-shadow:0 0 0 2px #bbf7d0;}',
    '.s52-u6c-fh{display:flex;align-items:center;gap:4px;font-size:12px;font-weight:900;color:#334155;}',
    '.s52-u6c-tag{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 5px;border-radius:999px;font-size:13px;font-weight:900;color:#fff;line-height:1;}',
    '.s52-u6c-tag.A{background:#1d4ed8;} .s52-u6c-tag.B{background:#7c3aed;}',
    '.s52-u6c-crown{font-size:13px;}',
    '.s52-u6c-jar{display:flex;flex-wrap:wrap;justify-content:center;align-content:center;gap:3px;max-width:112px;min-height:36px;padding:4px 6px;border:2px solid #cbd5e1;border-radius:12px 12px 18px 18px;background:#f8fafc;}',
    '.s52-u6c-jar i{width:13px;height:13px;border-radius:50%;display:inline-block;}',
    '.s52-u6c-jar i.r{background:#ef4444;} .s52-u6c-jar i.b{background:#3b82f6;}',
    '.s52-u6c-bats{display:flex;flex-wrap:wrap;justify-content:center;gap:3px;min-height:36px;align-items:center;}',
    '.s52-u6c-hb{display:inline-flex;align-items:center;justify-content:center;height:22px;padding:0 6px;border-radius:8px;font-size:11px;font-weight:900;}',
    '.s52-u6c-hb.hit{background:#fee2e2;color:#b91c1c;border:1.5px solid #fca5a5;}',
    '.s52-u6c-hb.out{background:#f1f5f9;color:#64748b;border:1.5px solid #cbd5e1;}',
    '.s52-u6c-fc{font-size:11.5px;font-weight:900;color:#475569;}',
    '.s52-u6c-plot{--u6c-tag:24px;--u6c-gap:5px;--u6c-fl:40px;display:grid;grid-template-columns:var(--u6c-tag) minmax(0,1fr) var(--u6c-fl);column-gap:var(--u6c-gap);row-gap:6px;align-items:center;width:100%;max-width:560px;margin:0 auto;padding-bottom:22px;}',
    '.s52-u6c-scale{grid-area:1/2;position:relative;height:14px;font-size:11px;font-weight:900;color:#64748b;line-height:14px;}',
    '.s52-u6c-scale span{position:absolute;top:0;white-space:nowrap;}',
    '.s52-u6c-scale span:nth-child(1){left:0;}',
    '.s52-u6c-scale span:nth-child(2){left:50%;transform:translateX(-50%);}',
    '.s52-u6c-scale span:nth-child(3){right:0;}',
    '.s52-u6c-bar{display:flex;height:24px;border:2.5px solid #475569;border-radius:9px;overflow:hidden;background:#f1f5f9;box-sizing:border-box;}',
    '.s52-u6c-bar i{flex:1 1 0;min-width:0;border-right:2px solid #94a3b8;box-sizing:border-box;background:transparent;}',
    '.s52-u6c-bar i:last-child{border-right:none;}',
    '.s52-u6c-bar.open i.on{background:linear-gradient(180deg,#fb923c,#ef4444);animation:s52u6cfill .35s ease both;}',
    '.s52-u6c-bar.win{border-color:#16a34a;box-shadow:0 0 0 2px #bbf7d0;}',
    '.s52-u6c-fl{display:flex;justify-content:flex-start;align-items:center;color:#0b1930;}',
    '.s52-u6c-fl .frac.sm{font-size:20px;}',
    '.s52-u6c-line{position:relative;align-self:stretch;pointer-events:none;z-index:3;min-width:0;}',
    '.s52-u6c-line i{position:absolute;top:-3px;bottom:-3px;border-left:2.5px dashed #16a34a;transform:translateX(-50%);}',
    '.s52-u6c-line b{position:absolute;bottom:-21px;transform:translateX(-50%);font-size:11px;font-weight:900;color:#15803d;background:#dcfce7;border:1.5px solid #86efac;border-radius:999px;padding:0 7px;line-height:17px;white-space:nowrap;}',
    '@keyframes s52u6cfill{from{opacity:0;transform:scaleY(.3);}to{opacity:1;transform:scaleY(1);}}',
    '.s52-u6c-tip{margin-top:0;}',
    '.s52-u6c-side{align-items:stretch;gap:6px;}',
    '.s52-u6c-ask{font-size:14px;font-weight:900;color:#0b1930;text-align:center;}',
    '.s52-u6c-btns{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;}',
    '.s52-u6c-btn{flex:1 1 0;min-height:42px;padding:0 8px;border-radius:12px;border:2.5px solid #93c5fd;background:#eff6ff;color:#1d4ed8;font-weight:900;font-size:14px;font-family:inherit;box-shadow:0 3px 0 #93c5fd;cursor:pointer;touch-action:manipulation;white-space:nowrap;}',
    '.s52-u6c-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #93c5fd;}',
    '.s52-u6c-btn.ok{background:linear-gradient(180deg,#4ade80,#16a34a);color:#fff;border-color:#86efac;box-shadow:0 3px 0 #166534;}',
    '.s52-u6c-btn.no{background:#fee2e2;color:#b91c1c;border-color:#fca5a5;box-shadow:0 3px 0 #fca5a5;}',
    '.s52-u6c-hint{font-size:12.5px;font-weight:900;color:#475569;text-align:center;background:#f1f5f9;border-radius:12px;padding:8px 10px;}',
    '.s52-u6c-fb{display:flex;flex-direction:column;gap:5px;}',
    '.s52-u6c-res{font-size:14px;font-weight:900;text-align:center;border-radius:10px;padding:2px 8px;}',
    '.s52-u6c-fb.ok .s52-u6c-res{background:#dcfce7;color:#166534;} .s52-u6c-fb.no .s52-u6c-res{background:#fee2e2;color:#b91c1c;}',
    '.s52-u6c-cmp{display:grid;grid-template-columns:1fr 1fr;gap:6px;}',
    '.s52-u6c-cc{background:#fff;border:2.5px solid #e2e8f0;border-radius:12px;padding:4px 5px;display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center;}',
    '.s52-u6c-cc.win{border-color:#22c55e;background:#f0fdf4;box-shadow:0 0 0 2px #bbf7d0;}',
    '.s52-u6c-cch{display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap;}',
    '.s52-u6c-lv{font-size:11px;font-weight:900;color:#334155;background:#f1f5f9;border-radius:999px;padding:0 6px;line-height:17px;white-space:nowrap;}',
    '.s52-u6c-cceq{font-size:11.5px;font-weight:900;color:#475569;line-height:1.3;}',
    '.s52-u6c-ccnum{display:flex;align-items:center;justify-content:center;gap:3px;flex-wrap:wrap;font-size:14px;font-weight:900;color:#0b1930;}',
    '.s52-u6c-ccnum .frac.sm{font-size:17px;}',
    '.s52-u6c-ccnum b{color:#15803d;font-size:14px;white-space:nowrap;}',
    '.s52-u6c-ccsub{font-size:10.5px;font-weight:900;color:#64748b;}',
    '.s52-u6c-why{font-size:12px;font-weight:900;color:#1e293b;text-align:center;line-height:1.4;}',
    '.s52-u6c-trap{font-size:11.5px;font-weight:900;color:#9a3412;background:#fff7ed;border:2px solid #fdba74;border-radius:12px;padding:4px 8px;text-align:center;line-height:1.4;}',
    '@media (min-width: 900px){',
    '  .s52-u6c-plot{--u6c-tag:28px;--u6c-gap:7px;--u6c-fl:46px;row-gap:7px;}',
    '  .s52-u6c-bar{height:30px;}',
    '  .s52-u6c-fl .frac.sm{font-size:24px;}',
    '  .s52-u6c-ask{font-size:15.5px;}',
    '  .s52-u6c-btn{min-height:44px;font-size:15px;}',
    '  .s52-u6c-res{font-size:15.5px;}',
    '  .s52-u6c-cceq{font-size:12px;}',
    '  .s52-u6c-ccnum{font-size:15.5px;} .s52-u6c-ccnum .frac.sm{font-size:20px;} .s52-u6c-ccnum b{font-size:15.5px;}',
    '  .s52-u6c-ccsub{font-size:11.5px;}',
    '  .s52-u6c-why{font-size:13px;}',
    '  .s52-u6c-trap{font-size:12.5px;}',
    '}',
    '/* ============ v5.8.3 폰(≤640px) 컴팩트 보정 ============ */',
    '@media (max-width: 640px){',
    '  .s52-split{padding:8px 9px;gap:6px;}',
    '  .s52-split-l,.s52-split-r{gap:6px;}',
    '  .s52-s2b-cap{font-size:11.5px;padding:4px 8px;}',
    '  .s52-s2b-grid .s52-svg{max-width:270px;}',
    '  .s52-c2x-tab{font-size:13.5px !important;padding:0 10px !important;}',
    '  .s52-c2x-eq{font-size:16px;gap:3px;} .s52-c2x-eq .frac.md{font-size:20px;} .s52-c2x-eq.big{font-size:19px;}',
    '  .s52-c2x-eq.big .s52-cfr .n,.s52-c2x-eq.big .s52-cfr .d{font-size:22px;}',
    '  .s52-c2x-paren{font-size:14px;padding:0 5px;} .s52-c2x-op{font-size:15px;}',
    '  .s52-c2x-sub{font-size:10.5px;}',
    '  .s52-c2x-chain{font-size:22px;} .s52-c2x-tk{min-width:30px;height:34px;border-radius:8px;}',
    '  .s52-c2x-cn{font-size:11px;} .s52-c2x-pill{font-size:12px;padding:0 6px;}',
    '  .s52-c2x-step{padding:4px 6px;}',
    '  .s52-c2x-cc-eq{font-size:12px;} .s52-c2x-cc-eq .frac.sm{font-size:16px;} .s52-c2x-cc-n{font-size:10px;} .s52-c2x-cc-h{font-size:10.5px;}',
    '  .concept-card .s52-c2x-rotsvg .s52-rot-svg{max-width:300px !important;}',
    '  .s52-c2x-roteq .frac.md{font-size:21px;} .s52-c2x-roteq{font-size:17px;}',
    '  .s52-c2x-legs .s52-gs-row{font-size:11.5px;}',
    '  .s52-u01-t{width:11px;height:16px;border-radius:3px;}',
    '  .s52-u01-rn{width:34px;font-size:10.5px;}',
    '  .s52-u01-cap{font-size:11.5px;}',
    '  .s52-u01-bar1{width:18px;height:18px;font-size:12px;}',
    '  .s52-u01-barcells .s52-u01-t.cell{width:9px;height:15px;}',
    '  .s52-u01-leftl{font-size:10.5px;}',
    '  .s52-u01-geq{font-size:16px;} .s52-u01-geq .frac.md{font-size:20px;}',
    '  .s52-u01-eqt{font-size:11px;} .s52-u01-regroup{font-size:11.5px;}',
    '  .s52-u01-tz{font-size:12px;} .s52-u01-mbtn{font-size:13px;min-height:36px;}',
    '  .s52-c2m-left .s52-svg{max-width:230px;}',
    '  .s52-c2m-side .s52-gs-row{font-size:11.5px;}',
    '  .s52-u43-q{font-size:12.5px;}',
    '  .s52-u43-chart{grid-template-columns:32px minmax(0,1fr) 52px;column-gap:3px;}',
    '  .s52-u43-col{font-size:11px;padding:18px 0 18px;}',
    '  .s52-u43-plot{padding:18px 0 18px;}',
    '  .s52-u43-plot .s52-btrack{height:20px;}',
    '  .s52-u43-refline{top:18px;bottom:18px;}',
    '  .s52-u43-reftag{font-size:10px;padding:0 5px;line-height:15px;}',
    '  .s52-u43-ticks{font-size:9px;}',
    '  .s52-u43-eq{font-size:16px;}',
    '  .s52-u43-side .s52-rules span{font-size:10.5px;}',
    '  .s52-c4w-row .s52-cfr .n,.s52-c4w-row .s52-cfr .d{font-size:24px;}',
    '  .s52-c4w-row .s52-cfr.xs .n,.s52-c4w-row .s52-cfr.xs .d{font-size:16px;}',
    '  .s52-c4w-tag{font-size:16px;padding:0 7px;} .s52-c4w-note{font-size:10.5px;padding:1px 6px;}',
    '  .s52-c4w-z{font-size:11px;} .s52-c4w-cap{font-size:11.5px;} .s52-c4-note{font-size:12px;}',
    '  .s52-face3d .s52-fit{height:190px !important;max-height:190px !important;}',
    '  .s52-facenet .s52-net-svg{max-width:190px;}',
    '  .s52-fchip{min-height:32px;font-size:12px;padding:0 8px;border-radius:9px;}',
    '  .s52-fchip.all{min-height:28px;font-size:11px;}',
    '  .s52-fc-lab{font-size:10.5px;}',
    '  .s52-figcap{font-size:10.5px;}',
    '  .s52-mchart{padding:22px 0 0;}',
    '  .s52-mchart .s52-mcols{gap:14px;}',
    '  .s52-mchart .s52-mblk{width:24px;height:11px;}',
    '  .s52-meqall{font-size:16px;} .s52-meqall span{font-size:11px;}',
    '  .s52-mtag{font-size:9.5px;padding:0 4px;}',
    '  .s52-mline span{font-size:10.5px;padding:0 6px;top:-10px;}',
    '  .s52-m-side .s52-meq{font-size:12.5px;}',
    '  .s52-p-side .s52-pask{font-size:12px;}',
    '  .s52-p-side .s52-pans{font-size:12px;} .s52-p-side .s52-pans b{font-size:14px;}',
    '  .s52-pfrac-h,.s52-pavg-h{font-size:11px;}',
    '  .s52-pfrac-chain,.s52-pavg-chain{font-size:15px;} .s52-pfrac-chain .frac.sm,.s52-pavg-chain .frac.sm{font-size:19px;}',
    '  .s52-pdec{font-size:19px;}',
    '  .s52-pfrac-cmp,.s52-pavg-sub{font-size:11px;}',
    '  .s52-pavg-chain b{font-size:18px;}',
    '  .s52-p-split .s52-pruler{margin:12px 0 2px;}',
    '  .s52-c2x-pre .frac.sm{font-size:15px;}',
    '  .s52-c2x-pre .s52-tab{min-height:32px !important;padding:0 8px !important;}',
    '  .s52-c2x-step{padding:3px 6px;gap:0;}',
    '  .s52-c2x-k{font-size:10.5px;line-height:1.3;padding:0 7px;}',
    '  .s52-c2x-eq .frac.md{font-size:17px;}',
    '  .s52-c2x-eq{font-size:14px;gap:2px;line-height:1.1;}',
    '  .s52-c2x-eq.big{font-size:16px;}',
    '  .s52-c2x-eq.big .s52-cfr .n,.s52-c2x-eq.big .s52-cfr .d{font-size:19px;}',
    '  .s52-c2x-paren{font-size:12.5px;padding:0 4px;border-width:1.5px;}',
    '  .s52-c2x-sub{font-size:10px;}',
    '  .s52-c2x-chain{font-size:19px;gap:3px;}',
    '  .s52-c2x-tk{min-width:26px;height:30px;border-width:2px;}',
    '  .s52-c2x-cn{font-size:10px;line-height:1.35;}',
    '  .s52-c2x-pill{font-size:10.5px;padding:0 5px;}',
    '  .s52-c2x-cmphead{font-size:10.5px;}',
    '  .s52-c2x-cmphead .frac.sm{font-size:14px;}',
    '  .s52-c2x-cc{padding:3px 3px;gap:1px;}',
    '  .s52-c2x-cc-h{font-size:9.5px;}',
    '  .s52-c2x-cc-eq{font-size:10.5px;gap:2px;}',
    '  .s52-c2x-cc-eq .frac.sm{font-size:14px;}',
    '  .s52-c2x-cc-n{font-size:9.5px;}',
    '  .s52-c2x-cc-sub{font-size:9px;} .s52-c2x-cc-sub .s52-gcd{font-size:8.5px;padding:0 4px;}',
    '  .s52-c2x-smop{font-size:10px;}',
    '  .s52-u6c-plot{--u6c-tag:20px;--u6c-gap:4px;--u6c-fl:32px;row-gap:5px;padding-bottom:19px;}',
    '  .s52-u6c-scale{font-size:9.5px;}',
    '  .s52-u6c-bar{height:21px;border-width:2px;border-radius:7px;}',
    '  .s52-u6c-bar i{border-right-width:1.5px;}',
    '  .s52-u6c-fl .frac.sm{font-size:16px !important;}',
    '  .s52-u6c-tag{min-width:18px;height:18px;font-size:11px;padding:0 4px;}',
    '  .s52-u6c-line i{top:-2px;bottom:-2px;border-left-width:2px;}',
    '  .s52-u6c-line b{font-size:9.5px;bottom:-18px;line-height:15px;padding:0 5px;}',
    '  .s52-u6c-figs{gap:6px;}',
    '  .s52-u6c-fig{padding:3px 4px;gap:2px;border-width:2px;border-radius:10px;}',
    '  .s52-u6c-fh{font-size:10.5px;gap:3px;}',
    '  .s52-u6c-crown{font-size:11px;}',
    '  .s52-u6c-jar{min-height:28px;max-width:92px;padding:3px 5px;gap:2px;}',
    '  .s52-u6c-jar i{width:10px;height:10px;}',
    '  .s52-u6c-bats{min-height:28px;gap:2px;} .s52-u6c-hb{height:19px;font-size:10px;padding:0 4px;border-radius:6px;}',
    '  .s52-u6c-fc{font-size:10px;}',
    '  .s52-u6c-tip{font-size:10.5px;padding:3px 7px;}',
    '  .s52-u6c-ask{font-size:12px;}',
    '  .s52-u6c-btn{min-height:34px;font-size:12px;padding:0 4px;border-width:2px;border-radius:10px;box-shadow:0 2px 0 #93c5fd;}',
    '  .s52-u6c-hint{font-size:11px;padding:5px 8px;}',
    '  .s52-u6c-fb{gap:4px;} .s52-u6c-res{font-size:11.5px;padding:1px 6px;}',
    '  .s52-u6c-cc{padding:3px 3px;gap:1px;border-width:2px;border-radius:10px;}',
    '  .s52-u6c-lv{font-size:9.5px;padding:0 4px;line-height:14px;}',
    '  .s52-u6c-cceq{font-size:9.5px;}',
    '  .s52-u6c-ccnum{font-size:11.5px;gap:2px;} .s52-u6c-ccnum .frac.sm{font-size:14px !important;} .s52-u6c-ccnum b{font-size:11.5px;}',
    '  .s52-u6c-ccsub{font-size:9px;}',
    '  .s52-u6c-why{font-size:10.5px;}',
    '  .s52-u6c-trap{font-size:10px;padding:3px 6px;line-height:1.35;}',
    '  .concept-card[data-card-id="s5-c1"] .s52-tabs{gap:4px;}',
    '  .concept-card[data-card-id="s5-c1"] .s52-tabs .s52-tab{min-height:32px !important;font-size:11.5px !important;padding:0 7px !important;border-radius:10px !important;}',
    '}'
  ].join('\n');
  if (typeof document !== 'undefined' && !document.getElementById('s52-css')) {
    var st52 = document.createElement('style'); st52.id = 's52-css'; st52.textContent = S52_CSS;
    (document.head || document.documentElement).appendChild(st52);
  }

  /* ---------- 학기 메타 등록 ---------- */
  window.EAGLES_SEMESTERS = window.EAGLES_SEMESTERS || {};
  window.EAGLES_SEMESTERS['5-2'] = {
    id: '5-2', grade: 5, semester: 2, short: '5-2', label: '5학년 2학기', status: 'open', badge: 'OPEN',
    badgeIcon: '📗', badgeLabel: '5학년 2학기 · 1~6단원 OPEN',
    title: '초5 2학기 수학 · 1~6단원', logoSub: '초5 2학기 수학 · 1~6단원',
    desc: '수의 범위와 어림하기 · 분수의 곱셈 · 합동과 대칭 · 소수의 곱셈 · 직육면체와 정육면체 · 평균과 가능성',
    longDesc: '수의 범위와 어림하기 · 분수의 곱셈 · 합동과 대칭 · 소수의 곱셈 · 직육면체와 정육면체 · 평균과 가능성',
    soonNote: '',
    unitCount: 6, units: UNITS_META, stages: {},
    conceptLabels: CONCEPT_LABELS, derbyUnitTitles: UNIT_TITLES, glossaryUnitTitles: GLOSSARY_TITLES,
    terms: TERMS52, playerUnits: [],
    generators: { units: [1, 2, 3, 4, 5, 6], tiers: ['basic', 'appl', 'deep'] }
  };

  /* ============================================================
     생성기 디스패치
     ============================================================ */
  var POOLS = {
    1: { easy: S1_EASY, hard: S1_HARD, deep: S1_DEEP },
    2: { easy: S2_EASY, hard: S2_HARD, deep: S2_DEEP },
    3: { easy: S3_EASY, hard: S3_HARD, deep: S3_DEEP },
    4: { easy: S4_EASY, hard: S4_HARD, deep: S4_DEEP },
    5: { easy: S5_EASY, hard: S5_HARD, deep: S5_DEEP },
    6: { easy: S6_EASY, hard: S6_HARD, deep: S6_DEEP }
  };
  var STORY_DEFS = { 1: S1_STORY, 2: S2_STORY, 3: S3_STORY, 4: S4_STORY, 5: S5_STORY, 6: S6_STORY };
  var BRIDGES = {};
  var TEMPLATES = [];
  Object.keys(STORY_DEFS).forEach(function (u) { STORY_DEFS[u].forEach(function (t) { TEMPLATES.push({ id: t[0], unit: Number(u), fn: t[1], tier: 'story' }); }); });
  Object.keys(POOLS).forEach(function (u) {
    ['easy', 'hard', 'deep'].forEach(function (tier) {
      POOLS[u][tier].forEach(function (fn, i) { TEMPLATES.push({ id: 's' + u + '_' + tier + '_' + i + '_' + (fn.name || 'gen'), unit: Number(u), fn: fn, tier: tier }); });
    });
  });
  function safeGen(fn) {
    try { var q = fn(); if (q && q.opts && q.opts.length === 4 && q.opts.filter(function (o) { return o.ok; }).length === 1) return q; } catch (e) {}
    return null;
  }
  function pickFrom(arr, startIdx) {
    var n = arr.length; if (!n) return null;
    var s = startIdx == null ? Math.floor(Math.random() * n) : startIdx % n;
    for (var i = 0; i < n; i++) { var q = safeGen(arr[(s + i) % n]); if (q) return q; }
    return null;
  }
  var _lastStory = {};
  function deep(unit, variant) {
    var u = Number(unit) || 1, T = POOLS[u]; if (!T || !T.deep) return null;
    if (variant != null) { var q2 = pickFrom(T.deep, variant); if (q2) return q2; }
    return pickFrom(T.deep);
  }
  function story(unit) {
    var u = Number(unit) || 1, arr = STORY_DEFS[u]; if (!arr || !arr.length) return null;
    var idx = Math.floor(Math.random() * arr.length);
    if (arr.length > 1 && _lastStory[u] === idx) idx = (idx + 1) % arr.length;
    _lastStory[u] = idx;
    var q = null;
    for (var i = 0; i < arr.length && !q; i++) { q = safeGen(arr[(idx + i) % arr.length][1]); }
    if (q) { q.meta = q.meta || {}; q.meta.story = true; if (!q.meta.tmpl) q.meta.tmpl = arr[idx][0]; }
    return q;
  }
  function gen(unit, tier, variant) {
    var u = Number(unit) || 1, T = POOLS[u]; if (!T) return null;
    if (tier === 'story') return story(u);
    if (tier === 'deep') return deep(u, variant);
    if (tier === 'hard') return pickFrom(T.hard);
    return pickFrom(T.easy);
  }
  function genTemplate(id) {
    for (var i = 0; i < TEMPLATES.length; i++) if (TEMPLATES[i].id === id) { var q = safeGen(TEMPLATES[i].fn); if (q) { if (TEMPLATES[i].tier === 'story') { q.meta = q.meta || {}; q.meta.story = true; if (!q.meta.tmpl) q.meta.tmpl = id; } return q; } return null; }
    return null;
  }

  window.EAGLES_52 = {
    id: '5-2', unitCount: 6, unitsMeta: UNITS_META, concepts: CONCEPTS52, terms: TERMS52,
    labels: CONCEPT_LABELS, unitTitles: UNIT_TITLES,
    gen: gen, deep: deep, story: story, genTemplate: genTemplate,
    templates: TEMPLATES.map(function (t) { return { id: t.id, unit: t.unit, tier: t.tier }; }),
    pools: POOLS, storyDefs: STORY_DEFS, diag: S52_DIAG, easy: S52_EASY
  };
})();
