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
        '<div class="viz-box">' + rangeCardSVG(mode) +
          '<div class="s52-legend"><span><i style="background:#ff6a00"></i>● 끝 수를 <b>포함</b> (이상·이하)</span><span><i style="background:#fff;border:2px solid #ff6a00"></i>○ 끝 수를 <b>포함 안 함</b> (초과·미만)</span></div>' +
        '</div>' +
        '<div class="cc-try">' +
          '<div class="cc-try-q">👉 이 수가 범위 안에 들어갈까요? 눌러서 확인!</div>' +
          '<div class="try-grid">' + chips + '</div>' +
          '<div class="try-msg ' + (st.last != null && member(st.last, mode) ? 'good' : 'warn') + '">' + msg + '</div>' +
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
        '<div class="s52-round-top">' + digitsHTML(n, place) +
          '<div class="s52-round-legend"><span class="lg place">밑줄 = 구하려는 자리 (' + PLACE[place] + ')</span><span class="lg round">동그라미 = 보고 판단하는 수 (' + dn + ')</span></div>' +
        '</div>' +
        '<div class="s52-rcards">' + cards + '</div>' +
        '<div class="viz-box">' + line + '</div>' +
        '<div class="s52-tip">💡 세 방법 모두 <b>' + PLACE[place] + '</b>까지 나타내요. <b>' + dn + ' 수</b>를 0~9 중 무엇으로 보느냐만 달라요!</div>';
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
        '<div class="viz-box s52-rep-box">' + bars +
          '<div class="s52-rep-sum"><span class="s52-eq-big">' + fracHTML(a, b, 'md') + ' × ' + k + ' = ' + reducedTxt + '</span></div>' +
          '<div class="s52-rep-note">분자 ' + a + ' × ' + k + ' = <b>' + n + '</b>, 분모는 그대로 <b>' + b + '</b>' + (g > 1 ? ' → 공약수 ' + g + '으로 약분!' : ' (더 약분할 수 없어요)') + '</div>' +
        '</div>' +
        '<div class="s52-tip">💡 분수 ' + fracHTML(a, b, 'sm') + '이 <b>' + k + '묶음</b> → 칠한 칸이 ' + a + '칸 × ' + k + ' = <b>' + n + '칸</b>! 분모(한 묶음의 칸 수)는 그대로예요.</div>';
      root.querySelectorAll('[data-s2a-p]').forEach(function (b2) { b2.addEventListener('click', function () { var p = b2.getAttribute('data-s2a-p').split(','); S52.sandbox.s2a.a = Number(p[0]); S52.sandbox.s2a.b = Number(p[1]); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-s2a-k]').forEach(function (b2) { b2.addEventListener('click', function () { S52.sandbox.s2a.k = Number(b2.getAttribute('data-s2a-k')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 2단원 개념 ② : 분수 × 분수 (격자 넓이 겹침) ---------- */
  function fracGridSVG(a, b, c, d) {
    var cell = 52, ox = 58, oy = 42, W = ox + b * cell + 92, H = oy + d * cell + 16;
    var s = '<svg class="r4-svg s52-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="분수 곱셈 격자">';
    for (var r = 0; r < d; r++) for (var col = 0; col < b; col++) {
      var inX = col < a, inY = r < c, fill = inX && inY ? '#fb923c' : inX ? '#bfdbfe' : inY ? '#ddd6fe' : '#fff';
      s += '<rect x="' + (ox + col * cell) + '" y="' + (oy + r * cell) + '" width="' + cell + '" height="' + cell + '" fill="' + fill + '" stroke="#475569" stroke-width="1.8"/>';
    }
    var xw = a * cell;
    s += '<path d="M ' + ox + ' ' + (oy - 9) + ' H ' + (ox + xw) + '" stroke="#2563eb" stroke-width="6" stroke-linecap="round"/>';
    s += '<text x="' + (ox + xw / 2) + '" y="' + (oy - 18) + '" text-anchor="middle" font-size="19" font-weight="900" fill="#1d4ed8">' + a + '/' + b + '</text>';
    var yh = c * cell;
    s += '<path d="M ' + (ox - 11) + ' ' + oy + ' V ' + (oy + yh) + '" stroke="#7c3aed" stroke-width="6" stroke-linecap="round"/>';
    s += '<text x="' + (ox - 19) + '" y="' + (oy + yh / 2 + 7) + '" text-anchor="end" font-size="19" font-weight="900" fill="#6d28d9">' + c + '/' + d + '</text>';
    s += '<text x="' + (ox + b * cell + 8) + '" y="' + (oy + d * cell / 2 - 2) + '" font-size="15" font-weight="900" fill="#c2410c">' + (a * c) + '/' + (b * d) + '</text>';
    s += '<text x="' + (ox + b * cell + 8) + '" y="' + (oy + d * cell / 2 + 17) + '" font-size="14" font-weight="900" fill="#c2410c">겹친 칸</text>';
    s += '</svg>';
    return s;
  }
  function cardS2b(root) {
    var presets = [[2, 3, 3, 4], [1, 2, 2, 3], [3, 5, 2, 3]];
    if (!S52.sandbox.s2b) S52.sandbox.s2b = { idx: 0, cancel: false };
    function paint() {
      var st = S52.sandbox.s2b, p = presets[st.idx]; var a = p[0], b = p[1], c = p[2], d = p[3];
      var n = a * c, dd = b * d, r = reduceFrac(n, dd);
      var cancelHTML = '';
      if (st.cancel) {
        var g1 = gcdN(a, d), g2 = gcdN(c, b);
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
      root.innerHTML =
        '<div class="cc-title"><span class="badge">2단원 개념 ②</span> 분수 × 분수 (격자 넓이 겹침)</div>' +
        '<div class="s52-tabs">' +
          presets.map(function (pp, i) { return '<button type="button" class="s52-tab' + (st.idx === i ? ' on' : '') + '" data-s2b-p="' + i + '">' + fracHTML(pp[0], pp[1], 'sm') + ' × ' + fracHTML(pp[2], pp[3], 'sm') + '</button>'; }).join('') +
        '</div>' +
        '<div class="s52-grid-wrap">' + fracGridSVG(a, b, c, d) +
          '<div class="s52-grid-side">' +
            '<div class="s52-gs-row"><span class="dot blue"></span>가로 ' + fracHTML(a, b, 'sm') + ' → ' + a + '줄</div>' +
            '<div class="s52-gs-row"><span class="dot purple"></span>세로 ' + fracHTML(c, d, 'sm') + ' → ' + c + '줄</div>' +
            '<div class="s52-gs-row"><span class="dot orange"></span>겹친 칸 = ' + a + '×' + c + ' = <b>' + n + '칸</b></div>' +
            '<div class="s52-gs-row"><span class="dot white"></span>전체 칸 = ' + b + '×' + d + ' = <b>' + dd + '칸</b></div>' +
            '<button type="button" class="s52-toggle' + (st.cancel ? ' on' : '') + '" data-s2b-cancel="1">' + (st.cancel ? '✓ 대각선 약분 먼저! (켜짐)' : '✂️ 대각선 약분 먼저!') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="s52-cancel-wrap">' + cancelHTML + '</div>' +
        '<div class="s52-tip">💡 (분자 × 분자) / (분모 × 분모) → <b>' + n + '/' + dd + '</b>' + (r.g > 1 ? ' → 약분하면 <b>' + fracTxtOf(r.n, r.d) + '</b>!' : ' (기약분수!)') + '</div>';
      root.querySelectorAll('[data-s2b-p]').forEach(function (b2) { b2.addEventListener('click', function () { S52.sandbox.s2b.idx = Number(b2.getAttribute('data-s2b-p')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-s2b-cancel]').forEach(function (b2) { b2.addEventListener('click', function () { S52.sandbox.s2b.cancel = !S52.sandbox.s2b.cancel; try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 3단원 개념 ① : 도형의 합동 ---------- */
  function congruenceSVG(tab, overlap) {
    var A = [[112, 30], [34, 150], [206, 136]];
    var B = A.map(function (p) { return [p[0] + 232, p[1]]; });
    var la = ['ㄱ', 'ㄴ', 'ㄷ'], lb = ['ㄹ', 'ㅁ', 'ㅂ'];
    var cols = ['#dc2626', '#2563eb', '#16a34a'];
    var pairs = [[0, 1], [1, 2], [2, 0]];
    var off = [[0, -17], [-25, 21], [27, 19]];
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
        h += '<text x="' + (p[0] + off[i][0]) + '" y="' + (p[1] + off[i][1]) + '" font-size="17" font-weight="900" fill="' + (tab === 'pt' ? cols[i] : '#0b1930') + '" text-anchor="middle">' + names[i] + '</text>';
      });
      return h;
    }
    var s = '<svg class="r4-svg s52-svg" viewBox="0 0 460 180" role="img" aria-label="합동인 두 삼각형">';
    s += '<g class="s52-cong-a">' + group(A, 0) + '</g>';
    s += '<g class="s52-cong-b">' + group(B, 1) + '</g>';
    s += '</svg>';
    return s;
  }
  function cardS3a(root) {
    if (!S52.sandbox.s3a) S52.sandbox.s3a = { tab: 'pt', overlap: false };
    function paint() {
      var st = S52.sandbox.s3a;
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
        '<div class="viz-box s52-cong-box">' +
          '<div class="s52-cong-stage' + (st.overlap ? ' overlap' : '') + '">' + congruenceSVG(st.tab, st.overlap) + '</div>' +
          '<div class="s52-cong-note">' + explain + '</div>' +
        '</div>' +
        '<div class="s52-tip">💡 <b>합동</b>: 모양과 크기가 완전히 같아서 <b>포개어지는</b> 두 도형! 대응변의 길이, 대응각의 크기가 모두 같아요.</div>';
      root.querySelectorAll('[data-s3a-tab]').forEach(function (b) { b.addEventListener('click', function () { S52.sandbox.s3a.tab = b.getAttribute('data-s3a-tab'); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-s3a-overlap]').forEach(function (b) { b.addEventListener('click', function () { S52.sandbox.s3a.overlap = !S52.sandbox.s3a.overlap; try { (S52.sandbox.s3a.overlap ? SFX.correct : SFX.swoosh)(); } catch (e) {} paint(); }); });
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
    if (!S52.sandbox.s3b) S52.sandbox.s3b = { tab: 'line', folded: false, angle: 0 };
    var raf = null;
    function paint() {
      var st = S52.sandbox.s3b;
      if (st.tab === 'line') {
        root.innerHTML =
          '<div class="cc-title"><span class="badge">3단원 개념 ②</span> 선대칭도형 vs 점대칭도형</div>' +
          '<div class="s52-tabs">' +
            '<button type="button" class="s52-tab on" data-s3b-tab="line">🪞 선대칭 (접기)</button>' +
            '<button type="button" class="s52-tab" data-s3b-tab="point">🔄 점대칭 (180° 돌리기)</button>' +
          '</div>' +
          '<div class="viz-box s52-sym-box">' +
            '<div class="s52-sym-stage">' + lineSymSVG(st.folded) + '</div>' +
            '<div class="s52-sym-side">' +
              '<div class="s52-sym-note">' + (st.folded ? '✂️ 오른쪽을 접었더니 왼쪽과 <b>정확히 포개졌어요</b> → 선대칭도형! 대칭축은 대응점을 이은 선분을 수직으로 이등분해요.' : '대칭축(점선)을 따라 오른쪽을 접으면 왼쪽과 포개질까요?') + '</div>' +
              '<button type="button" class="s52-toggle' + (st.folded ? ' on' : '') + '" data-s3b-fold="1">' + (st.folded ? '↩️ 펼치기' : '🪞 접어 보기') + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="s52-tip">💡 <b>선대칭도형</b>: 어떤 직선(대칭축)을 따라 접었을 때 양쪽이 완전히 포개지는 도형!</div>';
      } else {
        root.innerHTML =
          '<div class="cc-title"><span class="badge">3단원 개념 ②</span> 선대칭도형 vs 점대칭도형</div>' +
          '<div class="s52-tabs">' +
            '<button type="button" class="s52-tab" data-s3b-tab="line">🪞 선대칭 (접기)</button>' +
            '<button type="button" class="s52-tab on" data-s3b-tab="point">🔄 점대칭 (180° 돌리기)</button>' +
          '</div>' +
          '<div class="viz-box s52-sym-box">' +
            '<div class="s52-sym-stage" id="s52-pt-stage">' + pointSymSVG(st.angle) + '</div>' +
            '<div class="s52-sym-side">' +
              '<div class="s52-sym-note">' + (Math.round(st.angle) >= 179 ? '🎯 180° 돌렸더니 처음 모양과 <b>똑같이 겹쳤어요</b> → 점대칭도형! 대응점을 이은 선분은 중심 ㅇ에 의해 반으로 나뉘어요.' : '중심 ㅇ을 잡고 ' + Math.round(st.angle) + '° 돌렸어요. 180°까지 돌려 보세요!') + '</div>' +
              '<input type="range" min="0" max="180" step="1" value="' + Math.round(st.angle) + '" class="s52-slider" id="s52-pt-range" aria-label="회전 각도">' +
              '<button type="button" class="s52-toggle" data-s3b-spin="1">🔄 180° 회전!</button>' +
            '</div>' +
          '</div>' +
          '<div class="s52-tip">💡 <b>점대칭도형</b>: 한 점(대칭의 중심)을 중심으로 180° 돌렸을 때 처음과 똑같이 포개지는 도형!</div>';
      }
      root.querySelectorAll('[data-s3b-tab]').forEach(function (b) { b.addEventListener('click', function () { S52.sandbox.s3b.tab = b.getAttribute('data-s3b-tab'); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-s3b-fold]').forEach(function (b) { b.addEventListener('click', function () { S52.sandbox.s3b.folded = !S52.sandbox.s3b.folded; try { (S52.sandbox.s3b.folded ? SFX.correct : SFX.swoosh)(); } catch (e) {} paint(); }); });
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
     메타데이터 · 용어(단어 비밀해독집) · 학기 등록
     ============================================================ */
  var UNITS_META = [
    { id: 's1', num: 1, kicker: '1단원', title: '수의 범위와 올림·버림·반올림', desc: '이상·이하·초과·미만으로 범위를 나타내고, 올림·버림·반올림으로 수를 어림해요!', mech: '📏 수직선 범위 ●○ · 🎯 자리값 어림', playable: true },
    { id: 's2', num: 2, kicker: '2단원', title: '분수의 곱셈', desc: '분수 × 자연수부터 분수 × 분수, 대분수의 곱셈까지 한 번에!', mech: '🍕 막대 묶음 · 🟧 격자 겹침', playable: true },
    { id: 's3', num: 3, kicker: '3단원', title: '합동과 대칭', desc: '합동인 도형의 성질부터 선대칭도형·점대칭도형을 직접 접고 돌려 보며!', mech: '🔁 겹쳐 보기 · 🪞 접기 · 🔄 180° 회전', playable: true }
  ];
  var UNIT_TITLES = { 1: '수의 범위와 올림·버림·반올림', 2: '분수의 곱셈', 3: '합동과 대칭' };
  var CONCEPT_LABELS = { s1: '1단원 · 수의 범위와 올림·버림·반올림', s2: '2단원 · 분수의 곱셈', s3: '3단원 · 합동과 대칭' };
  var GLOSSARY_TITLES = { 1: '1단원 · 수의 범위와 올림·버림·반올림', 2: '2단원 · 분수의 곱셈', 3: '3단원 · 합동과 대칭' };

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
    { term: '대칭의 중심', unit: 3, label: '대칭의 중심', easy: '점대칭도형에서 180° 돌리는 기준이 되는 점이에요.', hook: '⭕ 대응점을 이은 선분의 한가운데!', hanja: '對 + 稱 + 中 가운데 중 + 心 마음 심', ex: '대응점 사이 12 cm → 중심까지 6 cm' }
  ];

  /* ---------- 개념 카드 등록 (s1·s2·s3) ---------- */
  var CONCEPTS52 = {
    s1: [{ id: 's1-c1', render: cardS1a }, { id: 's1-c2', render: cardS1b }],
    s2: [{ id: 's2-c1', render: cardS2a }, { id: 's2-c2', render: cardS2b }],
    s3: [{ id: 's3-c1', render: cardS3a }, { id: 's3-c2', render: cardS3b }]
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
    '.s52-cong-stage .s52-cong-b{transition:transform .6s cubic-bezier(.34,1.2,.64,1);}',
    '.s52-cong-stage.overlap .s52-cong-b{transform:translate(-232px,0);}',
    '.s52-cong-note{font-size:14px;font-weight:900;color:#1e293b;text-align:center;line-height:1.4;}',
    /* 3단원 ② 대칭 */
    '.s52-sym-box{display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;}',
    '.s52-sym-stage{flex:0 1 330px;min-width:0;}',
    '.concept-card .s52-sym-stage .s52-svg{max-height:230px;}',
    '.s52-sym-side{display:flex;flex-direction:column;gap:8px;align-items:center;flex:1 1 190px;min-width:170px;}',
    '.s52-sym-note{font-size:14px;font-weight:900;color:#1e293b;text-align:center;line-height:1.45;}',
    '.s52-half{transition:transform .6s ease;}',
    '.s52-half.right{transform-box:view-box;transform-origin:150px 90px;}',
    '.s52-half.right.folded{transform:scaleX(-1);}',
    '.s52-ptrot{transform-box:view-box;transform-origin:150px 80px;}',
    '.s52-slider{width:100%;max-width:220px;accent-color:#ff6a00;}',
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
    badgeIcon: '📗', badgeLabel: '5학년 2학기 · 1~3단원 OPEN',
    title: '초5 2학기 수학 · 1~3단원', logoSub: '초5 2학기 수학 · 1~3단원',
    desc: '수의 범위와 어림하기 · 분수의 곱셈 · 합동과 대칭 · 소수의 곱셈 · 직육면체와 정육면체 · 평균과 가능성',
    longDesc: '수의 범위와 어림하기 · 분수의 곱셈 · 합동과 대칭 · 소수의 곱셈 · 직육면체와 정육면체 · 평균과 가능성',
    soonNote: '4~6단원(소수의 곱셈 · 직육면체와 정육면체 · 평균과 가능성)은 다음 업데이트에서 열려요!',
    unitCount: 3, units: UNITS_META, stages: {},
    conceptLabels: CONCEPT_LABELS, derbyUnitTitles: UNIT_TITLES, glossaryUnitTitles: GLOSSARY_TITLES,
    terms: TERMS52, playerUnits: [],
    generators: { units: [1, 2, 3], tiers: ['basic', 'appl', 'deep'] }
  };

  /* ============================================================
     생성기 디스패치
     ============================================================ */
  var POOLS = {
    1: { easy: S1_EASY, hard: S1_HARD, deep: S1_DEEP },
    2: { easy: S2_EASY, hard: S2_HARD, deep: S2_DEEP },
    3: { easy: S3_EASY, hard: S3_HARD, deep: S3_DEEP }
  };
  var STORY_DEFS = { 1: S1_STORY, 2: S2_STORY, 3: S3_STORY };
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
    id: '5-2', unitCount: 3, unitsMeta: UNITS_META, concepts: CONCEPTS52, terms: TERMS52,
    labels: CONCEPT_LABELS, unitTitles: UNIT_TITLES,
    gen: gen, deep: deep, story: story, genTemplate: genTemplate,
    templates: TEMPLATES.map(function (t) { return { id: t.id, unit: t.unit, tier: t.tier }; }),
    pools: POOLS, storyDefs: STORY_DEFS, diag: S52_DIAG, easy: S52_EASY
  };
})();
