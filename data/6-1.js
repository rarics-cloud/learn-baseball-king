/* ============================================================
   학습야구왕 data/6-1.js — 6학년 1학기 (OPEN · 1~3단원)
   1단원 분수의 나눗셈 · 2단원 각기둥과 각뿔 · 3단원 소수의 나눗셈
   (4~6단원은 로비 지도에 '준비 중' 자리만 표시)
   - window.EAGLES_SEMESTERS['6-1'] : 학기 메타 · 단원 · 용어(단어 비밀해독집)
   - window.EAGLES_61 : 문제 생성기(gen/deep/story/genTemplate) + 인터랙티브 개념 카드(concepts)
                        + 오답 진단(diag) + 쉬운 풀이(easy)  ← v5.9.0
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
  function lcmN(a, b) { return a * b / (gcdN(a, b) || 1); }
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
  function fracTxtOf(rn, rd) { if (rd === 1) return String(rn); return rn + '/' + rd; }
  function fracHOf(rn, rd) { if (rd === 1) return String(rn); return fracHTML(rn, rd, 'md'); }
  /* 정답 분수 옵션 — 약분해서 표시 (1/1 이 되면 숫자로) */
  function fOpt(n, d) {
    var r = reduceFrac(n, d);
    if (r.d === 1) return { h: String(r.n), txt: String(r.n), rn: r.n, rd: 1, isInt: true };
    return { h: fracHTML(r.n, r.d, 'md'), txt: r.n + '/' + r.d, rn: r.n, rd: r.d };
  }
  /* 오답 분수 옵션 — 약분된 표시 + 구체적 오답 진단(why) / 힌트(tip) */
  function fW(n, d, why, tip) {
    var r = reduceFrac(n, d);
    return { h: fracHOf(r.n, r.d), txt: fracTxtOf(r.n, r.d), why: why, tip: tip || '' };
  }
  function fWTxt(n, d) { var r = reduceFrac(n, d); return fracTxtOf(r.n, r.d); }
  /* 분수 텍스트 → {n, d} */
  function parseFrac(t) {
    var s = String(t == null ? '' : t).trim();
    var m = s.match(/^(\d+)\s+(\d+)\/(\d+)$/);
    if (m) return { n: Number(m[1]) * Number(m[3]) + Number(m[2]), d: Number(m[3]) };
    m = s.match(/^(\d+)\/(\d+)$/);
    if (m) return { n: Number(m[1]), d: Number(m[2]) };
    m = s.match(/^(\d+)$/);
    if (m) return { n: Number(m[1]), d: 1 };
    return null;
  }
  function parseDec(t) {
    var s = String(t == null ? '' : t).trim().replace(/,/g, '');
    if (!/^\d+(?:\.\d+)?$/.test(s)) return null;
    var k = s.indexOf('.') >= 0 ? s.length - s.indexOf('.') - 1 : 0;
    return { v: Number(s), k: k, s: s };
  }

  /* ---------- 소수 표기 (정수 스케일 연산 → 부동소수 오차 없음) ---------- */
  function decStr(q, k) {
    /* q: 10^k 을 곱한 정수 */
    var neg = q < 0; if (neg) q = -q;
    var s = String(Math.round(q));
    if (k <= 0) return (neg ? '-' : '') + s;
    while (s.length <= k) s = '0' + s;
    var out = s.slice(0, s.length - k) + '.' + s.slice(s.length - k);
    out = out.replace(/0+$/, '').replace(/\.$/, '');
    return (neg ? '-' : '') + out;
  }
  function d1(q) { return decStr(q, 1); }
  function d2(q) { return decStr(q, 2); }
  function d3(q) { return decStr(q, 3); }
  /* 소수 텍스트 → 10^k 스케일 정수 (k 자리 고정) */
  function decScaled(t, k) {
    var p = parseDec(t); if (!p) return null;
    return Math.round(p.v * Math.pow(10, k));
  }

  /* ---------- 보기 옵션 빌더 ---------- */
  function nOpt(v, unit) { var s = fmtNum(v) + (unit || ''); return { h: s, txt: s }; }
  function nW(v, unit, why, tip) { var s = fmtNum(v) + (unit || ''); return { h: s, txt: s, why: why, tip: tip || '' }; }
  function sOpt(v, unit) { var s = String(v) + (unit || ''); return { h: s, txt: s }; }
  function sW(v, unit, why, tip) { var s = String(v) + (unit || ''); return { h: s, txt: s, why: why, tip: tip || '' }; }
  function tOpt(html, txt) { return { h: html, txt: String(txt) }; }
  function tW(html, txt, why, tip) { return { h: html, txt: String(txt), why: why, tip: tip || '' }; }

  /* ---------- question builder (4 options, exactly 1 ok) ----------
     wrongs 항목에 why/tip 을 넣으면 EaglesDiag.card 가 그대로 구체적 오답 진단을 보여 준다 */
  function mkQ(unit, qHtml, correct, wrongs, solHtml, vis, meta) {
    var seenT = {}, seenH = {}, out = [];
    function add(o) {
      if (!o) return false;
      var t = String(o.txt), h = String(o.h);
      if (seenT[t] || seenH[h]) return false;
      seenT[t] = 1; seenH[h] = 1;
      out.push({ h: h, txt: t, ok: !!o.ok, why: o.why || '', tip: o.tip || '' });
      return true;
    }
    add({ h: correct.h, txt: correct.txt, ok: true });
    for (var i = 0; i < wrongs.length && out.length < 4; i++) {
      if (!wrongs[i]) continue;
      add(wrongs[i]);
    }
    if (out.length < 4) throw new Error('EAGLES_61: 보기 4개를 만들지 못했습니다 — ' + correct.txt);
    var shuffled = shuf(out);
    var ansIdx = 0; for (var k = 0; k < shuffled.length; k++) if (shuffled[k].ok) { ansIdx = k; break; }
    var ans = shuffled[ansIdx];
    var q = { unit: unit, q: qHtml, opts: shuffled, ansIdx: ansIdx, ansHtml: ans.h, ansText: ans.txt, sol: solHtml, vis: vis || '' };
    q.meta = meta || {};
    return q;
  }

  /* ---------- 초등 눈높이 조사(을/를·은/는 등) ---------- */
  var _BAT10 = { '0': true, '1': true, '2': false, '3': true, '4': false, '5': false, '6': true, '7': true, '8': true, '9': false };
  function hasBatchim(v) {
    var s = String(v == null ? '' : v).trim(); if (!s) return false;
    var i = s.length - 1;
    while (i > 0 && '()[]{}²°%'.indexOf(s[i]) >= 0) i--;
    var ch = s[i], code = ch.charCodeAt(0);
    if (code >= 0xAC00 && code <= 0xD7A3) return (code - 0xAC00) % 28 !== 0;
    if (ch >= '0' && ch <= '9') return _BAT10[ch];
    return false;
  }
  function josa(v, pair) { var p = String(pair || '').split('/'); return p.length < 2 ? '' : (hasBatchim(v) ? p[0] : p[1]); }

  /* ============================================================
     SVG 도형 빌더 — 라벨은 언제나 도형 '바깥'에, viewBox 는 라벨 폭까지 계산 (v5.8.7 기준)
     ============================================================ */
  function tw(t, fs) {
    /* 라벨 글자 폭 어림(한글 1em · 숫자/영문 0.64em · 공백/쉼표/마침표 0.32em) */
    t = String(t); var n = 0;
    for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); n += (c === 32 || c === 44 || c === 46) ? 0.32 : (c >= 0x3131 ? 1.0 : 0.64); }
    return n * fs + 4;
  }
  var POLY_NAMES = { 3: '삼각', 4: '사각', 5: '오각', 6: '육각', 7: '칠각', 8: '팔각', 9: '구각', 10: '십각' };
  function polyName(n) { return POLY_NAMES[n] || (n + '각'); }
  function shapeName(kind, n) { return polyName(n) + (kind === 'pyramid' ? '뿔' : '기둥'); }

  /* 공통: 베이스 다각형 꼭짓점 (로컬 좌표, 중심 0,0 · 앞쪽이 +y) */
  function basePts(n, R, ry) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = (90 + i * 360 / n) * Math.PI / 180;
      pts.push({ x: R * Math.cos(a), y: ry * Math.sin(a), back: Math.sin(a) < -0.01 });
    }
    return pts;
  }
  function svgShapeWrap(body, VW, VH, aria) {
    return '<svg class="r4-svg s52-svg s61-shape" viewBox="0 0 ' + VW + ' ' + VH + '" role="img" aria-label="' + esc(aria) + '">' + body + '</svg>';
  }

  /* n각기둥 겨냥도 — opt: { hl:'base'|'side'|'edge'|'vertex'|'top'|'', labels:{top,bottom,side}, R, H, fs, colors } */
  function prismSVG(n, opt) {
    opt = opt || {};
    var R = opt.R || 46, H = opt.H || 78, ry = R * 0.42;
    var fs = opt.fs || 13;
    var low = basePts(n, R, ry);
    var top = low.map(function (p) { return { x: p.x, y: p.y - H, back: p.back }; });
    var minX = -R, maxX = R, minY = -H - ry, maxY = ry;
    var L = opt.labels || {};
    var padL = 10, padR = 10, padT = 10, padB = 10;
    if (L.top) padT = 8 + fs + 8;
    if (L.bottom) padB = 8 + fs + 10;
    if (L.side) padR = 12 + tw(L.side, fs) + 4;
    var VW = Math.round((maxX - minX) + padL + padR);
    var VH = Math.round((maxY - minY) + padT + padB);
    var ox = padL - minX, oy = padT - minY;
    function X(p) { return p.x + ox; }
    function Y(p) { return p.y + oy; }
    function pt(p) { return X(p).toFixed(1) + ',' + Y(p).toFixed(1); }
    var hl = opt.hl || '';
    var sideMode = hl === 'side';
    var cBase = hl === 'base' || hl === 'top' ? '#fdba74' : '#bae6fd';
    var cBaseS = hl === 'base' || hl === 'top' ? '#c2410c' : '#1e3a8a';
    var cSideA = sideMode ? '#fb923c' : '#e0f2fe';
    var cSideB = sideMode ? '#fdba74' : '#cfe8fb';
    var s = '';
    /* 옆면 채우기 (뒤→앞 순서) */
    for (var i = 0; i < n; i++) {
      var j = (i + 1) % n;
      s += '<polygon points="' + pt(low[i]) + ' ' + pt(low[j]) + ' ' + pt(top[j]) + ' ' + pt(top[i]) + '" fill="' + (i % 2 ? cSideB : cSideA) + '"' + (sideMode ? ' fill-opacity="0.86"' : '') + ' stroke="none"/>';
    }
    /* 밑면(아래) + 윗면 — side 강조 땐 반투명이라 뒤쪽 옆면까지 비쳐 보임 */
    s += '<polygon points="' + low.map(pt).join(' ') + '" fill="' + cBase + '"' + (sideMode ? ' fill-opacity="0.45"' : '') + ' stroke="none"/>';
    s += '<polygon points="' + top.map(pt).join(' ') + '" fill="' + (hl === 'top' ? '#fb923c' : cBase) + '"' + (sideMode ? ' fill-opacity="0.45"' : '') + ' stroke="none"/>';
    /* v5.9.1 side 강조 — 옆면 n개 모두에 선명한 주황 테두리 (뒤쪽 옆면은 점선) */
    if (sideMode) {
      for (i = 0; i < n; i++) {
        j = (i + 1) % n;
        var hid = low[i].back || low[j].back;
        s += '<polygon points="' + pt(low[i]) + ' ' + pt(low[j]) + ' ' + pt(top[j]) + ' ' + pt(top[i]) + '" fill="none" stroke="#c2410c" stroke-width="2.6" stroke-linejoin="round"' + (hid ? ' stroke-dasharray="6 4"' : '') + '/>';
      }
    }
    /* 숨은 모서리 (뒤쪽) — 점선 */
    var sw = hl === 'edge' ? 3.6 : 2.4;
    var eCol = hl === 'edge' ? '#c2410c' : '#1e3a8a';
    var dCol = hl === 'edge' ? '#c2410c' : (sideMode ? '#9a3412' : '#94a3b8');
    for (i = 0; i < n; i++) {
      j = (i + 1) % n;
      if (low[i].back && low[j].back) s += '<line x1="' + X(low[i]).toFixed(1) + '" y1="' + Y(low[i]).toFixed(1) + '" x2="' + X(low[j]).toFixed(1) + '" y2="' + Y(low[j]).toFixed(1) + '" stroke="' + dCol + '" stroke-width="2" stroke-dasharray="5 4" stroke-linecap="round"/>';
    }
    for (i = 0; i < n; i++) if (low[i].back) s += '<line x1="' + X(low[i]).toFixed(1) + '" y1="' + Y(low[i]).toFixed(1) + '" x2="' + X(top[i]).toFixed(1) + '" y2="' + Y(top[i]).toFixed(1) + '" stroke="' + dCol + '" stroke-width="2" stroke-dasharray="5 4" stroke-linecap="round"/>';
    /* 보이는 모서리 */
    for (i = 0; i < n; i++) {
      j = (i + 1) % n;
      if (!(low[i].back && low[j].back)) s += '<line x1="' + X(low[i]).toFixed(1) + '" y1="' + Y(low[i]).toFixed(1) + '" x2="' + X(low[j]).toFixed(1) + '" y2="' + Y(low[j]).toFixed(1) + '" stroke="' + eCol + '" stroke-width="' + sw + '" stroke-linecap="round"/>';
      s += '<line x1="' + X(top[i]).toFixed(1) + '" y1="' + Y(top[i]).toFixed(1) + '" x2="' + X(top[j]).toFixed(1) + '" y2="' + Y(top[j]).toFixed(1) + '" stroke="' + (hl === 'edge' ? '#c2410c' : cBaseS) + '" stroke-width="' + sw + '" stroke-linecap="round"/>';
      if (!low[i].back) s += '<line x1="' + X(low[i]).toFixed(1) + '" y1="' + Y(low[i]).toFixed(1) + '" x2="' + X(top[i]).toFixed(1) + '" y2="' + Y(top[i]).toFixed(1) + '" stroke="' + eCol + '" stroke-width="' + sw + '" stroke-linecap="round"/>';
    }
    if (hl === 'vertex') {
      for (i = 0; i < n; i++) {
        s += '<circle cx="' + X(low[i]).toFixed(1) + '" cy="' + Y(low[i]).toFixed(1) + '" r="5" fill="#fde047" stroke="#b45309" stroke-width="2"/>';
        s += '<circle cx="' + X(top[i]).toFixed(1) + '" cy="' + Y(top[i]).toFixed(1) + '" r="5" fill="#fde047" stroke="#b45309" stroke-width="2"/>';
      }
    }
    /* 라벨 — 모두 도형 바깥 */
    if (L.top) s += '<text x="' + ox.toFixed(1) + '" y="' + (minY + oy - 8).toFixed(1) + '" font-size="' + fs + '" font-weight="900" fill="#075985" text-anchor="middle">' + esc(L.top) + '</text>';
    if (L.bottom) s += '<text x="' + ox.toFixed(1) + '" y="' + (maxY + oy + 8 + fs).toFixed(1) + '" font-size="' + fs + '" font-weight="900" fill="#9a3412" text-anchor="middle">' + esc(L.bottom) + '</text>';
    if (L.side) s += '<text x="' + (maxX + ox + 8).toFixed(1) + '" y="' + (((minY + maxY) / 2) + oy + fs * 0.36).toFixed(1) + '" font-size="' + fs + '" font-weight="900" fill="#1e40af" text-anchor="start">' + esc(L.side) + '</text>';
    return svgShapeWrap(s, VW, VH, opt.aria || (polyName(n) + '기둥'));
  }

  /* n각뿔 겨냥도 — opt: { hl:'base'|'side'|'edge'|'vertex'|'', labels:{top,bottom,side}, R, H, fs } */
  function pyramidSVG(n, opt) {
    opt = opt || {};
    var R = opt.R || 50, H = opt.H || 92, ry = R * 0.42;
    var fs = opt.fs || 13;
    var low = basePts(n, R, ry);
    var apex = { x: 0, y: -H };
    var minX = -R, maxX = R, minY = -H, maxY = ry;
    var L = opt.labels || {};
    var padL = 10, padR = 10, padT = 10, padB = 10;
    if (L.top) padT = 8 + fs + 8;
    if (L.bottom) padB = 8 + fs + 10;
    if (L.side) padR = 12 + tw(L.side, fs) + 4;
    var VW = Math.round((maxX - minX) + padL + padR);
    var VH = Math.round((maxY - minY) + padT + padB);
    var ox = padL - minX, oy = padT - minY;
    function X(p) { return p.x + ox; }
    function Y(p) { return p.y + oy; }
    function pt(p) { return X(p).toFixed(1) + ',' + Y(p).toFixed(1); }
    var hl = opt.hl || '';
    var cBase = hl === 'base' ? '#fdba74' : '#bae6fd';
    var cSideA = hl === 'side' ? '#fb923c' : '#e0f2fe';
    var cSideB = hl === 'side' ? '#fdba74' : '#cfe8fb';
    var s = '';
    for (var i = 0; i < n; i++) {
      var j = (i + 1) % n;
      s += '<polygon points="' + pt(low[i]) + ' ' + pt(low[j]) + ' ' + pt(apex) + '" fill="' + (i % 2 ? cSideB : cSideA) + '" stroke="none"/>';
    }
    s += '<polygon points="' + low.map(pt).join(' ') + '" fill="' + cBase + '" stroke="none"/>';
    var sw = hl === 'edge' ? 3.6 : 2.4;
    var eCol = hl === 'edge' ? '#c2410c' : '#1e3a8a';
    var dCol = hl === 'edge' ? '#c2410c' : '#94a3b8';
    /* 숨은 밑면 모서리 */
    for (i = 0; i < n; i++) {
      j = (i + 1) % n;
      if (low[i].back && low[j].back) s += '<line x1="' + X(low[i]).toFixed(1) + '" y1="' + Y(low[i]).toFixed(1) + '" x2="' + X(low[j]).toFixed(1) + '" y2="' + Y(low[j]).toFixed(1) + '" stroke="' + dCol + '" stroke-width="2" stroke-dasharray="5 4" stroke-linecap="round"/>';
    }
    /* 옆 모서리 (꼭대기 → 밑면 꼭짓점) */
    for (i = 0; i < n; i++) s += '<line x1="' + X(apex).toFixed(1) + '" y1="' + Y(apex).toFixed(1) + '" x2="' + X(low[i]).toFixed(1) + '" y2="' + Y(low[i]).toFixed(1) + '" stroke="' + eCol + '" stroke-width="' + sw + '" stroke-linecap="round"/>';
    /* 보이는 밑면 모서리 */
    for (i = 0; i < n; i++) {
      j = (i + 1) % n;
      if (!(low[i].back && low[j].back)) s += '<line x1="' + X(low[i]).toFixed(1) + '" y1="' + Y(low[i]).toFixed(1) + '" x2="' + X(low[j]).toFixed(1) + '" y2="' + Y(low[j]).toFixed(1) + '" stroke="' + eCol + '" stroke-width="' + sw + '" stroke-linecap="round"/>';
    }
    if (hl === 'vertex') {
      s += '<circle cx="' + X(apex).toFixed(1) + '" cy="' + Y(apex).toFixed(1) + '" r="5" fill="#fde047" stroke="#b45309" stroke-width="2"/>';
      for (i = 0; i < n; i++) s += '<circle cx="' + X(low[i]).toFixed(1) + '" cy="' + Y(low[i]).toFixed(1) + '" r="5" fill="#fde047" stroke="#b45309" stroke-width="2"/>';
    }
    if (L.top) s += '<text x="' + ox.toFixed(1) + '" y="' + (minY + oy - 8).toFixed(1) + '" font-size="' + fs + '" font-weight="900" fill="#075985" text-anchor="middle">' + esc(L.top) + '</text>';
    if (L.bottom) s += '<text x="' + ox.toFixed(1) + '" y="' + (maxY + oy + 8 + fs).toFixed(1) + '" font-size="' + fs + '" font-weight="900" fill="#9a3412" text-anchor="middle">' + esc(L.bottom) + '</text>';
    if (L.side) s += '<text x="' + (maxX + ox + 8).toFixed(1) + '" y="' + (((minY + maxY) / 2) + oy + fs * 0.36).toFixed(1) + '" font-size="' + fs + '" font-weight="900" fill="#1e40af" text-anchor="start">' + esc(L.side) + '</text>';
    return svgShapeWrap(s, VW, VH, opt.aria || (polyName(n) + '뿔'));
  }

  /* ---------- 전개도 SVG (라벨 없음 — HTML 범례 사용) ---------- */
  function netPrismSVG(n, opt) {
    opt = opt || {};
    var w = opt.w || 34, h = opt.h || 62;
    var R = w / (2 * Math.sin(Math.PI / n));
    var ap = w / (2 * Math.tan(Math.PI / n)); /* 중심에서 변까지 거리 */
    function ngPts(cx, cy, startDeg) {
      var out = [];
      for (var i = 0; i < n; i++) { var a = (startDeg + i * 360 / n) * Math.PI / 180; out.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); }
      return out;
    }
    var topP = ngPts(w / 2, -ap, 90 + 180 / n);      /* 윗변에 밑변(한 변)이 딱 붙는 n각형 */
    var botP = ngPts(w / 2, h + ap, -90 + 180 / n);  /* 아랫변에 한 변이 딱 붙는 n각형 */
    var all = topP.concat(botP, [[0, 0], [w * n, 0], [0, h], [w * n, h]]);
    var minX = Math.min.apply(null, all.map(function (p) { return p[0]; })), maxX = Math.max.apply(null, all.map(function (p) { return p[0]; }));
    var minY = Math.min.apply(null, all.map(function (p) { return p[1]; })), maxY = Math.max.apply(null, all.map(function (p) { return p[1]; }));
    var pad = 10;
    var VW = Math.round(maxX - minX + pad * 2), VH = Math.round(maxY - minY + pad * 2);
    var ox = pad - minX, oy = pad - minY;
    function ps(arr) { return arr.map(function (p) { return (ox + p[0]).toFixed(1) + ',' + (oy + p[1]).toFixed(1); }).join(' '); }
    var s = '';
    for (var i = 0; i < n; i++) s += '<rect x="' + (i * w + ox).toFixed(1) + '" y="' + (oy).toFixed(1) + '" width="' + w + '" height="' + h + '" fill="' + (i % 2 ? '#cfe8fb' : '#e0f2fe') + '" stroke="#1e3a8a" stroke-width="2.2"/>';
    s += '<polygon points="' + ps(topP) + '" fill="#fdba74" stroke="#c2410c" stroke-width="2.2"/>';
    s += '<polygon points="' + ps(botP) + '" fill="#fdba74" stroke="#c2410c" stroke-width="2.2"/>';
    return svgShapeWrap(s, VW, VH, '각기둥의 전개도');
  }
  function netPyramidSVG(n, opt) {
    opt = opt || {};
    var w = opt.w || 46, sl = opt.sl || 58;
    var R = w / (2 * Math.sin(Math.PI / n));
    var pts = [];
    for (var i = 0; i < n; i++) { var a = (-90 + i * 360 / n) * Math.PI / 180; pts.push([R * Math.cos(a), R * Math.sin(a)]); }
    var allX = pts.map(function (p) { return p[0]; }), allY = pts.map(function (p) { return p[1]; });
    var tris = [];
    for (i = 0; i < n; i++) {
      var p1 = pts[i], p2 = pts[(i + 1) % n];
      var mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
      var len = Math.sqrt(mx * mx + my * my) || 1;
      var ax = mx + (mx / len) * sl, ay = my + (my / len) * sl;
      tris.push([p1, p2, [ax, ay]]);
      allX.push(ax); allY.push(ay);
    }
    var minX = Math.min.apply(null, allX), maxX = Math.max.apply(null, allX), minY = Math.min.apply(null, allY), maxY = Math.max.apply(null, allY);
    var pad = 12;
    var VW = Math.round(maxX - minX + pad * 2), VH = Math.round(maxY - minY + pad * 2);
    var ox = pad - minX, oy = pad - minY;
    var s = '';
    tris.forEach(function (t, k) {
      var ps = [(ox + t[0][0]), (oy + t[0][1]), (ox + t[1][0]), (oy + t[1][1]), (ox + t[2][0]), (oy + t[2][1])];
      var str = ps[0].toFixed(1) + ',' + ps[1].toFixed(1) + ' ' + ps[2].toFixed(1) + ',' + ps[3].toFixed(1) + ' ' + ps[4].toFixed(1) + ',' + ps[5].toFixed(1);
      s += '<polygon points="' + str + '" fill="' + (k % 2 ? '#cfe8fb' : '#e0f2fe') + '" stroke="#1e3a8a" stroke-width="2.2"/>';
    });
    s += '<polygon points="' + pts.map(function (p) { return (ox + p[0]).toFixed(1) + ',' + (oy + p[1]).toFixed(1); }).join(' ') + '" fill="#fdba74" stroke="#c2410c" stroke-width="2.2"/>';
    return svgShapeWrap(s, VW, VH, '각뿔의 전개도');
  }

  /* 분수 막대 HTML (전체 = 1) — 6-1 개념 카드 · 쉬운 풀이 공용 */
  function barsHTML(n, d, opt) {
    opt = opt || {};
    var cls = opt.cls || 's61-bar';
    var full = opt.full || 1; /* 1 이상이면 몇 덩어리 */
    var h = '';
    var per = Math.max(1, Math.ceil(n / d));
    for (var k = 0; k < per; k++) {
      var c = Math.min(d, n - k * d);
      h += '<span class="' + cls + '"><i class="' + (opt.color || 'on') + '" style="flex:' + c + '"></i><i style="flex:' + (d - c) + '"></i></span>';
    }
    return '<span class="s61-bars">' + h + '</span>';
  }

  /* ---------- 🔗 5-2 2단원 개념③(분수의 곱셈 · 방법 A/B)으로 바로 점프 (v5.9.1) ---------- */
  function s61Jump52c3() {
    try {
      var ES = window.EaglesSeason, V = window.__eagles && window.__eagles.v53;
      if (!ES || !V || !window.EAGLES_52) return;
      var prev = ES.active();
      if (prev !== '5-2') ES.set('5-2');
      try { SFX.swoosh(); } catch (e) {}
      V.openConcept('s2', 2);
      var ov = document.getElementById('concept-overlay');
      if (ov && typeof MutationObserver !== 'undefined') {
        var mo = new MutationObserver(function () {
          if (ov.hidden) { mo.disconnect(); if (prev && prev !== '5-2' && ES.active() === '5-2') ES.set(prev); }
        });
        mo.observe(ov, { attributes: true, attributeFilter: ['hidden'] });
      }
    } catch (e) {}
  }

  /* ============================================================
     UNIT 1 — 분수의 나눗셈
     루키(easy) · 프로(hard) · 레전드(deep) · 📝 문장제(story)
     ============================================================ */

  /* ---------- 1-루키 ① : (분수)÷(자연수) — 분자가 나누어떨어질 때 ---------- */
  function x1_exactCombos() {
    /* 입력 분수 a/b 는 언제나 기약분수(gcd(a,b)=1), a = k*n 으로 나누어떨어짐 */
    var out = [];
    [5, 7, 8, 9, 10].forEach(function (b) {
      [2, 3].forEach(function (n) {
        for (var k = 1; k <= 3; k++) { var a = k * n; if (a < b && gcdN(a, b) === 1) out.push([a, b, n, k]); }
      });
    });
    return out;
  }
  function x1_divExact() {
    var cb = pick(x1_exactCombos());
    var a = cb[0], b = cb[1], n = cb[2], k = cb[3];
    var r = reduceFrac(k, b);
    var ans = fOpt(k, b);
    var q = '분수를 자연수로 나누어 보세요.<br><span class="s61-eq">' + fracHTML(a, b) + ' <b>÷ ' + n + '</b> = ?</span> ' + REQ;
    var sol = solStep('① 분자를 자연수로 나누기', fracHTML(a, b) + '에서 분자 ' + a + josa(a, '은/는') + ' <b>' + n + '으로 나누어떨어져요</b>: ' + a + ' ÷ ' + n + ' = ' + k);
    sol += solStep('② 분모는 그대로', '조각의 수(분모) ' + b + josa(b, '은/는') + ' 바뀌지 않아요.');
    sol += solStep('③ 몫 쓰기', '→ ' + ans.h + (r.g > 1 ? ' (' + k + '/' + b + '을 ' + r.g + '으로 약분)' : ''));
    sol += '<div class="sol-why">💡 ' + fracHTML(a, b) + '을 ' + n + '묶음으로 똑같이 나누면, ' + b + '칸 중 ' + k + '칸을 가지는 것과 같아요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 분모에 ' + n + '을 곱하는 게 아니라, <b>나누어떨어지는 분자만</b> ' + n + '으로 나눠요!</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + '</div>';
    var vis = '<div class="s61-qbars">' + barsHTML(a, b) + '<div class="s61-qbar-cap">' + fracHTML(a, b) + ' → ' + n + '묶음으로 나누면 한 묶음은 ' + fracHTML(k, b) + '</div></div>';
    var wrongs = [
      fW(a, b + n, '분모에 ' + n + '을 곱하지 않고 더했어요.', '분모 ' + b + '은 그대로! 분자 ' + a + '만 ' + n + '으로 나눠요.'),
      fW(a * n, b, '나눗셈인데 분자에 ' + n + '을 곱했어요.', '분자 ' + a + ' ÷ ' + n + ' = ' + k + ' → 분모는 ' + b + ' 그대로!'),
      fW(b, k, '분자와 분모를 거꾸로 썼어요.', '몫의 분자는 ' + a + ' ÷ ' + n + ' = ' + k + ', 분모는 ' + b + '예요.'),
      fW(a - n, b, '나눗셈을 뺄셈으로 착각해서 분자에서 ' + n + '을 뺐어요.', a + ' ÷ ' + n + ' = ' + k + '이에요.'),
      fW(k + 1, b, '분자를 하나 더 크게 나눴어요.', a + ' ÷ ' + n + ' = ' + k + '이에요.')
    ];
    return mkQ(1, q, ans, wrongs, sol, vis, { kind: 'x1_divExact', a: a, b: b, n: n, k: k, rn: r.n, rd: r.d });
  }

  /* ---------- 1-루키 ② : (분수)÷(자연수) — 분자가 나누어떨어지지 않을 때 (× 1/n) ---------- */
  function x1_notExactCombos() {
    var out = [];
    [4, 5, 6, 7, 8, 9].forEach(function (b) {
      for (var a = 2; a < b; a++) for (var n = 2; n <= 3; n++) {
        if (a % n === 0) continue;
        if (gcdN(a, b) !== 1) continue;
        var r = reduceFrac(a, b * n);
        if (r.d >= 2 && r.n < r.d) out.push([a, b, n]);
      }
    });
    return out;
  }
  function x1_fracDivNotExact() {
    var cb = pick(x1_notExactCombos());
    var a = cb[0], b = cb[1], n = cb[2];
    var r = reduceFrac(a, b * n);
    var ans = fOpt(a, b * n);
    var q = '분자가 ' + n + '으로 나누어떨어지지 않아요. 곱셈으로 바꿔서 계산해 보세요.<br><span class="s61-eq">' + fracHTML(a, b) + ' <b>÷ ' + n + '</b> = ' + fracHTML(a, b) + ' <b>×</b> ' + fracHTML(1, n) + ' = ?</span> ' + REQ;
    var sol = solStep('① ÷ ' + n + '을 곱셈으로', fracHTML(a, b) + ' ÷ ' + n + ' = ' + fracHTML(a, b) + ' × ' + fracHTML(1, n) + ' (' + n + '등분 중 1조각!)');
    sol += solStep('② 분자끼리 · 분모끼리 곱하기', '(' + a + ' × 1) / (' + b + ' × ' + n + ') = ' + fracHTML(a, b * n));
    sol += solStep('③ 약분하기', r.g > 1 ? fracHTML(a, b * n) + ' = ' + ans.h + ' (' + r.g + '으로 약분)' : fracHTML(a, b * n) + '는 이미 기약분수예요 → ' + ans.h);
    sol += '<div class="sol-why">💡 ' + fracHTML(a, b) + '을 ' + n + '조각으로 똑같이 나누면 조각이 ' + n + '배 더 잘게 쪼개져요. 그래서 분모에 ' + n + '을 곱해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ÷ ' + n + '은 × ' + n + '이 아니라 <b>× ' + fracHTML(1, n) + '</b>! 분모에 ' + n + '을 곱해요.</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + '</div>';
    var vis = '<div class="s61-qbars">' + barsHTML(a, b) + '<div class="s61-qbar-cap">한 조각을 ' + n + '등분 → 전체가 ' + (b * n) + '칸, 색칠은 ' + a + '칸 → ' + fracHTML(a, b * n) + (r.g > 1 ? ' = ' + ans.h : '') + '</div></div>';
    var wrongs = [
      fW(a * n, b, '× 1/' + n + ' 대신 × ' + n + '을 해서 분자에 ' + n + '을 곱했어요.', '÷ ' + n + ' = × ' + fracHTML(1, n) + ': 분모에 ' + n + '을 곱해요.'),
      fW(a, b + n, '분모에 ' + n + '을 곱하지 않고 더했어요.', '분모는 ' + b + ' × ' + n + ' = ' + (b * n) + '이 돼요.'),
      a > n ? fW(Math.floor(a / n), b, '분자가 나누어떨어지지 않는데 나눈 몫만 분자로 썼어요(나머지를 버렸어요).', '나누어떨어지지 않으면 × ' + fracHTML(1, n) + '로 바꿔 분모에 ' + n + '을 곱해요 → ' + fracHTML(a, b * n) + (r.g > 1 ? ' = ' + ans.h : '')) : fW(a - 1, b * n, '분자가 하나 모자라요 — 한 칸을 덜 셌어요.', '색칠한 ' + a + '칸 그대로예요.'),
      fW(a, b, '나누기를 하지 않고 분수를 그대로 두었어요.', '÷ ' + n + '은 × ' + fracHTML(1, n) + '! 분모가 ' + (b * n) + '이 돼요.')
    ];
    return mkQ(1, q, ans, wrongs, sol, vis, { kind: 'x1_fracDivNotExact', a: a, b: b, n: n, g: r.g, rn: r.n, rd: r.d });
  }

  /* ---------- 1-루키 ③ : (자연수)÷(자연수) 몫을 분수로 ---------- */
  function x1_natDivNat() {
    var c, d, r, guard = 0;
    do { d = pick([4, 5, 6, 7, 8, 9, 10]); c = rnd(1, d - 1); r = reduceFrac(c, d); guard++; } while (r.d < 2 && guard < 40);
    if (r.d < 2) { c = 3; d = 5; r = reduceFrac(c, d); }
    var ans = fOpt(c, d);
    var q = '<b>' + c + ' ÷ ' + d + '</b>의 몫을 분수로 나타내세요. ' + REQ;
    var sol = solStep('① 나누는 방법', c + ' ÷ ' + d + '는 ' + c + '을 ' + d + '등분한 것 중 1조각이에요. → ' + fracHTML(c, d));
    sol += solStep('② 몫 쓰기', '몫의 분자 = 나누어지는 수 ' + c + ', 몫의 분모 = 나누는 수 ' + d + ' → ' + fracHTML(c, d));
    if (r.g > 1) sol += solStep('③ 약분하기', fracHTML(c, d) + ' = ' + ans.h + ' (' + r.g + '으로 약분)');
    sol += '<div class="sol-why">💡 (자연수) ÷ (자연수)의 몫은 <b>나누어지는 수가 분자, 나누는 수가 분모</b>인 분수로 쓸 수 있어요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 나누는 수를 분자로 쓰지 않도록! 위(분자)가 ' + c + ', 아래(분모)가 ' + d + '예요.</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + '</div>';
    var wrongs = [
      fW(d, c, '나누어지는 수와 나누는 수의 자리를 바꿨어요.', '몫의 분자는 나누어지는 수 ' + c + ', 분모는 나누는 수 ' + d + '예요.'),
      c > 1 ? fW(c - 1, d, '분자를 하나 덜 셌어요.', c + ' ÷ ' + d + ' = ' + ans.h) : null,
      fW(c + d, d, '몫에 1을 더 크게 쟀어요.', '몫은 1보다 작아요: ' + c + ' ÷ ' + d + ' = ' + ans.h),
      fW(c, d + 1, '나누는 수를 하나 더 크게 잡았어요.', '나누는 수가 ' + d + '이니까 분모는 ' + d + '이에요.'),
      fW(c, d + c, '분모에 나누어지는 수를 더했어요.', '몫의 분모는 나누는 수 ' + d + ' 그대로예요.')
    ];
    return mkQ(1, q, ans, wrongs, sol, '', { kind: 'x1_natDivNat', c: c, d: d, rn: r.n, rd: r.d, g: r.g });
  }

  /* ---------- 1-루키 ④ : ÷n → × 1/n 식 찾기 ---------- */
  function x1_mulReciprocal() {
    var b = pick([5, 6, 7, 8]), n = pick([2, 3, 4, 5]);
    var a = pick([1, 2, 3, 4, 5].filter(function (x) { return x < b && gcdN(x, b) === 1; }));
    var fx = fracHTML(a, b, 'sm');
    var q = '분수를 자연수로 나눌 때, 곱셈으로 바꾸면 어떻게 될까요?<br><span class="s61-eq">' + fracHTML(a, b) + ' <b>÷ ' + n + '</b> 와 <b>같은 것</b>은?</span>';
    var correct = tOpt(fx + ' × ' + fracHTML(1, n, 'sm'), a + '/' + b + ' × 1/' + n);
    var wrongs = [
      tW(fx + ' × ' + n, a + '/' + b + ' × ' + n, '÷ ' + n + '을 × ' + n + '으로 바꿨어요.', '÷ n은 n을 곱하는 게 아니라 <b>1/n을 곱하는</b> 것이에요.'),
      tW(fracHTML(b, a, 'sm') + ' × ' + fracHTML(1, n, 'sm'), b + '/' + a + ' × 1/' + n, '분수를 뒤집어(역수) 버렸어요.', '바꾸는 건 ÷ ' + n + ' → × 1/' + n + '뿐! ' + a + '/' + b + '는 그대로예요.'),
      tW(fx + ' ÷ ' + fracHTML(1, n, 'sm'), a + '/' + b + ' ÷ 1/' + n, '나누기를 그대로 두고 1/' + n + '로 나누었어요.', '나눗셈 기호(÷)를 곱셈 기호(×)로 바꾸고 뒤의 수를 1/' + n + '로!'),
      tW(fx + ' × ' + fracHTML(n, 1, 'sm'), a + '/' + b + ' × ' + n + '/1', '× ' + n + '/1은 × ' + n + '과 같아요 — 곱하는 수가 틀렸어요.', '÷ ' + n + ' = × 1/' + n + ' 이에요.')
    ];
    var sol = solStep('① ÷를 ×로 바꿔요', '분수 ÷ 자연수 = 분수 × (1/자연수)');
    sol += solStep('② 왜 1/' + n + '일까?', '자연수 ' + n + '으로 나누는 것은 ' + n + '등분 중 1조각, 즉 <b>' + fracHTML(1, n) + '배</b>와 같아요.');
    sol += solStep('③ 식 쓰기', fracHTML(a, b) + ' ÷ ' + n + ' = ' + fracHTML(a, b) + ' × ' + fracHTML(1, n) + ' → ' + fracHTML(a, b) + ' × ' + fracHTML(1, n) + ' = ' + fWTxt(a, b * n));
    sol += '<div class="sol-why">💡 나눗셈은 <b>곱하는 수를 1/n로 바꾸는 것</b>과 같아요. ' + a + '/' + b + ' ÷ ' + n + ' = ' + a + '/' + b + ' × 1/' + n + '.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ÷ ' + n + '을 × ' + n + '으로 바꾸면 몫이 ' + n + '배나 커져 버려요!</div>';
    sol += '<div class="sol-final">정답: ' + correct.h + '</div>';
    return mkQ(1, q, correct, wrongs, sol, '', { kind: 'x1_mulReciprocal', a: a, b: b, n: n });
  }

  /* ---------- 1-루키 ⑤ : (분수)÷(자연수) 똑같이 나누기 문장제 (exact) ---------- */
  function x1_shareEasy() {
    /* 단위분수 ÷ 자연수: 1/b ÷ n = 1/(b×n) — ÷n = ×1/n 의 가장 단순한 형태 */
    var b = pick([2, 3, 4, 5, 6]), n = pick([2, 3, 4, 5]);
    if (n === b) n = n === 5 ? 4 : n + 1;
    var p = b * n;
    var ans = fOpt(1, p);
    var q = '단위분수를 자연수로 나누어 보세요.<br><span class="s61-eq">' + fracHTML(1, b) + ' <b>÷ ' + n + '</b> = ?</span> ' + REQ;
    var sol = solStep('① ÷ ' + n + '을 곱셈으로', fracHTML(1, b) + ' ÷ ' + n + ' = ' + fracHTML(1, b) + ' × ' + fracHTML(1, n));
    sol += solStep('② 분모끼리 곱하기', '분자는 1 × 1 = 1, 분모는 ' + b + ' × ' + n + ' = ' + p + ' → <b>' + ans.h + '</b>');
    sol += '<div class="sol-why">💡 <b>1/' + b + '</b> 한 조각을 ' + n + '등분하면 조각이 ' + n + '배 더 작아져요: 전체가 ' + b + ' × ' + n + ' = ' + p + '칸! </div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 분모를 ' + b + ' + ' + n + ' = ' + (b + n) + '(으)로 더하지 말고 <b>곱해요</b>!</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + '</div>';
    var vis = '<div class="s61-qbars">' + barsHTML(1, p) + '<div class="s61-qbar-cap">' + fracHTML(1, b) + ' 한 칸을 ' + n + '등분 → 전체 ' + p + '칸 중 1칸 = ' + fracHTML(1, p) + '</div></div>';
    var wrongs = [
      fW(1, b + n, '분모에 ' + n + '을 곱하지 않고 더했어요.', '÷ ' + n + '은 × ' + fracHTML(1, n) + ' → 분모를 ' + n + '배로!'),
      fW(n, b, '÷ ' + n + '을 × ' + n + '으로 착각해 분자에 ' + n + '을 곱했어요.', fracHTML(1, b) + ' × ' + fracHTML(1, n) + ' → 분모끼리 곱해요.'),
      fW(1, b, '나누지 않고 ' + fracHTML(1, b) + ' 그대로 두었어요.', n + '등분한 1조각은 ' + fracHTML(1, b * n) + '이에요.'),
      fW(b, n, '분자와 분모를 바꿔 썼어요.', '분자는 1 × 1 = 1, 분모는 ' + b + ' × ' + n + ' = ' + p + '이에요.'),
      fW(1, p + 1, '분모를 하나 크게 곱했어요.', b + ' × ' + n + ' = ' + p + '예요.')
    ];
    return mkQ(1, q, ans, wrongs, sol, vis, { kind: 'x1_shareEasy', b: b, n: n, p: p, rn: 1, rd: p, g: 1 });
  }

  /* ---------- 1-프로 ① : (대분수)÷(자연수) ---------- */
  function x1_mixedDivN() {
    var w, a, b, n, impN, r, guard = 0;
    do {
      w = rnd(1, 2); b = pick([3, 4, 5, 6]); a = rnd(1, b - 1); n = pick([2, 3, 4, 5]);
      impN = w * b + a; r = reduceFrac(impN, b * n); guard++;
    } while ((r.d < 2 || r.n >= r.d || gcdN(a, b) !== 1) && guard < 200);
    if (r.d < 2 || r.n >= r.d) { w = 1; a = 1; b = 2; n = 3; impN = 3; r = reduceFrac(3, 6); }
    var ans = fOpt(impN, b * n);
    var q = '대분수를 자연수로 나누어 보세요.<br><span class="s61-eq">' + mixedHTML(w, a, b) + ' <b>÷ ' + n + '</b> = ?</span> ' + REQ;
    var sol = solStep('① 대분수 → 가분수', mixedHTML(w, a, b) + ' = ' + fracHTML(impN, b) + ' (' + w + ' × ' + b + ' + ' + a + ' = ' + impN + ')');
    sol += solStep('② × ' + fracHTML(1, n) + '로 바꾸기', fracHTML(impN, b) + ' × ' + fracHTML(1, n) + ' = ' + fracHTML(impN, b * n));
    sol += solStep('③ 약분하기', r.g > 1 ? fracHTML(impN, b * n) + ' = ' + ans.h + ' (' + r.g + '으로 약분)' : fracHTML(impN, b * n) + ' → ' + ans.h);
    sol += '<div class="sol-why">💡 대분수는 <b>가분수로 바꾼 뒤</b> 분모에 자연수를 곱해요. 정수 부분과 분수 부분을 따로 나누면 안 돼요!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + w + '은 그대로 두고 ' + fracHTML(a, b) + '만 나누면 안 돼요! 전체를 가분수 ' + fracHTML(impN, b) + '로!</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + '</div>';
    var wrongs = [
      fW(w * b * n + a, b * n, '정수 부분 ' + w + '은 그대로 두고 분수 부분만 ' + n + '으로 나눴어요!', '대분수를 가분수 ' + fracHTML(impN, b) + '로 바꾼 뒤 전체를 ' + n + '으로 나눠요 → ' + ans.h),
      fW(impN * n, b, '÷ ' + n + '을 × ' + n + '으로 바꿔 분자에 곱했어요.', '÷ ' + n + ' = × ' + fracHTML(1, n) + ': 분모 ' + b + '에 ' + n + '을 곱해요 → ' + ans.h),
      fW(w + a, b * n, '대분수를 가분수로 바꿀 때 정수 ' + w + '에 분모 ' + b + '를 곱하지 않고 분자와 더했어요(' + w + ' + ' + a + ' = ' + (w + a) + ').', '가분수 분자는 ' + w + ' × ' + b + ' + ' + a + ' = ' + impN + '이에요.'),
      fW(impN, b, '분모에 ' + n + '을 곱하지 않았어요.', '가분수 ' + fracHTML(impN, b) + '을 ' + n + '등분 → 분모는 ' + b + ' × ' + n + ' = ' + (b * n) + '이 돼요.'),
      fW(impN - 1, b * n, '가분수의 분자를 하나 작게 계산했어요.', impN + '을 ' + n + '으로 나눠요(× ' + fracHTML(1, n) + ').')
    ];
    return mkQ(1, q, ans, wrongs, sol, '', { kind: 'x1_mixedDivN', w: w, a: a, b: b, n: n, impN: impN, rn: r.n, rd: r.d, g: r.g });
  }

  /* ---------- 1-프로 ② : □ ÷ n = 분수 → □ 구하기 ---------- */
  function x1_blankCombos() {
    var out = [];
    [4, 5, 6, 7, 8, 9].forEach(function (b) {
      for (var a = 1; a < b; a++) { if (gcdN(a, b) !== 1) continue;
        [2, 3, 4].forEach(function (n) { var r = reduceFrac(a * n, b); if (r.d >= 2) out.push([a, b, n]); });
      }
    });
    return out;
  }
  function x1_blankDividend() {
    var cb = pick(x1_blankCombos());
    var a = cb[0], b = cb[1], n = cb[2];
    var r = reduceFrac(a * n, b);
    var ans = fOpt(a * n, b);
    var q = '어떤 수를 ' + n + '으로 나누었더니 ' + fracHTML(a, b) + '가 되었습니다. 어떤 수는 얼마일까요? ' + REQ;
    var sol = solStep('① 관계를 식으로', '□ ÷ ' + n + ' = ' + fracHTML(a, b));
    sol += solStep('② □ 구하기', '□ = ' + fracHTML(a, b) + ' × ' + n + ' (나눗셈의 반대는 곱셈!)');
    sol += solStep('③ 계산', '분자에 ' + n + '을 곱해요: (' + a + ' × ' + n + ') / ' + b + ' = ' + fracHTML(a * n, b) + (r.g > 1 ? ' = ' + ans.h + ' (' + r.g + '으로 약분)' : ''));
    sol += '<div class="sol-why">💡 □를 구하려면 나눗셈을 거꾸로! □ ÷ ' + n + ' = ' + fracHTML(a, b) + ' → □ = ' + fracHTML(a, b) + ' × ' + n + '.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: □를 구할 때는 다시 나누지 말고 <b>곱해요</b>. 분자에만 ' + n + '을 곱해요!</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + '</div>';
    var wrongs = [
      fW(a, b * n, '□를 구할 때 곱해야 하는데 또 나눠서 분모에 ' + n + '을 곱했어요.', '□ = ' + fracHTML(a, b) + ' × ' + n + ' — 분자에 ' + n + '을 곱해요!'),
      fW(a * n, b * n, '분자와 분모 모두에 ' + n + '을 곱했어요.', '분수 × 자연수는 분자에만 곱해요: ' + a + ' × ' + n + ' = ' + (a * n) + ', 분모 ' + b + ' 그대로!'),
      fW(a + n, b, '곱하지 않고 분자에 ' + n + '을 더했어요.', '× ' + n + '은 ' + n + '번 더하는 것 — 분자 ' + a + ' × ' + n + ' = ' + (a * n) + '!'),
      fW(a, b + n, '분모에 ' + n + '을 곱하지 않고 더했어요.', '분모는 ' + b + ' 그대로예요.'),
      fW(a * n + 1, b, '분자 곱셈이 한 칸 어긋났어요.', a + ' × ' + n + ' = ' + (a * n) + '이에요.')
    ];
    return mkQ(1, q, ans, wrongs, sol, '', { kind: 'x1_blankDividend', a: a, b: b, n: n, rn: r.n, rd: r.d, g: r.g });
  }

  /* ---------- 1-프로 ③ : 몫이 가장 큰 나눗셈 찾기 ---------- */
  function x1_compareDiv() {
    var b = pick([4, 5, 6, 7, 8]);
    var a = pick([1, 2, 3].filter(function (x) { return x < b && gcdN(x, b) === 1; }));
    var ns = shuf([2, 3, 4, 5, 6]).slice(0, 4);
    var minN = Math.min.apply(null, ns);
    var fx = fracHTML(a, b, 'sm');
    var q = '같은 분수를 서로 다른 자연수로 나누었습니다. <b>몫이 가장 큰</b> 것은 어느 것일까요?<br><span class="s61-eq">' + fracHTML(a, b) + '을 나누어요!</span>';
    var correct = tOpt(fx + ' ÷ ' + minN, a + '/' + b + ' ÷ ' + minN);
    var wrongs = ns.filter(function (n) { return n !== minN; }).map(function (n) {
      return tW(fx + ' ÷ ' + n, a + '/' + b + ' ÷ ' + n,
        n + '으로 나누면 몫은 ' + fWTxt(a, b * n) + ' — ÷' + minN + '의 몫 ' + fWTxt(a, b * minN) + '보다 작아요.',
        '나누어지는 수가 같을 때는 <b>나누는 수가 작을수록</b> 몫이 커져요!');
    });
    var sol = solStep('① 무엇이 같나요?', '나누어지는 수 ' + fracHTML(a, b) + '가 모두 같아요. 나누는 수만 다릅니다.');
    sol += solStep('② 몫을 비교해요', ns.slice().sort(function (x, y) { return x - y; }).map(function (n) { return '÷ ' + n + ' → ' + fWTxt(a, b * n); }).join(' · '));
    sol += solStep('③ 가장 큰 몫', '나누는 수가 가장 작은 <b>÷ ' + minN + '</b>의 몫이 ' + fWTxt(a, b * minN) + josa(fWTxt(a, b * minN), '으로/로') + ' 가장 커요.');
    sol += '<div class="sol-why">💡 똑같은 양을 <b>적은 수로</b> 나누면 한 몫이 커지고, <b>많은 수로</b> 나누면 한 몫이 작아져요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 나누는 수가 크다고 몫이 큰 게 아니에요! 나누는 수와 몫은 반대!</div>';
    sol += '<div class="sol-final">정답: ' + correct.h + '</div>';
    return mkQ(1, q, correct, wrongs, sol, '', { kind: 'x1_compareDiv', a: a, b: b, ns: ns, minN: minN });
  }

  /* ---------- 1-프로 ④ : (분수)÷자연수÷자연수 ---------- */
  function x1_twoStepDiv() {
    var a, b, n, m, r, mid, guard = 0;
    do {
      b = pick([4, 5, 6, 8, 9]); a = rnd(1, b - 1); n = pick([2, 3]); m = pick([2, 3, 4]);
      r = reduceFrac(a, b * n * m); mid = reduceFrac(a, b * n); guard++;
    } while ((r.d < 2 || gcdN(a, b) !== 1) && guard < 80);
    if (r.d < 2) { a = 1; b = 4; n = 2; m = 2; r = reduceFrac(a, b * n * m); mid = reduceFrac(a, b * n); }
    var ans = fOpt(a, b * n * m);
    var q = '차례대로 두 번 나누어 보세요.<br><span class="s61-eq">' + fracHTML(a, b) + ' <b>÷ ' + n + ' ÷ ' + m + '</b> = ?</span> ' + REQ;
    var sol = solStep('① 먼저 ÷ ' + n, fracHTML(a, b) + ' ÷ ' + n + ' = ' + fracHTML(a, b * n) + (mid.g > 1 ? ' = ' + fracHOf(mid.n, mid.d) : ''));
    sol += solStep('② 그다음 ÷ ' + m, '× ' + fracHTML(1, m) + ' → ' + fracHTML(a, b * n * m) + (r.g > 1 ? ' = ' + ans.h + ' (' + r.g + '으로 약분)' : ' → ' + ans.h));
    sol += '<div class="sol-why">💡 두 번 나누면 결국 분모에 ' + n + '과 ' + m + '을 차례로 곱하는 것과 같아요: ' + b + ' × ' + n + ' × ' + m + ' = ' + (b * n * m) + '.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ÷ ' + n + '은 분모에 ' + n + '을 곱하기! × ' + n + '으로 바꾸지 마세요.</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + '</div>';
    var wrongs = [
      fW(a, b + n + m, '분모에 나누는 수를 곱하지 않고 더했어요.', '분모는 ' + b + ' × ' + n + ' × ' + m + ' = ' + (b * n * m) + '이 돼요.'),
      fW(a * m, b * n, '두 번째 나눗셈(÷' + m + ')을 곱셈(×' + m + ')으로 바꿨어요.', '÷ ' + m + ' = × ' + fracHTML(1, m) + ' → 분모에 ' + m + '을 곱해요.'),
      fW(a, b * n, '첫 번째 나눗셈만 하고 멈췄어요.', '÷ ' + n + '을 한 뒤 ÷ ' + m + '도 해야 해요 → ' + ans.h),
      fW(a * n, b * m, '어느 쪽에 곱하고 나눌지 바꿨어요.', '÷ ' + n + ' → 분모에 ' + n + ', ÷ ' + m + ' → 분모에 ' + m + '을 곱해요.'),
      fW(a, b * n + m, '분모에 ' + n + '만 곱하고 ' + m + '은 더했어요.', '분모는 ' + b + ' × ' + n + ' × ' + m + ' = ' + (b * n * m) + '이에요.')
    ];
    return mkQ(1, q, ans, wrongs, sol, '', { kind: 'x1_twoStepDiv', a: a, b: b, n: n, m: m, rn: r.n, rd: r.d, g: r.g, midN: mid.n, midD: mid.d });
  }

  /* ---------- 1-프로 ⑤ : □ 안에 알맞은 나누는 수 ---------- */
  function x1_missingDivisorCombos() {
    var out = [];
    [4, 5, 6, 7, 8, 9].forEach(function (b) {
      for (var a = 1; a < b; a++) { if (gcdN(a, b) !== 1) continue;
        [2, 3, 4, 5].forEach(function (n) { if (gcdN(a, n) !== 1) return; var r = reduceFrac(a, b * n); if (r.d === b * n && r.n === a) out.push([a, b, n]); });
      }
    });
    return out;
  }
  function x1_missingDivisor() {
    var cb = pick(x1_missingDivisorCombos());
    var a = cb[0], b = cb[1], n = cb[2];
    var r = reduceFrac(a, b * n);
    var ans = nOpt(n);
    var q = '<span class="s61-eq">' + fracHTML(a, b) + ' <b>÷ □</b> = ' + fracHTML(r.n, r.d) + '</span> 일 때, □ 안에 알맞은 수는?';
    var sol = solStep('① 분모가 어떻게 변했나요?', '분모가 ' + b + '에서 ' + r.d + '(으)로 변했어요.');
    sol += solStep('② 분모의 변화로 □ 찾기', b + ' × □ = ' + r.d + ' → □ = ' + r.d + ' ÷ ' + b + ' = ' + n);
    sol += solStep('③ 확인', fracHTML(a, b) + ' ÷ ' + n + ' = ' + fracHTML(a, b * n) + ' = ' + fracHTML(r.n, r.d) + ' ✓');
    sol += '<div class="sol-why">💡 (분수) ÷ □ = (분수) × 1/□ → <b>분모에 □를 곱한 것</b>과 같아요. 분자가 그대로면 분모가 몇 배가 됐는지 보면 돼요!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 바뀐 분모 ' + r.d + '을 그대로 답으로 쓰면 안 돼요. ' + r.d + '은 ' + b + '의 몇 배인지(□배)를 구해요!</div>';
    sol += '<div class="sol-final">정답: ' + n + '</div>';
    var wrongs = [
      nW(n + 1, '', '□를 하나 크게 잡았어요.', b + ' × ' + n + ' = ' + (b * n) + ' — 분모가 ' + b + '에서 ' + (b * n) + '로 ' + n + '배가 됐어요.'),
      n > 2 ? nW(n - 1, '', '□를 하나 작게 잡았어요.', b + ' × ' + n + ' = ' + (b * n) + '이에요.') : nW(n + 2, '', '□를 두 개 크게 잡았어요.', b + ' × ' + n + ' = ' + (b * n) + '이에요.'),
      nW(r.d, '', '바뀐 분모 ' + r.d + '을 그대로 답으로 썼어요.', '분모는 ' + b + ' × □ = ' + r.d + ' → □ = ' + r.d + ' ÷ ' + b + ' = ' + n),
      nW(b, '', '원래 분모 ' + b + '을 그대로 답으로 썼어요.', '□는 분모에 곱한 수예요: ' + r.d + ' ÷ ' + b + ' = ' + n),
      nW(a, '', '분자 ' + a + '를 그대로 답으로 썼어요.', '분자는 그대로이고 분모만 ' + b + ' → ' + r.d + '(으)로 변했어요. □ = ' + n)
    ];
    return mkQ(1, q, ans, wrongs, sol, '', { kind: 'x1_missingDivisor', a: a, b: b, n: n, rn: r.n, rd: r.d });
  }

  /* ---------- 1-레전드 ① : (대분수)÷자연수÷자연수 ---------- */
  function x1_deepTwoDiv() {
    var w, a, b, n, m, impN, r, guard = 0;
    do {
      w = rnd(1, 2); b = pick([3, 4, 5, 6]); a = rnd(1, b - 1); n = pick([2, 3]); m = pick([2, 3, 4]);
      impN = w * b + a; r = reduceFrac(impN, b * n * m); guard++;
    } while ((r.d < 2 || r.n >= r.d || gcdN(a, b) !== 1) && guard < 200);
    if (r.d < 2 || r.n >= r.d) { w = 1; a = 1; b = 2; n = 2; m = 3; impN = 3; r = reduceFrac(3, 12); }
    var ans = fOpt(impN, b * n * m);
    var q = '대분수를 차례대로 두 번 나누어 보세요.<br><span class="s61-eq">' + mixedHTML(w, a, b) + ' <b>÷ ' + n + ' ÷ ' + m + '</b> = ?</span> ' + REQ;
    var sol = solStep('① 대분수 → 가분수', mixedHTML(w, a, b) + ' = ' + fracHTML(impN, b));
    sol += solStep('② ÷ ' + n + ' → × ' + fracHTML(1, n), fracHTML(impN, b) + ' × ' + fracHTML(1, n) + ' = ' + fracHTML(impN, b * n));
    sol += solStep('③ ÷ ' + m + ' → × ' + fracHTML(1, m), fracHTML(impN, b * n) + ' × ' + fracHTML(1, m) + ' = ' + fracHTML(impN, b * n * m) + (r.g > 1 ? ' = ' + ans.h + ' (' + r.g + '으로 약분)' : ' → ' + ans.h));
    sol += '<div class="sol-why">💡 대분수는 먼저 가분수로! 두 번 나누면 분모에 ' + n + '과 ' + m + '이 차례로 곱해져요: ' + b + ' × ' + n + ' × ' + m + ' = ' + (b * n * m) + '.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 정수 부분 ' + w + '을 그대로 두면 안 돼요. 가분수 ' + fracHTML(impN, b) + '로 바꿔서 전체를 나눠요!</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + '</div>';
    var wrongs = [
      fW(w * b * n * m + a, b * n * m, '정수 부분 ' + w + '은 그대로 두고 분수 부분만 ' + n + '과 ' + m + '으로 나눴어요!', '대분수를 가분수 ' + fracHTML(impN, b) + '로 바꾼 뒤 전체를 나눠요 → ' + ans.h),
      fW(impN * n * m, b, '나눗셈 두 번을 곱셈 두 번으로 바꿔 분자를 ' + (n * m) + '배로 만들었어요.', '÷ ' + n + ', ÷ ' + m + '은 둘 다 분모에 곱해요: 분모 ' + b + ' × ' + n + ' × ' + m + ' = ' + (b * n * m) + '.'),
      fW(impN, b * n, '첫 번째 나눗셈(÷' + n + ')만 하고 멈췄어요.', '÷ ' + n + '을 한 뒤 ÷ ' + m + '도 해야 해요 → ' + ans.h),
      fW(w + a, b * n * m, '대분수를 가분수로 바꿀 때 정수에 분모를 곱하지 않고 분자와 더했어요.', '가분수 분자는 ' + w + ' × ' + b + ' + ' + a + ' = ' + impN + '이에요.'),
      fW(impN * m, b * n, '두 번째 ÷ ' + m + '을 × ' + m + '으로 바꿨어요.', '÷ ' + m + ' = × ' + fracHTML(1, m) + ' → 분모에 ' + m + '을 곱해요.')
    ];
    return mkQ(1, q, ans, wrongs, sol, '', { kind: 'x1_deepTwoDiv', w: w, a: a, b: b, n: n, m: m, impN: impN, rn: r.n, rd: r.d, g: r.g });
  }

  /* ---------- 1-레전드 ② : ÷n vs ×n 비교 ---------- */
  function x1_deepCompareMulDiv() {
    var b = pick([4, 5, 6, 8]), n = pick([2, 3, 4, 5]);
    var a = pick([1, 2, 3].filter(function (x) { return x < b && gcdN(x, b) === 1; }));
    var fx = fracHTML(a, b, 'sm');
    var q = '1보다 큰 자연수 ' + n + '에 대하여,<br><span class="s61-eq">' + fracHTML(a, b) + ' <b>÷ ' + n + '</b> 과 ' + fracHTML(a, b) + ' <b>× ' + n + '</b></span> 중 <b>더 큰 것</b>은?';
    var correct = tOpt(fx + ' × ' + n, a + '/' + b + ' × ' + n);
    var dVal = fWTxt(a, b * n), mVal = fWTxt(a * n, b);
    var wrongs = [
      tW(fx + ' ÷ ' + n, a + '/' + b + ' ÷ ' + n, '÷ ' + n + '은 ' + fracHTML(1, n) + '배로 <b>작아져요</b>: ' + dVal + '.', '× ' + n + '은 ' + n + '배로 커져요: ' + mVal + ' > ' + dVal),
      tW('둘은 같다', '둘은 같다', '÷ ' + n + '과 × ' + n + '은 결과가 서로 반대예요.', '÷ ' + n + ' → ' + dVal + ' / × ' + n + ' → ' + mVal + ' — 크기가 달라요!'),
      tW('비교할 수 없다', '비교할 수 없다', '같은 분수 ' + fracHTML(a, b) + '에 대해 크기를 비교할 수 있어요.', '÷ ' + n + '은 ' + fracHTML(1, n) + '배, × ' + n + '은 ' + n + '배 — 곱한 쪽이 훨씬 커요!')
    ];
    var sol = solStep('① ÷ ' + n + '을 곱셈으로', fracHTML(a, b) + ' ÷ ' + n + ' = ' + fracHTML(a, b) + ' × ' + fracHTML(1, n) + ' = ' + dVal);
    sol += solStep('② × ' + n + '의 결과', fracHTML(a, b) + ' × ' + n + ' = ' + fracHTML(a * n, b) + ' = ' + mVal);
    sol += solStep('③ 비교', dVal + ' < ' + mVal + ' → <b>× ' + n + '</b>이 더 커요. (' + fracHTML(1, n) + '배 vs ' + n + '배)');
    sol += '<div class="sol-why">💡 1보다 큰 수로 <b>나누면 작아지고</b>, 1보다 큰 수로 <b>곱하면 커져요</b>. ÷ ' + n + '은 × ' + fracHTML(1, n) + '과 같아서 ' + n + '배 작아져요!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ÷ ' + n + '을 "× ' + n + '과 비슷하다"고 생각하면 안 돼요. ÷ ' + n + ' = × ' + fracHTML(1, n) + '!</div>';
    sol += '<div class="sol-final">정답: ' + correct.h + '</div>';
    return mkQ(1, q, correct, wrongs, sol, '', { kind: 'x1_deepCompareMulDiv', a: a, b: b, n: n, dVal: dVal, mVal: mVal });
  }

  /* ---------- 1-레전드 ③ : (대분수) ÷ □ = 분수 → □ ---------- */
  function x1_deepMissingDivCombos() {
    var out = [];
    [1, 2].forEach(function (w) {
      [3, 4, 5].forEach(function (b) {
        for (var a = 1; a < b; a++) {
          var impN = w * b + a;
          [2, 3, 4].forEach(function (n) {
            if (gcdN(a, b) !== 1 || gcdN(impN, b) !== 1 || gcdN(impN, n) !== 1) return;
            var r = reduceFrac(impN, b * n);
            if (r.d === b * n && r.n < r.d) out.push([w, a, b, n]);
          });
        }
      });
    });
    return out;
  }
  function x1_deepMissingDivisorMix() {
    var cb = pick(x1_deepMissingDivCombos());
    var w = cb[0], a = cb[1], b = cb[2], n = cb[3], impN = w * b + a;
    var r = reduceFrac(impN, b * n);
    var ans = nOpt(n);
    var q = '<span class="s61-eq">' + mixedHTML(w, a, b) + ' <b>÷ □</b> = ' + fracHTML(r.n, r.d) + '</span> 일 때, □ 안에 알맞은 수는?';
    var sol = solStep('① 대분수 → 가분수', mixedHTML(w, a, b) + ' = ' + fracHTML(impN, b));
    sol += solStep('② 분모의 변화 보기', '분모가 ' + b + '에서 ' + r.d + '(으)로 변했어요: ' + b + ' × □ = ' + r.d);
    sol += solStep('③ □ 구하기', '□ = ' + r.d + ' ÷ ' + b + ' = ' + n + ' → ' + fracHTML(impN, b) + ' ÷ ' + n + ' = ' + fracHTML(r.n, r.d) + ' ✓');
    sol += '<div class="sol-why">💡 (분수) ÷ □는 분모에 □를 곱하는 것과 같아요. 분자가 그대로이므로 <b>분모가 몇 배가 됐는지</b>만 보면 □를 찾을 수 있어요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 대분수는 가분수 ' + fracHTML(impN, b) + '로 먼저 바꿔야 분모의 변화가 보여요!</div>';
    sol += '<div class="sol-final">정답: ' + n + '</div>';
    var wrongs = [
      nW(n + 1, '', '□를 하나 크게 잡았어요.', b + ' × ' + n + ' = ' + (b * n) + ' — 분모가 ' + b + '에서 ' + (b * n) + '로 ' + n + '배가 됐어요.'),
      n > 2 ? nW(n - 1, '', '□를 하나 작게 잡았어요.', b + ' × ' + n + ' = ' + (b * n) + '이에요.') : nW(n + 2, '', '□를 두 개 크게 잡았어요.', b + ' × ' + n + ' = ' + (b * n) + '이에요.'),
      nW(r.d, '', '바뀐 분모 ' + r.d + '을 그대로 답으로 썼어요.', r.d + '은 ' + b + '의 ' + n + '배예요. □ = ' + n),
      nW(b, '', '원래 분모 ' + b + '을 그대로 답으로 썼어요.', '□는 분모에 곱한 수예요: ' + r.d + ' ÷ ' + b + ' = ' + n),
      nW(impN, '', '가분수의 분자 ' + impN + '을 그대로 답으로 썼어요.', '분모가 ' + b + ' → ' + r.d + '(으)로 변한 배수를 봐요: □ = ' + n)
    ];
    return mkQ(1, q, ans, wrongs, sol, '', { kind: 'x1_deepMissingDivisorMix', w: w, a: a, b: b, n: n, impN: impN, rn: r.n, rd: r.d });
  }

  /* ---------- 1-레전드 ④ : 몫이 작아지려면? ---------- */
  function x1_deepDivSmaller() {
    var b = pick([4, 5, 6, 8]);
    var a = pick([1, 2, 3].filter(function (x) { return x < b && gcdN(x, b) === 1; }));
    var q = '분수 ' + fracHTML(a, b) + '를 어떤 수로 나누면 몫이 ' + fracHTML(a, b) + '보다 <b>작아질까요?</b>';
    var correct = tOpt('1보다 큰 수', '1보다 큰 수');
    var wrongs = [
      tW('1', '1', '1로 나누면 몫은 ' + fracHTML(a, b) + ' 그대로예요.', '나누어도 작아지지 않아요. 1로 나누면 아무것도 안 변해요!'),
      tW('0', '0', '0으로는 나눌 수 없어요 (0으로 나누기는 정의되지 않아요).', '0이 아닌 1보다 큰 수로 나눠야 몫이 작아져요.'),
      tW('1보다 작은 수', '1보다 작은 수', '1보다 작은 수로 나누면 몫은 오히려 <b>커져요</b>. 예) ' + fracHTML(a, b) + ' ÷ ' + fracHTML(1, 3) + ' = ' + fWTxt(a * 3, b), '1보다 큰 수로 나눠야 몫이 작아져요!')
    ];
    var sol = solStep('① ÷ 1은?', fracHTML(a, b) + ' ÷ 1 = ' + fracHTML(a, b) + ' → 그대로!');
    sol += solStep('② ÷ 2는?', fracHTML(a, b) + ' ÷ 2 = ' + fracHTML(a, b) + ' × ' + fracHTML(1, 2) + ' = ' + fWTxt(a, b * 2) + ' → ' + fracHTML(1, 2) + '배로 작아졌어요!');
    sol += solStep('③ 결론', '1보다 큰 수로 나누면 몫은 원래 분수의 1/n배가 되어 <b>작아져요</b>.');
    sol += '<div class="sol-why">💡 나눗셈은 × (1/나누는 수)! 나누는 수가 1보다 크면 1/n < 1이라서 곱할수록 작아져요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 0으로 나누기는 할 수 없어요! 그리고 1보다 작은 수로 나누면 몫이 커져요.</div>';
    sol += '<div class="sol-final">정답: ' + correct.h + '</div>';
    return mkQ(1, q, correct, wrongs, sol, '', { kind: 'x1_deepDivSmaller', a: a, b: b });
  }

  /* ---------- 1-레전드 ⑤ : 두 몫의 합 ---------- */
  function x1_sumQuotCombos() {
    var out = [];
    [4, 6, 8, 9].forEach(function (b) {
      for (var a = 1; a < b; a++) { if (gcdN(a, b) !== 1) continue;
        [2, 3].forEach(function (n) { [2, 3, 4, 5].forEach(function (m) {
          if (m === n) return;
          var r1 = reduceFrac(a, b * n), r2 = reduceFrac(a, b * m);
          var sumN = r1.n * r2.d + r2.n * r1.d, sumD = r1.d * r2.d; var r = reduceFrac(sumN, sumD);
          if (r.d >= 2 && r.n < r.d) out.push([a, b, n, m]);
        }); });
      }
    });
    return out;
  }
  function x1_deepSumQuotients() {
    var cb = pick(x1_sumQuotCombos());
    var a = cb[0], b = cb[1], n = cb[2], m = cb[3];
    var r1 = reduceFrac(a, b * n), r2 = reduceFrac(a, b * m);
    var sumN = r1.n * r2.d + r2.n * r1.d, sumD = r1.d * r2.d; var r = reduceFrac(sumN, sumD);
    var ans = fOpt(sumN, sumD);
    var q = '두 몫을 구해서 더해 보세요.<br><span class="s61-eq">' + fracHTML(a, b) + ' <b>÷ ' + n + '</b> + ' + fracHTML(a, b) + ' <b>÷ ' + m + '</b> = ?</span> ' + REQ;
    var sol = solStep('① 첫 번째 몫', fracHTML(a, b) + ' ÷ ' + n + ' = ' + fracHTML(a, b * n) + (r1.g > 1 ? ' = ' + fracHOf(r1.n, r1.d) : ''));
    sol += solStep('② 두 번째 몫', fracHTML(a, b) + ' ÷ ' + m + ' = ' + fracHTML(a, b * m) + (r2.g > 1 ? ' = ' + fracHOf(r2.n, r2.d) : ''));
    sol += solStep('③ 통분해서 더하기', fracHOf(r1.n, r1.d) + ' + ' + fracHOf(r2.n, r2.d) + ' = ' + fracHTML(sumN, sumD) + (r.g > 1 ? ' = ' + ans.h + ' (' + r.g + '으로 약분)' : ''));
    sol += '<div class="sol-why">💡 나눗셈을 먼저 각각 계산하고, 분모가 다르면 <b>통분</b>해서 더해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 두 나눗셈의 분모를 곱하거나 더하지 말고, 각각 몫을 구한 뒤 통분해서 더해요!</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + '</div>';
    var wrongs = [
      fW(r1.n, r1.d, '두 번째 몫을 더하지 않고 첫 번째 몫만 썼어요.', r1.n + '/' + r1.d + ' + ' + r2.n + '/' + r2.d + ' = ' + (sumN + '/' + sumD) + ' → ' + ans.h),
      fW(r1.n * r2.n, r1.d * r2.d, '더하지 않고 두 몫을 곱했어요.', '두 몫을 <b>더해요</b>: ' + r1.n + '/' + r1.d + ' + ' + r2.n + '/' + r2.d),
      fW(r1.n + r2.n, r1.d + r2.d, '통분하지 않고 분자·분모를 각각 더했어요.', '분모가 다르면 통분! ' + r1.d + '과 ' + r2.d + '의 공통분모로 바꿔요.'),
      fW(a, b * (n + m), '분모에 n + m을 곱했어요 (÷이 두 번이면 나누는 수는 곱해야 해요).', '각각 나눈 몫을 구해서 더해요: ' + fWTxt(r1.n, r1.d) + ' + ' + fWTxt(r2.n, r2.d)),
      fW(sumN + 1, sumD, '분자의 덧셈이 한 칸 어긋났어요.', r1.n + ' × ' + r2.d + ' + ' + r2.n + ' × ' + r1.d + ' = ' + sumN + '이에요.')
    ];
    return mkQ(1, q, ans, wrongs, sol, '', { kind: 'x1_deepSumQuotients', a: a, b: b, n: n, m: m, r1n: r1.n, r1d: r1.d, r2n: r2.n, r2d: r2.d, rn: r.n, rd: r.d, g: r.g });
  }

  /* ============================================================
     1단원 📝 문장제 (5종)
     ============================================================ */
  function x1_storyShare() {
    var cb = pick(x1_exactCombos());
    var a = cb[0], b = cb[1], n = cb[2], k = cb[3];
    var r = reduceFrac(k, b);
    var ans = fOpt(k, b);
    var q = '주스 ' + fracHTML(a, b) + ' L를 ' + n + '명이 똑같이 나누어 마시면 한 명은 몇 L일까요? ' + REQ;
    var sol = solStep('① 식 세우기', '전체 ' + fracHTML(a, b) + ' L를 ' + n + '명이 똑같이 나누므로 ' + fracHTML(a, b) + ' ÷ ' + n);
    sol += solStep('② 계산', '분자 ' + a + ' ÷ ' + n + ' = ' + k + ', 분모 ' + b + '은 그대로 → ' + fracHTML(k, b) + (r.g > 1 ? ' = ' + ans.h : ''));
    sol += '<div class="sol-why">💡 똑같이 나누면 나눗셈! 분자가 자연수로 나누어떨어지면 분자만 나눠요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 분모에 ' + n + '을 곱하지 말고 분자만 나눠요!</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + ' L</div>';
    var wrongs = [
      fW(a, b + n, '분모에 ' + n + '을 곱하지 않고 더했어요.', '분모는 그대로 ' + b + '예요.'),
      fW(a * n, b, '똑같이 나누는 나눗셈인데 분자에 ' + n + '을 곱했어요.', fracHTML(a, b) + ' ÷ ' + n + ' → 분자 ' + a + ' ÷ ' + n + ' = ' + k),
      fW(b, k, '분자와 분모를 거꾸로 썼어요.', '분모는 ' + b + ' 그대로예요.'),
      fW(a - n, b, '분자에서 ' + n + '을 뺐어요.', a + ' ÷ ' + n + ' = ' + k)
    ];
    return mkQ(1, q, ans, wrongs, sol, '', { kind: 'x1_storyShare', a: a, b: b, n: n, k: k, rn: r.n, rd: r.d, story: true });
  }
  function x1_storyRibbon() {
    var w, a, b, n, impN, r, guard = 0;
    do { w = rnd(1, 2); b = pick([3, 4, 5, 6]); a = rnd(1, b - 1); n = pick([2, 3, 4, 5]); impN = w * b + a; r = reduceFrac(impN, b * n); guard++; } while ((r.d < 2 || r.n >= r.d || gcdN(a, b) !== 1) && guard < 300);
    if (r.d < 2 || r.n >= r.d) { w = 1; a = 1; b = 2; n = 3; impN = 3; r = reduceFrac(3, 6); }
    var ans = fOpt(impN, b * n);
    var q = '길이가 ' + mixedHTML(w, a, b) + ' m인 리본을 ' + n + '도막으로 똑같이 자르면 한 도막은 몇 m일까요? ' + REQ;
    var sol = solStep('① 식 세우기', mixedHTML(w, a, b) + ' m를 ' + n + '도막으로 똑같이 → ' + mixedHTML(w, a, b) + ' ÷ ' + n);
    sol += solStep('② 대분수 → 가분수', mixedHTML(w, a, b) + ' = ' + fracHTML(impN, b) + ' (' + w + ' × ' + b + ' + ' + a + ')');
    sol += solStep('③ 계산', fracHTML(impN, b) + ' × ' + fracHTML(1, n) + ' = ' + fracHTML(impN, b * n) + (r.g > 1 ? ' = ' + ans.h + ' (' + r.g + '으로 약분)' : ' → ' + ans.h));
    sol += '<div class="sol-why">💡 대분수는 가분수로 바꾼 뒤 × 1/' + n + '로 계산해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + w + '은 그대로 두고 분수 부분만 나누면 안 돼요!</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + ' m</div>';
    var wrongs = [
      fW(w * b * n + a, b * n, '정수 부분 ' + w + '은 그대로 두고 분수 부분만 ' + n + '으로 나눴어요!', '가분수 ' + fracHTML(impN, b) + '로 바꾼 뒤 전체를 나눠요 → ' + ans.h),
      fW(impN * n, b, '÷ ' + n + '을 × ' + n + '으로 바꿔 분자에 곱했어요.', '÷ ' + n + ' = × ' + fracHTML(1, n) + ': 분모에 ' + n + '을 곱해요.'),
      fW(w + a, b * n, '대분수를 가분수로 바꿀 때 정수와 분자를 그냥 더했어요.', '가분수 분자는 ' + w + ' × ' + b + ' + ' + a + ' = ' + impN + '이에요.'),
      fW(impN, b, '분모에 ' + n + '을 곱하지 않았어요.', '분모를 ' + b + ' × ' + n + ' = ' + (b * n) + '(으)로!'),
      fW(impN - 1, b * n, '가분수의 분자를 하나 작게 계산했어요.', impN + ' ÷ ' + n + ' → ' + ans.h)
    ];
    return mkQ(1, q, ans, wrongs, sol, '', { kind: 'x1_storyRibbon', w: w, a: a, b: b, n: n, impN: impN, rn: r.n, rd: r.d, g: r.g, story: true });
  }
  function x1_storyPitch() {
    var w, a, b, n, impN, r, guard = 0;
    do { w = rnd(1, 2); b = pick([3, 4, 5, 6]); a = rnd(1, b - 1); n = pick([3, 4, 5, 6]); impN = w * b + a; r = reduceFrac(impN, b * n); guard++; } while ((r.d < 2 || r.n >= r.d || gcdN(a, b) !== 1) && guard < 400);
    if (r.d < 2 || r.n >= r.d) { w = 1; a = 1; b = 3; n = 4; impN = 4; r = reduceFrac(4, 12); }
    var ans = fOpt(impN, b * n);
    var q = '야구부 ' + n + '명의 투수가 ' + mixedHTML(w, a, b) + ' 상자의 공을 똑같이 나누어 썼습니다. 한 명이 쓴 공은 몇 상자일까요? ' + REQ;
    var sol = solStep('① 식 세우기', '전체 ' + mixedHTML(w, a, b) + ' 상자를 ' + n + '명이 똑같이 → ' + mixedHTML(w, a, b) + ' ÷ ' + n);
    sol += solStep('② 대분수 → 가분수', '먼저 ' + mixedHTML(w, a, b) + ' = ' + fracHTML(impN, b));
    sol += solStep('③ 계산', fracHTML(impN, b) + ' ÷ ' + n + ' = ' + fracHTML(impN, b) + ' × ' + fracHTML(1, n) + ' = ' + fracHTML(impN, b * n) + (r.g > 1 ? ' = ' + ans.h : ' → ' + ans.h));
    sol += '<div class="sol-why">💡 상자 전체를 똑같이 나눴으니 답은 원래 양보다 작아져요. ÷ ' + n + '은 × ' + fracHTML(1, n) + '!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 정수 부분 ' + w + ' 상자를 그대로 두고 분수 부분만 나누면 안 돼요.</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + ' 상자</div>';
    var wrongs = [
      fW(w * b * n + a, b * n, '정수 부분 ' + w + '은 그대로 두고 분수 부분만 ' + n + '으로 나눴어요!', '가분수 ' + fracHTML(impN, b) + '로 바꾼 뒤 전체를 나눠요 → ' + ans.h),
      fW(impN * n, b, '÷ ' + n + '을 × ' + n + '으로 바꿔 분자에 곱했어요.', '÷ ' + n + ' = × ' + fracHTML(1, n) + ': 분모에 ' + n + '을 곱해요.'),
      fW(w + a, b * n, '대분수를 가분수로 바꿀 때 정수와 분자를 그냥 더했어요.', '가분수 분자는 ' + w + ' × ' + b + ' + ' + a + ' = ' + impN + '이에요.'),
      fW(impN, b, '분모에 ' + n + '을 곱하지 않았어요.', '분모를 ' + b + ' × ' + n + ' = ' + (b * n) + '(으)로!'),
      fW(impN - 1, b * n, '가분수의 분자를 하나 작게 계산했어요.', impN + ' ÷ ' + n + ' → ' + ans.h)
    ];
    return mkQ(1, q, ans, wrongs, sol, '', { kind: 'x1_storyPitch', w: w, a: a, b: b, n: n, impN: impN, rn: r.n, rd: r.d, g: r.g, story: true });
  }
  function x1_storyTime() {
    var cb = pick(x1_exactCombos());
    var a = cb[0], b = cb[1], n = cb[2], k = cb[3];
    var r = reduceFrac(k, b);
    var ans = fOpt(k, b);
    var q = '오늘 야구 연습 시간은 ' + fracHTML(a, b) + '시간이었어요. 연습 시간을 ' + n + '개 조로 똑같이 나누면 한 조는 몇 시간일까요? ' + REQ;
    var sol = solStep('① 식 세우기', fracHTML(a, b) + '시간을 ' + n + '개 조로 똑같이 → ' + fracHTML(a, b) + ' ÷ ' + n);
    sol += solStep('② 계산', '분자 ' + a + ' ÷ ' + n + ' = ' + k + ', 분모 ' + b + '은 그대로 → ' + fracHTML(k, b) + (r.g > 1 ? ' = ' + ans.h : ''));
    sol += '<div class="sol-why">💡 똑같이 나누면 나눗셈! 분자가 나누어떨어지면 분자만 나눠요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 분모에 ' + n + '을 곱하지 말고 분자만 나눠요!</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + '시간</div>';
    var wrongs = [
      fW(a, b + n, '분모에 ' + n + '을 곱하지 않고 더했어요.', '분모는 그대로 ' + b + '예요.'),
      fW(a * n, b, '똑같이 나누는 나눗셈인데 분자에 ' + n + '을 곱했어요.', fracHTML(a, b) + ' ÷ ' + n + ' → 분자 ' + a + ' ÷ ' + n + ' = ' + k),
      fW(b, k, '분자와 분모를 거꾸로 썼어요.', '분모는 ' + b + ' 그대로예요.'),
      fW(a - n, b, '분자에서 ' + n + '을 뺐어요.', a + ' ÷ ' + n + ' = ' + k)
    ];
    return mkQ(1, q, ans, wrongs, sol, '', { kind: 'x1_storyTime', a: a, b: b, n: n, k: k, rn: r.n, rd: r.d, story: true });
  }
  function x1_storyWater() {
    var c, d, r, guard = 0;
    do { d = pick([4, 5, 6, 7, 8, 9]); c = rnd(1, d - 1); r = reduceFrac(c, d); guard++; } while (r.d < 2 && guard < 40);
    if (r.d < 2) { c = 3; d = 5; r = reduceFrac(c, d); }
    var ans = fOpt(c, d);
    var q = '물 ' + c + ' L를 ' + d + '명이 똑같이 나누어 마시면 한 명은 몇 L일까요? (분수로 나타내세요) ' + REQ;
    var sol = solStep('① 식 세우기', c + ' L를 ' + d + '명이 똑같이 → ' + c + ' ÷ ' + d);
    sol += solStep('② 몫을 분수로', '나누어지는 수 ' + c + '가 분자, 나누는 수 ' + d + '가 분모 → ' + fracHTML(c, d) + (r.g > 1 ? ' = ' + ans.h + ' (' + r.g + '으로 약분)' : ''));
    sol += '<div class="sol-why">💡 (자연수) ÷ (자연수)의 몫은 분수로 쓸 수 있어요: ' + c + ' ÷ ' + d + ' = ' + fracHTML(c, d) + '.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 나누는 수 ' + d + '를 분자로 쓰지 마세요! ' + c + '가 분자예요.</div>';
    sol += '<div class="sol-final">정답: ' + ans.h + ' L</div>';
    var wrongs = [
      fW(d, c, '나누어지는 수와 나누는 수의 자리를 바꿨어요.', '몫의 분자는 나누어지는 수 ' + c + ', 분모는 나누는 수 ' + d + '예요.'),
      c > 1 ? fW(c - 1, d, '분자를 하나 덜 셌어요.', c + ' ÷ ' + d + ' = ' + ans.h) : null,
      fW(c + d, d, '몫에 1을 더 크게 쟀어요.', '몫은 1보다 작아요: ' + c + ' ÷ ' + d + ' = ' + ans.h),
      fW(c, d + 1, '나누는 수를 하나 더 크게 잡았어요.', '나누는 수가 ' + d + '이니까 분모는 ' + d + '이에요.'),
      fW(c, d + c, '분모에 나누어지는 수를 더했어요.', '몫의 분모는 나누는 수 ' + d + ' 그대로예요.')
    ];
    return mkQ(1, q, ans, wrongs, sol, '', { kind: 'x1_storyWater', c: c, d: d, rn: r.n, rd: r.d, g: r.g, story: true });
  }

  /* ---------- 1단원 풀 ---------- */
  var S1_EASY = [x1_divExact, x1_fracDivNotExact, x1_natDivNat, x1_mulReciprocal, x1_shareEasy];
  var S1_HARD = [x1_mixedDivN, x1_blankDividend, x1_compareDiv, x1_twoStepDiv, x1_missingDivisor];
  var S1_DEEP = [x1_deepTwoDiv, x1_deepCompareMulDiv, x1_deepMissingDivisorMix, x1_deepDivSmaller, x1_deepSumQuotients];
  var S1_STORY = [
    ['x1_story_share', x1_storyShare],
    ['x1_story_ribbon', x1_storyRibbon],
    ['x1_story_pitch', x1_storyPitch],
    ['x1_story_time', x1_storyTime],
    ['x1_story_water', x1_storyWater]
  ];

  /* ============================================================
     UNIT 2 — 각기둥과 각뿔
     루키(easy) · 프로(hard) · 레전드(deep) · 📝 문장제(story)
     ============================================================ */
  var X2_N = [3, 4, 5, 6, 7];
  function x2_n() { return pick(X2_N); }

  /* ---------- 2-루키 ① : 각기둥에서 평행하고 합동인 두 면 = 밑면 ---------- */
  function x2_partName() {
    var q = '각기둥에서 <b>서로 평행하고 합동인 두 면</b>을 무엇이라고 할까요?';
    var vis = prismSVG(4, { R: 44, H: 74 });
    var correct = tOpt('밑면', '밑면');
    var wrongs = [
      tW('옆면', '옆면', '옆면은 두 밑면을 옆에서 이어 주는 면이에요. 서로 평행하고 합동인 두 면은 밑면!', '위·아래에 나란히 있는 두 면을 밑면이라고 해요.'),
      tW('모서리', '모서리', '모서리는 면과 면이 만나는 선분이에요. 면의 이름을 물었어요!', '각기둥에서 서로 평행하고 합동인 것은 <b>면</b>이에요.'),
      tW('꼭짓점', '꼭짓점', '꼭짓점은 모서리와 모서리가 만나는 점이에요.', '평평한 면(밑면)을 물었어요!')
    ];
    var sol = solStep('① 각기둥의 생김새', '각기둥은 위와 아래에 똑같은 다각형 면이 있고, 그 사이를 직사각형 옆면이 이어 줘요.');
    sol += solStep('② 이름 붙이기', '서로 평행하고 합동인 위·아래 두 면 = <b>밑면</b>');
    sol += solStep('③ 나머지 부분', '옆을 둘러싼 면 = 옆면, 면과 면이 만나는 선분 = 모서리, 모서리가 만나는 점 = 꼭짓점');
    sol += '<div class="sol-why">💡 각기둥의 밑면은 서로 평행(만나지 않음)하고 모양·크기가 똑같아요(합동).</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 옆면은 직사각형이 여러 개 있고, 밑면은 딱 2개예요!</div>';
    sol += '<div class="sol-final">정답: 밑면</div>';
    return mkQ(2, q, correct, wrongs, sol, vis, { kind: 'x2_partName' });
  }

  /* ---------- 2-루키 ② : 밑면이 n각형인 각기둥의 이름 ---------- */
  function x2_prismName() {
    var n = x2_n();
    var pn = polyName(n);
    var q = '밑면이 <b>' + pn + '형</b>인 각기둥의 이름은 무엇일까요?';
    var correct = tOpt(pn + '기둥', pn + '기둥');
    var wrongs = [
      tW(pn + '뿔', pn + '뿔', '각뿔은 꼭대기 꼭짓점에서 뾰족해져요. 두 밑면이 평행하면 각기둥!', '밑면이 위·아래 두 개면 각기둥, 밑면 1개 + 뾰족한 꼭대기면 각뿔!'),
      tW(polyName(n + 1) + '기둥', polyName(n + 1) + '기둥', '밑면의 변이 ' + n + '개이니까 ' + pn + '형이에요. ' + polyName(n + 1) + '형이 아니에요.', '밑면의 꼭짓점(변) 개수를 세어 보세요: ' + n + '개 → ' + pn + '형!'),
      n > 3 ? tW(polyName(n - 1) + '기둥', polyName(n - 1) + '기둥', '밑면의 변이 ' + n + '개예요. ' + polyName(n - 1) + '형은 ' + (n - 1) + '개!', '밑면의 변 수를 세어 보세요: ' + n + '개 → ' + pn + '형!') : tW(polyName(n + 2) + '기둥', polyName(n + 2) + '기둥', '밑면의 변은 ' + n + '개예요.', '세어 보면 ' + n + '개 → ' + pn + '형!'),
      tW(polyName(n + 1) + '뿔', polyName(n + 1) + '뿔', '각뿔이 아니고, 밑면의 변 수는 ' + n + '개예요.', '밑면이 ' + n + '각형이고 두 밑면이 평행 → ' + pn + '기둥!')
    ];
    var vis = prismSVG(n, { R: 42, H: 70 });
    var sol = solStep('① 밑면의 모양 보기', '밑면은 변이 ' + n + '개인 ' + pn + '형이에요.');
    sol += solStep('② 이름 짓기', '밑면이 ' + pn + '형인 각기둥 → <b>' + pn + '기둥</b>');
    sol += solStep('③ 확인', '두 밑면이 평행하고 합동이므로 각기둥이 맞아요.');
    sol += '<div class="sol-why">💡 각기둥의 이름은 <b>밑면의 모양</b>을 따라 붙여요: 밑면이 오각형이면 오각기둥!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 뾰족한 꼭대기가 있으면 각뿔, 위·아래 똑같은 밑면이 두 개면 각기둥이에요.</div>';
    sol += '<div class="sol-final">정답: ' + pn + '기둥</div>';
    return mkQ(2, q, correct, wrongs, sol, vis, { kind: 'x2_prismName', n: n });
  }

  /* ---------- 2-루키 ③ : n각기둥의 꼭짓점 수 = 2n ---------- */
  function x2_prismVertices() {
    var n = x2_n();
    var ans = nOpt(2 * n, '개');
    var q = '<b>' + polyName(n) + '기둥</b>의 꼭짓점은 모두 몇 개일까요?';
    var vis = prismSVG(n, { R: 42, H: 70, hl: 'vertex' });
    var sol = solStep('① 꼭짓점은 어디에?', '위 밑면(윗면)의 꼭짓점 ' + n + '개 + 아래 밑면의 꼭짓점 ' + n + '개');
    sol += solStep('② 더해요', n + ' + ' + n + ' = <b>' + (2 * n) + '개</b> (2 × ' + n + ' = ' + (2 * n) + ')');
    sol += '<div class="sol-why">💡 n각기둥의 꼭짓점 = 위·아래 밑면에 n개씩 → <b>2n개</b>!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 위·아래 <b>두 밑면</b> 모두 세야 해요. 한 밑면만 세면 ' + n + '개예요!</div>';
    sol += '<div class="sol-final">정답: ' + (2 * n) + '개</div>';
    var wrongs = [
      nW(n, '개', '밑면 한 개(윗면 또는 아랫면)의 꼭짓점만 셌어요.', '위·아래 두 밑면에 ' + n + '개씩 → ' + n + ' × 2 = ' + (2 * n) + '개!'),
      nW(3 * n, '개', '모서리 수(3n)와 헷갈렸어요.', '꼭짓점은 위·아래 밑면에 ' + n + '개씩 → 2 × ' + n + ' = ' + (2 * n) + '개'),
      nW(n + 2, '개', '면의 수(n+2)와 헷갈렸어요.', '꼭짓점은 면의 수가 아니라 점의 수예요: 2 × ' + n + ' = ' + (2 * n) + '개'),
      nW(2 * n + 1, '개', '꼭짓점을 하나 더 셌어요.', '위 ' + n + '개 + 아래 ' + n + '개 = ' + (2 * n) + '개예요.'),
      nW(2 * n - 1, '개', '꼭짓점을 하나 덜 셌어요.', '위 ' + n + '개 + 아래 ' + n + '개 = ' + (2 * n) + '개예요.')
    ];
    return mkQ(2, q, ans, wrongs, sol, vis, { kind: 'x2_prismVertices', n: n });
  }

  /* ---------- 2-루키 ④ : n각기둥의 모서리 수 = 3n ---------- */
  function x2_prismEdges() {
    var n = x2_n();
    var ans = nOpt(3 * n, '개');
    var q = '<b>' + polyName(n) + '기둥</b>의 모서리는 모두 몇 개일까요?';
    var vis = prismSVG(n, { R: 42, H: 70, hl: 'edge' });
    var sol = solStep('① 모서리를 세 종류로 나누기', '아래 밑면 ' + n + '개 + 위 밑면 ' + n + '개 + 세로 모서리 ' + n + '개');
    sol += solStep('② 더해요', n + ' + ' + n + ' + ' + n + ' = <b>' + (3 * n) + '개</b> (3 × ' + n + ' = ' + (3 * n) + ')');
    sol += '<div class="sol-why">💡 n각기둥의 모서리 = 밑면 2개(n + n) + 세로 모서리 n개 → <b>3n개</b>!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 세로 모서리 ' + n + '개를 빼먹으면 2n = ' + (2 * n) + '개가 되어 틀려요!</div>';
    sol += '<div class="sol-final">정답: ' + (3 * n) + '개</div>';
    var wrongs = [
      nW(2 * n, '개', '세로 모서리 ' + n + '개를 빼먹었어요 (꼭짓점 수 2n과 같아요).', '밑면 모서리 ' + n + ' + ' + n + ' + 세로 모서리 ' + n + ' = ' + (3 * n) + '개!'),
      nW(n, '개', '밑면 한 개의 모서리만 셌어요.', '아래 ' + n + ' + 위 ' + n + ' + 세로 ' + n + ' = ' + (3 * n) + '개'),
      nW(n + 2, '개', '면의 수(n+2)와 헷갈렸어요.', '모서리는 면과 면이 만나는 선분: 3 × ' + n + ' = ' + (3 * n) + '개'),
      nW(3 * n - 1, '개', '모서리를 하나 덜 셌어요.', '3 × ' + n + ' = ' + (3 * n) + '개예요.'),
      nW(3 * n + 1, '개', '모서리를 하나 더 셌어요.', '3 × ' + n + ' = ' + (3 * n) + '개예요.')
    ];
    return mkQ(2, q, ans, wrongs, sol, vis, { kind: 'x2_prismEdges', n: n });
  }

  /* ---------- 2-루키 ⑤ : n각뿔의 면의 수 = n+1 ---------- */
  function x2_pyramidFaces() {
    var n = x2_n();
    var ans = nOpt(n + 1, '개');
    var q = '<b>' + polyName(n) + '뿔</b>의 면은 모두 몇 개일까요?';
    var vis = pyramidSVG(n, { R: 46, H: 82 });
    var sol = solStep('① 면을 세어요', '아래 밑면 1개 + 꼭대기로 모이는 삼각형 옆면 ' + n + '개');
    sol += solStep('② 더해요', '1 + ' + n + ' = <b>' + (n + 1) + '개</b>');
    sol += '<div class="sol-why">💡 n각뿔의 면 = 밑면 1개 + 옆면 n개 → <b>n + 1개</b>!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 밑면 1개를 빼먹고 옆면 ' + n + '개만 세면 틀려요!</div>';
    sol += '<div class="sol-final">정답: ' + (n + 1) + '개</div>';
    var wrongs = [
      nW(n, '개', '옆면 ' + n + '개만 세고 밑면 1개를 빼먹었어요.', '밑면 1개 + 옆면 ' + n + '개 = ' + (n + 1) + '개!'),
      nW(2 * n, '개', '모서리 수(2n)와 헷갈렸어요.', '면은 밑면 1 + 옆면 ' + n + ' = ' + (n + 1) + '개'),
      nW(n + 2, '개', '각기둥의 공식(면 n+2)이에요. 각뿔은 밑면이 1개뿐!', '각뿔의 면 = 1 + ' + n + ' = ' + (n + 1) + '개'),
      nW(n + 1 + 1, '개', '면을 하나 더 셌어요.', '밑면 1개 + 옆면 ' + n + '개 = ' + (n + 1) + '개예요.')
    ];
    return mkQ(2, q, ans, wrongs, sol, vis, { kind: 'x2_pyramidFaces', n: n });
  }

  /* ---------- 2-루키 ⑥ : 그림 보고 입체도형 이름 맞히기 ---------- */
  function x2_shapeNameSVG() {
    var kind = pick(['prism', 'pyramid']), n = pick([3, 4, 5, 6]);
    var otherKind = kind === 'prism' ? 'pyramid' : 'prism';
    var q = '다음 입체도형의 이름은 무엇일까요?';
    var vis = kind === 'prism' ? prismSVG(n, { R: 44, H: 74 }) : pyramidSVG(n, { R: 48, H: 86 });
    var correct = tOpt(shapeName(kind, n), shapeName(kind, n));
    var wrongs = [
      tW(shapeName(otherKind, n), shapeName(otherKind, n), kind === 'prism' ? '밑면이 위·아래 두 개이고 서로 평행해요 → 각기둥!' : '꼭대기가 뾰족한 꼭짓점 하나로 모여요 → 각뿔!', kind === 'prism' ? '뾰족한 꼭대기가 없고 기둥처럼 서 있어요.' : '밑면이 하나뿐이고 위로 갈수록 뾰족해져요.'),
      tW(shapeName(kind, n + 1), shapeName(kind, n + 1), '밑면의 변(꼭짓점)이 ' + n + '개예요. ' + (n + 1) + '개가 아니에요.', '밑면의 꼭짓점을 세어 보세요: ' + n + '개 → ' + polyName(n) + '형!'),
      n > 3 ? tW(shapeName(kind, n - 1), shapeName(kind, n - 1), '밑면의 변이 ' + n + '개예요. ' + (n - 1) + '개가 아니에요.', '밑면의 꼭짓점을 세어 보세요: ' + n + '개 → ' + polyName(n) + '형!') : tW(shapeName(otherKind, n + 1), shapeName(otherKind, n + 1), '밑면의 변이 ' + n + '개이고 ' + (kind === 'prism' ? '각기둥' : '각뿔') + ' 모양이에요.', '밑면은 ' + n + '각형!'),
      tW(shapeName(otherKind, n + 1), shapeName(otherKind, n + 1), '밑면의 변도 ' + n + '개, 모양도 ' + (kind === 'prism' ? '각기둥' : '각뿔') + '이에요.', '밑면 ' + n + '각형 → ' + shapeName(kind, n))
    ];
    var sol = solStep('① 밑면을 찾아요', '밑면은 ' + polyName(n) + '형이고, ' + (kind === 'prism' ? '위·아래 2개' : '아래 1개') + '예요.');
    sol += solStep('② 각기둥? 각뿔?', kind === 'prism' ? '두 밑면이 평행하고 합동 → <b>각기둥</b>' : '밑면 1개에서 꼭대기 점으로 모임 → <b>각뿔</b>');
    sol += solStep('③ 이름', polyName(n) + (kind === 'prism' ? '기둥' : '뿔'));
    sol += '<div class="sol-why">💡 (밑면의 모양) + (각기둥/각뿔)로 이름을 붙여요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 두 밑면이 평행하면 각기둥, 꼭대기가 뾰족하면 각뿔! 밑면의 변 수도 꼭 세어 보세요.</div>';
    sol += '<div class="sol-final">정답: ' + shapeName(kind, n) + '</div>';
    return mkQ(2, q, correct, wrongs, sol, vis, { kind: 'x2_shapeNameSVG', shape: kind, n: n });
  }

  /* ---------- 2-프로 ① : n각뿔의 모서리 수 = 2n ---------- */
  function x2_pyramidEdges() {
    var n = x2_n();
    var ans = nOpt(2 * n, '개');
    var q = '<b>' + polyName(n) + '뿔</b>의 모서리는 모두 몇 개일까요?';
    var vis = pyramidSVG(n, { R: 46, H: 82, hl: 'edge' });
    var sol = solStep('① 모서리를 세어요', '밑면의 모서리 ' + n + '개 + 꼭대기에서 밑면 꼭짓점으로 내려오는 옆 모서리 ' + n + '개');
    sol += solStep('② 더해요', n + ' + ' + n + ' = <b>' + (2 * n) + '개</b> (2 × ' + n + ')');
    sol += '<div class="sol-why">💡 n각뿔의 모서리 = 밑면 n개 + 옆 모서리 n개 → <b>2n개</b>!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 3n은 각기둥의 모서리 공식이에요. 각뿔은 옆 모서리만 n개라서 2n개예요!</div>';
    sol += '<div class="sol-final">정답: ' + (2 * n) + '개</div>';
    var wrongs = [
      nW(3 * n, '개', '각기둥의 모서리 공식(3n)을 썼어요.', '각뿔에는 세로 모서리가 없어요: 밑면 ' + n + ' + 옆 모서리 ' + n + ' = ' + (2 * n) + '개'),
      nW(n + 1, '개', '꼭짓점 수(n+1)와 헷갈렸어요.', '모서리는 선분이에요: 2 × ' + n + ' = ' + (2 * n) + '개'),
      nW(n, '개', '밑면의 모서리만 셌어요. 꼭대기로 모이는 옆 모서리도 ' + n + '개 있어요!', n + ' + ' + n + ' = ' + (2 * n) + '개'),
      nW(2 * n + 1, '개', '모서리를 하나 더 셌어요.', '2 × ' + n + ' = ' + (2 * n) + '개예요.'),
      nW(2 * n - 1, '개', '모서리를 하나 덜 셌어요.', '2 × ' + n + ' = ' + (2 * n) + '개예요.')
    ];
    return mkQ(2, q, ans, wrongs, sol, vis, { kind: 'x2_pyramidEdges', n: n });
  }

  /* ---------- 2-프로 ② : n각뿔의 꼭짓점 수 = n+1 ---------- */
  function x2_pyramidVertices() {
    var n = x2_n();
    var ans = nOpt(n + 1, '개');
    var q = '<b>' + polyName(n) + '뿔</b>의 꼭짓점은 모두 몇 개일까요?';
    var vis = pyramidSVG(n, { R: 46, H: 82, hl: 'vertex' });
    var sol = solStep('① 꼭짓점을 찾아요', '밑면의 꼭짓점 ' + n + '개 + 꼭대기의 뾰족한 꼭짓점 1개');
    sol += solStep('② 더해요', n + ' + 1 = <b>' + (n + 1) + '개</b>');
    sol += '<div class="sol-why">💡 n각뿔의 꼭짓점 = 밑면 n개 + 꼭대기 1개 → <b>n + 1개</b>!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 꼭대기 꼭짓점 1개를 빼먹으면 n개가 되어 틀려요!</div>';
    sol += '<div class="sol-final">정답: ' + (n + 1) + '개</div>';
    var wrongs = [
      nW(n, '개', '꼭대기 꼭짓점 1개를 빼먹었어요.', '밑면 꼭짓점 ' + n + '개 + 꼭대기 1개 = ' + (n + 1) + '개!'),
      nW(2 * n, '개', '모서리 수(2n)와 헷갈렸어요.', '꼭짓점은 밑면 ' + n + '개 + 꼭대기 1개 = ' + (n + 1) + '개'),
      nW(n + 2, '개', '각기둥의 꼭짓점처럼 위·아래 밑면이 두 개라고 생각했어요.', '각뿔은 밑면이 1개뿐! ' + n + ' + 1 = ' + (n + 1) + '개'),
      nW(2 * n + 1, '개', '꼭짓점을 너무 많이 셌어요.', '밑면 ' + n + '개 + 꼭대기 1개 = ' + (n + 1) + '개예요.')
    ];
    return mkQ(2, q, ans, wrongs, sol, vis, { kind: 'x2_pyramidVertices', n: n });
  }

  /* ---------- 2-프로 ③ : n각기둥의 면의 수 = n+2 ---------- */
  function x2_prismFaces() {
    var n = x2_n();
    var ans = nOpt(n + 2, '개');
    var q = '<b>' + polyName(n) + '기둥</b>의 면은 모두 몇 개일까요?';
    var vis = prismSVG(n, { R: 42, H: 70 });
    var sol = solStep('① 면을 세어요', '위 밑면 1개 + 아래 밑면 1개 + 옆면 ' + n + '개');
    sol += solStep('② 더해요', '2 + ' + n + ' = <b>' + (n + 2) + '개</b>');
    sol += '<div class="sol-why">💡 n각기둥의 면 = 밑면 2개 + 옆면 n개 → <b>n + 2개</b>!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: n+1은 각뿔의 면 공식이에요. 각기둥은 밑면이 2개라서 n+2개!</div>';
    sol += '<div class="sol-final">정답: ' + (n + 2) + '개</div>';
    var wrongs = [
      nW(n + 1, '개', '각뿔의 면 공식(n+1)을 썼어요. 각기둥은 밑면이 2개!', '밑면 2개 + 옆면 ' + n + '개 = ' + (n + 2) + '개'),
      nW(2 * n, '개', '꼭짓점 수(2n)와 헷갈렸어요.', '면은 밑면 2 + 옆면 ' + n + ' = ' + (n + 2) + '개'),
      nW(3 * n, '개', '모서리 수(3n)와 헷갈렸어요.', '면은 밑면 2 + 옆면 ' + n + ' = ' + (n + 2) + '개'),
      nW(n, '개', '옆면 ' + n + '개만 세고 두 밑면을 빼먹었어요.', '밑면 2개 + 옆면 ' + n + '개 = ' + (n + 2) + '개!')
    ];
    return mkQ(2, q, ans, wrongs, sol, vis, { kind: 'x2_prismFaces', n: n });
  }

  /* ---------- 2-프로 ④ : 이름이 주어진 도형의 면·모서리·꼭짓점 수 ---------- */
  function x2_namedCount() {
    var kind = pick(['prism', 'pyramid']), n = x2_n();
    var what = pick(['faces', 'edges', 'vertices']);
    var nm = shapeName(kind, n);
    var label = { faces: '면', edges: '모서리', vertices: '꼭짓점' }[what];
    var ansN, fTxt, wOther, wNote;
    if (kind === 'prism') {
      if (what === 'faces') { ansN = n + 2; fTxt = '밑면 2개 + 옆면 ' + n + '개 = ' + (n + 2) + '개'; wOther = [n + 1, 2 * n, 3 * n]; wNote = ['각뿔의 면 공식(n+1)이에요', '꼭짓점 수(2n)예요', '모서리 수(3n)예요']; }
      else if (what === 'edges') { ansN = 3 * n; fTxt = '밑면 모서리 ' + n + ' + ' + n + ' + 세로 모서리 ' + n + ' = ' + (3 * n) + '개'; wOther = [2 * n, n + 2, n]; wNote = ['꼭짓점 수(2n)예요', '면의 수(n+2)예요', '밑면 한 개의 모서리만 셌어요']; }
      else { ansN = 2 * n; fTxt = '위 밑면 ' + n + '개 + 아래 밑면 ' + n + '개 = ' + (2 * n) + '개'; wOther = [3 * n, n + 2, n]; wNote = ['모서리 수(3n)예요', '면의 수(n+2)예요', '밑면 한 개만 셌어요']; }
    } else {
      if (what === 'faces') { ansN = n + 1; fTxt = '밑면 1개 + 옆면 ' + n + '개 = ' + (n + 1) + '개'; wOther = [n + 2, 2 * n, n]; wNote = ['각기둥의 면 공식(n+2)이에요', '모서리 수(2n)예요', '옆면만 세고 밑면을 빼먹었어요']; }
      else if (what === 'edges') { ansN = 2 * n; fTxt = '밑면 모서리 ' + n + ' + 옆 모서리 ' + n + ' = ' + (2 * n) + '개'; wOther = [3 * n, n + 1, n]; wNote = ['각기둥의 모서리 공식(3n)이에요', '꼭짓점 수(n+1)예요', '밑면 모서리만 셌어요']; }
      else { ansN = n + 1; fTxt = '밑면 꼭짓점 ' + n + '개 + 꼭대기 1개 = ' + (n + 1) + '개'; wOther = [n, 2 * n, n + 2]; wNote = ['꼭대기 꼭짓점을 빼먹었어요', '모서리 수(2n)예요', '각기둥처럼 밑면이 2개라고 생각했어요']; }
    }
    var ans = nOpt(ansN, '개');
    var q = '<b>' + nm + '</b>의 ' + label + '은 모두 몇 개일까요?';
    var vis = kind === 'prism' ? prismSVG(n, { R: 42, H: 70, hl: what === 'faces' ? 'side' : what === 'edges' ? 'edge' : 'vertex' }) : pyramidSVG(n, { R: 46, H: 80, hl: what === 'faces' ? 'side' : what === 'edges' ? 'edge' : 'vertex' });
    var sol = solStep('① 밑면의 모양', nm + '의 밑면은 ' + polyName(n) + '형 → n = ' + n);
    sol += solStep('② 공식 대입', fTxt);
    sol += '<div class="sol-why">💡 n각기둥: 면 n+2 · 모서리 3n · 꼭짓점 2n / n각뿔: 면 n+1 · 모서리 2n · 꼭짓점 n+1</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 각기둥과 각뿔의 공식을 바꿔 쓰지 않도록! ' + nm + josa(nm, '은/는') + ' ' + (kind === 'prism' ? '각기둥' : '각뿔') + '이에요.</div>';
    sol += '<div class="sol-final">정답: ' + ansN + '개</div>';
    var wrongs = [];
    for (var i = 0; i < wOther.length; i++) {
      if (wOther[i] === ansN) continue;
      wrongs.push(nW(wOther[i], '개', wNote[i] + '. ' + fTxt + '.', 'n = ' + n + '를 공식에 넣어요: ' + fTxt + '.'));
    }
    wrongs.push(nW(ansN + 1, '개', '하나 더 셌어요.', fTxt + '.'));
    return mkQ(2, q, ans, wrongs, sol, vis, { kind: 'x2_namedCount', shape: kind, n: n, what: what });
  }

  /* ---------- 2-프로 ⑤ : 개수에서 도형 이름 찾기 ---------- */
  function x2_fromCountFindShape() {
    var n = pick([3, 4, 5, 6, 7]);
    var kind = pick(['prism', 'pyramid']);
    var what = pick(kind === 'prism' ? ['vertices', 'edges', 'faces'] : ['edges', 'vertices', 'faces']);
    var cntOf = function (kk, nn, ww) { if (kk === 'prism') return ww === 'vertices' ? 2 * nn : ww === 'edges' ? 3 * nn : nn + 2; return ww === 'vertices' ? nn + 1 : ww === 'edges' ? 2 * nn : nn + 1; };
    var label = { faces: '면', edges: '모서리', vertices: '꼭짓점' }[what];
    var cnt = cntOf(kind, n, what);
    var nm = shapeName(kind, n);
    var q = label + '이 <b>' + cnt + '개</b>인 <b>' + (kind === 'prism' ? '각기둥' : '각뿔') + '</b>은 무엇일까요?';
    var correct = tOpt(nm, nm);
    var otherName = kind === 'prism' ? 'pyramid' : 'prism';
    var wrongs = [];
    var cand = [n - 1, n + 1, n + 2, n - 2].filter(function (x) { return x >= 3 && x <= 8 && x !== n; });
    for (var i = 0; i < cand.length && wrongs.length < 3; i++) {
      var m = cand[i];
      var wnm = shapeName(kind, m);
      wrongs.push(tW(wnm, wnm, wnm + '의 ' + label + '은 ' + cntOf(kind, m, what) + '개예요. ' + cnt + '개가 되려면 ' + (kind === 'prism' ? (what === 'vertices' ? cnt + ' ÷ 2 = ' + n : what === 'edges' ? cnt + ' ÷ 3 = ' + n : cnt + ' − 2 = ' + n) : (what === 'edges' ? cnt + ' ÷ 2 = ' + n : cnt + ' − 1 = ' + n)) + ' → ' + nm + '!', 'n을 구해 보세요: ' + nm + '의 ' + label + ' = ' + cnt + '개'));
    }
    if (wrongs.length < 3) {
      var om = shapeName(otherName, n);
      wrongs.push(tW(om, om, om + '의 ' + label + '은 ' + cntOf(otherName, n, what) + '개예요.', (kind === 'prism' ? '각기둥' : '각뿔') + ' 문제예요! ' + nm));
    }
    var sol = solStep('① 공식을 세워요', (kind === 'prism'
      ? (what === 'vertices' ? 'n각기둥의 꼭짓점 = 2n' : what === 'edges' ? 'n각기둥의 모서리 = 3n' : 'n각기둥의 면 = n+2')
      : (what === 'edges' ? 'n각뿔의 모서리 = 2n' : what === 'vertices' ? 'n각뿔의 꼭짓점 = n+1' : 'n각뿔의 면 = n+1')) + ' = ' + cnt);
    var step2;
    if (kind === 'prism') step2 = what === 'vertices' ? '2n = ' + cnt + ' → n = ' + cnt + ' ÷ 2 = ' + n : what === 'edges' ? '3n = ' + cnt + ' → n = ' + cnt + ' ÷ 3 = ' + n : 'n + 2 = ' + cnt + ' → n = ' + cnt + ' − 2 = ' + n;
    else step2 = what === 'edges' ? '2n = ' + cnt + ' → n = ' + cnt + ' ÷ 2 = ' + n : 'n + 1 = ' + cnt + ' → n = ' + cnt + ' − 1 = ' + n;
    sol += solStep('② n 구하기', step2);
    sol += solStep('③ 이름', '밑면이 ' + polyName(n) + '형 → <b>' + nm + '</b>');
    sol += '<div class="sol-why">💡 개수에서 n(밑면의 변 수)을 먼저 구하면 도형의 이름을 알 수 있어요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 각기둥의 공식과 각뿔의 공식을 섞지 말고, 문제에서 준 개수와 공식을 맞춰요.</div>';
    sol += '<div class="sol-final">정답: ' + nm + '</div>';
    return mkQ(2, q, correct, wrongs, sol, '', { kind: 'x2_fromCountFindShape', shape: kind, n: n, what: what, cnt: cnt });
  }

  /* ---------- 2-프로 ⑥ : 전개도 보고 입체도형 맞히기 ---------- */
  function x2_netName() {
    var kind = pick(['prism', 'pyramid']), n = pick([3, 4, 5, 6]);
    var otherKind = kind === 'prism' ? 'pyramid' : 'prism';
    var nm = shapeName(kind, n);
    var q = '다음 전개도로 만들 수 있는 입체도형은 무엇일까요?';
    var vis = kind === 'prism' ? netPrismSVG(n, { w: 32, h: 58 }) : netPyramidSVG(n, { w: 44, sl: 54 });
    var cap = kind === 'prism' ? '접으면 옆면이 직사각형 ' + n + '개, 위·아래 밑면이 ' + polyName(n) + '형 2개!' : '접으면 옆면이 삼각형 ' + n + '개, 밑면이 ' + polyName(n) + '형 1개!';
    vis += '<div class="s61-qbar-cap">' + cap + '</div>';
    var correct = tOpt(nm, nm);
    var wrongs = [
      tW(shapeName(otherKind, n), shapeName(otherKind, n), kind === 'prism' ? '옆면이 모두 직사각형이고 밑면이 2개 → 각기둥! 각뿔의 옆면은 삼각형이에요.' : '옆면이 모두 삼각형이고 밑면이 1개 → 각뿔! 각기둥의 옆면은 직사각형이에요.', '옆면의 모양(직사각형/삼각형)을 보면 각기둥과 각뿔을 구별해요.'),
      tW(shapeName(kind, n + 1), shapeName(kind, n + 1), '밑면(색칠한 면)의 변이 ' + n + '개예요. ' + (n + 1) + '개가 아니에요.', '색칠한 밑면의 변 수를 세어 보세요: ' + n + '개 → ' + polyName(n) + '형!'),
      n > 3 ? tW(shapeName(kind, n - 1), shapeName(kind, n - 1), '밑면의 변이 ' + n + '개예요. ' + (n - 1) + '개가 아니에요.', '색칠한 밑면의 변 수를 세어 보세요: ' + n + '개 → ' + polyName(n) + '형!') : tW(shapeName(otherKind, n + 1), shapeName(otherKind, n + 1), '밑면의 변이 ' + n + '개이고 옆면 모양도 ' + (kind === 'prism' ? '직사각형' : '삼각형') + '이에요.', '밑면 ' + n + '각형 → ' + nm),
      tW(shapeName(otherKind, n + 1), shapeName(otherKind, n + 1), '밑면의 변도 ' + n + '개, 옆면 모양도 다르게 봤어요.', '밑면 ' + n + '각형 + ' + (kind === 'prism' ? '옆면 직사각형' : '옆면 삼각형') + ' → ' + nm)
    ];
    var sol = solStep('① 옆면의 모양 보기', kind === 'prism' ? '옆면이 직사각형 ' + n + '개 → 각기둥!' : '옆면이 삼각형 ' + n + '개 → 각뿔!');
    sol += solStep('② 밑면의 모양 보기', '밑면(색칠한 면)은 ' + polyName(n) + '형 ' + (kind === 'prism' ? '2개' : '1개'));
    sol += solStep('③ 이름', '<b>' + nm + '</b>');
    sol += '<div class="sol-why">💡 전개도에서 옆면이 직사각형이면 각기둥, 삼각형이면 각뿔! 밑면의 변 수가 도형 이름을 정해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 옆면의 모양과 밑면의 변 수를 둘 다 확인해야 해요.</div>';
    sol += '<div class="sol-final">정답: ' + nm + '</div>';
    return mkQ(2, q, correct, wrongs, sol, vis, { kind: 'x2_netName', shape: kind, n: n });
  }

  /* ---------- 2-레전드 ① : n각기둥 면의 수 + 꼭짓점 수 ---------- */
  function x2_deepSumFacesV() {
    var n = pick([3, 4, 5, 6, 7]);
    var ansN = (n + 2) + 2 * n;
    var ans = nOpt(ansN, '개');
    var q = '<b>' + polyName(n) + '기둥</b>에서 <b>면의 수</b>와 <b>꼭짓점 수</b>를 더하면 모두 얼마일까요?';
    var vis = prismSVG(n, { R: 42, H: 70 });
    var sol = solStep('① 면의 수', 'n각기둥의 면 = n + 2 = ' + n + ' + 2 = ' + (n + 2) + '개');
    sol += solStep('② 꼭짓점 수', 'n각기둥의 꼭짓점 = 2n = 2 × ' + n + ' = ' + (2 * n) + '개');
    sol += solStep('③ 더하기', (n + 2) + ' + ' + (2 * n) + ' = <b>' + ansN + '개</b> (3n + 2)');
    sol += '<div class="sol-why">💡 (n + 2) + 2n = <b>3n + 2</b>! n = ' + n + '을 넣으면 ' + (3 * n + 2) + '예요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 2n을 n으로 세면 ' + (2 * n + 2) + '이 되고, 3n(모서리 수)과 헷갈리면 ' + (3 * n) + '이 돼요!</div>';
    sol += '<div class="sol-final">정답: ' + ansN + '개</div>';
    var wrongs = [
      nW(3 * n, '개', '모서리 수(3n)와 헷갈렸어요. 면의 수 + 꼭짓점 수 = (n+2) + 2n!', (n + 2) + ' + ' + (2 * n) + ' = ' + ansN),
      nW(2 * n + 2, '개', '꼭짓점을 n개로만 세서 (n+2) + n = 2n+2가 되었어요.', '꼭짓점은 위·아래 밑면에 n개씩 → 2n = ' + (2 * n) + '개!'),
      nW(3 * n + 1, '개', '더할 때 하나를 덜 더했어요.', (n + 2) + ' + ' + (2 * n) + ' = ' + ansN),
      nW(4 * n + 2, '개', '꼭짓점을 2n이 아니라 3n으로 세었어요.', '꼭짓점은 2n = ' + (2 * n) + '개예요.')
    ];
    return mkQ(2, q, ans, wrongs, sol, vis, { kind: 'x2_deepSumFacesV', n: n });
  }

  /* ---------- 2-레전드 ② : 모서리 수로 각기둥 찾기 ---------- */
  function x2_deepFromEdges() {
    var n = pick([3, 4, 5, 6, 7]);
    var E = 3 * n;
    var nm = polyName(n) + '기둥';
    var q = '모서리가 <b>' + E + '개</b>인 각기둥은 무엇일까요?';
    var correct = tOpt(nm, nm);
    var cand = [n - 1, n + 1, n + 2, n - 2].filter(function (x) { return x >= 3 && x <= 8 && x !== n; });
    var wrongs = [];
    for (var i = 0; i < cand.length && wrongs.length < 3; i++) {
      var m = cand[i]; var wnm = polyName(m) + '기둥';
      wrongs.push(tW(wnm, wnm, wnm + '의 모서리는 3 × ' + m + ' = ' + (3 * m) + '개예요. ' + E + '개가 아니에요.', '3n = ' + E + ' → n = ' + E + ' ÷ 3 = ' + n + ' → ' + nm));
    }
    wrongs.push(tW(polyName(n) + '뿔', polyName(n) + '뿔', polyName(n) + '뿔의 모서리는 2 × ' + n + ' = ' + (2 * n) + '개예요. 각기둥 공식 3n을 써야 해요.', '각기둥의 모서리 = 3n = ' + E + ' → n = ' + n));
    var sol = solStep('① 공식 세우기', 'n각기둥의 모서리 = 3n → 3n = ' + E);
    sol += solStep('② n 구하기', 'n = ' + E + ' ÷ 3 = ' + n);
    sol += solStep('③ 이름', '밑면이 ' + polyName(n) + '형 → <b>' + nm + '</b>');
    sol += '<div class="sol-why">💡 모서리 수에서 n을 구할 때는 각기둥이면 3으로 나눠요(각뿔이면 2로 나눠요).</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 3n = ' + E + '에서 n을 구할 때 나누기를 잊지 마세요!</div>';
    sol += '<div class="sol-final">정답: ' + nm + '</div>';
    return mkQ(2, q, correct, wrongs, sol, '', { kind: 'x2_deepFromEdges', n: n, cnt: E });
  }

  /* ---------- 2-레전드 ③ : 각기둥과 각뿔의 모서리 수 차 ---------- */
  function x2_deepDiffPrismPyr() {
    var n = pick([3, 4, 5, 6, 7]);
    var ansN = n; /* 3n - 2n */
    var ans = nOpt(ansN, '개');
    var q = '밑면이 <b>' + polyName(n) + '형</b>인 각기둥과 각뿔이 있어요. 각기둥의 모서리 수에서 각뿔의 모서리 수를 빼면 얼마일까요?';
    var vis = prismSVG(n, { R: 36, H: 60 }) + pyramidSVG(n, { R: 36, H: 60 });
    var sol = solStep('① 각기둥의 모서리', '3n = 3 × ' + n + ' = ' + (3 * n) + '개');
    sol += solStep('② 각뿔의 모서리', '2n = 2 × ' + n + ' = ' + (2 * n) + '개');
    sol += solStep('③ 빼기', (3 * n) + ' − ' + (2 * n) + ' = <b>' + n + '개</b> (3n − 2n = n)');
    sol += '<div class="sol-why">💡 각기둥은 세로 모서리 n개가 더 있어요. 그래서 모서리 수의 차는 3n − 2n = <b>n개</b>!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 면의 수 차이(2n+2 − (n+1)? 아니 1)와 헷갈리지 마세요. 각뿔은 밑면이 1개, 각기둥은 2개라 면의 수 차이는 1이에요.</div>';
    sol += '<div class="sol-final">정답: ' + n + '개</div>';
    var wrongs = [
      nW(2 * n, '개', '각뿔의 모서리 수(2n)를 그대로 답으로 썼어요.', (3 * n) + ' − ' + (2 * n) + ' = ' + n),
      nW(1, '개', '면의 수 차이(1)와 헷갈렸어요. 모서리 수 차이는 3n − 2n = n!', (3 * n) + ' − ' + (2 * n) + ' = ' + n),
      nW(3 * n, '개', '각기둥의 모서리 수에서 빼지 않았어요.', '각뿔의 모서리 ' + (2 * n) + '개를 빼요: ' + (3 * n) + ' − ' + (2 * n) + ' = ' + n),
      nW(n + 1, '개', '하나를 더 뺐어요.', (3 * n) + ' − ' + (2 * n) + ' = ' + n + '개예요.')
    ];
    return mkQ(2, q, ans, wrongs, sol, vis, { kind: 'x2_deepDiffPrismPyr', n: n });
  }

  /* ---------- 2-레전드 ④ : 면의 수로 각기둥의 꼭짓점 구하기 ---------- */
  function x2_deepFacesToV() {
    var n = pick([3, 4, 5, 6, 7]);
    var F = n + 2, V = 2 * n;
    var ans = nOpt(V, '개');
    var q = '면이 <b>' + F + '개</b>인 각기둥의 꼭짓점은 모두 몇 개일까요?';
    var sol = solStep('① 면의 수로 n 찾기', 'n각기둥의 면 = n + 2 = ' + F + ' → n = ' + F + ' − 2 = ' + n);
    sol += solStep('② 밑면의 모양', '밑면은 ' + polyName(n) + '형 → ' + polyName(n) + '기둥');
    sol += solStep('③ 꼭짓점 수', '2n = 2 × ' + n + ' = <b>' + V + '개</b>');
    sol += '<div class="sol-why">💡 면의 수에서 바로 꼭짓점을 구하지 말고, 먼저 <b>n(밑면의 변 수)</b>을 구해요: n = 면의 수 − 2.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 면의 수 ' + F + '을 그대로 답으로 쓰면 안 돼요! n = ' + n + '을 먼저 구해 2n을 계산해요.</div>';
    sol += '<div class="sol-final">정답: ' + V + '개</div>';
    var wrongs = [
      nW(F, '개', '면의 수 ' + F + '을 그대로 답으로 썼어요.', 'n = ' + F + ' − 2 = ' + n + ' → 꼭짓점 = 2n = ' + V + '개'),
      nW(3 * n, '개', '모서리 수(3n)를 구했어요.', '꼭짓점 = 2n = ' + V + '개예요.'),
      nW(n, '개', '밑면 한 개의 꼭짓점 수(n)만 셌어요.', '위·아래 밑면에 ' + n + '개씩 → 2 × ' + n + ' = ' + V + '개'),
      nW(V + 1, '개', '꼭짓점을 하나 더 셌어요.', '2 × ' + n + ' = ' + V + '개예요.'),
      nW(V - 1, '개', '꼭짓점을 하나 덜 셌어요.', '2 × ' + n + ' = ' + V + '개예요.')
    ];
    return mkQ(2, q, ans, wrongs, sol, '', { kind: 'x2_deepFacesToV', n: n, cnt: F });
  }

  /* ---------- 2-레전드 ⑤ : 전개도로 만든 입체도형의 모서리/꼭짓점 수 ---------- */
  function x2_deepNetCount() {
    var kind = pick(['prism', 'pyramid']), n = pick([3, 4, 5, 6]);
    var what = pick(['edges', 'vertices']);
    var label = what === 'edges' ? '모서리' : '꼭짓점';
    var ansN = kind === 'prism' ? (what === 'edges' ? 3 * n : 2 * n) : (what === 'edges' ? 2 * n : n + 1);
    var nm = shapeName(kind, n);
    var q = '다음 전개도로 만든 입체도형의 <b>' + label + '</b>은 모두 몇 개일까요?';
    var vis = kind === 'prism' ? netPrismSVG(n, { w: 32, h: 58 }) : netPyramidSVG(n, { w: 44, sl: 54 });
    vis += '<div class="s61-qbar-cap">' + (kind === 'prism' ? '옆면 직사각형 ' + n + '개 + 밑면 ' + polyName(n) + '형 2개' : '옆면 삼각형 ' + n + '개 + 밑면 ' + polyName(n) + '형 1개') + '</div>';
    var ans = nOpt(ansN, '개');
    var fTxt = kind === 'prism' ? (what === 'edges' ? 'n각기둥의 모서리 = 3n = 3 × ' + n + ' = ' + ansN + '개' : 'n각기둥의 꼭짓점 = 2n = 2 × ' + n + ' = ' + ansN + '개')
      : (what === 'edges' ? 'n각뿔의 모서리 = 2n = 2 × ' + n + ' = ' + ansN + '개' : 'n각뿔의 꼭짓점 = n + 1 = ' + n + ' + 1 = ' + ansN + '개');
    var sol = solStep('① 전개도에서 도형 알기', (kind === 'prism' ? '옆면이 직사각형 ' + n + '개, 밑면이 ' + polyName(n) + '형 2개 → ' : '옆면이 삼각형 ' + n + '개, 밑면이 ' + polyName(n) + '형 1개 → ') + '<b>' + nm + '</b>');
    sol += solStep('② 공식에 넣기', fTxt);
    sol += '<div class="sol-why">💡 전개도만 보고 각기둥/각뿔과 n을 알아낸 다음 공식에 넣어요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 옆면이 직사각형이면 각기둥(모서리 3n), 삼각형이면 각뿔(모서리 2n)이에요!</div>';
    sol += '<div class="sol-final">정답: ' + ansN + '개</div>';
    var otherWhat = what === 'edges' ? 'vertices' : 'edges';
    var wSameOther = kind === 'prism' ? (otherWhat === 'edges' ? 3 * n : 2 * n) : (otherWhat === 'edges' ? 2 * n : n + 1);
    var wKindOther = kind === 'prism' ? (what === 'edges' ? 2 * n : n + 1) : (what === 'edges' ? 3 * n : 2 * n);
    var wrongs = [
      nW(wSameOther, '개', label + '이 아니라 ' + (otherWhat === 'edges' ? '모서리' : '꼭짓점') + ' 수를 구했어요.', fTxt),
      nW(wKindOther, '개', kind === 'prism' ? '각뿔의 공식을 썼어요. 옆면이 직사각형이므로 각기둥!' : '각기둥의 공식을 썼어요. 옆면이 삼각형이므로 각뿔!', fTxt),
      nW(ansN + 1, '개', '하나 더 셌어요.', fTxt),
      nW(ansN - 1, '개', '하나 덜 셌어요.', fTxt)
    ];
    return mkQ(2, q, ans, wrongs, sol, vis, { kind: 'x2_deepNetCount', shape: kind, n: n, what: what });
  }

  /* ============================================================
     2단원 📝 문장제 (5종)
     ============================================================ */
  function x2_storyTent() {
    var n = pick([4, 5, 6]);
    var ansN = 3 * n;
    var nm = polyName(n) + '기둥';
    var ans = nOpt(ansN, '개');
    var q = '밑면이 ' + polyName(n) + '형인 각기둥 모양의 텐트 골조를 막대로 만들려고 합니다. 막대는 모두 몇 개 필요할까요?';
    var sol = solStep('① 무엇을 구하나요?', '골조를 이루는 막대는 입체도형의 <b>모서리</b>와 같아요. → ' + nm + '의 모서리 수');
    sol += solStep('② 공식 세우기', 'n각기둥의 모서리 = 3n = 3 × ' + n);
    sol += solStep('③ 계산', '3 × ' + n + ' = <b>' + ansN + '개</b>');
    sol += '<div class="sol-why">💡 텐트 골조 막대 = 모서리! 밑면 모서리 ' + n + ' + ' + n + ' + 세로 막대 ' + n + ' = ' + ansN + '개예요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 세로 막대 ' + n + '개를 빼먹지 마세요! 2n = ' + (2 * n) + '개가 아니에요.</div>';
    sol += '<div class="sol-final">정답: ' + ansN + '개</div>';
    var wrongs = [
      nW(2 * n, '개', '세로 막대 ' + n + '개를 빼먹었어요.', '밑면 ' + n + ' × 2 + 세로 ' + n + ' = ' + ansN + '개'),
      nW(n, '개', '밑면 한 개의 막대만 셌어요.', '3 × ' + n + ' = ' + ansN + '개'),
      nW(n + 2, '개', '면의 수(n+2)를 구했어요. 막대는 면이 아니라 모서리!', '모서리 = 3 × ' + n + ' = ' + ansN + '개'),
      nW(ansN + 1, '개', '막대를 하나 더 셌어요.', '3 × ' + n + ' = ' + ansN + '개예요.')
    ];
    return mkQ(2, q, ans, wrongs, sol, '', { kind: 'x2_storyTent', n: n, story: true });
  }
  function x2_storyTower() {
    var n = pick([4, 5, 6, 7]);
    var ansN = n + 1;
    var nm = polyName(n) + '뿔';
    var ans = nOpt(ansN, '개');
    var q = '밑면이 ' + polyName(n) + '형인 각뿔 모양의 탑을 만들고 꼭짓점마다 공을 붙이려고 합니다. 공은 모두 몇 개 필요할까요?';
    var sol = solStep('① 무엇을 구하나요?', '꼭짓점마다 공을 붙이므로 ' + nm + '의 <b>꼭짓점 수</b>를 구해요.');
    sol += solStep('② 공식 세우기', 'n각뿔의 꼭짓점 = n + 1');
    sol += solStep('③ 계산', n + ' + 1 = <b>' + ansN + '개</b> (밑면 ' + n + '개 + 꼭대기 1개)');
    sol += '<div class="sol-why">💡 각뿔의 꼭짓점 = 밑면 꼭짓점 n개 + 꼭대기 1개 = n + 1개!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 꼭대기 꼭짓점 1개를 빼먹으면 ' + n + '개가 되어 틀려요.</div>';
    sol += '<div class="sol-final">정답: ' + ansN + '개</div>';
    var wrongs = [
      nW(n, '개', '꼭대기 꼭짓점 1개를 빼먹었어요.', '밑면 ' + n + '개 + 꼭대기 1개 = ' + ansN + '개'),
      nW(2 * n, '개', '모서리 수(2n)를 구했어요. 공은 꼭짓점에 붙여요!', '꼭짓점 = ' + n + ' + 1 = ' + ansN + '개'),
      nW(n + 2, '개', '각기둥의 꼭짓점처럼 위·아래 밑면이 두 개라고 생각했어요.', '각뿔은 밑면이 1개! ' + n + ' + 1 = ' + ansN + '개'),
      nW(ansN + 1, '개', '공을 하나 더 셌어요.', '밑면 ' + n + '개 + 꼭대기 1개 = ' + ansN + '개예요.')
    ];
    return mkQ(2, q, ans, wrongs, sol, '', { kind: 'x2_storyTower', n: n, story: true });
  }
  function x2_storyBox() {
    var n = pick([4, 5, 6]);
    var ansN = n + 2;
    var nm = polyName(n) + '기둥';
    var ans = nOpt(ansN, '장');
    var q = '옆면이 직사각형 <b>' + n + '개</b>인 각기둥 모양의 상자를 만들려고 합니다. 이 상자의 면은 모두 몇 장일까요?';
    var sol = solStep('① 어떤 각기둥인가요?', '옆면이 직사각형 ' + n + '개 → 밑면이 ' + polyName(n) + '형인 ' + nm);
    sol += solStep('② 공식 세우기', 'n각기둥의 면 = n + 2 (밑면 2장 + 옆면 ' + n + '장)');
    sol += solStep('③ 계산', '2 + ' + n + ' = <b>' + ansN + '장</b>');
    sol += '<div class="sol-why">💡 옆면의 개수 = 밑면의 변 수(n)! 면의 수 = 밑면 2장 + 옆면 n장 = n + 2장.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 옆면 ' + n + '장만 세면 밑면 2장을 빼먹어요! n+1은 각뿔의 면 수!</div>';
    sol += '<div class="sol-final">정답: ' + ansN + '장</div>';
    var wrongs = [
      nW(n, '장', '옆면 ' + n + '장만 세고 밑면 2장을 빼먹었어요.', '밑면 2장 + 옆면 ' + n + '장 = ' + ansN + '장'),
      nW(n + 1, '장', '각뿔의 면 공식(n+1)을 썼어요. 상자는 각기둥이라 밑면이 2장!', '밑면 2장 + 옆면 ' + n + '장 = ' + ansN + '장'),
      nW(3 * n, '장', '모서리 수(3n)를 구했어요. 면은 ' + ansN + '장이에요.', '면 = 밑면 2 + 옆면 ' + n + ' = ' + ansN + '장'),
      nW(ansN + 1, '장', '면을 하나 더 셌어요.', '2 + ' + n + ' = ' + ansN + '장이에요.')
    ];
    return mkQ(2, q, ans, wrongs, sol, '', { kind: 'x2_storyBox', n: n, story: true });
  }
  function x2_storyTrophy() {
    var n = pick([5, 6, 7]);
    var ansN = 2 * n;
    var nm = polyName(n) + '뿔';
    var ans = nOpt(ansN, '개');
    var q = '밑면이 ' + polyName(n) + '형인 각뿔 모양 트로피의 모서리를 금색 막대로 감싸려고 합니다. 막대는 모두 몇 개 필요할까요?';
    var sol = solStep('① 무엇을 구하나요?', '모서리를 감싸므로 ' + nm + '의 <b>모서리 수</b>를 구해요.');
    sol += solStep('② 공식 세우기', 'n각뿔의 모서리 = 밑면 모서리 ' + n + '개 + 옆 모서리 ' + n + '개 = 2n');
    sol += solStep('③ 계산', '2 × ' + n + ' = <b>' + ansN + '개</b>');
    sol += '<div class="sol-why">💡 각뿔의 모서리는 밑면 n개 + 꼭대기로 모이는 옆 모서리 n개 = 2n개!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 3n은 각기둥의 모서리 공식이에요. 각뿔에는 세로 모서리가 없어요!</div>';
    sol += '<div class="sol-final">정답: ' + ansN + '개</div>';
    var wrongs = [
      nW(3 * n, '개', '각기둥의 모서리 공식(3n)을 썼어요.', '각뿔 모서리 = 2 × ' + n + ' = ' + ansN + '개'),
      nW(n + 1, '개', '꼭짓점 수(n+1)를 구했어요. 막대는 모서리에!', '모서리 = 밑면 ' + n + ' + 옆 ' + n + ' = ' + ansN + '개'),
      nW(n, '개', '밑면 모서리만 셌어요. 옆 모서리 ' + n + '개도 있어요!', n + ' + ' + n + ' = ' + ansN + '개'),
      nW(ansN + 1, '개', '막대를 하나 더 셌어요.', '2 × ' + n + ' = ' + ansN + '개예요.')
    ];
    return mkQ(2, q, ans, wrongs, sol, '', { kind: 'x2_storyTrophy', n: n, story: true });
  }
  function x2_storyBallBox() {
    var n = pick([3, 4, 5]);
    var ansN = 2 * n;
    var nm = polyName(n) + '기둥';
    var ans = nOpt(ansN, '장');
    var q = '밑면이 ' + polyName(n) + '형인 각기둥 모양의 야구공 상자의 꼭짓점마다 스티커를 붙이려고 합니다. 스티커는 모두 몇 장 필요할까요?';
    var sol = solStep('① 무엇을 구하나요?', '꼭짓점마다 스티커를 붙이므로 ' + nm + '의 <b>꼭짓점 수</b>를 구해요.');
    sol += solStep('② 공식 세우기', 'n각기둥의 꼭짓점 = 2n (위 밑면 ' + n + '개 + 아래 밑면 ' + n + '개)');
    sol += solStep('③ 계산', '2 × ' + n + ' = <b>' + ansN + '장</b>');
    sol += '<div class="sol-why">💡 위·아래 밑면에 꼭짓점이 ' + n + '개씩 있어요. 2n = ' + ansN + '개!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 밑면 한 개만 세면 ' + n + '개가 되어 틀려요. 위·아래 두 밑면 모두 세요!</div>';
    sol += '<div class="sol-final">정답: ' + ansN + '장</div>';
    var wrongs = [
      nW(n, '장', '밑면 한 개의 꼭짓점만 셌어요.', '위 ' + n + ' + 아래 ' + n + ' = ' + ansN + '장'),
      nW(3 * n, '장', '모서리 수(3n)를 구했어요.', '꼭짓점 = 2 × ' + n + ' = ' + ansN + '장'),
      nW(n + 2, '장', '면의 수(n+2)를 구했어요. 스티커는 꼭짓점에!', '꼭짓점 = 2n = ' + ansN + '장'),
      nW(ansN + 1, '장', '스티커를 하나 더 셌어요.', '2 × ' + n + ' = ' + ansN + '장이에요.')
    ];
    return mkQ(2, q, ans, wrongs, sol, '', { kind: 'x2_storyBallBox', n: n, story: true });
  }

  var S2_EASY = [x2_partName, x2_prismName, x2_prismVertices, x2_prismEdges, x2_pyramidFaces, x2_shapeNameSVG];
  var S2_HARD = [x2_pyramidEdges, x2_pyramidVertices, x2_prismFaces, x2_namedCount, x2_fromCountFindShape, x2_netName];
  var S2_DEEP = [x2_deepSumFacesV, x2_deepFromEdges, x2_deepDiffPrismPyr, x2_deepFacesToV, x2_deepNetCount];
  var S2_STORY = [
    ['x2_story_tent', x2_storyTent],
    ['x2_story_tower', x2_storyTower],
    ['x2_story_box', x2_storyBox],
    ['x2_story_trophy', x2_storyTrophy],
    ['x2_story_ballbox', x2_storyBallBox]
  ];

  /* ============================================================
     UNIT 3 — 소수의 나눗셈
     루키(easy) · 프로(hard) · 레전드(deep) · 📝 문장제(story)
     ============================================================ */
  function divDec(num, k, den, outK) {
    /* value = (num / 10^k) / den → outK 자리로 반올림해 문자열 */
    var scaled = Math.round(num * Math.pow(10, outK) / (Math.pow(10, k) * den));
    return decStr(scaled, outK);
  }
  /* 자리값 표 (1 | · | 0.1 | 0.01 | 0.001 — 아래 정렬) */
  function pvTableHTML(rowsStr) {
    var head = ['십', '일', '·', '0.1', '0.01', '0.001'];
    var h = '<div class="s61-pv">';
    h += '<div class="s61-pv-row head">' + head.map(function (t) { return '<span class="s61-pv-h' + (t === '·' ? ' dot' : '') + '">' + t + '</span>'; }).join('') + '</div>';
    rowsStr.forEach(function (r, ri) {
      var parts = String(r).split('.'); var iPart = parts[0] || '0', dPart = parts[1] || '';
      var tens = iPart.length > 1 ? iPart.slice(0, iPart.length - 1) : '';
      var ones = iPart.length > 1 ? iPart.slice(-1) : iPart;
      var cells = [tens, ones, '·', dPart[0] || '', dPart[1] || '', dPart[2] || ''];
      h += '<div class="s61-pv-row' + (ri === 0 ? ' n1' : ' n2') + '">' + cells.map(function (c, i) { return '<span class="s61-pv-c' + (i === 2 ? ' dot' : '') + (c ? '' : ' blank') + '">' + (c || '') + '</span>'; }).join('') + '</div>';
    });
    h += '</div>';
    return h;
  }
  function x3ZeroPadCombos(ns) {
    var out = [];
    ns.forEach(function (nn) { for (var HH = 12; HH <= 99; HH++) { if (HH % nn === 0) continue; var q2 = HH * 10 / nn; if (Number.isInteger(q2) && q2 % 10 !== 0) out.push([nn, HH, q2]); } });
    return out;
  }
  function x3Gen1() {
    /* H(십분의1 스케일) ÷ n 이 정확히 소수 한 자리로 떨어지는 조합 */
    var n = pick([2, 3, 4, 5]);
    var q1 = rnd(1, 4), q2 = rnd(1, Math.floor(9 / n));
    var I = n * q1, T = n * q2;
    return { n: n, I: I, T: T, q1: q1, q2: q2, H: 10 * I + T, ansH: 10 * q1 + q2 };
  }

  /* ---------- 3-루키 ① : (소수 한 자리)÷(자연수) — 자리값끼리 나누기 ---------- */
  function x3_dec1DivNExact() {
    var g = x3Gen1(), n = g.n, H = g.H, ansH = g.ansH, I = g.I, T = g.T, q1 = g.q1, q2 = g.q2;
    var ans = { h: d1(ansH), txt: d1(ansH) };
    var q = '<b>' + d1(H) + ' ÷ ' + n + '</b>의 몫은 얼마일까요?<br>자리값끼리 나누어 보세요: (' + I + ' ÷ ' + n + ') + (' + d1(T) + ' ÷ ' + n + ')';
    var vis = '<div class="s61-qpv">' + pvTableHTML([d1(H), d1(ansH)]) + '<div class="s61-qbar-cap">' + I + ' ÷ ' + n + ' = ' + q1 + ' · ' + d1(T) + ' ÷ ' + n + ' = ' + d1(q2) + ' → ' + d1(ansH) + '</div></div>';
    var sol = solStep('① 정수 부분 나누기', I + ' ÷ ' + n + ' = ' + q1);
    sol += solStep('② 소수 부분 나누기', d1(T) + ' ÷ ' + n + ' = ' + d1(q2) + ' (' + T + ' ÷ ' + n + ' = ' + q2 + ' → 0.' + q2 + ')');
    sol += solStep('③ 합치기', q1 + ' + ' + d1(q2) + ' = <b>' + d1(ansH) + '</b>');
    sol += '<div class="sol-why">💡 ' + d1(H) + '을 ' + n + '으로 나눌 때는 정수 부분과 소수 부분을 <b>자리값끼리</b> 나눠서 더해요. 소수점 위치는 그대로!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 소수 부분 ' + d1(T) + '을 나누지 않고 그대로 붙이면 ' + d1(g.q1 * 10 + T) + '이 되어 틀려요!</div>';
    sol += '<div class="sol-final">정답: ' + d1(ansH) + '</div>';
    var wrongs = [
      { h: d1(g.q1 * 10 + T), txt: d1(g.q1 * 10 + T), why: '소수 부분 ' + d1(T) + '을 나누지 않고 그대로 붙였어요.', tip: d1(T) + ' ÷ ' + n + ' = ' + d1(q2) + '로 계산해요!' },
      { h: d1(I * 10 + q2), txt: d1(I * 10 + q2), why: '정수 부분 ' + I + '은 그대로 두고 소수 부분만 나눴어요.', tip: I + ' ÷ ' + n + ' = ' + q1 + '도 계산해요!' },
      { h: String(ansH), txt: String(ansH), why: '소수점을 찍지 않았어요.', tip: '몫의 소수점 위치는 나누어지는 수의 소수점과 같은 자리예요 → ' + d1(ansH) },
      { h: d2(ansH), txt: d2(ansH), why: '소수점을 한 자리 더 왼쪽에 찍었어요.', tip: d1(T) + ' ÷ ' + n + ' = ' + d1(q2) + '이므로 소수 첫째 자리예요 → ' + d1(ansH) },
      { h: d1(ansH + 1), txt: d1(ansH + 1), why: '몫을 하나 더 크게 계산했어요.', tip: I + ' ÷ ' + n + ' = ' + q1 + ', ' + d1(T) + ' ÷ ' + n + ' = ' + d1(q2) + ' → ' + d1(ansH) }
    ];
    return mkQ(3, q, ans, wrongs, sol, vis, { kind: 'x3_dec1DivNExact', H: H, n: n, I: I, T: T, q1: q1, q2: q2, ansH: ansH });
  }

  /* ---------- 3-루키 ② : 소수 부분만 나누기 (T ÷ n) ---------- */
  function x3_tenthsDivN() {
    var g = x3Gen1(), n = g.n, H = g.H, T = g.T, q2 = g.q2;
    var ans = { h: d1(q2), txt: d1(q2) };
    var q = '<b>' + d1(H) + ' ÷ ' + n + '</b>을 자리값끼리 나눌 때, 소수 부분 <b>' + d1(T) + ' ÷ ' + n + '</b>의 몫은 얼마일까요?';
    var sol = solStep('① 소수 부분은 몇 칸?', d1(T) + '은 0.1이 ' + T + '개예요.');
    sol += solStep('② 0.1 칸을 나누기', T + ' ÷ ' + n + ' = ' + q2 + ' → 0.1이 ' + q2 + '개 = <b>' + d1(q2) + '</b>');
    sol += '<div class="sol-why">💡 ' + d1(T) + ' ÷ ' + n + '은 ' + T + ' ÷ ' + n + '을 계산한 뒤 소수 첫째 자리에 쓰면 돼요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + T + ' ÷ ' + n + ' = ' + q2 + '에서 소수점을 잊지 마세요! 0.1이 ' + q2 + '개니까 ' + d1(q2) + '! </div>';
    sol += '<div class="sol-final">정답: ' + d1(q2) + '</div>';
    var wrongs = [
      { h: String(q2), txt: String(q2), why: '소수점을 찍지 않고 ' + q2 + '이라고 썼어요.', tip: '0.1이 ' + q2 + '개니까 ' + d1(q2) + '이에요.' },
      { h: d2(q2), txt: d2(q2), why: '소수점을 한 자리 더 왼쪽에 찍었어요.', tip: d1(T) + '은 0.1이 ' + T + '개 → 몫도 0.1 자리까지예요: ' + d1(q2) },
      { h: d1(T), txt: d1(T), why: '나누지 않고 소수 부분을 그대로 두었어요.', tip: T + ' ÷ ' + n + ' = ' + q2 + ' → ' + d1(q2) },
      { h: d1(q2 * 2), txt: d1(q2 * 2), why: '몫을 두 배로 크게 계산했어요.', tip: T + ' ÷ ' + n + ' = ' + q2 + '예요.' },
      { h: d1(q2 + 1), txt: d1(q2 + 1), why: '몫을 하나 더 크게 계산했어요.', tip: T + ' ÷ ' + n + ' = ' + q2 + '예요.' }
    ];
    return mkQ(3, q, ans, wrongs, sol, '', { kind: 'x3_tenthsDivN', H: H, n: n, T: T, q2: q2 });
  }

  /* ---------- 3-루키 ③ : 몫의 소수점 위치 (H ÷ n = ?) ---------- */
  function x3_quotientPoint() {
    var g = x3Gen1(), n = g.n, H = g.H, ansH = g.ansH, I = g.I, T = g.T;
    var ans = { h: d1(ansH), txt: d1(ansH) };
    var q = '<b>' + d1(H) + ' ÷ ' + n + '</b>의 몫으로 알맞은 것은?<br><span class="s61-eq">몫의 소수점은 어디에 찍을까요?</span>';
    var sol = solStep('① 나누어지는 수의 소수점', d1(H) + '의 소수점은 일의 자리와 소수 첫째 자리 사이에 있어요.');
    sol += solStep('② 몫의 소수점 위치', '나누어떨어질 때 몫의 소수점은 나누어지는 수의 소수점과 <b>같은 자리</b>에 찍어요.');
    sol += solStep('③ 계산', I + ' ÷ ' + n + ' = ' + g.q1 + ', ' + d1(T) + ' ÷ ' + n + ' = ' + d1(g.q2) + ' → <b>' + d1(ansH) + '</b>');
    sol += '<div class="sol-why">💡 몫의 소수점 위치는 나누어지는 수의 소수점과 같은 높이에 찍어요: ' + d1(H) + ' → ' + d1(ansH) + '.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 소수점을 찍지 않거나(' + ansH + ') 한 자리 더 내리면(' + d2(ansH) + ') 안 돼요!</div>';
    sol += '<div class="sol-final">정답: ' + d1(ansH) + '</div>';
    var wrongs = [
      { h: String(ansH), txt: String(ansH), why: '소수점을 찍지 않았어요.', tip: '나누어지는 수의 소수점과 같은 자리에 찍어요 → ' + d1(ansH) },
      { h: d2(ansH), txt: d2(ansH), why: '소수점을 한 자리 더 왼쪽에 찍었어요.', tip: I + ' ÷ ' + n + ' = ' + g.q1 + '이므로 일의 자리는 ' + g.q1 + ' — 소수점은 그 뒤에!' },
      { h: d1(g.q1 * 10 + T), txt: d1(g.q1 * 10 + T), why: '소수 부분 ' + d1(T) + '을 나누지 않고 그대로 붙였어요.', tip: d1(T) + ' ÷ ' + n + ' = ' + d1(g.q2) },
      { h: d2(H), txt: d2(H), why: '나누지 않고 나누어지는 수를 그대로 썼어요.', tip: d1(H) + ' ÷ ' + n + '을 계산해요: ' + d1(ansH) }
    ];
    return mkQ(3, q, ans, wrongs, sol, '', { kind: 'x3_quotientPoint', H: H, n: n, ansH: ansH });
  }

  /* ---------- 3-루키 ④ : (자연수)÷(자연수) 몫을 소수로 (한 자리) ---------- */
  function x3_natDivNatDecEasy() {
    var d, c, q10, guard = 0;
    do { d = pick([2, 4, 5]); c = rnd(1, 9); q10 = c * 10 / d; guard++; } while ((!Number.isInteger(q10) || q10 % 10 === 0) && guard < 60);
    if (!Number.isInteger(q10) || q10 % 10 === 0) { c = 3; d = 2; q10 = 15; }
    var ans = { h: d1(q10), txt: d1(q10) };
    var q = '<b>' + c + ' ÷ ' + d + '</b>의 몫을 소수로 나타내면?<br>정수 부분이 남으면 나누어떨어질 때까지 계속 나눠요.';
    var sol = solStep('① 나눗셈 해 보기', c + ' ÷ ' + d + '은 ' + Math.floor(c / d) + '이 남고 딱 떨어지지 않아요.');
    sol += solStep('② 0을 붙여 계속', c + '에 0을 붙여 ' + (c * 10) + ' → ' + (c * 10) + ' ÷ ' + d + ' = ' + q10);
    sol += solStep('③ 소수점 찍기', '0을 붙인 자리는 소수 첫째 자리 → 몫은 <b>' + d1(q10) + '</b>');
    sol += '<div class="sol-why">💡 (자연수) ÷ (자연수)도 몫이 딱 떨어지지 않으면 0을 붙여 계속 나눠 소수로 나타내요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 나머지를 버리고 ' + Math.floor(c / d) + '이라고 하면 안 돼요! 0을 붙여 계속 나눠요.</div>';
    sol += '<div class="sol-final">정답: ' + d1(q10) + '</div>';
    var wrongs = [
      { h: String(q10), txt: String(q10), why: '소수점을 찍지 않았어요.', tip: '0을 붙여 나눈 자리는 소수 첫째 자리 → ' + d1(q10) },
      { h: String(Math.floor(c / d)), txt: String(Math.floor(c / d)), why: '나머지를 버리고 정수 몫만 썼어요.', tip: c + '에 0을 붙여 계속 나누면 ' + d1(q10) },
      { h: d2(q10), txt: d2(q10), why: '소수점을 한 자리 더 왼쪽에 찍었어요.', tip: (c * 10) + ' ÷ ' + d + ' = ' + q10 + '이니까 소수 첫째 자리까지예요 → ' + d1(q10) },
      { h: d1(q10 + 1), txt: d1(q10 + 1), why: '몫을 하나 더 크게 계산했어요.', tip: (c * 10) + ' ÷ ' + d + ' = ' + q10 + '예요.' }
    ];
    return mkQ(3, q, ans, wrongs, sol, '', { kind: 'x3_natDivNatDecEasy', c: c, d: d, q10: q10 });
  }

  /* ---------- 3-루키 ⑤ : 몫이 가장 큰 나눗셈 찾기 ---------- */
  function x3_compareQuotient() {
    var H = rnd(24, 96);
    var ns = shuf([2, 3, 4, 5, 6]).slice(0, 4);
    var minN = Math.min.apply(null, ns);
    var q = '나누어지는 수는 ' + d1(H) + '로 같고 나누는 수만 다릅니다. <b>몫이 가장 큰</b> 것은?';
    var correct = tOpt(d1(H) + ' <b>÷ ' + minN + '</b>', d1(H) + ' ÷ ' + minN);
    var wrongs = ns.filter(function (n) { return n !== minN; }).map(function (n) {
      var v = divDec(H, 1, n, 3), vm = divDec(H, 1, minN, 3);
      return tW(d1(H) + ' ÷ ' + n, d1(H) + ' ÷ ' + n, '÷ ' + n + '의 몫은 ' + v + '으로, ÷' + minN + '의 몫 ' + vm + '보다 작아요.', '나누어지는 수가 같을 때는 <b>나누는 수가 작을수록</b> 몫이 커져요!');
    });
    var sorted = ns.slice().sort(function (a, b) { return a - b; });
    var sol = solStep('① 무엇이 같나요?', '나누어지는 수 ' + d1(H) + '가 모두 같아요. 나누는 수만 달라요.');
    sol += solStep('② 몫 비교', sorted.map(function (n) { return '÷ ' + n + ' → ' + divDec(H, 1, n, 3); }).join(' · '));
    sol += solStep('③ 가장 큰 몫', '나누는 수가 가장 작은 <b>÷ ' + minN + '</b>의 몫이 가장 커요.');
    sol += '<div class="sol-why">💡 똑같은 양을 적은 수로 나누면 한 몫이 커지고, 많은 수로 나누면 한 몫이 작아져요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 나누는 수가 크다고 몫이 큰 게 아니에요. 나누는 수와 몫은 반대!</div>';
    sol += '<div class="sol-final">정답: ' + correct.h + '</div>';
    return mkQ(3, q, correct, wrongs, sol, '', { kind: 'x3_compareQuotient', H: H, ns: ns, minN: minN });
  }

  /* ---------- 3-루키 ⑥ : 몫을 소수 첫째 자리까지 반올림 (간단) ---------- */
  function x3_roundSimple() {
    var n, H, Q2, guard = 0;
    do {
      n = pick([2, 5]); H = rnd(12, 99);
      if (H % n === 0) { guard++; continue; }
      Q2 = H * 10 / n;
      guard++;
    } while ((!Number.isInteger(Q2) || Q2 % 10 === 0) && guard < 80);
    if (!Number.isInteger(Q2) || Q2 % 10 === 0) { n = 2; H = 65; Q2 = 325; }
    var T1 = Math.floor(Q2 / 10 + 0.5);
    var ans = { h: d1(T1), txt: d1(T1) };
    var q = '<b>' + d1(H) + ' ÷ ' + n + ' = ' + d2(Q2) + '</b>일 때, 이 몫을 <b>소수 첫째 자리까지 반올림</b>하면?';
    var lastDigit = Q2 % 10;
    var sol = solStep('① 소수 둘째 자리 수 보기', d2(Q2) + '의 소수 둘째 자리 수는 <b>' + lastDigit + '</b>예요.');
    sol += solStep('② 반올림 규칙', lastDigit >= 5 ? lastDigit + '은 5 이상 → 소수 첫째 자리를 <b>1 올려요</b>.' : lastDigit + '은 4 이하 → 소수 둘째 자리부터 <b>버려요</b>.');
    sol += solStep('③ 반올림한 몫', d2(Q2) + ' → <b>' + d1(T1) + '</b>');
    sol += '<div class="sol-why">💡 반올림은 구하려는 자리 <b>바로 아래 자리 수</b>만 봐요: 5 이상이면 올림, 4 이하면 버림!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 버림(' + d1(Math.floor(Q2 / 10)) + ')이나 그냥 둘째 자리까지 쓰기(' + d2(Q2) + ')는 반올림이 아니에요!</div>';
    sol += '<div class="sol-final">정답: ' + d1(T1) + '</div>';
    var wrongs = [
      { h: d1(Math.floor(Q2 / 10)), txt: d1(Math.floor(Q2 / 10)), why: '소수 둘째 자리를 보고 반올림하지 않고 버렸어요.', tip: lastDigit >= 5 ? lastDigit + '은 5 이상이므로 올림 → ' + d1(T1) : lastDigit + '은 4 이하이므로 버림 → ' + d1(T1) },
      { h: d2(Q2), txt: d2(Q2), why: '반올림하지 않고 소수 둘째 자리까지 그대로 썼어요.', tip: '소수 첫째 자리까지 나타내야 해요 → ' + d1(T1) },
      { h: d1(T1 + 1), txt: d1(T1 + 1), why: '반올림한 값보다 하나 더 크게 썼어요.', tip: lastDigit >= 5 ? d2(Q2) + ' → ' + d1(T1) : lastDigit + '은 4 이하 → 버림 → ' + d1(T1) },
      { h: d1(T1 - 1), txt: d1(T1 - 1), why: '반올림한 값보다 하나 더 작게 썼어요.', tip: lastDigit >= 5 ? lastDigit + '은 5 이상 → 올림 → ' + d1(T1) : d2(Q2) + ' → ' + d1(T1) }
    ];
    return mkQ(3, q, ans, wrongs, sol, '', { kind: 'x3_roundSimple', H: H, n: n, Q2: Q2, T1: T1 });
  }

  /* ---------- 3-프로 ① : 0을 붙여 계속 나누기 (소수 한 자리 ÷ 자연수 → 두 자리) ---------- */
  function x3_dec1DivNZeroPad() {
    var cb = pick(x3ZeroPadCombos([3, 4, 5, 6, 8]));
    var n = cb[0], H = cb[1], Q2 = cb[2];
    var ans = { h: d2(Q2), txt: d2(Q2) };
    var q = '<b>' + d1(H) + ' ÷ ' + n + '</b>의 몫은 얼마일까요?<br>나누어떨어지지 않으면 <b>0을 붙여</b> 계속 나눠요.';
    var vis = '<div class="s61-qpv">' + pvTableHTML([d1(H), d2(Q2)]) + '<div class="s61-qbar-cap">' + d1(H) + ' = ' + H + '개(0.1) → 나머지가 나오면 0을 붙여 ' + (H * 10) + '개(0.01)로 계속!</div></div>';
    var sol = solStep('① 정수 부분 나누기', H + ' ÷ ' + n + ' = ' + Math.floor(H / n) + ' … ' + (H % n) + ' (0.1이 ' + H + '개)');
    sol += solStep('② 0을 붙여 계속', '나머지 ' + (H % n) + '(0.1)에 0을 붙이면 ' + (H * 10) + '(0.01) → ' + (H * 10) + ' ÷ ' + n + ' = ' + Q2);
    sol += solStep('③ 몫 쓰기', '0.01이 ' + Q2 + '개 → <b>' + d2(Q2) + '</b>');
    sol += '<div class="sol-why">💡 소수 ÷ 자연수도 나누어떨어지지 않으면 <b>0을 붙여</b> 자리를 한 칸 더 내려서 계속 나눠요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 나머지를 버리고 한 자리에서 멈추면 ' + d1(Math.floor(H / n)) + '이 되어 틀려요!</div>';
    sol += '<div class="sol-final">정답: ' + d2(Q2) + '</div>';
    var wrongs = [
      { h: d1(Math.floor(H / n)), txt: d1(Math.floor(H / n)), why: '0을 붙여 계속 나누지 않고 나머지를 버렸어요.', tip: (H % n) + '(0.1)에 0을 붙여 ' + (H * 10) + ' ÷ ' + n + ' = ' + Q2 + ' → ' + d2(Q2) },
      { h: d2(Q2 * 10), txt: d2(Q2 * 10), why: '소수점 위치를 한 자리 오른쪽으로 옮겼어요.', tip: '0.01이 ' + Q2 + '개니까 ' + d2(Q2) + '이에요.' },
      { h: d3(Q2), txt: d3(Q2), why: '0을 붙인 자리를 한 칸 더 내려 썼어요.', tip: '0을 한 번 붙였으므로 소수 둘째 자리까지예요 → ' + d2(Q2) },
      { h: d2(Q2 + 1), txt: d2(Q2 + 1), why: '마지막 자리 계산이 하나 어긋났어요.', tip: (H * 10) + ' ÷ ' + n + ' = ' + Q2 + '이에요.' },
      { h: d2(Q2 - 1), txt: d2(Q2 - 1), why: '마지막 자리 계산이 하나 어긋났어요.', tip: (H * 10) + ' ÷ ' + n + ' = ' + Q2 + '이에요.' }
    ];
    return mkQ(3, q, ans, wrongs, sol, vis, { kind: 'x3_dec1DivNZeroPad', H: H, n: n, Q2: Q2 });
  }

  /* ---------- 3-프로 ② : (소수 두 자리) ÷ (자연수) ---------- */
  function x3_dec2DivN() {
    var n = pick([2, 3, 4]);
    var Q2, H2, guard = 0;
    do { Q2 = rnd(105, 499); H2 = Q2 * n; guard++; } while ((Q2 % 10 === 0 || H2 > 999 || H2 % 10 === 0) && guard < 200);
    if (Q2 % 10 === 0 || H2 > 999 || H2 % 10 === 0) { n = 3; Q2 = 252; H2 = 756; }
    var ans = { h: d2(Q2), txt: d2(Q2) };
    var q = '<b>' + d2(H2) + ' ÷ ' + n + '</b>의 몫은 얼마일까요?';
    var vis = '<div class="s61-qpv">' + pvTableHTML([d2(H2), d2(Q2)]) + '<div class="s61-qbar-cap">' + d2(H2) + '의 소수점과 같은 자리에 몫의 소수점을 찍어요.</div></div>';
    var sol = solStep('① 정수 부분 나누기', Math.floor(H2 / 100) + ' ÷ ' + n + ' = ' + Math.floor(Math.floor(H2 / 100) / n) + ' … ' + (Math.floor(H2 / 100) % n));
    sol += solStep('② 소수 부분까지 차례대로', d2(H2) + '을 ' + n + '으로 나누면 ' + d2(Q2) + ' (' + d2(Q2) + ' × ' + n + ' = ' + d2(H2) + ')');
    sol += solStep('③ 소수점 위치 확인', '나누어지는 수의 소수점과 같은 자리에 찍어요 → <b>' + d2(Q2) + '</b>');
    sol += '<div class="sol-why">💡 소수 두 자리 ÷ 자연수도 자리값끼리 차례대로 나누고, 소수점은 나누어지는 수와 같은 자리에 찍어요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 몫의 소수점을 한 자리 옮기면 ' + d2(Q2 * 10) + '이 되어 10배나 커져요!</div>';
    sol += '<div class="sol-final">정답: ' + d2(Q2) + '</div>';
    var wrongs = [
      { h: d2(Q2 * 10), txt: d2(Q2 * 10), why: '몫의 소수점을 한 자리 오른쪽으로 옮겼어요.', tip: '소수점은 나누어지는 수와 같은 자리 → ' + d2(Q2) },
      { h: d3(Q2), txt: d3(Q2), why: '몫의 소수점을 한 자리 왼쪽으로 옮겼어요.', tip: '소수점은 나누어지는 수와 같은 자리 → ' + d2(Q2) },
      { h: d2(Q2 + 10), txt: d2(Q2 + 10), why: '소수 첫째 자리 계산이 어긋났어요.', tip: d2(Q2) + ' × ' + n + ' = ' + d2(H2) + '이에요.' },
      { h: d2(Q2 + 1), txt: d2(Q2 + 1), why: '소수 둘째 자리 계산이 하나 커요.', tip: d2(Q2) + ' × ' + n + ' = ' + d2(H2) + '이에요.' },
      { h: d2(Q2 - 1), txt: d2(Q2 - 1), why: '소수 둘째 자리 계산이 하나 작아요.', tip: d2(Q2) + ' × ' + n + ' = ' + d2(H2) + '이에요.' }
    ];
    return mkQ(3, q, ans, wrongs, sol, vis, { kind: 'x3_dec2DivN', H2: H2, n: n, Q2: Q2 });
  }

  /* ---------- 3-프로 ③ : 0을 두 번 붙여 계속 나누기 (소수 한 자리 ÷ 자연수 → 세 자리) ---------- */
  function x3_dec1DivNThreeDec() {
    var combos = [];
    [4, 8].forEach(function (nn) {
      for (var HH = 12; HH <= 99; HH++) {
        if (HH % nn === 0) continue;
        var q3 = HH * 100 / nn;
        if (Number.isInteger(q3) && q3 >= 100 && q3 <= 999 && q3 % 10 !== 0 && (HH * 10) % nn !== 0) combos.push({ n: nn, H: HH, Q3: q3 });
      }
    });
    var g = pick(combos), n = g.n, H = g.H, Q3 = g.Q3;
    var ans = { h: d3(Q3), txt: d3(Q3) };
    var q = '<b>' + d1(H) + ' ÷ ' + n + '</b>의 몫은 얼마일까요?<br>0을 붙여 계속 나눠 보세요.';
    var sol = solStep('① 한 자리씩 나누기', d1(H) + '을 ' + n + '으로 나누면 ' + d2(Math.floor(Q3 / 10)) + '이 남고, 아직 나누어떨어지지 않아요.');
    sol += solStep('② 0을 또 붙여서 계속', '나머지에 0을 붙여 계속 나누면 ' + (H * 100) + ' ÷ ' + n + ' = ' + Q3 + ' → 몫은 ' + d3(Q3));
    sol += solStep('③ 몫 쓰기', '0.001이 ' + (Q3 % 1000) + '개 → <b>' + d3(Q3) + '</b>');
    sol += '<div class="sol-why">💡 나누어떨어질 때까지 0을 붙여 계속 나눠요. 0을 두 번 붙이면 소수 셋째 자리까지 나타내요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 둘째 자리에서 멈추면 ' + d2(Math.floor(Q3 / 10)) + '이 되어 나머지가 남아요!</div>';
    sol += '<div class="sol-final">정답: ' + d3(Q3) + '</div>';
    var wrongs = [
      { h: d2(Math.floor(Q3 / 10)), txt: d2(Math.floor(Q3 / 10)), why: '0을 한 번만 붙이고 소수 둘째 자리에서 멈췄어요(나머지 버림).', tip: '나머지에 0을 또 붙여 계속 나누면 ' + d3(Q3) },
      { h: d3(Q3 * 10), txt: d3(Q3 * 10), why: '소수점을 한 자리 오른쪽으로 옮겼어요.', tip: '0.001이 ' + Q3 + '개 → ' + d3(Q3) },
      { h: d3(Q3 + 1), txt: d3(Q3 + 1), why: '마지막 자리 계산이 하나 커요.', tip: (H * 100) + ' ÷ ' + n + ' = ' + Q3 + '이에요.' },
      { h: d3(Q3 - 1), txt: d3(Q3 - 1), why: '마지막 자리 계산이 하나 작아요.', tip: (H * 100) + ' ÷ ' + n + ' = ' + Q3 + '이에요.' }
    ];
    return mkQ(3, q, ans, wrongs, sol, '', { kind: 'x3_dec1DivNThreeDec', H: H, n: n, Q3: Q3 });
  }

  /* ---------- 3-프로 ④ : 몫을 소수 첫째 자리까지 반올림 ---------- */
  function x3_roundTenths() {
    var n, H, guard = 0, T;
    do { n = pick([3, 6, 7]); H = rnd(14, 99); guard++; } while ((H % n === 0 || (H * 10) % n === 0) && guard < 40);
    if (H % n === 0 || (H * 10) % n === 0) H = H + 1;
    T = Math.floor(H / n + 0.5);
    var Q2 = Math.floor(H * 10 / n);
    var ans = { h: d1(T), txt: d1(T) };
    var q = '<b>' + d1(H) + ' ÷ ' + n + '</b>의 몫을 <b>소수 첫째 자리까지 반올림</b>하면?<br>(몫을 소수 둘째 자리까지 구해 본 뒤 반올림해요!)';
    var second = Q2 % 10;
    var sol = solStep('① 몫을 소수 둘째 자리까지', d1(H) + ' ÷ ' + n + ' = ' + d2(Q2) + '… (계속 나누면 ' + divDec(H, 1, n, 3) + '…)');
    sol += solStep('② 소수 둘째 자리 수 보기', '소수 둘째 자리 수는 <b>' + second + '</b> → ' + (second >= 5 ? '5 이상이므로 소수 첫째 자리를 올려요!' : '4 이하이므로 소수 둘째 자리부터 버려요!'));
    sol += solStep('③ 반올림', d2(Q2) + ' → <b>' + d1(T) + '</b>');
    sol += '<div class="sol-why">💡 반올림할 때는 <b>바로 아래 자리</b>의 수만 봐요. 소수 첫째 자리까지 → 소수 둘째 자리 수가 5 이상이면 올림!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 버림(' + d1(Math.floor(H / n)) + ')이나 둘째 자리까지 그대로(' + d2(Q2) + ')는 반올림이 아니에요.</div>';
    sol += '<div class="sol-final">정답: ' + d1(T) + '</div>';
    var wrongs = [
      { h: d1(Math.floor(H / n)), txt: d1(Math.floor(H / n)), why: '소수 둘째 자리 수를 보고 반올림하지 않고 버렸어요.', tip: second >= 5 ? second + '은 5 이상 → 올림 → ' + d1(T) : second + '은 4 이하 → 버림 → ' + d1(T) },
      { h: d2(Q2), txt: d2(Q2), why: '반올림하지 않고 소수 둘째 자리까지 구한 값을 그대로 썼어요.', tip: '소수 첫째 자리까지 반올림 → ' + d1(T) },
      { h: d1(T + 1), txt: d1(T + 1), why: '반올림한 값보다 하나 더 크게 썼어요.', tip: d2(Q2) + '의 소수 둘째 자리는 ' + second + ' → ' + d1(T) },
      { h: d1(T - 1), txt: d1(T - 1), why: '반올림한 값보다 하나 더 작게 썼어요.', tip: d2(Q2) + '의 소수 둘째 자리는 ' + second + ' → ' + d1(T) }
    ];
    return mkQ(3, q, ans, wrongs, sol, '', { kind: 'x3_roundTenths', H: H, n: n, T: T, Q2: Q2 });
  }

  /* ---------- 3-프로 ⑤ : (자연수) ÷ (자연수) 몫을 소수로 (2~3자리) ---------- */
  function x3_natDivNatDecHard() {
    var d, c, Q3, guard = 0;
    do { d = pick([4, 5, 8]); c = rnd(1, 13); if (c % d === 0) { guard++; continue; } Q3 = c * 1000 / d; guard++; } while ((!Number.isInteger(Q3)) && guard < 60);
    if (!Number.isInteger(Q3)) { d = 8; c = 5; Q3 = 625; }
    var ansS = decStr(Q3, 3), ans = { h: ansS, txt: ansS };
    var q = '<b>' + c + ' ÷ ' + d + '</b>의 몫을 소수로 나타내면?';
    var sol = solStep('① 정수 부분 나누기', c + ' ÷ ' + d + ' = ' + Math.floor(c / d) + ' … ' + (c % d));
    sol += solStep('② 0을 붙여 계속 나누기', '나머지 ' + (c % d) + '에 0을 붙여 ' + (c * 10) + ' ÷ ' + d + ' → 계속 나누면 몫은 ' + ansS);
    sol += solStep('③ 확인', ansS + ' × ' + d + ' = ' + c + ' ✓');
    sol += '<div class="sol-why">💡 몫이 딱 떨어지지 않으면 0을 붙여 계속 나눠 소수로 나타내요. 0을 붙인 만큼 소수 자리가 늘어나요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 나머지를 버리고 정수 몫 ' + Math.floor(c / d) + '만 쓰면 안 돼요!</div>';
    sol += '<div class="sol-final">정답: ' + ansS + '</div>';
    var trunc1 = decStr(Math.floor(c * 10 / d), 1);
    var wrongs = [
      { h: String(Math.floor(c / d)), txt: String(Math.floor(c / d)), why: '나머지를 버리고 정수 몫만 썼어요.', tip: c + '에 0을 붙여 계속 나누면 ' + ansS },
      { h: trunc1, txt: trunc1, why: '0을 붙여 계속 나누지 않고 소수 첫째 자리에서 멈췄어요.', tip: c + ' ÷ ' + d + ' = ' + ansS },
      { h: decStr(Q3 * 10, 3), txt: decStr(Q3 * 10, 3), why: '소수점을 한 자리 오른쪽으로 옮겼어요.', tip: ansS + ' × ' + d + ' = ' + c + '로 확인해요.' },
      { h: decStr(Q3 + 1, 3), txt: decStr(Q3 + 1, 3), why: '마지막 자리 계산이 하나 커요.', tip: c + ' ÷ ' + d + ' = ' + ansS },
      { h: decStr(Q3 - 1, 3), txt: decStr(Q3 - 1, 3), why: '마지막 자리 계산이 하나 작아요.', tip: c + ' ÷ ' + d + ' = ' + ansS }
    ];
    return mkQ(3, q, ans, wrongs, sol, '', { kind: 'x3_natDivNatDecHard', c: c, d: d, Q3: Q3, ansS: ansS });
  }

  /* ---------- 3-레전드 ① : □ ÷ n = 소수 → □ 구하기 ---------- */
  function x3_deepBlankDividend() {
    var n = pick([2, 3, 4]), A = rnd(12, 49), H = A * n, guard = 0;
    while ((H > 999) && guard++ < 30) { n = 2; A = rnd(12, 40); H = A * n; }
    if (A % 10 === 0) A += 1;
    if (H !== A * n) H = A * n;
    var ansS = d1(H);
    var ans = { h: ansS, txt: ansS };
    var q = '어떤 수를 ' + n + '으로 나누었더니 <b>' + d1(A) + '</b>가 되었습니다. 어떤 수는 얼마일까요?';
    var sol = solStep('① 관계를 식으로', '□ ÷ ' + n + ' = ' + d1(A));
    sol += solStep('② □ 구하기', '□ = ' + d1(A) + ' × ' + n + ' (나눗셈의 반대는 곱셈!)');
    sol += solStep('③ 계산', d1(A) + ' × ' + n + ' = <b>' + d1(H) + '</b>');
    sol += '<div class="sol-why">💡 □를 구할 때는 나눗셈을 거꾸로! □ = 몫 × 나누는 수.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: □를 구할 때 또 나누면 안 돼요! 소수 × 자연수는 소수점 자리를 그대로 두고 곱해요.</div>';
    sol += '<div class="sol-final">정답: ' + d1(H) + '</div>';
    var wrongs = [
      { h: d1(A + n), txt: d1(A + n), why: '곱하지 않고 ' + n + '을 더했어요.', tip: '□ = ' + d1(A) + ' × ' + n + ' = ' + d1(H) },
      { h: d2(A), txt: d2(A), why: '□를 구할 때 곱해야 하는데 또 나눠서 소수점을 한 자리 옮겼어요.', tip: '□ = ' + d1(A) + ' × ' + n + ' = ' + d1(H) },
      { h: d1(H + 1), txt: d1(H + 1), why: '곱셈이 한 칸 어긋났어요.', tip: d1(A) + ' × ' + n + ' = ' + d1(H) },
      { h: d1(H - 1), txt: d1(H - 1), why: '곱셈이 한 칸 어긋났어요.', tip: d1(A) + ' × ' + n + ' = ' + d1(H) },
      { h: String(H), txt: String(H), why: '소수점을 찍지 않았어요.', tip: d1(A) + ' × ' + n + ' = ' + d1(H) }
    ];
    return mkQ(3, q, ans, wrongs, sol, '', { kind: 'x3_deepBlankDividend', n: n, A: A, H: H });
  }

  /* ---------- 3-레전드 ② : 몫을 소수 둘째 자리까지 반올림 ---------- */
  function x3_deepRoundHundredths() {
    var d, c, guard = 0, H2, T1, T2;
    do { d = pick([3, 6, 7, 9]); c = rnd(2, 15); guard++; } while ((c % d === 0 || (c * 100) % d === 0) && guard < 60);
    if (c % d === 0 || (c * 100) % d === 0) { d = 7; c = 4; }
    H2 = Math.floor(c * 100 / d + 0.5);
    T1 = Math.floor(c * 10 / d + 0.5);
    var ansS = decStr(H2, 2);
    var ans = { h: ansS, txt: ansS };
    var q = '<b>' + c + ' ÷ ' + d + '</b>의 몫을 <b>소수 둘째 자리까지 반올림</b>하면?<br>(몫을 소수 셋째 자리까지 구한 뒤 반올림해요!)';
    var trunc3 = Math.floor(c * 1000 / d);
    var third = Math.floor(c * 1000 / d) % 10;
    var sol = solStep('① 몫을 소수 셋째 자리까지', c + ' ÷ ' + d + ' = ' + decStr(trunc3, 3) + '…');
    sol += solStep('② 소수 셋째 자리 수 보기', '소수 셋째 자리 수는 <b>' + third + '</b> → ' + (third >= 5 ? '5 이상이므로 소수 둘째 자리를 올려요!' : '4 이하이므로 소수 셋째 자리부터 버려요!'));
    sol += solStep('③ 반올림', decStr(trunc3, 3) + ' → <b>' + ansS + '</b>');
    sol += '<div class="sol-why">💡 소수 둘째 자리까지 반올림할 때는 <b>소수 셋째 자리 수</b>만 봐요: 5 이상 올림, 4 이하 버림!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 셋째 자리까지 구한 값을 그대로 쓰거나(' + decStr(trunc3, 3) + '), 반올림 자리를 착각하지 마세요!</div>';
    sol += '<div class="sol-final">정답: ' + ansS + '</div>';
    var wrongs = [
      { h: decStr(trunc3, 3), txt: decStr(trunc3, 3), why: '소수 셋째 자리까지 구한 값을 그대로 썼어요(반올림 안 함).', tip: '소수 셋째 자리 수 ' + third + (third >= 5 ? ' → 올림 → ' : ' → 버림 → ') + ansS },
      { h: decStr(Math.floor(c * 100 / d), 2), txt: decStr(Math.floor(c * 100 / d), 2), why: '소수 셋째 자리 수를 보고 반올림하지 않고 버렸어요.', tip: '셋째 자리 ' + third + (third >= 5 ? '은 5 이상 → 올림 → ' : '은 4 이하 → 버림 → ') + ansS },
      { h: decStr(H2 + 1, 2), txt: decStr(H2 + 1, 2), why: '반올림한 값보다 0.01 커요.', tip: c + ' ÷ ' + d + ' = ' + decStr(trunc3, 3) + '… → ' + ansS },
      { h: decStr(H2 - 1, 2), txt: decStr(H2 - 1, 2), why: '반올림한 값보다 0.01 작아요.', tip: c + ' ÷ ' + d + ' = ' + decStr(trunc3, 3) + '… → ' + ansS },
      { h: d1(T1), txt: d1(T1), why: '소수 첫째 자리까지 반올림했어요. 문제는 소수 둘째 자리까지!', tip: '셋째 자리 수 ' + third + '를 보고 반올림 → ' + ansS }
    ];
    return mkQ(3, q, ans, wrongs, sol, '', { kind: 'x3_deepRoundHundredths', c: c, d: d, H2: H2, T1: T1 });
  }

  /* ---------- 3-레전드 ③ : 몫이 1보다 큰 나눗셈 찾기 ---------- */
  function x3_deepCompareOne() {
    var big = pick([[5, 4], [3, 2], [7, 5], [9, 4], [8, 3], [7, 6]]);
    var wrongPairs = [[2, 3], [4, 5], [3, 7], [5, 9], [1, 2]];
    var wp = shuf(wrongPairs).slice(0, 3);
    var pairs = shuf([big].concat(wp));
    var q = '다음 중 <b>몫이 1보다 큰 것</b>은 어느 것일까요?';
    var correct = tOpt(big[0] + ' ÷ ' + big[1], big[0] + ' ÷ ' + big[1]);
    var wrongs = wp.map(function (p) {
      return tW(p[0] + ' ÷ ' + p[1], p[0] + ' ÷ ' + p[1], p[0] + ' ÷ ' + p[1] + ' = ' + divDec(p[0], 0, p[1], 3) + '으로 1보다 작아요.', '나누어지는 수가 나누는 수보다 <b>크면</b> 몫이 1보다 커요!');
    });
    var sol = solStep('① 1보다 큰 몫은?', '나누어지는 수가 나누는 수보다 크면 몫이 1보다 커요.');
    sol += solStep('② 보기 확인', big[0] + ' ÷ ' + big[1] + ' = ' + divDec(big[0], 0, big[1], 3) + ' > 1 ✓');
    sol += solStep('③ 나머지 보기', wp.map(function (p) { return p[0] + ' ÷ ' + p[1] + ' = ' + divDec(p[0], 0, p[1], 3) + ' < 1'; }).join(' · '));
    sol += '<div class="sol-why">💡 (자연수) ÷ (자연수)에서 나누어지는 수 > 나누는 수이면 몫은 1보다 커요. 반대면 1보다 작아요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 몫이 1보다 큰지 작은지는 <b>두 수의 크기</b>만 비교하면 바로 알 수 있어요!</div>';
    sol += '<div class="sol-final">정답: ' + correct.h + '</div>';
    return mkQ(3, q, correct, wrongs, sol, '', { kind: 'x3_deepCompareOne', big: big });
  }

  /* ---------- 3-레전드 ④ : (소수) ÷ 자연수 ÷ 자연수 ---------- */
  function x3_deepTwoDiv() {
    var n = pick([2, 3, 4]), m = pick([2, 3, 4]), R = rnd(2, 9);
    var H = R * n * m; /* 10분의1 스케일 */
    while (H > 999) { R = rnd(2, 5); H = R * n * m; }
    var mid = H / n; /* d1(mid) */
    var ans = { h: d1(R), txt: d1(R) };
    var q = '<b>' + d1(H) + ' ÷ ' + n + ' ÷ ' + m + '</b> = ?';
    var sol = solStep('① 먼저 ÷ ' + n, d1(H) + ' ÷ ' + n + ' = ' + d1(mid));
    sol += solStep('② 그다음 ÷ ' + m, d1(mid) + ' ÷ ' + m + ' = <b>' + d1(R) + '</b>');
    sol += solStep('③ 확인', d1(R) + ' × ' + m + ' × ' + n + ' = ' + d1(H) + ' ✓');
    sol += '<div class="sol-why">💡 차례대로 나눌 때도 소수점은 나누어지는 수와 같은 자리에 찍어요. 검산은 곱셈으로!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 두 번째 ÷ ' + m + '을 × ' + m + '으로 바꾸면 몫이 ' + m + '배 커져요!</div>';
    sol += '<div class="sol-final">정답: ' + d1(R) + '</div>';
    var wrongs = [
      { h: d1(mid), txt: d1(mid), why: '첫 번째 나눗셈(÷' + n + ')만 하고 멈췄어요.', tip: '÷ ' + n + '을 한 뒤 ÷ ' + m + '도 해야 해요 → ' + d1(R) },
      { h: decStr(H * n * m, 1), txt: decStr(H * n * m, 1), why: '나눗셈 두 번을 곱셈 두 번으로 바꿨어요.', tip: d1(H) + ' ÷ ' + n + ' ÷ ' + m + ' = ' + d1(R) },
      { h: divDec(H, 1, n + m, 3), txt: divDec(H, 1, n + m, 3), why: '두 나눗셈을 합쳐서 ' + n + ' + ' + m + ' = ' + (n + m) + '으로 한 번에 나눴어요.', tip: '차례대로 ÷ ' + n + ', ÷ ' + m + ' 해요 → ' + d1(R) },
      { h: d1(R + 1), txt: d1(R + 1), why: '몫을 하나 더 크게 계산했어요.', tip: d1(mid) + ' ÷ ' + m + ' = ' + d1(R) },
      { h: d1(R - 1), txt: d1(R - 1), why: '몫을 하나 더 작게 계산했어요.', tip: d1(mid) + ' ÷ ' + m + ' = ' + d1(R) }
    ];
    return mkQ(3, q, ans, wrongs, sol, '', { kind: 'x3_deepTwoDiv', H: H, n: n, m: m, R: R, mid: mid });
  }

  /* ---------- 3-레전드 ⑤ : 소수 ÷ □ = 소수 → □ 구하기 ---------- */
  function x3_deepMissingDivisor() {
    var n = pick([2, 3, 4, 5, 6]), A = rnd(11, 39);
    if (A % 10 === 0) A += 1;
    var H = A * n;
    var ans = nOpt(n);
    var q = '<span class="s61-eq">' + d1(H) + ' <b>÷ □</b> = ' + d1(A) + '</span> 일 때, □ 안에 알맞은 수는?';
    var sol = solStep('① 관계를 식으로', d1(H) + ' ÷ □ = ' + d1(A) + ' → □ = ' + d1(H) + ' ÷ ' + d1(A));
    sol += solStep('② 나누어 보기', d1(A) + ' × ' + n + ' = ' + d1(H) + '이므로 □ = ' + n);
    sol += solStep('③ 확인', d1(H) + ' ÷ ' + n + ' = ' + d1(A) + ' ✓');
    sol += '<div class="sol-why">💡 (나누어지는 수) ÷ (몫) = (나누는 수). 검산은 몫 × 나누는 수 = 나누어지는 수!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: □는 ' + d1(H) + ' ÷ ' + d1(A) + '로 구해요. 두 수를 더하거나 빼지 마세요!</div>';
    sol += '<div class="sol-final">정답: ' + n + '</div>';
    var wrongs = [
      nW(n + 1, '', '□를 하나 크게 잡았어요.', d1(A) + ' × ' + n + ' = ' + d1(H) + '이에요.'),
      n > 2 ? nW(n - 1, '', '□를 하나 작게 잡았어요.', d1(A) + ' × ' + n + ' = ' + d1(H) + '이에요.') : nW(n + 2, '', '□를 두 개 크게 잡았어요.', d1(A) + ' × ' + n + ' = ' + d1(H) + '이에요.'),
      nW(A, '', '몫 ' + d1(A) + '의 숫자를 그대로 답으로 썼어요.', '□ = ' + d1(H) + ' ÷ ' + d1(A) + ' = ' + n),
      nW(H, '', '나누어지는 수 ' + d1(H) + '의 숫자를 그대로 답으로 썼어요.', '□ = ' + d1(H) + ' ÷ ' + d1(A) + ' = ' + n),
      nW(n + 3, '', '□를 더 크게 잡았어요.', d1(A) + ' × ' + n + ' = ' + d1(H) + '이에요.')
    ];
    return mkQ(3, q, ans, wrongs, sol, '', { kind: 'x3_deepMissingDivisor', n: n, A: A, H: H });
  }

  /* ============================================================
     3단원 📝 문장제 (5종)
     ============================================================ */
  function x3_storyRope() {
    var g = x3Gen1(), n = g.n, H = g.H, ansH = g.ansH;
    var ansS = d1(ansH);
    var ans = { h: ansS, txt: ansS };
    var q = '길이가 <b>' + d1(H) + ' m</b>인 줄을 ' + n + '명이 똑같이 나누면 한 사람은 몇 m일까요?';
    var sol = solStep('① 식 세우기', '전체 ' + d1(H) + ' m를 ' + n + '명이 똑같이 → ' + d1(H) + ' ÷ ' + n);
    sol += solStep('② 자리값끼리 나누기', g.I + ' ÷ ' + n + ' = ' + g.q1 + ', ' + d1(g.T) + ' ÷ ' + n + ' = ' + d1(g.q2));
    sol += solStep('③ 답', g.q1 + ' + ' + d1(g.q2) + ' = <b>' + ansS + ' m</b>');
    sol += '<div class="sol-why">💡 똑같이 나누면 나눗셈! 소수 ÷ 자연수는 정수 부분과 소수 부분을 자리값끼리 나눠요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 소수 부분을 나누지 않고 그대로 붙이면 ' + d1(g.q1 * 10 + g.T) + '이 되어 틀려요!</div>';
    sol += '<div class="sol-final">정답: ' + ansS + ' m</div>';
    var wrongs = [
      { h: d1(g.q1 * 10 + g.T), txt: d1(g.q1 * 10 + g.T), why: '소수 부분 ' + d1(g.T) + '을 나누지 않고 그대로 붙였어요.', tip: d1(g.T) + ' ÷ ' + n + ' = ' + d1(g.q2) + ' → ' + ansS },
      { h: String(ansH), txt: String(ansH), why: '소수점을 찍지 않았어요.', tip: '몫의 소수점은 나누어지는 수와 같은 자리 → ' + ansS },
      { h: d2(ansH), txt: d2(ansH), why: '소수점을 한 자리 더 왼쪽에 찍었어요.', tip: d1(g.T) + ' ÷ ' + n + ' = ' + d1(g.q2) + ' → ' + ansS },
      { h: d1(g.I * 10 + g.q2), txt: d1(g.I * 10 + g.q2), why: '정수 부분 ' + g.I + '은 그대로 두고 소수 부분만 나눴어요.', tip: g.I + ' ÷ ' + n + ' = ' + g.q1 + ' → ' + ansS }
    ];
    return mkQ(3, q, ans, wrongs, sol, '', { kind: 'x3_storyRope', H: H, n: n, ansH: ansH, story: true });
  }
  function x3_storyBottle() {
    var cb = pick(x3ZeroPadCombos([3, 4, 5, 6, 8]));
    var n = cb[0], H = cb[1], Q2 = cb[2];
    var ansS = d2(Q2);
    var ans = { h: ansS, txt: ansS };
    var q = '물 <b>' + d1(H) + ' L</b>를 ' + n + '개의 병에 똑같이 나누어 담으면 한 병에는 몇 L일까요?';
    var sol = solStep('① 식 세우기', d1(H) + ' L를 ' + n + '개의 병에 똑같이 → ' + d1(H) + ' ÷ ' + n);
    sol += solStep('② 0을 붙여 계속 나누기', d1(H) + ' = ' + H + '개(0.1) → 나누어떨어지지 않으면 0을 붙여 ' + (H * 10) + ' ÷ ' + n + ' = ' + Q2);
    sol += solStep('③ 답', '0.01이 ' + Q2 + '개 → <b>' + ansS + ' L</b>');
    sol += '<div class="sol-why">💡 소수 ÷ 자연수도 나누어떨어지지 않으면 0을 붙여 계속 나눠요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 나머지를 버리고 한 자리에서 멈추면 ' + d1(Math.floor(H / n)) + '이 되어 틀려요!</div>';
    sol += '<div class="sol-final">정답: ' + ansS + ' L</div>';
    var wrongs = [
      { h: d1(Math.floor(H / n)), txt: d1(Math.floor(H / n)), why: '0을 붙여 계속 나누지 않고 나머지를 버렸어요.', tip: (H % n) + '(0.1)에 0을 붙여 ' + (H * 10) + ' ÷ ' + n + ' = ' + Q2 + ' → ' + ansS },
      { h: d2(Q2 * 10), txt: d2(Q2 * 10), why: '소수점 위치를 한 자리 오른쪽으로 옮겼어요.', tip: '0.01이 ' + Q2 + '개니까 ' + ansS },
      { h: d2(Q2 + 1), txt: d2(Q2 + 1), why: '마지막 자리 계산이 하나 커요.', tip: (H * 10) + ' ÷ ' + n + ' = ' + Q2 + ' → ' + ansS },
      { h: d2(Q2 - 1), txt: d2(Q2 - 1), why: '마지막 자리 계산이 하나 작아요.', tip: (H * 10) + ' ÷ ' + n + ' = ' + Q2 + ' → ' + ansS }
    ];
    return mkQ(3, q, ans, wrongs, sol, '', { kind: 'x3_storyBottle', H: H, n: n, Q2: Q2, story: true });
  }
  function x3_storyPitch() {
    var cb = pick(x3ZeroPadCombos([4, 5, 6, 8]));
    var n = cb[0], H = cb[1], Q2 = cb[2];
    var ansS = d2(Q2);
    var ans = { h: ansS, txt: ansS };
    var q = '야구부 투수 <b>' + n + '명</b>이 스포츠 음료 <b>' + d1(H) + ' L</b>를 똑같이 나누어 마시면 한 명은 몇 L일까요?';
    var sol = solStep('① 식 세우기', '전체 ' + d1(H) + ' L를 ' + n + '명이 똑같이 → ' + d1(H) + ' ÷ ' + n);
    sol += solStep('② 0을 붙여 계속 나누기', d1(H) + ' → ' + (H * 10) + ' ÷ ' + n + ' = ' + Q2);
    sol += solStep('③ 답', '<b>' + ansS + ' L</b>');
    sol += '<div class="sol-why">💡 똑같이 나누면 나눗셈! 나누어떨어지지 않으면 0을 붙여 계속 나눠요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + d1(H) + ' ÷ ' + n + '을 ' + d1(Math.floor(H / n)) + '에서 멈추면 나머지만큼 부족해요!</div>';
    sol += '<div class="sol-final">정답: ' + ansS + ' L</div>';
    var wrongs = [
      { h: d1(Math.floor(H / n)), txt: d1(Math.floor(H / n)), why: '0을 붙여 계속 나누지 않고 나머지를 버렸어요.', tip: (H * 10) + ' ÷ ' + n + ' = ' + Q2 + ' → ' + ansS },
      { h: d2(Q2 * 10), txt: d2(Q2 * 10), why: '소수점 위치를 한 자리 오른쪽으로 옮겼어요.', tip: '0.01이 ' + Q2 + '개니까 ' + ansS },
      { h: d3(Q2), txt: d3(Q2), why: '0을 붙인 자리를 한 칸 더 내려 썼어요.', tip: '0을 한 번 붙였으므로 소수 둘째 자리까지 → ' + ansS },
      { h: d2(Q2 + 1), txt: d2(Q2 + 1), why: '마지막 자리 계산이 하나 커요.', tip: (H * 10) + ' ÷ ' + n + ' = ' + Q2 + ' → ' + ansS }
    ];
    return mkQ(3, q, ans, wrongs, sol, '', { kind: 'x3_storyPitch', H: H, n: n, Q2: Q2, story: true });
  }
  function x3_storyRound() {
    var n, H, guard = 0, T;
    do { n = pick([3, 6, 7]); H = rnd(14, 99); guard++; } while ((H % n === 0 || (H * 10) % n === 0) && guard < 40);
    if (H % n === 0 || (H * 10) % n === 0) H += 1;
    T = Math.floor(H / n + 0.5);
    var Q2 = Math.floor(H * 10 / n);
    var second = Q2 % 10;
    var ansS = d1(T);
    var ans = { h: ansS, txt: ansS };
    var q = '길이가 <b>' + d1(H) + ' m</b>인 끈을 ' + n + '조로 똑같이 나누면 한 조는 약 몇 m일까요?<br>(소수 첫째 자리까지 반올림하세요!)';
    var sol = solStep('① 식 세우기', d1(H) + ' ÷ ' + n);
    sol += solStep('② 몫을 소수 둘째 자리까지', d1(H) + ' ÷ ' + n + ' = ' + d2(Q2) + '… (계속 ' + divDec(H, 1, n, 3) + '…)');
    sol += solStep('③ 반올림', '소수 둘째 자리 수 ' + second + (second >= 5 ? ' → 5 이상이라 올림' : ' → 4 이하라 버림') + ' → <b>' + ansS + ' m</b>');
    sol += '<div class="sol-why">💡 "약 몇 m"는 반올림해서 구해요! 소수 첫째 자리까지 → 소수 둘째 자리 수를 보고 반올림.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 버림(' + d1(Math.floor(H / n)) + ')이나 반올림 안 한 값(' + d2(Q2) + ')을 답으로 쓰면 안 돼요!</div>';
    sol += '<div class="sol-final">정답: ' + ansS + ' m</div>';
    var wrongs = [
      { h: d1(Math.floor(H / n)), txt: d1(Math.floor(H / n)), why: '반올림하지 않고 버렸어요.', tip: '소수 둘째 자리 수 ' + second + (second >= 5 ? ' → 올림 → ' : ' → 버림 → ') + ansS },
      { h: d2(Q2), txt: d2(Q2), why: '반올림하지 않고 소수 둘째 자리까지 썼어요.', tip: '소수 첫째 자리까지 반올림 → ' + ansS },
      { h: d1(T + 1), txt: d1(T + 1), why: '반올림한 값보다 하나 더 크게 썼어요.', tip: d2(Q2) + '의 소수 둘째 자리 ' + second + ' → ' + ansS },
      { h: d1(T - 1), txt: d1(T - 1), why: '반올림한 값보다 하나 더 작게 썼어요.', tip: d2(Q2) + '의 소수 둘째 자리 ' + second + ' → ' + ansS }
    ];
    return mkQ(3, q, ans, wrongs, sol, '', { kind: 'x3_storyRound', H: H, n: n, T: T, Q2: Q2, story: true });
  }
  function x3_storyNatShare() {
    var d, c, Q3, guard = 0;
    do { d = pick([4, 5, 8]); c = rnd(1, 13); if (c % d === 0) { guard++; continue; } Q3 = c * 1000 / d; guard++; } while ((!Number.isInteger(Q3)) && guard < 60);
    if (!Number.isInteger(Q3)) { d = 8; c = 5; Q3 = 625; }
    var ansS = decStr(Q3, 3);
    var ans = { h: ansS, txt: ansS };
    var q = '도넛 <b>' + c + '개</b>를 ' + d + '명이 똑같이 나누면 한 명은 몇 개일까요? (소수로 나타내세요)';
    var sol = solStep('① 식 세우기', c + '개를 ' + d + '명이 똑같이 → ' + c + ' ÷ ' + d);
    sol += solStep('② 0을 붙여 계속 나누기', c + ' ÷ ' + d + ' = ' + Math.floor(c / d) + ' … ' + (c % d) + ' → 0을 붙여 계속 나누면 ' + ansS);
    sol += solStep('③ 답', '<b>' + ansS + '개</b>');
    sol += '<div class="sol-why">💡 (자연수) ÷ (자연수)도 0을 붙여 계속 나누면 소수로 나타낼 수 있어요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 나머지를 버리고 정수 몫만 쓰면 ' + Math.floor(c / d) + '개가 되어 틀려요!</div>';
    sol += '<div class="sol-final">정답: ' + ansS + '개</div>';
    var wrongs = [
      { h: String(Math.floor(c / d)), txt: String(Math.floor(c / d)), why: '나머지를 버리고 정수 몫만 썼어요.', tip: c + '에 0을 붙여 계속 나누면 ' + ansS },
      { h: decStr(Math.floor(c * 10 / d), 1), txt: decStr(Math.floor(c * 10 / d), 1), why: '0을 붙여 계속 나누지 않고 소수 첫째 자리에서 멈췄어요.', tip: c + ' ÷ ' + d + ' = ' + ansS },
      { h: decStr(Q3 * 10, 3), txt: decStr(Q3 * 10, 3), why: '소수점을 한 자리 오른쪽으로 옮겼어요.', tip: ansS + ' × ' + d + ' = ' + c + '로 확인해요.' },
      { h: decStr(Q3 + 1, 3), txt: decStr(Q3 + 1, 3), why: '마지막 자리 계산이 하나 커요.', tip: c + ' ÷ ' + d + ' = ' + ansS }
    ];
    return mkQ(3, q, ans, wrongs, sol, '', { kind: 'x3_storyNatShare', c: c, d: d, Q3: Q3, ansS: ansS, story: true });
  }

  var S3_EASY = [x3_dec1DivNExact, x3_tenthsDivN, x3_quotientPoint, x3_natDivNatDecEasy, x3_compareQuotient, x3_roundSimple];
  var S3_HARD = [x3_dec1DivNZeroPad, x3_dec2DivN, x3_dec1DivNThreeDec, x3_roundTenths, x3_natDivNatDecHard];
  var S3_DEEP = [x3_deepBlankDividend, x3_deepRoundHundredths, x3_deepCompareOne, x3_deepTwoDiv, x3_deepMissingDivisor];
  var S3_STORY = [
    ['x3_story_rope', x3_storyRope],
    ['x3_story_bottle', x3_storyBottle],
    ['x3_story_pitch', x3_storyPitch],
    ['x3_story_round', x3_storyRound],
    ['x3_story_natshare', x3_storyNatShare]
  ];

  /* ============================================================
     6-1 쉬운 풀이 (EaglesEasy 확장: window.EAGLES_61.easy)
     builder(q, meta, ansText) → HTML (.sol-step > .sol-easy / .sol-pic / sol-why / sol-trap / sol-final)
     ============================================================ */
  var EZ_NO61 = ['①', '②', '③', '④', '⑤', '⑥', '⑦'];
  function ezPack61(steps, pic, why, trap, fin) {
    var h = '', idx = 0;
    for (var i = 0; i < steps.length; i++) {
      var s = steps[i]; if (!s) continue;
      h += '<div class="sol-step"><div class="sol-step-h">' + EZ_NO61[idx++] + ' ' + s[0] + '</div><div class="sol-easy">' + s[1] + '</div>' + (s[2] ? '<div class="sol-pic">' + s[2] + '</div>' : '') + '</div>';
    }
    if (pic) h += '<div class="sol-pic">' + pic + '</div>';
    return h + '<div class="sol-why">💡 왜 그럴까요? ' + why + '</div><div class="sol-trap">🚨 실수 포인트: ' + trap + '</div><div class="sol-final">정답: ' + fin + '</div>';
  }
  /* 분수 막대 그림 (ez-bar CSS 재사용) */
  function ezBar61(n, d, label, cls) {
    var full = Math.max(1, Math.ceil(n / d)), h = '';
    for (var k = 0; k < full; k++) {
      var c = Math.min(d, n - k * d);
      h += '<span class="ez-bar">';
      for (var i = 0; i < d; i++) h += '<i class="' + (i < c ? (cls || 'on') : '') + '"></i>';
      h += '</span>';
    }
    return '<div class="ez-line bar">' + (label ? '<span class="ez-name">' + label + '</span>' : '') + '<span class="ez-bars">' + h + '</span></div>';
  }
  /* 분수를 n등분한 막대: d*n 칸 중 a칸 색칠 */
  function ezSplitBar61(a, b, n, label) {
    var d2 = b * n, h = '';
    h += '<div class="ez-line bar"><span class="ez-name">' + (label || fracHTML(a, b, 'sm')) + '</span><span class="ez-bars"><span class="ez-bar">';
    for (var i = 0; i < d2; i++) h += '<i class="' + (i < a ? 'on' : '') + '"></i>';
    h += '</span></span></div>';
    return h;
  }
  var S61_EASY = {};

  /* ---------- UNIT 1 쉽운 풀이 ---------- */
  S61_EASY.x1_divExact = function (q, m) {
    return ezPack61([
      ['나누어지는 분수 보기', fracHTML(m.a, m.b) + '은 ' + m.b + '칸 중 ' + m.a + '칸을 색칠한 거예요.', ezBar61(m.a, m.b, fracHTML(m.a, m.b, 'sm'))],
      ['분자를 ' + m.n + '으로 나누기', '분자 ' + m.a + ' ÷ ' + m.n + ' = ' + m.k + ' → 한 묶음은 ' + m.k + '칸! 분모 ' + m.b + '은 그대로예요.'],
      ['몫 쓰기', fracHTML(m.a, m.b) + ' ÷ ' + m.n + ' = ' + fracHTML(m.k, m.b) + (m.g > 1 ? ' = ' + fracHTML(m.rn, m.rd) + ' (' + m.g + '으로 약분)' : '')]
    ], '', '분자가 자연수로 나누어떨어지면 <b>분자만 나누고 분모는 그대로</b> 둬요.', '분모에 ' + m.n + '을 곱하는 게 아니에요!', fracHOf(m.rn, m.rd));
  };
  S61_EASY.x1_fracDivNotExact = function (q, m) {
    return ezPack61([
      ['÷ ' + m.n + '을 곱셈으로', fracHTML(m.a, m.b) + ' ÷ ' + m.n + ' = ' + fracHTML(m.a, m.b) + ' × ' + fracHTML(1, m.n) + ' (' + m.n + '등분 중 1조각!)'],
      ['한 칸이 더 잘게 쪼개져요', fracHTML(m.a, m.b) + '의 한 칸을 ' + m.n + '등분 → 전체가 ' + (m.b * m.n) + '칸, 색칠한 칸은 그대로 ' + m.a + '칸!', ezSplitBar61(m.a, m.b, m.n)],
      ['계산과 약분', fracHTML(m.a, m.b) + ' × ' + fracHTML(1, m.n) + ' = ' + fracHTML(m.a, m.b * m.n) + (m.g > 1 ? ' = ' + fracHTML(m.rn, m.rd) + ' (' + m.g + '으로 약분)' : '')]
    ], '', '÷ ' + m.n + '은 × ' + fracHTML(1, m.n) + '과 같아서 <b>분모에 ' + m.n + '을 곱해요</b>.', '분자에 ' + m.n + '을 곱하면 나눗셈이 곱셈이 돼 버려요!', fracHOf(m.rn, m.rd));
  };
  S61_EASY.x1_natDivNat = function (q, m) {
    return ezPack61([
      ['몫을 분수로 쓰는 약속', m.c + ' ÷ ' + m.d + '는 ' + m.c + '을 ' + m.d + '등분한 것 중 1조각이에요. → ' + fracHTML(m.c, m.d)],
      ['분자·분모 차례', '위(분자) = 나누어지는 수 ' + m.c + ', 아래(분모) = 나누는 수 ' + m.d, ezBar61(m.c, m.d, fracHTML(m.c, m.d, 'sm'))],
      ['약분', m.g > 1 ? fracHTML(m.c, m.d) + '을 ' + m.g + '으로 약분 → ' + fracHTML(m.rn, m.rd) : fracHTML(m.c, m.d) + '는 이미 기약분수예요!']
    ], '', '(자연수) ÷ (자연수)의 몫은 <b>나누어지는 수가 분자, 나누는 수가 분모</b>인 분수예요.', '나누는 수 ' + m.d + '를 분자로 쓰지 마세요!', fracHOf(m.rn, m.rd));
  };
  S61_EASY.x1_mulReciprocal = function (q, m) {
    return ezPack61([
      ['나눗셈은 곱셈으로 바꿀 수 있어요', fracHTML(m.a, m.b) + ' ÷ ' + m.n + ' = ' + fracHTML(m.a, m.b) + ' × ' + fracHTML(1, m.n)],
      ['왜 ' + fracHTML(1, m.n) + '일까?', m.n + '으로 나누는 것은 ' + m.n + '등분 중 1조각을 고르는 것 → ' + fracHTML(1, m.n) + '배!'],
      ['확인', fracHTML(m.a, m.b) + ' × ' + fracHTML(1, m.n) + ' = ' + fracHTML(m.a, m.b * m.n) + ' (' + m.a + '/' + m.b + ' ÷ ' + m.n + '와 같은 값!)']
    ], '', '÷ 자연수 = × (1/자연수). 분수는 그대로, 나눗셈 기호만 곱셈으로 바꿔요.', '× ' + m.n + '으로 바꾸면 몫이 ' + m.n + '배 커져요!', fracHTML(m.a, m.b) + ' × ' + fracHTML(1, m.n));
  };
  S61_EASY.x1_shareEasy = function (q, m) {
    return ezPack61([
      ['÷ ' + m.n + '을 곱셈으로', fracHTML(1, m.b) + ' ÷ ' + m.n + ' = ' + fracHTML(1, m.b) + ' × ' + fracHTML(1, m.n)],
      ['분모끼리 곱하기', '분자 1 × 1 = 1, 분모 ' + m.b + ' × ' + m.n + ' = ' + m.p + ' → ' + fracHTML(1, m.p), ezBar61(1, m.p, fracHTML(1, m.p, 'sm'))],
      ['확인', fracHTML(1, m.b) + ' 한 칸을 ' + m.n + '등분 → 전체 ' + m.p + '칸 중 1칸!']
    ], '', '÷ ' + m.n + '은 × ' + fracHTML(1, m.n) + '과 같아서 <b>분모에 ' + m.n + '을 곱해요</b>.', '분모를 ' + m.b + ' + ' + m.n + ' = ' + (m.b + m.n) + '(으)로 더하지 마세요!', fracHOf(1, m.p));
  };
  S61_EASY.x1_mixedDivN = function (q, m) {
    return ezPack61([
      ['대분수 → 가분수', mixedHTML(m.w, m.a, m.b) + ' = ' + fracHTML(m.impN, m.b) + ' (' + m.w + ' × ' + m.b + ' + ' + m.a + ' = ' + m.impN + ')'],
      ['× ' + fracHTML(1, m.n) + '로 바꾸기', fracHTML(m.impN, m.b) + ' ÷ ' + m.n + ' = ' + fracHTML(m.impN, m.b) + ' × ' + fracHTML(1, m.n) + ' = ' + fracHTML(m.impN, m.b * m.n)],
      ['약분', m.g > 1 ? fracHTML(m.impN, m.b * m.n) + ' = ' + fracHTML(m.rn, m.rd) + ' (' + m.g + '으로 약분)' : fracHTML(m.impN, m.b * m.n)]
    ], '', '대분수는 <b>가분수로 먼저 바꾼 뒤</b> 분모에 자연수를 곱해요.', m.w + '을 그대로 두고 분수 부분만 나누면 안 돼요!', fracHOf(m.rn, m.rd));
  };
  S61_EASY.x1_blankDividend = function (q, m) {
    return ezPack61([
      ['식으로 나타내기', '□ ÷ ' + m.n + ' = ' + fracHTML(m.a, m.b)],
      ['□ 구하기 (반대 계산)', '□ = ' + fracHTML(m.a, m.b) + ' × ' + m.n + ' → 분자에 ' + m.n + '을 곱해요: ' + fracHTML(m.a * m.n, m.b)],
      ['약분', m.g > 1 ? fracHTML(m.a * m.n, m.b) + ' = ' + fracHTML(m.rn, m.rd) + ' (' + m.g + '으로 약분)' : fracHTML(m.a * m.n, m.b)]
    ], '', '나눗셈의 반대는 곱셈! □ = 몫 × 나누는 수예요.', '□를 구할 때 또 나누면 안 돼요!', fracHOf(m.rn, m.rd));
  };
  S61_EASY.x1_compareDiv = function (q, m) {
    var sorted = m.ns.slice().sort(function (a, b) { return a - b; });
    return ezPack61([
      ['무엇이 같나요?', '나누어지는 수 ' + fracHTML(m.a, m.b) + '가 모두 같아요. 나누는 수만 달라요.'],
      ['몫을 나란히 비교', sorted.map(function (n) { return '÷ ' + n + ' → ' + fWTxt(m.a, m.b * n); }).join(' · ')],
      ['가장 큰 몫', '나누는 수가 가장 작은 ' + '÷ ' + m.minN + ' → ' + fWTxt(m.a, m.b * m.minN) + '이 가장 커요!']
    ], '', '똑같은 양을 <b>적은 수로 나누면</b> 한 몫이 커져요.', '나누는 수가 크면 몫은 작아요 — 반대!', fracHTML(m.a, m.b) + ' ÷ ' + m.minN);
  };
  S61_EASY.x1_twoStepDiv = function (q, m) {
    return ezPack61([
      ['① 먼저 ÷ ' + m.n, fracHTML(m.a, m.b) + ' ÷ ' + m.n + ' = ' + fracHTML(m.a, m.b * m.n) + (m.midN !== m.a ? ' = ' + fracHTML(m.midN, m.midD) : '')],
      ['② 그다음 ÷ ' + m.m, '× ' + fracHTML(1, m.m) + ' → ' + fracHTML(m.a, m.b * m.n * m.m)],
      ['③ 약분', m.g > 1 ? fracHTML(m.a, m.b * m.n * m.m) + ' = ' + fracHTML(m.rn, m.rd) + ' (' + m.g + '으로 약분)' : fracHTML(m.a, m.b * m.n * m.m)]
    ], '', '두 번 나누면 분모에 ' + m.n + '과 ' + m.m + '이 차례로 곱해져요: ' + m.b + ' × ' + m.n + ' × ' + m.m + ' = ' + (m.b * m.n * m.m) + '.', '첫 번째 나눗셈만 하고 멈추면 안 돼요!', fracHOf(m.rn, m.rd));
  };
  S61_EASY.x1_missingDivisor = function (q, m) {
    return ezPack61([
      ['분모의 변화 보기', fracHTML(m.a, m.b) + '의 분모가 ' + m.b + ' → ' + m.rd + '(으)로 변했어요.'],
      ['□ 찾기', m.b + ' × □ = ' + m.rd + ' → □ = ' + m.rd + ' ÷ ' + m.b + ' = ' + m.n],
      ['확인', fracHTML(m.a, m.b) + ' ÷ ' + m.n + ' = ' + fracHTML(m.rn, m.rd) + ' ✓']
    ], '', '(분수) ÷ □는 <b>분모에 □를 곱하는 것</b>과 같아요. 분자가 그대로면 분모의 배수를 봐요!', '바뀐 분모 ' + m.rd + '을 그대로 답으로 쓰지 마세요!', String(m.n));
  };
  S61_EASY.x1_deepTwoDiv = function (q, m) {
    return ezPack61([
      ['대분수 → 가분수', mixedHTML(m.w, m.a, m.b) + ' = ' + fracHTML(m.impN, m.b)],
      ['÷ ' + m.n + ' → × ' + fracHTML(1, m.n), fracHTML(m.impN, m.b) + ' × ' + fracHTML(1, m.n) + ' = ' + fracHTML(m.impN, m.b * m.n)],
      ['÷ ' + m.m + ' → × ' + fracHTML(1, m.m), fracHTML(m.impN, m.b * m.n) + ' × ' + fracHTML(1, m.m) + ' = ' + fracHTML(m.impN, m.b * m.n * m.m)],
      ['약분', m.g > 1 ? fracHTML(m.impN, m.b * m.n * m.m) + ' = ' + fracHTML(m.rn, m.rd) + ' (' + m.g + '으로 약분)' : fracHTML(m.impN, m.b * m.n * m.m)]
    ], '', '대분수는 가분수로! 두 번 나누면 분모에 ' + m.n + '과 ' + m.m + '이 곱해져요.', '정수 부분 ' + m.w + '을 그대로 두면 안 돼요!', fracHOf(m.rn, m.rd));
  };
  S61_EASY.x1_deepCompareMulDiv = function (q, m) {
    return ezPack61([
      ['÷ ' + m.n + '의 값', fracHTML(m.a, m.b) + ' ÷ ' + m.n + ' = ' + fracHTML(m.a, m.b) + ' × ' + fracHTML(1, m.n) + ' = ' + m.dVal],
      ['× ' + m.n + '의 값', fracHTML(m.a, m.b) + ' × ' + m.n + ' = ' + fracHTML(m.a * m.n, m.b) + ' = ' + m.mVal],
      ['비교', m.dVal + ' < ' + m.mVal + ' → <b>× ' + m.n + '</b>이 더 커요!']
    ], '', '1보다 큰 수로 나누면 작아지고, 1보다 큰 수로 곱하면 커져요.', '÷ ' + m.n + '은 × ' + fracHTML(1, m.n) + '과 같아서 ' + m.n + '배 작아져요!', fracHTML(m.a, m.b) + ' × ' + m.n);
  };
  S61_EASY.x1_deepMissingDivisorMix = function (q, m) {
    return ezPack61([
      ['대분수 → 가분수', mixedHTML(m.w, m.a, m.b) + ' = ' + fracHTML(m.impN, m.b)],
      ['분모의 변화 보기', '분모가 ' + m.b + ' → ' + m.rd + ' → ' + m.b + ' × □ = ' + m.rd + ' → □ = ' + m.n],
      ['확인', fracHTML(m.impN, m.b) + ' ÷ ' + m.n + ' = ' + fracHTML(m.rn, m.rd) + ' ✓']
    ], '', '(분수) ÷ □ = 분모에 □를 곱한 것! 분모가 몇 배가 됐는지 보면 □를 찾아요.', '대분수는 가분수로 먼저 바꿔야 분모의 변화가 보여요!', String(m.n));
  };
  S61_EASY.x1_deepDivSmaller = function (q, m) {
    return ezPack61([
      ['1로 나누면?', fracHTML(m.a, m.b) + ' ÷ 1 = ' + fracHTML(m.a, m.b) + ' → 그대로!'],
      ['2로 나누면?', fracHTML(m.a, m.b) + ' ÷ 2 = ' + fWTxt(m.a, m.b * 2) + ' → 반으로 작아져요!'],
      ['결론', '1보다 큰 수로 나누면 몫은 1/n배가 되어 <b>작아져요</b>.']
    ], '', '나눗셈은 × (1/나누는 수). 나누는 수가 1보다 크면 1/n < 1이라서 작아져요.', '0으로 나누기는 할 수 없고, 1보다 작은 수로 나누면 오히려 커져요!', '1보다 큰 수');
  };
  S61_EASY.x1_deepSumQuotients = function (q, m) {
    return ezPack61([
      ['첫 번째 몫', fracHTML(m.a, m.b) + ' ÷ ' + m.n + ' = ' + fracHTML(m.r1n, m.r1d)],
      ['두 번째 몫', fracHTML(m.a, m.b) + ' ÷ ' + m.m + ' = ' + fracHTML(m.r2n, m.r2d)],
      ['통분해서 더하기', fracHTML(m.r1n, m.r1d) + ' + ' + fracHTML(m.r2n, m.r2d) + ' = ' + fracHTML(m.r1n * m.r2d + m.r2n * m.r1d, m.r1d * m.r2d) + (m.g > 1 ? ' = ' + fracHTML(m.rn, m.rd) + ' (' + m.g + '으로 약분)' : '')]
    ], '', '나눗셈을 각각 계산하고, 분모가 다르면 <b>통분</b>해서 더해요.', '두 몫을 곱하거나 분모를 그대로 더하지 마세요!', fracHOf(m.rn, m.rd));
  };
  S61_EASY.x1_storyShare = function (q, m) {
    return ezPack61([
      ['식 세우기', '전체 ' + fracHTML(m.a, m.b) + ' L를 ' + m.n + '명이 똑같이 → ' + fracHTML(m.a, m.b) + ' ÷ ' + m.n],
      ['계산', '분자 ' + m.a + ' ÷ ' + m.n + ' = ' + m.k + ', 분모 ' + m.b + '은 그대로 → ' + fracHTML(m.k, m.b) + (m.g > 1 ? ' = ' + fracHTML(m.rn, m.rd) : '')]
    ], ezBar61(m.a, m.b, fracHTML(m.a, m.b, 'sm')), '똑같이 나누면 나눗셈! 분자가 나누어떨어지면 분자만 나눠요.', '분모에 ' + m.n + '을 곱하지 마세요!', fracHOf(m.rn, m.rd) + ' L');
  };
  S61_EASY.x1_storyRibbon = function (q, m) {
    return ezPack61([
      ['식 세우기', mixedHTML(m.w, m.a, m.b) + ' m를 ' + m.n + '도막으로 똑같이 → ' + mixedHTML(m.w, m.a, m.b) + ' ÷ ' + m.n],
      ['대분수 → 가분수', mixedHTML(m.w, m.a, m.b) + ' = ' + fracHTML(m.impN, m.b)],
      ['계산', fracHTML(m.impN, m.b) + ' × ' + fracHTML(1, m.n) + ' = ' + fracHTML(m.impN, m.b * m.n) + (m.g > 1 ? ' = ' + fracHTML(m.rn, m.rd) + ' (' + m.g + '으로 약분)' : '')]
    ], '', '대분수는 가분수로 바꾼 뒤 × 1/' + m.n + '!', '정수 부분 ' + m.w + '을 그대로 두면 안 돼요!', fracHOf(m.rn, m.rd) + ' m');
  };
  S61_EASY.x1_storyPitch = function (q, m) {
    return ezPack61([
      ['식 세우기', mixedHTML(m.w, m.a, m.b) + ' 상자를 ' + m.n + '명이 똑같이 → ' + mixedHTML(m.w, m.a, m.b) + ' ÷ ' + m.n],
      ['대분수 → 가분수', mixedHTML(m.w, m.a, m.b) + ' = ' + fracHTML(m.impN, m.b)],
      ['계산', fracHTML(m.impN, m.b) + ' × ' + fracHTML(1, m.n) + ' = ' + fracHTML(m.impN, m.b * m.n) + (m.g > 1 ? ' = ' + fracHTML(m.rn, m.rd) + ' (' + m.g + '으로 약분)' : '')]
    ], '', '상자 전체를 똑같이 나눴으니 답은 원래 양보다 작아져요. ÷ ' + m.n + ' = × ' + fracHTML(1, m.n) + '!', '정수 부분 ' + m.w + ' 상자를 그대로 두면 안 돼요!', fracHOf(m.rn, m.rd) + ' 상자');
  };
  S61_EASY.x1_storyTime = function (q, m) {
    return ezPack61([
      ['식 세우기', fracHTML(m.a, m.b) + '시간을 ' + m.n + '개 조로 똑같이 → ' + fracHTML(m.a, m.b) + ' ÷ ' + m.n],
      ['계산', '분자 ' + m.a + ' ÷ ' + m.n + ' = ' + m.k + ', 분모 ' + m.b + '은 그대로 → ' + fracHTML(m.k, m.b) + (m.g > 1 ? ' = ' + fracHTML(m.rn, m.rd) : '')]
    ], ezBar61(m.a, m.b, fracHTML(m.a, m.b, 'sm')), '똑같이 나누면 나눗셈! 분자가 나누어떨어지면 분자만 나눠요.', '분모에 ' + m.n + '을 곱하지 마세요!', fracHOf(m.rn, m.rd) + '시간');
  };
  S61_EASY.x1_storyWater = function (q, m) {
    return ezPack61([
      ['식 세우기', m.c + ' L를 ' + m.d + '명이 똑같이 → ' + m.c + ' ÷ ' + m.d],
      ['몫을 분수로', '나누어지는 수 ' + m.c + '가 분자, 나누는 수 ' + m.d + '가 분모 → ' + fracHTML(m.c, m.d), ezBar61(m.c, m.d, fracHTML(m.c, m.d, 'sm'))],
      ['약분', m.g > 1 ? fracHTML(m.c, m.d) + ' = ' + fracHTML(m.rn, m.rd) + ' (' + m.g + '으로 약분)' : fracHTML(m.c, m.d)]
    ], '', '(자연수) ÷ (자연수)의 몫은 분수로 쓸 수 있어요.', '나누는 수 ' + m.d + '를 분자로 쓰지 마세요!', fracHOf(m.rn, m.rd) + ' L');
  };

  /* ---------- UNIT 2 쉬운 풀이 ---------- */
  function ezChips61(n, label, text) {
    var h = ''; for (var i = 0; i < n; i++) h += '<span class="ez-chip on">' + text + '</span>';
    return '<div class="ez-line"><span class="ez-name">' + label + '</span>' + h + '</div>';
  }
  S61_EASY.x2_partName = function (q, m) {
    return ezPack61([
      ['각기둥의 생김새', '위와 아래에 <b>똑같은 다각형 면</b>이 있고, 그 사이를 직사각형 <b>옆면</b>이 이어 줘요.'],
      ['이름 붙이기', '서로 <b>평행</b>(만나지 않음)하고 <b>합동</b>(모양·크기가 같음)인 두 면 = <b>밑면</b>'],
      ['나머지 부분', '옆을 둘러싼 면 = 옆면 · 면과 면이 만나는 선분 = 모서리 · 모서리가 만나는 점 = 꼭짓점']
    ], '', '각기둥의 밑면은 위·아래에 2개 있고 서로 평행하고 합동이에요.', '옆면은 직사각형이 여러 개, 밑면은 딱 2개!', '밑면');
  };
  S61_EASY.x2_prismName = function (q, m) {
    return ezPack61([
      ['밑면의 모양 보기', '밑면은 변이 ' + m.n + '개인 <b>' + polyName(m.n) + '형</b>이에요.'],
      ['이름 붙이기', '밑면이 ' + polyName(m.n) + '형인 각기둥 → <b>' + polyName(m.n) + '기둥</b>'],
      ['확인', '두 밑면이 평행하고 합동이므로 각기둥이 맞아요.']
    ], '', '각기둥의 이름은 <b>밑면의 모양</b>을 따라 붙여요.', '뾰족한 꼭대기가 있으면 각뿔, 위·아래 밑면이 두 개면 각기둥!', polyName(m.n) + '기둥');
  };
  S61_EASY.x2_prismVertices = function (q, m) {
    return ezPack61([
      ['꼭짓점은 어디에?', '위 밑면에 ' + m.n + '개, 아래 밑면에 ' + m.n + '개', ezChips61(m.n, '위 밑면', '점') + ezChips61(m.n, '아래 밑면', '점')],
      ['더해요', m.n + ' + ' + m.n + ' = <b>' + (2 * m.n) + '개</b> (2 × ' + m.n + ')']
    ], '', 'n각기둥의 꼭짓점 = 위·아래 밑면에 n개씩 → <b>2n개</b>!', '위·아래 두 밑면을 모두 세야 해요. 한 밑면만 세면 ' + m.n + '개!', (2 * m.n) + '개');
  };
  S61_EASY.x2_prismEdges = function (q, m) {
    return ezPack61([
      ['모서리를 세 종류로 나누기', '아래 밑면 ' + m.n + '개 + 위 밑면 ' + m.n + '개 + 세로 모서리 ' + m.n + '개'],
      ['더해요', m.n + ' + ' + m.n + ' + ' + m.n + ' = <b>' + (3 * m.n) + '개</b> (3 × ' + m.n + ')']
    ], ezChips61(m.n, '세로 모서리', '|'), 'n각기둥의 모서리 = 밑면 2개(n + n) + 세로 모서리 n개 → <b>3n개</b>!', '세로 모서리 ' + m.n + '개를 빼먹으면 2n = ' + (2 * m.n) + '개가 되어 틀려요!', (3 * m.n) + '개');
  };
  S61_EASY.x2_pyramidFaces = function (q, m) {
    return ezPack61([
      ['면을 세어요', '아래 밑면 1개 + 꼭대기로 모이는 삼각형 옆면 ' + m.n + '개', ezChips61(m.n, '옆면', '△')],
      ['더해요', '1 + ' + m.n + ' = <b>' + (m.n + 1) + '개</b>']
    ], '', 'n각뿔의 면 = 밑면 1개 + 옆면 n개 → <b>n + 1개</b>!', '밑면 1개를 빼먹고 옆면만 세면 ' + m.n + '개가 되어 틀려요!', (m.n + 1) + '개');
  };
  S61_EASY.x2_shapeNameSVG = function (q, m) {
    return ezPack61([
      ['밑면 찾기', '밑면은 ' + polyName(m.n) + '형이고 ' + (m.shape === 'prism' ? '위·아래 2개' : '아래 1개') + '예요.'],
      ['각기둥? 각뿔?', m.shape === 'prism' ? '두 밑면이 평행하고 합동 → <b>각기둥</b>' : '밑면 1개에서 꼭대기 점으로 모임 → <b>각뿔</b>'],
      ['이름', polyName(m.n) + (m.shape === 'prism' ? '기둥' : '뿔')]
    ], '', '(밑면의 모양) + (각기둥/각뿔)로 이름을 붙여요.', '두 밑면이 평행하면 각기둥, 꼭대기가 뾰족하면 각뿔!', shapeName(m.shape, m.n));
  };
  S61_EASY.x2_pyramidEdges = function (q, m) {
    return ezPack61([
      ['모서리를 세어요', '밑면의 모서리 ' + m.n + '개 + 꼭대기에서 내려오는 옆 모서리 ' + m.n + '개'],
      ['더해요', m.n + ' + ' + m.n + ' = <b>' + (2 * m.n) + '개</b> (2 × ' + m.n + ')']
    ], ezChips61(m.n, '옆 모서리', '/'), '', 'n각뿔의 모서리 = 밑면 n개 + 옆 모서리 n개 → <b>2n개</b>!', '3n은 각기둥의 모서리 공식이에요. 각뿔은 세로 모서리가 없어요!', (2 * m.n) + '개');
  };
  S61_EASY.x2_pyramidVertices = function (q, m) {
    return ezPack61([
      ['꼭짓점을 찾아요', '밑면의 꼭짓점 ' + m.n + '개 + 꼭대기의 뾰족한 꼭짓점 1개'],
      ['더해요', m.n + ' + 1 = <b>' + (m.n + 1) + '개</b>']
    ], ezChips61(m.n, '밑면', '점') + '<div class="ez-line"><span class="ez-name">꼭대기</span><span class="ez-chip best">점 1개</span></div>', 'n각뿔의 꼭짓점 = 밑면 n개 + 꼭대기 1개 → <b>n + 1개</b>!', '꼭대기 꼭짓점 1개를 빼먹으면 ' + m.n + '개가 되어 틀려요!', (m.n + 1) + '개');
  };
  S61_EASY.x2_prismFaces = function (q, m) {
    return ezPack61([
      ['면을 세어요', '위 밑면 1개 + 아래 밑면 1개 + 옆면 ' + m.n + '개', ezChips61(m.n, '옆면', '□')],
      ['더해요', '2 + ' + m.n + ' = <b>' + (m.n + 2) + '개</b>']
    ], '', 'n각기둥의 면 = 밑면 2개 + 옆면 n개 → <b>n + 2개</b>!', 'n+1은 각뿔의 면 공식! 각기둥은 밑면이 2개라 n+2개예요.', (m.n + 2) + '개');
  };
  S61_EASY.x2_namedCount = function (q, m) {
    var nm = shapeName(m.shape, m.n);
    var whatLabel = { faces: '면', edges: '모서리', vertices: '꼭짓점' }[m.what];
    var f = m.shape === 'prism'
      ? (m.what === 'faces' ? '밑면 2개 + 옆면 ' + m.n + '개 = ' + (m.n + 2) + '개' : m.what === 'edges' ? '밑면 모서리 ' + m.n + ' + ' + m.n + ' + 세로 ' + m.n + ' = ' + (3 * m.n) + '개' : '위 ' + m.n + ' + 아래 ' + m.n + ' = ' + (2 * m.n) + '개')
      : (m.what === 'faces' ? '밑면 1개 + 옆면 ' + m.n + '개 = ' + (m.n + 1) + '개' : m.what === 'edges' ? '밑면 ' + m.n + ' + 옆 ' + m.n + ' = ' + (2 * m.n) + '개' : '밑면 ' + m.n + ' + 꼭대기 1 = ' + (m.n + 1) + '개');
    return ezPack61([
      ['밑면의 모양', nm + '의 밑면은 ' + polyName(m.n) + '형 → n = ' + m.n],
      [whatLabel + ' 세기', f]
    ], '', 'n각기둥: 면 n+2 · 모서리 3n · 꼭짓점 2n / n각뿔: 면 n+1 · 모서리 2n · 꼭짓점 n+1', '각기둥과 각뿔의 공식을 바꿔 쓰지 않도록!', /(\d+)개$/.exec(f)[1] + '개');
  };
  S61_EASY.x2_fromCountFindShape = function (q, m) {
    var nm = shapeName(m.shape, m.n);
    var whatLabel = { faces: '면', edges: '모서리', vertices: '꼭짓점' }[m.what];
    var eq = m.shape === 'prism'
      ? (m.what === 'vertices' ? '2n = ' + m.cnt + ' → n = ' + m.n : m.what === 'edges' ? '3n = ' + m.cnt + ' → n = ' + m.n : 'n + 2 = ' + m.cnt + ' → n = ' + m.n)
      : (m.what === 'edges' ? '2n = ' + m.cnt + ' → n = ' + m.n : 'n + 1 = ' + m.cnt + ' → n = ' + m.n);
    return ezPack61([
      ['공식 세우기', (m.shape === 'prism' ? (m.what === 'vertices' ? 'n각기둥의 꼭짓점 = 2n' : m.what === 'edges' ? 'n각기둥의 모서리 = 3n' : 'n각기둥의 면 = n+2') : (m.what === 'edges' ? 'n각뿔의 모서리 = 2n' : m.what === 'vertices' ? 'n각뿔의 꼭짓점 = n+1' : 'n각뿔의 면 = n+1')) + ' = ' + m.cnt],
      ['n 구하기', eq],
      ['이름', '밑면이 ' + polyName(m.n) + '형 → <b>' + nm + '</b>']
    ], '', '개수에서 n(밑면의 변 수)을 먼저 구하면 도형의 이름을 알 수 있어요.', '각기둥 공식과 각뿔 공식을 섞지 말고, 주어진 개수에 맞는 공식을 써요.', nm);
  };
  S61_EASY.x2_netName = function (q, m) {
    var nm = shapeName(m.shape, m.n);
    return ezPack61([
      ['옆면의 모양 보기', m.shape === 'prism' ? '옆면이 직사각형 ' + m.n + '개 → 각기둥!' : '옆면이 삼각형 ' + m.n + '개 → 각뿔!'],
      ['밑면의 모양 보기', '밑면(색칠한 면)은 ' + polyName(m.n) + '형 ' + (m.shape === 'prism' ? '2개' : '1개')],
      ['이름', '<b>' + nm + '</b>']
    ], '', '전개도에서 옆면이 직사각형이면 각기둥, 삼각형이면 각뿔! 밑면의 변 수가 이름을 정해요.', '옆면의 모양과 밑면의 변 수를 둘 다 확인해요.', nm);
  };
  S61_EASY.x2_deepSumFacesV = function (q, m) {
    return ezPack61([
      ['면의 수', 'n + 2 = ' + m.n + ' + 2 = ' + (m.n + 2) + '개'],
      ['꼭짓점 수', '2n = 2 × ' + m.n + ' = ' + (2 * m.n) + '개'],
      ['더하기', (m.n + 2) + ' + ' + (2 * m.n) + ' = <b>' + (3 * m.n + 2) + '개</b> (3n + 2)']
    ], '', '(n + 2) + 2n = <b>3n + 2</b>! n = ' + m.n + '을 넣으면 ' + (3 * m.n + 2) + '예요.', '3n(모서리 수)이나 2n+2(꼭짓점을 n으로 셈)와 헷갈리지 마세요!', (3 * m.n + 2) + '개');
  };
  S61_EASY.x2_deepFromEdges = function (q, m) {
    return ezPack61([
      ['공식 세우기', 'n각기둥의 모서리 = 3n → 3n = ' + m.cnt],
      ['n 구하기', 'n = ' + m.cnt + ' ÷ 3 = ' + m.n],
      ['이름', '밑면이 ' + polyName(m.n) + '형 → <b>' + polyName(m.n) + '기둥</b>']
    ], '', '모서리 수에서 n을 구할 때 각기둥이면 3으로 나눠요(각뿔이면 2로 나눠요).', '3n = ' + m.cnt + '에서 n을 구할 때 나누기를 잊지 마세요!', polyName(m.n) + '기둥');
  };
  S61_EASY.x2_deepDiffPrismPyr = function (q, m) {
    return ezPack61([
      ['각기둥의 모서리', '3n = 3 × ' + m.n + ' = ' + (3 * m.n) + '개'],
      ['각뿔의 모서리', '2n = 2 × ' + m.n + ' = ' + (2 * m.n) + '개'],
      ['빼기', (3 * m.n) + ' − ' + (2 * m.n) + ' = <b>' + m.n + '개</b> (3n − 2n = n)']
    ], '', '각기둥은 세로 모서리 n개가 더 있어요. 그래서 모서리 수의 차는 <b>n개</b>!', '면의 수 차이(1)와 헷갈리지 마세요! 모서리 수 차이는 n개예요.', m.n + '개');
  };
  S61_EASY.x2_deepFacesToV = function (q, m) {
    return ezPack61([
      ['면의 수로 n 찾기', 'n + 2 = ' + m.cnt + ' → n = ' + m.cnt + ' − 2 = ' + m.n],
      ['밑면의 모양', '밑면은 ' + polyName(m.n) + '형 → ' + polyName(m.n) + '기둥'],
      ['꼭짓점 수', '2n = 2 × ' + m.n + ' = <b>' + (2 * m.n) + '개</b>']
    ], '', '면의 수에서 먼저 <b>n = 면의 수 − 2</b>를 구한 다음 2n으로 꼭짓점을 구해요.', '면의 수 ' + m.cnt + '을 그대로 답으로 쓰면 안 돼요!', (2 * m.n) + '개');
  };
  S61_EASY.x2_deepNetCount = function (q, m) {
    var nm = shapeName(m.shape, m.n);
    var label = m.what === 'edges' ? '모서리' : '꼭짓점';
    var ansN = m.shape === 'prism' ? (m.what === 'edges' ? 3 * m.n : 2 * m.n) : (m.what === 'edges' ? 2 * m.n : m.n + 1);
    var f = m.shape === 'prism'
      ? (m.what === 'edges' ? 'n각기둥의 모서리 = 3n = 3 × ' + m.n + ' = ' + ansN + '개' : 'n각기둥의 꼭짓점 = 2n = 2 × ' + m.n + ' = ' + ansN + '개')
      : (m.what === 'edges' ? 'n각뿔의 모서리 = 2n = 2 × ' + m.n + ' = ' + ansN + '개' : 'n각뿔의 꼭짓점 = n + 1 = ' + m.n + ' + 1 = ' + ansN + '개');
    return ezPack61([
      ['전개도에서 도형 알기', (m.shape === 'prism' ? '옆면 직사각형 ' + m.n + '개, 밑면 ' + polyName(m.n) + '형 2개 → ' : '옆면 삼각형 ' + m.n + '개, 밑면 ' + polyName(m.n) + '형 1개 → ') + '<b>' + nm + '</b>'],
      [label + ' 수 구하기', f]
    ], '', '전개도만 보고 각기둥/각뿔과 n을 알아낸 다음 공식에 넣어요.', '옆면이 직사각형이면 각기둥(모서리 3n), 삼각형이면 각뿔(모서리 2n)!', ansN + '개');
  };
  S61_EASY.x2_storyTent = function (q, m) {
    return ezPack61([
      ['무엇을 구하나요?', '골조 막대 = 입체도형의 <b>모서리</b> → ' + polyName(m.n) + '기둥의 모서리 수'],
      ['공식 세우기', 'n각기둥의 모서리 = 3n = 3 × ' + m.n],
      ['계산', '3 × ' + m.n + ' = <b>' + (3 * m.n) + '개</b>']
    ], ezChips61(m.n, '세로 막대', '|'), '텐트 골조 막대 = 모서리! 밑면 모서리 ' + m.n + ' + ' + m.n + ' + 세로 ' + m.n + ' = ' + (3 * m.n) + '개.', '세로 막대 ' + m.n + '개를 빼먹지 마세요!', (3 * m.n) + '개');
  };
  S61_EASY.x2_storyTower = function (q, m) {
    return ezPack61([
      ['무엇을 구하나요?', '꼭짓점마다 공 → ' + polyName(m.n) + '뿔의 <b>꼭짓점 수</b>'],
      ['공식 세우기', 'n각뿔의 꼭짓점 = n + 1 = ' + m.n + ' + 1'],
      ['계산', m.n + ' + 1 = <b>' + (m.n + 1) + '개</b> (밑면 ' + m.n + '개 + 꼭대기 1개)']
    ], '', '각뿔의 꼭짓점 = 밑면 n개 + 꼭대기 1개 = n + 1개!', '꼭대기 꼭짓점 1개를 빼먹으면 ' + m.n + '개가 되어 틀려요.', (m.n + 1) + '개');
  };
  S61_EASY.x2_storyBox = function (q, m) {
    return ezPack61([
      ['어떤 각기둥인가요?', '옆면 직사각형 ' + m.n + '개 → 밑면이 ' + polyName(m.n) + '형인 ' + polyName(m.n) + '기둥'],
      ['공식 세우기', 'n각기둥의 면 = n + 2 = ' + m.n + ' + 2 (밑면 2장 + 옆면 ' + m.n + '장)'],
      ['계산', '2 + ' + m.n + ' = <b>' + (m.n + 2) + '장</b>']
    ], '', '옆면의 개수 = 밑면의 변 수(n)! 면 = 밑면 2장 + 옆면 n장 = n + 2장.', '옆면 ' + m.n + '장만 세면 밑면 2장을 빼먹어요!', (m.n + 2) + '장');
  };
  S61_EASY.x2_storyTrophy = function (q, m) {
    return ezPack61([
      ['무엇을 구하나요?', '모서리를 감싸는 막대 → ' + polyName(m.n) + '뿔의 <b>모서리 수</b>'],
      ['공식 세우기', 'n각뿔의 모서리 = 밑면 ' + m.n + '개 + 옆 모서리 ' + m.n + '개 = 2n'],
      ['계산', '2 × ' + m.n + ' = <b>' + (2 * m.n) + '개</b>']
    ], ezChips61(m.n, '옆 모서리', '/'), '각뿔의 모서리 = 밑면 n개 + 옆 모서리 n개 = 2n개!', '3n은 각기둥의 모서리 공식이에요. 각뿔에는 세로 모서리가 없어요!', (2 * m.n) + '개');
  };
  S61_EASY.x2_storyBallBox = function (q, m) {
    return ezPack61([
      ['무엇을 구하나요?', '꼭짓점마다 스티커 → ' + polyName(m.n) + '기둥의 <b>꼭짓점 수</b>'],
      ['공식 세우기', 'n각기둥의 꼭짓점 = 2n (위 밑면 ' + m.n + '개 + 아래 밑면 ' + m.n + '개)'],
      ['계산', '2 × ' + m.n + ' = <b>' + (2 * m.n) + '장</b>']
    ], ezChips61(m.n, '위 밑면', '점') + ezChips61(m.n, '아래 밑면', '점'), '위·아래 밑면에 꼭짓점이 ' + m.n + '개씩 있어요. 2n = ' + (2 * m.n) + '개!', '밑면 한 개만 세면 ' + m.n + '개가 되어 틀려요!', (2 * m.n) + '장');
  };

  /* ---------- UNIT 3 쉬운 풀이 ---------- */
  S61_EASY.x3_dec1DivNExact = function (q, m) {
    return ezPack61([
      ['정수 부분 나누기', m.I + ' ÷ ' + m.n + ' = ' + m.q1],
      ['소수 부분 나누기', d1(m.T) + ' ÷ ' + m.n + ' = ' + d1(m.q2) + ' (' + m.T + ' ÷ ' + m.n + ' = ' + m.q2 + ' → 0.' + m.q2 + ')'],
      ['합치기', m.q1 + ' + ' + d1(m.q2) + ' = <b>' + d1(m.ansH) + '</b>']
    ], pvTableHTML([d1(m.H), d1(m.ansH)]), d1(m.H) + '을 ' + m.n + '으로 나눌 때는 정수 부분과 소수 부분을 <b>자리값끼리</b> 나눠서 더해요.', '소수 부분 ' + d1(m.T) + '을 나누지 않고 그대로 붙이면 ' + d1(m.q1 * 10 + m.T) + '이 되어 틀려요!', d1(m.ansH));
  };
  S61_EASY.x3_tenthsDivN = function (q, m) {
    return ezPack61([
      ['소수 부분은 몇 칸?', d1(m.T) + '은 0.1이 ' + m.T + '개예요.'],
      ['0.1 칸을 나누기', m.T + ' ÷ ' + m.n + ' = ' + m.q2 + ' → 0.1이 ' + m.q2 + '개 = <b>' + d1(m.q2) + '</b>']
    ], '', d1(m.T) + ' ÷ ' + m.n + '은 ' + m.T + ' ÷ ' + m.n + '을 계산한 뒤 소수 첫째 자리에 쓰면 돼요.', '소수점을 잊으면 ' + m.q2 + '이 되어 10배 커져요!', d1(m.q2));
  };
  S61_EASY.x3_quotientPoint = function (q, m) {
    return ezPack61([
      ['나누어지는 수의 소수점', d1(m.H) + '의 소수점은 일의 자리와 소수 첫째 자리 사이에 있어요.'],
      ['몫의 소수점 위치', '나누어떨어질 때 몫의 소수점은 나누어지는 수의 소수점과 <b>같은 자리</b>에 찍어요.'],
      ['계산', d1(m.H) + ' ÷ ' + m.n + ' = <b>' + d1(m.ansH) + '</b>']
    ], pvTableHTML([d1(m.H), d1(m.ansH)]), '몫의 소수점 위치는 나누어지는 수의 소수점과 같은 높이에 찍어요.', '소수점을 찍지 않거나(' + m.ansH + ') 한 자리 더 내리면 안 돼요!', d1(m.ansH));
  };
  S61_EASY.x3_natDivNatDecEasy = function (q, m) {
    return ezPack61([
      ['나눗셈 해 보기', m.c + ' ÷ ' + m.d + '은 ' + Math.floor(m.c / m.d) + '이 남고 딱 떨어지지 않아요.'],
      ['0을 붙여 계속', m.c + '에 0을 붙여 ' + (m.c * 10) + ' → ' + (m.c * 10) + ' ÷ ' + m.d + ' = ' + m.q10],
      ['소수점 찍기', '0을 붙인 자리는 소수 첫째 자리 → 몫은 <b>' + d1(m.q10) + '</b>']
    ], '', '(자연수) ÷ (자연수)도 몫이 딱 떨어지지 않으면 0을 붙여 계속 나눠 소수로 나타내요.', '나머지를 버리고 ' + Math.floor(m.c / m.d) + '이라고 하면 안 돼요!', d1(m.q10));
  };
  S61_EASY.x3_compareQuotient = function (q, m) {
    var sorted = m.ns.slice().sort(function (a, b) { return a - b; });
    return ezPack61([
      ['무엇이 같나요?', '나누어지는 수 ' + d1(m.H) + '가 모두 같아요. 나누는 수만 달라요.'],
      ['몫 비교', sorted.map(function (n) { return '÷ ' + n + ' → ' + divDec(m.H, 1, n, 3); }).join(' · ')],
      ['가장 큰 몫', '나누는 수가 가장 작은 ÷ ' + m.minN + '의 몫이 가장 커요!']
    ], '', '똑같은 양을 적은 수로 나누면 한 몫이 커지고, 많은 수로 나누면 작아져요.', '나누는 수가 크면 몫은 작아요 — 반대!', d1(m.H) + ' ÷ ' + m.minN);
  };
  S61_EASY.x3_roundSimple = function (q, m) {
    var last = m.Q2 % 10;
    return ezPack61([
      ['소수 둘째 자리 수 보기', d2(m.Q2) + '의 소수 둘째 자리 수는 <b>' + last + '</b>예요.'],
      ['반올림 규칙', last >= 5 ? last + '은 5 이상 → 소수 첫째 자리를 1 올려요.' : last + '은 4 이하 → 소수 둘째 자리부터 버려요.'],
      ['반올림한 몫', d2(m.Q2) + ' → <b>' + d1(m.T1) + '</b>']
    ], '', '반올림은 구하려는 자리 <b>바로 아래 자리 수</b>만 봐요: 5 이상 올림, 4 이하 버림!', '버림이나 둘째 자리까지 그대로 쓰기는 반올림이 아니에요!', d1(m.T1));
  };
  S61_EASY.x3_dec1DivNZeroPad = function (q, m) {
    return ezPack61([
      ['정수 부분 나누기', m.H + ' ÷ ' + m.n + ' = ' + Math.floor(m.H / m.n) + ' … ' + (m.H % m.n) + ' (0.1이 ' + m.H + '개)'],
      ['0을 붙여 계속', '나머지 ' + (m.H % m.n) + '(0.1)에 0을 붙이면 ' + (m.H * 10) + '(0.01) → ' + (m.H * 10) + ' ÷ ' + m.n + ' = ' + m.Q2],
      ['몫 쓰기', '0.01이 ' + m.Q2 + '개 → <b>' + d2(m.Q2) + '</b>']
    ], pvTableHTML([d1(m.H), d2(m.Q2)]), '소수 ÷ 자연수도 나누어떨어지지 않으면 <b>0을 붙여</b> 계속 나눠요.', '나머지를 버리고 한 자리에서 멈추면 ' + d1(Math.floor(m.H / m.n)) + '이 되어 틀려요!', d2(m.Q2));
  };
  S61_EASY.x3_dec2DivN = function (q, m) {
    return ezPack61([
      ['한 자리씩 차례대로', d2(m.H2) + '을 ' + m.n + '으로 나누면 ' + d2(m.Q2)],
      ['소수점 위치 확인', d2(m.Q2) + ' × ' + m.n + ' = ' + d2(m.H2) + ' → 소수점은 나누어지는 수와 같은 자리!']
    ], pvTableHTML([d2(m.H2), d2(m.Q2)]), '소수 두 자리 ÷ 자연수도 자리값끼리 차례대로 나누고, 소수점은 나누어지는 수와 같은 자리에 찍어요.', '몫의 소수점을 한 자리 옮기면 ' + d2(m.Q2 * 10) + '이 되어 10배나 커져요!', d2(m.Q2));
  };
  S61_EASY.x3_dec1DivNThreeDec = function (q, m) {
    return ezPack61([
      ['한 자리씩 나누기', d1(m.H) + '을 ' + m.n + '으로 나누면 ' + d2(Math.floor(m.Q3 / 10)) + '이 남고, 아직 나누어떨어지지 않아요.'],
      ['0을 또 붙여서 계속', '나머지에 0을 붙여 계속 나누면 ' + (m.H * 100) + ' ÷ ' + m.n + ' = ' + m.Q3 + ' → 몫은 ' + d3(m.Q3)],
      ['몫 쓰기', '0.001이 ' + m.Q3 + '개 → <b>' + d3(m.Q3) + '</b>']
    ], '', '나누어떨어질 때까지 0을 붙여 계속 나눠요. 0을 두 번 붙이면 소수 셋째 자리까지 나타내요.', '둘째 자리에서 멈추면 ' + d2(Math.floor(m.Q3 / 10)) + '이 되어 나머지가 남아요!', d3(m.Q3));
  };
  S61_EASY.x3_roundTenths = function (q, m) {
    var second = m.Q2 % 10;
    return ezPack61([
      ['몫을 소수 둘째 자리까지', d1(m.H) + ' ÷ ' + m.n + ' = ' + d2(m.Q2) + '…'],
      ['소수 둘째 자리 수 보기', '소수 둘째 자리 수는 <b>' + second + '</b> → ' + (second >= 5 ? '5 이상이므로 소수 첫째 자리를 올려요!' : '4 이하이므로 소수 둘째 자리부터 버려요!')],
      ['반올림', d2(m.Q2) + ' → <b>' + d1(m.T) + '</b>']
    ], '', '반올림할 때는 <b>바로 아래 자리</b>의 수만 봐요. 소수 첫째 자리까지 → 소수 둘째 자리 수가 5 이상이면 올림!', '버림이나 둘째 자리까지 그대로(' + d2(m.Q2) + ')는 반올림이 아니에요.', d1(m.T));
  };
  S61_EASY.x3_natDivNatDecHard = function (q, m) {
    return ezPack61([
      ['정수 부분 나누기', m.c + ' ÷ ' + m.d + ' = ' + Math.floor(m.c / m.d) + ' … ' + (m.c % m.d)],
      ['0을 붙여 계속 나누기', '나머지 ' + (m.c % m.d) + '에 0을 붙여 ' + (m.c * 10) + ' ÷ ' + m.d + ' → 계속 나누면 몫은 ' + m.ansS],
      ['확인', m.ansS + ' × ' + m.d + ' = ' + m.c + ' ✓']
    ], '', '몫이 딱 떨어지지 않으면 0을 붙여 계속 나눠 소수로 나타내요.', '나머지를 버리고 정수 몫 ' + Math.floor(m.c / m.d) + '만 쓰면 안 돼요!', m.ansS);
  };
  S61_EASY.x3_deepBlankDividend = function (q, m) {
    return ezPack61([
      ['관계를 식으로', '□ ÷ ' + m.n + ' = ' + d1(m.A)],
      ['□ 구하기', '□ = ' + d1(m.A) + ' × ' + m.n + ' (나눗셈의 반대는 곱셈!)'],
      ['계산', d1(m.A) + ' × ' + m.n + ' = <b>' + d1(m.H) + '</b>']
    ], '', '□를 구할 때는 나눗셈을 거꾸로! □ = 몫 × 나누는 수.', '□를 구할 때 또 나누면 안 돼요!', d1(m.H));
  };
  S61_EASY.x3_deepRoundHundredths = function (q, m) {
    var trunc3 = Math.floor(m.c * 1000 / m.d);
    var third = trunc3 % 10;
    return ezPack61([
      ['몫을 소수 셋째 자리까지', m.c + ' ÷ ' + m.d + ' = ' + decStr(trunc3, 3) + '…'],
      ['소수 셋째 자리 수 보기', '소수 셋째 자리 수는 <b>' + third + '</b> → ' + (third >= 5 ? '5 이상이므로 소수 둘째 자리를 올려요!' : '4 이하이므로 소수 셋째 자리부터 버려요!')],
      ['반올림', decStr(trunc3, 3) + ' → <b>' + decStr(m.H2, 2) + '</b>']
    ], '', '소수 둘째 자리까지 반올림할 때는 <b>소수 셋째 자리 수</b>만 봐요: 5 이상 올림, 4 이하 버림!', '셋째 자리까지 구한 값을 그대로 쓰면 반올림이 아니에요!', decStr(m.H2, 2));
  };
  S61_EASY.x3_deepCompareOne = function (q, m) {
    return ezPack61([
      ['1보다 큰 몫은?', '나누어지는 수가 나누는 수보다 크면 몫이 1보다 커요.'],
      ['보기 확인', m.big[0] + ' ÷ ' + m.big[1] + ' = ' + divDec(m.big[0], 0, m.big[1], 3) + ' > 1 ✓'],
      ['나머지 보기', '나누어지는 수가 나누는 수보다 작으면 몫은 1보다 작아요.']
    ], '', '(자연수) ÷ (자연수)에서 나누어지는 수 > 나누는 수이면 몫은 1보다 커요.', '몫이 1보다 큰지 작은지는 <b>두 수의 크기</b>만 비교하면 바로 알 수 있어요!', m.big[0] + ' ÷ ' + m.big[1]);
  };
  S61_EASY.x3_deepTwoDiv = function (q, m) {
    return ezPack61([
      ['먼저 ÷ ' + m.n, d1(m.H) + ' ÷ ' + m.n + ' = ' + d1(m.mid)],
      ['그다음 ÷ ' + m.m, d1(m.mid) + ' ÷ ' + m.m + ' = <b>' + d1(m.R) + '</b>'],
      ['확인', d1(m.R) + ' × ' + m.m + ' × ' + m.n + ' = ' + d1(m.H) + ' ✓']
    ], '', '차례대로 나눌 때도 소수점은 나누어지는 수와 같은 자리에 찍어요. 검산은 곱셈으로!', '두 번째 ÷ ' + m.m + '을 × ' + m.m + '으로 바꾸면 몫이 ' + m.m + '배 커져요!', d1(m.R));
  };
  S61_EASY.x3_deepMissingDivisor = function (q, m) {
    return ezPack61([
      ['관계를 식으로', d1(m.H) + ' ÷ □ = ' + d1(m.A) + ' → □ = ' + d1(m.H) + ' ÷ ' + d1(m.A)],
      ['나누어 보기', d1(m.A) + ' × ' + m.n + ' = ' + d1(m.H) + '이므로 □ = ' + m.n],
      ['확인', d1(m.H) + ' ÷ ' + m.n + ' = ' + d1(m.A) + ' ✓']
    ], '', '(나누어지는 수) ÷ (몫) = (나누는 수). 검산은 몫 × 나누는 수 = 나누어지는 수!', '□는 ' + d1(m.H) + ' ÷ ' + d1(m.A) + '로 구해요. 더하거나 빼지 마세요!', String(m.n));
  };
  S61_EASY.x3_storyRope = function (q, m) {
    return ezPack61([
      ['식 세우기', '전체 ' + d1(m.H) + ' m를 ' + m.n + '명이 똑같이 → ' + d1(m.H) + ' ÷ ' + m.n],
      ['자리값끼리 나누기', d1(m.H) + ' ÷ ' + m.n + ' = ' + d1(m.ansH)],
      ['답', '<b>' + d1(m.ansH) + ' m</b>']
    ], pvTableHTML([d1(m.H), d1(m.ansH)]), '똑같이 나누면 나눗셈! 소수 ÷ 자연수는 정수 부분과 소수 부분을 자리값끼리 나눠요.', '소수 부분을 나누지 않고 그대로 붙이면 틀려요!', d1(m.ansH) + ' m');
  };
  S61_EASY.x3_storyBottle = function (q, m) {
    return ezPack61([
      ['식 세우기', d1(m.H) + ' L를 ' + m.n + '개의 병에 똑같이 → ' + d1(m.H) + ' ÷ ' + m.n],
      ['0을 붙여 계속 나누기', d1(m.H) + ' → ' + (m.H * 10) + ' ÷ ' + m.n + ' = ' + m.Q2],
      ['답', '0.01이 ' + m.Q2 + '개 → <b>' + d2(m.Q2) + ' L</b>']
    ], '', '소수 ÷ 자연수도 나누어떨어지지 않으면 0을 붙여 계속 나눠요.', '나머지를 버리고 한 자리에서 멈추면 ' + d1(Math.floor(m.H / m.n)) + '이 되어 틀려요!', d2(m.Q2) + ' L');
  };
  S61_EASY.x3_storyPitch = function (q, m) {
    return ezPack61([
      ['식 세우기', '전체 ' + d1(m.H) + ' L를 ' + m.n + '명이 똑같이 → ' + d1(m.H) + ' ÷ ' + m.n],
      ['0을 붙여 계속 나누기', d1(m.H) + ' → ' + (m.H * 10) + ' ÷ ' + m.n + ' = ' + m.Q2],
      ['답', '<b>' + d2(m.Q2) + ' L</b>']
    ], '', '똑같이 나누면 나눗셈! 나누어떨어지지 않으면 0을 붙여 계속 나눠요.', d1(m.H) + ' ÷ ' + m.n + '을 ' + d1(Math.floor(m.H / m.n)) + '에서 멈추면 나머지만큼 부족해요!', d2(m.Q2) + ' L');
  };
  S61_EASY.x3_storyRound = function (q, m) {
    var second = m.Q2 % 10;
    return ezPack61([
      ['식 세우기', d1(m.H) + ' ÷ ' + m.n],
      ['몫을 소수 둘째 자리까지', d1(m.H) + ' ÷ ' + m.n + ' = ' + d2(m.Q2) + '…'],
      ['반올림', '소수 둘째 자리 수 ' + second + (second >= 5 ? ' → 5 이상이라 올림' : ' → 4 이하라 버림') + ' → <b>' + d1(m.T) + ' m</b>']
    ], '', '"약 몇 m"는 반올림해서 구해요! 소수 첫째 자리까지 → 소수 둘째 자리 수를 보고 반올림.', '버림(' + d1(Math.floor(m.H / m.n)) + ')이나 반올림 안 한 값(' + d2(m.Q2) + ')을 답으로 쓰면 안 돼요!', d1(m.T) + ' m');
  };
  S61_EASY.x3_storyNatShare = function (q, m) {
    return ezPack61([
      ['식 세우기', m.c + '개를 ' + m.d + '명이 똑같이 → ' + m.c + ' ÷ ' + m.d],
      ['0을 붙여 계속 나누기', m.c + ' ÷ ' + m.d + ' = ' + Math.floor(m.c / m.d) + ' … ' + (m.c % m.d) + ' → 0을 붙여 계속 나누면 ' + m.ansS],
      ['답', '<b>' + m.ansS + '개</b>']
    ], '', '(자연수) ÷ (자연수)도 0을 붙여 계속 나누면 소수로 나타낼 수 있어요.', '나머지를 버리고 정수 몫만 쓰면 ' + Math.floor(m.c / m.d) + '개가 되어 틀려요!', m.ansS + '개');
  };

  /* ============================================================
     6-1 인터랙티브 개념 카드 — 1단원 분수의 나눗셈 (5장)
     ============================================================ */
  var S61 = { sb: {} };

  function s61Split(leftHTML, rightHTML) {
    return '<div class="s52-split s61-split"><div class="s52-split-l">' + leftHTML + '</div><div class="s52-split-r">' + rightHTML + '</div></div>';
  }
  function s61Brow(label, inner) {
    return '<div class="s61-brow"><span class="s61-blab">' + label + '</span><div class="s61-bars">' + inner + '</div></div>';
  }
  function s61Step(n, text, on) {
    return '<div class="s61-step' + (on ? '' : ' dim') + '"><span class="k">' + n + '</span>' + text + '</div>';
  }
  function s61OptBtn(i, html, cls) {
    return '<button type="button" class="s61-opt' + (cls ? ' ' + cls : '') + '" data-opt="' + i + '">' + html + '</button>';
  }

  /* ---------- 1단원 개념 ① : 분수 ÷ 자연수 — 분자가 나누어떨어질 때 ---------- */
  function cardX1c1(root) {
    if (!S61.sb.x1c1) S61.sb.x1c1 = { b: 7, k: 2, n: 2, step: 0 };
    function fresh() {
      var n = pick([2, 3]), b = pick([5, 7, 8, 9, 10]), k = rnd(2, 4);
      if (k * n >= b) k = 1;
      if (k < 1 || k * n >= b) { b = 7; n = 2; k = 2; }
      return { b: b, k: k, n: n, step: 0 };
    }
    function paint() {
      var st = S61.sb.x1c1, n = st.n, k = st.k, b = st.b, a = k * n;
      var r = reduceFrac(k, b), ans = fOpt(k, b);
      var bars1 = s61Brow(fracHTML(a, b, 'sm'), barsHTML(a, b) + '<div class="s61-bcap">전체 ' + b + '칸 중 ' + a + '칸</div>');
      var groups = '';
      if (st.step >= 1) {
        for (var g = 0; g < n; g++) groups += s61Brow((g + 1) + '묶음', barsHTML(k, b, { color: g % 2 ? 'on2' : 'on' }));
      }
      var eq = '<div class="s61-big">' + fracHTML(a, b) + ' <b>÷ ' + n + '</b>' + (st.step >= 1 ? ' = ' + fracHTML('' + a + ' ÷ ' + n, b) : '') + (st.step >= 2 ? ' = ' + ans.h : '') + '</div>';
      var left = '<div class="viz-box s61-viz">' + bars1 + groups + eq + '</div>';
      var right =
        '<div class="s61-steps">' +
          s61Step('①', fracHTML(a, b) + '을 <b>' + n + '묶음</b>으로 똑같이 나눠요. (' + fracHTML(a, b) + ' ÷ ' + n + ')', true) +
          s61Step('②', '분자 <b>' + a + ' ÷ ' + n + ' = ' + k + '</b> → ' + a + '개를 ' + n + '묶음으로 → 한 묶음은 <b>' + k + '개</b>! 분모 ' + b + '은 그대로!', st.step >= 1) +
          s61Step('③', fracHTML(a, b) + ' ÷ ' + n + ' = ' + fracHTML(k, b) + (r.g > 1 ? ' = ' + ans.h + ' (' + r.g + '으로 약분)' : ''), st.step >= 2) +
        '</div>' +
        '<div class="s61-why">💡 분자가 자연수로 나누어떨어지면 <b>분자만 나누고 분모는 그대로</b>!</div>' +
        '<div class="s61-keybox"><b>🍎 왜 분모 ' + b + '은 그대로?</b> 분모 <b>' + b + '</b> = <b>1/' + b + '</b>짜리 조각의 크기(이름), 분자 <b>' + a + '</b> = 조각 개수(<b>' + a + '개 → ' + k + '개</b>)! 사과 ' + a + '개 ÷ ' + n + ' = 사과 ' + k + '개 — <b>크기는 그대로, 개수만 반으로!</b></div>' +
        '<div class="s61-warn">🚨 분모에 ' + n + josa(n, '을/를') + ' 곱하는 게 아니에요!</div>' +
        '<div class="s61-btnrow">' +
          '<button type="button" class="s61-btn" data-x1c1-prev="1"' + (st.step === 0 ? ' disabled' : '') + '>◀ 이전</button>' +
          '<button type="button" class="s61-btn pri" data-x1c1-step="1"' + (st.step >= 2 ? ' disabled' : '') + '>다음 단계 ▶</button>' +
          '<button type="button" class="s61-btn blue" data-x1c1-new="1">새 문제 ↻</button>' +
        '</div>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">1단원 개념 ①</span> 분수 ÷ 자연수 — 똑같이 나누기</div>' +
        '<div class="s61-toprow"><span class="s61-eqpill">분자가 나누어떨어질 때</span><span class="s61-hintpill">정답은 분자만 나누기!</span></div>' +
        s61Split(left, right);
      root.querySelectorAll('[data-x1c1-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S61.sb.x1c1.step > 0) { S61.sb.x1c1.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-x1c1-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S61.sb.x1c1.step < 2) { S61.sb.x1c1.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-x1c1-new]').forEach(function (bt) { bt.addEventListener('click', function () { S61.sb.x1c1 = fresh(); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 1단원 개념 ② : 분수 ÷ 자연수 — 나누어떨어지지 않을 때 (× 1/n) ---------- */
  function cardX1c2(root) {
    var POOL = [[4, 5, 2], [2, 3, 2], [3, 4, 2], [5, 6, 3], [3, 5, 2], [4, 7, 2], [5, 8, 2], [2, 5, 3], [3, 7, 2], [4, 9, 2]];
    function mk(ex) { return { a: ex[0], b: ex[1], n: ex[2], step: 0 }; }
    if (!S61.sb.x1c2) S61.sb.x1c2 = mk(POOL[0]);
    function fresh(cur) {
      var ex = pick(POOL), guard = 0;
      while (cur && ex[0] === cur.a && ex[1] === cur.b && ex[2] === cur.n && guard++ < 20) ex = pick(POOL);
      return mk(ex);
    }
    function paint() {
      var st = S61.sb.x1c2, a = st.a, b = st.b, n = st.n;
      var r = reduceFrac(a, b * n), ans = fOpt(a, b * n);
      var left = '<div class="viz-box s61-viz">' +
          s61Brow(fracHTML(a, b, 'sm'), barsHTML(a, b) + '<div class="s61-bcap">전체 ' + b + '칸 중 ' + a + '칸 (' + a + '는 ' + n + '으로 딱 안 나눠져요!)</div>') +
          (st.step >= 1 ? s61Brow('× ' + fracHTML(1, n, 'sm'), barsHTML(a, b * n) + '<div class="s61-bcap">한 칸을 ' + n + '등분 → 전체 ' + (b * n) + '칸 중 ' + a + '칸</div>') : '<div class="s61-bcap dimcap">' + '다음 단계 ▶ 를 누르면 한 칸을 ' + n + '등분한 막대가 나타나요!</div>') +
          '<div class="s61-big">' + fracHTML(a, b) + ' <b>÷ ' + n + '</b> = ' + fracHTML(a, b) + ' × ' + fracHTML(1, n) + (st.step >= 2 ? ' = ' + fracHTML(a, b * n) + (r.g > 1 ? ' = ' + ans.h : '') : ' = ?') + '</div>' +
        '</div>';
      var right =
        '<div class="s61-steps">' +
          s61Step('①', '÷ ' + n + '을 곱셈으로 바꿔요: ' + fracHTML(a, b) + ' ÷ ' + n + ' = ' + fracHTML(a, b) + ' × ' + fracHTML(1, n), true) +
          s61Step('②', '분자끼리 · 분모끼리 곱해요: (' + a + ' × 1) / (' + b + ' × ' + n + ') = ' + fracHTML(a, b * n), st.step >= 1) +
          s61Step('③', r.g > 1 ? fracHTML(a, b * n) + ' = ' + ans.h + ' (' + r.g + '으로 약분)' : fracHTML(a, b * n) + '는 이미 기약분수 → ' + ans.h, st.step >= 2) +
        '</div>' +
        '<div class="s61-why">💡 ÷ ' + n + '은 ' + n + '등분 중 1조각 → <b>× ' + fracHTML(1, n) + '</b>과 같아요. 그래서 분모에 ' + n + '을 곱해요!</div>' +
        '<div class="s61-warn">🚨 분자에 ' + n + '을 곱하면 나눗셈이 곱셈이 돼 버려요!</div>' +
        '<div class="s61-btnrow">' +
          '<button type="button" class="s61-btn" data-x1c2-prev="1"' + (st.step === 0 ? ' disabled' : '') + '>◀ 이전</button>' +
          '<button type="button" class="s61-btn pri" data-x1c2-step="1"' + (st.step >= 2 ? ' disabled' : '') + '>다음 단계 ▶</button>' +
          '<button type="button" class="s61-btn blue" data-x1c2-new="1">새 문제 ↻</button>' +
        '</div>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">1단원 개념 ②</span> 분수 ÷ 자연수 — 나누어떨어지지 않을 때 (× 1/n)</div>' +
        '<div class="s61-toprow"><span class="s61-eqpill">' + fracHTML(a, b, 'xs') + ' ÷ ' + n + '</span><span class="s61-hintpill">÷ ' + n + ' = × ' + fracHTML(1, n, 'xs') + '</span></div>' +
        s61Split(left, right);
      root.querySelectorAll('[data-x1c2-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S61.sb.x1c2.step > 0) { S61.sb.x1c2.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-x1c2-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S61.sb.x1c2.step < 2) { S61.sb.x1c2.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-x1c2-new]').forEach(function (bt) { bt.addEventListener('click', function () { S61.sb.x1c2 = fresh(S61.sb.x1c2); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 1단원 개념 ③ : 왜 ÷ n = × 1/n 일까? (전체 = 1 막대) ---------- */
  function cardX1c3(root) {
    if (!S61.sb.x1c3) S61.sb.x1c3 = { n: 4, fi: 1 };
    var FR = [[1, 2], [2, 3], [3, 4], [4, 5], [2, 5]];
    function paint() {
      var st = S61.sb.x1c3, n = st.n, f = FR[st.fi], a = f[0], b = f[1];
      var r = reduceFrac(a, b * n), ans = fOpt(a, b * n);
      var unitBar = '<div class="s61-unitrow"><span class="s61-ulab">전체 = 1</span><div class="s61-bars"><div class="s61-ubarwrap">' +
        '<span class="s61-ufrac" style="left:' + (100 / n / 2).toFixed(2) + '%">' + fracHTML(1, n, 'xs') + '</span>' +
        '<div class="s61-ubar">' +
        (function () { var h = ''; for (var i = 0; i < n; i++) h += '<i class="' + (i === 0 ? 'one' : '') + '"></i>'; return h; })() +
        '</div></div><div class="s61-bcap">1을 ' + n + '등분한 1조각 = ' + fracHTML(1, n) + ' → 이만큼이 <b>÷ ' + n + '</b> 한 조각!</div></div></div>';
      var left = '<div class="viz-box s61-viz">' + unitBar +
          s61Brow(fracHTML(a, b, 'sm'), barsHTML(a, b) + '<div class="s61-bcap">나누어지는 분수</div>') +
          '<div class="s61-big">' + fracHTML(a, b) + ' <b>÷ ' + n + '</b> = ' + fracHTML(a, b) + ' × ' + fracHTML(1, n) + ' = ' + ans.h + '</div>' +
          '<div class="s61-bcap">같은 크기(전체 = 1)라고 가정해야 공정하게 비교돼요!</div>' +
        '</div>';
      var nBtns = [2, 3, 4, 5, 6].map(function (k) { return '<button type="button" class="s61-btn' + (k === n ? ' pri' : '') + '" data-x1c3-n="' + k + '">÷ ' + k + '</button>'; }).join('');
      var fBtns = FR.map(function (ff, i) { return '<button type="button" class="s61-btn' + (i === st.fi ? ' pri' : '') + '" data-x1c3-f="' + i + '">' + fracHTML(ff[0], ff[1], 'xs') + '</button>'; }).join('');
      var right =
        '<div class="s61-ctlrow"><span class="s61-clab">나누는 수</span>' + nBtns + '</div>' +
        '<div class="s61-ctlrow"><span class="s61-clab">나누어지는 분수</span>' + fBtns + '</div>' +
        '<div class="s61-steps">' +
          s61Step('①', '1 ÷ ' + n + '은 1을 ' + n + '등분한 1조각 → ' + fracHTML(1, n), true) +
          s61Step('②', fracHTML(a, b) + ' ÷ ' + n + '은 ' + fracHTML(a, b) + '의 ' + fracHTML(1, n) + '배 → ' + fracHTML(a, b) + ' × ' + fracHTML(1, n), true) +
          s61Step('③', '(' + a + ' × 1) / (' + b + ' × ' + n + ') = ' + fracHTML(a, b * n) + (r.g > 1 ? ' = ' + ans.h : ''), true) +
        '</div>' +
        '<div class="s61-why">💡 ÷ ' + n + '은 <b>× ' + fracHTML(1, n) + '</b>과 똑같아요! 나눗셈을 곱셈으로 바꾸면 분모에 ' + n + '이 곱해져요.</div>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">1단원 개념 ③</span> 왜 ÷ n = × 1/n 일까? (전체 = 1 막대)</div>' +
        s61Split(left, right);
      root.querySelectorAll('[data-x1c3-n]').forEach(function (bt) { bt.addEventListener('click', function () { S61.sb.x1c3.n = Number(bt.getAttribute('data-x1c3-n')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-x1c3-f]').forEach(function (bt) { bt.addEventListener('click', function () { S61.sb.x1c3.fi = Number(bt.getAttribute('data-x1c3-f')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 1단원 개념 ④ : 분수 × 분수 — 왜 분모×분모, 분자×분자? (초콜릿 판 2D 격자) ---------- */
  function s61ChocoSVG(a, b, c, d) {
    var S = 44, W0 = b * S, H0 = d * S;
    var padL = 48, padT = 42, padR = 92, padB = 30;
    var W = padL + W0 + padR, H = padT + H0 + padB;
    var ox = padL, oy = padT;
    var s = '<svg class="r4-svg s52-svg s61-shape s61-choco" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="초콜릿 판으로 보는 분수 곱셈 ' + a + '/' + b + ' 곱하기 ' + c + '/' + d + '">';
    s += '<rect x="' + (ox - 5) + '" y="' + (oy - 5) + '" width="' + (W0 + 10) + '" height="' + (H0 + 10) + '" rx="12" fill="#b45309" stroke="#78350f" stroke-width="3"/>';
    for (var r = 0; r < d; r++) for (var col = 0; col < b; col++) {
      var inCol = col < a, inRow = r < c;
      var fill = inCol && inRow ? '#fb923c' : (inCol ? '#bfdbfe' : (inRow ? '#ddd6fe' : '#fde68a'));
      s += '<rect x="' + (ox + col * S + 3) + '" y="' + (oy + r * S + 3) + '" width="' + (S - 6) + '" height="' + (S - 6) + '" rx="6" fill="' + fill + '" stroke="#92400e" stroke-width="2"/>';
    }
    /* 위쪽: 가로로 b등분 중 a조각 */
    var xw = a * S;
    s += '<path d="M ' + ox + ' ' + (oy - 10) + ' v -6 H ' + (ox + xw) + ' v 6" fill="none" stroke="#2563eb" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<text x="' + (ox + xw / 2) + '" y="' + (oy - 20) + '" text-anchor="middle" font-size="20" font-weight="900" fill="#1d4ed8">' + a + '/' + b + '</text>';
    /* 왼쪽: 세로로 d줄 중 c줄 */
    var yh = c * S;
    s += '<path d="M ' + (ox - 10) + ' ' + oy + ' h -6 V ' + (oy + yh) + ' h 6" fill="none" stroke="#7c3aed" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<text x="' + (ox - 20) + '" y="' + (oy + yh / 2 + 7) + '" text-anchor="end" font-size="20" font-weight="900" fill="#6d28d9">' + c + '/' + d + '</text>';
    /* 오른쪽: 겹친 칸 */
    var rx = ox + W0 + 12;
    s += '<text x="' + rx + '" y="' + (oy + H0 / 2 - 4) + '" font-size="15" font-weight="900" fill="#c2410c">' + (a * c) + '칸</text>';
    s += '<text x="' + rx + '" y="' + (oy + H0 / 2 + 15) + '" font-size="13" font-weight="900" fill="#c2410c">겹친 칸</text>';
    /* 아래: 전체 칸 */
    s += '<text x="' + (ox + W0 / 2) + '" y="' + (oy + H0 + 24) + '" text-anchor="middle" font-size="15" font-weight="900" fill="#475569">전체 ' + b + ' × ' + d + ' = ' + (b * d) + '조각</text>';
    return s + '</svg>';
  }
  function cardX1c4x(root) {
    function paint() {
      var a = 2, b = 3, c = 3, d = 4, num = a * c, den = b * d, r = reduceFrac(num, den);
      var left = '<div class="viz-box s61-viz">' + s61ChocoSVG(a, b, c, d) +
        '<div class="s61-bcap">세로 ' + b + '조각 중 ' + a + '조각(파랑) × 가로 ' + d + '줄 중 ' + c + '줄(보라) → <b>두 번 겹친 주황 칸 ' + num + '개</b> = 전체 ' + den + '칸 중 ' + num + '칸!</div></div>';
      var right =
        '<div class="s61-big">' + fracHTML(a, b) + ' <b>×</b> ' + fracHTML(c, d) + ' = ' + fracHTML(a + '×' + c, b + '×' + d) + ' = ' + fracHTML(num, den) + ' = ' + fracHTML(r.n, r.d) + '</div>' +
        '<div class="s61-why">🍫 초콜릿 판을 세로로 ' + b + '등분한 뒤 가로로 ' + d + '등분! 전체 조각 = <b>' + b + ' × ' + d + ' = ' + den + '조각</b>(새 조각 크기 = <b>분모×분모</b>), 겹친 칸 = <b>' + a + ' × ' + c + ' = ' + num + '조각</b>(겹친 개수 = <b>분자×분자</b>)!</div>' +
        '<div class="s61-keybox">💡 <b>곱하면 (위×위)/(아래×아래) 한 덩어리!</b> 곱하기는 순서를 바꿔도 같아서(a×c = c×a), 미리 위·아래 짝을 지워 두는 지름길이에요!</div>' +
        '<button type="button" class="s61-link52" data-x1c4x-link52="1">🔗 헷갈리면 <b>5-2 2단원 · 분수의 곱셈 개념③</b>(방법 A/B) 다시 보기!</button>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">1단원 개념 ④</span> 분수 × 분수 — 왜 분모×분모, 분자×분자?</div>' +
        '<div class="s61-toprow"><span class="s61-eqpill">🍫 초콜릿 판으로 보기</span><span class="s61-hintpill">겹친 칸 = 분자×분자 · 전체 칸 = 분모×분모</span></div>' +
        s61Split(left, right);
      root.querySelectorAll('[data-x1c4x-link52]').forEach(function (bt) { bt.addEventListener('click', function () { s61Jump52c3(); }); });
    }
    paint();
  }

  /* ---------- 1단원 개념 ⑤ : 대분수 ÷ 자연수 — 가분수로 먼저! ---------- */
  function cardX1c4(root) {
    if (!S61.sb.x1c4) S61.sb.x1c4 = { w: 1, a: 1, b: 2, n: 3, step: 0 };
    function fresh() {
      var guard = 0, w, a, b, n, impN, r;
      do { w = rnd(1, 2); b = pick([3, 4, 5, 6]); a = rnd(1, b - 1); n = pick([2, 3, 4, 5]); impN = w * b + a; r = reduceFrac(impN, b * n); guard++; } while ((r.d < 2 || r.n >= r.d) && guard < 250);
      if (r.d < 2 || r.n >= r.d) { w = 1; a = 1; b = 2; n = 3; impN = 3; r = reduceFrac(3, 6); }
      return { w: w, a: a, b: b, n: n, step: 0 };
    }
    function paint() {
      var st = S61.sb.x1c4, w = st.w, a = st.a, b = st.b, n = st.n, impN = w * b + a;
      var r = reduceFrac(impN, b * n), ans = fOpt(impN, b * n);
      var mixedBars = s61Brow(mixedHTML(w, a, b, 'sm'), barsHTML(w * b + a, b) + '<div class="s61-bcap">' + w + '판 + ' + fracHTML(a, b) + ' = 전체 ' + (w * b + a) + '칸 중 ' + (w * b + a) + '칸!</div>');
      var impBars = st.step >= 1 ? s61Brow('가분수', barsHTML(impN, b, { color: 'on2' }) + '<div class="s61-bcap">' + mixedHTML(w, a, b, 'sm') + ' = ' + fracHTML(impN, b) + ' (' + w + ' × ' + b + ' + ' + a + ' = ' + impN + ')</div>') : '';
      var ansBars = st.step >= 2 ? s61Brow('몫', barsHTML(r.n, r.d, { color: 'on3' }) + '<div class="s61-bcap">' + fracHTML(impN, b * n) + (r.g > 1 ? ' = ' + fracHTML(r.n, r.d) : '') + ' → 전체 ' + r.d + '칸 중 ' + r.n + '칸</div>') : '';
      var left = '<div class="viz-box s61-viz">' + mixedBars + impBars + ansBars +
          '<div class="s61-big">' + mixedHTML(w, a, b) + ' <b>÷ ' + n + '</b> = ' + fracHTML(impN, b) + ' × ' + fracHTML(1, n) + (st.step >= 2 ? ' = ' + ans.h : ' = ?') + '</div></div>';
      var right =
        '<div class="s61-steps">' +
          s61Step('①', '대분수를 <b>가분수</b>로: ' + mixedHTML(w, a, b) + ' = ' + fracHTML(impN, b), true) +
          s61Step('②', '× ' + fracHTML(1, n) + '로 바꿔 분모에 ' + n + '을 곱해요: ' + fracHTML(impN, b * n), st.step >= 1) +
          s61Step('③', r.g > 1 ? fracHTML(impN, b * n) + ' = ' + ans.h + ' (' + r.g + '으로 약분)' : '→ ' + ans.h, st.step >= 2) +
        '</div>' +
        '<div class="s61-why">💡 대분수는 <b>가분수로 먼저 바꾼 뒤</b> 분모에 자연수를 곱해요.</div>' +
        '<div class="s61-warn">🚨 정수 부분 ' + w + '은 그대로 두고 분수 부분만 나누면 안 돼요!</div>' +
        '<div class="s61-btnrow">' +
          '<button type="button" class="s61-btn" data-x1c4-prev="1"' + (st.step === 0 ? ' disabled' : '') + '>◀ 이전</button>' +
          '<button type="button" class="s61-btn pri" data-x1c4-step="1"' + (st.step >= 2 ? ' disabled' : '') + '>다음 단계 ▶</button>' +
          '<button type="button" class="s61-btn blue" data-x1c4-new="1">새 문제 ↻</button>' +
        '</div>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">1단원 개념 ⑤</span> 대분수 ÷ 자연수 — 가분수로 먼저!</div>' +
        '<div class="s61-toprow"><span class="s61-eqpill">' + mixedHTML(w, a, b, 'xs') + ' ÷ ' + n + '</span><span class="s61-hintpill">가분수 → × 1/' + n + ' → 약분</span></div>' +
        s61Split(left, right);
      root.querySelectorAll('[data-x1c4-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S61.sb.x1c4.step > 0) { S61.sb.x1c4.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-x1c4-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S61.sb.x1c4.step < 2) { S61.sb.x1c4.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-x1c4-new]').forEach(function (bt) { bt.addEventListener('click', function () { S61.sb.x1c4 = fresh(); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 1단원 개념 ⑥ : 직접 풀어 보기 (분수 ÷ 자연수) + 🔗 중1 예고 ---------- */
  function genX1c5() {
    var type = pick(['exact', 'notexact', 'blank']), a, b, n, k, r, ans, qHtml, wrongs, why, pic;
    if (type === 'exact') {
      var ce = [];
      [5, 7, 8, 9].forEach(function (bb) { [2, 3].forEach(function (nn) { [2, 3].forEach(function (kk) { if (kk * nn < bb) ce.push([kk * nn, bb, nn, kk]); }); }); });
      var e = pick(ce); a = e[0]; b = e[1]; n = e[2]; k = e[3];
      ans = fOpt(k, b);
      qHtml = fracHTML(a, b) + ' <b>÷ ' + n + '</b> = ?';
      wrongs = [fW(a * n, b), fW(a, b + n), fW(b, k), fW(a - n, b)];
      why = '분자 ' + a + ' ÷ ' + n + ' = ' + k + ', 분모 ' + b + '은 그대로!';
      pic = barsHTML(a, b);
      return { qHtml: qHtml, correct: ans, wrongs: wrongs, why: why, pic: pic };
    }
    if (type === 'notexact') {
      var cn = [];
      [4, 5, 6, 7, 8].forEach(function (bb) {
        for (var aa = 2; aa < bb; aa++) [2, 3].forEach(function (nn) {
          if (aa % nn === 0) return;
          var rr = reduceFrac(aa, bb * nn);
          if (rr.d >= 2 && rr.n < rr.d) cn.push([aa, bb, nn]);
        });
      });
      var c2 = pick(cn); a = c2[0]; b = c2[1]; n = c2[2];
      r = reduceFrac(a, b * n);
      ans = fOpt(a, b * n);
      qHtml = fracHTML(a, b) + ' <b>÷ ' + n + '</b> = ?<br><span class="s61-optcut">(' + fracHTML(a, b) + ' × ' + fracHTML(1, n) + ')</span>';
      wrongs = [fW(a * n, b), fW(a, b + n), fW(a, b), fW(a - 1, b * n)];
      why = '× ' + fracHTML(1, n) + ' → 분모에 ' + n + '을 곱해요: ' + fracHTML(a, b * n) + (r.g > 1 ? ' = ' + fracHTML(r.n, r.d) : '');
      pic = barsHTML(a, b * n);
      return { qHtml: qHtml, correct: ans, wrongs: wrongs, why: why, pic: pic };
    }
    var cb = [];
    [4, 5, 6, 7, 8].forEach(function (bb) {
      for (var aa = 1; aa < bb; aa++) { if (gcdN(aa, bb) !== 1) continue;
        [2, 3, 4].forEach(function (nn) { var rr = reduceFrac(aa * nn, bb); if (rr.d >= 2) cb.push([aa, bb, nn]); });
      }
    });
    var c3 = pick(cb); a = c3[0]; b = c3[1]; n = c3[2];
    ans = fOpt(a * n, b);
    qHtml = '<b>□ ÷ ' + n + ' = ' + fracHTML(a, b) + '</b> 일 때, □ 안에 알맞은 수는?';
    wrongs = [fW(a, b * n), fW(a * n, b * n), fW(a + n, b), fW(a, b + n)];
    why = '□ = ' + fracHTML(a, b) + ' × ' + n + ' → 분자에 ' + n + '을 곱해요: ' + ans.h;
    pic = barsHTML(a * n, b);
    return { qHtml: qHtml, correct: ans, wrongs: wrongs, why: why, pic: pic };
  }
  function cardX1c5(root) {
    if (!S61.sb.x1c5) S61.sb.x1c5 = { q: genX1c5(), pick: -1, opts: null };
    function newQ() {
      var q = genX1c5();
      var opts = shuf([{ ok: true, o: q.correct }].concat(q.wrongs.slice(0, 3).map(function (w) { return { ok: false, o: w }; })));
      // 중복 보기 방지 보정
      var seen = {}, fixed = [];
      opts.forEach(function (x) { if (!seen[x.o.txt]) { seen[x.o.txt] = 1; fixed.push(x); } });
      var fill = 0;
      while (fixed.length < 4) { var alt = q.wrongs[(fill++) % q.wrongs.length]; if (!seen[alt.txt]) { seen[alt.txt] = 1; fixed.push({ ok: false, o: alt }); } if (fill > 10) break; }
      S61.sb.x1c5 = { q: q, pick: -1, opts: shuf(fixed) };
    }
    if (!S61.sb.x1c5.opts) newQ();
    function paint() {
      var st = S61.sb.x1c5, q = st.q, opts = st.opts;
      var ans = q.correct;
      var optsHtml = opts.map(function (x, i) {
        var cls = '';
        if (st.pick >= 0) { if (x.ok) cls = 'right'; else if (i === st.pick) cls = 'wrong'; }
        return s61OptBtn(i, x.o.h, cls);
      }).join('');
      var fb = st.pick < 0 ? '<div class="s61-fb">보기를 눌러 정답을 골라 보세요!</div>'
        : (opts[st.pick].ok ? '<div class="s61-fb">✅ 정답! ' + q.why + '</div>' : '<div class="s61-fb bad">❌ 아쉬워요! ' + q.why + '</div>');
      var left = '<div class="viz-box s61-viz">' +
          '<div class="s61-big">' + q.qHtml + '</div>' +
          '<div class="s61-qbar">' + q.pic + '</div>' +
          '<div class="s61-bcap">막대를 보고 계산 과정을 떠올려 보세요!</div>' +
        '</div>';
      var right =
        '<div class="s61-opts">' + optsHtml + '</div>' + fb +
        '<div class="s61-btnrow"><button type="button" class="s61-btn blue" data-x1c5-new="1">새 문제 ↻</button></div>' +
        '<div class="s61-rulebox"><b>분수 ÷ 자연수 정리</b><br>① 분자가 나누어떨어지면 → 분자만 나누기<br>② 나누어떨어지지 않으면 → × (1/나누는 수)로 바꿔 분모에 곱하기<br>③ 대분수는 가분수로 먼저!</div>' +
        '<div class="s61-next61">🔗 <b>중1 예고</b> — 중1 유리수 나눗셈에서 (분수) ÷ (분수) = (분수) × (역수)로 이어져요!</div>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">1단원 개념 ⑥</span> 직접 풀어 보기 — 분수 ÷ 자연수 실력 굳히기</div>' +
        s61Split(left, right);
      root.querySelectorAll('[data-opt]').forEach(function (bt) {
        bt.addEventListener('click', function () {
          if (S61.sb.x1c5.pick >= 0) return;
          var i = Number(bt.getAttribute('data-opt'));
          S61.sb.x1c5.pick = i;
          try { if (S61.sb.x1c5.opts[i].ok) SFX.correct(); else SFX.wrong(); } catch (e) {}
          paint();
        });
      });
      root.querySelectorAll('[data-x1c5-new]').forEach(function (bt) { bt.addEventListener('click', function () { newQ(); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ============================================================
     6-1 인터랙티브 개념 카드 — 2단원 각기둥과 각뿔 (5장)
     v5.9.1 — ①~④ 3D 겨냥도 + 평면도(전개도) 나란히 · □ 표기 · ⑤ 찹찹찹 접기 연출
     ============================================================ */
  function s61Duo(svg3d, netSvg) {
    return '<div class="s61-duo">' +
      '<div class="s61-duo-item"><span class="s61-duo-cap">🧊 3D 겨냥도</span>' + svg3d + '</div>' +
      '<div class="s61-duo-item"><span class="s61-duo-cap">📐 평면도(전개도)</span>' + netSvg + '</div>' +
    '</div>';
  }

  function cardX2c1(root) {
    if (!S61.sb.x2c1) S61.sb.x2c1 = { hl: 'base' };
    var N = 5;
    var INFO = {
      base: { t: '밑면', d: '서로 <b>평행</b>하고 <b>합동</b>인 두 면! ' + polyName(N) + '기둥은 밑면이 <b>2개</b> (' + polyName(N) + '형).', c: '2개' },
      side: { t: '옆면', d: '두 밑면을 이어 주는 면. ' + polyName(N) + '기둥은 옆면이 <b>직사각형 ' + N + '개</b>예요. (뒤쪽 옆면까지 <b>5개 모두</b>!)', c: N + '개' },
      edge: { t: '모서리', d: '면과 면이 만나는 <b>선분</b>. 밑면 ' + N + ' + ' + N + ' + 세로 ' + N + ' = <b>' + (3 * N) + '개</b>.', c: (3 * N) + '개' },
      vertex: { t: '꼭짓점', d: '모서리와 모서리가 만나는 <b>점</b>. 위 ' + N + ' + 아래 ' + N + ' = <b>' + (2 * N) + '개</b>.', c: (2 * N) + '개' }
    };
    function paint() {
      var st = S61.sb.x2c1, info = INFO[st.hl];
      var svg = prismSVG(N, { hl: st.hl, labels: { top: '윗면', bottom: '밑면', side: '옆면' }, R: 56, H: 96 });
      var net = netPrismSVG(N, { w: 34, h: 62 });
      var left = '<div class="viz-box s61-viz">' + s61Duo(svg, net) +
        '<div class="s61-bcap">' + polyName(N) + '기둥 — 색칠한 부분이 <b>' + info.t + '</b>! 평면도(전개도)에서도 밑면 2개 · 옆면 ' + N + '개를 하나씩 세어 보세요.</div></div>';
      var btns = ['base', 'side', 'edge', 'vertex'].map(function (k) {
        return '<button type="button" class="s61-btn' + (st.hl === k ? ' pri' : '') + '" data-x2c1="' + k + '">' + INFO[k].t + '</button>';
      }).join('');
      var right =
        '<div class="s61-ctlrow"><span class="s61-clab">눌러서 찾아보기</span>' + btns + '</div>' +
        '<div class="s61-detail"><div class="s61-dh"><span class="s61-dt">' + info.t + '</span><span class="s61-dc">' + info.c + '</span></div><div class="s61-dtxt">' + info.d + '</div></div>' +
        '<div class="s61-why">💡 ' + polyName(N) + '기둥 정리: 면 = 밑면 2 + 옆면 ' + N + ' = <b>' + (N + 2) + '개</b> · 모서리 <b>' + (3 * N) + '개</b> · 꼭짓점 <b>' + (2 * N) + '개</b></div>' +
        '<div class="s61-warn">🚨 옆면은 직사각형이 여러 개, 밑면은 딱 2개예요!</div>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">2단원 개념 ①</span> 각기둥의 구성 요소 — 밑면 · 옆면 · 모서리 · 꼭짓점</div>' +
        s61Split(left, right);
      root.querySelectorAll('[data-x2c1]').forEach(function (bt) { bt.addEventListener('click', function () { S61.sb.x2c1.hl = bt.getAttribute('data-x2c1'); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  function cardX2c2(root) {
    if (!S61.sb.x2c2) S61.sb.x2c2 = { tab: 'pyramid' };
    var N = 5;
    function paint() {
      var st = S61.sb.x2c2, isP = st.tab === 'pyramid';
      var svg = isP ? pyramidSVG(N, { labels: { top: '꼭짓점', bottom: '밑면', side: '옆면' }, R: 56, H: 102 })
                    : prismSVG(N, { labels: { top: '윗면', bottom: '밑면', side: '옆면' }, R: 56, H: 96 });
      var net = isP ? netPyramidSVG(N, { w: 46, sl: 58 }) : netPrismSVG(N, { w: 34, h: 62 });
      var left = '<div class="viz-box s61-viz">' + s61Duo(svg, net) +
        '<div class="s61-bcap">' + (isP ? '각뿔: 꼭대기 꼭짓점 1개에서 뾰족해져요! 전개도에선 삼각형 ' + N + '개 + 밑면 1개!' : '각기둥: 위·아래 두 밑면이 평행하고 합동! 전개도에선 직사각형 ' + N + '개 + 밑면 2개!') + '</div></div>';
      var rows = [
        ['밑면', '1개 (' + polyName(N) + '형)', '2개 (' + polyName(N) + '형 · 평행·합동)'],
        ['옆면', '삼각형 ' + N + '개', '직사각형 ' + N + '개'],
        ['꼭대기', '뾰족한 꼭짓점 1개', '없음 (밑면이 위·아래 2개)'],
        ['모양', '1개 밑면에서 위로 모여요', '기둥처럼 위아래로 곧게 서요']
      ];
      var table = '<div class="s61-cmp">' + rows.map(function (r) { return '<div class="s61-crow"><b>' + r[0] + '</b><span class="' + (isP ? 'onP' : '') + '">' + r[1] + '</span><span class="' + (!isP ? 'onP' : '') + '">' + r[2] + '</span></div>'; }).join('') + '</div>';
      var right =
        '<div class="s61-ctlrow"><button type="button" class="s61-btn' + (isP ? ' pri' : '') + '" data-x2c2="pyramid">각뿔</button><button type="button" class="s61-btn' + (!isP ? ' pri' : '') + '" data-x2c2="prism">각기둥</button></div>' +
        '<div class="s61-cmphead"><span></span><span class="' + (isP ? 'onP' : '') + '">각뿔</span><span class="' + (!isP ? 'onP' : '') + '">각기둥</span></div>' +
        table +
        '<div class="s61-why">💡 밑면이 <b>2개</b>면 각기둥, 밑면 <b>1개 + 뾰족한 꼭대기</b>면 각뿔!</div>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">2단원 개념 ②</span> 각뿔의 구성 요소 — 각기둥과 비교</div>' +
        s61Split(left, right);
      root.querySelectorAll('[data-x2c2]').forEach(function (bt) { bt.addEventListener('click', function () { S61.sb.x2c2.tab = bt.getAttribute('data-x2c2'); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  function cardX2c3(root) {
    if (!S61.sb.x2c3) S61.sb.x2c3 = { n: 4 };
    var NS = [3, 4, 5, 6];
    function paint() {
      var st = S61.sb.x2c3, n = st.n;
      var svg = prismSVG(n, { labels: { top: '윗면', bottom: '밑면', side: '옆면' }, R: 56, H: 98 });
      var net = netPrismSVG(n, { w: 34, h: 62 });
      var left = '<div class="viz-box s61-viz">' + s61Duo(svg, net) +
        '<div class="s61-bcap">' + polyName(n) + '기둥 — 밑면은 ' + polyName(n) + '형 2개, 옆면은 직사각형 ' + n + '개!</div></div>';
      var tabs = NS.map(function (nn) { return '<button type="button" class="s52-tab' + (nn === n ? ' on' : '') + '" data-x2c3="' + nn + '">' + polyName(nn) + '기둥</button>'; }).join('');
      var right =
        '<div class="s52-tabs s61-ntabs">' + tabs + '</div>' +
        '<div class="s61-fcards">' +
          '<div class="s61-fcard"><span class="fl">면</span><span class="ff">□ + 2<i>밑면 2 + 옆면 □</i></span><span class="fv">' + n + ' + 2 = <b>' + (n + 2) + '개</b></span></div>' +
          '<div class="s61-fcard"><span class="fl">모서리</span><span class="ff">□ × 3<i>위 □ + 아래 □ + 세로 기둥 □</i></span><span class="fv">3 × ' + n + ' = <b>' + (3 * n) + '개</b></span></div>' +
          '<div class="s61-fcard"><span class="fl">꼭짓점</span><span class="ff">□ × 2<i>위 □ + 아래 □</i></span><span class="fv">2 × ' + n + ' = <b>' + (2 * n) + '개</b></span></div>' +
        '</div>' +
        '<div class="s61-why">💡 밑면의 변이 □개인 각기둥! 면 = 밑면 2개 + 옆면 □개 = <b>□ + 2</b> · 모서리 = 위 □개 + 아래 □개 + 세로 기둥 □개 = <b>□ × 3</b> · 꼭짓점 = 위 □개 + 아래 □개 = <b>□ × 2</b>!</div>' +
        '<div class="s61-warn">🚨 지금은 □ = ' + n + '! □에는 언제나 <b>밑면의 변 수</b>를 넣어요.</div>' +
        '<div class="s61-next61">🔗 <b>중1 예고</b> — 중학교에선 저 □를 영어 n으로 써요! □×3 → 3n</div>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">2단원 개념 ③</span> 각기둥의 규칙 — 면 □+2 · 모서리 □×3 · 꼭짓점 □×2</div>' +
        s61Split(left, right);
      root.querySelectorAll('[data-x2c3]').forEach(function (bt) { bt.addEventListener('click', function () { S61.sb.x2c3.n = Number(bt.getAttribute('data-x2c3')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  function cardX2c4(root) {
    if (!S61.sb.x2c4) S61.sb.x2c4 = { n: 4 };
    var NS = [3, 4, 5, 6];
    function paint() {
      var st = S61.sb.x2c4, n = st.n;
      var svg = pyramidSVG(n, { labels: { top: '꼭짓점', bottom: '밑면', side: '옆면' }, R: 56, H: 104 });
      var net = netPyramidSVG(n, { w: 46, sl: 58 });
      var left = '<div class="viz-box s61-viz">' + s61Duo(svg, net) +
        '<div class="s61-bcap">' + polyName(n) + '뿔 — 밑면 ' + polyName(n) + '형 1개, 옆면 삼각형 ' + n + '개!</div></div>';
      var tabs = NS.map(function (nn) { return '<button type="button" class="s52-tab' + (nn === n ? ' on' : '') + '" data-x2c4="' + nn + '">' + polyName(nn) + '뿔</button>'; }).join('');
      var right =
        '<div class="s52-tabs s61-ntabs">' + tabs + '</div>' +
        '<div class="s61-fcards">' +
          '<div class="s61-fcard"><span class="fl">면</span><span class="ff">□ + 1<i>밑면 1 + 옆면 □</i></span><span class="fv">' + n + ' + 1 = <b>' + (n + 1) + '개</b></span></div>' +
          '<div class="s61-fcard"><span class="fl">모서리</span><span class="ff">□ × 2<i>밑면 □ + 옆면 □</i></span><span class="fv">2 × ' + n + ' = <b>' + (2 * n) + '개</b></span></div>' +
          '<div class="s61-fcard"><span class="fl">꼭짓점</span><span class="ff">□ + 1<i>밑면 □ + 꼭대기 1</i></span><span class="fv">' + n + ' + 1 = <b>' + (n + 1) + '개</b></span></div>' +
        '</div>' +
        '<div class="s61-why">💡 밑면의 변이 □개인 각뿔! 면 = 밑면 1개 + 옆면 □개 = <b>□ + 1</b> · 모서리 = 밑면 □개 + 옆면 □개 = <b>□ × 2</b> · 꼭짓점 = 밑면 □개 + 꼭대기 1개 = <b>□ + 1</b>!</div>' +
        '<div class="s61-warn">🚨 각기둥과 바꿔 쓰지 않도록! 각뿔은 면 □+1 · 모서리 □×2 · 꼭짓점 □+1.</div>' +
        '<div class="s61-next61">🔗 <b>중1 예고</b> — 중학교에선 저 □를 영어 n으로 써요! □×2 → 2n</div>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">2단원 개념 ④</span> 각뿔의 규칙 — 면 □+1 · 모서리 □×2 · 꼭짓점 □+1</div>' +
        s61Split(left, right);
      root.querySelectorAll('[data-x2c4]').forEach(function (bt) { bt.addEventListener('click', function () { S61.sb.x2c4.n = Number(bt.getAttribute('data-x2c4')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ============================================================
     2단원 개념 ⑤ — 전개도 「찹찹찹」 접기 애니메이션 (SVG 3D 투영 엔진)
     - 전개도(평면)에서 시작해 카메라가 살짝 위에서 내려다보며
       면들이 차례로 접혀 완성된 3D 도형으로 착!
     ============================================================ */
  function s61FoldRot(axis, ang, p, o) {
    var c = Math.cos(ang), s = Math.sin(ang);
    var x = p[0] - o[0], y = p[1] - o[1], z = p[2] - o[2];
    var dot = axis[0] * x + axis[1] * y + axis[2] * z;
    var cx = axis[1] * z - axis[2] * y, cy = axis[2] * x - axis[0] * z, cz = axis[0] * y - axis[1] * x;
    return [
      o[0] + x * c + cx * s + axis[0] * dot * (1 - c),
      o[1] + y * c + cy * s + axis[1] * dot * (1 - c),
      o[2] + z * c + cz * s + axis[2] * dot * (1 - c)
    ];
  }
  function s61FoldPrismModel(n) {
    var w = 34, h = 62;
    var R = w / (2 * Math.sin(Math.PI / n)), ap = w / (2 * Math.tan(Math.PI / n));
    function ngPts(cx, cy, startDeg) {
      var out = [];
      for (var i = 0; i < n; i++) { var a = (startDeg + i * 360 / n) * Math.PI / 180; out.push([cx + R * Math.cos(a), cy + R * Math.sin(a), 0]); }
      return out;
    }
    var faces = [];
    for (var i = 0; i < n; i++) faces.push({ kind: 'side', idx: i, pts: [[i * w, 0, 0], [(i + 1) * w, 0, 0], [(i + 1) * w, h, 0], [i * w, h, 0]] });
    faces.push({ kind: 'topcap', pts: ngPts(w / 2, -ap, 90 + 180 / n) });
    faces.push({ kind: 'botcap', pts: ngPts(w / 2, h + ap, -90 + 180 / n) });
    return { kind: 'prism', n: n, w: w, h: h, R: R, ap: ap, faces: faces };
  }
  function s61FoldPrismPose(model, phis, bTop, bBot) {
    var n = model.n, w = model.w, h = model.h;
    return model.faces.map(function (f) {
      var pts = f.pts.map(function (p) {
        if (f.kind === 'side') {
          var q = p;
          for (var k = f.idx; k >= 1; k--) q = s61FoldRot([0, 1, 0], -phis[k], q, [k * w, 0, 0]);
          return q;
        }
        if (f.kind === 'topcap') return s61FoldRot([1, 0, 0], -bTop, p, [0, 0, 0]);
        return s61FoldRot([1, 0, 0], bBot, p, [0, h, 0]);
      });
      return { kind: f.kind, idx: f.idx, pts: pts };
    });
  }
  function s61FoldPyrModel(n) {
    var w = 46, sl = 58;
    var R = w / (2 * Math.sin(Math.PI / n)), ap = w / (2 * Math.tan(Math.PI / n));
    var pts = [];
    for (var i = 0; i < n; i++) { var a = (-90 + i * 360 / n) * Math.PI / 180; pts.push([R * Math.cos(a), R * Math.sin(a), 0]); }
    var tris = [];
    for (i = 0; i < n; i++) {
      var p1 = pts[i], p2 = pts[(i + 1) % n];
      var mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
      var len = Math.sqrt(mx * mx + my * my) || 1;
      var apex = [mx + (mx / len) * sl, my + (my / len) * sl, 0];
      var ax = [p2[0] - p1[0], p2[1] - p1[1], 0];
      var al = Math.sqrt(ax[0] * ax[0] + ax[1] * ax[1]) || 1;
      ax = [ax[0] / al, ax[1] / al, 0];
      var gam = Math.acos(Math.max(-1, Math.min(1, -ap / sl)));
      var test = s61FoldRot(ax, gam, apex, p1);
      if (test[2] < 0) gam = -gam;
      tris.push({ idx: i, p1: p1, p2: p2, apex: apex, axis: ax, gam: gam, hinge: p1 });
    }
    return { kind: 'pyramid', n: n, w: w, sl: sl, R: R, ap: ap, basePts: pts, tris: tris };
  }
  function s61FoldPyrPose(model, gams) {
    var out = [{ kind: 'base', idx: 0, pts: model.basePts }];
    model.tris.forEach(function (t, i) {
      var ap2 = s61FoldRot(t.axis, gams[i], t.apex, t.hinge);
      out.push({ kind: 'tri', idx: t.idx, pts: [t.p1, t.p2, ap2] });
    });
    return out;
  }
  function s61FoldEase(u) { u = Math.max(0, Math.min(1, u)); return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }
  function s61FoldScene(kind, n) {
    var isPyr = kind === 'pyramid';
    var thMax = (isPyr ? -62 : 26) * Math.PI / 180;
    var model = isPyr ? s61FoldPyrModel(n) : s61FoldPrismModel(n);
    var stages = [], t = 0;
    if (isPyr) {
      for (var i = 0; i < n; i++) { stages.push({ type: 'tri', idx: i, start: t, dur: 400 }); t += 100; }
    } else {
      for (var k = 1; k < n; k++) { stages.push({ type: 'hinge', idx: k, start: t, dur: 400 }); t += 120; }
      stages.push({ type: 'top', start: t, dur: 380 }); t += 130;
      stages.push({ type: 'bot', start: t, dur: 380 });
    }
    var DUR = t + 400 + 140;
    function poseAt(ms) {
      if (isPyr) {
        var gams = [];
        for (var q = 0; q < n; q++) gams.push(0);
        stages.forEach(function (st) { gams[st.idx] = model.tris[st.idx].gam * s61FoldEase((ms - st.start) / st.dur); });
        return s61FoldPyrPose(model, gams);
      }
      var phis = [];
      for (var q2 = 0; q2 < n; q2++) phis.push(0);
      var bTop = 0, bBot = 0;
      stages.forEach(function (st) {
        var u = s61FoldEase((ms - st.start) / st.dur);
        if (st.type === 'hinge') phis[st.idx] = (2 * Math.PI / n) * u;
        else if (st.type === 'top') bTop = (Math.PI / 2) * u;
        else bBot = (Math.PI / 2) * u;
      });
      return s61FoldPrismPose(model, phis, bTop, bBot);
    }
    function thetaAt(ms) { return thMax * s61FoldEase(ms / (DUR * 0.82)); }
    function project(poses, theta) {
      var c = Math.cos(theta), s = Math.sin(theta);
      var out = poses.map(function (f) {
        var pts2 = [], dsum = 0;
        f.pts.forEach(function (p) {
          pts2.push([p[0], p[1] * c + p[2] * s]);
          dsum += p[2] * c - p[1] * s;
        });
        return { kind: f.kind, idx: f.idx, pts2: pts2, depth: dsum / f.pts.length };
      });
      out.sort(function (a, b) { return a.depth - b.depth; });
      return out;
    }
    function bboxAt(ms) {
      var fs = project(poseAt(ms), thetaAt(ms));
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      fs.forEach(function (f) { f.pts2.forEach(function (p) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }); });
      return [x0, y0, x1, y1];
    }
    var b0 = bboxAt(0), b1 = bboxAt(DUR);
    var ux0 = Math.min(b0[0], b1[0]), uy0 = Math.min(b0[1], b1[1]);
    var ux1 = Math.max(b0[2], b1[2]), uy1 = Math.max(b0[3], b1[3]);
    var pad = 8;
    var box = [ux0 - pad, uy0 - pad, (ux1 - ux0) + pad * 2, (uy1 - uy0) + pad * 2];
    var c0 = [(b0[0] + b0[2]) / 2, (b0[1] + b0[3]) / 2], c1 = [(b1[0] + b1[2]) / 2, (b1[1] + b1[3]) / 2];
    var bcx = box[0] + box[2] / 2, bcy = box[1] + box[3] / 2;
    var sEnd = Math.max(1, Math.min(box[2] / Math.max(1e-6, b1[2] - b1[0]), box[3] / Math.max(1e-6, b1[3] - b1[1])) * 0.9);
    function render(ms) {
      var theta = thetaAt(ms);
      var fs = project(poseAt(ms), theta);
      var e = s61FoldEase(ms / (DUR * 0.82));
      var sc = 1 + (sEnd - 1) * e;
      var cx = c0[0] + (c1[0] - c0[0]) * e, cy = c0[1] + (c1[1] - c0[1]) * e;
      var s = '';
      fs.forEach(function (f) {
        var fill, stroke;
        if (f.kind === 'side') { fill = f.idx % 2 ? '#cfe8fb' : '#e0f2fe'; stroke = '#1e3a8a'; }
        else if (f.kind === 'tri') { fill = f.idx % 2 ? '#cfe8fb' : '#e0f2fe'; stroke = '#1e3a8a'; }
        else { fill = '#fdba74'; stroke = '#c2410c'; }
        s += '<polygon points="' + f.pts2.map(function (p) { return (bcx + (p[0] - cx) * sc).toFixed(1) + ',' + (bcy + (p[1] - cy) * sc).toFixed(1); }).join(' ') +
          '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.2" stroke-linejoin="round"/>';
      });
      return s;
    }
    return { box: box, DUR: DUR, render: render };
  }

  /* ---------- 2단원 개념 ⑤ : 각기둥·각뿔 전개도 판별 + 실력 굳히기 ---------- */
  function genX2c5(kind) {
    var n = pick([3, 4, 5, 6]);
    var other = kind === 'prism' ? 'pyramid' : 'prism';
    var nm = shapeName(kind, n);
    var opts = shuf([
      { ok: true, t: nm },
      { ok: false, t: shapeName(other, n) },
      { ok: false, t: shapeName(kind, n + 1) },
      { ok: false, t: shapeName(other, n + 1) }
    ]);
    return { kind: kind, n: n, q: '다음 전개도로 만들 수 있는 입체도형은?', opts: opts, ansT: nm };
  }
  function s61FoldDoneCap(qz) {
    return '✨ 착! <b>' + polyName(qz.n) + (qz.kind === 'prism' ? '기둥' : '뿔') + '</b> 완성! ' + (qz.kind === 'prism'
      ? '옆면 직사각형 ' + qz.n + '개 + 밑면 ' + polyName(qz.n) + '형 2개!'
      : '옆면 삼각형 ' + qz.n + '개 + 밑면 ' + polyName(qz.n) + '형 1개!');
  }
  function cardX2c5(root) {
    if (!S61.sb.x2c5) S61.sb.x2c5 = { quiz: genX2c5('prism'), pick: -1, folded: false };
    if (S61._x2c5Raf) { try { cancelAnimationFrame(S61._x2c5Raf); } catch (e) {} S61._x2c5Raf = null; }
    function newQ(kind) {
      if (S61._x2c5Raf) { try { cancelAnimationFrame(S61._x2c5Raf); } catch (e) {} S61._x2c5Raf = null; }
      S61.sb.x2c5 = { quiz: genX2c5(kind || pick(['prism', 'pyramid'])), pick: -1, folded: false };
    }
    function playFold(svg, st) {
      var qz = st.quiz;
      var scene = s61FoldScene(qz.kind, qz.n);
      var t0 = null;
      svg.setAttribute('data-fold', 'running');
      svg.innerHTML = scene.render(0);
      function frame(ts) {
        if (!document.body.contains(svg) || S61.sb.x2c5 !== st) { S61._x2c5Raf = null; return; }
        if (t0 == null) t0 = ts;
        var ms = ts - t0;
        svg.innerHTML = scene.render(Math.min(ms, scene.DUR));
        if (ms < scene.DUR) { S61._x2c5Raf = requestAnimationFrame(frame); }
        else {
          S61._x2c5Raf = null; st.folded = true;
          svg.setAttribute('data-fold', 'done'); svg.classList.add('pop');
          var cap = document.getElementById('s61-fold-cap'); if (cap) cap.innerHTML = s61FoldDoneCap(qz);
          var rb = document.getElementById('s61-refold-btn'); if (rb) rb.hidden = false;
          try { SFX.correct(); } catch (e) {}
        }
      }
      S61._x2c5Raf = requestAnimationFrame(frame);
    }
    function paint() {
      var st = S61.sb.x2c5, qz = st.quiz, kind = qz.kind, n = qz.n;
      var pickedOk = st.pick >= 0 && qz.opts[st.pick].ok;
      var scene = pickedOk ? s61FoldScene(kind, n) : null;
      var left;
      if (pickedOk) {
        var b = scene.box;
        left = '<div class="viz-box s61-viz"><svg id="s61-fold-svg" class="r4-svg s52-svg s61-fold" viewBox="' +
          b[0].toFixed(1) + ' ' + b[1].toFixed(1) + ' ' + b[2].toFixed(1) + ' ' + b[3].toFixed(1) +
          '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' + polyName(n) + (kind === 'prism' ? '기둥' : '뿔') + ' 전개도 접기">' +
          (st.folded ? scene.render(scene.DUR) : '') + '</svg>' +
          '<div class="s61-bcap" id="s61-fold-cap">' + (st.folded ? s61FoldDoneCap(qz) : '✋ 전개도를 접는 중… <b>찹찹찹!</b>') + '</div></div>';
      } else {
        var net = kind === 'prism' ? netPrismSVG(n, { w: 34, h: 62 }) : netPyramidSVG(n, { w: 46, sl: 58 });
        var cap = kind === 'prism'
          ? '옆면: 직사각형 <b>' + n + '개</b> · 밑면(색칠): ' + polyName(n) + '형 <b>2개</b> → ' + polyName(n) + '기둥!'
          : '옆면: 삼각형 <b>' + n + '개</b> · 밑면(색칠): ' + polyName(n) + '형 <b>1개</b> → ' + polyName(n) + '뿔!';
        left = '<div class="viz-box s61-viz">' + net + '<div class="s61-bcap">' + cap + '</div></div>';
      }
      var optsHtml = qz.opts.map(function (x, i) {
        var cls = '';
        if (st.pick >= 0) { if (x.ok) cls = 'right'; else if (i === st.pick) cls = 'wrong'; }
        return s61OptBtn(i, x.t, cls);
      }).join('');
      var fb = st.pick < 0 ? '<div class="s61-fb">전개도의 옆면과 밑면을 살펴보고 골라 보세요!</div>'
        : (pickedOk ? '<div class="s61-fb">✅ 정답! ' + qz.ansT + ' — ' + (kind === 'prism' ? '옆면 직사각형 ' + n + '개, 밑면 ' + n + '각형 2개!' : '옆면 삼각형 ' + n + '개, 밑면 ' + n + '각형 1개!') + ' 이제 접어 볼까요? ⬇️</div>'
          : '<div class="s61-fb bad">❌ 아쉬워요! 정답은 <b>' + qz.ansT + '</b> — ' + (kind === 'prism' ? '옆면이 직사각형이면 각기둥!' : '옆면이 삼각형이면 각뿔!') + '</div>');
      var right =
        '<div class="s61-qline">' + qz.q + '</div>' +
        '<div class="s61-opts">' + optsHtml + '</div>' + fb +
        '<div class="s61-btnrow">' +
          '<button type="button" id="s61-refold-btn" class="s61-btn pri" data-x2c5-refold="1"' + (st.folded ? '' : ' hidden') + '>다시 접기 ↻</button>' +
          '<button type="button" class="s61-btn blue" data-x2c5-new="prism">각기둥 전개도 ↻</button>' +
          '<button type="button" class="s61-btn blue" data-x2c5-new="pyramid">각뿔 전개도 ↻</button>' +
        '</div>' +
        '<div class="s61-rulebox"><b>전개도 판별 규칙</b><br>① 옆면이 <b>직사각형 □개</b> → 각기둥 (밑면 2개)<br>② 옆면이 <b>삼각형 □개</b> → 각뿔 (밑면 1개)<br>③ 밑면의 변 수가 □개 → <b>□각기둥 / □각뿔</b>!</div>' +
        '<div class="s61-next61">🔗 <b>중1 예고</b> — 중1 입체도형에서 전개도로 겉넓이와 부피를 구하는 것으로 이어져요!</div>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">2단원 개념 ⑤</span> 각기둥 전개도 판별 + 실력 굳히기</div>' +
        s61Split(left, right);
      root.querySelectorAll('[data-opt]').forEach(function (bt) {
        bt.addEventListener('click', function () {
          if (S61.sb.x2c5.pick >= 0) return;
          var i = Number(bt.getAttribute('data-opt'));
          S61.sb.x2c5.pick = i;
          S61.sb.x2c5.folded = false;
          try { if (S61.sb.x2c5.quiz.opts[i].ok) SFX.correct(); else SFX.wrong(); } catch (e) {}
          paint();
        });
      });
      var svgF = root.querySelector('#s61-fold-svg');
      if (svgF) {
        if (st.folded) { svgF.setAttribute('data-fold', 'done'); svgF.classList.add('pop'); }
        else playFold(svgF, st);
      }
      root.querySelectorAll('[data-x2c5-refold]').forEach(function (bt) { bt.addEventListener('click', function () { S61.sb.x2c5.folded = false; try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-x2c5-new]').forEach(function (bt) { bt.addEventListener('click', function () { newQ(bt.getAttribute('data-x2c5-new')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ============================================================
     6-1 인터랙티브 개념 카드 — 3단원 소수의 나눗셈 (5장)
     ============================================================ */
  function x3c1Fresh() {
    var n = pick([2, 3, 4]);
    var q1 = rnd(1, 3), q2 = rnd(1, Math.floor(9 / n));
    var I = n * q1, T = n * q2;
    return { n: n, I: I, T: T, q1: q1, q2: q2, H: 10 * I + T, ansH: 10 * q1 + q2 };
  }
  /* v5.9.1 — 1은 네모 · 0.1은 막대로 보여 주는 블록 묶음 그림 */
  function s61BlocksHTML(st) {
    var n = st.n, q1 = st.q1, q2 = st.q2, I = st.I, T = st.T, ans = d1(st.ansH);
    var h = '<div class="s61-blkrow">';
    for (var g = 0; g < n; g++) {
      var ones = '', rods = '';
      for (var i = 0; i < q1; i++) ones += '<i class="s61-bk-one"></i>';
      for (var j = 0; j < q2; j++) rods += '<i class="s61-bk-rod"></i>';
      h += '<div class="s61-blkgrp"><div class="s61-bk-t">' + (g + 1) + '묶음</div><div class="s61-bk-b">' + ones + rods + '</div><div class="s61-bk-v">' + q1 + ' + ' + d1(q2) + ' = <b>' + ans + '</b></div></div>';
    }
    h += '</div>';
    h += '<div class="s61-bk-leg"><span><i class="s61-bk-one"></i> = 1 하나</span><span><i class="s61-bk-rod"></i> = 0.1 한 조각</span></div>';
    h += '<div class="s61-bcap">1이 ' + I + '개 → ' + q1 + '개씩 · 0.1이 ' + T + '개 → ' + q2 + '개씩 → 한 묶음 <b>' + ans + '</b>!</div>';
    return h;
  }
  function cardX3c1(root) {
    if (!S61.sb.x3c1) S61.sb.x3c1 = x3c1Fresh();
    function paint() {
      var st = S61.sb.x3c1, n = st.n, H = st.H, ansH = st.ansH, I = st.I, T = st.T, q1 = st.q1, q2 = st.q2;
      var left = '<div class="viz-box s61-viz">' + pvTableHTML([d1(H), d1(ansH)]) +
        '<div class="s61-big">' + d1(H) + ' <b>÷ ' + n + '</b> = ' + d1(ansH) + '</div>' +
        '<div class="s61-bk-h">🍫 1은 네모, 0.1은 막대 — <b>' + n + '묶음</b>에 똑같이 나눠 담아요!</div>' +
        s61BlocksHTML(st) +
        '<div class="s61-bcap">자리값끼리: ' + I + ' ÷ ' + n + ' = ' + q1 + ' · ' + d1(T) + ' ÷ ' + n + ' = ' + d1(q2) + '</div></div>';
      var right =
        '<div class="s61-steps">' +
          s61Step('①', '정수 부분: <b>' + I + ' ÷ ' + n + ' = ' + q1 + '</b> (일의 자리)', true) +
          s61Step('②', '소수 부분: <b>' + d1(T) + ' ÷ ' + n + ' = ' + d1(q2) + '</b> (' + T + ' ÷ ' + n + ' = ' + q2 + ' → 0.' + q2 + ', 소수 첫째 자리)', true) +
          s61Step('③', '합치면 ' + q1 + ' + ' + d1(q2) + ' = <b>' + d1(ansH) + '</b>', true) +
        '</div>' +
        '<div class="s61-why">💡 소수 ÷ 자연수는 <b>자리값끼리</b>: 정수는 정수끼리, 0.1은 0.1끼리!</div>' +
        '<div class="s61-warn">🚨 소수 부분 ' + d1(T) + '을 나누지 않고 그대로 붙이면 ' + d1(q1 * 10 + T) + '이 되어 틀려요!</div>' +
        '<div class="s61-sosu2">' +
          '<div class="s61-sosu2-row a"><b>소수(小數)</b><span class="ex">0.1 · 2.5 · 3.14</span><em>점(.) 찍힌 작은 수! (지금 배우는 수)</em></div>' +
          '<div class="s61-sosu2-row b"><b>소수(素數)</b><span class="ex">2 · 3 · 5 · 7 · 11</span><em>1과 자기 자신으로만 나눠지는 수! (중1 동명이인 · 옛날엔 솟수)</em></div>' +
        '</div>' +
        '<div class="s61-btnrow"><button type="button" class="s61-btn blue" data-x3c1-new="1">새 문제 ↻</button></div>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">3단원 개념 ①</span> 소수 ÷ 자연수 — 자리값끼리 나누기</div>' +
        '<div class="s61-toprow"><span class="s61-eqpill">' + d1(H) + ' ÷ ' + n + '</span><span class="s61-hintpill">1 | · | 0.1 | 0.01 | 0.001 아래 맞춤</span></div>' +
        s61Split(left, right);
      root.querySelectorAll('[data-x3c1-new]').forEach(function (bt) { bt.addEventListener('click', function () { S61.sb.x3c1 = x3c1Fresh(); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 3단원 개념 ② : 0 내림 · 0을 붙여 계속 나누기 ---------- */
  function x3c2Fresh(cur) {
    var n, H, Q2, guard = 0;
    do { n = pick([3, 4, 5, 6, 8]); H = rnd(12, 99); guard++; if (H % n === 0) continue; Q2 = H * 10 / n; } while ((!Number.isInteger(Q2) || Q2 % 10 === 0) && guard < 200);
    if (!Number.isInteger(Q2) || Q2 % 10 === 0) { n = 5; H = 48; Q2 = 96; }
    if (cur && cur.H === H && cur.n === n) { n = 5; H = 48; Q2 = 96; }
    return { n: n, H: H, Q2: Q2, step: 0 };
  }
  function cardX3c2(root) {
    if (!S61.sb.x3c2) S61.sb.x3c2 = x3c2Fresh(null);
    function paint() {
      var st = S61.sb.x3c2, n = st.n, H = st.H, Q2 = st.Q2, step = st.step;
      var q0 = Math.floor(H / n), r0 = H % n;
      var left = '<div class="viz-box s61-viz">' + pvTableHTML([d1(H), d2(Q2)]) +
        '<div class="s61-log">' +
          '<div class="s61-logline">① <b>' + d1(H) + '</b> = 0.1이 ' + H + '개 → ' + H + ' ÷ ' + n + ' = ' + q0 + ' … ' + r0 + '</div>' +
          (step >= 1 ? '<div class="s61-logline on">② 나머지 ' + r0 + '(0.1)에 <b>0을 붙이면</b> ' + (r0 * 10) + '(0.01) → ' + (H * 10) + ' ÷ ' + n + ' = ' + Q2 + '</div>' : '<div class="s61-logline diml">② 다음 단계 ▶ 를 누르면 0을 붙이는 과정이 보여요!</div>') +
          (step >= 2 ? '<div class="s61-logline on">③ 몫은 0.01이 ' + Q2 + '개 → <b>' + d2(Q2) + '</b></div>' : '') +
        '</div></div>';
      var right =
        '<div class="s61-steps">' +
          s61Step('①', d1(H) + '을 ' + n + '으로 나누면 ' + q0 + '이 남고 ' + r0 + '(0.1)이 남아요. 아직 끝이 아니에요!', true) +
          s61Step('②', '나머지에 <b>0을 붙여</b> 자리를 한 칸 더 내려요: ' + (H * 10) + '(0.01) ÷ ' + n + ' = ' + Q2, step >= 1) +
          s61Step('③', '0.01이 ' + Q2 + '개 → 몫은 <b>' + d2(Q2) + '</b>', step >= 2) +
        '</div>' +
        '<div class="s61-why">💡 나누어떨어지지 않으면 <b>0을 붙여</b> 계속 나눠요. 0을 붙인 만큼 소수 자리가 하나 늘어나요!</div>' +
        '<div class="s61-warn">🚨 나머지를 버리고 ' + d1(q0) + '에서 멈추면 틀려요!</div>' +
        '<div class="s61-btnrow">' +
          '<button type="button" class="s61-btn" data-x3c2-prev="1"' + (step === 0 ? ' disabled' : '') + '>◀ 이전</button>' +
          '<button type="button" class="s61-btn pri" data-x3c2-step="1"' + (step >= 2 ? ' disabled' : '') + '>다음 단계 ▶</button>' +
          '<button type="button" class="s61-btn blue" data-x3c2-new="1">새 문제 ↻</button>' +
        '</div>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">3단원 개념 ②</span> 0을 붙여 계속 나누기 — 나누어떨어지지 않을 때</div>' +
        '<div class="s61-toprow"><span class="s61-eqpill">' + d1(H) + ' ÷ ' + n + '</span><span class="s61-hintpill">나머지에 0을 붙이면 자리가 하나 더!</span></div>' +
        s61Split(left, right);
      root.querySelectorAll('[data-x3c2-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S61.sb.x3c2.step > 0) { S61.sb.x3c2.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-x3c2-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S61.sb.x3c2.step < 2) { S61.sb.x3c2.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-x3c2-new]').forEach(function (bt) { bt.addEventListener('click', function () { S61.sb.x3c2 = x3c2Fresh(S61.sb.x3c2); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 3단원 개념 ③ : (자연수) ÷ (자연수) 몫을 소수로 · 몫의 소수점 위치 ---------- */
  function x3c3Fresh(cur) {
    var d, c, Q3, guard = 0;
    do { d = pick([4, 5, 8]); c = rnd(1, 13); guard++; if (c % d === 0) continue; Q3 = c * 1000 / d; } while ((!Number.isInteger(Q3) || (cur && cur.c === c && cur.d === d)) && guard < 100);
    if (!Number.isInteger(Q3)) { d = 8; c = 5; Q3 = 625; }
    return { c: c, d: d, Q3: Q3, ansS: decStr(Q3, 3), step: 0 };
  }
  function cardX3c3(root) {
    if (!S61.sb.x3c3) S61.sb.x3c3 = x3c3Fresh(null);
    function paint() {
      var st = S61.sb.x3c3, c = st.c, d = st.d, Q3 = st.Q3, ansS = st.ansS, step = st.step;
      var q0 = Math.floor(c / d), r0 = c % d;
      var left = '<div class="viz-box s61-viz">' + pvTableHTML([String(c), ansS]) +
        '<div class="s61-log">' +
          '<div class="s61-logline">① ' + c + ' ÷ ' + d + ' = ' + q0 + ' … ' + r0 + ' → 아직 나누어떨어지지 않아요!</div>' +
          (step >= 1 ? '<div class="s61-logline on">② ' + c + '에 0을 붙여 ' + (c * 10) + '(0.1) → 계속 나누면 ' + ansS + '</div>' : '<div class="s61-logline diml">② 다음 단계 ▶ — 0을 붙여 계속 나눠요!</div>') +
          (step >= 2 ? '<div class="s61-logline on">③ 몫의 소수점은 나누어지는 수 ' + c + '의 소수점 자리(일의 자리) 뒤에! → <b>' + ansS + '</b></div>' : '') +
        '</div></div>';
      var right =
        '<div class="s61-steps">' +
          s61Step('①', c + ' ÷ ' + d + '는 ' + q0 + '이 남고 딱 떨어지지 않아요.', true) +
          s61Step('②', c + '에 0을 붙여 ' + (c * 10) + ' ÷ ' + d + ' → 나누어떨어질 때까지 0을 붙여 계속 나눠요: ' + c + ' ÷ ' + d + ' = ' + ansS, step >= 1) +
          s61Step('③', '몫의 소수점은 나누어지는 수 ' + c + '의 소수점과 <b>같은 자리</b>에 찍어요 → ' + ansS, step >= 2) +
        '</div>' +
        '<div class="s61-why">💡 (자연수) ÷ (자연수)도 0을 붙여 계속 나누면 소수로 나타낼 수 있어요. 소수점은 원래 수의 일의 자리 뒤에!</div>' +
        '<div class="s61-warn">🚨 정수 몫 ' + q0 + '에서 멈추거나 소수점을 찍지 않으면 안 돼요!</div>' +
        '<div class="s61-btnrow">' +
          '<button type="button" class="s61-btn" data-x3c3-prev="1"' + (step === 0 ? ' disabled' : '') + '>◀ 이전</button>' +
          '<button type="button" class="s61-btn pri" data-x3c3-step="1"' + (step >= 2 ? ' disabled' : '') + '>다음 단계 ▶</button>' +
          '<button type="button" class="s61-btn blue" data-x3c3-new="1">새 문제 ↻</button>' +
        '</div>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">3단원 개념 ③</span> (자연수) ÷ (자연수) 몫을 소수로 · 몫의 소수점 위치</div>' +
        '<div class="s61-toprow"><span class="s61-eqpill">' + c + ' ÷ ' + d + '</span><span class="s61-hintpill">0을 붙이면 소수 자리가 하나씩 늘어요</span></div>' +
        s61Split(left, right);
      root.querySelectorAll('[data-x3c3-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S61.sb.x3c3.step > 0) { S61.sb.x3c3.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-x3c3-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S61.sb.x3c3.step < 2) { S61.sb.x3c3.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-x3c3-new]').forEach(function (bt) { bt.addEventListener('click', function () { S61.sb.x3c3 = x3c3Fresh(S61.sb.x3c3); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 3단원 개념 ④ : 몫을 반올림하기 ---------- */
  function x3c4Fresh(cur) {
    var d, c, guard = 0;
    do { d = pick([3, 6, 7, 9]); c = rnd(2, 15); guard++; if (c % d === 0 || (c * 100) % d === 0) continue; } while (guard < 100 && cur && cur.c === c && cur.d === d);
    if (c % d === 0 || (c * 100) % d === 0) { d = 7; c = 4; }
    return { c: c, d: d, place: 1, step: 0 };
  }
  function cardX3c4(root) {
    if (!S61.sb.x3c4) S61.sb.x3c4 = x3c4Fresh(null);
    function paint() {
      var st = S61.sb.x3c4, c = st.c, d = st.d, place = st.place, step = st.step;
      var trunc3 = Math.floor(c * 1000 / d);
      var s3 = decStr(trunc3, 3);
      var digits = s3.split('.')[1] || '000';
      var decideIdx = place === 1 ? 1 : 2;        /* 0-based: 첫째 자리까지면 소수 둘째 자리(digits[1]) */
      var decideDigit = Number(digits[decideIdx] || 0);
      var roundedInt = place === 1 ? Math.round(c * 10 / d) : Math.round(c * 100 / d);
      var ansS = decStr(roundedInt, place);
      var pi = s3.indexOf('.');
      var hi = '';
      for (var i = 0; i < s3.length; i++) {
        var di = i - pi - 1; /* 소수 자리 index (0-based) */
        hi += '<span class="' + (di === decideIdx ? 's61-hl' : '') + '">' + s3[i] + '</span>';
      }
      var left = '<div class="viz-box s61-viz">' +
        '<div class="s61-rq">' + hi + '<span class="s61-ell">…</span></div>' +
        '<div class="s61-bcap">' + c + ' ÷ ' + d + ' = ' + s3 + '… → <b>' + (decideDigit >= 5 ? '올림' : '버림') + '</b> → ' + ansS + '</div>' +
        '<div class="s61-big">' + c + ' ÷ ' + d + ' ≒ ' + ansS + ' <span class="s61-small">(소수 ' + (place === 1 ? '첫째' : '둘째') + ' 자리까지)</span></div></div>';
      var right =
        '<div class="s61-ctlrow"><span class="s61-clab">반올림 자리</span>' +
          '<button type="button" class="s61-btn' + (place === 1 ? ' pri' : '') + '" data-x3c4-place="1">소수 첫째 자리까지</button>' +
          '<button type="button" class="s61-btn' + (place === 2 ? ' pri' : '') + '" data-x3c4-place="2">소수 둘째 자리까지</button>' +
        '</div>' +
        '<div class="s61-steps">' +
          s61Step('①', '몫을 한 자리 더 구해요: ' + c + ' ÷ ' + d + ' = ' + s3 + '…', true) +
          s61Step('②', '구하려는 자리 <b>바로 아래 자리 수</b>는 <b>' + decideDigit + '</b> → ' + (decideDigit >= 5 ? '5 이상이면 <b>올림</b>!' : '4 이하면 <b>버림</b>!'), true) +
          s61Step('③', s3 + '… → 반올림 → <b>' + ansS + '</b>', true) +
        '</div>' +
        '<div class="s61-why">💡 반올림은 구하려는 자리 <b>바로 아래 자리 수 하나</b>만 봐요: 5 이상 올림, 4 이하 버림!</div>' +
        '<div class="s61-btnrow"><button type="button" class="s61-btn blue" data-x3c4-new="1">새 문제 ↻</button></div>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">3단원 개념 ④</span> 몫을 반올림하기 — 소수 첫째 · 둘째 자리까지</div>' +
        '<div class="s61-toprow"><span class="s61-eqpill">' + c + ' ÷ ' + d + '</span><span class="s61-hintpill">노란 숫자가 반올림을 결정해요!</span></div>' +
        s61Split(left, right);
      root.querySelectorAll('[data-x3c4-place]').forEach(function (bt) { bt.addEventListener('click', function () { S61.sb.x3c4.place = Number(bt.getAttribute('data-x3c4-place')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-x3c4-new]').forEach(function (bt) { bt.addEventListener('click', function () { var p = S61.sb.x3c4.place; S61.sb.x3c4 = x3c4Fresh(S61.sb.x3c4); S61.sb.x3c4.place = p; try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 3단원 개념 ⑤ : 직접 풀어 보기 (소수의 나눗셈) + 🔗 중1 예고 ---------- */
  function genX3c5() {
    var type = pick(['dec', 'nat', 'round']);
    if (type === 'dec') {
      var g = x3Gen1(), ansS = d1(g.ansH);
      var qHtml = '<b>' + d1(g.H) + ' ÷ ' + g.n + ' = ?</b>';
      var wrongs = [
        { h: d1(g.q1 * 10 + g.T), txt: d1(g.q1 * 10 + g.T) },
        { h: String(g.ansH), txt: String(g.ansH) },
        { h: d2(g.ansH), txt: d2(g.ansH) },
        { h: d1(g.ansH + 1), txt: d1(g.ansH + 1) }
      ];
      return { qHtml: qHtml, correct: { h: ansS, txt: ansS }, wrongs: wrongs, why: g.I + ' ÷ ' + g.n + ' = ' + g.q1 + ', ' + d1(g.T) + ' ÷ ' + g.n + ' = ' + d1(g.q2) + ' → ' + ansS, pic: pvTableHTML([d1(g.H)]) };
    }
    if (type === 'nat') {
      var d2x, c, Q3, guard = 0;
      do { d2x = pick([4, 5, 8]); c = rnd(1, 13); guard++; if (c % d2x === 0) continue; Q3 = c * 1000 / d2x; } while ((!Number.isInteger(Q3)) && guard < 60);
      if (!Number.isInteger(Q3)) { d2x = 8; c = 5; Q3 = 625; }
      var ansS2 = decStr(Q3, 3);
      var qHtml2 = '<b>' + c + ' ÷ ' + d2x + ' = ?</b><br><span class="s61-optcut">(소수로 나타내세요)</span>';
      var wrongs2 = [
        { h: String(Math.floor(c / d2x)), txt: String(Math.floor(c / d2x)) },
        { h: decStr(Math.floor(c * 10 / d2x), 1), txt: decStr(Math.floor(c * 10 / d2x), 1) },
        { h: decStr(Q3 * 10, 3), txt: decStr(Q3 * 10, 3) },
        { h: decStr(Q3 + 1, 3), txt: decStr(Q3 + 1, 3) }
      ];
      return { qHtml: qHtml2, correct: { h: ansS2, txt: ansS2 }, wrongs: wrongs2, why: c + '에 0을 붙여 계속 나누면 ' + ansS2 + ' (' + ansS2 + ' × ' + d2x + ' = ' + c + ')', pic: pvTableHTML([String(c)]) };
    }
    var n, H, guard2 = 0, T;
    do { n = pick([3, 6, 7]); H = rnd(14, 99); guard2++; } while ((H % n === 0 || (H * 10) % n === 0) && guard2 < 40);
    if (H % n === 0 || (H * 10) % n === 0) H += 1;
    T = Math.floor(H / n + 0.5);
    var Q2 = Math.floor(H * 10 / n), second = Q2 % 10;
    var ansS3 = d1(T);
    var qHtml3 = '<b>' + d1(H) + ' ÷ ' + n + '</b>의 몫을 <b>소수 첫째 자리까지 반올림</b>하면?';
    var wrongs3 = [
      { h: d1(Math.floor(H / n)), txt: d1(Math.floor(H / n)) },
      { h: d2(Q2), txt: d2(Q2) },
      { h: d1(T + 1), txt: d1(T + 1) },
      { h: d1(T - 1), txt: d1(T - 1) }
    ];
    return { qHtml: qHtml3, correct: { h: ansS3, txt: ansS3 }, wrongs: wrongs3, why: d1(H) + ' ÷ ' + n + ' = ' + d2(Q2) + '… → 소수 둘째 자리 ' + second + (second >= 5 ? '은 5 이상 → 올림' : '은 4 이하 → 버림') + ' → ' + ansS3, pic: pvTableHTML([d1(H)]) };
  }
  function cardX3c5(root) {
    if (!S61.sb.x3c5) {
      var q0 = genX3c5();
      S61.sb.x3c5 = { q: q0, pick: -1, opts: shuf([{ ok: true, o: q0.correct }].concat(q0.wrongs.map(function (w) { return { ok: false, o: w }; }))) };
    }
    function newQ() {
      var q = genX3c5();
      var seen = {}, out = [];
      shuf([{ ok: true, o: q.correct }].concat(q.wrongs.map(function (w) { return { ok: false, o: w }; }))).forEach(function (x) { if (!seen[x.o.txt]) { seen[x.o.txt] = 1; out.push(x); } });
      var fill = 0;
      while (out.length < 4 && fill < q.wrongs.length) { var alt = q.wrongs[fill++]; if (!seen[alt.txt]) { seen[alt.txt] = 1; out.push({ ok: false, o: alt }); } }
      S61.sb.x3c5 = { q: q, pick: -1, opts: out };
    }
    function paint() {
      var st = S61.sb.x3c5, q = st.q, opts = st.opts;
      var optsHtml = opts.map(function (x, i) {
        var cls = '';
        if (st.pick >= 0) { if (x.ok) cls = 'right'; else if (i === st.pick) cls = 'wrong'; }
        return s61OptBtn(i, x.o.h, cls);
      }).join('');
      var fb = st.pick < 0 ? '<div class="s61-fb">보기를 눌러 정답을 골라 보세요!</div>'
        : (opts[st.pick].ok ? '<div class="s61-fb">✅ 정답! ' + q.why + '</div>' : '<div class="s61-fb bad">❌ 아쉬워요! ' + q.why + '</div>');
      var left = '<div class="viz-box s61-viz">' +
          '<div class="s61-big">' + q.qHtml + '</div>' +
          '<div class="s61-qbar">' + q.pic + '</div>' +
          '<div class="s61-bcap">자리값 표를 보며 차례대로 나눠 보세요!</div></div>';
      var right =
        '<div class="s61-opts">' + optsHtml + '</div>' + fb +
        '<div class="s61-btnrow"><button type="button" class="s61-btn blue" data-x3c5-new="1">새 문제 ↻</button></div>' +
        '<div class="s61-rulebox"><b>소수의 나눗셈 정리</b> ① 자리값끼리(정수는 정수, 0.1은 0.1) ② 안 나누어떨어지면 → 0을 붙여 계속 ③ 반올림은 바로 아래 자리 수만(5 이상 올림)</div>' +
        '<div class="s61-next61">🔗 <b>중1 예고</b> — 중1 유리수와 순환소수에서 0.333… 같은 무한소수를 배워요!<br><b>소수(小數)</b>는 점(.) 찍힌 수(0.1·2.5) · <b>소수(素數)</b>는 1과 자기 자신으로만 나눠지는 수(2·3·5·7·11 — 옛날엔 솟수!)</div>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">3단원 개념 ⑤</span> 직접 풀어 보기 — 소수의 나눗셈 실력 굳히기</div>' +
        s61Split(left, right);
      root.querySelectorAll('[data-opt]').forEach(function (bt) {
        bt.addEventListener('click', function () {
          if (S61.sb.x3c5.pick >= 0) return;
          var i = Number(bt.getAttribute('data-opt'));
          S61.sb.x3c5.pick = i;
          try { if (S61.sb.x3c5.opts[i].ok) SFX.correct(); else SFX.wrong(); } catch (e) {}
          paint();
        });
      });
      root.querySelectorAll('[data-x3c5-new]').forEach(function (bt) { bt.addEventListener('click', function () { newQ(); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ============================================================
     6-1 CSS (s61-css) — 개념 카드 전용
     ============================================================ */
  var S61_CSS = [
    '.s61-split .viz-box{margin-top:0;}',
    '.s61-viz{display:flex;flex-direction:column;gap:8px;align-items:center;justify-content:center;}',
    '.s61-hintpill{display:inline-flex;align-items:center;font-size:12.5px;font-weight:900;color:#1d4ed8;background:#eff6ff;border:1.5px solid #bfdbfe;border-radius:999px;padding:2px 10px;white-space:nowrap;}',
    '.s61-toprow{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;min-height:30px;}',
    '.s61-eqpill{display:inline-flex;align-items:center;gap:4px;min-height:32px;padding:0 12px;border-radius:12px;border:2px solid #fdba74;background:#fff7ed;color:#9a3412;font-weight:900;font-size:14px;line-height:1.1;}',
    '.frac.xs{font-size:15px;} .frac.xs .num,.frac.xs .den{line-height:1.05;}',
    '.mfrac.xs{font-size:15px;} .mfrac.xs .frac{font-size:15px;}',
    '#co-body .s61-split .frac.md,#co-body .s61-toprow .frac.md,#co-body .s61-split .frac.sm,#co-body .s61-toprow .frac.sm{font-size:15px;}',
    '#co-body .s61-split .mfrac.md,#co-body .s61-toprow .mfrac.md,#co-body .s61-split .mfrac.sm{font-size:15px;}',
    '#co-body .s61-big .frac.md,#co-body .s61-big .frac.sm,#co-body .s61-big .frac.xs{font-size:21px;}',
    '#co-body .s61-big .mfrac.md,#co-body .s61-big .mfrac.sm{font-size:21px;}',
    '#co-body .s61-opt .frac.md,#co-body .s61-opt .frac.sm,#co-body .s61-opt .frac.xs{font-size:22px;}',
    '#co-body .s61-blab .frac,#co-body .s61-blab .mfrac{font-size:15px;}',
    '.s61-brow{display:flex;align-items:center;gap:8px;width:100%;}',
    '.s61-blab{flex:0 0 auto;min-width:52px;font-size:14px;font-weight:900;color:#475569;text-align:center;}',
    '.s61-bars{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;}',
    '.s61-bar{display:flex;height:28px;border:2.5px solid #475569;border-radius:8px;overflow:hidden;background:#fff;width:100%;}',
    '.s61-bar i{display:block;border-right:1px solid #94a3b8;}',
    '.s61-bar i:last-child{border-right:0;}',
    '.s61-bar i.on{background:#60a5fa;}',
    '.s61-bar i.on2{background:#fb923c;}',
    '.s61-bar i.on3{background:#34d399;}',
    '.s61-bcap{font-size:12.5px;font-weight:800;color:#475569;line-height:1.35;}',
    '.s61-bcap.dimcap{color:#94a3b8;}',
    '.s61-big{font-size:19px;font-weight:900;color:#0b1930;text-align:center;line-height:1.35;display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap;}',
    '.s61-big .frac.md{font-size:22px;}',
    '.s61-small{font-size:12.5px;color:#64748b;font-weight:800;}',
    '.s61-steps{display:flex;flex-direction:column;gap:6px;}',
    '.s61-step{font-size:13.5px;font-weight:800;color:#334155;line-height:1.45;background:#fff;border:2px solid #e2e8f0;border-radius:12px;padding:6px 10px;text-align:left;}',
    '.s61-step.dim{opacity:.3;}',
    '.s61-step .k{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:999px;background:#ff6a00;color:#fff;font-size:12px;font-weight:900;margin-right:6px;vertical-align:middle;}',
    '.s61-why{font-size:13px;font-weight:800;color:#1e3a8a;background:#eff6ff;border:2px solid #bfdbfe;border-radius:12px;padding:6px 10px;line-height:1.45;text-align:left;}',
    '.s61-warn{font-size:12.5px;font-weight:800;color:#9f1239;background:#fff1f2;border:2px solid #fda4af;border-radius:12px;padding:5px 10px;line-height:1.4;text-align:left;}',
    '.s61-btnrow{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;}',
    '.s61-btn{min-height:40px;padding:0 14px;border-radius:12px;border:2.5px solid #fdba74;background:#fff7ed;color:#9a3412;font-weight:900;font-size:14px;font-family:inherit;cursor:pointer;box-shadow:0 3px 0 #fdba74;white-space:nowrap;touch-action:manipulation;display:inline-flex;align-items:center;justify-content:center;gap:4px;}',
    '.s61-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #fdba74;}',
    '.s61-btn[disabled]{opacity:.38;cursor:default;pointer-events:none;box-shadow:0 1px 0 #fdba74;transform:none;}',
    '.s61-btn[hidden]{display:none !important;}',
    '.s61-keybox{font-size:12.5px;font-weight:800;color:#7c2d12;background:#fffbeb;border:2px solid #fcd34d;border-radius:12px;padding:6px 10px;line-height:1.45;text-align:left;}',
    '.s61-link52{width:100%;min-height:40px;padding:4px 10px;border-radius:12px;border:2.5px dashed #a78bfa;background:#f5f3ff;color:#5b21b6;font-weight:900;font-size:13px;font-family:inherit;cursor:pointer;line-height:1.35;touch-action:manipulation;}',
    '.s61-link52:active{transform:translateY(2px);}',
    '.s61-ubarwrap{position:relative;padding-top:42px;width:100%;}',
    '.s61-ufrac{position:absolute;top:0;transform:translateX(-50%);display:inline-flex;justify-content:center;pointer-events:none;}',
    '.s61-duo{display:flex;align-items:flex-start;justify-content:center;gap:4px;width:100%;}',
    '.s61-duo-item{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;}',
    '.s61-duo-cap{font-size:11.5px;font-weight:900;color:#475569;background:#f1f5f9;border:1.5px solid #cbd5e1;border-radius:999px;padding:1px 8px;white-space:nowrap;}',
    '#co-body .viz-box .s61-duo svg.s61-shape{height:clamp(140px,27vh,200px) !important;width:auto !important;max-width:100%;}',
    '.s61-fcard .ff{display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15;gap:1px;}',
    '.s61-fcard .ff i{font-style:normal;font-size:10.5px;font-weight:800;color:#64748b;white-space:nowrap;}',
    '.s61-sosu2{display:flex;flex-direction:column;gap:4px;}',
    '.s61-sosu2-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12.5px;font-weight:800;color:#334155;border-radius:12px;padding:4px 8px;line-height:1.35;text-align:left;}',
    '.s61-sosu2-row.a{background:#eff6ff;border:2px solid #93c5fd;}',
    '.s61-sosu2-row.b{background:#faf5ff;border:2px solid #d8b4fe;}',
    '.s61-sosu2-row b{font-size:13px;white-space:nowrap;}',
    '.s61-sosu2-row.a b{color:#1d4ed8;} .s61-sosu2-row.b b{color:#7e22ce;}',
    '.s61-sosu2-row .ex{font-weight:900;color:#0b1930;background:#fff;border-radius:8px;padding:1px 6px;white-space:nowrap;}',
    '.s61-sosu2-row em{font-style:normal;color:#475569;font-size:12px;font-weight:800;}',
    '.s61-blkrow{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;width:100%;}',
    '.s61-blkgrp{display:flex;flex-direction:column;align-items:center;gap:2px;background:#fff7ed;border:2px solid #fdba74;border-radius:10px;padding:3px 6px;}',
    '.s61-bk-t{font-size:11px;font-weight:900;color:#c2410c;}',
    '.s61-bk-b{display:flex;align-items:flex-end;gap:2px;min-height:22px;}',
    '.s61-bk-one{display:inline-block;width:20px;height:20px;border-radius:4px;background:#60a5fa;border:2px solid #1d4ed8;box-sizing:border-box;}',
    '.s61-bk-rod{display:inline-block;width:7px;height:20px;border-radius:3px;background:#fb923c;border:1.5px solid #c2410c;box-sizing:border-box;}',
    '.s61-bk-v{font-size:11px;font-weight:900;color:#334155;white-space:nowrap;}',
    '.s61-bk-leg{display:flex;gap:12px;justify-content:center;align-items:center;font-size:11.5px;font-weight:800;color:#475569;}',
    '.s61-bk-leg span{display:inline-flex;align-items:center;gap:4px;}',
    '.s61-bk-leg .s61-bk-one{width:14px;height:14px;border-radius:3px;}',
    '.s61-bk-leg .s61-bk-rod{width:5px;height:14px;}',
    '.s61-bk-h{font-size:12px;font-weight:900;color:#9a3412;}',
    '.s61-fold{display:block;height:clamp(170px,32vh,240px) !important;width:auto !important;max-width:100%;margin:0 auto;transform-origin:center;}',
    '.s61-fold.pop{animation:s61FoldPop .34s ease-out;}',
    '@keyframes s61FoldPop{0%{transform:scale(.84);}55%{transform:scale(1.07);}100%{transform:scale(1);}}',
    '.s61-btn.pri{background:linear-gradient(180deg,#ff9a3d,#ff6a00);color:#fff;border-color:#ffd76a;box-shadow:0 3px 0 #b84a00;}',
    '.s61-btn.blue{background:linear-gradient(180deg,#38bdf8,#0284c7);color:#fff;border-color:#bae6fd;box-shadow:0 3px 0 #075985;}',
    '.s61-ctlrow{display:flex;gap:6px;justify-content:center;align-items:center;flex-wrap:wrap;}',
    '.s61-clab{flex:1 0 100%;font-size:12px;font-weight:900;color:#64748b;text-align:center;}',
    '.s61-unitrow{display:flex;align-items:center;gap:8px;width:100%;}',
    '.s61-ulab{flex:0 0 auto;font-size:13px;font-weight:900;color:#c2410c;background:#ffedd5;border:2px solid #fdba74;border-radius:10px;padding:3px 8px;text-align:center;}',
    '.s61-ubar{display:flex;height:38px;border:2.5px solid #475569;border-radius:8px;overflow:hidden;background:#fff;width:100%;}',
    '.s61-ubar i{flex:1;display:flex;align-items:center;justify-content:center;border-right:1px solid #94a3b8;font-size:12px;}',
    '.s61-ubar i:last-child{border-right:0;}',
    '.s61-ubar i.one{background:#fdba74;}',
    '.s61-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}',
    '.s61-opt{min-height:50px;border-radius:14px;border:2.5px solid #cbd5e1;background:#fff;color:#0b1930;font-weight:900;font-size:19px;font-family:inherit;cursor:pointer;box-shadow:0 3px 0 #cbd5e1;display:inline-flex;align-items:center;justify-content:center;padding:4px 6px;touch-action:manipulation;}',
    '.s61-opt .frac.md{font-size:22px;}',
    '.s61-opt:active{transform:translateY(2px);box-shadow:0 1px 0 #cbd5e1;}',
    '.s61-opt.right{background:#dcfce7;border-color:#22c55e;box-shadow:0 3px 0 #15803d;}',
    '.s61-opt.wrong{background:#fee2e2;border-color:#ef4444;box-shadow:0 3px 0 #b91c1c;}',
    '.s61-fb{min-height:22px;font-size:13px;font-weight:900;text-align:center;color:#15803d;line-height:1.4;}',
    '.s61-fb.bad{color:#b91c1c;}',
    '.s61-rulebox{font-size:12.5px;font-weight:800;color:#334155;background:#f8fafc;border:2px solid #e2e8f0;border-radius:12px;padding:6px 10px;line-height:1.55;text-align:left;}',
    '.s61-next61{font-size:12.5px;font-weight:900;color:#6d28d9;background:#f5f3ff;border:2px solid #c4b5fd;border-radius:12px;padding:5px 10px;line-height:1.4;text-align:center;}',
    '.s61-qline{font-size:15px;font-weight:900;color:#0b1930;text-align:center;}',
    '.s61-qbar{width:100%;display:flex;flex-direction:column;align-items:center;gap:4px;}',
    '.s61-qbars{display:flex;flex-direction:column;gap:4px;align-items:center;width:100%;min-width:180px;}',
    '.s61-qpv{display:flex;flex-direction:column;align-items:center;gap:4px;}',
    '.s61-shape{height:clamp(160px,30vh,236px) !important;width:auto !important;max-width:100%;}',
    '#co-body .viz-box svg.s61-shape{max-height:none !important;height:clamp(180px,34vh,260px) !important;width:auto !important;}',
    '.s61-pv{display:inline-flex;flex-direction:column;gap:2px;background:#fff;border:2px solid #cbd5e1;border-radius:12px;padding:5px 6px;}',
    '.s61-pv-row{display:flex;gap:3px;align-items:flex-end;justify-content:center;}',
    '.s61-pv-h{width:34px;text-align:center;font-size:10px;font-weight:900;color:#64748b;border-bottom:2px solid #94a3b8;padding-bottom:1px;}',
    '.s61-pv-h.dot{width:12px;}',
    '.s61-pv-c{width:34px;height:34px;display:flex;align-items:flex-end;justify-content:center;font-size:19px;font-weight:900;color:#0b1930;background:#f1f5f9;border-radius:8px;border:2px solid #cbd5e1;padding-bottom:3px;box-sizing:border-box;}',
    '.s61-pv-c.dot{width:12px;border:none;background:transparent;color:#c2410c;font-size:20px;padding:0;align-items:center;}',
    '.s61-pv-c.blank{background:transparent;border-style:dashed;border-color:#e2e8f0;}',
    '.s61-pv-row.n2 .s61-pv-c{background:#dcfce7;border-color:#86efac;}',
    '.s61-log{display:flex;flex-direction:column;gap:4px;width:100%;}',
    '.s61-logline{font-size:12.5px;font-weight:800;color:#334155;background:#fff;border:2px solid #e2e8f0;border-radius:10px;padding:4px 8px;line-height:1.4;text-align:left;}',
    '.s61-logline.on{background:#eff6ff;border-color:#93c5fd;color:#1e3a8a;}',
    '.s61-logline.diml{opacity:.45;}',
    '.s61-detail{background:#fff;border:2px solid #e2e8f0;border-radius:14px;padding:8px 12px;text-align:left;}',
    '.s61-dh{display:flex;align-items:center;justify-content:space-between;gap:8px;}',
    '.s61-dt{font-size:17px;font-weight:900;color:#c2410c;}',
    '.s61-dc{font-size:14px;font-weight:900;color:#fff;background:#2563eb;border-radius:999px;padding:1px 10px;}',
    '.s61-dtxt{font-size:13.5px;font-weight:800;color:#334155;line-height:1.45;margin-top:3px;}',
    '.s61-cmphead{display:grid;grid-template-columns:64px 1fr 1fr;gap:6px;font-size:12px;font-weight:900;color:#64748b;text-align:center;}',
    '.s61-cmphead .onP{color:#c2410c;}',
    '.s61-cmp{display:flex;flex-direction:column;gap:4px;}',
    '.s61-crow{display:grid;grid-template-columns:64px 1fr 1fr;gap:6px;align-items:center;font-size:12.5px;font-weight:800;color:#334155;background:#fff;border:2px solid #e2e8f0;border-radius:10px;padding:4px 6px;text-align:center;}',
    '.s61-crow b{color:#0b1930;font-size:12.5px;}',
    '.s61-crow .onP{color:#c2410c;font-weight:900;}',
    '.s61-fcards{display:flex;flex-direction:column;gap:6px;}',
    '.s61-fcard{display:grid;grid-template-columns:56px 116px 1fr;align-items:center;gap:6px;background:#fff;border:2px solid #e2e8f0;border-radius:12px;padding:5px 10px;text-align:left;}',
    '.s61-fcard .fl{font-size:13.5px;font-weight:900;color:#075985;}',
    '.s61-fcard .ff{font-size:16px;font-weight:900;color:#c2410c;text-align:center;}',
    '.s61-fcard .fv{font-size:13.5px;font-weight:900;color:#0b1930;text-align:right;}',
    '.s61-ntabs .s52-tab{min-height:38px;padding:0 12px;font-size:13.5px;border-radius:12px;box-shadow:0 2px 0 #fdba74;}',
    '.s61-rq{font-size:44px;font-weight:900;color:#0b1930;letter-spacing:2px;line-height:1.1;}',
    '.s61-rq .s61-hl{background:#fde047;border-radius:8px;padding:0 2px;}',
    '.s61-ell{color:#94a3b8;}',
    '.s61-optcut{font-size:12px;color:#64748b;font-weight:800;}',
    '@media (max-width: 640px){',
    '  #co-body .s61-split .frac.md,#co-body .s61-split .frac.sm,#co-body .s61-split .frac.xs,#co-body .s61-toprow .frac.md,#co-body .s61-toprow .frac.sm{font-size:14px !important;}',
    '  #co-body .s61-big .frac.md,#co-body .s61-big .frac.sm,#co-body .s61-big .frac.xs{font-size:19px !important;}',
    '  #co-body .s61-opt .frac.md,#co-body .s61-opt .frac.sm,#co-body .s61-opt .frac.xs{font-size:19px !important;}',
    '  #co-body .s61-blab .frac{font-size:14px !important;}',
    '  #co-body .s61-split .mfrac.md,#co-body .s61-toprow .mfrac.md{font-size:14px !important;}',
    '  #co-body .s61-big .mfrac.md{font-size:19px !important;}',
    '  .s61-big{font-size:14.5px;line-height:1.3;}',
    '  .s61-steps{gap:3px;}',
    '  .s61-step{padding:3px 7px;line-height:1.35;}',
    '  .s61-why,.s61-warn{padding:4px 7px;line-height:1.35;}',
    '  .s61-ctlrow{gap:4px;}',
    '  .s61-viz{gap:5px;}',
    '  .s61-btn{min-height:30px;}',
    '  .s61-ubar{height:30px;}',
    '  .s61-bar{height:24px;}',
    '  .s61-bcap{line-height:1.28;}',
    '  .s61-unitrow{gap:6px;}',
    '  .s61-step .k{width:17px;height:17px;font-size:11px;margin-right:4px;}',
    '  .s61-step{font-size:12px;padding:4px 8px;}',
    '  .s61-why,.s61-warn,.s61-rulebox,.s61-next61{font-size:11.5px;padding:4px 8px;}',
    '  .s61-btn{min-height:34px;padding:0 10px;font-size:12px;}',
    '  .s61-opt{min-height:42px;font-size:16px;}',
    '  .s61-shape{height:150px !important;}',
    '  #co-body .viz-box svg.s61-shape{max-height:none !important;height:150px !important;}',
    '  #co-body .viz-box .s61-duo svg.s61-shape{height:128px !important;}',
    '  .s61-duo-cap{font-size:9.5px;padding:1px 5px;}',
    '  .s61-fold{height:150px !important;}',
    '  .s61-ubarwrap{padding-top:40px;}',
    '  .s61-sosu2-row{font-size:11px;padding:3px 6px;line-height:1.3;gap:4px;}',
    '  .s61-sosu2-row b{font-size:11.5px;} .s61-sosu2-row .ex{font-size:11px;} .s61-sosu2-row em{font-size:10.5px;}',
    '  .s61-blkgrp{padding:2px 3px;gap:1px;} .s61-bk-t,.s61-bk-v{font-size:9.5px;}',
    '  .s61-bk-one{width:15px;height:15px;} .s61-bk-rod{width:5px;height:15px;} .s61-bk-b{min-height:17px;gap:1px;}',
    '  .s61-bk-leg{display:none;}',
    '  .s61-blkrow{gap:3px;} .s61-bk-h{font-size:11px;}',
    '  .s61-rq{font-size:32px;}',
    '  .s61-pv-h{width:28px;} .s61-pv-c{width:28px;height:28px;font-size:16px;}',
    '  .s61-crow{font-size:11px;grid-template-columns:52px 1fr 1fr;}',
    '  .s61-fcard{grid-template-columns:42px 92px 1fr;}',
    '  .s61-fcard .ff i{font-size:9.5px;}',
    '  .s61-fcard .ff{font-size:14px;}',
    '  .s61-fcard .fv{font-size:12px;}',
    '}'
  ].join('\n');
  if (typeof document !== 'undefined' && !document.getElementById('s61-css')) {
    var st61 = document.createElement('style'); st61.id = 's61-css'; st61.textContent = S61_CSS;
    (document.head || document.documentElement).appendChild(st61);
  }

  /* ============================================================
     용어 (단어 비밀해독집) · 단원 메타
     ============================================================ */
  var TERMS61 = [
    { term: '분수의 나눗셈', unit: 1, label: '분수의 나눗셈', easy: '분수를 자연수로 똑같이 나누는 것이에요. ÷ n을 × 1/n로 바꿔 계산해요.', hook: '➗ ÷ n = × 1/n! 분모에 n을 곱해요.', hanja: '分 나눌 분 + 數 셈 수', ex: '3/4 ÷ 5 = 3/4 × 1/5 = 3/20' },
    { term: '기약분수', unit: 1, label: '기약분수', easy: '분자와 분모를 더 이상 약분할 수 없을 때까지 간단히 나타낸 분수예요.', hook: '🔒 분자·분모가 서로소(1 말고는 공약수 없음)!', hanja: '旣 이미 기 + 約 줄일 약 + 分 나눌 분 + 數 셈 수', ex: '4/10 → ÷2 → 2/5 (기약분수!)' },
    { term: '가분수', unit: 1, label: '가분수', easy: '분자가 분모보다 크거나 같은 분수예요. 대분수로 바꿀 수 있어요.', hook: '⬆️ 위(분자)가 아래(분모)보다 크거나 같아요!', hanja: '假 거짓 가 + 分 나눌 분 + 數 셈 수', ex: '7/4 = 1 3/4 (가분수 ↔ 대분수)' },
    { term: '대분수', unit: 1, label: '대분수', easy: '자연수와 진분수를 합쳐 쓴 분수예요. 나눌 때는 가분수로 먼저 바꿔요!', hook: '🔁 대분수 → 가분수: 정수 × 분모 + 분자!', hanja: '帶 띠 대 + 分 나눌 분 + 數 셈 수', ex: '1 1/2 = (1×2+1)/2 = 3/2' },
    { term: '각기둥', unit: 2, label: '각기둥', easy: '서로 평행하고 합동인 두 밑면이 있고, 옆면이 직사각형인 입체도형이에요.', hook: '🏛️ 위·아래 밑면 2개! 면 □+2 · 모서리 □×3 · 꼭짓점 □×2 (□ = 밑면의 변 수)', hanja: '角 뿔 각 + 情(기둥 기 — 우리말)', ex: '오각기둥: 면 7개, 모서리 15개, 꼭짓점 10개' },
    { term: '각뿔', unit: 2, label: '각뿔', easy: '밑면 1개와 꼭대기 꼭짓점 1개가 만나 뾰족한 입체도형이에요.', hook: '🔺 뾰족한 꼭대기! 면 □+1 · 모서리 □×2 · 꼭짓점 □+1 (□ = 밑면의 변 수)', hanja: '角 뿔 각 + 뿔 뿔', ex: '사각뿔: 면 5개, 모서리 8개, 꼭짓점 5개' },
    { term: '밑면', unit: 2, label: '밑면', easy: '각기둥에서 서로 평행하고 합동인 두 면, 각뿔에서는 아래쪽의 한 면이에요.', hook: '⬇️⬆️ 각기둥은 밑면이 2개, 각뿔은 1개!', hanja: '밑 밑 + 面 낯 면', ex: '오각기둥 → 밑면은 오각형 2개' },
    { term: '옆면', unit: 2, label: '옆면', easy: '두 밑면(각뿔은 밑면과 꼭대기)을 옆에서 이어 주는 면이에요.', hook: '📐 각기둥 옆면 = 직사각형 □개 / 각뿔 옆면 = 삼각형 □개', hanja: '곁 옆 + 面 낯 면', ex: '육각기둥 → 옆면 직사각형 6개' },
    { term: '전개도', unit: 2, label: '전개도', easy: '입체도형을 잘라서 평평하게 펼쳐 놓은 그림이에요.', hook: '📄 옆면이 직사각형이면 각기둥, 삼각형이면 각뿔!', hanja: '展 펼칠 전 + 開 열 개 + 圖 그림 도', ex: '사각기둥 전개도: 직사각형 4개 + 사각형 2개' },
    { term: '소수의 나눗셈', unit: 3, label: '소수의 나눗셈', easy: '소수를 자연수로 자리값끼리 나누는 것이에요. 나누어떨어지지 않으면 0을 붙여요.', hook: '🔢 자리값끼리 → 0을 붙여 계속 → 소수점은 나누어지는 수와 같은 자리!', hanja: '小 작을 소 + 數 셈 수', ex: '4.8 ÷ 5 = 0.96 (0을 붙여 계속!)' },
    { term: '소수점', unit: 3, label: '소수점', easy: '소수에서 정수 부분과 소수 부분을 나눠 주는 점(·)이에요.', hook: '📍 몫의 소수점은 나누어지는 수의 소수점과 같은 자리!', hanja: '小 작을 소 + 數 셈 수 + 點 점 점', ex: '12.6 ÷ 3 = 4.2 (소수점 위치 그대로)' },
    { term: '소수 첫째 자리', unit: 3, label: '소수 첫째 자리', easy: '소수점 바로 오른쪽 첫 번째 자리(0.1의 자리)예요.', hook: '1️⃣ 소수점 바로 아래 첫 번째 숫자!', hanja: '小 작을 소 + 數 셈 수', ex: '3.25 → 소수 첫째 자리 수는 2' },
    { term: '소수 둘째 자리', unit: 3, label: '소수 둘째 자리', easy: '소수점 오른쪽 두 번째 자리(0.01의 자리)예요.', hook: '2️⃣ 반올림은 바로 아래 자리 수만 봐요!', hanja: '小 작을 소 + 數 셈 수', ex: '5.2 ÷ 3 = 1.733… → 소수 둘째 자리 3 → 버림 → 1.7' },
    { term: '반올림', unit: 3, label: '반올림', easy: '구하려는 자리 바로 아래 자리 수가 5 이상이면 올리고, 4 이하면 버리는 어림이에요.', hook: '🎯 5 이상 ↑ 올림 / 4 이하 ↓ 버림', hanja: '半 반 반 + 上 위 상 (Half-up)', ex: '1.733… → 소수 첫째 자리까지 반올림 → 1.7' }
  ];

  var UNITS_META = [
    { id: 'x1', num: 1, kicker: '1단원', title: '분수의 나눗셈', desc: '(분수)÷(자연수), 대분수 나눗셈까지 — × 1/n 원리를 막대 그림으로 하나하나!', mech: '🍕 막대 나눗셈 · × 1/n 원리', playable: true },
    { id: 'x2', num: 2, kicker: '2단원', title: '각기둥과 각뿔', desc: '밑면·옆면·모서리·꼭짓점부터 각기둥·각뿔의 규칙(□), 전개도 판별까지!', mech: '🧊 입체도형 세기 · 📐 전개도 판별', playable: true },
    { id: 'x3', num: 3, kicker: '3단원', title: '소수의 나눗셈', desc: '(소수)÷(자연수), 0을 붙여 계속 나누기, 몫의 반올림까지!', mech: '🔢 자리값 표 · 🎯 반올림', playable: true },
    { id: 'x4', num: 4, kicker: '4단원', title: '비와 비율', desc: '비·비율·백분율과 야구 타율(3할) 연결 — 다음 업데이트에서 열려요!', mech: '⚾ 직구·변화구 비율 · 100구 백분율', playable: false },
    { id: 'x5', num: 5, kicker: '5단원', title: '여러 가지 그래프', desc: '띠그래프와 원그래프 — 다음 업데이트에서 열려요!', mech: '📊 띠그래프 · 원그래프', playable: false },
    { id: 'x6', num: 6, kicker: '6단원', title: '직육면체의 부피와 겉넓이', desc: '부피와 겉넓이 — 다음 업데이트에서 열려요!', mech: '📦 부피 · 겉넓이', playable: false }
  ];
  var UNIT_TITLES = { 1: '분수의 나눗셈', 2: '각기둥과 각뿔', 3: '소수의 나눗셈' };
  var CONCEPT_LABELS = { x1: '1단원 · 분수의 나눗셈', x2: '2단원 · 각기둥과 각뿔', x3: '3단원 · 소수의 나눗셈' };
  var GLOSSARY_TITLES = { 1: '1단원 · 분수의 나눗셈', 2: '2단원 · 각기둥과 각뿔', 3: '3단원 · 소수의 나눗셈' };

  /* ============================================================
     인터랙티브 개념 카드 목록 (단원별 5장)
     ============================================================ */
  var CONCEPTS61 = {
    x1: [
      { id: 'x1-c1', render: cardX1c1 },
      { id: 'x1-c2', render: cardX1c2 },
      { id: 'x1-c3', render: cardX1c3 },
      { id: 'x1-c4x', render: cardX1c4x },
      { id: 'x1-c4', render: cardX1c4 },
      { id: 'x1-c5', render: cardX1c5 }
    ],
    x2: [
      { id: 'x2-c1', render: cardX2c1 },
      { id: 'x2-c2', render: cardX2c2 },
      { id: 'x2-c3', render: cardX2c3 },
      { id: 'x2-c4', render: cardX2c4 },
      { id: 'x2-c5', render: cardX2c5 }
    ],
    x3: [
      { id: 'x3-c1', render: cardX3c1 },
      { id: 'x3-c2', render: cardX3c2 },
      { id: 'x3-c3', render: cardX3c3 },
      { id: 'x3-c4', render: cardX3c4 },
      { id: 'x3-c5', render: cardX3c5 }
    ]
  };

  /* ============================================================
     학기 메타 등록 — status: 'open' (4~6단원은 로비 지도에 '준비 중' 자리만)
     ============================================================ */
  window.EAGLES_SEMESTERS = window.EAGLES_SEMESTERS || {};
  window.EAGLES_SEMESTERS['6-1'] = {
    id: '6-1', grade: 6, semester: 1, short: '6-1', label: '6학년 1학기', status: 'open', badge: 'OPEN',
    badgeIcon: '📙', badgeLabel: '6학년 1학기 · 1~3단원 OPEN',
    title: '초6 1학기 수학 · 1~3단원', logoSub: '초6 1학기 수학 · 1~3단원',
    desc: '분수의 나눗셈 · 각기둥과 각뿔 · 소수의 나눗셈 · 비와 비율 · 여러 가지 그래프 · 직육면체의 부피와 겉넓이',
    longDesc: '분수의 나눗셈 · 각기둥과 각뿔 · 소수의 나눗셈 · 비와 비율 · 여러 가지 그래프 · 직육면체의 부피와 겉넓이',
    soonNote: '4~6단원(비와 비율 · 여러 가지 그래프 · 직육면체의 부피와 겉넓이)은 다음 업데이트에서 열려요!',
    unitCount: 3, units: UNITS_META, stages: {},
    conceptLabels: CONCEPT_LABELS, derbyUnitTitles: UNIT_TITLES, glossaryUnitTitles: GLOSSARY_TITLES,
    terms: TERMS61, playerUnits: [],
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
  var TEMPLATES = [];
  Object.keys(STORY_DEFS).forEach(function (u) { STORY_DEFS[u].forEach(function (t) { TEMPLATES.push({ id: t[0], unit: Number(u), fn: t[1], tier: 'story' }); }); });
  Object.keys(POOLS).forEach(function (u) {
    ['easy', 'hard', 'deep'].forEach(function (tier) {
      POOLS[u][tier].forEach(function (fn, i) { TEMPLATES.push({ id: 'x' + u + '_' + tier + '_' + i + '_' + (fn.name || 'gen'), unit: Number(u), fn: fn, tier: tier }); });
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
    for (var i = 0; i < TEMPLATES.length; i++) if (TEMPLATES[i].id === id) {
      var q = safeGen(TEMPLATES[i].fn);
      if (q) { if (TEMPLATES[i].tier === 'story') { q.meta = q.meta || {}; q.meta.story = true; if (!q.meta.tmpl) q.meta.tmpl = id; } return q; }
      return null;
    }
    return null;
  }

  window.EAGLES_61 = {
    id: '6-1', unitCount: 3, unitsMeta: UNITS_META, concepts: CONCEPTS61, terms: TERMS61,
    labels: CONCEPT_LABELS, unitTitles: UNIT_TITLES,
    gen: gen, deep: deep, story: story, genTemplate: genTemplate,
    templates: TEMPLATES.map(function (t) { return { id: t.id, unit: t.unit, tier: t.tier }; }),
    pools: POOLS, storyDefs: STORY_DEFS, diag: {}, easy: S61_EASY
  };
})();
