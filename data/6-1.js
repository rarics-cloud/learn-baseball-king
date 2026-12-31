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
        s += '<circle cx="' + X(top[i]).toFixed(1) + '" cy="' + Y(top[i]).toFixed(1) + '" r="6.2" fill="#fb923c" stroke="#b91c1c" stroke-width="2.4" data-vtx="top"/>';
      }
      for (i = 0; i < n; i++) {
        s += '<circle cx="' + X(low[i]).toFixed(1) + '" cy="' + Y(low[i]).toFixed(1) + '" r="6.2" fill="#fb923c" stroke="#b91c1c" stroke-width="2.4" data-vtx="bot"/>';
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
      s += '<circle cx="' + X(apex).toFixed(1) + '" cy="' + Y(apex).toFixed(1) + '" r="6.2" fill="#fb923c" stroke="#b91c1c" stroke-width="2.4" data-vtx="apex"/>';
      for (i = 0; i < n; i++) s += '<circle cx="' + X(low[i]).toFixed(1) + '" cy="' + Y(low[i]).toFixed(1) + '" r="6.2" fill="#fb923c" stroke="#b91c1c" stroke-width="2.4" data-vtx="bot"/>';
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
    /* v5.9.2 — 전개도 하이라이트(3D 겨냥도와 동기화): hl = 'base' | 'side' | 'edge' | 'vertex' | '' */
    var hl = opt.hl || '';
    var sideHl = hl === 'side', baseHl = hl === 'base', edgeHl = hl === 'edge', vertHl = hl === 'vertex';
    var s = '';
    for (var i = 0; i < n; i++) {
      var sf = sideHl ? (i % 2 ? '#fdba74' : '#fb923c') : (baseHl ? '#eaf4fd' : (i % 2 ? '#cfe8fb' : '#e0f2fe'));
      var ss = (sideHl || edgeHl) ? '#c2410c' : '#1e3a8a';
      var sw = edgeHl ? 3.8 : (sideHl ? 3 : 2.2);
      s += '<rect x="' + (i * w + ox).toFixed(1) + '" y="' + (oy).toFixed(1) + '" width="' + w + '" height="' + h + '" fill="' + sf + '" stroke="' + (sideHl ? '#9a3412' : ss) + '" stroke-width="' + sw + '" stroke-linejoin="round" data-side="' + i + '"' + (sideHl ? ' fill-opacity="0.9"' : '') + '/>';
    }
    var bf = baseHl ? '#fb923c' : (sideHl ? '#ffedd5' : '#fdba74');
    var bs = edgeHl ? '#c2410c' : (sideHl ? '#fdba74' : '#c2410c');
    var bsw = edgeHl ? 3.8 : (baseHl ? 3.4 : (sideHl ? 1.8 : 2.2));
    s += '<polygon points="' + ps(topP) + '" fill="' + bf + '" stroke="' + bs + '" stroke-width="' + bsw + '" stroke-linejoin="round" data-cap="top"/>';
    s += '<polygon points="' + ps(botP) + '" fill="' + bf + '" stroke="' + bs + '" stroke-width="' + bsw + '" stroke-linejoin="round" data-cap="bot"/>';
    if (vertHl) {
      topP.concat(botP).forEach(function (p) {
        s += '<circle cx="' + (ox + p[0]).toFixed(1) + '" cy="' + (oy + p[1]).toFixed(1) + '" r="6.2" fill="#fb923c" stroke="#b91c1c" stroke-width="2.4" data-vtx="net"/>';
      });
    }
    var aria = '각기둥의 전개도' + (baseHl ? ' — 밑면 2개 강조' : sideHl ? ' — 옆면 ' + n + '개 강조' : edgeHl ? ' — 모서리 강조' : vertHl ? ' — 꼭짓점 ' + (2 * n) + '개 강조' : '');
    return svgShapeWrap(s, VW, VH, aria);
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
      tW(fx + ' × ' + n, a + '/' + b + ' × ' + n, '÷ ' + n + '을 × ' + n + '으로 바꿨어요.', '÷ ' + n + '은 ' + n + '을 곱하는 게 아니라 <b>1/' + n + '을 곱하는</b> 것이에요.'),
      tW(fracHTML(b, a, 'sm') + ' × ' + fracHTML(1, n, 'sm'), b + '/' + a + ' × 1/' + n, '분수를 뒤집어(역수) 버렸어요.', '바꾸는 건 ÷ ' + n + ' → × 1/' + n + '뿐! ' + a + '/' + b + '는 그대로예요.'),
      tW(fx + ' ÷ ' + fracHTML(1, n, 'sm'), a + '/' + b + ' ÷ 1/' + n, '나누기를 그대로 두고 1/' + n + '로 나누었어요.', '나눗셈 기호(÷)를 곱셈 기호(×)로 바꾸고 뒤의 수를 1/' + n + '로!'),
      tW(fx + ' × ' + fracHTML(n, 1, 'sm'), a + '/' + b + ' × ' + n + '/1', '× ' + n + '/1은 × ' + n + '과 같아요 — 곱하는 수가 틀렸어요.', '÷ ' + n + ' = × 1/' + n + ' 이에요.')
    ];
    var sol = solStep('① ÷를 ×로 바꿔요', '분수 ÷ 자연수 = 분수 × (1/자연수)');
    sol += solStep('② 왜 1/' + n + '일까?', '자연수 ' + n + '으로 나누는 것은 ' + n + '등분 중 1조각, 즉 <b>' + fracHTML(1, n) + '배</b>와 같아요.');
    sol += solStep('③ 식 쓰기', fracHTML(a, b) + ' ÷ ' + n + ' = ' + fracHTML(a, b) + ' × ' + fracHTML(1, n) + ' → ' + fracHTML(a, b) + ' × ' + fracHTML(1, n) + ' = ' + fWTxt(a, b * n));
    sol += '<div class="sol-why">💡 나눗셈은 <b>곱하는 수를 1/(나누는 수)로 바꾸는 것</b>과 같아요. ' + a + '/' + b + ' ÷ ' + n + ' = ' + a + '/' + b + ' × 1/' + n + '.</div>';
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
    sol += solStep('③ 결론', '1보다 큰 수로 나누면 몫은 원래 분수의 1/(나누는 수)배가 되어 <b>작아져요</b>.');
    sol += '<div class="sol-why">💡 나눗셈은 × (1/나누는 수)! 나누는 수가 1보다 크면 1/(나누는 수) < 1이라서 곱할수록 작아져요.</div>';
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
    sol += '<div class="sol-why">💡 각기둥의 꼭짓점 = 위·아래 밑면에 변 수만큼씩 → <b>변 수 × 2</b>!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 위·아래 <b>두 밑면</b> 모두 세야 해요. 한 밑면만 세면 ' + n + '개예요!</div>';
    sol += '<div class="sol-final">정답: ' + (2 * n) + '개</div>';
    var wrongs = [
      nW(n, '개', '밑면 한 개(윗면 또는 아랫면)의 꼭짓점만 셌어요.', '위·아래 두 밑면에 ' + n + '개씩 → ' + n + ' × 2 = ' + (2 * n) + '개!'),
      nW(3 * n, '개', '모서리 수(변 수 × 3)와 헷갈렸어요.', '꼭짓점은 위·아래 밑면에 ' + n + '개씩 → 2 × ' + n + ' = ' + (2 * n) + '개'),
      nW(n + 2, '개', '면의 수(변 수 + 2)와 헷갈렸어요.', '꼭짓점은 면의 수가 아니라 점의 수예요: 2 × ' + n + ' = ' + (2 * n) + '개'),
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
    sol += '<div class="sol-why">💡 각기둥의 모서리 = 밑면 2개(변 수 + 변 수) + 세로 모서리 변 수만큼 → <b>변 수 × 3</b>!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 세로 모서리 ' + n + '개를 빼먹으면 변 수 × 2 = ' + (2 * n) + '개가 되어 틀려요!</div>';
    sol += '<div class="sol-final">정답: ' + (3 * n) + '개</div>';
    var wrongs = [
      nW(2 * n, '개', '세로 모서리 ' + n + '개를 빼먹었어요 (꼭짓점 수 변 수 × 2과 같아요).', '밑면 모서리 ' + n + ' + ' + n + ' + 세로 모서리 ' + n + ' = ' + (3 * n) + '개!'),
      nW(n, '개', '밑면 한 개의 모서리만 셌어요.', '아래 ' + n + ' + 위 ' + n + ' + 세로 ' + n + ' = ' + (3 * n) + '개'),
      nW(n + 2, '개', '면의 수(변 수 + 2)와 헷갈렸어요.', '모서리는 면과 면이 만나는 선분: 3 × ' + n + ' = ' + (3 * n) + '개'),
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
    sol += '<div class="sol-why">💡 각뿔의 면 = 밑면 1개 + 옆면 변 수만큼 → <b>변 수 + 1</b>!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 밑면 1개를 빼먹고 옆면 ' + n + '개만 세면 틀려요!</div>';
    sol += '<div class="sol-final">정답: ' + (n + 1) + '개</div>';
    var wrongs = [
      nW(n, '개', '옆면 ' + n + '개만 세고 밑면 1개를 빼먹었어요.', '밑면 1개 + 옆면 ' + n + '개 = ' + (n + 1) + '개!'),
      nW(2 * n, '개', '모서리 수(변 수 × 2)와 헷갈렸어요.', '면은 밑면 1 + 옆면 ' + n + ' = ' + (n + 1) + '개'),
      nW(n + 2, '개', '각기둥의 공식(면 변 수 + 2)이에요. 각뿔은 밑면이 1개뿐!', '각뿔의 면 = 1 + ' + n + ' = ' + (n + 1) + '개'),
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
    sol += '<div class="sol-why">💡 각뿔의 모서리 = 밑면 변 수만큼 + 옆 모서리 변 수만큼 → <b>변 수 × 2</b>!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 변 수 × 3은 각기둥의 모서리 공식이에요. 각뿔은 옆 모서리만 변 수만큼이라서 변 수 × 2예요!</div>';
    sol += '<div class="sol-final">정답: ' + (2 * n) + '개</div>';
    var wrongs = [
      nW(3 * n, '개', '각기둥의 모서리 공식(변 수 × 3)을 썼어요.', '각뿔에는 세로 모서리가 없어요: 밑면 ' + n + ' + 옆 모서리 ' + n + ' = ' + (2 * n) + '개'),
      nW(n + 1, '개', '꼭짓점 수(변 수 + 1)와 헷갈렸어요.', '모서리는 선분이에요: 2 × ' + n + ' = ' + (2 * n) + '개'),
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
    sol += '<div class="sol-why">💡 각뿔의 꼭짓점 = 밑면 변 수만큼 + 꼭대기 1개 → <b>변 수 + 1</b>!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 꼭대기 꼭짓점 1개를 빼먹으면 변 수만큼이 되어 틀려요!</div>';
    sol += '<div class="sol-final">정답: ' + (n + 1) + '개</div>';
    var wrongs = [
      nW(n, '개', '꼭대기 꼭짓점 1개를 빼먹었어요.', '밑면 꼭짓점 ' + n + '개 + 꼭대기 1개 = ' + (n + 1) + '개!'),
      nW(2 * n, '개', '모서리 수(변 수 × 2)와 헷갈렸어요.', '꼭짓점은 밑면 ' + n + '개 + 꼭대기 1개 = ' + (n + 1) + '개'),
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
    sol += '<div class="sol-why">💡 각기둥의 면 = 밑면 2개 + 옆면 변 수만큼 → <b>변 수 + 2</b>!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 변 수 + 1은 각뿔의 면 공식이에요. 각기둥은 밑면이 2개라서 변 수 + 2!</div>';
    sol += '<div class="sol-final">정답: ' + (n + 2) + '개</div>';
    var wrongs = [
      nW(n + 1, '개', '각뿔의 면 공식(변 수 + 1)을 썼어요. 각기둥은 밑면이 2개!', '밑면 2개 + 옆면 ' + n + '개 = ' + (n + 2) + '개'),
      nW(2 * n, '개', '꼭짓점 수(변 수 × 2)와 헷갈렸어요.', '면은 밑면 2 + 옆면 ' + n + ' = ' + (n + 2) + '개'),
      nW(3 * n, '개', '모서리 수(변 수 × 3)와 헷갈렸어요.', '면은 밑면 2 + 옆면 ' + n + ' = ' + (n + 2) + '개'),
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
      if (what === 'faces') { ansN = n + 2; fTxt = '밑면 2개 + 옆면 ' + n + '개 = ' + (n + 2) + '개'; wOther = [n + 1, 2 * n, 3 * n]; wNote = ['각뿔의 면 공식(변 수 + 1)이에요', '꼭짓점 수(변 수 × 2)예요', '모서리 수(변 수 × 3)예요']; }
      else if (what === 'edges') { ansN = 3 * n; fTxt = '밑면 모서리 ' + n + ' + ' + n + ' + 세로 모서리 ' + n + ' = ' + (3 * n) + '개'; wOther = [2 * n, n + 2, n]; wNote = ['꼭짓점 수(변 수 × 2)예요', '면의 수(변 수 + 2)예요', '밑면 한 개의 모서리만 셌어요']; }
      else { ansN = 2 * n; fTxt = '위 밑면 ' + n + '개 + 아래 밑면 ' + n + '개 = ' + (2 * n) + '개'; wOther = [3 * n, n + 2, n]; wNote = ['모서리 수(변 수 × 3)예요', '면의 수(변 수 + 2)예요', '밑면 한 개만 셌어요']; }
    } else {
      if (what === 'faces') { ansN = n + 1; fTxt = '밑면 1개 + 옆면 ' + n + '개 = ' + (n + 1) + '개'; wOther = [n + 2, 2 * n, n]; wNote = ['각기둥의 면 공식(변 수 + 2)이에요', '모서리 수(변 수 × 2)예요', '옆면만 세고 밑면을 빼먹었어요']; }
      else if (what === 'edges') { ansN = 2 * n; fTxt = '밑면 모서리 ' + n + ' + 옆 모서리 ' + n + ' = ' + (2 * n) + '개'; wOther = [3 * n, n + 1, n]; wNote = ['각기둥의 모서리 공식(변 수 × 3)이에요', '꼭짓점 수(변 수 + 1)예요', '밑면 모서리만 셌어요']; }
      else { ansN = n + 1; fTxt = '밑면 꼭짓점 ' + n + '개 + 꼭대기 1개 = ' + (n + 1) + '개'; wOther = [n, 2 * n, n + 2]; wNote = ['꼭대기 꼭짓점을 빼먹었어요', '모서리 수(변 수 × 2)예요', '각기둥처럼 밑면이 2개라고 생각했어요']; }
    }
    var ans = nOpt(ansN, '개');
    var q = '<b>' + nm + '</b>의 ' + label + (label === '모서리' ? '는' : '은') + ' 모두 몇 개일까요?';
    var vis = kind === 'prism' ? prismSVG(n, { R: 42, H: 70, hl: what === 'faces' ? 'side' : what === 'edges' ? 'edge' : 'vertex' }) : pyramidSVG(n, { R: 46, H: 80, hl: what === 'faces' ? 'side' : what === 'edges' ? 'edge' : 'vertex' });
    var sol = solStep('① 밑면의 모양', nm + '의 밑면은 ' + polyName(n) + '형 → 변 수 = ' + n);
    sol += solStep('② 공식 대입', fTxt);
    sol += '<div class="sol-why">💡 각기둥: 면 변 수 + 2 · 모서리 변 수 × 3 · 꼭짓점 변 수 × 2 / 각뿔: 면 변 수 + 1 · 모서리 변 수 × 2 · 꼭짓점 변 수 + 1</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 각기둥과 각뿔의 공식을 바꿔 쓰지 않도록! ' + nm + josa(nm, '은/는') + ' ' + (kind === 'prism' ? '각기둥' : '각뿔') + '이에요.</div>';
    sol += '<div class="sol-final">정답: ' + ansN + '개</div>';
    var wrongs = [];
    for (var i = 0; i < wOther.length; i++) {
      if (wOther[i] === ansN) continue;
      wrongs.push(nW(wOther[i], '개', wNote[i] + '. ' + fTxt + '.', '변 수에 ' + n + '을 공식에 넣어요: ' + fTxt + '.'));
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
    var q = label + (label === '모서리' ? '가' : '이') + ' <b>' + cnt + '개</b>인 <b>' + (kind === 'prism' ? '각기둥' : '각뿔') + '</b>은 무엇일까요?';
    var correct = tOpt(nm, nm);
    var otherName = kind === 'prism' ? 'pyramid' : 'prism';
    var wrongs = [];
    var cand = [n - 1, n + 1, n + 2, n - 2].filter(function (x) { return x >= 3 && x <= 8 && x !== n; });
    for (var i = 0; i < cand.length && wrongs.length < 3; i++) {
      var m = cand[i];
      var wnm = shapeName(kind, m);
      wrongs.push(tW(wnm, wnm, wnm + '의 ' + label + (label === '모서리' ? '는' : '은') + ' ' + cntOf(kind, m, what) + '개예요. ' + cnt + '개가 되려면 ' + (kind === 'prism' ? (what === 'vertices' ? cnt + ' ÷ 2 = ' + n : what === 'edges' ? cnt + ' ÷ 3 = ' + n : cnt + ' − 2 = ' + n) : (what === 'edges' ? cnt + ' ÷ 2 = ' + n : cnt + ' − 1 = ' + n)) + ' → ' + nm + '!', '변 수를 구해 보세요: ' + nm + '의 ' + label + ' = ' + cnt + '개'));
    }
    if (wrongs.length < 3) {
      var om = shapeName(otherName, n);
      wrongs.push(tW(om, om, om + '의 ' + label + (label === '모서리' ? '는' : '은') + ' ' + cntOf(otherName, n, what) + '개예요.', (kind === 'prism' ? '각기둥' : '각뿔') + ' 문제예요! ' + nm));
    }
    var sol = solStep('① 공식을 세워요', (kind === 'prism'
      ? (what === 'vertices' ? '각기둥의 꼭짓점 = 변 수 × 2' : what === 'edges' ? '각기둥의 모서리 = 변 수 × 3' : '각기둥의 면 = 변 수 + 2')
      : (what === 'edges' ? '각뿔의 모서리 = 변 수 × 2' : what === 'vertices' ? '각뿔의 꼭짓점 = 변 수 + 1' : '각뿔의 면 = 변 수 + 1')) + ' = ' + cnt);
    var step2;
    if (kind === 'prism') step2 = what === 'vertices' ? '변 수 × 2 = ' + cnt + ' → 변 수 = ' + cnt + ' ÷ 2 = ' + n : what === 'edges' ? '변 수 × 3 = ' + cnt + ' → 변 수 = ' + cnt + ' ÷ 3 = ' + n : '변 수 + 2 = ' + cnt + ' → 변 수 = ' + cnt + ' − 2 = ' + n;
    else step2 = what === 'edges' ? '변 수 × 2 = ' + cnt + ' → 변 수 = ' + cnt + ' ÷ 2 = ' + n : '변 수 + 1 = ' + cnt + ' → 변 수 = ' + cnt + ' − 1 = ' + n;
    sol += solStep('② 변 수 구하기', step2);
    sol += solStep('③ 이름', '밑면이 ' + polyName(n) + '형 → <b>' + nm + '</b>');
    sol += '<div class="sol-why">💡 개수에서 변 수(밑면의 변의 수)를 먼저 구하면 도형의 이름을 알 수 있어요.</div>';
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
    var sol = solStep('① 면의 수', '각기둥의 면 = 변 수 + 2 = ' + n + ' + 2 = ' + (n + 2) + '개');
    sol += solStep('② 꼭짓점 수', '각기둥의 꼭짓점 = 변 수 × 2 = 2 × ' + n + ' = ' + (2 * n) + '개');
    sol += solStep('③ 더하기', (n + 2) + ' + ' + (2 * n) + ' = <b>' + ansN + '개</b> (변 수 × 3 + 2)');
    sol += '<div class="sol-why">💡 (변 수 + 2) + 변 수 × 2 = <b>변 수 × 3 + 2</b>! 변 수에 ' + n + '을 넣으면 ' + (3 * n + 2) + '예요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 변 수 × 2를 변 수로 세면 ' + (2 * n + 2) + '이 되고, 변 수 × 3(모서리 수)과 헷갈리면 ' + (3 * n) + '이 돼요!</div>';
    sol += '<div class="sol-final">정답: ' + ansN + '개</div>';
    var wrongs = [
      nW(3 * n, '개', '모서리 수(변 수 × 3)와 헷갈렸어요. 면의 수 + 꼭짓점 수 = (변 수 + 2) + 변 수 × 2!', (n + 2) + ' + ' + (2 * n) + ' = ' + ansN),
      nW(2 * n + 2, '개', '꼭짓점을 변 수만큼만 세서 (변 수 + 2) + 변 수 = 변 수 × 2 + 2가 되었어요.', '꼭짓점은 위·아래 밑면에 변 수만큼씩 → 변 수 × 2 = ' + (2 * n) + '개!'),
      nW(3 * n + 1, '개', '더할 때 하나를 덜 더했어요.', (n + 2) + ' + ' + (2 * n) + ' = ' + ansN),
      nW(4 * n + 2, '개', '꼭짓점을 변 수 × 2이 아니라 변 수 × 3으로 세었어요.', '꼭짓점은 변 수 × 2 = ' + (2 * n) + '개예요.')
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
      wrongs.push(tW(wnm, wnm, wnm + '의 모서리는 3 × ' + m + ' = ' + (3 * m) + '개예요. ' + E + '개가 아니에요.', '변 수 × 3 = ' + E + ' → 변 수 = ' + E + ' ÷ 3 = ' + n + ' → ' + nm));
    }
    wrongs.push(tW(polyName(n) + '뿔', polyName(n) + '뿔', polyName(n) + '뿔의 모서리는 2 × ' + n + ' = ' + (2 * n) + '개예요. 각기둥 공식 변 수 × 3을 써야 해요.', '각기둥의 모서리 = 변 수 × 3 = ' + E + ' → 변 수 = ' + n));
    var sol = solStep('① 공식 세우기', '각기둥의 모서리 = 변 수 × 3 → 변 수 × 3 = ' + E);
    sol += solStep('② 변 수 구하기', '변 수 = ' + E + ' ÷ 3 = ' + n);
    sol += solStep('③ 이름', '밑면이 ' + polyName(n) + '형 → <b>' + nm + '</b>');
    sol += '<div class="sol-why">💡 모서리 수에서 변 수를 구할 때는 각기둥이면 3으로 나눠요(각뿔이면 2로 나눠요).</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 변 수 × 3 = ' + E + '에서 변 수를 구할 때 나누기를 잊지 마세요!</div>';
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
    var sol = solStep('① 각기둥의 모서리', '변 수 × 3 = 3 × ' + n + ' = ' + (3 * n) + '개');
    sol += solStep('② 각뿔의 모서리', '변 수 × 2 = 2 × ' + n + ' = ' + (2 * n) + '개');
    sol += solStep('③ 빼기', (3 * n) + ' − ' + (2 * n) + ' = <b>' + n + '개</b> (변 수 × 3 − 변 수 × 2 = 변 수)');
    sol += '<div class="sol-why">💡 각기둥은 세로 모서리 변 수만큼 더 있어요. 그래서 모서리 수의 차는 변 수 × 3 − 변 수 × 2 = <b>변 수</b>만큼!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 면의 수 차이(각기둥은 밑면 2개, 각뿔은 1개라서 차이는 1)와 헷갈리지 마세요.</div>';
    sol += '<div class="sol-final">정답: ' + n + '개</div>';
    var wrongs = [
      nW(2 * n, '개', '각뿔의 모서리 수(변 수 × 2)를 그대로 답으로 썼어요.', (3 * n) + ' − ' + (2 * n) + ' = ' + n),
      nW(1, '개', '면의 수 차이(1)와 헷갈렸어요. 모서리 수 차이는 변 수 × 3 − 변 수 × 2 = 변 수!', (3 * n) + ' − ' + (2 * n) + ' = ' + n),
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
    var sol = solStep('① 면의 수로 변 수 찾기', '각기둥의 면 = 변 수 + 2 = ' + F + ' → 변 수 = ' + F + ' − 2 = ' + n);
    sol += solStep('② 밑면의 모양', '밑면은 ' + polyName(n) + '형 → ' + polyName(n) + '기둥');
    sol += solStep('③ 꼭짓점 수', '변 수 × 2 = 2 × ' + n + ' = <b>' + V + '개</b>');
    sol += '<div class="sol-why">💡 면의 수에서 바로 꼭짓점을 구하지 말고, 먼저 <b>변 수(밑면의 변의 수)</b>을 구해요: 변 수 = 면의 수 − 2.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 면의 수 ' + F + josa(F, '을/를') + ' 그대로 답으로 쓰면 안 돼요! 변 수 = ' + n + '을 먼저 구해 변 수 × 2를 계산해요.</div>';
    sol += '<div class="sol-final">정답: ' + V + '개</div>';
    var wrongs = [
      nW(F, '개', '면의 수 ' + F + josa(F, '을/를') + ' 그대로 답으로 썼어요.', '변 수 = ' + F + ' − 2 = ' + n + ' → 꼭짓점 = 변 수 × 2 = ' + V + '개'),
      nW(3 * n, '개', '모서리 수(변 수 × 3)를 구했어요.', '꼭짓점 = 변 수 × 2 = ' + V + '개예요.'),
      nW(n, '개', '밑면 한 개의 꼭짓점 수(변 수)만 셌어요.', '위·아래 밑면에 ' + n + '개씩 → 2 × ' + n + ' = ' + V + '개'),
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
    var q = '다음 전개도로 만든 입체도형의 <b>' + label + '</b>' + (label === '모서리' ? '는' : '은') + ' 모두 몇 개일까요?';
    var vis = kind === 'prism' ? netPrismSVG(n, { w: 32, h: 58 }) : netPyramidSVG(n, { w: 44, sl: 54 });
    vis += '<div class="s61-qbar-cap">' + (kind === 'prism' ? '옆면 직사각형 ' + n + '개 + 밑면 ' + polyName(n) + '형 2개' : '옆면 삼각형 ' + n + '개 + 밑면 ' + polyName(n) + '형 1개') + '</div>';
    var ans = nOpt(ansN, '개');
    var fTxt = kind === 'prism' ? (what === 'edges' ? '각기둥의 모서리 = 변 수 × 3 = 3 × ' + n + ' = ' + ansN + '개' : '각기둥의 꼭짓점 = 변 수 × 2 = 2 × ' + n + ' = ' + ansN + '개')
      : (what === 'edges' ? '각뿔의 모서리 = 변 수 × 2 = 2 × ' + n + ' = ' + ansN + '개' : '각뿔의 꼭짓점 = 변 수 + 1 = ' + n + ' + 1 = ' + ansN + '개');
    var sol = solStep('① 전개도에서 도형 알기', (kind === 'prism' ? '옆면이 직사각형 ' + n + '개, 밑면이 ' + polyName(n) + '형 2개 → ' : '옆면이 삼각형 ' + n + '개, 밑면이 ' + polyName(n) + '형 1개 → ') + '<b>' + nm + '</b>');
    sol += solStep('② 공식에 넣기', fTxt);
    sol += '<div class="sol-why">💡 전개도만 보고 각기둥/각뿔과 변 수를 알아낸 다음 공식에 넣어요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 옆면이 직사각형이면 각기둥(모서리 변 수 × 3), 삼각형이면 각뿔(모서리 변 수 × 2)이에요!</div>';
    sol += '<div class="sol-final">정답: ' + ansN + '개</div>';
    var otherWhat = what === 'edges' ? 'vertices' : 'edges';
    var wSameOther = kind === 'prism' ? (otherWhat === 'edges' ? 3 * n : 2 * n) : (otherWhat === 'edges' ? 2 * n : n + 1);
    var wKindOther = kind === 'prism' ? (what === 'edges' ? 2 * n : n + 1) : (what === 'edges' ? 3 * n : 2 * n);
    var wrongs = [
      nW(wSameOther, '개', label + (label === '모서리' ? '가' : '이') + ' 아니라 ' + (otherWhat === 'edges' ? '모서리' : '꼭짓점') + ' 수를 구했어요.', fTxt),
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
    sol += solStep('② 공식 세우기', '각기둥의 모서리 = 변 수 × 3 = 3 × ' + n);
    sol += solStep('③ 계산', '3 × ' + n + ' = <b>' + ansN + '개</b>');
    sol += '<div class="sol-why">💡 텐트 골조 막대 = 모서리! 밑면 모서리 ' + n + ' + ' + n + ' + 세로 막대 ' + n + ' = ' + ansN + '개예요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 세로 막대 ' + n + '개를 빼먹지 마세요! 변 수 × 2 = ' + (2 * n) + '개가 아니에요.</div>';
    sol += '<div class="sol-final">정답: ' + ansN + '개</div>';
    var wrongs = [
      nW(2 * n, '개', '세로 막대 ' + n + '개를 빼먹었어요.', '밑면 ' + n + ' × 2 + 세로 ' + n + ' = ' + ansN + '개'),
      nW(n, '개', '밑면 한 개의 막대만 셌어요.', '3 × ' + n + ' = ' + ansN + '개'),
      nW(n + 2, '개', '면의 수(변 수 + 2)를 구했어요. 막대는 면이 아니라 모서리!', '모서리 = 3 × ' + n + ' = ' + ansN + '개'),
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
    sol += solStep('② 공식 세우기', '각뿔의 꼭짓점 = 변 수 + 1');
    sol += solStep('③ 계산', n + ' + 1 = <b>' + ansN + '개</b> (밑면 ' + n + '개 + 꼭대기 1개)');
    sol += '<div class="sol-why">💡 각뿔의 꼭짓점 = 밑면 꼭짓점 변 수만큼 + 꼭대기 1개 = 변 수 + 1!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 꼭대기 꼭짓점 1개를 빼먹으면 ' + n + '개가 되어 틀려요.</div>';
    sol += '<div class="sol-final">정답: ' + ansN + '개</div>';
    var wrongs = [
      nW(n, '개', '꼭대기 꼭짓점 1개를 빼먹었어요.', '밑면 ' + n + '개 + 꼭대기 1개 = ' + ansN + '개'),
      nW(2 * n, '개', '모서리 수(변 수 × 2)를 구했어요. 공은 꼭짓점에 붙여요!', '꼭짓점 = ' + n + ' + 1 = ' + ansN + '개'),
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
    sol += solStep('② 공식 세우기', '각기둥의 면 = 변 수 + 2 (밑면 2장 + 옆면 ' + n + '장)');
    sol += solStep('③ 계산', '2 + ' + n + ' = <b>' + ansN + '장</b>');
    sol += '<div class="sol-why">💡 옆면의 개수 = 밑면의 변 수! 면의 수 = 밑면 2장 + 옆면 변 수만큼 = 변 수 + 2장.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 옆면 ' + n + '장만 세면 밑면 2장을 빼먹어요! 변 수 + 1은 각뿔의 면 수!</div>';
    sol += '<div class="sol-final">정답: ' + ansN + '장</div>';
    var wrongs = [
      nW(n, '장', '옆면 ' + n + '장만 세고 밑면 2장을 빼먹었어요.', '밑면 2장 + 옆면 ' + n + '장 = ' + ansN + '장'),
      nW(n + 1, '장', '각뿔의 면 공식(변 수 + 1)을 썼어요. 상자는 각기둥이라 밑면이 2장!', '밑면 2장 + 옆면 ' + n + '장 = ' + ansN + '장'),
      nW(3 * n, '장', '모서리 수(변 수 × 3)를 구했어요. 면은 ' + ansN + '장이에요.', '면 = 밑면 2 + 옆면 ' + n + ' = ' + ansN + '장'),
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
    sol += solStep('② 공식 세우기', '각뿔의 모서리 = 밑면 모서리 ' + n + '개 + 옆 모서리 ' + n + '개 = 변 수 × 2');
    sol += solStep('③ 계산', '2 × ' + n + ' = <b>' + ansN + '개</b>');
    sol += '<div class="sol-why">💡 각뿔의 모서리는 밑면 변 수만큼 + 꼭대기로 모이는 옆 모서리 변 수만큼 = 변 수 × 2!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 변 수 × 3은 각기둥의 모서리 공식이에요. 각뿔에는 세로 모서리가 없어요!</div>';
    sol += '<div class="sol-final">정답: ' + ansN + '개</div>';
    var wrongs = [
      nW(3 * n, '개', '각기둥의 모서리 공식(변 수 × 3)을 썼어요.', '각뿔 모서리 = 2 × ' + n + ' = ' + ansN + '개'),
      nW(n + 1, '개', '꼭짓점 수(변 수 + 1)를 구했어요. 막대는 모서리에!', '모서리 = 밑면 ' + n + ' + 옆 ' + n + ' = ' + ansN + '개'),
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
    sol += solStep('② 공식 세우기', '각기둥의 꼭짓점 = 변 수 × 2 (위 밑면 ' + n + '개 + 아래 밑면 ' + n + '개)');
    sol += solStep('③ 계산', '2 × ' + n + ' = <b>' + ansN + '장</b>');
    sol += '<div class="sol-why">💡 위·아래 밑면에 꼭짓점이 ' + n + '개씩 있어요. 변 수 × 2 = ' + ansN + '개!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 밑면 한 개만 세면 ' + n + '개가 되어 틀려요. 위·아래 두 밑면 모두 세요!</div>';
    sol += '<div class="sol-final">정답: ' + ansN + '장</div>';
    var wrongs = [
      nW(n, '장', '밑면 한 개의 꼭짓점만 셌어요.', '위 ' + n + ' + 아래 ' + n + ' = ' + ansN + '장'),
      nW(3 * n, '장', '모서리 수(변 수 × 3)를 구했어요.', '꼭짓점 = 2 × ' + n + ' = ' + ansN + '장'),
      nW(n + 2, '장', '면의 수(변 수 + 2)를 구했어요. 스티커는 꼭짓점에!', '꼭짓점 = 변 수 × 2 = ' + ansN + '장'),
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
     UNIT 4 — 비와 비율 (v5.9.2)
     루키(easy) · 프로(hard) · 레전드(deep) · 📝 문장제(story)
     ============================================================ */

  /* ---------- 4단원 공통 도우미 ---------- */
  function x4Opt(txt, why, tip) { return { h: String(txt), txt: String(txt), why: why || '', tip: tip || '' }; }
  function x4Pick3(correctTxt, cands) {
    var out = [], seen = {}; seen[String(correctTxt)] = 1;
    for (var i = 0; i < cands.length && out.length < 3; i++) {
      var c = cands[i]; if (!c) continue; var t = String(c.txt); if (seen[t]) continue; seen[t] = 1; out.push(c);
    }
    return out;
  }
  function x4Pct(p) { return (Math.round(p * 100) / 100) + '%'; }
  function x4Dec3(h, t) {
    /* 소수 셋째 자리까지 (정수 연산 → 오차 없음) */
    var q = Math.round(h * 1000 / t); var s = String(q); while (s.length < 4) s = '0' + s;
    return s.slice(0, s.length - 3) + '.' + s.slice(s.length - 3);
  }
  function x4BarVis(n, total, col, cap) {
    var x0 = 10, w = 300;
    var segW = Math.max(2, w * n / total);
    return '<svg class="r4-svg s52-svg" viewBox="0 0 320 62" role="img" aria-label="전체 ' + total + ' 중 ' + n + '">' +
      '<rect x="' + x0 + '" y="12" width="' + w + '" height="30" rx="8" fill="#fff" stroke="#475569" stroke-width="2.5"/>' +
      '<rect x="' + x0 + '" y="12" width="' + segW.toFixed(1) + '" height="30" rx="8" fill="' + (col || '#60a5fa') + '"/>' +
      '<text x="' + (x0 + w) + '" y="57" text-anchor="end" font-size="12" font-weight="800" fill="#64748b">전체 ' + total + ' · 색칠 ' + n + '</text></svg>';
  }

  /* ---------- 4-루키 ① : 두 양의 비를 : 로 나타내기 ---------- */
  function x4_ratioForm() {
    var PR = [['사과', '배', 3, 4], ['빨간 풍선', '파란 풍선', 2, 5], ['야구공', '배트', 4, 7], ['스트라이크', '볼', 5, 6], ['남학생', '여학생', 3, 8], ['안타', '아웃', 7, 4]];
    var pr = pick(PR), a = pr[0], b = pr[1], na = pr[2], nb = pr[3];
    var ansT = na + ' : ' + nb;
    var q = '<b>' + a + ' ' + na + '개</b>와 <b>' + b + ' ' + nb + '개</b>가 있어요. ' + a + '와 ' + b + '의 비를 기호 <b>:</b>로 나타내면? <span class="s61-optcut">(' + a + ' : ' + b + ' 순서로)</span>';
    var correct = sOpt(ansT);
    var wrongs = x4Pick3(ansT, [
      x4Opt(nb + ' : ' + na, a + '와 ' + b + '의 차례가 바뀌었어요.', a + '가 앞, ' + b + '가 뒤! ' + na + ' : ' + nb + '예요.'),
      x4Opt(na + ' : ' + (na + nb), '뒤에 ' + b + '의 개수 대신 두 수를 더한 수를 썼어요.', b + '의 개수 ' + nb + '를 그대로 뒤에 써요.'),
      x4Opt(nb + ' : ' + (na + nb), '차례도 바뀌고 뒤 수도 더한 수를 썼어요.', na + ' : ' + nb + '처럼 ‘' + a + ' : ' + b + '’ 차례로!'),
      x4Opt(na + ' × ' + nb, '비는 곱셈이 아니라 ‘:’ 기호로 나타내요.', na + ' : ' + nb)
    ]);
    var sol = solStep('① 차례 정하기', '먼저 ' + a + ' ' + na + '개, 그다음 ' + b + ' ' + nb + '개');
    sol += solStep('② 기호 : 로 나타내기', na + ' : ' + nb);
    sol += '<div class="sol-why">💡 비는 두 수의 차례를 정해 ‘:’로 나타내요.</div><div class="sol-trap">🚨 ' + a + '가 앞, ' + b + '가 뒤예요. 차례를 바꾸면 다른 비가 돼요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    var vis = '<svg class="r4-svg s52-svg" viewBox="0 0 300 66" role="img" aria-label="비 나타내기"><text x="20" y="30" font-size="18" font-weight="900" fill="#1d4ed8">' + a + ' ' + na + '개</text><text x="140" y="36" font-size="28" font-weight="900" fill="#c2410c">:</text><text x="176" y="30" font-size="18" font-weight="900" fill="#7c3aed">' + b + ' ' + nb + '개</text></svg>';
    return mkQ(4, q, correct, wrongs, sol, vis, { kind: 'x4_ratioForm', na: na, nb: nb, a: a, b: b });
  }

  /* ---------- 4-루키 ② : 비 읽기 ---------- */
  function x4_readRatio() {
    var pairs = [[7, 5], [3, 8], [6, 2], [9, 4], [5, 11], [10, 7], [8, 3], [4, 9]];
    var p = pick(pairs), a = p[0], b = p[1];
    var ansT = a + ' 대 ' + b;
    var q = '<b>' + a + ' : ' + b + '</b>를 바르게 읽은 것은?';
    var correct = sOpt(ansT);
    var wrongs = x4Pick3(ansT, [
      x4Opt(b + ' 대 ' + a, '앞의 수와 뒤의 수를 바꿔 읽었어요.', '‘:’는 ‘대’라고 읽고, 앞의 수부터 읽어요: ' + a + ' 대 ' + b),
      x4Opt(a + ' 빼기 ' + b, '‘:’를 빼기로 읽으면 안 돼요.', '‘:’는 ‘대’라고 읽어요!'),
      x4Opt(a + ' 곱하기 ' + b, '‘:’를 곱하기로 읽으면 안 돼요.', '‘:’는 ‘대’라고 읽어요!'),
      x4Opt(a + ' 나누기 ' + b, '‘:’는 나눗셈 기호 ÷와 달라요.', '비는 ‘' + a + ' 대 ' + b + '’라고 읽어요.')
    ]);
    var sol = solStep('① 앞의 수 읽기', a + '부터 읽어요.');
    sol += solStep('② ‘:’ 읽기', '‘:’는 ‘대’라고 읽어요.');
    sol += solStep('③ 이어 읽기', a + ' 대 ' + b);
    sol += '<div class="sol-why">💡 a : b는 ‘a 대 b’라고 읽어요.</div><div class="sol-trap">🚨 ‘:’를 ÷나 ×로 읽지 않아요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, '', { kind: 'x4_readRatio', a: a, b: b });
  }

  /* ---------- 4-루키 ③ : 비를 비율(분수)로 ---------- */
  function x4_ratioToRateFrac() {
    var FR = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [1, 5], [3, 7], [2, 7], [5, 8], [3, 8], [5, 6], [1, 6]];
    var f = pick(FR), a = f[0], b = f[1];
    var ans = fOpt(a, b);
    var q = '비 <b>' + a + ' : ' + b + '</b>의 비율을 분수로 나타내면?';
    var wrongs = [
      fW(b, a, '기준량과 비교하는 양의 자리를 바꿨어요.', '비율 = (비교하는 양) ÷ (기준량) = ' + a + ' ÷ ' + b + ' = ' + a + '/' + b),
      fW(a, a + b, '두 수를 더한 수를 분모로 썼어요.', '분모는 ‘:’ 뒤의 기준량 ' + b + '예요.'),
      fW(a + b, b, '두 수를 더한 수를 분자로 썼어요.', '분자는 ‘:’ 앞의 비교하는 양 ' + a + '예요.'),
      fW(a + 1, b, '분자를 하나 더 크게 썼어요.', a + ' ÷ ' + b + ' = ' + a + '/' + b)
    ];
    var sol = solStep('① 기준량 찾기', '‘:’의 뒤에 있는 ' + b + '가 기준량이에요.');
    sol += solStep('② 비율 구하기', '(비교하는 양) ÷ (기준량) = ' + a + ' ÷ ' + b + ' = ' + fracHTML(a, b));
    sol += '<div class="sol-why">💡 비율 = (비교하는 양) ÷ (기준량)! 비 ' + a + ' : ' + b + '에서 ‘:’ 뒤의 ' + b + '로 나눠요.</div><div class="sol-trap">🚨 ' + b + ' ÷ ' + a + '처럼 거꾸로 나누면 안 돼요!</div><div class="sol-final">정답: ' + ans.h + '</div>';
    return mkQ(4, q, ans, wrongs, sol, '', { kind: 'x4_ratioToRateFrac', a: a, b: b });
  }

  /* ---------- 4-루키 ④ : 소수 비율 → 백분율 ---------- */
  function x4_rateToPercentInt() {
    var L = [['0.6', 60], ['0.25', 25], ['0.75', 75], ['0.4', 40], ['0.3', 30], ['0.8', 80], ['0.15', 15], ['0.05', 5], ['0.12', 12], ['0.35', 35], ['0.9', 90], ['0.02', 2], ['0.5', 50], ['0.07', 7]];
    var it = pick(L), dTxt = it[0], pct = it[1];
    var ansT = pct + '%';
    var q = '비율 <b>' + dTxt + '</b>을 백분율로 나타내면?';
    var correct = sOpt(ansT);
    var wrongs = x4Pick3(ansT, [
      x4Opt((pct / 10) + '%', '100을 곱할 때 자리를 하나 덜 옮겼어요.', '0.' + dTxt.split('.')[1] + ' → ' + dTxt + ' × 100 = ' + pct + '%'),
      x4Opt(dTxt + '%', '0.1을 곱한 것과 같아요. 백분율은 비율에 100을 곱해요.', dTxt + ' × 100 = ' + pct + ' (%)'),
      x4Opt((pct * 10) + '%', '100을 곱할 때 자리를 하나 더 옮겼어요.', dTxt + ' × 100 = ' + pct + ' (%)'),
      x4Opt(Math.round(pct / 2 * 10) / 10 + '%', '비율을 반으로 줄여 버렸어요.', dTxt + ' × 100 = ' + pct + ' (%)')
    ]);
    var sol = solStep('① 백분율 구하기', '비율에 100을 곱하고 %를 붙여요.');
    sol += solStep('② 계산', dTxt + ' × 100 = ' + pct + ' → ' + pct + '%');
    sol += '<div class="sol-why">💡 비율 1은 100%, 0.01은 1%! 비율을 %로 바꾸려면 100을 곱해요.</div><div class="sol-trap">🚨 100을 곱할 때 소수점을 오른쪽으로 두 칸 옮겨요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    var vis = x4BarVis(pct, 100, '#fb923c', pct + '%');
    return mkQ(4, q, correct, wrongs, sol, vis, { kind: 'x4_rateToPercentInt', dTxt: dTxt, pct: pct });
  }

  /* ---------- 4-루키 ⑤ : 분수 비율 → 백분율 ---------- */
  function x4_fracToPercent() {
    var L = [[1, 2, 50], [1, 4, 25], [3, 4, 75], [1, 5, 20], [2, 5, 40], [3, 5, 60], [4, 5, 80], [1, 10, 10], [3, 10, 30], [7, 10, 70], [9, 10, 90], [1, 20, 5], [1, 25, 4], [3, 25, 12], [7, 20, 35], [3, 20, 15]];
    var it = pick(L), a = it[0], b = it[1], pct = it[2];
    var ansT = pct + '%';
    var q = '비율 ' + fracHTML(a, b) + '을 백분율로 나타내면?';
    var correct = sOpt(ansT);
    var wrongs = x4Pick3(ansT, [
      x4Opt((pct / 10) + '%', '100을 곱할 때 자리를 하나 덜 옮겼어요.', fracHTML(a, b) + ' = ' + (a / b) + ' → × 100 = ' + pct + '%'),
      x4Opt((pct * 10) + '%', '100을 곱할 때 자리를 하나 더 옮겼어요.', fracHTML(a, b) + ' → ' + a + ' ÷ ' + b + ' × 100 = ' + pct + '%'),
      x4Opt(a + '%', '분자만 그대로 %로 썼어요.', '(비교하는 양) ÷ (기준량) × 100 = ' + a + ' ÷ ' + b + ' × 100 = ' + pct + '%'),
      x4Opt((100 - pct) + '%', '100에서 뺀 수를 썼어요.', fracHTML(a, b) + ' → ' + a + ' ÷ ' + b + ' = ' + (a / b) + ' → × 100 = ' + pct + '%')
    ]);
    var sol = solStep('① 분수 → 소수', a + ' ÷ ' + b + ' = ' + (a / b));
    sol += solStep('② 소수 → 백분율', (a / b) + ' × 100 = ' + pct + ' → ' + pct + '%');
    sol += '<div class="sol-why">💡 분수 비율을 %로 바꾸려면 (분자 ÷ 분모) × 100을 해요.</div><div class="sol-trap">🚨 분모 ' + b + '을 %로 쓰면 안 돼요! 100을 곱해야 해요.</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, '', { kind: 'x4_fracToPercent', a: a, b: b, pct: pct });
  }

  /* ---------- 4-루키 ⑥ : 비를 가장 간단한 자연수의 비로 ---------- */
  function x4_simplifyRatio() {
    var BASE = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [3, 7], [4, 7], [5, 6], [2, 7], [5, 8], [3, 8]];
    var bs = pick(BASE), k = pick([2, 3, 4, 5, 6, 7, 8, 9]);
    var a = bs[0] * k, b = bs[1] * k, sa = bs[0], sb = bs[1];
    var ansT = sa + ' : ' + sb;
    var q = '<b>' + a + ' : ' + b + '</b>를 가장 간단한 자연수의 비로 나타내면?';
    var correct = sOpt(ansT);
    var wrongs = x4Pick3(ansT, [
      x4Opt(sa + ' : ' + b, '앞의 수만 ' + k + josa(k, '으로/로') + ' 나눴어요.', '두 수를 모두 ' + k + josa(k, '으로/로') + ' 나눠야 해요: ' + a + '÷' + k + '=' + sa + ', ' + b + '÷' + k + '=' + sb),
      x4Opt(sb + ' : ' + sa, '차례를 바꿨어요.', '나누기만 하고 차례는 그대로! ' + sa + ' : ' + sb),
      x4Opt(a + ' : ' + b, '아직 ' + k + josa(k, '으로/로') + ' 나눌 수 있어요.', '두 수의 공약수 ' + k + josa(k, '으로/로') + ' 나눠요.'),
      x4Opt((sa + 1) + ' : ' + sb, '앞의 수를 하나 더 크게 썼어요.', a + ' ÷ ' + k + ' = ' + sa + '예요.')
    ]);
    var sol = solStep('① 공약수 찾기', a + '와 ' + b + '의 공약수 ' + k);
    sol += solStep('② 두 수를 모두 나누기', a + ' ÷ ' + k + ' = ' + sa + ', ' + b + ' ÷ ' + k + ' = ' + sb);
    sol += solStep('③ 가장 간단한 비', sa + ' : ' + sb + ' (더 이상 같은 수로 나눌 수 없어요!)');
    sol += '<div class="sol-why">💡 가장 간단한 자연수의 비 = 앞·뒤 두 수를 최대공약수로 나눈 비!</div><div class="sol-trap">🚨 한쪽 수만 나누면 비율이 달라져요. 두 수를 꼭 같이 나눠요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, '', { kind: 'x4_simplifyRatio', a: a, b: b, sa: sa, sb: sb, k: k });
  }

  /* ---------- 4-루키 ⑦ : 백분율의 뜻 ---------- */
  function x4_percentMeaning() {
    var P = pick([10, 20, 25, 30, 40, 50, 60, 75, 80]);
    var ansT = '전체를 100으로 보았을 때 그중 ' + P + '만큼의 비율';
    var q = '<b>' + P + '%</b>의 뜻으로 가장 알맞은 것은?';
    var correct = sOpt(ansT);
    var wrongs = x4Pick3(ansT, [
      x4Opt('전체 ' + P + '개 가운데 1개만큼의 비율', '‘' + P + '개 중 1개’가 아니라 ‘100 중 ' + P + '’예요.', '% 기호는 언제나 전체를 100으로 놓고 비교해요.'),
      x4Opt('전체를 ' + P + '으로 보았을 때 100만큼의 비율', '전체와 그 안의 수가 바뀌었어요.', '100% = 전체! ' + P + '% = 전체를 100으로 봤을 때 ' + P + '만큼'),
      x4Opt(P + '을 1로 보고 비교한 비율', '%는 ‘1’이 아니라 ‘100’을 기준으로 해요.', '백분율은 전체를 100으로 놓은 비율이에요.'),
      x4Opt('전체를 1000으로 보았을 때 그중 ' + P + '만큼의 비율', '1000이 아니라 100이 기준이에요.', '백(百)분율 — ‘100’이 기준!')
    ]);
    var sol = solStep('① 백분율의 뜻', '전체를 100으로 보았을 때의 비율!');
    sol += solStep('② ' + P + '% 읽기', '전체(100) 중 ' + P + '만큼 → ' + P + '%');
    sol += '<div class="sol-why">💡 %는 ‘100분의 몇’을 뜻해요. ' + P + '% = ' + fracHTML(P, 100) + ' = ' + (P / 100) + '</div><div class="sol-trap">🚨 ' + P + '%를 ‘' + P + '개 중 1개’로 헷갈리지 마세요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, x4BarVis(P, 100, '#fb923c', P + '%'), { kind: 'x4_percentMeaning', P: P });
  }

  /* ---------- 4-루키 ⑧ : 몇 칸 중 몇 칸 → 백분율 ---------- */
  function x4_rateFracOfTotal() {
    var L = [[10, 3], [10, 7], [20, 5], [20, 15], [25, 10], [25, 20], [50, 15], [50, 30], [50, 45], [100, 42], [100, 65], [100, 8], [40, 10], [40, 30], [80, 20]];
    var it = pick(L), total = it[0], n = it[1], pct = n * 100 / total;
    var ansT = pct + '%';
    var q = '전체 <b>' + total + '칸</b> 중 <b>' + n + '칸</b>을 색칠했어요. 색칠한 부분은 전체의 몇 %일까요?';
    var correct = sOpt(ansT);
    var wrongs = x4Pick3(ansT, [
      x4Opt(n + '%', '색칠한 칸 수를 그대로 %로 썼어요.', '비율 = ' + n + ' ÷ ' + total + ' → 100을 곱해요.'),
      x4Opt((100 - pct) + '%', '색칠하지 않은 부분의 비율을 구했어요.', '색칠한 부분: ' + n + ' ÷ ' + total + ' × 100 = ' + pct + '%'),
      x4Opt((pct * 10) + '%', '100을 곱할 때 자리를 하나 더 옮겼어요.', n + ' ÷ ' + total + ' = ' + (n / total) + ' → ' + pct + '%'),
      x4Opt((pct / 10) + '%', '100을 곱할 때 자리를 하나 덜 옮겼어요.', n + ' ÷ ' + total + ' = ' + (n / total) + ' → ' + pct + '%')
    ]);
    var sol = solStep('① 비율 구하기', '색칠한 칸 ÷ 전체 칸 = ' + n + ' ÷ ' + total + ' = ' + (n / total));
    sol += solStep('② 백분율로', (n / total) + ' × 100 = ' + pct + ' → ' + pct + '%');
    sol += '<div class="sol-why">💡 백분율 = (비교하는 양) ÷ (기준량) × 100!</div><div class="sol-trap">🚨 칸 수 ' + n + '을 그대로 %로 쓰면 안 돼요.</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, x4BarVis(n, total, '#60a5fa', n + '칸'), { kind: 'x4_rateFracOfTotal', total: total, n: n, pct: pct });
  }

  /* ---------- 4-프로 ① : 전체의 몇 % 구하기 ---------- */
  function x4_percentOfNum() {
    var A = pick([10000, 20000, 30000, 40000, 50000, 15000, 25000, 60000, 80000]);
    var P = pick([5, 10, 15, 20, 25, 30, 40, 50]);
    var ans = A * P / 100;
    var ansT = comma(ans) + '원';
    var q = '<b>' + comma(A) + '원</b>의 <b>' + P + '%</b>는 얼마일까요?';
    var correct = nOpt(ans, '원');
    var wrongs = [
      nW(A * (100 - P) / 100, '원', '100−' + P + '를 곱해서 ‘' + P + '%’가 아니라 남는 양을 구했어요.', comma(A) + ' × ' + P + ' ÷ 100 = ' + comma(ans) + '원'),
      nW(Math.round(A * P / 1000), '원', '100으로 나눌 때 자리를 하나 더 옮겼어요.', comma(A) + ' × ' + P + '/100 = ' + comma(ans) + '원'),
      nW(Math.round(A * P / 10), '원', '100으로 나눠야 하는데 10으로만 나눴어요.', '100으로 나눠야 해요: ' + comma(A) + ' × ' + P + ' ÷ 100'),
      nW(A - P, '원', '퍼센트를 금액에서 그대로 빼 버렸어요.', comma(A) + ' × ' + P + '/100 = ' + comma(ans) + '원')
    ];
    var sol = solStep('① %를 분수로', P + '% = ' + fracHTML(P, 100));
    sol += solStep('② 곱하기', comma(A) + ' × ' + fracHTML(P, 100) + ' = ' + comma(ans) + '원');
    sol += '<div class="sol-why">💡 (기준량)의 몇 % = (기준량) × (백분율) = ' + comma(A) + ' × ' + P + '/100</div><div class="sol-trap">🚨 ‘%’는 100으로 나누라는 뜻이에요. ' + P + '를 그대로 빼지 않아요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    var vis = x4BarVis(P, 100, '#34d399', P + '%');
    return mkQ(4, q, correct, wrongs, sol, vis, { kind: 'x4_percentOfNum', A: A, P: P, ans: ans });
  }

  /* ---------- 4-프로 ② : 할인한 가격 ---------- */
  function x4_salePrice() {
    var A = pick([10000, 12000, 15000, 20000, 25000, 30000, 40000, 50000]);
    var P = pick([10, 20, 25, 30, 40, 50, 15]);
    var sale = A * (100 - P) / 100, disc = A * P / 100;
    var ansT = comma(sale) + '원';
    var q = '정가가 <b>' + comma(A) + '원</b>인 물건을 <b>' + P + '% 할인</b>해서 팔아요. 낼 돈은 얼마일까요?';
    var correct = nOpt(sale, '원');
    var wrongs = [
      nW(disc, '원', '할인 금액만 구했어요. 낼 돈이 아니에요.', '낼 돈 = 정가 − 할인 금액 = ' + comma(A) + ' − ' + comma(disc) + ' = ' + comma(sale) + '원 (정가의 ' + (100 - P) + '%)'),
      nW(A * (100 + P) / 100, '원', '할인인데 %를 더해서 값을 올렸어요.', '할인은 정가의 (100−' + P + ')%, 즉 ' + (100 - P) + '%만 내요.'),
      nW(A - P, '원', '정가에서 ' + P + '를 그대로 뺐어요. ' + P + '는 %지 원이 아니에요.', '할인 금액 = ' + comma(A) + ' × ' + P + '/100 = ' + comma(disc) + '원'),
      nW(sale + P, '원', '할인금액 계산에 % 숫자를 그대로 더했어요.', '낼 돈 = ' + comma(A) + ' × ' + (100 - P) + '/100 = ' + comma(sale) + '원')
    ];
    var sol = solStep('① 할인 금액', comma(A) + ' × ' + P + '/100 = ' + comma(disc) + '원');
    sol += solStep('② 낼 돈', '정가 − 할인 금액 = ' + comma(A) + ' − ' + comma(disc) + ' = ' + comma(sale) + '원');
    sol += solStep('③ 다른 방법', P + '% 할인 = ' + (100 - P) + '%만 내요 → ' + comma(A) + ' × ' + (100 - P) + '/100 = ' + comma(sale) + '원');
    sol += '<div class="sol-why">💡 ' + P + '% 할인하면 정가의 <b>' + (100 - P) + '%</b>만 내면 돼요!</div><div class="sol-trap">🚨 할인 금액(' + comma(disc) + '원)과 낼 돈(' + comma(sale) + '원)을 바꿔 쓰지 마세요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, x4BarVis(100 - P, 100, '#34d399', (100 - P) + '% 지불'), { kind: 'x4_salePrice', A: A, P: P, sale: sale, disc: disc });
  }

  /* ---------- 4-프로 ③ : 전체의 몇 %인지 구하기 ---------- */
  function x4_findPercent() {
    var CASES = [[20, 5], [20, 8], [25, 10], [25, 5], [40, 12], [40, 10], [40, 30], [50, 15], [50, 20], [50, 35], [80, 20], [80, 60], [100, 45], [100, 8], [200, 50], [200, 130], [200, 30]];
    var cs = pick(CASES), T = cs[0], n = cs[1], pct = n * 100 / T;
    var WHO = pick(['안경을 쓴 학생', '야구를 좋아하는 학생', '버스를 타고 오는 학생', '독서를 좋아하는 학생', '수영을 배우는 학생']);
    var ansT = pct + '%';
    var q = '전체 <b>' + T + '명</b> 중 <b>' + n + '명</b>이 ' + WHO + '이에요. ' + WHO + '은(는) 전체의 몇 %일까요?';
    var correct = sOpt(ansT);
    var wrongs = x4Pick3(ansT, [
      x4Opt(n + '%', '학생 수를 그대로 %로 썼어요.', n + ' ÷ ' + T + ' × 100 = ' + pct + '%'),
      x4Opt((100 - pct) + '%', '나머지 학생들의 비율을 구했어요.', '구하는 쪽: ' + n + ' ÷ ' + T + ' × 100 = ' + pct + '%'),
      x4Opt((pct * 10) + '%', '100을 곱할 때 자리를 하나 더 옮겼어요.', n + ' ÷ ' + T + ' = ' + (n / T) + ' → × 100 = ' + pct + '%'),
      x4Opt((T - n) + '%', '나머지 학생 수를 그대로 %로 썼어요.', n + ' ÷ ' + T + ' × 100 = ' + pct + '%'),
      x4Opt((pct / 10) + '%', '100을 곱할 때 자리를 하나 덜 옮겼어요.', n + ' ÷ ' + T + ' × 100 = ' + pct + '%'),
      x4Opt((pct + 10) + '%', '뺄셈을 잘못했어요.', n + ' ÷ ' + T + ' × 100 = ' + pct + '%')
    ]);
    var sol = solStep('① 비율 구하기', n + ' ÷ ' + T + ' = ' + (n / T));
    sol += solStep('② 백분율로', (n / T) + ' × 100 = ' + pct + ' → ' + pct + '%');
    sol += '<div class="sol-why">💡 (비교하는 학생 수) ÷ (전체 학생 수) × 100 = 백분율!</div><div class="sol-trap">🚨 기준량은 ‘전체 ' + T + '명’이에요. ' + n + '으로 나누면 안 돼요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, x4BarVis(n, T, '#60a5fa', n + '명'), { kind: 'x4_findPercent', T: T, n: n, pct: pct });
  }

  /* ---------- 4-프로 ④ : 기준량(어떤 수) 구하기 ---------- */
  function x4_findBase() {
    var P = pick([5, 10, 20, 25, 40, 50]);
    var base = pick([40, 60, 80, 100, 120, 160, 200, 300, 400, 500, 1000].filter(function (v) { return v * P % 100 === 0 && v * P / 100 >= 2; }));
    var N = base * P / 100;
    if (N === base || N < 2) { P = 25; base = 80; N = 20; }
    var ansT = comma(base);
    var q = '어떤 수의 <b>' + P + '%</b>가 <b>' + comma(N) + '</b>일 때, 어떤 수는 얼마일까요?';
    var correct = nOpt(base);
    var wrongs = [
      nW(Math.round(N * P / 100), '', '100을 나눠야 하는데 ' + P + '를 또 곱했어요.', '어떤 수 = ' + comma(N) + ' ÷ ' + P + ' × 100 = ' + comma(base)),
      nW(N + P, '', '%를 그대로 더했어요.', '어떤 수 × ' + P + '/100 = ' + comma(N) + ' → 어떤 수 = ' + comma(N) + ' × 100 ÷ ' + P),
      nW(Math.round(N * 100 / (100 - P)), '', '100−' + P + '로 나눴어요.', '어떤 수 = ' + comma(N) + ' × 100 ÷ ' + P + ' = ' + comma(base)),
      nW(N, '', '어떤 수가 아니라 그 %의 값을 그대로 썼어요.', '어떤 수는 ' + comma(N) + '보다 커야 해요: ' + comma(N) + ' ÷ ' + P + '/100'),
      nW(Math.round(N * (100 + P) / 100), '', '100 대신 (100+' + P + ')를 곱했어요.', '어떤 수 = ' + comma(N) + ' × 100 ÷ ' + P + ' = ' + comma(base)),
      nW(N * 2, '', '두 배로 잡았어요.', '어떤 수 = ' + comma(N) + ' × 100 ÷ ' + P + ' = ' + comma(base)),
      nW(N + 100, '', '100을 더했어요.', '어떤 수 = ' + comma(N) + ' × 100 ÷ ' + P + ' = ' + comma(base))
    ];
    var sol = solStep('① 식 세우기', '어떤 수 × ' + P + '/100 = ' + comma(N));
    sol += solStep('② 어떤 수 구하기', '어떤 수 = ' + comma(N) + ' ÷ ' + P + '/100 = ' + comma(N) + ' × 100 ÷ ' + P + ' = ' + comma(base));
    sol += solStep('③ 확인', comma(base) + ' × ' + P + '/100 = ' + comma(N) + ' ✓');
    sol += '<div class="sol-why">💡 (어떤 수)의 몇 %가 N일 때 → 어떤 수 = N ÷ (몇 %)!</div><div class="sol-trap">🚨 ' + comma(N) + '에 ' + P + '/100을 곱하면 더 작아져요. 나눠야 해요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, '', { kind: 'x4_findBase', base: base, P: P, N: N });
  }

  /* ---------- 4-프로 ⑤ : 두 비의 비율 비교 ---------- */
  function x4_compareRatio() {
    var PAIRS = [[[2, 3], [3, 5], 1], [[1, 2], [2, 5], 1], [[3, 4], [4, 5], 2], [[2, 5], [1, 3], 1], [[5, 6], [7, 8], 2], [[3, 5], [5, 8], 2], [[4, 7], [1, 2], 1], [[2, 3], [5, 7], 2], [[5, 8], [3, 5], 1], [[7, 10], [2, 3], 1], [[3, 8], [1, 3], 1], [[4, 9], [2, 5], 1]];
    var pr = pick(PAIRS), A = pr[0], B = pr[1], which = pr[2];
    var aT = A[0] + ' : ' + A[1], bT = B[0] + ' : ' + B[1];
    var ansT = which === 1 ? aT : bT, otherT = which === 1 ? bT : aT;
    var q = '두 비 <b>' + aT + '</b>와 <b>' + bT + '</b> 중 비율이 <b>더 큰</b> 비는?';
    var correct = sOpt(ansT);
    var wrongs = x4Pick3(ansT, [
      x4Opt(otherT, '비율을 계산해 보면 반대예요.', aT + ' = ' + (A[0] / A[1]).toFixed(3) + ', ' + bT + ' = ' + (B[0] / B[1]).toFixed(3) + ' → 더 큰 쪽은 ' + ansT),
      x4Opt('두 비율이 같다', '두 비율은 서로 달라요.', aT + ' = ' + (A[0] / A[1]).toFixed(3) + ', ' + bT + ' = ' + (B[0] / B[1]).toFixed(3)),
      x4Opt('구할 수 없다', '각 비를 비율(분수)로 바꾸면 비교할 수 있어요.', '비의 앞 수 ÷ 뒤 수로 비율을 구해 비교해요.')
    ]);
    var sol = solStep('① ' + aT + '의 비율', A[0] + ' ÷ ' + A[1] + ' = ' + (A[0] / A[1]).toFixed(3) + '…');
    sol += solStep('② ' + bT + '의 비율', B[0] + ' ÷ ' + B[1] + ' = ' + (B[0] / B[1]).toFixed(3) + '…');
    sol += solStep('③ 비교', '비율이 더 큰 비는 ' + ansT);
    sol += '<div class="sol-why">💡 비는 비율(앞 수 ÷ 뒤 수)로 바꿔야 크기를 비교할 수 있어요!</div><div class="sol-trap">🚨 앞의 수가 더 크다고 비율이 큰 게 아니에요! 예: 5 : 6(0.833) < 7 : 8(0.875)</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, '', { kind: 'x4_compareRatio', aT: aT, bT: bT, ansT: ansT });
  }

  /* ---------- 4-프로 ⑥ : 비율이 같은 비 찾기 ---------- */
  function x4_equivRatio() {
    var BASE = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [3, 7], [4, 5], [2, 7]];
    var bs = pick(BASE), a = bs[0], b = bs[1];
    var k = pick([2, 3, 4, 5, 6]), m = pick([2, 3, 4, 5, 6, 7].filter(function (x) { return x !== k; }));
    var A = a * k, B = b * k;
    var ansT = (a * m) + ' : ' + (b * m);
    var q = '<b>' + A + ' : ' + B + '</b>와 비율이 <b>같은</b> 비는?';
    var correct = sOpt(ansT);
    var wrongs = x4Pick3(ansT, [
      x4Opt((b * m) + ' : ' + (a * m), '앞뒤를 바꿨어요. 비율이 ' + (b / a === 1 ? 1 : '다르게') + ' 돼요.', '같은 수를 곱한 ' + (a * m) + ' : ' + (b * m) + '여야 비율이 같아요.'),
      x4Opt((A + 1) + ' : ' + (B + 1), '앞뒤에 1을 더하면 비율이 달라져요.', '비율이 같으려면 두 수에 같은 수를 곱해야 해요.'),
      x4Opt((A + a) + ' : ' + (B + b + 1), '뒤의 수가 하나 더 커서 비율이 달라졌어요.', A + ' : ' + B + ' = ' + a + ' : ' + b + ' → 뒤 수를 ' + b + '씩 더한 ' + (A + a) + ' : ' + (B + b) + '가 답!'),
      x4Opt((a * k + 1) + ' : ' + (b * k + 1), '앞뒤에 1을 더했어요.', '같은 수 ' + m + josa(m, '을/를') + ' 곱해요.')
    ]);
    var sol = solStep('① ' + A + ' : ' + B + ' 간단히 하기', A + ' ÷ ' + k + ' : ' + B + ' ÷ ' + k + ' = ' + a + ' : ' + b);
    sol += solStep('② 같은 비율 찾기', a + ' : ' + b + '에 같은 수를 곱하면 비율이 그대로! → ' + a + '×' + m + ' : ' + b + '×' + m + ' = ' + ansT);
    sol += '<div class="sol-why">💡 비의 앞뒤 두 수에 같은 수를 곱하거나 나누면 비율이 같아요!</div><div class="sol-trap">🚨 앞뒤에 같은 수를 더하면(＋1) 비율이 달라져요. 곱해야 같아요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, '', { kind: 'x4_equivRatio', A: A, B: B, a: a, b: b, m: m });
  }

  /* ---------- 4-프로 ⑦ : 야구 타율 (안타 ÷ 타수) ---------- */
  function x4_battingAvg() {
    var L = [[10, 3], [20, 6], [40, 12], [50, 15], [100, 30], [100, 27], [40, 10], [20, 8], [50, 18], [100, 35], [25, 5], [20, 5], [100, 21], [40, 16], [50, 16], [100, 28], [100, 32], [25, 7], [50, 21], [20, 7]];
    var it = pick(L), T = it[0], H = it[1], dec = x4Dec3(H, T);
    var ansT = dec;
    var q = '야구에서 타율은 <b>(안타 수) ÷ (타수)</b>예요. 어느 선수가 <b>' + T + '타수</b>에서 <b>' + H + '안타</b>를 쳤을 때, 타율을 소수 셋째 자리까지 바르게 나타내면?';
    var correct = sOpt(ansT);
    var wrongs = x4Pick3(ansT, [
      x4Opt(x4Dec3(T, H), '안타와 타수의 자리를 바꿔 나눴어요.', '타율 = 안타 ÷ 타수 = ' + H + ' ÷ ' + T + ' = ' + dec),
      x4Opt(x4Dec3(T - H, T), '안타가 아닌 ‘아웃’의 비율을 구했어요.', '안타 ÷ 타수 = ' + H + ' ÷ ' + T + ' = ' + dec),
      x4Opt(x4Dec3(H * 2, T), '안타 수를 두 배로 놓고 계산했어요.', H + ' ÷ ' + T + ' = ' + dec),
      x4Opt(x4Dec3(H, T + H), '분모를 ‘타수 + 안타’로 썼어요.', '나누는 수는 타수 ' + T + '예요.')
    ]);
    var sol = solStep('① 타율의 뜻', '타율 = 안타 ÷ 타수');
    sol += solStep('② 계산', H + ' ÷ ' + T + ' = ' + dec);
    sol += '<div class="sol-why">💡 ' + dec + '은 ‘' + (dec * 10 === Math.round(dec * 10) ? String(Math.round(dec * 10) / 10).replace('.', '') : '') + '할’이라고도 읽어요. 0.300은 ‘3할’ = 30%!</div><div class="sol-trap">🚨 타수로 나눠야 해요. 안타 ÷ (타수+안타)가 아니에요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, x4BarVis(H, T, '#fb923c', H + '안타'), { kind: 'x4_battingAvg', T: T, H: H, dec: dec });
  }

  /* ---------- 4-프로 ⑧ : 분수 비율 → 소수 ---------- */
  function x4_rateToDec() {
    var L = [[1, 2], [3, 4], [1, 4], [3, 5], [2, 5], [12, 25], [7, 20], [9, 50], [3, 8], [5, 8], [1, 8], [7, 10], [3, 25], [11, 20], [1, 25], [13, 50], [4, 25], [7, 40]];
    var it = pick(L), a = it[0], b = it[1];
    var v = Math.round(a * 1000 / b);
    var dec = decStr(v, 3);
    var q = '비율 ' + fracHTML(a, b) + '을 소수로 나타내면?';
    var correct = sOpt(dec);
    var wrongs = x4Pick3(dec, [
      x4Opt(decStr(v * 10, 3), '소수점을 한 칸 더 옮겼어요.', a + ' ÷ ' + b + ' = ' + dec),
      x4Opt(decStr(Math.round(b * 1000 / a), 3), '분자와 분모를 바꿔 나눴어요.', a + ' ÷ ' + b + ' = ' + dec),
      x4Opt(decStr(1000 - v, 3), '1에서 뺀 수를 썼어요.', a + ' ÷ ' + b + ' = ' + dec),
      x4Opt(decStr(Math.round(v / 10), 3), '소수점을 한 칸 덜 옮겼어요.', a + ' ÷ ' + b + ' = ' + dec)
    ]);
    var sol = solStep('① 분자 ÷ 분모', a + ' ÷ ' + b + ' = ' + dec);
    sol += solStep('② 확인', dec + ' × ' + b + ' = ' + a);
    sol += '<div class="sol-why">💡 비율을 소수로 바꿀 때는 (앞 수) ÷ (뒤 수)를 계산해요.</div><div class="sol-trap">🚨 ' + b + ' ÷ ' + a + '처럼 거꾸로 나누지 마세요!</div><div class="sol-final">정답: ' + dec + '</div>';
    return mkQ(4, q, correct, wrongs, sol, '', { kind: 'x4_rateToDec', a: a, b: b, dec: dec });
  }

  /* ---------- 4-프로 ⑨ : 1시간(1단위)당 거리 ---------- */
  function x4_unitRateSpeed() {
    var T = pick([2, 3, 4, 5]), sp = pick([20, 30, 40, 50, 60, 80, 90, 100, 120]), D = T * sp;
    var ansT = comma(sp) + ' km';
    var q = '자동차가 <b>' + T + '시간</b> 동안 <b>' + comma(D) + ' km</b>를 달렸어요. 1시간 동안 간 거리(속력)는 시속 몇 km일까요?';
    var correct = nOpt(sp, ' km');
    var wrongs = [
      nW(D * T, ' km', '나눗셈 대신 곱셈을 했어요.', comma(D) + ' ÷ ' + T + ' = ' + sp + ' km'),
      nW(D, ' km', '전체 거리를 그대로 답했어요. 1시간 동안의 거리를 구해요.', comma(D) + ' ÷ ' + T + ' = ' + sp + ' km'),
      nW(sp * 2, ' km', '1시간이 아니라 2시간 동안 간 거리를 구했어요.', comma(D) + ' ÷ ' + T + ' = ' + sp + ' km'),
      nW(Math.round(D / (T + 1)), ' km', '시간을 하나 더해서 나눴어요.', T + '시간으로 나눠요: ' + comma(D) + ' ÷ ' + T)
    ];
    var sol = solStep('① 뜻 알기', '속력 = (간 거리) ÷ (걸린 시간)');
    sol += solStep('② 계산', comma(D) + ' ÷ ' + T + ' = ' + sp + ' (km)');
    sol += '<div class="sol-why">💡 1시간처럼 ‘1단위’당 양을 구할 때는 나눗셈! ' + comma(D) + ' ÷ ' + T + ' = ' + sp + ' km</div><div class="sol-trap">🚨 거리 × 시간을 하면 안 돼요. 거리 ÷ 시간!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, '', { kind: 'x4_unitRateSpeed', T: T, D: D, sp: sp });
  }

  /* ---------- 4-레전드 ① : 올렸다가 내리면? (+20% → -20%) ---------- */
  function x4_upDownTrap() {
    var L = [[10000, 20], [10000, 25], [20000, 25], [4000, 20], [10000, 10], [5000, 20], [1000, 10], [20000, 20], [50000, 20], [10000, 30], [8000, 25], [2000, 10]];
    var it = pick(L), A = it[0], P = it[1];
    var up = A * (100 + P) / 100, down = up * (100 - P) / 100;
    if (Math.floor(down) !== down) { A = 10000; P = 20; up = 12000; down = 9600; }
    var ansT = comma(down) + '원';
    var q = '<b>' + comma(A) + '원</b>짜리 물건 가격을 <b>' + P + '% 올렸다가</b>, 올라간 가격에서 다시 <b>' + P + '% 내렸어요</b>. 지금 가격은 얼마일까요?';
    var correct = nOpt(down, '원');
    var wrongs = [
      nW(A, '원', '‘올렸다가 같은 %로 내리면 제자리’라고 생각했어요. 기준량이 바뀌어요!', '올린 뒤 가격 ' + comma(up) + '원의 ' + P + '%를 내려요: ' + comma(up) + ' × ' + (100 - P) + '/100 = ' + comma(down) + '원'),
      nW(up, '원', '올린 가격에서 멈췄어요.', '내릴 때는 ‘바뀐 가격(기준)’의 ' + P + '%를 빼요: ' + comma(down) + '원'),
      nW(A * (100 - P) / 100, '원', '처음 가격에서 바로 ' + P + '%를 내린 값을 구했어요.', '올릴 때 기준: ' + comma(A) + '원 → 내릴 때 기준: ' + comma(up) + '원!'),
      nW(down + A * P / 1000, '원', '내리는 %를 잘못 계산했어요.', comma(up) + ' × ' + (100 - P) + '/100 = ' + comma(down) + '원')
    ];
    var sol = solStep('① ' + P + '% 올리기', comma(A) + ' × ' + (100 + P) + '/100 = ' + comma(up) + '원');
    sol += solStep('② ' + P + '% 내리기 (기준이 바뀜!)', comma(up) + ' × ' + (100 - P) + '/100 = ' + comma(down) + '원');
    sol += solStep('③ 비교', '처음 ' + comma(A) + '원 → ' + comma(down) + '원 (원래 가격보다 ' + comma(A - down) + '원 싸요!)');
    sol += '<div class="sol-why">💡 올릴 때의 기준은 ' + comma(A) + '원, 내릴 때의 기준은 ' + comma(up) + '원으로 <b>기준량이 바뀌어요</b>!</div><div class="sol-trap">🚨 같은 %로 올렸다 내려도 원래 값으로 돌아오지 않아요. ' + ((100 + P) * (100 - P) / 100) + '%가 돼요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, '', { kind: 'x4_upDownTrap', A: A, P: P, up: up, down: down });
  }

  /* ---------- 4-레전드 ② : 소금물 농도 ---------- */
  function x4_concentration() {
    var L = [[20, 180], [10, 90], [30, 120], [40, 160], [15, 135], [25, 75], [10, 40], [20, 80], [50, 150], [12, 48], [6, 114], [30, 270], [40, 60], [5, 95], [36, 84], [8, 72]];
    var it = pick(L), S = it[0], W = it[1], tot = S + W, pct = S / tot * 100;
    var ansT = x4Pct(pct);
    var q = '소금 <b>' + S + ' g</b>을 물 <b>' + W + ' g</b>에 녹였어요. 소금물의 농도는 몇 %일까요? <span class="s61-optcut">(농도 = 소금 ÷ 소금물)</span>';
    var correct = sOpt(ansT);
    var wrongs = x4Pick3(ansT, [
      x4Opt(x4Pct(Math.round(S / W * 1000) / 10), '물의 양으로만 나눴어요. 기준은 소금물 전체예요.', '소금물 = 소금 + 물 = ' + S + ' + ' + W + ' = ' + tot + ' g → ' + S + ' ÷ ' + tot + ' × 100 = ' + pct + '%'),
      x4Opt(x4Pct(Math.round(W / tot * 1000) / 10), '물의 비율을 구했어요. 농도는 소금의 비율!', S + ' ÷ ' + tot + ' × 100 = ' + pct + '%'),
      x4Opt(x4Pct(Math.round(S / tot * 10000) / 100 / 10), '100을 곱할 때 자리를 하나 덜 옮겼어요.', S + ' ÷ ' + tot + ' × 100 = ' + pct + '%'),
      x4Opt(x4Pct(S / tot), '100을 곱하지 않았어요.', S + ' ÷ ' + tot + ' = ' + (S / tot) + ' → × 100 = ' + pct + '%')
    ]);
    var sol = solStep('① 소금물 전체 양', '소금 + 물 = ' + S + ' + ' + W + ' = ' + tot + ' g');
    sol += solStep('② 농도(백분율)', S + ' ÷ ' + tot + ' = ' + (S / tot) + ' → × 100 = ' + pct + '%');
    sol += '<div class="sol-why">💡 농도 = 소금 ÷ (소금 + 물) × 100! 기준은 ‘소금물 전체’예요.</div><div class="sol-trap">🚨 소금 ÷ 물로 나누면 안 돼요. 물도 소금물에 들어 있어요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, x4BarVis(S, tot, '#fb923c', S + ' g'), { kind: 'x4_concentration', S: S, W: W, tot: tot, pct: pct });
  }

  /* ---------- 4-레전드 ③ : 인구밀도 ---------- */
  function x4_density() {
    var A = pick([2, 4, 5, 8, 10, 20]), d = pick([300, 450, 600, 800, 1200, 1500, 2000, 2500]), n = A * d;
    var ansT = comma(d) + '명';
    var q = '넓이가 <b>' + A + ' km²</b>인 마을에 <b>' + comma(n) + '명</b>이 살아요. 인구밀도(1 km²당 사람 수)는 몇 명일까요?';
    var correct = nOpt(d, '명');
    var wrongs = [
      nW(n * A, '명', '나눗셈 대신 곱셈을 했어요.', '인구밀도 = 인구 ÷ 넓이 = ' + comma(n) + ' ÷ ' + A + ' = ' + comma(d) + '명'),
      nW(n, '명', '전체 인구를 그대로 답했어요.', '1 km²당으로 나눠야 해요: ' + comma(n) + ' ÷ ' + A),
      nW(d * 10, '명', '자리를 하나 더 옮겼어요.', comma(n) + ' ÷ ' + A + ' = ' + comma(d) + '명'),
      nW(Math.round(n / (A + 1)), '명', '넓이를 하나 더해서 나눴어요.', '넓이 ' + A + ' km²로 나눠요: ' + comma(n) + ' ÷ ' + A + ' = ' + comma(d))
    ];
    var sol = solStep('① 뜻 알기', '인구밀도 = (인구) ÷ (넓이) → 1 km²당 사람 수');
    sol += solStep('② 계산', comma(n) + ' ÷ ' + A + ' = ' + comma(d) + '명');
    sol += '<div class="sol-why">💡 ‘1 km²당’처럼 1단위당 양은 나눗셈으로 구해요.</div><div class="sol-trap">🚨 인구 × 넓이가 아니라 인구 ÷ 넓이예요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, '', { kind: 'x4_density', A: A, n: n, d: d });
  }

  /* ---------- 4-레전드 ④ : 비례식 빈칸 (a : b = □ : D) ---------- */
  function x4_ratioBlank() {
    var BASE = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [3, 7], [4, 5]];
    var bs = pick(BASE), a = bs[0], b = bs[1], k = pick([2, 3, 4, 5, 6, 7]);
    var B = b * k, A = a * k;
    var ansT = String(A);
    var q = '<b>' + a + ' : ' + b + ' = □ : ' + B + '</b>일 때, □ 안에 알맞은 수는?';
    var correct = nOpt(A);
    var wrongs = [
      nW(a + k, '', '곱하지 않고 더했어요.', a + ' × ' + k + ' = ' + A),
      nW(A + k, '', '곱한 값에 ' + k + josa(k, '을/를') + ' 더했어요.', a + ' × ' + k + ' = ' + A),
      nW(B, '', '뒤의 수와 같다고 보고 그대로 썼어요.', '앞의 수도 ' + k + '배가 돼야 해요: ' + a + ' × ' + k + ' = ' + A),
      nW(a + b, '', '두 수를 더했어요.', a + ' × ' + k + ' = ' + A),
      nW(A + 1, '', '곱한 값에 1을 더했어요.', a + ' × ' + k + ' = ' + A),
      nW(A + B, '', '두 수를 더했어요. 곱해야 해요!', a + ' × ' + k + ' = ' + A)
    ];
    var sol = solStep('① 뒤의 수가 몇 배?', b + ' → ' + B + ' : ' + k + '배');
    sol += solStep('② 앞의 수도 같은 배로', a + ' × ' + k + ' = ' + A);
    sol += solStep('③ 확인', a + ' : ' + b + ' = ' + A + ' : ' + B + ' ✓');
    sol += '<div class="sol-why">💡 비율이 같으면 두 수에 같은 수를 곱하거나 나눠요.</div><div class="sol-trap">🚨 더하기가 아니라 곱하기! ' + b + ' × ' + k + ' = ' + B + '이므로 ' + a + ' × ' + k + ' = ' + A + '</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, '', { kind: 'x4_ratioBlank', a: a, b: b, k: k, A: A, B: B });
  }

  /* ---------- 4-레전드 ⑤ : 비로 전체 나누기 ---------- */
  function x4_partsTotal() {
    var BASE = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [3, 7], [4, 5]];
    var bs = pick(BASE), a = bs[0], b = bs[1], k = pick([2, 3, 4, 5, 6]);
    var T = (a + b) * k, A = a * k, Bn = b * k;
    var ansT = comma(A) + '개';
    var q = '빨간 공과 파란 공의 수의 비가 <b>' + a + ' : ' + b + '</b>이고, 모두 합하면 <b>' + T + '개</b>예요. 빨간 공은 몇 개일까요?';
    var correct = nOpt(A, '개');
    var wrongs = [
      nW(Bn, '개', '파란 공의 개수를 구했어요.', '빨간 공은 ' + a + '몫! 전체 ' + T + '개를 ' + (a + b) + '몫으로 나눠요: ' + T + ' ÷ ' + (a + b) + ' = ' + k + ', ' + a + ' × ' + k + ' = ' + A + '개'),
      nW(T, '개', '전체 개수를 그대로 답했어요.', T + ' ÷ ' + (a + b) + ' = ' + k + ' → ' + a + ' × ' + k + ' = ' + A),
      nW(a, '개', '비의 수 ' + a + '를 그대로 답했어요.', '한 몫이 ' + k + '개예요. ' + a + ' × ' + k + ' = ' + A),
      nW(A + 1, '개', '한 개 더 셌어요.', '한 몫 ' + k + '개 × ' + a + '몫 = ' + A + '개')
    ];
    var sol = solStep('① 전체 몇 몫?', a + ' + ' + b + ' = ' + (a + b) + '몫');
    sol += solStep('② 한 몫의 개수', T + ' ÷ ' + (a + b) + ' = ' + k + '개');
    sol += solStep('③ 빨간 공', '한 몫 ' + k + '개 × ' + a + '몫 = ' + comma(A) + '개 (파란 공은 ' + k + ' × ' + b + ' = ' + Bn + '개)');
    sol += '<div class="sol-why">💡 비로 전체를 나눌 때: 전체 ÷ (몫의 합) = 한 몫 → 한 몫 × 구하는 몫!</div><div class="sol-trap">🚨 ‘' + a + ' : ' + b + '’는 전체를 ' + (a + b) + '몫으로 나눈 거예요. ' + b + '몫이 아니라요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, '', { kind: 'x4_partsTotal', a: a, b: b, k: k, T: T, A: A, B: Bn });
  }

  /* ---------- 4-레전드 ⑥ : 몇 % 더 많은지 ---------- */
  function x4_percentMore() {
    var L = [[15, 10], [12, 8], [18, 12], [25, 20], [30, 20], [24, 20], [16, 10], [20, 10], [30, 25], [21, 14], [9, 6], [35, 25], [22, 20], [33, 30], [28, 20], [45, 36], [14, 10], [18, 10], [26, 20], [24, 16], [36, 30], [50, 40], [32, 20], [27, 15]];
    var it = pick(L), A = it[0], B = it[1], pct = (A - B) / B * 100;
    var ansT = pct + '%';
    var q = '<b>' + A + '명</b>은 <b>' + B + '명</b>보다 몇 % 더 많을까요? <span class="s61-optcut">(' + B + '명을 기준으로)</span>';
    var correct = sOpt(ansT);
    var wrongs = x4Pick3(ansT, [
      x4Opt(x4Pct(Math.round((A - B) / A * 1000) / 10), '기준을 ' + B + '명이 아니라 ' + A + '명으로 잡았어요.', '‘~보다’ 앞의 ' + B + '명이 기준! (' + A + '−' + B + ') ÷ ' + B + ' × 100 = ' + pct + '%'),
      x4Opt((A - B) + '%', '개수 차이(' + (A - B) + ')를 그대로 %로 썼어요.', '(' + A + ' − ' + B + ') ÷ ' + B + ' × 100 = ' + pct + '%'),
      x4Opt(x4Pct(Math.round(A / B * 1000) / 10), A + '명이 ' + B + '명의 몇 %인지를 구했어요.', '‘더 많은 양’만 비교해요: (' + A + '−' + B + ') ÷ ' + B + ' × 100 = ' + pct + '%'),
      x4Opt(x4Pct(Math.round((A - B) / B * 10000) / 100), '100을 곱할 때 자리를 하나 더 옮겼어요.', '(' + A + '−' + B + ') ÷ ' + B + ' × 100 = ' + pct + '%')
    ]);
    var sol = solStep('① 기준량 찾기', '‘' + B + '명보다’ → 기준량은 ' + B + '명!');
    sol += solStep('② 더 많은 양', A + ' − ' + B + ' = ' + (A - B) + '명');
    sol += solStep('③ 몇 %인지', (A - B) + ' ÷ ' + B + ' × 100 = ' + pct + '%');
    sol += '<div class="sol-why">💡 (더 많은 양) ÷ (기준량) × 100! ‘~보다’의 앞에 있는 수가 기준이에요.</div><div class="sol-trap">🚨 ' + A + '명을 기준으로 나누면 답이 달라져요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, '', { kind: 'x4_percentMore', A: A, B: B, pct: pct });
  }

  /* ---------- 4-레전드 ⑦ : 속력으로 걸리는 시간 ---------- */
  function x4_timeGiven() {
    var sp = pick([40, 45, 50, 60, 70, 80, 90]), T = pick([2, 3, 4, 5]), D = sp * T;
    var ansT = T + '시간';
    var q = '시속 <b>' + sp + ' km</b>로 달리는 자동차가 <b>' + comma(D) + ' km</b>를 가는 데 걸리는 시간은 몇 시간일까요?';
    var correct = nOpt(T, '시간');
    var wrongs = [
      nW(D * sp, '시간', '곱셈을 했어요. 시간 = 거리 ÷ 속력이에요.', comma(D) + ' ÷ ' + sp + ' = ' + T + '시간'),
      nW(sp, '시간', '속력을 그대로 답했어요.', '시간 = ' + comma(D) + ' ÷ ' + sp + ' = ' + T),
      nW(T + 1, '시간', '한 시간 더했어요.', comma(D) + ' ÷ ' + sp + ' = ' + T + '시간'),
      nW(Math.round(D / (sp * 2)), '시간', '속력을 두 배로 해서 나눴어요.', comma(D) + ' ÷ ' + sp + ' = ' + T + '시간')
    ];
    var sol = solStep('① 뜻 알기', '걸린 시간 = (간 거리) ÷ (속력)');
    sol += solStep('② 계산', comma(D) + ' ÷ ' + sp + ' = ' + T + '시간');
    sol += solStep('③ 확인', '속력 ' + sp + ' × ' + T + '시간 = ' + comma(D) + ' km ✓');
    sol += '<div class="sol-why">💡 속력 = 거리 ÷ 시간이니까, 시간 = 거리 ÷ 속력!</div><div class="sol-trap">🚨 거리 × 속력을 하면 시간이 아니에요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, '', { kind: 'x4_timeGiven', sp: sp, D: D, T: T });
  }

  /* ---------- 4-문장제 ① : 야구 장갑 할인 ---------- */
  function x4_storyGlove() {
    var A = pick([30000, 40000, 50000, 20000]), P = pick([10, 20, 25, 30, 40]);
    var sale = A * (100 - P) / 100, disc = A * P / 100;
    var ansT = comma(sale) + '원';
    var q = '스포츠 가게에서 야구 장갑을 팔아요. 장갑의 정가는 <b>' + comma(A) + '원</b>인데, 오늘은 <b>' + P + '% 할인</b>해서 판대요.<br>할인해서 낼 돈은 얼마일까요?';
    var correct = nOpt(sale, '원');
    var wrongs = [
      nW(disc, '원', '할인 금액(' + comma(disc) + '원)만 구했어요.', '낼 돈 = 정가 − 할인 금액 = ' + comma(A) + ' − ' + comma(disc) + ' = ' + comma(sale) + '원'),
      nW(A, '원', '할인하지 않은 정가를 그대로 썼어요.', '정가의 ' + (100 - P) + '%만 내요: ' + comma(A) + ' × ' + (100 - P) + '/100 = ' + comma(sale) + '원'),
      nW(A * (100 + P) / 100, '원', '할인인데 값을 더 올렸어요.', '할인은 낼 돈이 줄어요: ' + comma(sale) + '원'),
      nW(A - P, '원', '정가에서 ' + P + '를 그대로 뺐어요. ' + P + '는 %예요.', '할인 금액 = ' + comma(A) + ' × ' + P + '/100 = ' + comma(disc) + '원')
    ];
    var sol = solStep('① 할인 금액', comma(A) + ' × ' + P + '/100 = ' + comma(disc) + '원');
    sol += solStep('② 낼 돈', comma(A) + ' − ' + comma(disc) + ' = ' + comma(sale) + '원');
    sol += '<div class="sol-why">💡 ' + P + '% 할인 = 정가의 ' + (100 - P) + '%만 내요!</div><div class="sol-trap">🚨 할인 금액과 낼 돈을 바꿔 쓰지 마세요.</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, x4BarVis(100 - P, 100, '#34d399', (100 - P) + '% 지불'), { kind: 'x4_storyGlove', A: A, P: P, sale: sale, disc: disc });
  }

  /* ---------- 4-문장제 ② : 오늘의 타율 ---------- */
  function x4_storyPlayer() {
    var L = [[5, 2], [10, 3], [4, 1], [5, 4], [20, 6], [25, 8], [8, 3], [10, 4], [20, 5], [50, 16], [40, 12], [16, 5]];
    var it = pick(L), T = it[0], H = it[1], dec = x4Dec3(H, T);
    var ansT = dec;
    var q = '야구 경기에서 우리 팀 4번 타자는 <b>' + T + '타수 ' + H + '안타</b>를 쳤어요.<br>타율(안타 ÷ 타수)을 소수 셋째 자리까지 나타내면 얼마일까요?';
    var correct = sOpt(ansT);
    var wrongs = x4Pick3(ansT, [
      x4Opt(x4Dec3(T, H), '타수와 안타 수를 바꿔 나눴어요.', '타율 = 안타 ÷ 타수 = ' + H + ' ÷ ' + T + ' = ' + dec),
      x4Opt(x4Dec3(T - H, T), '안타가 아닌 아웃의 비율을 구했어요.', H + ' ÷ ' + T + ' = ' + dec),
      x4Opt(x4Dec3(H, T + H), '분모를 타수 + 안타로 썼어요.', '나누는 수는 타수 ' + T + '예요.'),
      x4Opt(x4Dec3(H * 2, T), '안타 수를 두 배로 놓았어요.', H + ' ÷ ' + T + ' = ' + dec)
    ]);
    var sol = solStep('① 타율의 식', '타율 = 안타 ÷ 타수');
    sol += solStep('② 계산', H + ' ÷ ' + T + ' = ' + dec);
    sol += '<div class="sol-why">💡 타율 ' + dec + '은 %로 바꾸면 ' + (H * 100 / T) + '%이고, ‘' + (Math.round(dec * 10) / 10).toString().replace('0.', '') + '할’이라고도 해요!</div><div class="sol-trap">🚨 안타 ÷ 타수! 타수 ÷ 안타가 아니에요.</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, x4BarVis(H, T, '#fb923c', H + '안타'), { kind: 'x4_storyPlayer', T: T, H: H, dec: dec });
  }

  /* ---------- 4-문장제 ③ : 투수 100구 ---------- */
  function x4_storyPitcher() {
    var L = [[64, 36], [60, 40], [72, 28], [55, 45], [70, 30], [58, 42], [65, 35], [48, 52], [80, 20], [75, 25], [62, 38], [54, 46]];
    var it = pick(L), dd = it[0], bb = it[1];
    var ansT = dd + '%';
    var q = '우리 팀 투수가 오늘 경기에서 <b>100구</b>를 던졌어요. 그중 존 안에 들어간 <b>스트라이크가 ' + dd + '개</b>, 나머지 ' + bb + '개는 존 밖으로 빠진 볼이었어요.<br>스트라이크는 전체 100구의 몇 %일까요?';
    var correct = sOpt(ansT);
    var wrongs = x4Pick3(ansT, [
      x4Opt(bb + '%', '볼의 비율을 구했어요.', '스트라이크는 ' + dd + ' ÷ 100 × 100 = ' + dd + '%'),
      x4Opt((dd / 10) + '%', '100을 곱할 때 자리를 하나 덜 옮겼어요.', dd + ' ÷ 100 = ' + (dd / 100) + ' → × 100 = ' + dd + '%'),
      x4Opt((dd * 10) + '%', '100을 곱할 때 자리를 하나 더 옮겼어요.', dd + ' ÷ 100 × 100 = ' + dd + '%'),
      x4Opt((100 - dd + 100) + '%', '100을 넘는 수를 썼어요.', '전체 100구 중 ' + dd + '개 → ' + dd + '%')
    ]);
    var sol = solStep('① 비율 구하기', '스트라이크 ' + dd + ' ÷ 전체 100 = ' + (dd / 100));
    sol += solStep('② 백분율로', (dd / 100) + ' × 100 = ' + dd + '%');
    sol += solStep('③ 볼 확인', '볼 ' + bb + ' ÷ 100 × 100 = ' + bb + '% · ' + dd + '% + ' + bb + '% = 100% ✓');
    sol += '<div class="sol-why">💡 전체가 100이면 개수 그대로가 %와 같아요! ' + dd + '개 = ' + dd + '%</div><div class="sol-trap">🚨 볼의 %를 묻는 게 아니에요. 스트라이크 ' + dd + '개의 %예요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, x4BarVis(dd, 100, '#fb923c', '스트라이크 ' + dd + '%'), { kind: 'x4_storyPitcher', dd: dd, bb: bb });
  }

  /* ---------- 4-문장제 ④ : 소금물 만들기 ---------- */
  function x4_storySalt() {
    var L = [[30, 170], [20, 180], [40, 160], [10, 190], [50, 150], [25, 175], [60, 140], [15, 185], [45, 155], [35, 165]];
    var it = pick(L), S = it[0], W = it[1], tot = S + W, pct = S / tot * 100;
    var ansT = pct + '%';
    var q = '과학 실험에서 소금 <b>' + S + ' g</b>을 물 <b>' + W + ' g</b>에 모두 녹여 소금물 <b>' + tot + ' g</b>을 만들었어요.<br>이 소금물의 농도는 몇 %일까요?';
    var correct = sOpt(ansT);
    var wrongs = x4Pick3(ansT, [
      x4Opt(Math.round(S / W * 1000) / 10 + '%', '소금을 물로만 나눴어요. 기준은 소금물 전체예요.', '소금물 ' + tot + ' g 중 소금 ' + S + ' g → ' + S + ' ÷ ' + tot + ' × 100 = ' + pct + '%'),
      x4Opt(Math.round(W / tot * 1000) / 10 + '%', '물의 비율을 구했어요.', '소금 ÷ 소금물 = ' + S + ' ÷ ' + tot + ' × 100 = ' + pct + '%'),
      x4Opt(S + '%', '소금의 양을 그대로 %로 썼어요.', S + ' ÷ ' + tot + ' × 100 = ' + pct + '%'),
      x4Opt(Math.round(S / tot * 10000) / 100 + '%', '100을 곱할 때 자리를 덜 옮겼어요.', S + ' ÷ ' + tot + ' × 100 = ' + pct + '%')
    ]);
    var sol = solStep('① 소금물 전체', '소금 ' + S + ' g + 물 ' + W + ' g = ' + tot + ' g');
    sol += solStep('② 농도', S + ' ÷ ' + tot + ' = ' + (S / tot) + ' → × 100 = ' + pct + '%');
    sol += '<div class="sol-why">💡 농도 = 소금 ÷ (소금 + 물) × 100!</div><div class="sol-trap">🚨 소금 ÷ 물 = ' + Math.round(S / W * 1000) / 10 + '%가 아니에요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(4, q, correct, wrongs, sol, x4BarVis(S, tot, '#fb923c', '소금 ' + S + ' g'), { kind: 'x4_storySalt', S: S, W: W, tot: tot, pct: pct });
  }

  var S4_EASY = [x4_ratioForm, x4_readRatio, x4_ratioToRateFrac, x4_rateToPercentInt, x4_fracToPercent, x4_simplifyRatio, x4_percentMeaning, x4_rateFracOfTotal];
  var S4_HARD = [x4_percentOfNum, x4_salePrice, x4_findPercent, x4_findBase, x4_compareRatio, x4_equivRatio, x4_battingAvg, x4_rateToDec, x4_unitRateSpeed];
  var S4_DEEP = [x4_upDownTrap, x4_concentration, x4_density, x4_ratioBlank, x4_partsTotal, x4_percentMore, x4_timeGiven];
  var S4_STORY = [['x4_storyGlove', x4_storyGlove], ['x4_storyPlayer', x4_storyPlayer], ['x4_storyPitcher', x4_storyPitcher], ['x4_storySalt', x4_storySalt]];

  /* ============================================================
     UNIT 5 — 여러 가지 그래프 (v5.9.2) 띠그래프 · 원그래프
     ============================================================ */
  var x5C = ['#fb923c', '#60a5fa', '#34d399', '#a78bfa', '#f472b6', '#fbbf24'];
  function x5Parts(arr) {
    /* arr: [['스트라이크',60],['볼',40]] → [{label, pct, color}] */
    return arr.map(function (a, i) { return { label: a[0], pct: a[1], color: x5C[i % x5C.length] }; });
  }
  function x5BandSVG(parts, opt) {
    opt = opt || {};
    var W = 340, H = 88, x0 = 12, w = 316, y = 26, h = 32;
    var s = '<svg class="r4-svg s52-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="띠그래프">';
    var cur = x0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], pw = w * p.pct / 100;
      s += '<rect x="' + cur.toFixed(1) + '" y="' + y + '" width="' + pw.toFixed(1) + '" height="' + h + '" fill="' + p.color + '" stroke="#fff" stroke-width="2"/>';
      if (p.pct >= 12) s += '<text x="' + (cur + pw / 2).toFixed(1) + '" y="' + (y + 21) + '" text-anchor="middle" font-size="13.5" font-weight="900" fill="#fff">' + p.pct + '%</text>';
      else s += '<text x="' + (cur + pw / 2).toFixed(1) + '" y="' + (y - 7) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#334155">' + p.pct + '%</text>';
      s += '<text x="' + (cur + pw / 2).toFixed(1) + '" y="' + (y + h + 20) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#334155">' + p.label + '</text>';
      cur += pw;
    }
    return s + '</svg>';
  }
  function x5CircleSVG(parts, opt) {
    opt = opt || {};
    var cx = 76, cy = 80, r = 62;
    var s = '<svg class="r4-svg s52-svg" viewBox="0 0 340 164" role="img" aria-label="원그래프">';
    var ang = -90;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], sweep = p.pct * 3.6;
      if (parts.length === 1) {
        s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + p.color + '"/>';
      } else {
        var a0 = ang * Math.PI / 180, a1 = (ang + sweep) * Math.PI / 180;
        var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
        var large = sweep > 180 ? 1 : 0;
        s += '<path d="M ' + cx + ' ' + cy + ' L ' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Z" fill="' + p.color + '" stroke="#fff" stroke-width="2"/>';
      }
      if (p.pct >= 6) {
        var mid = (ang + sweep / 2) * Math.PI / 180, lx = cx + r * 0.62 * Math.cos(mid), ly = cy + r * 0.62 * Math.sin(mid);
        s += '<text x="' + lx.toFixed(1) + '" y="' + (ly + 4.5).toFixed(1) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#fff">' + p.pct + '%</text>';
      }
      ang += sweep;
    }
    for (i = 0; i < parts.length; i++) {
      s += '<rect x="166" y="' + (26 + i * 25) + '" width="14" height="14" rx="3" fill="' + parts[i].color + '"/><text x="186" y="' + (38 + i * 25) + '" font-size="13" font-weight="900" fill="#334155">' + parts[i].label + ' ' + parts[i].pct + '%</text>';
    }
    return s + '</svg>';
  }
  var x5Opt = x4Opt, x5Pick3 = x4Pick3;

  var X5_SETS = [
    [['스트라이크', 60], ['볼', 40]],
    [['스트라이크', 55], ['볼', 45]],
    [['스트라이크', 70], ['볼', 30]],
    [['야구', 45], ['축구', 25], ['농구', 20], ['수영', 10]],
    [['김치찌개', 35], ['카레', 30], ['비빔밥', 25], ['기타', 10]],
    [['스트라이크', 48], ['볼', 52]],
    [['독서', 40], ['게임', 30], ['운동', 20], ['기타', 10]],
    [['스트라이크', 64], ['볼', 36]],
    [['사과', 50], ['포도', 30], ['귤', 20]]
  ];
  function x5Set() { var a = pick(X5_SETS); if (a.reduce(function (s, x) { return s + x[1]; }, 0) !== 100) return X5_SETS[0]; return a.slice(); }

  /* ---------- 5-루키 ① : 띠그래프에서 항목의 백분율 읽기 ---------- */
  function x5_bandItemPct() {
    var raw = x5Set(), parts = x5Parts(raw), target = pick(parts);
    var ansT = target.pct + '%';
    var q = '띠그래프에서 <b>' + target.label + '</b>이(가) 차지하는 백분율은 몇 %일까요?';
    var correct = sOpt(ansT);
    var others = parts.filter(function (p) { return p !== target; });
    var wrongs = x5Pick3(ansT, others.map(function (p) { return x5Opt(p.pct + '%', '그건 ‘' + p.label + '’의 백분율이에요.', '‘' + target.label + '’ 칸을 찾아 읽어요: ' + target.pct + '%'); }).concat([
      x5Opt((100 - target.pct) + '%', '나머지 부분의 합을 구했어요.', '‘' + target.label + '’ 칸의 숫자를 그대로 읽어요: ' + target.pct + '%'),
      x5Opt(target.pct + '개', '백분율은 ‘%’로 나타내요.', '‘%’를 붙여서 ' + target.pct + '%'),
      x5Opt((target.pct * 10) + '%', '수를 10배로 크게 썼어요.', '‘' + target.label + '’ 칸의 숫자는 ' + target.pct + '예요.'),
      x5Opt((target.pct + 10) + '%', '수를 잘못 읽었어요.', '‘' + target.label + '’ 칸의 숫자는 ' + target.pct + '예요.'),
      x5Opt(Math.round(target.pct / 2) + '%', '수를 반으로 줄였어요.', '‘' + target.label + '’ 칸의 숫자는 ' + target.pct + '예요.')
    ]));
    var sol = solStep('① 띠그래프 읽기', '띠그래프에서 ‘' + target.label + '’가 차지하는 길이를 봐요.');
    sol += solStep('② 백분율', '그 칸에 적힌 숫자가 바로 백분율! → ' + target.pct + '%');
    sol += '<div class="sol-why">💡 띠그래프는 전체를 100%로 하고, 각 항목의 백분율만큼 길이를 나눈 그래프예요.</div><div class="sol-trap">🚨 다른 항목(' + others[0].label + ' ' + others[0].pct + '%)의 %와 헷갈리지 마세요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(5, q, correct, wrongs, sol, x5BandSVG(parts), { kind: 'x5_bandItemPct', label: target.label, pct: target.pct, parts: raw });
  }

  /* ---------- 5-루키 ② : 띠그래프 전체의 합 ---------- */
  function x5_bandSum() {
    var ansT = '100%';
    var q = '띠그래프에서 전체 항목의 <b>백분율을 모두 더하면</b> 몇 %일까요?';
    var correct = sOpt(ansT);
    var wrongs = x5Pick3(ansT, [
      x5Opt('360%', '360은 원그래프의 중심각 합이에요.', '띠그래프는 전체를 100%로 해요.'),
      x5Opt('50%', '전체의 절반이에요. 띠그래프 전체는 100%예요.', '떠그래프의 전체 길이 = 100%'),
      x5Opt('10%', '10은 100을 10으로 나눈 수예요.', '전체가 100%!'),
      x5Opt('평균에 따라 달라진다', '띠그래프는 언제나 전체를 100%로 정해요.', '전체 = 100% 약속!')
    ]);
    var sol = solStep('① 띠그래프의 약속', '전체를 100%로 정해요.');
    sol += solStep('② 확인', '항목별 백분율의 합 = 100%');
    sol += '<div class="sol-why">💡 띠그래프도 원그래프도 전체의 합은 언제나 100%!</div><div class="sol-trap">🚨 원그래프의 중심각 합 360°와 헷갈리지 마세요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(5, q, correct, wrongs, sol, x5BandSVG(x5Parts(X5_SETS[1])), { kind: 'x5_bandSum' });
  }

  /* ---------- 5-루키 ③ : 원그래프 1% = 3.6° ---------- */
  function x5_circleUnit() {
    var ansT = '3.6°';
    var q = '원그래프에서 <b>1%</b>를 나타내는 중심각의 크기는 몇 도일까요?';
    var correct = sOpt(ansT);
    var wrongs = x5Pick3(ansT, [
      x5Opt('1°', '1%를 1°로 착각했어요. 전체 360°를 100등분해요.', '360° ÷ 100 = 3.6°'),
      x5Opt('100°', '100은 백분율의 전체예요.', '원은 360°! 360 ÷ 100 = 3.6°'),
      x5Opt('36°', '360을 10으로 나눈 수예요.', '360° ÷ 100 = 3.6°'),
      x5Opt('6°', '나눗셈을 잘못했어요.', '360 ÷ 100 = 3.6°')
    ]);
    var sol = solStep('① 원그래프의 전체', '원의 중심각은 360°');
    sol += solStep('② 100등분', '360° ÷ 100 = 3.6°');
    sol += '<div class="sol-why">💡 원그래프에서 1% = 3.6°! 그래서 10%는 36°, 25%는 90°가 돼요.</div><div class="sol-trap">🚨 1%를 1°나 10°로 쓰지 마세요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(5, q, correct, wrongs, sol, x5CircleSVG(x5Parts(X5_SETS[3])), { kind: 'x5_circleUnit' });
  }

  /* ---------- 5-루키 ④ : 백분율 → 중심각 ---------- */
  function x5_angleFromPct() {
    var P = pick([10, 20, 25, 50, 75, 5, 15, 30, 40, 60, 80]);
    var ang = Math.round(P * 3.6 * 10) / 10;
    var ansT = ang + '°';
    var q = '원그래프에서 <b>' + P + '%</b>를 나타내는 중심각의 크기는 몇 도일까요?';
    var correct = sOpt(ansT);
    var wrongs = x5Pick3(ansT, [
      x5Opt(P + '°', '백분율 ' + P + '를 그대로 각도로 썼어요.', P + ' × 3.6 = ' + ang + '°'),
      x5Opt((Math.round(P * 3.6 * 10) / 100) + '°', '소수점을 한 자리 더 옮겼어요.', P + ' × 3.6 = ' + ang + '°'),
      x5Opt((Math.round(P * 3.6 * 10) * 10 / 10) + '°', '3.6 대신 36을 곱했어요.', P + ' × 3.6 = ' + ang + '°'),
      x5Opt((360 - ang) + '°', '나머지 부분의 중심각을 구했어요.', P + '%의 중심각 = ' + P + ' × 3.6 = ' + ang + '°')
    ]);
    var sol = solStep('① 1%의 중심각', '1% = 3.6°');
    sol += solStep('② ' + P + '%의 중심각', '3.6° × ' + P + ' = ' + ang + '°');
    sol += '<div class="sol-why">💡 중심각 = 3.6° × 백분율!</div><div class="sol-trap">🚨 ' + P + '%는 ' + P + '°가 아니에요. 1%가 3.6°예요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(5, q, correct, wrongs, sol, '', { kind: 'x5_angleFromPct', P: P, ang: ang });
  }

  /* ---------- 5-루키 ⑤ : 가장 큰 항목 찾기 ---------- */
  function x5_largestItem() {
    var raw = x5Set(); if (raw.length < 3) raw = X5_SETS[3].slice();
    var parts = x5Parts(raw), big = parts.reduce(function (m, p) { return p.pct > m.pct ? p : m; }, parts[0]);
    var ansT = big.label;
    var q = '아래 띠그래프에서 <b>가장 큰 백분율</b>을 차지하는 항목은?';
    var correct = sOpt(ansT);
    var wrongs = x5Pick3(ansT, parts.filter(function (p) { return p !== big; }).map(function (p) { return x5Opt(p.label, '‘' + p.label + '’은 ' + p.pct + '%로, ‘' + big.label + '’(' + big.pct + '%)보다 작아요.', '가장 긴 칸을 찾아요: ' + big.label + ' ' + big.pct + '%'); }).concat([
      x5Opt('모두 같다', '항목마다 백분율이 달라요.', '가장 큰 수: ' + big.pct + '% (' + big.label + ')')
    ]));
    var sol = solStep('① 백분율 비교', parts.map(function (p) { return p.label + ' ' + p.pct + '%'; }).join(' · '));
    sol += solStep('② 가장 큰 항목', big.pct + '% → ' + big.label);
    sol += '<div class="sol-why">💡 띠그래프에서는 칸이 가장 긴 항목이 가장 큰 비율이에요.</div><div class="sol-trap">🚨 칸의 길이가 아니라 적힌 백분율 숫자로 비교해도 같아요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(5, q, correct, wrongs, sol, x5BandSVG(parts), { kind: 'x5_largestItem', ans: ansT, parts: raw });
  }

  /* ---------- 5-루키 ⑥ : 전체의 몇 %는 몇 명 ---------- */
  function x5_countFromPct() {
    var T = pick([100, 200, 400, 50, 20, 80, 300, 40]), P = pick([10, 20, 25, 30, 40, 50, 15, 75, 5]);
    var n = T * P / 100;
    if (Math.floor(n) !== n) { T = 100; P = 30; n = 30; }
    var ansT = comma(n) + '명';
    var q = '전체가 <b>' + comma(T) + '명</b>일 때, <b>' + P + '%</b>에 해당하는 사람은 몇 명일까요?';
    var correct = nOpt(n, '명');
    var wrongs = [
      nW(T - n, '명', '나머지 사람 수를 구했어요.', comma(T) + ' × ' + P + '/100 = ' + comma(n) + '명'),
      nW(Math.round(n / 10), '명', '자리를 하나 덜 옮겼어요.', comma(T) + ' × ' + P + '/100 = ' + comma(n) + '명'),
      nW(n * 10, '명', '자리를 하나 더 옮겼어요.', comma(T) + ' × ' + P + '/100 = ' + comma(n) + '명'),
      nW(P, '명', '백분율 숫자를 그대로 사람 수로 썼어요.', comma(T) + ' × ' + P + '/100 = ' + comma(n) + '명'),
      nW(P + 10, '명', '백분율 숫자에 10을 더했어요.', comma(T) + ' × ' + P + '/100 = ' + comma(n) + '명'),
      nW(T, '명', '전체 사람 수를 그대로 답했어요.', comma(T) + ' × ' + P + '/100 = ' + comma(n) + '명')
    ];
    var sol = solStep('① %를 분수로', P + '% = ' + fracHTML(P, 100));
    sol += solStep('② 계산', comma(T) + ' × ' + fracHTML(P, 100) + ' = ' + comma(n) + '명');
    sol += '<div class="sol-why">💡 (전체) × (백분율) = 그 항목의 수!</div><div class="sol-trap">🚨 ' + P + '명이 아니라 ' + comma(T) + ' × ' + P + '/100명이에요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(5, q, correct, wrongs, sol, '', { kind: 'x5_countFromPct', T: T, P: P, n: n });
  }

  /* ---------- 5-프로 ① : 중심각 → 백분율 ---------- */
  function x5_pctFromAngle() {
    var P = pick([10, 20, 25, 30, 40, 50, 60, 75, 15, 5, 45, 12]), ang = Math.round(P * 3.6 * 10) / 10;
    var ansT = P + '%';
    var q = '원그래프에서 중심각의 크기가 <b>' + ang + '°</b>인 항목은 전체의 몇 %일까요?';
    var correct = sOpt(ansT);
    var wrongs = x5Pick3(ansT, [
      x5Opt((Math.round(ang / 36 * 1000) / 10) + '%', '3.6이 아니라 36으로 나눴어요.', ang + ' ÷ 3.6 = ' + P + ' (%)'),
      x5Opt((Math.round(ang * 3.6 * 10) / 10) + '%', '나눗셈 대신 곱셈을 했어요.', ang + ' ÷ 3.6 = ' + P + ' (%)'),
      x5Opt((100 - P) + '%', '나머지 부분의 백분율을 구했어요.', ang + ' ÷ 3.6 = ' + P + ' (%)'),
      x5Opt((P + 10) + '%', '백분율을 10 더했어요.', ang + ' ÷ 3.6 = ' + P + ' (%)'),
      x5Opt((P * 10) + '%', '수를 10배로 크게 썼어요.', ang + ' ÷ 3.6 = ' + P + ' (%)'),
      x5Opt(Math.round(P / 2) + '%', '백분율을 반으로 줄였어요.', ang + ' ÷ 3.6 = ' + P + ' (%)')
    ]);
    var sol = solStep('① 1%의 중심각', '1% = 3.6°');
    sol += solStep('② 백분율 구하기', ang + '° ÷ 3.6° = ' + P + ' → ' + P + '%');
    sol += '<div class="sol-why">💡 백분율 = 중심각 ÷ 3.6° (또는 중심각 ÷ 360° × 100)</div><div class="sol-trap">🚨 각도를 그대로 %로 쓰면 안 돼요! 3.6으로 나눠요.</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(5, q, correct, wrongs, sol, '', { kind: 'x5_pctFromAngle', ang: ang, P: P });
  }

  /* ---------- 5-프로 ② : 전체와 수 → 백분율 ---------- */
  function x5_pctFromCount() {
    var CASES = [[50, 20], [50, 15], [40, 10], [40, 30], [25, 10], [25, 5], [80, 20], [80, 60], [100, 45], [100, 35], [200, 50], [200, 130], [20, 7], [20, 13], [400, 100], [400, 60]];
    var cs = pick(CASES), T = cs[0], n = cs[1], P = n * 100 / T;
    var ansT = P + '%';
    var q = '전체 <b>' + T + '명</b> 중 <b>' + n + '명</b>이 ‘야구’를 좋아해요. ‘야구’를 좋아하는 학생은 전체의 몇 %일까요?';
    var correct = sOpt(ansT);
    var wrongs = x5Pick3(ansT, [
      x5Opt(n + '%', '학생 수를 그대로 %로 썼어요.', n + ' ÷ ' + T + ' × 100 = ' + P + '%'),
      x5Opt((100 - P) + '%', '좋아하지 않는 학생의 비율을 구했어요.', n + ' ÷ ' + T + ' × 100 = ' + P + '%'),
      x5Opt((P * 10) + '%', '100을 곱할 때 자리를 하나 더 옮겼어요.', n + ' ÷ ' + T + ' = ' + (n / T) + ' → × 100 = ' + P + '%'),
      x5Opt((T - n) + '%', '나머지 학생 수를 그대로 %로 썼어요.', n + ' ÷ ' + T + ' × 100 = ' + P + '%'),
      x5Opt((P + 10) + '%', '뺄셈을 잘못했어요.', n + ' ÷ ' + T + ' × 100 = ' + P + '%'),
      x5Opt((P / 10) + '%', '100을 곱할 때 자리를 하나 덜 옮겼어요.', n + ' ÷ ' + T + ' × 100 = ' + P + '%')
    ]);
    var sol = solStep('① 비율', n + ' ÷ ' + T + ' = ' + (n / T));
    sol += solStep('② 백분율', (n / T) + ' × 100 = ' + P + '%');
    sol += '<div class="sol-why">💡 띠그래프·원그래프를 만들 때 항목의 백분율 = (항목의 수) ÷ (전체) × 100!</div><div class="sol-trap">🚨 전체 ' + T + '명으로 나눠야 해요. ' + n + '명으로 나누면 안 돼요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(5, q, correct, wrongs, sol, '', { kind: 'x5_pctFromCount', T: T, n: n, P: P });
  }

  /* ---------- 5-프로 ③ : 중심각과 전체 → 수 ---------- */
  function x5_countFromAngle() {
    var T = pick([200, 400, 100, 360, 180, 240, 300]), P = pick([10, 20, 25, 30, 40, 50, 15, 45, 60, 75]);
    var ang = Math.round(P * 3.6 * 10) / 10, n = T * P / 100;
    if (Math.floor(n) !== n) { T = 200; P = 30; ang = 108; n = 60; }
    var ansT = comma(n) + '명';
    var q = '원그래프에서 어떤 항목의 중심각이 <b>' + ang + '°</b>이고, 전체가 <b>' + comma(T) + '명</b>이에요. 이 항목에 해당하는 사람은 몇 명일까요?';
    var correct = nOpt(n, '명');
    var wrongs = [
      nW(T - n, '명', '나머지 사람 수를 구했어요.', '백분율 ' + P + '% → ' + comma(T) + ' × ' + P + '/100 = ' + comma(n) + '명'),
      nW(Math.round(ang), '명', '중심각을 그대로 사람 수로 썼어요.', ang + '° ÷ 3.6 = ' + P + '% → ' + comma(T) + ' × ' + P + '/100 = ' + comma(n) + '명'),
      nW(P, '명', '백분율 숫자를 그대로 사람 수로 썼어요.', comma(T) + ' × ' + P + '/100 = ' + comma(n) + '명'),
      nW(Math.round(T * ang / 100), '명', '360°가 아니라 100으로 나눴어요.', '백분율 = ' + ang + ' ÷ 3.6 = ' + P + '%'),
      nW(Math.round(T * ang / 360), '명', '중심각을 360°로 나눈 값을 그대로 썼어요.', comma(T) + ' × ' + P + '/100 = ' + comma(n) + '명'),
      nW(n + 10, '명', '10을 더했어요.', comma(T) + ' × ' + P + '/100 = ' + comma(n) + '명'),
      nW(n * 2, '명', '두 배로 셌어요.', comma(T) + ' × ' + P + '/100 = ' + comma(n) + '명'),
      nW(Math.round(n / 2), '명', '반으로 줄였어요.', comma(T) + ' × ' + P + '/100 = ' + comma(n) + '명')
    ];
    var sol = solStep('① 중심각 → 백분율', ang + '° ÷ 3.6 = ' + P + '%');
    sol += solStep('② 사람 수 구하기', comma(T) + ' × ' + P + '/100 = ' + comma(n) + '명');
    sol += '<div class="sol-why">💡 원그래프 문제: 중심각 ÷ 3.6 = 백분율 → 전체 × 백분율 = 수!</div><div class="sol-trap">🚨 ' + ang + '°를 ' + ang + '명으로 쓰면 안 돼요.</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(5, q, correct, wrongs, sol, '', { kind: 'x5_countFromAngle', T: T, ang: ang, P: P, n: n });
  }

  /* ---------- 5-프로 ④ : 조사 결과 → 띠그래프 백분율 ---------- */
  function x5_bandFromCounts() {
    var L = [[[54, 46], 0], [[36, 44, 20], 1], [[25, 35, 40], 2], [[18, 27, 45, 10], 3], [[63, 27, 10], 1], [[48, 32, 20], 2], [[15, 25, 30, 30], 0], [[28, 42, 20, 10], 1]];
    var it = pick(L), arr = it[0], idx = rnd(0, arr.length - 1);
    var T = arr.reduce(function (s, x) { return s + x; }, 0);
    var tot = T === 100 ? 100 : T;
    var P = arr[idx] * 100 / tot;
    while (Math.floor(P) !== P) idx = 0;
    P = arr[idx] * 100 / tot;
    var NAMES = ['스트라이크', '볼', '기타', '기타'];
    var label = NAMES[idx] || '항목';
    var ansT = P + '%';
    var q = '전체 <b>' + tot + '개</b> 중 ‘' + label + '’이(가) <b>' + arr[idx] + '개</b>일 때, ‘' + label + '’을(를) 띠그래프로 나타내면 백분율은 몇 %일까요?';
    var correct = sOpt(ansT);
    var wrongs = x5Pick3(ansT, [
      x5Opt(arr[idx] + '%', '개수를 그대로 %로 썼어요.', arr[idx] + ' ÷ ' + tot + ' × 100 = ' + P + '%'),
      x5Opt((100 - P) + '%', '나머지의 비율을 구했어요.', arr[idx] + ' ÷ ' + tot + ' × 100 = ' + P + '%'),
      x5Opt((P * 10) + '%', '100을 곱할 때 자리를 하나 더 옮겼어요.', arr[idx] + ' ÷ ' + tot + ' = ' + (arr[idx] / tot) + ' → × 100 = ' + P + '%'),
      x5Opt((P / 10) + '%', '100을 곱할 때 자리를 하나 덜 옮겼어요.', arr[idx] + ' ÷ ' + tot + ' × 100 = ' + P + '%')
    ]);
    var sol = solStep('① 비율', arr[idx] + ' ÷ ' + tot + ' = ' + (arr[idx] / tot));
    sol += solStep('② 백분율', (arr[idx] / tot) + ' × 100 = ' + P + '%');
    sol += '<div class="sol-why">💡 백분율 = (그 항목의 수) ÷ (전체) × 100</div><div class="sol-trap">🚨 나머지 항목의 %와 더하면 100%가 되는지 확인해 봐요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(5, q, correct, wrongs, sol, '', { kind: 'x5_bandFromCounts', n: arr[idx], tot: tot, P: P, label: label });
  }

  /* ---------- 5-프로 ⑤ : 가장 큰 항목은 가장 작은 항목의 몇 배 ---------- */
  function x5_compareTimes() {
    var S = [[60, 20, 20], [50, 30, 20], [75, 15, 10], [40, 40, 20], [64, 24, 12], [45, 30, 25], [80, 10, 10], [48, 32, 20], [54, 36, 10], [36, 24, 12], [70, 20, 10], [56, 24, 20]];
    var a = pick(S), big = Math.max.apply(null, a), small = Math.min.apply(null, a);
    if (big === small) { a = [60, 20, 20]; big = 60; small = 20; }
    var times = big / small;
    var ansT = times + '배';
    var q = '띠그래프에서 <b>가장 큰 항목</b>은 <b>가장 작은 항목</b>의 몇 배일까요? <span class="s61-optcut">(' + big + '%와 ' + small + '%)</span>';
    var correct = sOpt(ansT);
    var wrongs = x5Pick3(ansT, [
      x5Opt((big - small) + '배', '빼기로 구했어요. ‘몇 배’는 나눗셈이에요.', big + ' ÷ ' + small + ' = ' + times + '배'),
      x5Opt((big - small) + '%p', '차이를 %p로 구했어요. ‘몇 배’를 물었어요.', big + '% ÷ ' + small + '% = ' + times),
      x5Opt((times + 1) + '배', '하나 더했어요.', big + ' ÷ ' + small + ' = ' + times + '배'),
      x5Opt(Math.round(small / big * 100) / 100 + '배', '작은 것을 큰 것으로 나눴어요.', big + ' ÷ ' + small + ' = ' + times + '배')
    ]);
    var sol = solStep('① 가장 큰 항목·작은 항목', big + '% 와 ' + small + '%');
    sol += solStep('② 몇 배인지', big + ' ÷ ' + small + ' = ' + times + '배');
    sol += '<div class="sol-why">💡 ‘A는 B의 몇 배’ = A ÷ B!</div><div class="sol-trap">🚨 빼기(' + (big - small) + ')가 아니라 나누기예요.</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(5, q, correct, wrongs, sol, '', { kind: 'x5_compareTimes', big: big, small: small, times: times });
  }

  /* ---------- 5-프로 ⑥ : 수 → 원그래프 중심각 ---------- */
  function x5_angleForCount() {
    var T = pick([50, 100, 200, 400, 40, 25, 80, 20]), P = pick([10, 20, 25, 30, 40, 50, 15, 75, 5, 60, 12, 8]);
    var n = T * P / 100;
    if (Math.floor(n) !== n) { T = 100; P = 30; n = 30; }
    var ang = Math.round(P * 3.6 * 10) / 10;
    var ansT = ang + '°';
    var q = '전체 <b>' + comma(T) + '명</b> 중 <b>' + comma(n) + '명</b>이 좋아하는 운동이에요. 이것을 원그래프로 그리면 중심각의 크기는 몇 도일까요?';
    var correct = sOpt(ansT);
    var wrongs = x5Pick3(ansT, [
      x5Opt(P + '°', '백분율 ' + P + '를 그대로 각도로 썼어요.', P + '% × 3.6 = ' + ang + '°'),
      x5Opt((Math.round(P * 36 * 10) / 10) + '°', '3.6 대신 36을 곱했어요.', P + ' × 3.6 = ' + ang + '°'),
      x5Opt((360 - ang) + '°', '나머지 부분의 중심각이에요.', P + '% → ' + P + ' × 3.6 = ' + ang + '°'),
      x5Opt((Math.round(ang * 10) / 100) + '°', '소수점을 한 자리 더 옮겼어요.', P + ' × 3.6 = ' + ang + '°'),
      x5Opt((ang + 10) + '°', '10을 더했어요.', P + ' × 3.6 = ' + ang + '°'),
      x5Opt((Math.round(ang / 2 * 10) / 10) + '°', '각도를 반으로 줄였어요.', P + ' × 3.6 = ' + ang + '°')
    ]);
    var sol = solStep('① 백분율 구하기', comma(n) + ' ÷ ' + comma(T) + ' × 100 = ' + P + '%');
    sol += solStep('② 중심각 구하기', P + ' × 3.6° = ' + ang + '°');
    sol += solStep('③ 다른 방법', comma(n) + ' ÷ ' + comma(T) + ' × 360° = ' + ang + '°');
    sol += '<div class="sol-why">💡 중심각 = 360° × (그 항목의 수 ÷ 전체) = 3.6° × 백분율!</div><div class="sol-trap">🚨 %를 먼저 구한 뒤 3.6을 곱해요. %를 각도로 바로 쓰지 마세요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(5, q, correct, wrongs, sol, '', { kind: 'x5_angleForCount', T: T, n: n, P: P, ang: ang });
  }

  /* ---------- 5-레전드 ① : 띠그래프 나머지 항목의 % ---------- */
  function x5_missingPct() {
    var A = pick([35, 25, 40, 45, 30, 28, 32, 42, 15, 20, 38, 50]);
    var B = pick([25, 30, 20, 25, 35, 22, 28, 18, 45, 40, 32, 30]);
    if (A + B >= 100) { A = 35; B = 25; }
    var C = 100 - A - B;
    var ansT = C + '%';
    var q = '띠그래프에서 A는 <b>' + A + '%</b>, B는 <b>' + B + '%</b>를 차지해요. 나머지 C는 몇 %일까요?';
    var correct = sOpt(ansT);
    var wrongs = x5Pick3(ansT, [
      x5Opt((A + B) + '%', 'A와 B를 더했어요. 나머지 C를 구해요.', '100 − ' + A + ' − ' + B + ' = ' + C),
      x5Opt((100 - A) + '%', 'B를 빼지 않았어요.', '100 − ' + A + ' − ' + B + ' = ' + C),
      x5Opt((100 - B) + '%', 'A를 빼지 않았어요.', '100 − ' + A + ' − ' + B + ' = ' + C),
      x5Opt((C + 10) + '%', '뺄셈을 잘못했어요.', '100 − ' + A + ' − ' + B + ' = ' + C),
      x5Opt((C / 10) + '%', '100을 곱할 때 자리를 잘못 옮겼어요.', '100 − ' + A + ' − ' + B + ' = ' + C),
      x5Opt((C * 10) + '%', '수를 10배로 크게 썼어요.', '100 − ' + A + ' − ' + B + ' = ' + C)
    ]);
    var sol = solStep('① 전체는 100%', '띠그래프의 합은 100%');
    sol += solStep('② 나머지', '100 − ' + A + ' − ' + B + ' = ' + C + '%');
    sol += '<div class="sol-why">💡 띠그래프·원그래프에서 전체는 100% → 모르는 항목 = 100 − (아는 항목들)</div><div class="sol-trap">🚨 100에서 두 항목을 모두 빼야 해요.</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(5, q, correct, wrongs, sol, x5BandSVG([{ label: 'A', pct: A, color: x5C[0] }, { label: 'B', pct: B, color: x5C[1] }, { label: 'C', pct: C, color: x5C[2] }]), { kind: 'x5_missingPct', A: A, B: B, C: C });
  }

  /* ---------- 5-레전드 ② : 원그래프 나머지 중심각 ---------- */
  function x5_missingAngle() {
    var P1 = pick([20, 25, 30, 35, 40, 10, 15, 45]), ang1 = Math.round(P1 * 3.6 * 10) / 10;
    var P2 = pick([15, 20, 25, 10, 30, 5, 35]), ang2 = Math.round(P2 * 3.6 * 10) / 10;
    if (P1 + P2 >= 90) { P1 = 30; P2 = 25; ang1 = 108; ang2 = 90; }
    var P3 = 100 - P1 - P2, ang3 = Math.round(P3 * 3.6 * 10) / 10;
    var ansT = ang3 + '°';
    var q = '원그래프에서 두 항목의 중심각이 각각 <b>' + ang1 + '°</b>, <b>' + ang2 + '°</b>예요. 나머지 항목의 중심각은 몇 도일까요?';
    var correct = sOpt(ansT);
    var wrongs = x5Pick3(ansT, [
      x5Opt((ang1 + ang2) + '°', '두 각을 더했어요. 나머지 각을 구해요.', '360 − ' + ang1 + ' − ' + ang2 + ' = ' + ang3 + '°'),
      x5Opt((360 - ang1) + '°', '두 번째 각을 빼지 않았어요.', '360 − ' + ang1 + ' − ' + ang2 + ' = ' + ang3 + '°'),
      x5Opt(P3 + '°', '백분율 ' + P3 + '를 그대로 각도로 썼어요.', P3 + '% × 3.6 = ' + ang3 + '°'),
      x5Opt((360 - ang2) + '°', '첫 번째 각을 빼지 않았어요.', '360 − ' + ang1 + ' − ' + ang2 + ' = ' + ang3 + '°'),
      x5Opt((Math.round(ang3 / 2 * 10) / 10) + '°', '각도를 반으로 줄였어요.', '360 − ' + ang1 + ' − ' + ang2 + ' = ' + ang3 + '°'),
      x5Opt((ang3 + 36) + '°', '10%만큼 크게 잡았어요.', '360 − ' + ang1 + ' − ' + ang2 + ' = ' + ang3 + '°')
    ]);
    var sol = solStep('① 원의 중심각 합', '360°');
    sol += solStep('② 나머지 각', '360° − ' + ang1 + '° − ' + ang2 + '° = ' + ang3 + '°');
    sol += solStep('③ 확인', '각 항목의 %로 바꾸면 ' + P1 + '%, ' + P2 + '%, ' + P3 + '% → 합 100% ✓');
    sol += '<div class="sol-why">💡 원그래프의 중심각을 모두 더하면 360°!</div><div class="sol-trap">🚨 100%에서 빼는 게 아니라 360°에서 빼는 거예요! (또는 %로 바꿔 계산)</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(5, q, correct, wrongs, sol, '', { kind: 'x5_missingAngle', ang1: ang1, ang2: ang2, ang3: ang3, P3: P3 });
  }

  /* ---------- 5-레전드 ③ : %p 차이로 몇 명 차이 ---------- */
  function x5_countDiff() {
    var T = pick([200, 400, 100, 300, 500, 800, 50, 80]), P1 = pick([40, 45, 35, 50, 30, 25]), P2 = pick([25, 20, 15, 30, 10, 5]);
    if (P1 <= P2) P2 = P1 - 15;
    var n1 = T * P1 / 100, n2 = T * P2 / 100;
    if (Math.floor(n1) !== n1 || Math.floor(n2) !== n2) { T = 200; P1 = 45; P2 = 25; n1 = 90; n2 = 50; }
    var diff = n1 - n2;
    var ansT = comma(diff) + '명';
    var q = '전체 <b>' + comma(T) + '명</b> 설문에서 A는 <b>' + P1 + '%</b>, B는 <b>' + P2 + '%</b>를 차지해요. A를 고른 사람은 B를 고른 사람보다 몇 명 더 많을까요?';
    var correct = nOpt(diff, '명');
    var wrongs = [
      nW(P1 - P2, '명', '%p 차이를 그대로 사람 수로 썼어요.', T + ' × ' + (P1 - P2) + '/100 = ' + comma(diff) + '명'),
      nW(n1, '명', 'A의 사람 수만 구했어요.', 'A ' + n1 + '명 − B ' + n2 + '명 = ' + diff + '명'),
      nW(n1 + n2, '명', '두 항목의 사람 수를 더했어요.', '차이를 구해야 해요: ' + n1 + ' − ' + n2 + ' = ' + diff + '명'),
      nW(T - diff, '명', '나머지 사람 수를 구했어요.', 'A ' + n1 + '명, B ' + n2 + '명 → 차 ' + diff + '명'),
      nW(T - n1, '명', 'A를 고르지 않은 사람 수를 구했어요.', 'A ' + n1 + '명 − B ' + n2 + '명 = ' + diff + '명'),
      nW(diff + 10, '명', '10을 더했어요.', 'A ' + n1 + '명 − B ' + n2 + '명 = ' + diff + '명'),
      nW(diff * 2, '명', '두 배로 셌어요.', 'A ' + n1 + '명 − B ' + n2 + '명 = ' + diff + '명'),
      nW(n2 + 10, '명', 'B의 사람 수에 10을 더했어요.', 'A ' + n1 + '명 − B ' + n2 + '명 = ' + diff + '명')
    ];
    var sol = solStep('① A의 사람 수', comma(T) + ' × ' + P1 + '/100 = ' + comma(n1) + '명');
    sol += solStep('② B의 사람 수', comma(T) + ' × ' + P2 + '/100 = ' + comma(n2) + '명');
    sol += solStep('③ 차이', comma(n1) + ' − ' + comma(n2) + ' = ' + comma(diff) + '명');
    sol += solStep('④ 다른 방법', '백분율 차 ' + (P1 - P2) + '% → ' + comma(T) + ' × ' + (P1 - P2) + '/100 = ' + comma(diff) + '명');
    sol += '<div class="sol-why">💡 %p 차이로 바로 구할 수 있어요: 전체 × (백분율 차) ÷ 100!</div><div class="sol-trap">🚨 ‘' + (P1 - P2) + '%p’는 ' + (P1 - P2) + '명이 아니에요. 전체가 ' + comma(T) + '명이니까요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(5, q, correct, wrongs, sol, '', { kind: 'x5_countDiff', T: T, P1: P1, P2: P2, n1: n1, n2: n2, diff: diff });
  }

  /* ---------- 5-레전드 ④ : %p 차이 ---------- */
  function x5_pctPointDiff() {
    var P1 = pick([45, 38, 42, 50, 36, 55, 62, 48]), P2 = pick([30, 22, 32, 25, 28, 20, 40, 36]);
    if (P1 <= P2) P2 = P1 - 12;
    var d = P1 - P2;
    var ansT = d + '%p';
    var q = '띠그래프에서 A는 <b>' + P1 + '%</b>, B는 <b>' + P2 + '%</b>예요. A는 B보다 <b>몇 %p</b> 더 큰가요?';
    var correct = sOpt(ansT);
    var wrongs = x5Pick3(ansT, [
      x5Opt((Math.round(d / P2 * 1000) / 10) + '%', 'B를 기준으로 한 상대적인 비율을 구했어요.', '%p 차이 = 그냥 뺄셈: ' + P1 + ' − ' + P2 + ' = ' + d + '%p'),
      x5Opt((P1 + P2) + '%p', '두 백분율을 더했어요.', '‘몇 %p 더 큰가’는 뺄셈! ' + P1 + ' − ' + P2 + ' = ' + d + '%p'),
      x5Opt(d + '%', '%p 대신 %로 썼어요. 차이는 %p(퍼센트포인트)라고 해요.', '두 백분율의 차이는 ' + d + '%p!'),
      x5Opt((P1 - P2 + 10) + '%p', '뺄셈을 잘못했어요.', P1 + ' − ' + P2 + ' = ' + d + '%p')
    ]);
    var sol = solStep('① %p의 뜻', '두 백분율을 뺀 차이를 %p(퍼센트포인트)라고 해요.');
    sol += solStep('② 계산', P1 + ' − ' + P2 + ' = ' + d + '%p');
    sol += '<div class="sol-why">💡 ‘몇 %p 차이’ = 두 백분율의 차이! ' + P1 + '% − ' + P2 + '% = ' + d + '%p</div><div class="sol-trap">🚨 ‘몇 % 더 큰가’(비율)와 ‘몇 %p 차이’(뺄셈)를 구별해요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(5, q, correct, wrongs, sol, x5BandSVG([{ label: 'A', pct: P1, color: x5C[0] }, { label: 'B', pct: P2, color: x5C[1] }, { label: '기타', pct: 100 - P1 - P2, color: x5C[2] }]), { kind: 'x5_pctPointDiff', P1: P1, P2: P2, d: d });
  }

  /* ---------- 5-레전드 ⑤ : 원그래프 두 항목 중심각의 차 ---------- */
  function x5_angleDiff() {
    var P1 = pick([25, 30, 40, 35, 50, 45, 20]), P2 = pick([15, 10, 20, 5, 25, 12]);
    if (P1 <= P2) P2 = 10;
    var dP = P1 - P2, dAng = Math.round(dP * 3.6 * 10) / 10;
    var ansT = dAng + '°';
    var q = '원그래프에서 A는 <b>' + P1 + '%</b>, B는 <b>' + P2 + '%</b>를 차지해요. A의 중심각은 B의 중심각보다 몇 도 더 클까요?';
    var correct = sOpt(ansT);
    var wrongs = x5Pick3(ansT, [
      x5Opt(dP + '°', '백분율 차이를 그대로 각도로 썼어요.', dP + '% × 3.6 = ' + dAng + '°'),
      x5Opt((Math.round((P1 + P2) * 3.6 * 10) / 10) + '°', '두 항목의 중심각을 더했어요.', '(' + P1 + '−' + P2 + ') × 3.6 = ' + dAng + '°'),
      x5Opt((Math.round(dP * 3.6 * 10) / 100) + '°', '소수점을 한 자리 더 옮겼어요.', dP + ' × 3.6 = ' + dAng + '°'),
      x5Opt((Math.round(P1 * 3.6 * 10) / 10) + '°', 'A의 중심각만 구했어요.', '두 중심각의 차: (' + P1 + '−' + P2 + ') × 3.6 = ' + dAng + '°')
    ]);
    var sol = solStep('① 백분율 차', P1 + ' − ' + P2 + ' = ' + dP + '%');
    sol += solStep('② 각도의 차', dP + ' × 3.6° = ' + dAng + '°');
    sol += solStep('③ 확인', 'A ' + (P1 * 3.6) + '° − B ' + (P2 * 3.6) + '° = ' + dAng + '°');
    sol += '<div class="sol-why">💡 백분율 차이 × 3.6° = 중심각의 차이!</div><div class="sol-trap">🚨 ' + dP + '%p를 ' + dP + '°로 쓰면 안 돼요. × 3.6을 곱해요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(5, q, correct, wrongs, sol, '', { kind: 'x5_angleDiff', P1: P1, P2: P2, dP: dP, dAng: dAng });
  }

  /* ---------- 5-문장제 ① : 투수 100구 띠그래프 (스트라이크 / 볼) ---------- */
  function x5_storyPitcher() {
    var L = [[[62, 38], 0], [[55, 45], 1], [[48, 52], 0], [[70, 30], 1], [[58, 42], 0], [[64, 36], 1], [[45, 55], 0]];
    var it = pick(L), arr = it[0], idx = it[1];
    var names = ['스트라이크', '볼'];
    var P = arr[idx], label = names[idx];
    var ansT = P + '%';
    var q = '우리 팀 투수가 오늘 경기에서 <b>100구</b>를 던졌어요. 그 결과를 띠그래프로 나타냈더니 존 안에 들어간 스트라이크가 <b>' + arr[0] + '개</b>, 존 밖으로 빠진 볼이 <b>' + arr[1] + '개</b>였어요.<br>‘' + label + '’은 전체의 몇 %일까요?';
    var correct = sOpt(ansT);
    var wrongs = x5Pick3(ansT, [
      x5Opt(arr[(idx + 1) % 2] + '%', '다른 항목의 비율을 구했어요.', label + ' ' + P + '개 ÷ 100 × 100 = ' + P + '%'),
      x5Opt((P / 10) + '%', '자리를 하나 덜 옮겼어요.', P + ' ÷ 100 × 100 = ' + P + '%'),
      x5Opt((100 - P) + '%', '나머지의 합을 구했어요.', label + '의 비율은 ' + P + '%'),
      x5Opt((P * 10) + '%', '자리를 하나 더 옮겼어요.', P + ' ÷ 100 × 100 = ' + P + '%')
    ]);
    var sol = solStep('① 전체 투구 수', '100구');
    sol += solStep('② 백분율', P + ' ÷ 100 × 100 = ' + P + '%');
    sol += solStep('③ 합 확인', arr[0] + '% + ' + arr[1] + '% = 100% ✓');
    sol += '<div class="sol-why">💡 전체가 100이면 개수가 그대로 %가 돼요! 100구 = 100%</div><div class="sol-trap">🚨 구하는 항목의 개수를 %로 바꿔요. 다른 항목과 헷갈리지 마세요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(5, q, correct, wrongs, sol, x5BandSVG(x5Parts([[names[0], arr[0]], [names[1], arr[1]]])), { kind: 'x5_storyPitcher', arr: arr, label: label, P: P });
  }

  /* ---------- 5-문장제 ② : 급식 만족도 조사 ---------- */
  function x5_storyLunch() {
    var T = pick([200, 400, 100, 300]), P1 = pick([35, 40, 45, 30]), P2 = pick([25, 20, 30, 35]);
    if (P1 + P2 >= 95) { P1 = 40; P2 = 35; }
    var P3 = 100 - P1 - P2;
    var n1 = T * P1 / 100, n3 = T * P3 / 100;
    if (Math.floor(n1) !== n1 || Math.floor(n3) !== n3) { T = 200; P1 = 40; P2 = 35; P3 = 25; n1 = 80; n3 = 50; }
    var askFirst = pick([true, false]);
    var ansT = comma(askFirst ? n1 : n3) + '명';
    var what = askFirst ? '‘아주 좋아요’' : '‘그저 그래요’';
    var askP = askFirst ? P1 : P3, otherP = askFirst ? P3 : P1, otherN = askFirst ? n3 : n1;
    var q = '학교에서 <b>' + comma(T) + '명</b>에게 급식을 조사했어요. ‘아주 좋아요’ ' + P1 + '%, ‘좋아요’ ' + P2 + '%, ‘그저 그래요’ ' + P3 + '%였어요.<br>' + what + '라고 답한 학생은 몇 명일까요?';
    var correct = nOpt(askFirst ? n1 : n3, '명');
    var wrongs = [
      nW(otherN, '명', '다른 항목(' + otherP + '%)의 사람 수를 구했어요.', what + '는 ' + askP + '% → ' + comma(T) + ' × ' + askP + '/100 = ' + comma(askFirst ? n1 : n3) + '명'),
      nW(askP, '명', '백분율 숫자를 그대로 사람 수로 썼어요.', comma(T) + ' × ' + askP + '/100 = ' + comma(askFirst ? n1 : n3) + '명'),
      nW(T - (askFirst ? n1 : n3), '명', '나머지 사람 수를 구했어요.', comma(T) + ' × ' + askP + '/100 = ' + comma(askFirst ? n1 : n3) + '명'),
      nW(Math.round((askFirst ? n1 : n3) / 10), '명', '자리를 하나 덜 옮겼어요.', comma(T) + ' × ' + askP + '/100 = ' + comma(askFirst ? n1 : n3) + '명'),
      nW(askP + 10, '명', '백분율에 10을 더했어요.', comma(T) + ' × ' + askP + '/100 = ' + comma(askFirst ? n1 : n3) + '명'),
      nW(T, '명', '전체 사람 수를 그대로 답했어요.', comma(T) + ' × ' + askP + '/100 = ' + comma(askFirst ? n1 : n3) + '명')
    ];
    var sol = solStep('① 구하는 항목의 %', what + ' = ' + askP + '%');
    sol += solStep('② 사람 수 구하기', comma(T) + ' × ' + askP + '/100 = ' + comma(askFirst ? n1 : n3) + '명');
    sol += solStep('③ 확인', P1 + '% + ' + P2 + '% + ' + P3 + '% = 100% ✓');
    sol += '<div class="sol-why">💡 (항목의 사람 수) = (전체) × (그 항목의 백분율)!</div><div class="sol-trap">🚨 ' + askP + '%를 ' + askP + '명으로 쓰면 안 돼요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(5, q, correct, wrongs, sol, '', { kind: 'x5_storyLunch', T: T, P1: P1, P2: P2, P3: P3, n1: n1, n3: n3, askFirst: askFirst });
  }

  /* ---------- 5-문장제 ③ : 도서관 책 원그래프 ---------- */
  function x5_storyBooks() {
    var T = pick([200, 400, 300, 500, 100]), P = pick([20, 25, 30, 40, 10, 15, 35, 45]);
    var n = T * P / 100, ang = Math.round(P * 3.6 * 10) / 10;
    if (Math.floor(n) !== n) { T = 200; P = 30; n = 60; ang = 108; }
    var askAng = pick([true, false]);
    var ansT = askAng ? ang + '°' : comma(n) + '권';
    var q = '도서관에 있는 책 <b>' + comma(T) + '권</b>을 종류별로 조사했더니, 동화책이 전체의 <b>' + P + '%</b>였어요.<br>' + (askAng ? '동화책을 원그래프로 그리면 중심각의 크기는 몇 도일까요?' : '동화책은 모두 몇 권일까요?');
    var correct = askAng ? sOpt(ansT) : nOpt(n, '권');
    var wrongs = askAng ? [
      x5Opt(P + '°', '백분율 ' + P + '를 그대로 각도로 썼어요.', P + ' × 3.6 = ' + ang + '°'),
      x5Opt((360 - ang) + '°', '나머지 부분의 중심각이에요.', P + '% × 3.6 = ' + ang + '°'),
      x5Opt((Math.round(ang / 10 * 100) / 100) + '°', '소수점을 한 자리 더 옮겼어요.', P + ' × 3.6 = ' + ang + '°'),
      x5Opt((Math.round(P * 36 / 10) * 10) / 10 + '°', '3.6 대신 36을 곱했어요.', P + ' × 3.6 = ' + ang + '°')
    ] : [
      nW(T - n, '권', '나머지 책의 수를 구했어요.', comma(T) + ' × ' + P + '/100 = ' + comma(n) + '권'),
      nW(P, '권', '백분율을 그대로 권 수로 썼어요.', comma(T) + ' × ' + P + '/100 = ' + comma(n) + '권'),
      nW(Math.round(n / 10), '권', '자리를 하나 덜 옮겼어요.', comma(T) + ' × ' + P + '/100 = ' + comma(n) + '권'),
      nW(n * 10, '권', '자리를 하나 더 옮겼어요.', comma(T) + ' × ' + P + '/100 = ' + comma(n) + '권')
    ];
    var sol = solStep('① 뜻 확인', askAng ? '중심각 = 백분율 × 3.6°' : '권 수 = 전체 × 백분율');
    sol += solStep('② 계산', askAng ? P + ' × 3.6° = ' + ang + '°' : comma(T) + ' × ' + P + '/100 = ' + comma(n) + '권');
    sol += '<div class="sol-why">💡 원그래프는 중심각 3.6° = 1%, 띠그래프는 길이 1%! 백분율만 알면 둘 다 구할 수 있어요.</div><div class="sol-trap">🚨 ' + (askAng ? '각도' : '권 수') + '를 물었어요. ' + (askAng ? '%를 그대로 각도로 쓰지 마세요!' : '%를 그대로 권 수로 쓰지 마세요!') + '</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(5, q, correct, wrongs, sol, '', { kind: 'x5_storyBooks', T: T, P: P, n: n, ang: ang, askAng: askAng });
  }

  var S5_EASY = [x5_bandItemPct, x5_bandSum, x5_circleUnit, x5_angleFromPct, x5_largestItem, x5_countFromPct];
  var S5_HARD = [x5_pctFromAngle, x5_pctFromCount, x5_countFromAngle, x5_bandFromCounts, x5_compareTimes, x5_angleForCount];
  var S5_DEEP = [x5_missingPct, x5_missingAngle, x5_countDiff, x5_pctPointDiff, x5_angleDiff];
  var S5_STORY = [['x5_storyPitcher', x5_storyPitcher], ['x5_storyLunch', x5_storyLunch], ['x5_storyBooks', x5_storyBooks]];

  /* ============================================================
     UNIT 6 — 직육면체의 부피와 겉넓이 (v5.9.2)
     ============================================================ */
  var x6Opt = x4Opt, x6Pick3 = x4Pick3;
  /* ============================================================
     진짜 아이소메트릭 3D 쌓기나무 엔진 (v5.9.3)
     - 윗면(밝음) · 앞면(중간) · 오른쪽 옆면(진함) 3면 음영 + 뒤→앞 · 아래→위 화가 알고리즘
     - 축: i = 가로(오른쪽-아래), j = 세로(왼쪽-아래), k = 높이(위)
     ============================================================ */
  function isoCubeStack(a, b, c, opt) {
    opt = opt || {};
    var u = opt.u || 24, W = opt.W || 340, H = opt.H || 232;
    var c30 = u * 0.8660254, s30 = u * 0.5;
    var spanW = (a + b) * c30, spanH = c * u + (a + b) * s30;
    var ox = (W - spanW) / 2 + b * c30;
    var oy = opt.topPad != null ? opt.topPad + c * u : Math.round((H - spanH) / 2 + c * u);
    var topC = opt.topC || '#bfdbfe', frontC = opt.frontC || '#60a5fa', sideC = opt.sideC || '#3b82f6', edgeC = opt.edgeC || '#1e3a8a';
    function P(i, j, k) { return [ox + (i - j) * c30, oy + (i + j) * s30 - k * u]; }
    function pt(p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }
    var cubes = [];
    for (var k = 0; k < c; k++) for (var i = 0; i < a; i++) for (var j = 0; j < b; j++) cubes.push([i, j, k]);
    cubes.sort(function (p, q) { return (p[0] + p[1] + p[2]) - (q[0] + q[1] + q[2]) || p[2] - q[2] || (p[0] + p[1]) - (q[0] + q[1]); });
    var s = '';
    cubes.forEach(function (cb) {
      var ci = cb[0], cj = cb[1], ck = cb[2];
      var e = opt.edgePx != null ? opt.edgePx : (u >= 34 ? 1.2 : 0.9);
      /* 윗면 (밝음) */
      s += '<polygon points="' + pt(P(ci, cj, ck + 1)) + ' ' + pt(P(ci + 1, cj, ck + 1)) + ' ' + pt(P(ci + 1, cj + 1, ck + 1)) + ' ' + pt(P(ci, cj + 1, ck + 1)) + '" fill="' + topC + '" stroke="' + edgeC + '" stroke-width="' + e + '" stroke-linejoin="round"/>';
      /* 앞면 (j+1, 중간) */
      s += '<polygon points="' + pt(P(ci, cj + 1, ck)) + ' ' + pt(P(ci + 1, cj + 1, ck)) + ' ' + pt(P(ci + 1, cj + 1, ck + 1)) + ' ' + pt(P(ci, cj + 1, ck + 1)) + '" fill="' + frontC + '" stroke="' + edgeC + '" stroke-width="' + e + '" stroke-linejoin="round"/>';
      /* 오른쪽 옆면 (i+1, 진함) */
      s += '<polygon points="' + pt(P(ci + 1, cj, ck)) + ' ' + pt(P(ci + 1, cj + 1, ck)) + ' ' + pt(P(ci + 1, cj + 1, ck + 1)) + ' ' + pt(P(ci + 1, cj, ck + 1)) + '" fill="' + sideC + '" stroke="' + edgeC + '" stroke-width="' + e + '" stroke-linejoin="round"/>';
    });
    return { s: s, P: P, ox: ox, oy: oy, W: W, H: H, u: u, c30: c30, s30: s30 };
  }
  function x6CubeStackSVG(a, b, c) {
    /* 1cm³ 쌓기나무 — 진짜 아이소메트릭 3D (v5.9.3) */
    var u = Math.max(12, Math.min(34, Math.floor(230 / Math.max(a + b, 1))));
    var W = 340, H = 150;
    var g = isoCubeStack(a, b, c, { u: u, W: W, H: H, topC: '#dbeafe', frontC: '#93c5fd', sideC: '#60a5fa' });
    var s = '<svg class="r4-svg s52-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="쌓기나무 ' + a + '개 × ' + b + '줄 × ' + c + '층">' + g.s;
    s += '<text x="' + (W - 8) + '" y="18" text-anchor="end" font-size="12.5" font-weight="900" fill="#334155">가로 ' + a + ' × 세로 ' + b + ' × 높이 ' + c + '층</text></svg>';
    return s;
  }
  function x6BoxSVG(a, b, c, opt) {
    /* 직육면체 겨냥도 — 가로(파랑) · 세로(주황) · 높이(초록) 3색 모서리 강조 (v5.9.3) */
    opt = opt || {};
    var k = Math.min(150 / a, 84 / c, 52 / (b * 0.4));
    var W, D, Hh, dy;
    W = a * k; D = b * k * 0.4; Hh = c * k; dy = D * 0.55;
    if (W + D > 200) { var f = 200 / (W + D); k *= f; W = a * k; D = b * k * 0.4; Hh = c * k; dy = D * 0.55; }
    var x0 = Math.max(62, (340 - (W + D)) / 2), y0 = 22 + dy;
    if (y0 + Hh > 104) { var f2 = (104 - y0) / Hh; k *= f2; W = a * k; D = b * k * 0.4; Hh = c * k; dy = D * 0.55; }
    x0 = Math.max(62, (340 - (W + D)) / 2);
    function P(x, y) { return x.toFixed(1) + ',' + y.toFixed(1); }
    var s = '<svg class="r4-svg s52-svg" viewBox="0 0 340 134" role="img" aria-label="가로 ' + a + ' 세로 ' + b + ' 높이 ' + c + ' 직육면체">';
    /* 윗면 */
    s += '<polygon points="' + P(x0, y0) + ' ' + P(x0 + W, y0) + ' ' + P(x0 + W + D, y0 - dy) + ' ' + P(x0 + D, y0 - dy) + '" fill="#fdba74" stroke="#9a3412" stroke-width="2.2" stroke-linejoin="round"/>';
    /* 앞면 */
    s += '<rect x="' + x0.toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + W.toFixed(1) + '" height="' + Hh.toFixed(1) + '" fill="#e0f2fe" stroke="#1e3a8a" stroke-width="2.2"/>';
    /* 옆면 */
    s += '<polygon points="' + P(x0 + W, y0) + ' ' + P(x0 + W + D, y0 - dy) + ' ' + P(x0 + W + D, y0 - dy + Hh) + ' ' + P(x0 + W, y0 + Hh) + '" fill="#bae6fd" stroke="#1e3a8a" stroke-width="2.2" stroke-linejoin="round"/>';
    /* 3색 굵은 모서리 — 가로 파랑 · 세로 주황 · 높이 초록 */
    s += '<line x1="' + x0.toFixed(1) + '" y1="' + (y0 + Hh).toFixed(1) + '" x2="' + (x0 + W).toFixed(1) + '" y2="' + (y0 + Hh).toFixed(1) + '" stroke="#1d4ed8" stroke-width="4" stroke-linecap="round"/>';
    s += '<line x1="' + (x0 + W).toFixed(1) + '" y1="' + (y0 + Hh).toFixed(1) + '" x2="' + (x0 + W + D).toFixed(1) + '" y2="' + (y0 - dy + Hh).toFixed(1) + '" stroke="#c2410c" stroke-width="4" stroke-linecap="round"/>';
    s += '<line x1="' + (x0 + W).toFixed(1) + '" y1="' + y0.toFixed(1) + '" x2="' + (x0 + W + D).toFixed(1) + '" y2="' + (y0 - dy).toFixed(1) + '" stroke="#c2410c" stroke-width="3" stroke-linecap="round"/>';
    s += '<line x1="' + x0.toFixed(1) + '" y1="' + y0.toFixed(1) + '" x2="' + x0.toFixed(1) + '" y2="' + (y0 + Hh).toFixed(1) + '" stroke="#15803d" stroke-width="4" stroke-linecap="round"/>';
    /* 짧은 연결선 */
    s += '<line x1="' + (x0 + W / 2).toFixed(1) + '" y1="' + (y0 + Hh).toFixed(1) + '" x2="' + (x0 + W / 2).toFixed(1) + '" y2="' + (y0 + Hh + 9).toFixed(1) + '" stroke="#1d4ed8" stroke-width="1.6"/>';
    s += '<line x1="' + (x0 - 2).toFixed(1) + '" y1="' + (y0 + Hh / 2).toFixed(1) + '" x2="' + (x0 - 8).toFixed(1) + '" y2="' + (y0 + Hh / 2).toFixed(1) + '" stroke="#15803d" stroke-width="1.6"/>';
    s += '<line x1="' + (x0 + W + D / 2).toFixed(1) + '" y1="' + (y0 + Hh - dy / 2).toFixed(1) + '" x2="' + (x0 + W + D + 4).toFixed(1) + '" y2="' + (y0 + Hh - dy / 2 + 3).toFixed(1) + '" stroke="#c2410c" stroke-width="1.6"/>';
    /* 라벨 — 각자 자기 모서리 바로 옆 */
    s += '<text x="' + (x0 + W / 2).toFixed(1) + '" y="' + (y0 + Hh + 16).toFixed(1) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1d4ed8">가로 ' + a + ' cm</text>';
    s += '<text x="' + (x0 - 10).toFixed(1) + '" y="' + (y0 + Hh / 2 + 4).toFixed(1) + '" text-anchor="end" font-size="12.5" font-weight="900" fill="#15803d">높이 ' + c + ' cm</text>';
    s += '<text x="' + (x0 + W + D + 6).toFixed(1) + '" y="' + (y0 + Hh - dy / 2 + 7).toFixed(1) + '" text-anchor="start" font-size="12.5" font-weight="900" fill="#c2410c">세로 ' + b + ' cm</text></svg>';
    return s;
  }
  function x6Wr(v, why, tip) { var s = comma(v) + ' cm³'; return { h: s, txt: s, why: why, tip: tip || '' }; }
  function x6Sr(v, why, tip) { var s = comma(v) + ' cm²'; return { h: s, txt: s, why: why, tip: tip || '' }; }

  /* ---------- 6-루키 ① : 직육면체의 부피 ---------- */
  function x6_volumeCuboid() {
    var a = rnd(3, 9), b = rnd(2, 8), c = rnd(2, 7);
    var ans = a * b * c, S = 2 * (a * b + b * c + c * a);
    var ansT = comma(ans) + ' cm³';
    var q = '가로 <b>' + a + ' cm</b>, 세로 <b>' + b + ' cm</b>, 높이 <b>' + c + ' cm</b>인 직육면체의 부피는?';
    var correct = nOpt(ans, ' cm³');
    var wrongs = [
      x6Wr(a + b + c, '가로·세로·높이를 더했어요. 부피는 곱해야 해요.', '가로 × 세로 × 높이 = ' + a + ' × ' + b + ' × ' + c + ' = ' + comma(ans)),
      x6Wr(S, '겉넓이 공식 2×(가로×세로 + 세로×높이 + 높이×가로)로 계산했어요.', '부피 = 가로 × 세로 × 높이 = ' + comma(ans) + ' cm³'),
      x6Wr(a * b + c, '가로×세로(밑면의 넓이)에 높이를 더했어요. 높이만큼 곱해요.', a + ' × ' + b + ' = ' + (a * b) + '(한 층) → × ' + c + '층 = ' + comma(ans)),
      x6Wr(a * b * c * 2, '두 배로 계산했어요.', a + ' × ' + b + ' × ' + c + ' = ' + comma(ans))
    ];
    var sol = solStep('① 부피 = 한 층의 쌓기나무 수 × 층수', '가로 × 세로 × 높이');
    sol += solStep('② 계산', a + ' × ' + b + ' = ' + (a * b) + ' (한 층), ' + (a * b) + ' × ' + c + ' = ' + comma(ans) + ' cm³');
    sol += '<div class="sol-why">💡 직육면체의 부피 = 가로 × 세로 × 높이!</div><div class="sol-trap">🚨 2×(…)로 계산하는 것은 겉넓이예요. 부피는 세 번 곱해요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, x6BoxSVG(a, b, c), { kind: 'x6_volumeCuboid', a: a, b: b, c: c, ans: ans });
  }

  /* ---------- 6-루키 ② : 정육면체의 부피 ---------- */
  function x6_volumeCube() {
    var a = rnd(2, 9), ans = a * a * a;
    var ansT = comma(ans) + ' cm³';
    var q = '한 모서리의 길이가 <b>' + a + ' cm</b>인 정육면체의 부피는?';
    var correct = nOpt(ans, ' cm³');
    var wrongs = [
      x6Wr(a * a, '가로 × 세로까지만 곱했어요. 높이도 같은 수로 곱해요.', a + ' × ' + a + ' × ' + a + ' = ' + comma(ans)),
      x6Wr(6 * a * a, '그건 정육면체의 겉넓이예요!', '겉넓이 = 한 면 × 6, 부피 = ' + a + ' × ' + a + ' × ' + a + ' = ' + comma(ans)),
      x6Wr(3 * a, '세 번 더했어요. 세 번 곱해야 해요.', a + ' × ' + a + ' × ' + a + ' = ' + comma(ans)),
      x6Wr(a * a * a + a, '하나 더 더했어요.', a + ' × ' + a + ' × ' + a + ' = ' + comma(ans))
    ];
    var sol = solStep('① 정육면체 = 가로·세로·높이가 모두 같아요', a + ', ' + a + ', ' + a);
    sol += solStep('② 계산', a + ' × ' + a + ' × ' + a + ' = ' + comma(ans) + ' cm³');
    sol += '<div class="sol-why">💡 정육면체의 부피 = 한 모서리 × 한 모서리 × 한 모서리!</div><div class="sol-trap">🚨 6 × (한 모서리)²은 겉넓이예요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, x6BoxSVG(a, a, a), { kind: 'x6_volumeCube', a: a, ans: ans });
  }

  /* ---------- 6-루키 ③ : 1 cm³ 쌓기나무 개수 ---------- */
  function x6_unitCubeCount() {
    var a = rnd(2, 6), b = rnd(2, 5), c = rnd(2, 4), ans = a * b * c;
    var ansT = comma(ans) + '개';
    var q = '한 모서리가 1 cm인 쌓기나무를 <b>가로 ' + a + '개</b>, <b>세로 ' + b + '줄</b>, <b>높이 ' + c + '층</b>으로 쌓았어요. 쌓기나무는 모두 몇 개일까요?';
    var correct = nOpt(ans, '개');
    var wrongs = [
      x6Opt(comma(a + b + c) + '개', '가로·세로·높이를 더했어요.', '한 층에 ' + a + ' × ' + b + ' = ' + (a * b) + '개, ' + c + '층 → ' + comma(ans) + '개'),
      x6Opt(comma(a * b) + '개', '한 층의 개수만 구했어요. ' + c + '층이에요!', (a * b) + ' × ' + c + ' = ' + comma(ans) + '개'),
      x6Opt(comma(a * c) + '개', '가로 × 높이만 곱했어요. 세로 ' + b + '줄도 곱해요.', a + ' × ' + b + ' × ' + c + ' = ' + comma(ans)),
      x6Opt(comma(ans * 2) + '개', '두 배로 셌어요.', a + ' × ' + b + ' × ' + c + ' = ' + comma(ans)),
      x6Opt(comma(a * b + c) + '개', '한 층의 개수에 층 수를 더했어요. 곱해요!', a + ' × ' + b + ' × ' + c + ' = ' + comma(ans)),
      x6Opt(comma(a + b) + '개', '가로와 세로만 더했어요.', a + ' × ' + b + ' × ' + c + ' = ' + comma(ans))
    ];
    var sol = solStep('① 한 층의 개수', '가로 × 세로 = ' + a + ' × ' + b + ' = ' + (a * b) + '개');
    sol += solStep('② 층만큼 곱하기', (a * b) + ' × ' + c + '층 = ' + comma(ans) + '개');
    sol += '<div class="sol-why">💡 1 cm³ 쌓기나무가 몇 개 들어가는지가 바로 부피! → ' + comma(ans) + ' cm³</div><div class="sol-trap">🚨 더하지 말고 세 수를 모두 곱해요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, x6CubeStackSVG(a, b, c), { kind: 'x6_unitCubeCount', a: a, b: b, c: c, ans: ans });
  }

  /* ---------- 6-루키 ④ : 1 cm³의 뜻 ---------- */
  function x6_unitCubeDef() {
    var ansT = '1 cm³';
    var q = '한 모서리의 길이가 <b>1 cm</b>인 정육면체의 부피를 무엇이라고 할까요?';
    var correct = sOpt(ansT);
    var wrongs = x6Pick3(ansT, [
      x6Opt('1 cm', 'cm는 길이의 단위예요. 부피는 cm³(세제곱센티미터)!', '가로 · 세로 · 높이를 곱한 부피의 단위는 cm³'),
      x6Opt('1 cm²', 'cm²는 넓이의 단위예요.', '부피의 단위는 cm³ — cm 위에 작은 3!'),
      x6Opt('6 cm³', '겉면 6개의 넓이를 부피로 착각했어요.', '1 × 1 × 1 = 1 cm³'),
      x6Opt('3 cm³', '가로·세로·높이를 더한 게 아니라 곱해요.', '1 × 1 × 1 = 1 cm³')
    ]);
    var sol = solStep('① 1 cm³의 뜻', '한 모서리가 1 cm인 정육면체의 부피');
    sol += solStep('② 확인', '1 × 1 × 1 = 1 cm³');
    sol += '<div class="sol-why">💡 부피의 단위 cm³는 한 모서리 1 cm인 정육면체가 기준이에요.</div><div class="sol-trap">🚨 cm(길이)·cm²(넓이)·cm³(부피)를 구별해요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, '', { kind: 'x6_unitCubeDef' });
  }

  /* ---------- 6-루키 ⑤ : 마주 보는 면의 쌍 ---------- */
  function x6_facePairs() {
    var ansT = '3쌍';
    var q = '직육면체에서 <b>서로 마주 보고 있는 면</b>은 모두 몇 쌍일까요?';
    var correct = sOpt(ansT);
    var wrongs = x6Pick3(ansT, [
      x6Opt('2쌍', '세 방향(가로·세로·높이)마다 한 쌍씩 있어요.', '앞뒤 · 위아래 · 양옆 → 3쌍 = 면 6개'),
      x6Opt('6쌍', '면의 개수는 6개예요. 쌍은 2개가 짝이니까 3쌍!', '6개 ÷ 2 = 3쌍'),
      x6Opt('4쌍', '면이 6개인데 4쌍이면 짝이 맞지 않아요.', '6개 ÷ 2 = 3쌍 (앞뒤·위아래·양옆)'),
      x6Opt('1쌍', '마주 보는 방향이 세 가지나 돼요.', '가로·세로·높이 방향으로 각각 1쌍 → 3쌍')
    ]);
    var sol = solStep('① 면의 개수', '직육면체는 면이 6개');
    sol += solStep('② 짝 짓기', '앞·뒤, 위·아래, 왼쪽·오른쪽 → 3쌍');
    sol += '<div class="sol-why">💡 직육면체는 마주 보는 면이 3쌍이고, 서로 합동이에요!</div><div class="sol-trap">🚨 6쌍이 아니라 3쌍이에요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, '', { kind: 'x6_facePairs' });
  }

  /* ---------- 6-루키 ⑥ : 직육면체의 겉넓이 ---------- */
  function x6_surfaceCuboid() {
    var a = rnd(3, 8), b = rnd(2, 7), c = rnd(2, 6);
    var S = 2 * (a * b + b * c + c * a), V = a * b * c;
    var ansT = comma(S) + ' cm²';
    var q = '가로 <b>' + a + ' cm</b>, 세로 <b>' + b + ' cm</b>, 높이 <b>' + c + ' cm</b>인 직육면체의 겉넓이는?';
    var correct = nOpt(S, ' cm²');
    var wrongs = [
      x6Sr(S / 2, '세 쌍의 면 넓이를 더하기만 했어요. 마주 보는 면이 2개씩 있어요!', '2 × (' + a + '×' + b + ' + ' + b + '×' + c + ' + ' + c + '×' + a + ') = ' + comma(S)),
      x6Sr(V, '그건 부피예요! 겉넓이는 모든 면의 넓이를 더한 거예요.', '겉넓이 = 2 × (' + (a * b) + ' + ' + (b * c) + ' + ' + (c * a) + ') = ' + comma(S)),
      x6Sr(2 * (a * b), '한 쌍의 면(위·아래)만 계산했어요.', '세 쌍 모두: 2 × (' + (a * b) + ' + ' + (b * c) + ' + ' + (c * a) + ') = ' + comma(S)),
      x6Sr(2 * (a + b + c), '모서리 길이의 합을 구했어요.', '면의 넓이를 더해야 해요: ' + comma(S) + ' cm²'),
      x6Sr(2 * (a * b + b * c), '한 쌍의 면을 빼먹었어요. 세 쌍 모두 더해요!', '2 × (' + (a * b) + ' + ' + (b * c) + ' + ' + (c * a) + ') = ' + comma(S)),
      x6Sr(S + 10, '10을 더했어요.', '2 × (' + (a * b) + ' + ' + (b * c) + ' + ' + (c * a) + ') = ' + comma(S) + ' cm²')
    ];
    var sol = solStep('① 세 쌍의 면 넓이', '가로×세로 ' + a + '×' + b + '=' + (a * b) + ' · 세로×높이 ' + b + '×' + c + '=' + (b * c) + ' · 높이×가로 ' + c + '×' + a + '=' + (c * a));
    sol += solStep('② 한 쌍씩 2개', '2 × (' + (a * b) + ' + ' + (b * c) + ' + ' + (c * a) + ') = 2 × ' + (a * b + b * c + c * a) + ' = ' + comma(S) + ' cm²');
    sol += '<div class="sol-why">💡 직육면체의 겉넓이 = 2 × (가로×세로 + 세로×높이 + 높이×가로)!</div><div class="sol-trap">🚨 마주 보는 면이 2개씩 있어서 꼭 2를 곱해요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, x6BoxSVG(a, b, c), { kind: 'x6_surfaceCuboid', a: a, b: b, c: c, S: S });
  }

  /* ---------- 6-프로 ① : 부피와 밑면 → 높이 ---------- */
  function x6_volumeMissingH() {
    var a = rnd(3, 8), b = rnd(2, 7), h = rnd(2, 6), V = a * b * h;
    var ansT = h + ' cm';
    var q = '가로 <b>' + a + ' cm</b>, 세로 <b>' + b + ' cm</b>인 직육면체의 부피가 <b>' + comma(V) + ' cm³</b>예요. 높이는 몇 cm일까요?';
    var correct = nOpt(h, ' cm');
    var wrongs = [
      x6Opt(comma(V - a * b) + ' cm', '부피에서 밑면의 넓이를 뺐어요. 나눠야 해요.', '높이 = 부피 ÷ (가로 × 세로) = ' + comma(V) + ' ÷ ' + (a * b) + ' = ' + h),
      x6Opt('' + Math.round(V / (a + b) * 10) / 10 + ' cm', '가로 × 세로가 아니라 가로 + 세로로 나눴어요.', '밑면의 넓이 = ' + a + ' × ' + b + ' = ' + (a * b) + ' → ' + comma(V) + ' ÷ ' + (a * b) + ' = ' + h),
      x6Opt((h + 1) + ' cm', '하나 더 크게 구했어요.', comma(V) + ' ÷ ' + (a * b) + ' = ' + h + ' cm'),
      x6Opt((a + b) + ' cm', '가로와 세로를 더했어요.', '높이 = ' + comma(V) + ' ÷ ' + (a * b) + ' = ' + h + ' cm'),
      x6Opt((h - 1 > 0 ? h - 1 : h + 2) + ' cm', '하나 더 작게 구했어요.', comma(V) + ' ÷ ' + (a * b) + ' = ' + h + ' cm'),
      x6Opt((a + b + h) + ' cm', '세 수를 더했어요.', '높이 = ' + comma(V) + ' ÷ ' + (a * b) + ' = ' + h + ' cm')
    ];
    var sol = solStep('① 밑면의 넓이', a + ' × ' + b + ' = ' + (a * b) + ' cm²');
    sol += solStep('② 높이 구하기', '높이 = 부피 ÷ 밑면의 넓이 = ' + comma(V) + ' ÷ ' + (a * b) + ' = ' + h + ' cm');
    sol += solStep('③ 확인', a + ' × ' + b + ' × ' + h + ' = ' + comma(V) + ' cm³ ✓');
    sol += '<div class="sol-why">💡 가로 × 세로 × 높이 = 부피 → 높이 = 부피 ÷ (가로 × 세로)!</div><div class="sol-trap">🚨 밑면의 넓이는 가로 + 세로가 아니라 가로 × 세로예요.</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, '', { kind: 'x6_volumeMissingH', a: a, b: b, h: h, V: V });
  }

  /* ---------- 6-프로 ② : 부피와 가로·높이 → 세로 ---------- */
  function x6_volumeMissingB() {
    var a = rnd(3, 8), b = rnd(2, 7), c = rnd(2, 6), V = a * b * c;
    var ansT = b + ' cm';
    var q = '가로 <b>' + a + ' cm</b>, 높이 <b>' + c + ' cm</b>인 직육면체의 부피가 <b>' + comma(V) + ' cm³</b>예요. 세로는 몇 cm일까요?';
    var correct = nOpt(b, ' cm');
    var wrongs = [
      x6Opt('' + Math.round(V / (a + c) * 10) / 10 + ' cm', '가로 + 높이로 나눴어요. 가로 × 높이로 나눠요.', '세로 = 부피 ÷ (가로 × 높이) = ' + comma(V) + ' ÷ ' + (a * c) + ' = ' + b),
      x6Opt(comma(V - a * c) + ' cm', '부피에서 빼지 말고 나눠요.', comma(V) + ' ÷ ' + (a * c) + ' = ' + b + ' cm'),
      x6Opt((b + 1) + ' cm', '하나 더 크게 구했어요.', comma(V) + ' ÷ ' + (a * c) + ' = ' + b + ' cm'),
      x6Opt('' + Math.round(V / a * 10) / 10 + ' cm', '높이를 빼고 가로로만 나눴어요.', '가로 × 높이 = ' + (a * c) + ' → ' + comma(V) + ' ÷ ' + (a * c) + ' = ' + b)
    ];
    var sol = solStep('① 가로 × 높이', a + ' × ' + c + ' = ' + (a * c) + ' cm²');
    sol += solStep('② 세로 구하기', '세로 = 부피 ÷ (가로 × 높이) = ' + comma(V) + ' ÷ ' + (a * c) + ' = ' + b + ' cm');
    sol += solStep('③ 확인', a + ' × ' + b + ' × ' + c + ' = ' + comma(V) + ' ✓');
    sol += '<div class="sol-why">💡 부피 ÷ (아는 두 변의 곱) = 모르는 한 변!</div><div class="sol-trap">🚨 세 변 중 아는 두 개를 먼저 곱해요.</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, '', { kind: 'x6_volumeMissingB', a: a, b: b, c: c, V: V });
  }

  /* ---------- 6-프로 ③ : 부피 → 정육면체의 한 모서리 ---------- */
  function x6_cubeEdgeFromVolume() {
    var L = [[8, 2], [27, 3], [64, 4], [125, 5], [216, 6], [1000, 10], [343, 7], [512, 8]];
    var it = pick(L), V = it[0], e = it[1];
    var ansT = e + ' cm';
    var q = '부피가 <b>' + comma(V) + ' cm³</b>인 정육면체의 한 모서리의 길이는 몇 cm일까요?';
    var correct = nOpt(e, ' cm');
    var wrongs = [
      x6Opt('' + Math.round(V / 6 * 10) / 10 + ' cm', '겉넓이 6면처럼 6으로 나눴어요.', e + ' × ' + e + ' × ' + e + ' = ' + V + ' → ' + e + ' cm'),
      x6Opt('' + Math.round(V / 3 * 10) / 10 + ' cm', '부피를 3으로 나눴어요.', e + ' × ' + e + ' × ' + e + ' = ' + V + ' → ' + e + ' cm'),
      x6Opt((e + 1) + ' cm', '하나 더 크게 구했어요.', e + ' × ' + e + ' × ' + e + ' = ' + V + ' cm³'),
      x6Opt((e - 1) + ' cm', '하나 더 작게 구했어요.', e + ' × ' + e + ' × ' + e + ' = ' + V + ' cm³')
    ];
    var sol = solStep('① 정육면체의 부피', '한 모서리 × 한 모서리 × 한 모서리 = ' + comma(V));
    sol += solStep('② 같은 수 세 번 곱하기', e + ' × ' + e + ' × ' + e + ' = ' + comma(V) + ' → 한 모서리 ' + e + ' cm');
    sol += '<div class="sol-why">💡 부피가 ' + comma(V) + '이면 ‘같은 수를 세 번 곱해서 ' + comma(V) + '이 되는 수’를 찾아요!</div><div class="sol-trap">🚨 ' + comma(V) + ' ÷ 3 = ' + Math.round(V / 3 * 10) / 10 + '은 모서리가 아니에요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, '', { kind: 'x6_cubeEdgeFromVolume', V: V, e: e });
  }

  /* ---------- 6-프로 ④ : 정육면체의 겉넓이 ---------- */
  function x6_surfaceCube() {
    var a = rnd(2, 9), S = 6 * a * a, V = a * a * a;
    var ansT = comma(S) + ' cm²';
    var q = '한 모서리의 길이가 <b>' + a + ' cm</b>인 정육면체의 겉넓이는?';
    var correct = nOpt(S, ' cm²');
    var wrongs = [
      x6Opt(comma(V) + ' cm²', '그건 부피예요! 겉넓이는 면의 넓이를 모두 더한 거예요.', '한 면 ' + a + '×' + a + ' = ' + (a * a) + ' → × 6면 = ' + comma(S)),
      x6Opt(comma(a * a) + ' cm²', '한 면의 넓이만 구했어요. 정육면체는 면이 6개!', a + ' × ' + a + ' × 6 = ' + comma(S)),
      x6Opt(comma(4 * a * a) + ' cm²', '면을 4개만 더했어요. 정육면체는 면이 6개예요.', '6 × ' + (a * a) + ' = ' + comma(S)),
      x6Opt(comma(a * a * 6 + 6) + ' cm²', '6을 더했어요.', '6 × ' + (a * a) + ' = ' + comma(S) + ' cm²')
    ];
    var sol = solStep('① 한 면의 넓이', a + ' × ' + a + ' = ' + (a * a) + ' cm²');
    sol += solStep('② 6면', (a * a) + ' × 6 = ' + comma(S) + ' cm²');
    sol += '<div class="sol-why">💡 정육면체의 겉넓이 = (한 면의 넓이) × 6!</div><div class="sol-trap">🚨 면이 6개인데 4개만 더하지 않아요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, x6BoxSVG(a, a, a), { kind: 'x6_surfaceCube', a: a, S: S });
  }

  /* ---------- 6-프로 ⑤ : 1 m³는 몇 cm³? ---------- */
  function x6_m3ToCm3() {
    var ansT = '1,000,000 cm³';
    var q = '<b>1 m³</b>는 몇 cm³일까요?';
    var correct = sOpt(ansT);
    var wrongs = x6Pick3(ansT, [
      x6Opt('100 cm³', '1 m = 100 cm이지만, 부피는 세 방향이에요.', '100 × 100 × 100 = 1,000,000 cm³'),
      x6Opt('10,000 cm³', '100 × 100까지만 곱했어요. 높이도 100배!', '가로·세로·높이 모두 100배 → 100 × 100 × 100'),
      x6Opt('1,000 cm³', '100을 한 번만 곱했어요.', '100 × 100 × 100 = 1,000,000 cm³'),
      x6Opt('100,000 cm³', '0의 개수를 하나 덜 썼어요.', '100 × 100 = 10,000, 10,000 × 100 = 1,000,000 cm³')
    ]);
    var sol = solStep('① 1 m = 100 cm', '가로 100배, 세로 100배, 높이 100배');
    sol += solStep('② 세 방향으로 곱하기', '100 × 100 × 100 = 1,000,000 cm³');
    sol += '<div class="sol-why">💡 1 m³ = 100 cm × 100 cm × 100 cm = 1,000,000 cm³! (100배가 세 번!)</div><div class="sol-trap">🚨 100이 아니라 100 × 100 × 100이에요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, '', { kind: 'x6_m3ToCm3' });
  }

  /* ---------- 6-프로 ⑥ : m³ → cm³ 변환 ---------- */
  function x6_convertVol() {
    var K = rnd(2, 9), ans = K * 1000000;
    var ansT = comma(ans) + ' cm³';
    var q = '<b>' + K + ' m³</b>는 몇 cm³일까요?';
    var correct = nOpt(ans, ' cm³');
    var wrongs = [
      x6Wr(K * 100, '1 m³를 100 cm³로 생각했어요.', '1 m³ = 1,000,000 cm³ → ' + K + ' × 1,000,000 = ' + comma(ans)),
      x6Wr(K * 10000, '100 × 100까지만 생각했어요.', K + ' × 1,000,000 = ' + comma(ans)),
      x6Wr(K * 1000, '1000배로 생각했어요.', K + ' × 1,000,000 = ' + comma(ans)),
      x6Wr(K, '단위를 바꾸지 않았어요.', K + ' m³ = ' + K + ' × 1,000,000 cm³')
    ];
    var sol = solStep('① 1 m³ = 1,000,000 cm³', '100 × 100 × 100');
    sol += solStep('② 계산', K + ' × 1,000,000 = ' + comma(ans) + ' cm³');
    sol += '<div class="sol-why">💡 m³를 cm³로 바꿀 때는 1,000,000을 곱해요!</div><div class="sol-trap">🚨 길이 1 m = 100 cm처럼 100만 곱하면 안 돼요. 부피는 100을 세 번 곱해요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, '', { kind: 'x6_convertVol', K: K, ans: ans });
  }

  /* ---------- 6-프로 ⑦ : 정육면체의 겉넓이 → 한 모서리 ---------- */
  function x6_surfaceCubeMissingEdge() {
    var L = [[54, 3], [96, 4], [150, 5], [216, 6], [294, 7], [384, 8], [486, 9]];
    var it = pick(L), S = it[0], e = it[1];
    var ansT = e + ' cm';
    var q = '겉넓이가 <b>' + S + ' cm²</b>인 정육면체의 한 모서리의 길이는 몇 cm일까요?';
    var correct = nOpt(e, ' cm');
    var wrongs = [
      x6Opt('' + Math.round(S / 6 * 10) / 10 + ' cm', '한 면의 넓이(' + (e * e) + ')에서 멈췄어요.', '한 면 = ' + S + ' ÷ 6 = ' + (e * e) + ' → ' + e + ' × ' + e + ' = ' + (e * e) + ' → ' + e + ' cm'),
      x6Opt('' + Math.round(S / 12 * 10) / 10 + ' cm', '12는 모서리의 수예요. 겉넓이는 면 6개로 나눠요.', S + ' ÷ 6 = ' + (e * e) + ' → 한 모서리 ' + e + ' cm'),
      x6Opt((e + 1) + ' cm', '하나 더 크게 구했어요.', '한 면 ' + (e * e) + ' → ' + e + ' cm'),
      x6Opt((e - 1) + ' cm', '하나 더 작게 구했어요.', '한 면 ' + (e * e) + ' → ' + e + ' cm')
    ];
    var sol = solStep('① 한 면의 넓이', S + ' ÷ 6 = ' + (e * e) + ' cm²');
    sol += solStep('② 한 모서리', '같은 수 두 번 곱해서 ' + (e * e) + ' → ' + e + ' × ' + e + ' → ' + e + ' cm');
    sol += '<div class="sol-why">💡 겉넓이 ÷ 6 = 한 면의 넓이 → 한 면의 넓이로 한 모서리 찾기!</div><div class="sol-trap">🚨 겉넓이를 6으로 나눈 값은 ‘한 면의 넓이’이지 모서리가 아니에요.</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, '', { kind: 'x6_surfaceCubeMissingEdge', S: S, e: e });
  }

  /* ---------- 6-레전드 ① : 겉넓이와 가로·세로 → 높이 ---------- */
  function x6_surfaceMissingH() {
    var a = rnd(3, 7), b = rnd(2, 6), h = rnd(2, 5);
    var S = 2 * (a * b + (a + b) * h);
    var ansT = h + ' cm';
    var q = '가로 <b>' + a + ' cm</b>, 세로 <b>' + b + ' cm</b>인 직육면체의 겉넓이가 <b>' + S + ' cm²</b>예요. 높이는 몇 cm일까요?';
    var correct = nOpt(h, ' cm');
    var wrongs = [
      x6Opt('' + Math.round((S / 2 - a * b) / Math.max(a, b) * 10) / 10 + ' cm', '옆면 4개의 넓이를 한 변으로만 나눴어요.', '(높이×가로 + 높이×세로) = 높이 × (' + a + '+' + b + ') → ' + h + ' cm'),
      x6Opt('' + Math.round(S / (2 * (a + b)) * 10) / 10 + ' cm', '위·아래 면의 넓이를 빼지 않았어요.', 'S ÷ 2 = ' + (S / 2) + ', ' + (S / 2) + ' − ' + (a * b) + ' = ' + (S / 2 - a * b) + ' → ÷ ' + (a + b) + ' = ' + h),
      x6Opt((h + 1) + ' cm', '하나 더 크게 구했어요.', '(겉넓이 ÷ 2 − 가로×세로) ÷ (가로+세로) = ' + h),
      x6Opt('' + Math.round(S / 2 - a * b) + ' cm', '옆면 4개의 넓이 합에서 멈췄어요.', '옆면 넓이 합 ' + (S / 2 - a * b) + ' ÷ (' + a + '+' + b + ') = ' + h + ' cm')
    ];
    var sol = solStep('① 겉넓이 ÷ 2', S + ' ÷ 2 = ' + (S / 2) + ' cm² (세 쌍의 면 넓이 합)');
    sol += solStep('② 위·아래 면 빼기', (S / 2) + ' − ' + (a * b) + ' = ' + (S / 2 - a * b) + ' cm² (옆면 4개의 넓이 합)');
    sol += solStep('③ 높이', (S / 2 - a * b) + ' ÷ (' + a + ' + ' + b + ') = ' + h + ' cm');
    sol += '<div class="sol-why">💡 겉넓이 문제: 겉넓이 ÷ 2 → 밑면 빼기 → 모르는 쪽으로 나누기!</div><div class="sol-trap">🚨 겉넓이를 2로 나누는 걸 잊지 마세요. 마주 보는 면이 2개씩 있어요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, '', { kind: 'x6_surfaceMissingH', a: a, b: b, h: h, S: S });
  }

  /* ---------- 6-레전드 ② : 수조에 물을 높이까지 ---------- */
  function x6_volTank() {
    var a = pick([8, 10, 12, 6, 15, 20]), b = pick([5, 4, 6, 10, 8]), c = pick([6, 8, 10, 12]), h = rnd(2, c - 1);
    var V = a * b * h, full = a * b * c;
    var ansT = comma(V) + ' cm³';
    var q = '가로 <b>' + a + ' cm</b>, 세로 <b>' + b + ' cm</b>, 높이 <b>' + c + ' cm</b>인 직육면체 모양 수조에 물을 <b>높이 ' + h + ' cm</b>까지 채웠어요. 물의 부피는 몇 cm³일까요?';
    var correct = nOpt(V, ' cm³');
    var wrongs = [
      x6Wr(full, '수조를 가득 채운 부피를 구했어요. 물은 높이 ' + h + ' cm까지예요.', '물의 부피 = ' + a + ' × ' + b + ' × ' + h + ' = ' + comma(V) + ' cm³'),
      x6Wr(full - V, '물이 없는 빈 부분의 부피를 구했어요.', '물의 높이 ' + h + ' cm만 곱해요: ' + comma(V) + ' cm³'),
      x6Wr(a * b * c / 2, '수조의 절반으로 생각했어요. 높이가 ' + h + ' cm예요!', a + ' × ' + b + ' × ' + h + ' = ' + comma(V)),
      x6Wr(a + b + h, '세 수를 더했어요.', a + ' × ' + b + ' × ' + h + ' = ' + comma(V)),
      x6Wr(a * b, '한 층의 넓이만 구했어요. 높이 ' + h + '를 곱해요!', a + ' × ' + b + ' × ' + h + ' = ' + comma(V)),
      x6Wr(a * b * (h + 1), '높이를 하나 더 크게 잡았어요.', a + ' × ' + b + ' × ' + h + ' = ' + comma(V))
    ];
    var sol = solStep('① 물의 모양', '가로 ' + a + ', 세로 ' + b + ', 높이 ' + h + '인 직육면체');
    sol += solStep('② 부피', a + ' × ' + b + ' × ' + h + ' = ' + comma(V) + ' cm³');
    sol += '<div class="sol-why">💡 물의 높이만큼만 직육면체로 생각해요!</div><div class="sol-trap">🚨 수조 높이 ' + c + ' cm가 아니라 물 높이 ' + h + ' cm를 곱해요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, '', { kind: 'x6_volTank', a: a, b: b, c: c, h: h, V: V });
  }

  /* ---------- 6-레전드 ③ : 부피 → 정육면체의 겉넓이 ---------- */
  function x6_cubeSurfaceFromVol() {
    var L = [[8, 2], [27, 3], [64, 4], [125, 5], [216, 6], [1000, 10]];
    var it = pick(L), V = it[0], e = it[1], S = 6 * e * e;
    var ansT = comma(S) + ' cm²';
    var q = '부피가 <b>' + comma(V) + ' cm³</b>인 정육면체의 겉넓이는 몇 cm²일까요?';
    var correct = nOpt(S, ' cm²');
    var wrongs = [
      x6Sr(V, '부피를 그대로 겉넓이로 썼어요.', '한 모서리 ' + e + ' cm → 겉넓이 6 × ' + e + ' × ' + e + ' = ' + comma(S)),
      x6Sr(e * e, '한 면의 넓이(' + (e * e) + ')에서 멈췄어요.', '6 × ' + (e * e) + ' = ' + comma(S) + ' cm²'),
      x6Sr(e * e * e * 6, '부피에 6을 곱했어요.', '한 모서리 ' + e + ' → 겉넓이 6 × ' + e + ' × ' + e + ' = ' + comma(S)),
      x6Sr(4 * e * e, '면 4개만 더했어요.', '6 × ' + (e * e) + ' = ' + comma(S) + ' cm²')
    ];
    var sol = solStep('① 부피 → 한 모서리', e + ' × ' + e + ' × ' + e + ' = ' + comma(V) + ' → ' + e + ' cm');
    sol += solStep('② 한 면의 넓이', e + ' × ' + e + ' = ' + (e * e) + ' cm²');
    sol += solStep('③ 겉넓이', (e * e) + ' × 6 = ' + comma(S) + ' cm²');
    sol += '<div class="sol-why">💡 부피로 한 모서리를 먼저 찾고, 겉넓이 = 한 면 × 6!</div><div class="sol-trap">🚨 부피 ' + comma(V) + '에 6을 곱하는 게 아니에요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, '', { kind: 'x6_cubeSurfaceFromVol', V: V, e: e, S: S });
  }

  /* ---------- 6-레전드 ④ : 겉넓이 → 정육면체의 부피 ---------- */
  function x6_cubeVolFromSurface() {
    var L = [[54, 3], [96, 4], [150, 5], [216, 6], [384, 8], [600, 10], [294, 7]];
    var it = pick(L), S = it[0], e = it[1], V = e * e * e;
    var ansT = comma(V) + ' cm³';
    var q = '겉넓이가 <b>' + S + ' cm²</b>인 정육면체의 부피는 몇 cm³일까요?';
    var correct = nOpt(V, ' cm³');
    var wrongs = [
      x6Wr(S, '겉넓이를 그대로 부피로 썼어요.', '한 면 = ' + S + ' ÷ 6 = ' + (e * e) + ' → 한 모서리 ' + e + ' cm → 부피 ' + comma(V)),
      x6Wr(e * e, '한 면의 넓이(' + (e * e) + ')에서 멈췄어요.', e + ' × ' + e + ' × ' + e + ' = ' + comma(V)),
      x6Wr(S * e, '겉넓이에 모서리를 곱했어요.', '부피 = ' + e + ' × ' + e + ' × ' + e + ' = ' + comma(V)),
      x6Wr(Math.round(Math.pow(S / 6, 1.5)) + 1, '계산이 조금 어긋났어요.', e + ' × ' + e + ' × ' + e + ' = ' + comma(V))
    ];
    var sol = solStep('① 한 면의 넓이', S + ' ÷ 6 = ' + (e * e) + ' cm²');
    sol += solStep('② 한 모서리', e + ' × ' + e + ' = ' + (e * e) + ' → ' + e + ' cm');
    sol += solStep('③ 부피', e + ' × ' + e + ' × ' + e + ' = ' + comma(V) + ' cm³');
    sol += '<div class="sol-why">💡 겉넓이 ÷ 6 → 한 면 → 한 모서리 → 부피!</div><div class="sol-trap">🚨 겉넓이 ' + S + '를 그대로 부피로 쓰면 안 돼요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, '', { kind: 'x6_cubeVolFromSurface', S: S, e: e, V: V });
  }

  /* ---------- 6-레전드 ⑤ : 작은 정육면체를 쌓아 큰 정육면체 ---------- */
  function x6_twoCubesVol() {
    var e = pick([2, 3, 4, 5]), cnt = e * e * e;
    var ansT = e + ' cm';
    var q = '한 모서리가 <b>1 cm</b>인 작은 정육면체 <b>' + cnt + '개</b>로 가장 큰 정육면체를 만들었어요. 만든 정육면체의 한 모서리는 몇 cm일까요?';
    var correct = nOpt(e, ' cm');
    var wrongs = [
      x6Opt('' + Math.round(cnt / 3 * 10) / 10 + ' cm', '개수를 3으로 나눴어요.', e + ' × ' + e + ' × ' + e + ' = ' + cnt + ' → 한 모서리 ' + e + ' cm'),
      x6Opt('' + Math.round(cnt / 6 * 10) / 10 + ' cm', '면 6개처럼 6으로 나눴어요.', e + ' × ' + e + ' × ' + e + ' = ' + cnt + ' → ' + e + ' cm'),
      x6Opt((e + 1) + ' cm', '하나 더 크게 구했어요.', e + ' × ' + e + ' × ' + e + ' = ' + cnt),
      x6Opt(cnt + ' cm', '개수를 그대로 길이로 썼어요.', e + ' × ' + e + ' × ' + e + ' = ' + cnt + ' → 한 모서리 ' + e + ' cm')
    ];
    var sol = solStep('① 큰 정육면체의 부피', '1 cm³짜리 ' + cnt + '개 → 부피 ' + cnt + ' cm³');
    sol += solStep('② 한 모서리', e + ' × ' + e + ' × ' + e + ' = ' + cnt + ' → ' + e + ' cm');
    sol += solStep('③ 확인', '한 줄 ' + e + '개 → 한 층 ' + (e * e) + '개 → ' + e + '층 = ' + cnt + '개 ✓');
    sol += '<div class="sol-why">💡 작은 정육면체의 개수 = 큰 정육면체의 부피(cm³)!</div><div class="sol-trap">🚨 ' + cnt + ' ÷ 3 = ' + Math.round(cnt / 3 * 10) / 10 + '처럼 나누지 않아요. 같은 수를 세 번 곱해서 ' + cnt + '가 되는 수!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, '', { kind: 'x6_twoCubesVol', e: e, cnt: cnt });
  }

  /* ---------- 6-레전드 ⑥ : 수조의 절반까지 물 ---------- */
  function x6_volumeHalf() {
    var a = pick([4, 6, 8, 10, 12]), b = pick([5, 6, 10, 4, 8]), c = pick([6, 8, 10, 12]);
    var full = a * b * c, half = full / 2;
    var ansT = comma(half) + ' cm³';
    var q = '가로 <b>' + a + ' cm</b>, 세로 <b>' + b + ' cm</b>, 높이 <b>' + c + ' cm</b>인 수조에 물을 <b>가득 찬 높이의 절반</b>까지 채웠어요. 물의 부피는 몇 cm³일까요?';
    var correct = nOpt(half, ' cm³');
    var wrongs = [
      x6Wr(full, '가득 찼을 때의 부피를 구했어요. 절반이에요!', full + ' ÷ 2 = ' + comma(half) + ' cm³'),
      x6Wr(a * b * (c / 2) * 2, '두 배로 계산했어요.', '수조의 절반 = 높이 ' + (c / 2) + ' cm → ' + a + ' × ' + b + ' × ' + (c / 2) + ' = ' + comma(half)),
      x6Wr(Math.round(a * b * c / 4), '4분의 1로 계산했어요.', '절반 = ÷ 2 → ' + comma(half)),
      x6Wr(a + b + c, '세 변을 더했어요.', a + ' × ' + b + ' × ' + c + ' ÷ 2 = ' + comma(half))
    ];
    var sol = solStep('① 가득 찬 부피', a + ' × ' + b + ' × ' + c + ' = ' + comma(full) + ' cm³');
    sol += solStep('② 절반', comma(full) + ' ÷ 2 = ' + comma(half) + ' cm³ (높이가 ' + (c / 2) + ' cm인 것과 같아요)');
    sol += '<div class="sol-why">💡 절반 높이 = 높이를 2로 나눈 것과 같아요!</div><div class="sol-trap">🚨 가득 찬 부피를 그대로 쓰지 마세요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, '', { kind: 'x6_volumeHalf', a: a, b: b, c: c, full: full, half: half });
  }

  /* ---------- 6-문장제 ① : 선물 상자 부피 ---------- */
  function x6_storyGift() {
    var a = pick([30, 25, 40, 20, 15]), b = pick([20, 15, 25, 10, 12]), c = pick([15, 10, 20, 8, 12]);
    var V = a * b * c;
    var ansT = comma(V) + ' cm³';
    var q = '민수가 친구에게 줄 선물을 직육면체 모양 상자에 담으려고 해요. 상자의 가로는 <b>' + a + ' cm</b>, 세로는 <b>' + b + ' cm</b>, 높이는 <b>' + c + ' cm</b>예요.<br>이 상자의 부피는 몇 cm³일까요?';
    var correct = nOpt(V, ' cm³');
    var wrongs = [
      x6Wr(2 * (a * b + b * c + c * a), '겉넓이를 구했어요. 부피는 가로×세로×높이!', a + ' × ' + b + ' × ' + c + ' = ' + comma(V) + ' cm³'),
      x6Wr(a + b + c, '세 길이를 더했어요.', a + ' × ' + b + ' × ' + c + ' = ' + comma(V)),
      x6Wr(a * b * c / 1000, 'cm를 m로 바꿔 버렸어요. 단위는 cm³ 그대로예요.', comma(V) + ' cm³'),
      x6Wr(a * b + c, '가로×세로에 높이를 더했어요. 높이만큼 곱해요!', a + ' × ' + b + ' × ' + c + ' = ' + comma(V))
    ];
    var sol = solStep('① 한 층에 들어가는 쌓기나무', a + ' × ' + b + ' = ' + (a * b) + '개');
    sol += solStep('② ' + c + '층', (a * b) + ' × ' + c + ' = ' + comma(V) + ' cm³');
    sol += '<div class="sol-why">💡 상자의 부피 = 가로 × 세로 × 높이!</div><div class="sol-trap">🚨 겉넓이(포장지 넓이)와 부피를 헷갈리지 마세요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, x6BoxSVG(a, b, c), { kind: 'x6_storyGift', a: a, b: b, c: c, V: V });
  }

  /* ---------- 6-문장제 ② : 수족관 물의 부피 ---------- */
  function x6_storyTank() {
    var a = pick([50, 60, 40, 80]), b = pick([40, 30, 50, 20]), c = pick([30, 40, 50, 25]), h = pick([10, 15, 20, 25]);
    if (h >= c) h = 10;
    var V = a * b * h, full = a * b * c;
    var ansT = comma(V) + ' cm³';
    var q = '가로 <b>' + a + ' cm</b>, 세로 <b>' + b + ' cm</b>, 높이 <b>' + c + ' cm</b>인 직육면체 모양 수족관에 물을 <b>' + h + ' cm</b> 높이까지 채웠어요.<br>수족관에 들어 있는 물의 부피는 몇 cm³일까요?';
    var correct = nOpt(V, ' cm³');
    var wrongs = [
      x6Wr(full, '수족관을 가득 채운 부피를 구했어요. 물은 ' + h + ' cm 높이까지예요.', a + ' × ' + b + ' × ' + h + ' = ' + comma(V)),
      x6Wr(a * b * c - V, '빈 공간의 부피를 구했어요.', '물의 부피 = ' + a + ' × ' + b + ' × ' + h + ' = ' + comma(V) + ' cm³'),
      x6Wr(a * b + h, '가로×세로에 높이를 더했어요.', '물의 높이 ' + h + '를 곱해요: ' + comma(V) + ' cm³'),
      x6Wr(a + b + h, '세 수를 더했어요.', a + ' × ' + b + ' × ' + h + ' = ' + comma(V))
    ];
    var sol = solStep('① 물의 모양', '가로 ' + a + ', 세로 ' + b + ', 높이 ' + h + '인 직육면체');
    sol += solStep('② 부피', a + ' × ' + b + ' × ' + h + ' = ' + comma(V) + ' cm³');
    sol += '<div class="sol-why">💡 물의 부피 = 가로 × 세로 × (물의 높이)!</div><div class="sol-trap">🚨 수족관 높이 ' + c + ' cm가 아니라 물 높이 ' + h + ' cm를 곱해요.</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, '', { kind: 'x6_storyTank', a: a, b: b, c: c, h: h, V: V });
  }

  /* ---------- 6-문장제 ③ : 포장지 (겉넓이) ---------- */
  function x6_storyWrap() {
    var a = pick([25, 20, 30, 15, 18]), b = pick([12, 10, 15, 8, 14]), c = pick([10, 8, 12, 6, 9]);
    var S = 2 * (a * b + b * c + c * a);
    var ansT = comma(S) + ' cm²';
    var q = '직육면체 모양 선물 상자(가로 <b>' + a + ' cm</b>, 세로 <b>' + b + ' cm</b>, 높이 <b>' + c + ' cm</b>)를 포장지로 빈틈없이 감싸려고 해요.<br>필요한 포장지의 넓이는 적어도 몇 cm²일까요?';
    var correct = nOpt(S, ' cm²');
    var wrongs = [
      x6Wr(a * b * c, '부피를 구했어요. 포장지의 넓이는 겉넓이예요!', '2 × (' + (a * b) + ' + ' + (b * c) + ' + ' + (c * a) + ') = ' + comma(S)),
      x6Sr(S / 2, '마주 보는 면이 2개씩 있어요. 2를 곱해야 해요.', '2 × (' + (a * b) + ' + ' + (b * c) + ' + ' + (c * a) + ') = ' + comma(S) + ' cm²'),
      x6Sr(a * b, '한 면(밑면)의 넓이만 구했어요.', '모든 6개의 면을 더해요: ' + comma(S) + ' cm²'),
      x6Sr(2 * (a + b + c), '모서리 길이의 합을 구했어요.', '면의 넓이를 더해요: ' + comma(S) + ' cm²')
    ];
    var sol = solStep('① 세 쌍의 면', '가로×세로 ' + (a * b) + ' · 세로×높이 ' + (b * c) + ' · 높이×가로 ' + (c * a));
    sol += solStep('② 겉넓이', '2 × (' + (a * b) + ' + ' + (b * c) + ' + ' + (c * a) + ') = ' + comma(S) + ' cm²');
    sol += '<div class="sol-why">💡 상자를 감싸는 포장지의 넓이 = 겉넓이 = 2 × (가로×세로 + 세로×높이 + 높이×가로)!</div><div class="sol-trap">🚨 부피(가로×세로×높이)가 아니라 겉넓이예요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, x6BoxSVG(a, b, c), { kind: 'x6_storyWrap', a: a, b: b, c: c, S: S });
  }

  /* ---------- 6-문장제 ④ : 쌓기나무로 쌓기 ---------- */
  function x6_storyCubes() {
    var a = rnd(4, 8), b = rnd(3, 6), c = rnd(2, 5), ans = a * b * c;
    var ansT = comma(ans) + '개';
    var q = '한 모서리가 1 cm인 쌓기나무를 바닥에 <b>가로 ' + a + '개</b>, <b>세로 ' + b + '개</b>씩 놓고, <b>' + c + '층</b>으로 쌓았어요.<br>쌓기나무는 모두 몇 개일까요?';
    var correct = nOpt(ans, '개');
    var wrongs = [
      x6Opt(comma(a * b) + '개', '한 층의 개수만 셌어요. ' + c + '층이에요!', (a * b) + ' × ' + c + ' = ' + comma(ans) + '개'),
      x6Opt(comma(a + b + c) + '개', '더했어요. 곱해야 해요.', a + ' × ' + b + ' × ' + c + ' = ' + comma(ans)),
      x6Opt(comma(a * b + c) + '개', '한 층에 층 수를 더했어요.', (a * b) + ' × ' + c + ' = ' + comma(ans)),
      x6Opt(comma(ans + a * b) + '개', '한 층을 더 셌어요.', a + ' × ' + b + ' × ' + c + ' = ' + comma(ans))
    ];
    var sol = solStep('① 한 층의 개수', a + ' × ' + b + ' = ' + (a * b) + '개');
    sol += solStep('② 층만큼 곱하기', (a * b) + ' × ' + c + ' = ' + comma(ans) + '개');
    sol += '<div class="sol-why">💡 쌓기나무 전체 개수 = 가로 × 세로 × 높이(층수)!</div><div class="sol-trap">🚨 한 층만 세면 ' + (a * b) + '개예요. ' + c + '층을 곱해요!</div><div class="sol-final">정답: ' + ansT + '</div>';
    return mkQ(6, q, correct, wrongs, sol, x6CubeStackSVG(a, b, c), { kind: 'x6_storyCubes', a: a, b: b, c: c, ans: ans });
  }

  var S6_EASY = [x6_volumeCuboid, x6_volumeCube, x6_unitCubeCount, x6_unitCubeDef, x6_facePairs, x6_surfaceCuboid];
  var S6_HARD = [x6_volumeMissingH, x6_volumeMissingB, x6_cubeEdgeFromVolume, x6_surfaceCube, x6_m3ToCm3, x6_convertVol, x6_surfaceCubeMissingEdge];
  var S6_DEEP = [x6_surfaceMissingH, x6_volTank, x6_cubeSurfaceFromVol, x6_cubeVolFromSurface, x6_twoCubesVol, x6_volumeHalf];
  var S6_STORY = [['x6_storyGift', x6_storyGift], ['x6_storyTank', x6_storyTank], ['x6_storyWrap', x6_storyWrap], ['x6_storyCubes', x6_storyCubes]];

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
      ['결론', '1보다 큰 수로 나누면 몫은 1/(나누는 수)배가 되어 <b>작아져요</b>.']
    ], '', '나눗셈은 × (1/나누는 수). 나누는 수가 1보다 크면 1/(나누는 수) < 1이라서 작아져요.', '0으로 나누기는 할 수 없고, 1보다 작은 수로 나누면 오히려 커져요!', '1보다 큰 수');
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
    ], '', '각기둥의 꼭짓점 = 위·아래 밑면에 변 수만큼씩 → <b>변 수 × 2</b>!', '위·아래 두 밑면을 모두 세야 해요. 한 밑면만 세면 ' + m.n + '개!', (2 * m.n) + '개');
  };
  S61_EASY.x2_prismEdges = function (q, m) {
    return ezPack61([
      ['모서리를 세 종류로 나누기', '아래 밑면 ' + m.n + '개 + 위 밑면 ' + m.n + '개 + 세로 모서리 ' + m.n + '개'],
      ['더해요', m.n + ' + ' + m.n + ' + ' + m.n + ' = <b>' + (3 * m.n) + '개</b> (3 × ' + m.n + ')']
    ], ezChips61(m.n, '세로 모서리', '|'), '각기둥의 모서리 = 밑면 2개(변 수 + 변 수) + 세로 모서리 변 수만큼 → <b>변 수 × 3</b>!', '세로 모서리 ' + m.n + '개를 빼먹으면 변 수 × 2 = ' + (2 * m.n) + '개가 되어 틀려요!', (3 * m.n) + '개');
  };
  S61_EASY.x2_pyramidFaces = function (q, m) {
    return ezPack61([
      ['면을 세어요', '아래 밑면 1개 + 꼭대기로 모이는 삼각형 옆면 ' + m.n + '개', ezChips61(m.n, '옆면', '△')],
      ['더해요', '1 + ' + m.n + ' = <b>' + (m.n + 1) + '개</b>']
    ], '', '각뿔의 면 = 밑면 1개 + 옆면 변 수만큼 → <b>변 수 + 1</b>!', '밑면 1개를 빼먹고 옆면만 세면 ' + m.n + '개가 되어 틀려요!', (m.n + 1) + '개');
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
    ], ezChips61(m.n, '옆 모서리', '/'), '', '각뿔의 모서리 = 밑면 변 수만큼 + 옆 모서리 변 수만큼 → <b>변 수 × 2</b>!', '변 수 × 3은 각기둥의 모서리 공식이에요. 각뿔은 세로 모서리가 없어요!', (2 * m.n) + '개');
  };
  S61_EASY.x2_pyramidVertices = function (q, m) {
    return ezPack61([
      ['꼭짓점을 찾아요', '밑면의 꼭짓점 ' + m.n + '개 + 꼭대기의 뾰족한 꼭짓점 1개'],
      ['더해요', m.n + ' + 1 = <b>' + (m.n + 1) + '개</b>']
    ], ezChips61(m.n, '밑면', '점') + '<div class="ez-line"><span class="ez-name">꼭대기</span><span class="ez-chip best">점 1개</span></div>', '각뿔의 꼭짓점 = 밑면 변 수만큼 + 꼭대기 1개 → <b>변 수 + 1</b>!', '꼭대기 꼭짓점 1개를 빼먹으면 ' + m.n + '개가 되어 틀려요!', (m.n + 1) + '개');
  };
  S61_EASY.x2_prismFaces = function (q, m) {
    return ezPack61([
      ['면을 세어요', '위 밑면 1개 + 아래 밑면 1개 + 옆면 ' + m.n + '개', ezChips61(m.n, '옆면', '□')],
      ['더해요', '2 + ' + m.n + ' = <b>' + (m.n + 2) + '개</b>']
    ], '', '각기둥의 면 = 밑면 2개 + 옆면 변 수만큼 → <b>변 수 + 2</b>!', '변 수 + 1은 각뿔의 면 공식! 각기둥은 밑면이 2개라 변 수 + 2예요.', (m.n + 2) + '개');
  };
  S61_EASY.x2_namedCount = function (q, m) {
    var nm = shapeName(m.shape, m.n);
    var whatLabel = { faces: '면', edges: '모서리', vertices: '꼭짓점' }[m.what];
    var f = m.shape === 'prism'
      ? (m.what === 'faces' ? '밑면 2개 + 옆면 ' + m.n + '개 = ' + (m.n + 2) + '개' : m.what === 'edges' ? '밑면 모서리 ' + m.n + ' + ' + m.n + ' + 세로 ' + m.n + ' = ' + (3 * m.n) + '개' : '위 ' + m.n + ' + 아래 ' + m.n + ' = ' + (2 * m.n) + '개')
      : (m.what === 'faces' ? '밑면 1개 + 옆면 ' + m.n + '개 = ' + (m.n + 1) + '개' : m.what === 'edges' ? '밑면 ' + m.n + ' + 옆 ' + m.n + ' = ' + (2 * m.n) + '개' : '밑면 ' + m.n + ' + 꼭대기 1 = ' + (m.n + 1) + '개');
    return ezPack61([
      ['밑면의 모양', nm + '의 밑면은 ' + polyName(m.n) + '형 → 변 수 = ' + m.n],
      [whatLabel + ' 세기', f]
    ], '', '각기둥: 면 변 수 + 2 · 모서리 변 수 × 3 · 꼭짓점 변 수 × 2 / 각뿔: 면 변 수 + 1 · 모서리 변 수 × 2 · 꼭짓점 변 수 + 1', '각기둥과 각뿔의 공식을 바꿔 쓰지 않도록!', /(\d+)개$/.exec(f)[1] + '개');
  };
  S61_EASY.x2_fromCountFindShape = function (q, m) {
    var nm = shapeName(m.shape, m.n);
    var whatLabel = { faces: '면', edges: '모서리', vertices: '꼭짓점' }[m.what];
    var eq = m.shape === 'prism'
      ? (m.what === 'vertices' ? '변 수 × 2 = ' + m.cnt + ' → 변 수 = ' + m.n : m.what === 'edges' ? '변 수 × 3 = ' + m.cnt + ' → 변 수 = ' + m.n : '변 수 + 2 = ' + m.cnt + ' → 변 수 = ' + m.n)
      : (m.what === 'edges' ? '변 수 × 2 = ' + m.cnt + ' → 변 수 = ' + m.n : '변 수 + 1 = ' + m.cnt + ' → 변 수 = ' + m.n);
    return ezPack61([
      ['공식 세우기', (m.shape === 'prism' ? (m.what === 'vertices' ? '각기둥의 꼭짓점 = 변 수 × 2' : m.what === 'edges' ? '각기둥의 모서리 = 변 수 × 3' : '각기둥의 면 = 변 수 + 2') : (m.what === 'edges' ? '각뿔의 모서리 = 변 수 × 2' : m.what === 'vertices' ? '각뿔의 꼭짓점 = 변 수 + 1' : '각뿔의 면 = 변 수 + 1')) + ' = ' + m.cnt],
      ['변 수 구하기', eq],
      ['이름', '밑면이 ' + polyName(m.n) + '형 → <b>' + nm + '</b>']
    ], '', '개수에서 변 수(밑면의 변의 수)를 먼저 구하면 도형의 이름을 알 수 있어요.', '각기둥 공식과 각뿔 공식을 섞지 말고, 주어진 개수에 맞는 공식을 써요.', nm);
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
      ['면의 수', '변 수 + 2 = ' + m.n + ' + 2 = ' + (m.n + 2) + '개'],
      ['꼭짓점 수', '변 수 × 2 = 2 × ' + m.n + ' = ' + (2 * m.n) + '개'],
      ['더하기', (m.n + 2) + ' + ' + (2 * m.n) + ' = <b>' + (3 * m.n + 2) + '개</b> (변 수 × 3 + 2)']
    ], '', '(변 수 + 2) + 변 수 × 2 = <b>변 수 × 3 + 2</b>! 변 수 = ' + m.n + '을 넣으면 ' + (3 * m.n + 2) + '예요.', '변 수 × 3(모서리 수)이나 변 수 × 2 + 2(꼭짓점을 변 수로 셈)와 헷갈리지 마세요!', (3 * m.n + 2) + '개');
  };
  S61_EASY.x2_deepFromEdges = function (q, m) {
    return ezPack61([
      ['공식 세우기', '각기둥의 모서리 = 변 수 × 3 → 변 수 × 3 = ' + m.cnt],
      ['변 수 구하기', '변 수 = ' + m.cnt + ' ÷ 3 = ' + m.n],
      ['이름', '밑면이 ' + polyName(m.n) + '형 → <b>' + polyName(m.n) + '기둥</b>']
    ], '', '모서리 수에서 변 수를 구할 때 각기둥이면 3으로 나눠요(각뿔이면 2로 나눠요).', '변 수 × 3 = ' + m.cnt + '에서 변 수를 구할 때 나누기를 잊지 마세요!', polyName(m.n) + '기둥');
  };
  S61_EASY.x2_deepDiffPrismPyr = function (q, m) {
    return ezPack61([
      ['각기둥의 모서리', '변 수 × 3 = 3 × ' + m.n + ' = ' + (3 * m.n) + '개'],
      ['각뿔의 모서리', '변 수 × 2 = 2 × ' + m.n + ' = ' + (2 * m.n) + '개'],
      ['빼기', (3 * m.n) + ' − ' + (2 * m.n) + ' = <b>' + m.n + '개</b> (변 수 × 3 − 변 수 × 2 = 변 수)']
    ], '', '각기둥은 세로 모서리 변 수만큼 더 있어요. 그래서 모서리 수의 차는 <b>변 수</b>만큼!', '면의 수 차이(1)와 헷갈리지 마세요! 모서리 수 차이는 변 수만큼예요.', m.n + '개');
  };
  S61_EASY.x2_deepFacesToV = function (q, m) {
    return ezPack61([
      ['면의 수로 변 수 찾기', '변 수 + 2 = ' + m.cnt + ' → 변 수 = ' + m.cnt + ' − 2 = ' + m.n],
      ['밑면의 모양', '밑면은 ' + polyName(m.n) + '형 → ' + polyName(m.n) + '기둥'],
      ['꼭짓점 수', '변 수 × 2 = 2 × ' + m.n + ' = <b>' + (2 * m.n) + '개</b>']
    ], '', '면의 수에서 먼저 <b>변 수 = 면의 수 − 2</b>를 구한 다음 변 수 × 2로 꼭짓점을 구해요.', '면의 수 ' + m.cnt + '을 그대로 답으로 쓰면 안 돼요!', (2 * m.n) + '개');
  };
  S61_EASY.x2_deepNetCount = function (q, m) {
    var nm = shapeName(m.shape, m.n);
    var label = m.what === 'edges' ? '모서리' : '꼭짓점';
    var ansN = m.shape === 'prism' ? (m.what === 'edges' ? 3 * m.n : 2 * m.n) : (m.what === 'edges' ? 2 * m.n : m.n + 1);
    var f = m.shape === 'prism'
      ? (m.what === 'edges' ? '각기둥의 모서리 = 변 수 × 3 = 3 × ' + m.n + ' = ' + ansN + '개' : '각기둥의 꼭짓점 = 변 수 × 2 = 2 × ' + m.n + ' = ' + ansN + '개')
      : (m.what === 'edges' ? '각뿔의 모서리 = 변 수 × 2 = 2 × ' + m.n + ' = ' + ansN + '개' : '각뿔의 꼭짓점 = 변 수 + 1 = ' + m.n + ' + 1 = ' + ansN + '개');
    return ezPack61([
      ['전개도에서 도형 알기', (m.shape === 'prism' ? '옆면 직사각형 ' + m.n + '개, 밑면 ' + polyName(m.n) + '형 2개 → ' : '옆면 삼각형 ' + m.n + '개, 밑면 ' + polyName(m.n) + '형 1개 → ') + '<b>' + nm + '</b>'],
      [label + ' 수 구하기', f]
    ], '', '전개도만 보고 각기둥/각뿔과 변 수를 알아낸 다음 공식에 넣어요.', '옆면이 직사각형이면 각기둥(모서리 변 수 × 3), 삼각형이면 각뿔(모서리 변 수 × 2)!', ansN + '개');
  };
  S61_EASY.x2_storyTent = function (q, m) {
    return ezPack61([
      ['무엇을 구하나요?', '골조 막대 = 입체도형의 <b>모서리</b> → ' + polyName(m.n) + '기둥의 모서리 수'],
      ['공식 세우기', '각기둥의 모서리 = 변 수 × 3 = 3 × ' + m.n],
      ['계산', '3 × ' + m.n + ' = <b>' + (3 * m.n) + '개</b>']
    ], ezChips61(m.n, '세로 막대', '|'), '텐트 골조 막대 = 모서리! 밑면 모서리 ' + m.n + ' + ' + m.n + ' + 세로 ' + m.n + ' = ' + (3 * m.n) + '개.', '세로 막대 ' + m.n + '개를 빼먹지 마세요!', (3 * m.n) + '개');
  };
  S61_EASY.x2_storyTower = function (q, m) {
    return ezPack61([
      ['무엇을 구하나요?', '꼭짓점마다 공 → ' + polyName(m.n) + '뿔의 <b>꼭짓점 수</b>'],
      ['공식 세우기', '각뿔의 꼭짓점 = 변 수 + 1 = ' + m.n + ' + 1'],
      ['계산', m.n + ' + 1 = <b>' + (m.n + 1) + '개</b> (밑면 ' + m.n + '개 + 꼭대기 1개)']
    ], '', '각뿔의 꼭짓점 = 밑면 변 수만큼 + 꼭대기 1개 = 변 수 + 1!', '꼭대기 꼭짓점 1개를 빼먹으면 ' + m.n + '개가 되어 틀려요.', (m.n + 1) + '개');
  };
  S61_EASY.x2_storyBox = function (q, m) {
    return ezPack61([
      ['어떤 각기둥인가요?', '옆면 직사각형 ' + m.n + '개 → 밑면이 ' + polyName(m.n) + '형인 ' + polyName(m.n) + '기둥'],
      ['공식 세우기', '각기둥의 면 = 변 수 + 2 = ' + m.n + ' + 2 (밑면 2장 + 옆면 ' + m.n + '장)'],
      ['계산', '2 + ' + m.n + ' = <b>' + (m.n + 2) + '장</b>']
    ], '', '옆면의 개수 = 밑면의 변 수! 면 = 밑면 2장 + 옆면 변 수만큼 = 변 수 + 2장.', '옆면 ' + m.n + '장만 세면 밑면 2장을 빼먹어요!', (m.n + 2) + '장');
  };
  S61_EASY.x2_storyTrophy = function (q, m) {
    return ezPack61([
      ['무엇을 구하나요?', '모서리를 감싸는 막대 → ' + polyName(m.n) + '뿔의 <b>모서리 수</b>'],
      ['공식 세우기', '각뿔의 모서리 = 밑면 ' + m.n + '개 + 옆 모서리 ' + m.n + '개 = 변 수 × 2'],
      ['계산', '2 × ' + m.n + ' = <b>' + (2 * m.n) + '개</b>']
    ], ezChips61(m.n, '옆 모서리', '/'), '각뿔의 모서리 = 밑면 변 수만큼 + 옆 모서리 변 수만큼 = 변 수 × 2!', '변 수 × 3은 각기둥의 모서리 공식이에요. 각뿔에는 세로 모서리가 없어요!', (2 * m.n) + '개');
  };
  S61_EASY.x2_storyBallBox = function (q, m) {
    return ezPack61([
      ['무엇을 구하나요?', '꼭짓점마다 스티커 → ' + polyName(m.n) + '기둥의 <b>꼭짓점 수</b>'],
      ['공식 세우기', '각기둥의 꼭짓점 = 변 수 × 2 (위 밑면 ' + m.n + '개 + 아래 밑면 ' + m.n + '개)'],
      ['계산', '2 × ' + m.n + ' = <b>' + (2 * m.n) + '장</b>']
    ], ezChips61(m.n, '위 밑면', '점') + ezChips61(m.n, '아래 밑면', '점'), '위·아래 밑면에 꼭짓점이 ' + m.n + '개씩 있어요. 변 수 × 2 = ' + (2 * m.n) + '개!', '밑면 한 개만 세면 ' + m.n + '개가 되어 틀려요!', (2 * m.n) + '장');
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
     6-1 쉬운 풀이 (EaglesEasy 확장) — 4~6단원 (v5.9.2)
     S61_EASY[kind] = function (q, m, ansText) → ezPack61(...)
     ============================================================ */

  /* ---------- UNIT 4 : 비와 비율 ---------- */
  S61_EASY.x4_ratioForm = function (q, m) {
    return ezPack61([
      ['차례 정하기', m.a + '을(를) 먼저, ' + m.b + '을(를) 나중에 써요.'],
      ['기호 : 로 나타내기', m.a + ' ' + m.na + '개 : ' + m.b + ' ' + m.nb + '개 → <b>' + m.na + ' : ' + m.nb + '</b>']
    ], '', '비는 두 수의 차례를 정해 ‘:’로 나타내요.', '차례를 바꾸면 다른 비가 돼요!', q.ansHtml);
  };
  S61_EASY.x4_readRatio = function (q, m) {
    return ezPack61([
      ['읽는 방법', '‘:’는 ‘대’라고 읽어요.'],
      ['앞에서부터', m.a + ' 대 ' + m.b]
    ], '', 'a : b는 ‘a 대 b’라고 읽어요.', '‘:’를 ÷, ×로 읽지 않아요!', q.ansHtml);
  };
  S61_EASY.x4_ratioToRateFrac = function (q, m) {
    return ezPack61([
      ['기준량 찾기', '‘:’ 뒤의 ' + m.b + '가 기준량이에요.', ezBar61(m.a, m.b, fracHTML(m.a, m.b, 'sm'))],
      ['비율 = 비교하는 양 ÷ 기준량', m.a + ' ÷ ' + m.b + ' = ' + fracHTML(m.a, m.b)]
    ], '', '비율은 ‘:’ 앞의 수를 ‘:’ 뒤의 수로 나눈 값이에요.', m.b + ' ÷ ' + m.a + '처럼 거꾸로 나누지 마세요!', q.ansHtml);
  };
  S61_EASY.x4_rateToPercentInt = function (q, m) {
    return ezPack61([
      ['백분율의 뜻', '비율에 100을 곱하고 %를 붙여요.', ezBar61(m.pct, 100, m.pct + '%')],
      ['계산', m.dTxt + ' × 100 = ' + m.pct + ' → ' + m.pct + '%']
    ], '', '비율 1 = 100%, 0.01 = 1%예요.', '소수점을 오른쪽으로 두 칸 옮겨요!', q.ansHtml);
  };
  S61_EASY.x4_fracToPercent = function (q, m) {
    return ezPack61([
      ['분수 → 소수', m.a + ' ÷ ' + m.b + ' = ' + (m.a / m.b), ezBar61(m.pct, 100, m.pct + '%')],
      ['× 100 → %', (m.a / m.b) + ' × 100 = ' + m.pct + ' → ' + m.pct + '%']
    ], '', '분수 비율은 (분자 ÷ 분모) × 100으로 %로 바꿔요.', '분모를 그대로 %로 쓰면 안 돼요!', q.ansHtml);
  };
  S61_EASY.x4_simplifyRatio = function (q, m) {
    return ezPack61([
      ['공약수 찾기', m.a + '와 ' + m.b + '를 둘 다 ' + m.k + '으로 나눌 수 있어요.'],
      ['두 수를 모두 나누기', m.a + ' ÷ ' + m.k + ' = ' + m.sa + ', ' + m.b + ' ÷ ' + m.k + ' = ' + m.sb],
      ['가장 간단한 비', m.sa + ' : ' + m.sb]
    ], '', '가장 간단한 자연수의 비 = 두 수를 최대공약수로 나눈 비!', '한쪽 수만 나누면 비율이 달라져요.', q.ansHtml);
  };
  S61_EASY.x4_percentMeaning = function (q, m) {
    return ezPack61([
      ['백분율의 뜻', '전체를 100으로 보았을 때의 비율이에요.', ezBar61(m.P, 100, m.P + '%')],
      ['' + m.P + '%', '전체(100) 중 ' + m.P + '만큼 → ' + m.P + '% = ' + fracHTML(m.P, 100)]
    ], '', '%는 ‘100분의 몇’을 뜻해요.', '‘' + m.P + '개 중 1개’가 아니라 ‘100 중 ' + m.P + '’예요!', q.ansHtml);
  };
  S61_EASY.x4_rateFracOfTotal = function (q, m) {
    return ezPack61([
      ['비율 구하기', '색칠한 칸 ÷ 전체 칸 = ' + m.n + ' ÷ ' + m.total + ' = ' + (m.n / m.total), ezBar61(m.n, m.total, m.n + '칸')],
      ['백분율로', (m.n / m.total) + ' × 100 = ' + m.pct + '%']
    ], '', '백분율 = (비교하는 양) ÷ (기준량) × 100!', '색칠한 칸 수를 그대로 %로 쓰지 마세요!', q.ansHtml);
  };
  S61_EASY.x4_percentOfNum = function (q, m) {
    return ezPack61([
      ['%를 분수로', m.P + '% = ' + fracHTML(m.P, 100), ezBar61(m.P, 100, m.P + '%')],
      ['곱하기', comma(m.A) + ' × ' + fracHTML(m.P, 100) + ' = ' + comma(m.ans) + '원']
    ], '', '(기준량) × (백분율) = 그 %에 해당하는 양!', m.P + '를 그대로 빼면 안 돼요. 100으로 나눠요!', q.ansHtml);
  };
  S61_EASY.x4_salePrice = function (q, m) {
    return ezPack61([
      ['할인 금액', comma(m.A) + ' × ' + m.P + '/100 = ' + comma(m.disc) + '원', ezBar61(100 - m.P, 100, (100 - m.P) + '% 지불')],
      ['낼 돈', '정가 − 할인 금액 = ' + comma(m.A) + ' − ' + comma(m.disc) + ' = ' + comma(m.sale) + '원'],
      ['빠른 방법', m.P + '% 할인 = 정가의 ' + (100 - m.P) + '%만 내요 → ' + comma(m.sale) + '원']
    ], '', m.P + '% 할인하면 정가의 ' + (100 - m.P) + '%만 내면 돼요!', '할인 금액과 낼 돈을 바꿔 쓰지 마세요!', q.ansHtml);
  };
  S61_EASY.x4_findPercent = function (q, m) {
    return ezPack61([
      ['비율', m.n + ' ÷ ' + m.T + ' = ' + (m.n / m.T), ezBar61(m.n, m.T, m.n + '명')],
      ['백분율로', (m.n / m.T) + ' × 100 = ' + m.pct + '%']
    ], '', '(비교하는 양) ÷ (전체) × 100 = 백분율!', '기준량은 전체 ' + m.T + '명이에요!', q.ansHtml);
  };
  S61_EASY.x4_findBase = function (q, m) {
    return ezPack61([
      ['식 세우기', '어떤 수 × ' + m.P + '/100 = ' + comma(m.N)],
      ['어떤 수 구하기', comma(m.N) + ' × 100 ÷ ' + m.P + ' = ' + comma(m.base)],
      ['확인', comma(m.base) + ' × ' + m.P + '/100 = ' + comma(m.N) + ' ✓']
    ], '', '(어떤 수)의 몇 %가 N이면 → 어떤 수 = N ÷ (몇 %)!', comma(m.N) + '에 ' + m.P + '/100을 곱하지 말고 나눠요!', q.ansHtml);
  };
  S61_EASY.x4_compareRatio = function (q, m) {
    return ezPack61([
      ['각 비를 비율로', m.aT + ' → ' + m.aT.split(' : ')[0] + ' ÷ ' + m.aT.split(' : ')[1] + ', ' + m.bT + ' → ' + m.bT.split(' : ')[0] + ' ÷ ' + m.bT.split(' : ')[1]],
      ['비교', '비율이 더 큰 비는 <b>' + m.ansT + '</b>']
    ], '', '비는 비율(앞 수 ÷ 뒤 수)로 바꿔 비교해요.', '앞의 수가 크다고 비율이 큰 게 아니에요!', q.ansHtml);
  };
  S61_EASY.x4_equivRatio = function (q, m) {
    return ezPack61([
      ['간단히 하기', m.A + ' : ' + m.B + ' = ' + m.a + ' : ' + m.b],
      ['같은 수 곱하기', m.a + ' : ' + m.b + '의 두 수에 같은 수 ' + m.m + '을(를) 곱해요.'],
      ['답', m.a + '×' + m.m + ' : ' + m.b + '×' + m.m]
    ], '', '비의 앞뒤에 같은 수를 곱하거나 나누면 비율이 같아요!', '앞뒤에 같은 수를 더하면(＋1) 비율이 달라져요!', q.ansHtml);
  };
  S61_EASY.x4_battingAvg = function (q, m) {
    return ezPack61([
      ['타율의 뜻', '타율 = 안타 ÷ 타수', ezBar61(m.H, m.T, m.H + '안타')],
      ['계산', m.H + ' ÷ ' + m.T + ' = ' + m.dec]
    ], '', '타율 = 안타 ÷ 타수! 0.300은 3할, 30%예요.', '타수로 나눠야 해요. (타수+안타)가 아니에요!', q.ansHtml);
  };
  S61_EASY.x4_rateToDec = function (q, m) {
    return ezPack61([
      ['분자 ÷ 분모', m.a + ' ÷ ' + m.b + ' = ' + m.dec],
      ['확인', m.dec + ' × ' + m.b + ' = ' + m.a]
    ], '', '분수 비율을 소수로 바꿀 때는 앞 수 ÷ 뒤 수!', m.b + ' ÷ ' + m.a + '처럼 거꾸로 나누지 마세요!', q.ansHtml);
  };
  S61_EASY.x4_unitRateSpeed = function (q, m) {
    return ezPack61([
      ['뜻 알기', '속력 = (간 거리) ÷ (걸린 시간)'],
      ['계산', comma(m.D) + ' ÷ ' + m.T + ' = ' + comma(m.sp) + ' km']
    ], '', '1시간처럼 ‘1단위’당 양은 나눗셈으로 구해요.', '거리 × 시간이 아니라 거리 ÷ 시간!', q.ansHtml);
  };
  S61_EASY.x4_upDownTrap = function (q, m) {
    return ezPack61([
      ['① ' + m.P + '% 올리기', comma(m.A) + ' × ' + (100 + m.P) + '/100 = ' + comma(m.up) + '원'],
      ['② ' + m.P + '% 내리기 (기준이 바뀜!)', comma(m.up) + ' × ' + (100 - m.P) + '/100 = ' + comma(m.down) + '원'],
      ['③ 비교', comma(m.A) + '원 → ' + comma(m.down) + '원']
    ], '', '올릴 때 기준은 ' + comma(m.A) + '원, 내릴 때 기준은 ' + comma(m.up) + '원!', '같은 %로 올렸다 내려도 제자리로 돌아오지 않아요!', q.ansHtml);
  };
  S61_EASY.x4_concentration = function (q, m) {
    return ezPack61([
      ['소금물 전체 양', '소금 + 물 = ' + m.S + ' + ' + m.W + ' = ' + m.tot + ' g'],
      ['농도', m.S + ' ÷ ' + m.tot + ' × 100 = ' + m.pct + '%', ezBar61(m.S, m.tot, m.S + ' g')]
    ], '', '농도 = 소금 ÷ (소금 + 물) × 100!', '소금 ÷ 물로 나누면 안 돼요!', q.ansHtml);
  };
  S61_EASY.x4_density = function (q, m) {
    return ezPack61([
      ['뜻 알기', '인구밀도 = (인구) ÷ (넓이) → 1 km²당 사람 수'],
      ['계산', comma(m.n) + ' ÷ ' + m.A + ' = ' + comma(m.d) + '명']
    ], '', '‘1 km²당’처럼 1단위당 양은 나눗셈이에요.', '인구 × 넓이가 아니라 인구 ÷ 넓이!', q.ansHtml);
  };
  S61_EASY.x4_ratioBlank = function (q, m) {
    return ezPack61([
      ['뒤의 수가 몇 배?', m.b + ' → ' + m.B + ' : ' + m.k + '배'],
      ['앞의 수도 같은 배', m.a + ' × ' + m.k + ' = ' + m.A],
      ['확인', m.a + ' : ' + m.b + ' = ' + m.A + ' : ' + m.B]
    ], '', '비율이 같으면 두 수에 같은 수를 곱해요.', '더하기가 아니라 곱하기!', q.ansHtml);
  };
  S61_EASY.x4_partsTotal = function (q, m) {
    return ezPack61([
      ['전체 몇 몫?', m.a + ' + ' + m.b + ' = ' + (m.a + m.b) + '몫'],
      ['한 몫의 개수', m.T + ' ÷ ' + (m.a + m.b) + ' = ' + m.k + '개'],
      ['빨간 공', m.k + ' × ' + m.a + '몫 = ' + comma(m.A) + '개']
    ], '', '전체 ÷ (몫의 합) = 한 몫 → 한 몫 × 구하는 몫!', '‘' + m.a + ' : ' + m.b + '’는 전체를 ' + (m.a + m.b) + '몫으로 나눈 거예요.', q.ansHtml);
  };
  S61_EASY.x4_percentMore = function (q, m) {
    return ezPack61([
      ['기준량 찾기', '‘' + m.B + '명보다’ → 기준량은 ' + m.B + '명!'],
      ['더 많은 양', m.A + ' − ' + m.B + ' = ' + (m.A - m.B) + '명'],
      ['몇 %인지', (m.A - m.B) + ' ÷ ' + m.B + ' × 100 = ' + m.pct + '%']
    ], '', '(더 많은 양) ÷ (기준량) × 100!', '‘~보다’ 앞의 ' + m.B + '명이 기준이에요.', q.ansHtml);
  };
  S61_EASY.x4_timeGiven = function (q, m) {
    return ezPack61([
      ['뜻 알기', '걸린 시간 = (간 거리) ÷ (속력)'],
      ['계산', comma(m.D) + ' ÷ ' + m.sp + ' = ' + m.T + '시간']
    ], '', '시간 = 거리 ÷ 속력!', '거리 × 속력을 하면 시간이 아니에요!', q.ansHtml);
  };
  S61_EASY.x4_storyGlove = function (q, m) {
    return ezPack61([
      ['할인 금액', comma(m.A) + ' × ' + m.P + '/100 = ' + comma(m.disc) + '원', ezBar61(100 - m.P, 100, (100 - m.P) + '% 지불')],
      ['낼 돈', comma(m.A) + ' − ' + comma(m.disc) + ' = ' + comma(m.sale) + '원']
    ], '', m.P + '% 할인 = 정가의 ' + (100 - m.P) + '%만 내요!', '할인 금액과 낼 돈을 바꿔 쓰지 마세요!', q.ansHtml);
  };
  S61_EASY.x4_storyPlayer = function (q, m) {
    return ezPack61([
      ['타율의 식', '타율 = 안타 ÷ 타수', ezBar61(m.H, m.T, m.H + '안타')],
      ['계산', m.H + ' ÷ ' + m.T + ' = ' + m.dec]
    ], '', '타율 = 안타 ÷ 타수!', '타수 ÷ 안타가 아니에요!', q.ansHtml);
  };
  S61_EASY.x4_storyPitcher = function (q, m) {
    return ezPack61([
      ['비율 구하기', '스트라이크 ' + m.dd + ' ÷ 전체 100 = ' + (m.dd / 100), ezBar61(m.dd, 100, '스트라이크 ' + m.dd + '%')],
      ['백분율로', (m.dd / 100) + ' × 100 = ' + m.dd + '%'],
      ['볼 확인', m.bb + '% → ' + m.dd + '% + ' + m.bb + '% = 100%']
    ], '', '전체가 100이면 개수가 그대로 %와 같아요!', '볼이 아니라 스트라이크의 %를 구해요!', q.ansHtml);
  };
  S61_EASY.x4_storySalt = function (q, m) {
    return ezPack61([
      ['소금물 전체', '소금 ' + m.S + ' g + 물 ' + m.W + ' g = ' + m.tot + ' g'],
      ['농도', m.S + ' ÷ ' + m.tot + ' × 100 = ' + m.pct + '%', ezBar61(m.S, m.tot, '소금 ' + m.S + ' g')]
    ], '', '농도 = 소금 ÷ (소금 + 물) × 100!', '소금 ÷ 물이 아니에요!', q.ansHtml);
  };

  /* ---------- UNIT 5 : 여러 가지 그래프 ---------- */
  S61_EASY.x5_bandItemPct = function (q, m) {
    return ezPack61([
      ['띠그래프 읽기', '띠그래프에서 ‘' + m.label + '’ 칸의 길이를 봐요.'],
      ['백분율', '그 칸에 적힌 숫자 → ' + m.pct + '%']
    ], '', '띠그래프는 전체를 100%로 하고 백분율만큼 길이를 나눠요.', '다른 항목의 %와 헷갈리지 마세요!', q.ansHtml);
  };
  S61_EASY.x5_bandSum = function (q) {
    return ezPack61([
      ['띠그래프의 약속', '전체를 100%로 정해요.'],
      ['합', '모든 항목의 백분율 합 = 100%']
    ], '', '띠그래프·원그래프 모두 전체의 합은 100%예요.', '원그래프의 360°와 헷갈리지 마세요!', q.ansHtml);
  };
  S61_EASY.x5_circleUnit = function (q) {
    return ezPack61([
      ['원그래프의 전체', '원의 중심각은 360°'],
      ['100등분', '360° ÷ 100 = 3.6°']
    ], '', '원그래프에서 1% = 3.6°!', '1%를 1°로 착각하지 마세요!', q.ansHtml);
  };
  S61_EASY.x5_angleFromPct = function (q, m) {
    return ezPack61([
      ['1%의 중심각', '1% = 3.6°'],
      ['' + m.P + '%의 중심각', '3.6° × ' + m.P + ' = ' + m.ang + '°']
    ], '', '중심각 = 3.6° × 백분율!', m.P + '%는 ' + m.P + '°가 아니에요!', q.ansHtml);
  };
  S61_EASY.x5_largestItem = function (q, m) {
    return ezPack61([
      ['백분율 비교', m.parts.map(function (p) { return p[0] + ' ' + p[1] + '%'; }).join(' · ')],
      ['가장 큰 항목', m.ans]
    ], '', '띠그래프에서 칸이 가장 긴 항목이 가장 큰 비율이에요.', '숫자를 하나씩 비교해 봐요!', q.ansHtml);
  };
  S61_EASY.x5_countFromPct = function (q, m) {
    return ezPack61([
      ['%를 분수로', m.P + '% = ' + fracHTML(m.P, 100), ezBar61(m.P, 100, m.P + '%')],
      ['계산', comma(m.T) + ' × ' + fracHTML(m.P, 100) + ' = ' + comma(m.n) + '명']
    ], '', '(전체) × (백분율) = 그 항목의 수!', m.P + '명이 아니라 ' + comma(m.T) + ' × ' + m.P + '/100명이에요!', q.ansHtml);
  };
  S61_EASY.x5_pctFromAngle = function (q, m) {
    return ezPack61([
      ['1%의 중심각', '1% = 3.6°'],
      ['백분율', m.ang + '° ÷ 3.6° = ' + m.P + ' → ' + m.P + '%']
    ], '', '백분율 = 중심각 ÷ 3.6°!', '각도를 그대로 %로 쓰지 마세요!', q.ansHtml);
  };
  S61_EASY.x5_pctFromCount = function (q, m) {
    return ezPack61([
      ['비율', m.n + ' ÷ ' + m.T + ' = ' + (m.n / m.T), ezBar61(m.n, m.T, m.n + '명')],
      ['백분율', (m.n / m.T) + ' × 100 = ' + m.P + '%']
    ], '', '백분율 = (항목의 수) ÷ (전체) × 100!', '전체 ' + m.T + '명으로 나눠야 해요!', q.ansHtml);
  };
  S61_EASY.x5_countFromAngle = function (q, m) {
    return ezPack61([
      ['중심각 → 백분율', m.ang + '° ÷ 3.6 = ' + m.P + '%'],
      ['사람 수', comma(m.T) + ' × ' + m.P + '/100 = ' + comma(m.n) + '명']
    ], '', '중심각 ÷ 3.6 = 백분율 → 전체 × 백분율 = 수!', m.ang + '°를 ' + m.ang + '명으로 쓰지 마세요!', q.ansHtml);
  };
  S61_EASY.x5_bandFromCounts = function (q, m) {
    return ezPack61([
      ['비율', m.n + ' ÷ ' + m.tot + ' = ' + (m.n / m.tot), ezBar61(m.n, m.tot, m.n + '개')],
      ['백분율', (m.n / m.tot) + ' × 100 = ' + m.P + '%']
    ], '', '백분율 = (그 항목의 수) ÷ (전체) × 100!', '개수를 그대로 %로 쓰지 마세요!', q.ansHtml);
  };
  S61_EASY.x5_compareTimes = function (q, m) {
    return ezPack61([
      ['가장 큰·작은 항목', m.big + '% 와 ' + m.small + '%'],
      ['몇 배인지', m.big + ' ÷ ' + m.small + ' = ' + m.times + '배']
    ], '', '‘A는 B의 몇 배’ = A ÷ B!', '빼기가 아니라 나누기예요!', q.ansHtml);
  };
  S61_EASY.x5_angleForCount = function (q, m) {
    return ezPack61([
      ['백분율', comma(m.n) + ' ÷ ' + comma(m.T) + ' × 100 = ' + m.P + '%', ezBar61(m.n, m.T, m.n + '명')],
      ['중심각', m.P + ' × 3.6° = ' + m.ang + '°']
    ], '', '중심각 = 3.6° × 백분율 = 360° × (그 항목의 수 ÷ 전체)!', '%를 각도로 바로 쓰지 마세요!', q.ansHtml);
  };
  S61_EASY.x5_missingPct = function (q, m) {
    return ezPack61([
      ['전체는 100%', '띠그래프의 합은 100%'],
      ['나머지', '100 − ' + m.A + ' − ' + m.B + ' = ' + m.C + '%']
    ], '', '모르는 항목 = 100 − (아는 항목들)!', '100에서 두 항목을 모두 빼야 해요.', q.ansHtml);
  };
  S61_EASY.x5_missingAngle = function (q, m) {
    return ezPack61([
      ['원의 중심각 합', '360°'],
      ['나머지 각', '360° − ' + m.ang1 + '° − ' + m.ang2 + '° = ' + m.ang3 + '°'],
      ['확인', '백분율로 바꾸면 합이 100%!']
    ], '', '원그래프의 중심각을 모두 더하면 360°!', '100%에서 빼는 게 아니라 360°에서 빼요!', q.ansHtml);
  };
  S61_EASY.x5_countDiff = function (q, m) {
    return ezPack61([
      ['A의 사람 수', comma(m.T) + ' × ' + m.P1 + '/100 = ' + comma(m.n1) + '명'],
      ['B의 사람 수', comma(m.T) + ' × ' + m.P2 + '/100 = ' + comma(m.n2) + '명'],
      ['차이', comma(m.n1) + ' − ' + comma(m.n2) + ' = ' + comma(m.diff) + '명']
    ], '', '전체 × (백분율 차) ÷ 100으로도 구할 수 있어요!', '%p 차이 ' + (m.P1 - m.P2) + '는 ' + (m.P1 - m.P2) + '명이 아니에요!', q.ansHtml);
  };
  S61_EASY.x5_pctPointDiff = function (q, m) {
    return ezPack61([
      ['%p의 뜻', '두 백분율을 뺀 차이를 %p라고 해요.'],
      ['계산', m.P1 + ' − ' + m.P2 + ' = ' + m.d + '%p']
    ], '', '‘몇 %p 차이’ = 두 백분율의 뺄셈!', '% 더 큰가(비율)와 %p 차이(뺄셈)를 구별해요!', q.ansHtml);
  };
  S61_EASY.x5_angleDiff = function (q, m) {
    return ezPack61([
      ['백분율 차', m.P1 + ' − ' + m.P2 + ' = ' + m.dP + '%'],
      ['각도의 차', m.dP + ' × 3.6° = ' + m.dAng + '°']
    ], '', '백분율 차이 × 3.6° = 중심각의 차이!', m.dP + '%p를 ' + m.dP + '°로 쓰지 마세요!', q.ansHtml);
  };
  S61_EASY.x5_storyPitcher = function (q, m) {
    return ezPack61([
      ['전체 투구 수', '100구 → 100%'],
      ['백분율', m.P + ' ÷ 100 × 100 = ' + m.P + '%'],
      ['합 확인', m.arr[0] + '% + ' + m.arr[1] + '% = 100%']
    ], '', '전체가 100이면 개수가 그대로 %가 돼요!', '구하는 항목의 개수를 %로 바꿔요!', q.ansHtml);
  };
  S61_EASY.x5_storyLunch = function (q, m) {
    var askP = m.askFirst ? m.P1 : m.P3, ansN = m.askFirst ? m.n1 : m.n3;
    return ezPack61([
      ['구하는 항목의 %', (m.askFirst ? '아주 좋아요 ' : '그저 그래요 ') + askP + '%'],
      ['사람 수', comma(m.T) + ' × ' + askP + '/100 = ' + comma(ansN) + '명']
    ], '', '(항목의 사람 수) = 전체 × 그 항목의 백분율!', askP + '%를 ' + askP + '명으로 쓰지 마세요!', q.ansHtml);
  };
  S61_EASY.x5_storyBooks = function (q, m) {
    return ezPack61(m.askAng ? [
      ['1%의 중심각', '1% = 3.6°'],
      ['중심각', m.P + ' × 3.6° = ' + m.ang + '°']
    ] : [
      ['권 수 구하기', comma(m.T) + ' × ' + m.P + '/100 = ' + comma(m.n) + '권', ezBar61(m.P, 100, m.P + '%')]
    ], '', '원그래프는 1% = 3.6°, 띠그래프는 1% = 길이 1%!', m.askAng ? '%를 그대로 각도로 쓰지 마세요!' : '%를 그대로 권 수로 쓰지 마세요!', q.ansHtml);
  };

  /* ---------- UNIT 6 : 직육면체의 부피와 겉넓이 ---------- */
  S61_EASY.x6_volumeCuboid = function (q, m) {
    return ezPack61([
      ['한 층의 쌓기나무', '가로 × 세로 = ' + m.a + ' × ' + m.b + ' = ' + (m.a * m.b) + '개'],
      ['층만큼 곱하기', (m.a * m.b) + ' × ' + m.c + ' = ' + comma(m.ans) + ' cm³']
    ], '', '직육면체의 부피 = 가로 × 세로 × 높이!', '2×(…)는 겉넓이예요. 부피는 세 번 곱해요!', q.ansHtml);
  };
  S61_EASY.x6_volumeCube = function (q, m) {
    return ezPack61([
      ['정육면체의 세 변', m.a + ', ' + m.a + ', ' + m.a + ' cm'],
      ['계산', m.a + ' × ' + m.a + ' × ' + m.a + ' = ' + comma(m.ans) + ' cm³']
    ], '', '정육면체의 부피 = 한 모서리 × 한 모서리 × 한 모서리!', '6 × (한 모서리)²은 겉넓이예요!', q.ansHtml);
  };
  S61_EASY.x6_unitCubeCount = function (q, m) {
    return ezPack61([
      ['한 층의 개수', m.a + ' × ' + m.b + ' = ' + (m.a * m.b) + '개'],
      ['층만큼 곱하기', (m.a * m.b) + ' × ' + m.c + '층 = ' + comma(m.ans) + '개']
    ], '', '1 cm³ 쌓기나무의 개수 = 부피(cm³)!', '더하지 말고 세 수를 모두 곱해요!', q.ansHtml);
  };
  S61_EASY.x6_unitCubeDef = function (q) {
    return ezPack61([
      ['1 cm³의 뜻', '한 모서리가 1 cm인 정육면체의 부피'],
      ['확인', '1 × 1 × 1 = 1 cm³']
    ], '', '부피의 단위 cm³는 한 모서리 1 cm인 정육면체!', 'cm(길이)·cm²(넓이)·cm³(부피)를 구별해요!', q.ansHtml);
  };
  S61_EASY.x6_facePairs = function (q) {
    return ezPack61([
      ['면의 개수', '직육면체는 면이 6개'],
      ['짝 짓기', '앞·뒤, 위·아래, 양옆 → 3쌍']
    ], '', '마주 보는 면은 3쌍이고 서로 합동이에요!', '6쌍이 아니라 3쌍이에요!', q.ansHtml);
  };
  S61_EASY.x6_surfaceCuboid = function (q, m) {
    return ezPack61([
      ['세 쌍의 면', '가로×세로 ' + (m.a * m.b) + ' · 세로×높이 ' + (m.b * m.c) + ' · 높이×가로 ' + (m.c * m.a)],
      ['2개씩 있으니 × 2', '2 × (' + (m.a * m.b) + ' + ' + (m.b * m.c) + ' + ' + (m.c * m.a) + ') = ' + comma(m.S) + ' cm²']
    ], '', '겉넓이 = 2 × (가로×세로 + 세로×높이 + 높이×가로)!', '마주 보는 면이 2개씩 있어서 꼭 2를 곱해요!', q.ansHtml);
  };
  S61_EASY.x6_volumeMissingH = function (q, m) {
    return ezPack61([
      ['밑면의 넓이', m.a + ' × ' + m.b + ' = ' + (m.a * m.b) + ' cm²'],
      ['높이 = 부피 ÷ 밑면의 넓이', comma(m.V) + ' ÷ ' + (m.a * m.b) + ' = ' + m.h + ' cm'],
      ['확인', m.a + ' × ' + m.b + ' × ' + m.h + ' = ' + comma(m.V)]
    ], '', '가로 × 세로 × 높이 = 부피 → 높이 = 부피 ÷ (가로 × 세로)!', '밑면의 넓이는 가로 + 세로가 아니라 가로 × 세로!', q.ansHtml);
  };
  S61_EASY.x6_volumeMissingB = function (q, m) {
    return ezPack61([
      ['가로 × 높이', m.a + ' × ' + m.c + ' = ' + (m.a * m.c) + ' cm²'],
      ['세로 = 부피 ÷ (가로 × 높이)', comma(m.V) + ' ÷ ' + (m.a * m.c) + ' = ' + m.b + ' cm'],
      ['확인', m.a + ' × ' + m.b + ' × ' + m.c + ' = ' + comma(m.V)]
    ], '', '부피 ÷ (아는 두 변의 곱) = 모르는 한 변!', '빼지 말고 나눠요!', q.ansHtml);
  };
  S61_EASY.x6_cubeEdgeFromVolume = function (q, m) {
    return ezPack61([
      ['정육면체의 부피', '한 모서리 × 한 모서리 × 한 모서리 = ' + comma(m.V)],
      ['같은 수 세 번 곱하기', m.e + ' × ' + m.e + ' × ' + m.e + ' = ' + comma(m.V) + ' → ' + m.e + ' cm']
    ], '', '부피가 ' + comma(m.V) + '이면 같은 수를 세 번 곱해 ' + comma(m.V) + '이 되는 수를 찾아요!', comma(m.V) + ' ÷ 3을 하면 안 돼요!', q.ansHtml);
  };
  S61_EASY.x6_surfaceCube = function (q, m) {
    return ezPack61([
      ['한 면의 넓이', m.a + ' × ' + m.a + ' = ' + (m.a * m.a) + ' cm²'],
      ['6면', (m.a * m.a) + ' × 6 = ' + comma(m.S) + ' cm²']
    ], '', '정육면체의 겉넓이 = (한 면의 넓이) × 6!', '정육면체는 면이 6개예요!', q.ansHtml);
  };
  S61_EASY.x6_m3ToCm3 = function (q) {
    return ezPack61([
      ['1 m = 100 cm', '가로 100배, 세로 100배, 높이 100배'],
      ['세 방향으로 곱하기', '100 × 100 × 100 = 1,000,000 cm³']
    ], '', '1 m³ = 100 × 100 × 100 = 1,000,000 cm³!', '100이 아니라 100을 세 번 곱해요!', q.ansHtml);
  };
  S61_EASY.x6_convertVol = function (q, m) {
    return ezPack61([
      ['1 m³ = 1,000,000 cm³', '100 × 100 × 100'],
      ['계산', m.K + ' × 1,000,000 = ' + comma(m.ans) + ' cm³']
    ], '', 'm³ → cm³는 1,000,000을 곱해요!', '길이처럼 100만 곱하면 안 돼요!', q.ansHtml);
  };
  S61_EASY.x6_surfaceCubeMissingEdge = function (q, m) {
    return ezPack61([
      ['한 면의 넓이', m.S + ' ÷ 6 = ' + (m.e * m.e) + ' cm²'],
      ['한 모서리', m.e + ' × ' + m.e + ' = ' + (m.e * m.e) + ' → ' + m.e + ' cm']
    ], '', '겉넓이 ÷ 6 = 한 면의 넓이 → 한 모서리!', '겉넓이 ÷ 6은 모서리가 아니라 ‘한 면의 넓이’예요!', q.ansHtml);
  };
  S61_EASY.x6_surfaceMissingH = function (q, m) {
    return ezPack61([
      ['겉넓이 ÷ 2', m.S + ' ÷ 2 = ' + (m.S / 2) + ' cm²'],
      ['위·아래 면 빼기', (m.S / 2) + ' − ' + (m.a * m.b) + ' = ' + (m.S / 2 - m.a * m.b) + ' cm²'],
      ['높이', (m.S / 2 - m.a * m.b) + ' ÷ (' + m.a + ' + ' + m.b + ') = ' + m.h + ' cm']
    ], '', '겉넓이 ÷ 2 → 밑면 빼기 → 모르는 쪽으로 나누기!', '겉넓이를 2로 나누는 걸 잊지 마세요!', q.ansHtml);
  };
  S61_EASY.x6_volTank = function (q, m) {
    return ezPack61([
      ['물의 모양', '가로 ' + m.a + ', 세로 ' + m.b + ', 높이 ' + m.h + '인 직육면체'],
      ['부피', m.a + ' × ' + m.b + ' × ' + m.h + ' = ' + comma(m.V) + ' cm³']
    ], '', '물의 높이만큼만 직육면체로 생각해요!', '수조 높이 ' + m.c + ' cm가 아니라 물 높이 ' + m.h + ' cm를 곱해요!', q.ansHtml);
  };
  S61_EASY.x6_cubeSurfaceFromVol = function (q, m) {
    return ezPack61([
      ['부피 → 한 모서리', m.e + ' × ' + m.e + ' × ' + m.e + ' = ' + comma(m.V) + ' → ' + m.e + ' cm'],
      ['한 면의 넓이', m.e + ' × ' + m.e + ' = ' + (m.e * m.e) + ' cm²'],
      ['겉넓이', (m.e * m.e) + ' × 6 = ' + comma(m.S) + ' cm²']
    ], '', '부피로 한 모서리를 먼저 찾고, 겉넓이 = 한 면 × 6!', '부피에 6을 곱하는 게 아니에요!', q.ansHtml);
  };
  S61_EASY.x6_cubeVolFromSurface = function (q, m) {
    return ezPack61([
      ['한 면의 넓이', m.S + ' ÷ 6 = ' + (m.e * m.e) + ' cm²'],
      ['한 모서리', m.e + ' × ' + m.e + ' = ' + (m.e * m.e) + ' → ' + m.e + ' cm'],
      ['부피', m.e + ' × ' + m.e + ' × ' + m.e + ' = ' + comma(m.V) + ' cm³']
    ], '', '겉넓이 ÷ 6 → 한 면 → 한 모서리 → 부피!', '겉넓이를 그대로 부피로 쓰면 안 돼요!', q.ansHtml);
  };
  S61_EASY.x6_twoCubesVol = function (q, m) {
    return ezPack61([
      ['큰 정육면체의 부피', '1 cm³짜리 ' + m.cnt + '개 → ' + m.cnt + ' cm³'],
      ['한 모서리', m.e + ' × ' + m.e + ' × ' + m.e + ' = ' + m.cnt + ' → ' + m.e + ' cm']
    ], '', '작은 정육면체의 개수 = 큰 정육면체의 부피(cm³)!', m.cnt + ' ÷ 3처럼 나누지 않아요!', q.ansHtml);
  };
  S61_EASY.x6_volumeHalf = function (q, m) {
    return ezPack61([
      ['가득 찬 부피', m.a + ' × ' + m.b + ' × ' + m.c + ' = ' + comma(m.full) + ' cm³'],
      ['절반', comma(m.full) + ' ÷ 2 = ' + comma(m.half) + ' cm³']
    ], '', '절반 높이 = 높이를 2로 나눈 것과 같아요!', '가득 찬 부피를 그대로 쓰지 마세요!', q.ansHtml);
  };
  S61_EASY.x6_storyGift = function (q, m) {
    return ezPack61([
      ['한 층에 들어가는 쌓기나무', m.a + ' × ' + m.b + ' = ' + (m.a * m.b) + '개'],
      [m.c + '층', (m.a * m.b) + ' × ' + m.c + ' = ' + comma(m.V) + ' cm³']
    ], '', '상자의 부피 = 가로 × 세로 × 높이!', '겉넓이와 부피를 헷갈리지 마세요!', q.ansHtml);
  };
  S61_EASY.x6_storyTank = function (q, m) {
    return ezPack61([
      ['물의 모양', '가로 ' + m.a + ', 세로 ' + m.b + ', 높이 ' + m.h + '인 직육면체'],
      ['부피', m.a + ' × ' + m.b + ' × ' + m.h + ' = ' + comma(m.V) + ' cm³']
    ], '', '물의 부피 = 가로 × 세로 × (물의 높이)!', '수족관 높이 ' + m.c + ' cm가 아니라 물 높이 ' + m.h + ' cm를 곱해요!', q.ansHtml);
  };
  S61_EASY.x6_storyWrap = function (q, m) {
    return ezPack61([
      ['세 쌍의 면', '가로×세로 ' + (m.a * m.b) + ' · 세로×높이 ' + (m.b * m.c) + ' · 높이×가로 ' + (m.c * m.a)],
      ['겉넓이', '2 × (' + (m.a * m.b) + ' + ' + (m.b * m.c) + ' + ' + (m.c * m.a) + ') = ' + comma(m.S) + ' cm²']
    ], '', '포장지의 넓이 = 겉넓이 = 2 × (세 쌍의 면 넓이 합)!', '부피가 아니라 겉넓이예요!', q.ansHtml);
  };
  S61_EASY.x6_storyCubes = function (q, m) {
    return ezPack61([
      ['한 층의 개수', m.a + ' × ' + m.b + ' = ' + (m.a * m.b) + '개'],
      ['층만큼 곱하기', (m.a * m.b) + ' × ' + m.c + ' = ' + comma(m.ans) + '개']
    ], '', '쌓기나무 전체 개수 = 가로 × 세로 × 높이(층수)!', '한 층만 세면 ' + (m.a * m.b) + '개예요. ' + m.c + '층을 곱해요!', q.ansHtml);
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
        '<div class="cc-title"><span class="badge">1단원 개념 ②</span> 분수 ÷ 자연수 — 나누어떨어지지 않을 때 (분모로 나누기)</div>' +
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
        '<div class="cc-title"><span class="badge">1단원 개념 ③</span> 왜 ÷ 자연수 = 분모로 나누기일까? (전체 = 1 막대)</div>' +
        s61Split(left, right);
      root.querySelectorAll('[data-x1c3-n]').forEach(function (bt) { bt.addEventListener('click', function () { S61.sb.x1c3.n = Number(bt.getAttribute('data-x1c3-n')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-x1c3-f]').forEach(function (bt) { bt.addEventListener('click', function () { S61.sb.x1c3.fi = Number(bt.getAttribute('data-x1c3-f')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 1단원 개념 ④ : 분수 × 분수 — 2/3 중에서 3/4만큼! (초콜릿 판 4겹 레이어, v5.9.3) ---------- */
  function s61ChocoSVG(a, b, c, d, step) {
    var S = 44, W0 = b * S, H0 = d * S;
    var padL = 88, padT = 58, padR = 118, padB = 44;
    var W = padL + W0 + padR, H = padT + H0 + padB;
    var ox = padL, oy = padT;
    var s = '<svg class="r4-svg s52-svg s61-choco" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="초콜릿 판으로 보는 분수 곱셈 ' + a + '/' + b + ' 중에서 ' + c + '/' + d + '만큼 — ' + (step + 1) + '/4 단계">';
    s += '<rect x="' + (ox - 5) + '" y="' + (oy - 5) + '" width="' + (W0 + 10) + '" height="' + (H0 + 10) + '" rx="12" fill="#b45309" stroke="#78350f" stroke-width="3"/>';
    /* 칸 — 내 꺼(왼쪽 a열) / 제외(오른쪽 b−a열), 내 꺼 안에서 위 c줄만 자름 */
    for (var r = 0; r < d; r++) for (var col = 0; col < b; col++) {
      var mine = col < a, cut = r < c, excl = !mine;
      var hit = (step === 3 && mine && cut);
      var fill, stroke, sw, dash = '';
      if (step === 0) { fill = '#fff7ed'; stroke = '#92400e'; sw = 2; }
      else if (excl) { fill = '#e2e8f0'; stroke = '#94a3b8'; sw = 2; dash = ' stroke-dasharray="5 4"'; }
      else if (step === 1) { fill = '#bfdbfe'; stroke = '#1d4ed8'; sw = 2.4; }
      else if (step === 2) {
        if (cut) { fill = '#c4b5fd'; stroke = '#6d28d9'; sw = 2.4; }
        else { fill = '#e0f2fe'; stroke = '#93c5fd'; sw = 1.8; dash = ' stroke-dasharray="4 4"'; }
      }
      else { if (hit) { fill = '#fb923c'; stroke = '#c2410c'; sw = 3; } else if (excl) { fill = '#e2e8f0'; stroke = '#94a3b8'; sw = 2; dash = ' stroke-dasharray="5 4"'; } else { fill = '#e0f2fe'; stroke = '#93c5fd'; sw = 1.8; dash = ' stroke-dasharray="4 4"'; } }
      var delay = hit ? ' style="animation-delay:' + ((r * a + col) * 0.12).toFixed(2) + 's"' : '';
      s += '<rect class="s61-choco-cell' + (hit ? ' hit' : '') + '"' + delay + ' x="' + (ox + col * S + 3) + '" y="' + (oy + r * S + 3) + '" width="' + (S - 6) + '" height="' + (S - 6) + '" rx="7" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"' + dash + '/>';
    }
    if (step === 0) {
      s += '<text x="' + (ox + W0 / 2) + '" y="' + (oy + H0 / 2 + 9) + '" text-anchor="middle" font-size="25" font-weight="900" fill="#b45309">전체 = 1</text>';
    }
    if (step >= 1) {
      /* ② 내 꺼 2/3 — 왼쪽 두 줄(파랑) */
      var xw = a * S;
      s += '<path d="M ' + ox + ' ' + (oy - 10) + ' v -6 H ' + (ox + xw) + ' v 6" fill="none" stroke="#1d4ed8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
      s += '<text x="' + (ox + xw / 2) + '" y="' + (oy - 19) + '" text-anchor="middle" font-size="16" font-weight="900" fill="#1d4ed8">내 꺼 ' + a + '/' + b + '</text>';
      /* 오른쪽 1/3 은 내 꺼 아님 — 제외 */
      s += '<text x="' + (ox + W0 + 10) + '" y="' + (oy + H0 / 2 - 4) + '" font-size="13" font-weight="900" fill="#64748b">내 꺼 아님</text>';
      s += '<text x="' + (ox + W0 + 10) + '" y="' + (oy + H0 / 2 + 15) + '" font-size="15" font-weight="900" fill="#64748b">제외!</text>';
    }
    if (step >= 2) {
      /* ③ 내 꺼 안에서만 가로 4등분 → 3/4만큼 자름 */
      var yh = c * S;
      s += '<path d="M ' + (ox - 10) + ' ' + oy + ' h -6 V ' + (oy + yh) + ' h 6" fill="none" stroke="#6d28d9" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
      s += '<text x="' + (ox - 20) + '" y="' + (oy + yh / 2 - 2) + '" text-anchor="end" font-size="17" font-weight="900" fill="#6d28d9">' + c + '/' + d + '</text>';
      s += '<text x="' + (ox - 20) + '" y="' + (oy + yh / 2 + 14) + '" text-anchor="end" font-size="11" font-weight="900" fill="#6d28d9">만큼</text>';
      /* 자르지 않은 맨 아래 1줄 */
      s += '<text x="' + (ox + a * S / 2) + '" y="' + (oy + (d - 0.5) * S + 4) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="#64748b">안 자름</text>';
    }
    if (step === 3) {
      var rr = reduceFrac(a * c, b * d);
      s += '<text x="' + (ox + W0 / 2) + '" y="' + (oy + H0 + 30) + '" text-anchor="middle" font-size="19" font-weight="900" fill="#15803d">' + (a * c) + '/' + (b * d) + ' = ' + rr.n + '/' + rr.d + ' !</text>';
    }
    return s + '</svg>';
  }
  function cardX1c4x(root) {
    var a = 2, b = 3, c = 3, d = 4, num = a * c, den = b * d, r = reduceFrac(num, den);
    if (!S61.sb.x1c4x) S61.sb.x1c4x = { step: 0 };
    var CAPS = [
      '🍫 초콜릿 판 하나 = <b>전체 1</b>!',
      '세로로 <b>3등분</b> → 왼쪽 <b>2줄</b>(파랑)은 <b>내 꺼 ' + a + '/' + b + '</b>, 오른쪽 1줄은 <b>내 꺼 아님 — 제외!</b>',
      '<b>내 꺼(' + a + '/' + b + ') 안에서</b> 가로 <b>4등분</b> → <b>' + c + '/' + d + '</b>만큼(보라)만 자르기!',
      '<b>내 꺼(' + a + '/' + b + ') 중에서 ' + c + '/' + d + '인 칸!</b> 주황 ' + num + '칸 → <b>' + num + '/' + den + ' = ' + r.n + '/' + r.d + '</b>'
    ];
    function paint() {
      var st = S61.sb.x1c4x.step;
      var left = '<div class="viz-box s61-viz">' + s61ChocoSVG(a, b, c, d, st) +
        '<div class="s61-bcap s61-u1c4x-cap">' + CAPS[st] + '</div></div>';
      var eq = st >= 3
        ? fracHTML(a, b) + ' <b>×</b> ' + fracHTML(c, d) + ' = ' + fracHTML(a + '×' + c, b + '×' + d) + ' = ' + fracHTML(num, den) + ' = ' + fracHTML(r.n, r.d)
        : fracHTML(a, b) + ' <b>×</b> ' + fracHTML(c, d) + ' = ?';
      var whyTxt = st === 0 ? '전체 1을 세로로 3등분 → 내 꺼 ' + a + '/' + b + '만 남겨요!'
        : st === 1 ? '내 꺼(' + a + '/' + b + ')는 그대로! 이제 내 꺼 안에서만 가로로 ' + d + '등분해요!'
        : '내 꺼(' + a + '/' + b + ') 중에서 ' + c + '/' + d + '인 칸을 세어 보세요!';
      var right = '<div class="s61-big">' + eq + '</div>' +
        (st >= 3
          ? '<div class="s61-keybox">💡 <b>내 꺼(' + a + '/' + b + ') 중에서 ' + c + '/' + d + '만큼</b> = (위×위)/(아래×아래)!<br>주황 칸(' + a + '×' + c + ' = ' + num + ') ÷ 전체 칸(' + b + '×' + d + ' = ' + den + ') = ' + fracHTML(num, den) + '</div>'
          : '<div class="s61-why">💡 ' + whyTxt + '</div>') +
        (st >= 1 && st < 3 ? '<div class="s61-bcap" style="text-align:center">' + a + '/' + b + ' × ' + c + '/' + d + ' = <b>' + a + '/' + b + ' 중에서 ' + c + '/' + d + '만큼!</b></div>' : '') +
        (st >= 3 ? '<div class="s61-why">✂️ <b>대각선 약분</b>: 2와 4를 2로 → ' + fracHTML(1, 3) + ' × ' + fracHTML(3, 2) + ' = ' + fracHTML(1, 2) + '</div>' : '') +
        '<div class="s61-btnrow">' +
          '<button type="button" class="s61-btn" data-x1c4x-prev="1"' + (st === 0 ? ' disabled' : '') + '>◀ 이전</button>' +
          '<button type="button" class="s61-btn pri" data-x1c4x-step="1"' + (st >= 3 ? ' disabled' : '') + '>다음 단계 ▶</button>' +
        '</div>' +
        '<button type="button" class="s61-link52" data-x1c4x-link52="1">🔗 헷갈리면 <b>5-2 2단원 · 분수의 곱셈 개념③</b>(방법 A/B) 다시 보기!</button>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">1단원 개념 ④</span> 분수 × 분수 — ' + a + '/' + b + ' 중에서 ' + c + '/' + d + '만큼!</div>' +
        '<div class="s61-toprow"><span class="s61-eqpill">🍫 초콜릿 판으로 보기</span><span class="s61-hintpill">' + (st + 1) + ' / 4 단계 · ' + a + '/' + b + ' 중에서 ' + c + '/' + d + '만큼!</span></div>' +
        s61Split(left, right);
      root.querySelectorAll('[data-x1c4x-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S61.sb.x1c4x.step > 0) { S61.sb.x1c4x.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-x1c4x-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S61.sb.x1c4x.step < 3) { S61.sb.x1c4x.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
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
      base: { t: '밑면', d: '서로 <b>평행</b>하고 <b>합동</b>인 두 면! ' + polyName(N) + '기둥은 밑면이 <b>2개</b> (' + polyName(N) + '형).', c: '2개', cap: '3D 겨냥도와 평면도(전개도) <b>둘 다</b> 밑면 ' + polyName(N) + '형 <b>2개</b>가 주황!' },
      side: { t: '옆면', d: '두 밑면을 이어 주는 면. ' + polyName(N) + '기둥은 옆면이 <b>직사각형 ' + N + '개</b>예요. (뒤쪽 옆면까지 <b>5개 모두</b>!)', c: N + '개', cap: '3D와 평면도 <b>둘 다</b> 옆면 직사각형 <b>' + N + '개</b>가 주황! (밑면은 연한 색)' },
      edge: { t: '모서리', d: '면과 면이 만나는 <b>선분</b>. 밑면 ' + N + ' + ' + N + ' + 세로 ' + N + ' = <b>' + (3 * N) + '개</b>.', c: (3 * N) + '개', cap: '3D의 모서리 <b>' + (3 * N) + '개</b>와 전개도의 <b>모든 선분</b>을 진한 주황으로 강조!' },
      vertex: { t: '꼭짓점', d: '모서리와 모서리가 만나는 <b>점</b>. 위 ' + N + ' + 아래 ' + N + ' = <b>' + (2 * N) + '개</b>.', c: (2 * N) + '개', cap: '3D의 꼭짓점 <b>' + (2 * N) + '개</b>와 전개도의 꼭짓점 <b>' + (2 * N) + '개</b>를 큰 동그란 점으로!' }
    };
    function paint() {
      var st = S61.sb.x2c1, info = INFO[st.hl];
      var svg = prismSVG(N, { hl: st.hl, labels: { top: '윗면', bottom: '밑면', side: '옆면' }, R: 56, H: 96 });
      var net = netPrismSVG(N, { w: 34, h: 62, hl: st.hl });
      var left = '<div class="viz-box s61-viz">' + s61Duo(svg, net) +
        '<div class="s61-bcap s61-x2c1-cap">' + polyName(N) + '기둥 — ' + info.cap + '</div></div>';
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

  function s61NumChip(n) { return '<span class="s61-numchip">' + n + '</span>'; }
  function cardX2c3(root) {
    if (!S61.sb.x2c3) S61.sb.x2c3 = { n: 4 };
    var NS = [3, 4, 5, 6];
    function paint() {
      var st = S61.sb.x2c3, n = st.n, ch = s61NumChip(n);
      var svg = prismSVG(n, { labels: { top: '윗면', bottom: '밑면', side: '옆면' }, R: 56, H: 98 });
      var net = netPrismSVG(n, { w: 34, h: 62 });
      var left = '<div class="viz-box s61-viz">' + s61Duo(svg, net) +
        '<div class="s61-bcap">' + polyName(n) + '기둥 — 밑면은 ' + polyName(n) + '형 2개, 옆면은 직사각형 ' + n + '개!</div></div>';
      var tabs = NS.map(function (nn) { return '<button type="button" class="s52-tab' + (nn === n ? ' on' : '') + '" data-x2c3="' + nn + '">' + polyName(nn) + '기둥</button>'; }).join('');
      var right =
        '<div class="s52-tabs s61-ntabs">' + tabs + '</div>' +
        '<div class="s61-varnum">' + polyName(n) + '기둥 → 밑면의 <b>변 수</b> = ' + ch + '</div>' +
        '<div class="s61-fcards">' +
          '<div class="s61-fcard"><span class="fl">면</span><span class="ff"><b>변 수 + 2</b><span class="s61-fbr"><i>|</i>밑면 2 + 옆면 ' + ch + '</span></span><span class="fv">' + ch + ' + 2 = <b>' + (n + 2) + '개</b></span></div>' +
          '<div class="s61-fcard"><span class="fl">모서리</span><span class="ff"><b>변 수 × 3</b><span class="s61-fbr"><i>|</i>위 ' + ch + ' + 아래 ' + ch + ' + 세로 ' + ch + '</span></span><span class="fv">3 × ' + ch + ' = <b>' + (3 * n) + '개</b></span></div>' +
          '<div class="s61-fcard"><span class="fl">꼭짓점</span><span class="ff"><b>변 수 × 2</b><span class="s61-fbr"><i>|</i>위 ' + ch + ' + 아래 ' + ch + '</span></span><span class="fv">2 × ' + ch + ' = <b>' + (2 * n) + '개</b></span></div>' +
        '</div>' +
        '<div class="s61-why">💡 밑면의 변 수가 ' + n + '개인 각기둥! 면 = 밑면 2개 + 옆면 ' + n + '개 = <b>변 수 + 2</b> · 모서리 = 위 ' + n + ' + 아래 ' + n + ' + 세로 ' + n + ' = <b>변 수 × 3</b> · 꼭짓점 = 위 ' + n + ' + 아래 ' + n + ' = <b>변 수 × 2</b>!</div>' +
        '<div class="s61-warn">🚨 지금은 변 수 = ' + n + '! 공식의 <b>변 수</b>에는 언제나 밑면의 변 개수를 넣어요.</div>' +
        '<div class="s61-next61">🔗 <b>중1 예고</b> — 중학교에선 이 ‘변 수’를 영어 n으로 써요! 변 수 × 3 → 3n</div>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">2단원 개념 ③</span> 각기둥의 규칙 — 면 변 수+2 · 모서리 변 수×3 · 꼭짓점 변 수×2</div>' +
        s61Split(left, right);
      root.querySelectorAll('[data-x2c3]').forEach(function (bt) { bt.addEventListener('click', function () { S61.sb.x2c3.n = Number(bt.getAttribute('data-x2c3')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  function cardX2c4(root) {
    if (!S61.sb.x2c4) S61.sb.x2c4 = { n: 4 };
    var NS = [3, 4, 5, 6];
    function paint() {
      var st = S61.sb.x2c4, n = st.n, ch = s61NumChip(n);
      var svg = pyramidSVG(n, { labels: { top: '꼭짓점', bottom: '밑면', side: '옆면' }, R: 56, H: 104 });
      var net = netPyramidSVG(n, { w: 46, sl: 58 });
      var left = '<div class="viz-box s61-viz">' + s61Duo(svg, net) +
        '<div class="s61-bcap">' + polyName(n) + '뿔 — 밑면 ' + polyName(n) + '형 1개, 옆면 삼각형 ' + n + '개!</div></div>';
      var tabs = NS.map(function (nn) { return '<button type="button" class="s52-tab' + (nn === n ? ' on' : '') + '" data-x2c4="' + nn + '">' + polyName(nn) + '뿔</button>'; }).join('');
      var right =
        '<div class="s52-tabs s61-ntabs">' + tabs + '</div>' +
        '<div class="s61-varnum">' + polyName(n) + '뿔 → 밑면의 <b>변 수</b> = ' + ch + '</div>' +
        '<div class="s61-fcards">' +
          '<div class="s61-fcard"><span class="fl">면</span><span class="ff"><b>변 수 + 1</b><span class="s61-fbr"><i>|</i>밑면 1 + 옆면 ' + ch + '</span></span><span class="fv">' + ch + ' + 1 = <b>' + (n + 1) + '개</b></span></div>' +
          '<div class="s61-fcard"><span class="fl">모서리</span><span class="ff"><b>변 수 × 2</b><span class="s61-fbr"><i>|</i>밑면 ' + ch + ' + 옆면 ' + ch + '</span></span><span class="fv">2 × ' + ch + ' = <b>' + (2 * n) + '개</b></span></div>' +
          '<div class="s61-fcard"><span class="fl">꼭짓점</span><span class="ff"><b>변 수 + 1</b><span class="s61-fbr"><i>|</i>밑면 ' + ch + ' + 꼭대기 1</span></span><span class="fv">' + ch + ' + 1 = <b>' + (n + 1) + '개</b></span></div>' +
        '</div>' +
        '<div class="s61-why">💡 밑면의 변 수가 ' + n + '개인 각뿔! 면 = 밑면 1개 + 옆면 ' + n + '개 = <b>변 수 + 1</b> · 모서리 = 밑면 ' + n + ' + 옆면 ' + n + ' = <b>변 수 × 2</b> · 꼭짓점 = 밑면 ' + n + ' + 꼭대기 1 = <b>변 수 + 1</b>!</div>' +
        '<div class="s61-warn">🚨 각기둥과 바꿔 쓰지 않도록! 각뿔은 면 변 수+1 · 모서리 변 수×2 · 꼭짓점 변 수+1.</div>' +
        '<div class="s61-next61">🔗 <b>중1 예고</b> — 중학교에선 이 ‘변 수’를 영어 n으로 써요! 변 수 × 2 → 2n</div>';
      root.innerHTML =
        '<div class="cc-title"><span class="badge">2단원 개념 ④</span> 각뿔의 규칙 — 면 변 수+1 · 모서리 변 수×2 · 꼭짓점 변 수+1</div>' +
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
      var net = kind === 'prism' ? netPrismSVG(n, { w: 34, h: 62 }) : netPyramidSVG(n, { w: 46, sl: 58 });
      var left;
      if (pickedOk) {
        /* v5.9.2 — 정답 후: 왼쪽에 펼친 평면도(전개도) 유지 + 오른쪽에 찹찹찹 접혀 완성되는 3D 입체도형 나란히! */
        var b = scene.box;
        var foldSvg = '<svg id="s61-fold-svg" class="r4-svg s52-svg s61-fold s61-fold-duo" viewBox="' +
          b[0].toFixed(1) + ' ' + b[1].toFixed(1) + ' ' + b[2].toFixed(1) + ' ' + b[3].toFixed(1) +
          '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' + polyName(n) + (kind === 'prism' ? '기둥' : '뿔') + ' 전개도 접기">' +
          (st.folded ? scene.render(scene.DUR) : '') + '</svg>';
        left = '<div class="viz-box s61-viz"><div class="s61-duo s61-duo-pair">' +
            '<div class="s61-duo-item"><span class="s61-duo-cap">📐 평면도(전개도)</span>' + net + '</div>' +
            '<div class="s61-duo-item"><span class="s61-duo-cap">🧊 접으면 3D 입체도형</span>' + foldSvg + '</div>' +
          '</div>' +
          '<div class="s61-bcap s61-q5-cap" id="s61-fold-cap">' + (st.folded ? s61FoldDoneCap(qz) : '✋ 오른쪽 전개도를 접는 중… <b>찹찹찹!</b>') + '</div></div>';
      } else {
        /* v5.9.2 — 정답 전에는 정답 스포 없이 중립 안내만! */
        left = '<div class="viz-box s61-viz">' + net +
          '<div class="s61-bcap s61-q5-cap" id="s61-fold-cap">👀 옆면과 밑면의 <b>모양·개수</b>를 세어 보세요!</div></div>';
      }
      var optsHtml = qz.opts.map(function (x, i) {
        var cls = '';
        if (st.pick >= 0) { if (x.ok) cls = 'right'; else if (i === st.pick) cls = 'wrong'; }
        return s61OptBtn(i, x.t, cls);
      }).join('');
      var fb = st.pick < 0 ? '<div class="s61-fb">전개도의 옆면과 밑면을 살펴보고 골라 보세요!</div>'
        : (pickedOk ? '<div class="s61-fb">✅ 정답! 이제 왼쪽 평면도와 오른쪽 3D를 나란히 보며 접어 봐요! ⬇️</div>'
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
     6-1 인터랙티브 개념 카드 — 4단원 비와 비율 (14장, v5.9.2)
     1 설명 방법 = 1 페이지 · 1280×720 & 390×844 스크롤 0
     ============================================================ */
  function u4Alt(unit, idx, txt) { return '<button type="button" class="s61-altbtn" data-alt-jump="' + unit + ':' + idx + '">' + (txt || '아직 헷갈려? 다른 방법으로 보기 →') + '</button>'; }
  function u4WireAlt(root) {
    root.querySelectorAll('[data-alt-jump]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-alt-jump').split(':');
        try { SFX.swoosh(); } catch (e) {}
        try { window.__eagles.v53.openConcept(p[0], Number(p[1])); } catch (e) {}
      });
    });
  }
  function u4Cells(n, fill) {
    var h = '';
    for (var i = 0; i < n; i++) h += '<i class="u4-cell' + (i < fill ? ' on' : '') + '"></i>';
    return h;
  }
  function u4Grid100(fill, cls) {
    var h = '';
    for (var i = 0; i < 100; i++) h += '<i class="' + (i < fill ? 'on' + (cls ? ' ' + cls : '') : '') + '"></i>';
    return '<div class="u4-grid100' + (cls === 'small' ? ' small' : '') + '" aria-label="100칸 모눈 ' + fill + '칸 색칠">' + h + '</div>';
  }
  function u4DoubleLineSVG(topVals, botVals, topLab, botLab, sel) {
    var W = 340, H = 174, x0 = 24, x1 = 326, yT = 60, yB = 108, n = topVals.length - 1;
    function X(i) { return x0 + (x1 - x0) * i / n; }
    var s = '<svg class="r4-svg s52-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="이중 수직선 — ' + topLab + '와 ' + botLab + '">';
    s += '<text x="' + x0 + '" y="20" font-size="13" font-weight="900" fill="#1e3a8a">' + topLab + '</text>';
    s += '<text x="' + x0 + '" y="' + (H - 6) + '" font-size="13" font-weight="900" fill="#c2410c">' + botLab + '</text>';
    s += '<line x1="' + x0 + '" y1="' + yT + '" x2="' + x1 + '" y2="' + yT + '" stroke="#1e3a8a" stroke-width="3" stroke-linecap="round"/>';
    s += '<line x1="' + x0 + '" y1="' + yB + '" x2="' + x1 + '" y2="' + yB + '" stroke="#c2410c" stroke-width="3" stroke-linecap="round"/>';
    for (var i = 0; i <= n; i++) {
      var x = X(i), hot = (i === sel);
      s += '<line x1="' + x + '" y1="' + (yT - 12) + '" x2="' + x + '" y2="' + (yB + 12) + '" stroke="' + (hot ? '#f59e0b' : '#cbd5e1') + '" stroke-width="' + (hot ? 5 : 1.8) + '"' + (hot ? '' : ' stroke-dasharray="4 4"') + '/>';
      s += '<circle cx="' + x + '" cy="' + yT + '" r="5" fill="#1e3a8a"/><circle cx="' + x + '" cy="' + yB + '" r="5" fill="#c2410c"/>';
      s += '<text x="' + x + '" y="' + (yT - 18) + '" text-anchor="middle" font-size="15" font-weight="900" fill="' + (hot ? '#b45309' : '#1e3a8a') + '">' + topVals[i] + '</text>';
      s += '<text x="' + x + '" y="' + (yB + 28) + '" text-anchor="middle" font-size="15" font-weight="900" fill="' + (hot ? '#b45309' : '#c2410c') + '">' + botVals[i] + '</text>';
    }
    return s + '</svg>';
  }

  /* ---------- 4단원 개념 ① : 잘못된 비교 반례 — 개수만 보면 망한다! ---------- */
  function cardX4c1(root) {
    if (!S61.sb.x4c1) S61.sb.x4c1 = { same: 0 };
    function paint() {
      var st = S61.sb.x4c1.same;
      var wA = st ? 100 : 34;
      var left = '<div class="viz-box s61-viz">' +
        '<div class="u4-rowwrap">' +
          '<div class="u4-rowlab"><span>A · 3개 중 2개</span><b style="color:#c2410c">2개</b></div>' +
          '<div style="width:' + wA + '%;transition:width .4s"><div class="u4-cells">' + u4Cells(3, 2) + '</div></div>' +
          '<div class="u4-rowlab"><span>B · 10개 중 5개</span><b style="color:#1d4ed8">5개</b></div>' +
          '<div style="width:100%"><div class="u4-cells">' + u4Cells(10, 5).replace(/u4-cell on/g, 'u4-cell on blue') + '</div></div>' +
        '</div>' +
        '<div class="s61-bcap" style="text-align:center">' + (st ? '전체 크기를 똑같이 맞췄어요! 이제 공정하게 비교돼요.' : '전체(막대 길이)가 서로 달라요! 개수만 보면 5 &gt; 2 → B가 이기는 것 같죠?') + '</div>' +
      '</div>';
      var right =
        '<div class="s61-big">A ' + fracHTML(2, 3) + ' <b>vs</b> B ' + fracHTML(5, 10) + '</div>' +
        (st
          ? '<div class="s61-keybox">💡 같은 크기(전체 = 1)로 맞추면 <b>A ' + fracHTML(2, 3) + ' &gt; B ' + fracHTML(1, 2) + '</b>!<br>2개 vs 5개는 개수일 뿐, 진짜 비율은 A가 더 커요!</div>'
          : '<div class="s61-why">💡 개수만 보면 B(5개)가 더 많아 보여요. 하지만 A는 3개 중 2개, B는 10개 중 5개!<br>기준(전체)이 달라서 개수만으로는 비교할 수 없어요.</div>') +
        '<div class="s61-warn">🚨 전체가 다르면 개수 비교는 금지! 전체를 <b>같은 크기(전체 = 1)</b>로 맞춰야 해요.</div>' +
        '<div class="s61-btnrow">' +
          '<button type="button" class="s61-btn pri" data-x4c1-toggle="1">' + (st ? '◀ 원래대로' : '전체 크기 똑같이 맞추기 ▶') + '</button>' +
        '</div>' +
        u4Alt('x4', 3, '아직 헷갈려? 바 모델(테이프)로 보기 →');
      root.innerHTML = '<div class="cc-title"><span class="badge">4단원 개념 ①</span> 개수만 보면 망한다 — 전체가 다르면 비교 불가!</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x4c1-toggle]').forEach(function (b) { b.addEventListener('click', function () { S61.sb.x4c1.same = S61.sb.x4c1.same ? 0 : 1; try { SFX.swoosh(); } catch (e) {} paint(); }); });
      u4WireAlt(root);
    }
    paint();
  }

  /* ---------- 4단원 개념 ② : 문장 색칠 해체기 (~에 대한 · ~의 · ~을 기준으로) — 맞춤형 인터랙티브 SVG (v5.9.3) ---------- */
  function u4c2Icon(kind, cx, cy, r, on) {
    var fill = on ? '#fb923c' : '#bfdbfe', stroke = on ? '#c2410c' : '#60a5fa';
    if (kind === 'apple') {
      return '<circle cx="' + cx.toFixed(1) + '" cy="' + (cy + r * 0.14).toFixed(1) + '" r="' + (r * 0.78).toFixed(1) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>' +
        '<path d="M ' + cx.toFixed(1) + ' ' + (cy - r * 0.5).toFixed(1) + ' q ' + (r * 0.42).toFixed(1) + ' ' + (-r * 0.5).toFixed(1) + ' ' + (r * 0.8).toFixed(1) + ' ' + (-r * 0.12).toFixed(1) + ' q ' + (-r * 0.42).toFixed(1) + ' ' + (r * 0.08).toFixed(1) + ' ' + (-r * 0.8).toFixed(1) + ' ' + (r * 0.34).toFixed(1) + ' Z" fill="' + (on ? '#22c55e' : '#86efac') + '" stroke="#15803d" stroke-width="1.2"/>' +
        '<line x1="' + cx.toFixed(1) + '" y1="' + (cy - r * 0.52).toFixed(1) + '" x2="' + cx.toFixed(1) + '" y2="' + (cy - r * 0.16).toFixed(1) + '" stroke="#78350f" stroke-width="2" stroke-linecap="round"/>';
    }
    if (kind === 'ball') {
      return '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (r * 0.82).toFixed(1) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>' +
        '<path d="M ' + (cx - r * 0.42).toFixed(1) + ' ' + (cy - r * 0.55).toFixed(1) + ' q ' + (r * 0.34).toFixed(1) + ' ' + (r * 0.55).toFixed(1) + ' 0 ' + (r * 1.1).toFixed(1) + '" fill="none" stroke="' + (on ? '#fff' : stroke) + '" stroke-width="1.6"/>' +
        '<path d="M ' + (cx + r * 0.42).toFixed(1) + ' ' + (cy - r * 0.55).toFixed(1) + ' q ' + (-r * 0.34).toFixed(1) + ' ' + (r * 0.55).toFixed(1) + ' 0 ' + (r * 1.1).toFixed(1) + '" fill="none" stroke="' + (on ? '#fff' : stroke) + '" stroke-width="1.6"/>';
    }
    var s = '<circle cx="' + cx.toFixed(1) + '" cy="' + (cy - r * 0.36).toFixed(1) + '" r="' + (r * 0.36).toFixed(1) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>' +
      '<path d="M ' + (cx - r * 0.66).toFixed(1) + ' ' + (cy + r * 0.84).toFixed(1) + ' v ' + (-r * 0.04).toFixed(1) + ' a ' + (r * 0.66).toFixed(1) + ' ' + (r * 0.6).toFixed(1) + ' 0 0 1 ' + (r * 1.32).toFixed(1) + ' 0 v ' + (r * 0.04).toFixed(1) + ' Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2" stroke-linejoin="round"/>';
    if (kind === 'glasses' && on) {
      s += '<circle cx="' + (cx - r * 0.17).toFixed(1) + '" cy="' + (cy - r * 0.36).toFixed(1) + '" r="' + (r * 0.15).toFixed(1) + '" fill="none" stroke="#0b1930" stroke-width="1.8"/>' +
        '<circle cx="' + (cx + r * 0.17).toFixed(1) + '" cy="' + (cy - r * 0.36).toFixed(1) + '" r="' + (r * 0.15).toFixed(1) + '" fill="none" stroke="#0b1930" stroke-width="1.8"/>' +
        '<line x1="' + (cx - r * 0.02).toFixed(1) + '" y1="' + (cy - r * 0.36).toFixed(1) + '" x2="' + (cx + r * 0.02).toFixed(1) + '" y2="' + (cy - r * 0.36).toFixed(1) + '" stroke="#0b1930" stroke-width="1.8"/>';
    }
    return s;
  }
  function u4c2Count(sel) { var c = 0; for (var i = 0; i < sel.length; i++) if (sel[i]) c++; return c; }
  function u4c2SVG(sn, sel) {
    var N = sn.N, cols = sn.cols, rows = Math.ceil(N / cols);
    var W = 360, padX = 24, top = 30, cellH = sn.cellH;
    var cellW = (W - padX * 2) / cols;
    var H = top + rows * cellH + 12;
    var glow = (u4c2Count(sel) === sn.K);
    var s = '<svg class="r4-svg s52-svg u4c2-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + sn.boxLab + ' — ' + sn.itemName + ' ' + u4c2Count(sel) + '개">';
    s += '<rect x="8" y="5" width="' + (W - 16) + '" height="' + (H - 10) + '" rx="16" fill="#eff6ff" stroke="#1d4ed8" stroke-width="3"/>';
    s += '<text x="' + (W / 2) + '" y="23" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1d4ed8">' + sn.boxLab + '</text>';
    for (var i = 0; i < N; i++) {
      var col = i % cols, row = Math.floor(i / cols);
      var x = padX + col * cellW, y = top + row * cellH;
      var on = !!sel[i];
      s += '<g class="u4c2-cell' + (on ? ' on' : '') + (on && glow ? ' glow' : '') + '" data-x4c2-cell="' + i + '">';
      s += '<rect class="u4c2-slot" x="' + (x + 3).toFixed(1) + '" y="' + (y + 3).toFixed(1) + '" width="' + (cellW - 6).toFixed(1) + '" height="' + (cellH - 6).toFixed(1) + '" rx="10" fill="' + (on ? '#ffedd5' : '#ffffff') + '" stroke="' + (on ? '#fb923c' : '#bfdbfe') + '" stroke-width="1.8"/>';
      s += '<g class="u4c2-ic">' + u4c2Icon(sn.kind, x + cellW / 2, y + cellH / 2, Math.min(cellW, cellH) * 0.34, on) + '</g>';
      s += '</g>';
    }
    return s + '</svg>';
  }
  function u4c2Dec(v) { return String(Math.round(v * 10000) / 10000); }
  function cardX4c2(root) {
    var SENTS = [
      { btn: '문장 ①', html: '<span class="c">야구를 좋아하는 학생 수는</span> <span class="b">우리 반 학생 수의</span> 몇 %인가?', sub: '(우리 반 25명 중 야구를 좋아하는 학생 15명)', mode: 'pct', N: 25, K: 15, cols: 5, cellH: 36, kind: 'person', item: '야구를 좋아하는 학생', unit: '명', boxLab: '우리 반 25명 = 기준량 (파랑 상자)', hint: '‘~의’ 앞이 기준!' },
      { btn: '문장 ②', html: '<span class="c">빨간 공 수의</span> <span class="b">파란 공 수에</span> 대한 비는?', sub: '(빨간 공 4개, 파란 공 6개)', mode: 'ratio', N: 6, K: 4, cols: 3, cellH: 54, kind: 'ball', item: '빨간 공', unit: '개', boxLab: '파란 공 6개 = 기준량 (파랑 상자)', hint: '‘~에 대한’ 앞이 기준!' },
      { btn: '문장 ③', html: '<span class="c">사과 5개는</span> <span class="b">한 상자에 든 사과 수의</span> 몇 %인가?', sub: '(한 상자에 사과 20개)', mode: 'pct', N: 20, K: 5, cols: 5, cellH: 42, kind: 'apple', item: '사과', unit: '개', boxLab: '한 상자 사과 20개 = 기준량 (파랑 상자)', hint: '‘~의’ 앞이 기준!' },
      { btn: '문장 ④', html: '<span class="b">전체 학생 수를</span> 기준으로 <span class="c">안경 쓴 학생 수의</span> 비율은?', sub: '(전체 40명, 안경 쓴 학생 10명)', mode: 'pct', N: 40, K: 10, cols: 8, cellH: 32, kind: 'glasses', item: '안경 쓴 학생', unit: '명', boxLab: '전체 학생 40명 = 기준량 (파랑 상자)', hint: '‘~을 기준으로’ 앞이 기준!' }
    ];
    if (!S61.sb.x4c2) S61.sb.x4c2 = { idx: 0, sel: null };
    function defSel(sn) { var a = []; for (var i = 0; i < sn.N; i++) a.push(i < sn.K); return a; }
    function ensureSel(sn) {
      if (!S61.sb.x4c2.sel || S61.sb.x4c2.sel.length !== sn.N) S61.sb.x4c2.sel = defSel(sn);
      return S61.sb.x4c2.sel;
    }
    function calcOf(sn, K) {
      if (sn.mode === 'ratio') {
        var g = gcdN(K, sn.N) || 1;
        if (K === 0) return '0 : ' + sn.N + ' <span class="u4-mini">(0개는 비로 나타낼 수 없어요)</span>';
        var simp = (g > 1) ? ' = ' + (K / g) + ' : ' + (sn.N / g) : '';
        return K + ' : ' + sn.N + simp;
      }
      var ratio = K / sn.N, pct = Math.round(ratio * 100 * 100) / 100;
      return K + ' ÷ ' + sn.N + ' = ' + u4c2Dec(ratio) + ' = <b>' + pct + '%</b>';
    }
    function paint() {
      var st = S61.sb.x4c2.idx, sn = SENTS[st];
      var sel = ensureSel(sn), K = u4c2Count(sel);
      var btns = SENTS.map(function (s, i) { return '<button type="button" class="s61-btn' + (i === st ? ' pri' : '') + '" data-x4c2="' + i + '">' + s.btn + '</button>'; }).join('');
      var origTxt = sn.mode === 'ratio' ? (sn.K + ' : ' + sn.N) : (sn.K + sn.unit + ' (' + (Math.round(sn.K / sn.N * 100 * 100) / 100) + '%)');
      var left = '<div class="viz-box s61-viz">' +
          '<div class="u4-sent">' + sn.html + ' <span class="u4-mini">' + sn.sub + '</span></div>' +
          u4c2SVG(sn, sel) +
          '<div class="u4c2-legend"><span class="u4-tag base">파랑 상자 = 기준량 (' + sn.N + sn.unit + ')</span><span class="u4-tag cmp">주황 = ' + sn.item + ' ' + K + sn.unit + '</span></div>' +
          '<div class="s61-big u4c2-calc">' + calcOf(sn, K) + '</div>' +
        '</div>';
      var right =
        '<div class="s61-ctlrow"><span class="s61-clab">문장을 골라 색칠을 해체해 봐요</span>' + btns + '</div>' +
        '<div class="s61-keybox">💡 <b>' + sn.hint + '</b><br>‘~의’ · ‘~에 대한’ · ‘~을 기준으로’ <b>바로 앞</b>이 기준량(파랑 상자), 나머지가 비교하는 양(주황)!<br>👆 <b>왼쪽 아이콘을 눌러 켜고 끄면</b> 식과 ' + (sn.mode === 'ratio' ? '비' : '%') + '가 바로 바뀌어요!</div>' +
        '<div class="s61-why">💡 ' + (sn.mode === 'ratio' ? '비 = (앞 수) : (뒤 수) — ‘:’ 뒤가 기준량!' : '비율 = 비교하는 양 ÷ 기준량, 백분율 = 비율 × 100') + '<br>처음 문장대로: ' + origTxt + '</div>' +
        '<div class="s61-warn">🚨 국어 함정 주의! ‘5개의 20에 대한 비’처럼 말이 꼬여도 <b>기준량은 ‘~에 대한’ 앞</b>이에요.</div>' +
        '<div class="s61-btnrow"><button type="button" class="s61-btn blue" data-x4c2-reset="1">🔄 원래 문장대로</button></div>' +
        u4Alt('x4', 0, '아직 헷갈려? 전체 크기 맞추기(그림)로 보기 →');
      root.innerHTML = '<div class="cc-title"><span class="badge">4단원 개념 ②</span> 문장 색칠 해체기 — 기준량을 먼저 찾아라!</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x4c2]').forEach(function (b) { b.addEventListener('click', function () { S61.sb.x4c2.idx = Number(b.getAttribute('data-x4c2')); S61.sb.x4c2.sel = null; try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-x4c2-cell]').forEach(function (g) {
        g.addEventListener('click', function () {
          var i = Number(g.getAttribute('data-x4c2-cell'));
          S61.sb.x4c2.sel[i] = !S61.sb.x4c2.sel[i];
          try { SFX.swoosh(); } catch (e) {}
          paint();
        });
      });
      root.querySelectorAll('[data-x4c2-reset]').forEach(function (b) { b.addEventListener('click', function () { S61.sb.x4c2.sel = defSel(sn); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      u4WireAlt(root);
    }
    paint();
  }

  /* ---------- 4단원 개념 ③ : 비(a : b) 읽기 4가지 표현 — 기준 받침대 4칸 + 비교 막대 3칸 (v5.9.3) ---------- */
  function cardX4c3(root) {
    if (!S61.sb.x4c3) S61.sb.x4c3 = { which: 0 };
    var A = 3, B = 4;
    var READ = [
      { t: '대', html: '<span class="na">3</span> 대 <span class="nb">4</span>' },
      { t: '와/과의 비', html: '<span class="na">3</span>과 <span class="nb">4</span>의 비' },
      { t: 'a의 b에 대한 비', html: '<span class="na">3</span>의 <span class="nb">4</span>에 대한 비' },
      { t: 'b에 대한 a의 비', html: '<span class="nb">4</span>에 대한 <span class="na">3</span>의 비' }
    ];
    function paint() {
      var st = S61.sb.x4c3.which;
      var cmpCells = '', baseCells = '';
      for (var i = 0; i < A; i++) cmpCells += '<i class="c">' + (i + 1) + '</i>';
      for (i = 0; i < B; i++) baseCells += '<i class="b">' + (i + 1) + '</i>';
      /* which 별 점등 순서: 0 → 주황 먼저·파랑 나중, 1 → 둘 다, 2·3 → 파랑 받침대 먼저 → 주황 올라옴 */
      var cmpCls = 'u4c3-cmp' + (st === 2 || st === 3 ? ' u4c3-on later' : ' u4c3-on');
      var baseCls = 'u4c3-base' + (st === 0 ? ' u4c3-on later' : ' u4c3-on');
      var capTxt = st === 0 ? '앞의 3은 주황(비교하는 양), 뒤의 4는 파랑(기준량)!'
        : st === 1 ? '3과 4의 비 — 주황 3과 파랑 4를 나란히!' 
        : st === 2 ? '‘4에 대한’ → 4가 기준! 파랑 받침대 4가 먼저 반짝 → 주황 3이 그 위에 올라와요!'
        : '‘4에 대한’ → 4가 기준! 파랑 받침대 4 위에 주황 3이 올라와요!';
      var left = '<div class="viz-box s61-viz">' +
          '<div class="u4-ratioBig"><span class="na">' + A + '</span><span class="colon">:</span><span class="nb">' + B + '</span></div>' +
          '<div class="u4c3-badge">⚾ 4타석 중 3안타</div>' +
          '<div class="u4c3-stack">' +
            '<div class="u4c3-row ' + cmpCls + '" style="animation-delay:' + (st === 2 || st === 3 ? '.55s' : '0s') + '"><span class="u4c3-lab cmp">비교 = ' + A + '</span><div class="u4c3-cells">' + cmpCells + '<span class="u4c3-ph"></span></div></div>' +
            '<div class="u4c3-row ' + baseCls + '" style="animation-delay:' + (st === 0 ? '.55s' : '0s') + '"><span class="u4c3-lab base">기준 = ' + B + '</span><div class="u4c3-cells">' + baseCells + '</div></div>' +
          '</div>' +
          '<div class="u4-tagrow"><span class="u4-tag cmp">주황 막대 = 비교하는 양 ' + A + '</span><span class="u4-tag base">파랑 받침대 = 기준량 ' + B + '</span></div>' +
          '<div class="s61-bcap" style="text-align:center">' + capTxt + '</div>' +
        '</div>';
      var rows = READ.map(function (r, i) {
        return '<button type="button" class="u4-readrow' + (i === st ? ' on' : '') + '" data-x4c3="' + i + '"><b class="u4-rdno">' + '①②③④'[i] + '</b><span style="flex:1;text-align:left">' + r.html + '</span><span class="u4-mini">' + r.t + '</span></button>';
      }).join('');
      var right = '<div class="u4-readlist">' + rows + '</div>' +
        '<div class="s61-keybox">💡 ' + A + ' : ' + B + '는 <b>네 가지로 읽어요</b> — ‘' + A + ' 대 ' + B + '’, ‘' + A + '과 ' + B + '의 비’, ‘' + A + '의 ' + B + '에 대한 비’, ‘' + B + '에 대한 ' + A + '의 비’!</div>' +
        '<div class="s61-why">💡 어느 표현이든 <b>앞의 수(' + A + ')가 비교하는 양</b>, <b>‘:’ 뒤(' + B + ')가 기준량</b>이에요.</div>' +
        u4Alt('x4', 1, '아직 헷갈려? 문장 색칠 해체기로 보기 →');
      root.innerHTML = '<div class="cc-title"><span class="badge">4단원 개념 ③</span> 비(a : b) 읽기 — 네 가지 표현</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x4c3]').forEach(function (b) { b.addEventListener('click', function () { S61.sb.x4c3.which = Number(b.getAttribute('data-x4c3')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      u4WireAlt(root);
    }
    paint();
  }

  /* ---------- 4단원 개념 ④ : 싱가포르 바 모델 / 테이프 다이어그램 ---------- */
  function cardX4c4(root) {
    if (!S61.sb.x4c4) S61.sb.x4c4 = { mode: 0 };
    function paint() {
      var st = S61.sb.x4c4.mode;
      var cells = '<i class="red">빨 1</i><i class="red">빨 2</i><i class="blue">파 1</i><i class="blue">파 2</i><i class="blue">파 3</i>';
      var left;
      if (st === 2) {
        /* v5.9.3 — 두 양의 차이: 2줄 비교 + 튀어나온 ‘파 3’ 1칸에만 초록 괄호 */
        left = '<div class="viz-box s61-viz">' +
          '<div class="u4-diff2">' +
            '<div class="u4-diffrow"><i class="red">빨 1</i><i class="red">빨 2</i><span class="u4-diffph"></span></div>' +
            '<div class="u4-diffrow"><i class="blue">파 1</i><i class="blue">파 2</i><i class="blue extra">파 3</i></div>' +
            '<div class="u4-diffrow u4-diffbr"><span></span><span></span><span class="u4-gbr">+1칸!</span></div>' +
          '</div>' +
          '<div class="s61-bcap" style="text-align:center">두 양의 차이: <b>3 − 2 = 1칸!</b> 파랑이 빨강보다 1칸 더 많아요.</div>' +
        '</div>';
      } else {
        left = '<div class="viz-box s61-viz">' +
          '<div class="u4-tape4">' + cells + '</div>' +
          (st === 0 ? '<div class="u4-brace" style="width:100%"><span style="flex:2;border-color:#b91c1c;color:#b91c1c">빨간 공 2칸</span><span style="flex:3;border-color:#1d4ed8;color:#1d4ed8">파란 공 3칸</span></div>'
            : '<div class="u4-brace" style="width:100%"><span style="flex:5;border-color:#475569">전체 5칸</span></div>') +
          '<div class="s61-bcap" style="text-align:center">' + (st === 0 ? '부분과 부분을 견줘요: 빨강 : 파랑 = 2 : 3' : '전체와 비교해요: 전체 5칸 중 빨강 2칸 = 2/5') + '</div>' +
        '</div>';
      }
      var right = '<div class="s61-ctlrow"><span class="s61-clab">바 모델로 보는 세 가지</span>' +
          '<button type="button" class="s61-btn' + (st === 0 ? ' pri' : '') + '" data-x4c4="0">부분 대 부분</button>' +
          '<button type="button" class="s61-btn' + (st === 1 ? ' pri' : '') + '" data-x4c4="1">전체에 대한 비</button>' +
          '<button type="button" class="s61-btn' + (st === 2 ? ' pri' : '') + '" data-x4c4="2">두 양의 차이</button>' +
        '</div>' +
        (st === 0 ? '<div class="s61-big">빨강 : 파랑 = 2 : 3</div><div class="s61-why">💡 빨강은 파랑의 ' + fracHTML(2, 3) + '배! (부분과 부분을 견주기)</div>'
          : st === 1 ? '<div class="s61-big">빨강 = ' + fracHTML(2, 5) + ' = 40% · 파랑 = ' + fracHTML(3, 5) + ' = 60%</div><div class="s61-why">💡 전체(5칸)를 기준으로 하면 빨강은 2/5, 파랑은 3/5!</div>'
          : '<div class="s61-big">1 ÷ 2 = ' + fracHTML(1, 2) + ' = 50%</div><div class="s61-why">💡 파랑은 빨강보다 빨강의 ' + fracHTML(1, 2) + '만큼 더 많아요! (차이 ÷ 기준량)</div>') +
        '<div class="s61-warn">🚨 ‘전체’가 기준이냐 ‘다른 양’이 기준이냐에 따라 답이 달라져요! 그림으로 확인!</div>' +
        u4Alt('x4', 2, '아직 헷갈려? 비(3 : 4) 그림으로 보기 →');
      root.innerHTML = '<div class="cc-title"><span class="badge">4단원 개념 ④</span> 싱가포르 바 모델 — 부분 · 전체 · 차이</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x4c4]').forEach(function (b) { b.addEventListener('click', function () { S61.sb.x4c4.mode = Number(b.getAttribute('data-x4c4')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      u4WireAlt(root);
    }
    paint();
  }

  /* ---------- 4단원 개념 ⑤ : 이중 수직선 (Double Number Line) ---------- */
  function cardX4c5(root) {
    if (!S61.sb.x4c5) S61.sb.x4c5 = { j: 4 };
    var TOP = [0, 2, 4, 6, 8, 10], BOT = [0, 1, 2, 3, 4, 5];
    function paint() {
      var j = S61.sb.x4c5.j;
      var left = '<div class="viz-box s61-viz">' + u4DoubleLineSVG(TOP, BOT, '공 (2개씩)', '상자 (1개씩)', j) +
          '<div class="s61-bcap" style="text-align:center">' + (j === 0 ? '출발점! 공 0개 = 상자 0개' : '같은 세로줄! 공 ' + TOP[j] + '개 = ' + BOT[j] + '상자 (2개씩 ' + BOT[j] + '묶음)') + '</div>' +
        '</div>';
      var right =
        '<div class="s61-big" style="font-size:20px">' + (j === 0 ? '0 : 0' : '상자 1개 : 공 2개 = 1 : 2') + '</div>' +
        '<div class="s61-keybox">💡 한 세로줄씩 오른쪽으로 가면 <b>공은 +2개, 상자는 +1개</b>!<br>' + (j > 0 ? '공 ' + TOP[j] + '개 = ' + BOT[j] + '상자 → ' + TOP[j] + '개 ÷ ' + BOT[j] + '상자 = <b>공 2개/상자</b> (비율 그대로!)' : '이동해서 확인해 보세요!') + '</div>' +
        '<div class="s61-why">💡 이중 수직선은 두 양의 짝을 <b>같은 세로줄</b>에 놓은 것! 공 2개 · 4개 · 6개… 와 상자 1 · 2 · 3…이 나란히 짝을 이뤄요. 공 8개는 4상자!</div>' +
        '<div class="s61-btnrow">' +
          '<button type="button" class="s61-btn" data-x4c5="-" ' + (j <= 0 ? 'disabled' : '') + '>◀ 이전 칸</button>' +
          '<button type="button" class="s61-btn pri" data-x4c5="+" ' + (j >= 5 ? 'disabled' : '') + '>다음 칸 ▶</button>' +
        '</div>' +
        u4Alt('x4', 6, '아직 헷갈려? 100칸 모눈 변환기로 보기 →');
      root.innerHTML = '<div class="cc-title"><span class="badge">4단원 개념 ⑤</span> 이중 수직선 — 두 양의 짝을 같은 세로줄에!</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x4c5]').forEach(function (b) { b.addEventListener('click', function () { var d = b.getAttribute('data-x4c5') === '+' ? 1 : -1; var nj = Math.max(0, Math.min(5, S61.sb.x4c5.j + d)); if (nj !== S61.sb.x4c5.j) { S61.sb.x4c5.j = nj; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      u4WireAlt(root);
    }
    paint();
  }

  /* ---------- 4단원 개념 ⑥ : 비율 표 (Ratio Table) ---------- */
  function cardX4c6(root) {
    if (!S61.sb.x4c6) S61.sb.x4c6 = { col: 0 };
    var TOPR = [100, 200, 300, 50, 10], BOTR = [10, 20, 30, 5, 1];
    var OPS = ['처음', '×2', '×3', '÷2', '÷10'];
    function paint() {
      var c = S61.sb.x4c6.col;
      var head = OPS.map(function (o, i) { return '<th class="' + (i === c ? 'on' : '') + '">' + o + '</th>'; }).join('');
      var row1 = TOPR.map(function (v, i) { return '<td class="' + (i === c ? 'on' : '') + '">' + v + '</td>'; }).join('');
      var row2 = BOTR.map(function (v, i) { return '<td class="' + (i === c ? 'on' : '') + '">' + v + '</td>'; }).join('');
      var left = '<div class="viz-box s61-viz">' +
          '<table class="u4-rtable"><thead><tr><th></th>' + head + '</tr></thead>' +
          '<tbody><tr><th>공(개)</th>' + row1 + '</tr><tr><th>상자</th>' + row2 + '</tr></tbody></table>' +
          '<div class="s61-bcap" style="text-align:center">' + (c === 0 ? '처음: 100개 : 10상자' : '100개 : 10상자 → ' + OPS[c] + ' → ' + TOPR[c] + '개 : ' + BOTR[c] + '상자') + '</div>' +
        '</div>';
      var right =
        '<div class="s61-big" style="font-size:19px">100 ÷ 10 = 10개 (1상자당)</div>' +
        '<div class="s61-keybox">💡 어느 열을 골라도 <b>비율은 늘 10개/상자</b>!<br>' + TOPR[c] + ' ÷ ' + BOTR[c] + ' = 10 → 비율이 그대로예요.</div>' +
        '<div class="s61-why">💡 비율 표: 위·아래 두 수에 <b>같은 수를 곱하거나 나누기</b>(×2, ×3, ÷2, ÷10) → 한 열만 알면 모든 열을 채워요!</div>' +
        '<div class="s61-ctlrow"><span class="s61-clab">열을 눌러 보기</span>' + OPS.map(function (o, i) { return '<button type="button" class="s61-btn' + (i === c ? ' pri' : '') + '" data-x4c6="' + i + '">' + o + '</button>'; }).join('') + '</div>' +
        u4Alt('x4', 2, '아직 헷갈려? 비(3 : 4) 그림으로 보기 →');
      root.innerHTML = '<div class="cc-title"><span class="badge">4단원 개념 ⑥</span> 비율 표 — × · ÷ 로 비율을 그대로!</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x4c6]').forEach(function (b) { b.addEventListener('click', function () { S61.sb.x4c6.col = Number(b.getAttribute('data-x4c6')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      u4WireAlt(root);
    }
    paint();
  }

  /* ---------- 4단원 개념 ⑦ : 100칸 모눈 + 전체 = 1 = 100% 변환기 ---------- */
  function cardX4c7(root) {
    if (!S61.sb.x4c7) S61.sb.x4c7 = { pct: 60 };
    var PRESETS = [[25, '25칸'], [50, '50칸'], [60, '60칸'], [30, '30칸'], [56, '56칸'], [7, '7칸']];
    function paint() {
      var pct = S61.sb.x4c7.pct;
      var r = reduceFrac(pct, 100);
      var left = '<div class="viz-box s61-viz">' + u4Grid100(pct) +
          '<div class="s61-bcap" style="text-align:center">100칸 중 <b>' + pct + '칸</b> 색칠 — 1칸 = ' + fracHTML(1, 100) + ' = 0.01 = 1%</div>' +
        '</div>';
      var bar = '<div class="u4-wholebar"><i style="width:' + pct + '%"></i><span>' + pct + '%</span></div>';
      var right =
        '<div class="s61-big" style="font-size:20px">' + (r.d === 1 ? String(r.n) : fracHTML(r.n, r.d)) + ' <b>=</b> ' + fracHTML(pct, 100) + ' <b>=</b> ' + (pct / 100) + ' <b>=</b> ' + pct + '%</div>' +
        bar +
        '<div class="s61-keybox">💡 <b>전체 = 1 = 100%</b>! 칸이 100개면 1칸이 1%예요.<br>분수 ' + fracHTML(pct, 100) + ' ↔ 소수 ' + (pct / 100) + ' ↔ 백분율 ' + pct + '% — 모두 같은 값!</div>' +
        '<div class="s61-ctlrow"><span class="s61-clab">색칠할 칸을 골라 보기</span>' + PRESETS.map(function (p) { return '<button type="button" class="s61-btn' + (p[0] === pct ? ' pri' : '') + '" data-x4c7="' + p[0] + '">' + p[1] + '</button>'; }).join('') + '</div>' +
        u4Alt('x4', 9, '아직 헷갈려? 투수 100구(스트라이크·볼)로 보기 →');
      root.innerHTML = '<div class="cc-title"><span class="badge">4단원 개념 ⑦</span> 100칸 모눈 + 전체 = 1 = 100% 변환기</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x4c7]').forEach(function (b) { b.addEventListener('click', function () { S61.sb.x4c7.pct = Number(b.getAttribute('data-x4c7')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      u4WireAlt(root);
    }
    paint();
  }

  /* ---------- 4단원 개념 ⑧ : 실전 킬러 — 할인율 / 세일 (10칸 눈금 막대 + 세로 분수, v5.9.3) ---------- */
  function cardX4c8(root) {
    if (!S61.sb.x4c8) S61.sb.x4c8 = { P: 30, A: 20000 };
    var PS = [10, 20, 30, 50], AS = [10000, 20000, 30000];
    function paint() {
      var P = S61.sb.x4c8.P, A = S61.sb.x4c8.A, disc = A * P / 100, pay = A - disc, per = A / 10;
      var dB = P / 10, pB = 10 - dB;
      var cells = '';
      for (var i = 0; i < 10; i++) cells += '<i class="' + (i < dB ? 'disc' : 'pay') + '">' + (i < dB ? '할' : '지') + '</i>';
      var left = '<div class="viz-box s61-viz">' +
          '<div class="s61-big" style="font-size:18px">정가 ' + comma(A) + '원 = 100% · 10%씩 10칸 (1칸 = ' + comma(per) + '원)</div>' +
          '<div class="u4c8-bar">' + cells + '</div>' +
          '<div class="u4c8-labels">' +
            '<span class="disc" style="flex:' + dB + '">할인 ' + dB + '칸 = −' + comma(disc) + '원</span>' +
            '<span class="pay" style="flex:' + pB + '">지불 ' + pB + '칸 = ' + comma(pay) + '원</span>' +
          '</div>' +
          '<div class="s61-bcap" style="text-align:center">' + P + '% 할인 = 10%짜리 ' + dB + '칸 빼기 → ' + (100 - P) + '% 지불!</div>' +
        '</div>';
      var right =
        '<div class="s61-big" style="font-size:20px">' + P + '% 할인 <b>=</b> ' + (100 - P) + '% 지불!</div>' +
        '<div class="s61-steps">' +
          s61Step('①', '할인 금액 = ' + comma(A) + ' × ' + fracHTML(P, 100, 'sm') + ' = ' + comma(A) + ' × ' + d2(P) + ' = <b>' + comma(disc) + '원</b>', true) +
          s61Step('②', '낼 돈 = 정가 − 할인 금액 = ' + comma(A) + ' − ' + comma(disc) + ' = <b>' + comma(pay) + '원</b>', true) +
          s61Step('③', '빠른 계산: ' + comma(A) + ' × ' + fracHTML(100 - P, 100, 'sm') + ' = ' + comma(A) + ' × ' + d2(100 - P) + ' = <b>' + comma(pay) + '원</b>', true) +
        '</div>' +
        '<div class="s61-warn">🚨 할인 금액(' + comma(disc) + '원)과 낼 돈(' + comma(pay) + '원)을 바꿔 쓰지 마세요!</div>' +
        '<div class="s61-ctlrow"><span class="s61-clab">할인율</span>' + PS.map(function (p) { return '<button type="button" class="s61-btn' + (p === P ? ' pri' : '') + '" data-x4c8p="' + p + '">' + p + '%</button>'; }).join('') + '</div>' +
        '<div class="s61-ctlrow"><span class="s61-clab">정가</span>' + AS.map(function (a) { return '<button type="button" class="s61-btn' + (a === A ? ' pri' : '') + '" data-x4c8a="' + a + '">' + comma(a) + '원</button>'; }).join('') + '</div>' +
        u4Alt('x4', 6, '아직 헷갈려? 100칸 모눈(전체 = 100%)으로 보기 →');
      root.innerHTML = '<div class="cc-title"><span class="badge">4단원 개념 ⑧</span> 실전 킬러 — 할인율 / 세일</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x4c8p]').forEach(function (b) { b.addEventListener('click', function () { S61.sb.x4c8.P = Number(b.getAttribute('data-x4c8p')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-x4c8a]').forEach(function (b) { b.addEventListener('click', function () { S61.sb.x4c8.A = Number(b.getAttribute('data-x4c8a')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      u4WireAlt(root);
    }
    paint();
  }

  /* ---------- 4단원 개념 ⑨ : 실전 킬러 — +20% 올렸다가 -20% 내리면? (세로 막대 3개 비교, v5.9.3) ---------- */
  function u4c9SVG(st) {
    var W = 348, H = 274, baseY = 238, sc = 0.015;
    function Y(v) { return +(baseY - v * sc).toFixed(1); }
    var bx = [26, 124, 222], bw = 60;
    var s = '<svg class="r4-svg s52-svg u4c9-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="+20% 올렸다가 −20% 내리면 — 세로 막대 3개 비교 ' + (st + 1) + '/3 단계">';
    /* 단위 눈금선 (2,000원마다) */
    for (var g = 1; g <= 6; g++) s += '<line x1="16" y1="' + Y(g * 2000) + '" x2="330" y2="' + Y(g * 2000) + '" stroke="#e2e8f0" stroke-width="1"/>';
    /* 10,000원 수평 기준 점선 */
    s += '<line x1="16" y1="' + Y(10000) + '" x2="336" y2="' + Y(10000) + '" stroke="#dc2626" stroke-width="2" stroke-dasharray="6 4"/>';
    s += '<text x="340" y="' + (Y(10000) - 5) + '" text-anchor="end" font-size="11" font-weight="900" fill="#dc2626">10,000원 기준선</text>';
    /* 막대 ① 처음 */
    var n1 = st >= 1 ? 6 : 5, i, top;
    for (i = 0; i < n1; i++) {
      top = baseY - (i + 1) * 30;
      var up = (i === 5);
      s += '<rect x="' + bx[0] + '" y="' + top + '" width="' + bw + '" height="30" fill="' + (up ? '#fb923c' : '#93c5fd') + '" stroke="' + (up ? '#c2410c' : '#1d4ed8') + '" stroke-width="2"/>';
      if (up) s += '<text x="' + (bx[0] + bw / 2) + '" y="' + (top + 19) + '" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">+2,000</text>';
    }
    s += '<text x="' + (bx[0] + bw / 2) + '" y="' + (baseY - n1 * 30 - 7) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="' + (st >= 1 ? '#c2410c' : '#1d4ed8') + '">' + (st >= 1 ? '12,000원' : '10,000원') + '</text>';
    if (st >= 1) s += '<text x="' + (bx[0] + bw / 2) + '" y="' + (baseY - 30 - 4) + '" text-anchor="middle" font-size="9.5" font-weight="900" fill="#1e3a8a">1칸 2,000</text>';
    /* 막대 ② 새 기준! */
    if (st === 0) {
      s += '<rect x="' + bx[1] + '" y="' + Y(10000) + '" width="' + bw + '" height="' + (baseY - Y(10000)) + '" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.8" stroke-dasharray="5 4"/>';
      s += '<text x="' + (bx[1] + bw / 2) + '" y="' + (baseY - 70) + '" text-anchor="middle" font-size="18" font-weight="900" fill="#94a3b8">?</text>';
    } else if (st === 1) {
      for (i = 0; i < 6; i++) s += '<rect x="' + bx[1] + '" y="' + (baseY - (i + 1) * 30) + '" width="' + bw + '" height="30" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2"/>';
      s += '<text x="' + (bx[1] + bw / 2) + '" y="' + (baseY - 180 - 7) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1d4ed8">12,000원</text>';
    } else {
      for (i = 0; i < 5; i++) {
        top = baseY - (i + 1) * 36;
        var dec = (i === 4);
        s += '<rect x="' + bx[1] + '" y="' + top + '" width="' + bw + '" height="36" fill="' + (dec ? '#fca5a5' : '#86efac') + '" stroke="' + (dec ? '#b91c1c' : '#15803d') + '" stroke-width="2"/>';
        if (dec) s += '<text x="' + (bx[1] + bw / 2) + '" y="' + (top + 22) + '" text-anchor="middle" font-size="10" font-weight="900" fill="#7f1d1d">−2,400</text>';
      }
      s += '<text x="' + (bx[1] + bw / 2) + '" y="' + (baseY - 180 - 7) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#b91c1c">12,000원</text>';
      s += '<text x="' + (bx[1] + bw / 2) + '" y="' + (baseY - 36 + 22) + '" text-anchor="middle" font-size="9.5" font-weight="900" fill="#14532d">1칸 2,400</text>';
    }
    /* 막대 ③ 결과 */
    if (st < 2) {
      s += '<rect x="' + bx[2] + '" y="' + Y(10000) + '" width="' + bw + '" height="' + (baseY - Y(10000)) + '" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.8" stroke-dasharray="5 4"/>';
      s += '<text x="' + (bx[2] + bw / 2) + '" y="' + (baseY - 70) + '" text-anchor="middle" font-size="17" font-weight="900" fill="#94a3b8">?원</text>';
    } else {
      for (i = 0; i < 4; i++) s += '<rect x="' + bx[2] + '" y="' + (baseY - (i + 1) * 36) + '" width="' + bw + '" height="36" fill="#86efac" stroke="#15803d" stroke-width="2"/>';
      s += '<rect x="' + bx[2] + '" y="' + Y(10000) + '" width="' + bw + '" height="' + (Y(9600) - Y(10000)).toFixed(1) + '" fill="#ef4444"/>';
      s += '<line x1="' + (bx[2] + bw + 2) + '" y1="' + Y(10000) + '" x2="' + (bx[2] + bw + 10) + '" y2="' + (Y(10000) + 12) + '" stroke="#dc2626" stroke-width="1.6"/>';
      s += '<text x="' + (bx[2] + bw + 13) + '" y="' + (Y(10000) + 18) + '" font-size="12" font-weight="900" fill="#dc2626">−400원</text>';
      s += '<text x="' + (bx[2] + bw + 13) + '" y="' + (Y(10000) + 38) + '" font-size="13" font-weight="900" fill="#15803d">9,600원</text>';
    }
    /* 아래 이름표 */
    var tags = ['① 처음', '② 새 기준!', '③ 결과'], tcol = ['#1d4ed8', '#b91c1c', '#15803d'];
    for (i = 0; i < 3; i++) s += '<text x="' + (bx[i] + bw / 2) + '" y="' + (baseY + 20) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="' + tcol[i] + '">' + tags[i] + '</text>';
    return s + '</svg>';
  }
  function cardX4c9(root) {
    if (!S61.sb.x4c9) S61.sb.x4c9 = { step: 0 };
    var A = 10000, up = 12000, down = 9600;
    function paint() {
      var st = S61.sb.x4c9.step;
      var caps = [
        '① 처음: 10,000원 = 5칸 (<b>1칸 = 2,000원</b>)',
        '① → <b>+20%</b>: 10,000원의 20% = 2,000원 → 1칸 올라 <b>12,000원</b>! 이제 새 기준은 12,000원!',
        '② 12,000원을 <b>새로 5등분 (1칸 = 2,400원 — 더 큰 칸!)</b> → <b>−20% = −2,400원</b> 내려 9,600원! 10,000원보다 <b>400원</b> 낮아요!'
      ];
      var left = '<div class="viz-box s61-viz">' + u4c9SVG(st) +
          '<div class="s61-bcap" style="text-align:center">' + caps[st] + '</div>' +
        '</div>';
      var step2Txt = st >= 2 ? '−20%: 기준이 12,000원으로 바뀜! 12,000 × 0.2 = 2,400원 내려 → <b>9,600원</b>' : '−20%: 기준이 12,000원으로 바뀜! 12,000원의 20%는 <b>?원</b>';
      var right =
        '<div class="s61-big" style="font-size:19px">' + (st === 0 ? '10,000원 (5칸 · 1칸 = 2,000원)' : st === 1 ? '10,000 × 1.2 = 12,000원' : '12,000 × 0.8 = 9,600원') + '</div>' +
        '<div class="s61-steps">' +
          s61Step('①', '+20%: 10,000원의 20% = 2,000원 → 10,000 + 2,000 = 12,000원 (기준 10,000원)', st >= 1) +
          s61Step('②', step2Txt, st >= 2) +
          s61Step('③', st >= 2 ? '1.2 × 0.8 = <b>0.96</b> → 원래의 96%! (400원 손해)' : '…', st >= 2) +
        '</div>' +
        (st >= 2 ? '<div class="s61-warn">🚨 같은 %로 올렸다 내려도 <b>제자리가 아니에요</b>! 기준량이 바뀌니까 원래보다 ' + comma(A - down) + '원 싸져요.</div>' : '<div class="s61-why">💡 ‘+20%’와 ‘−20%’는 기준이 되는 값이 달라요. 단계를 넘기며 확인!</div>') +
        '<div class="s61-btnrow">' +
          '<button type="button" class="s61-btn" data-x4c9="-" ' + (st <= 0 ? 'disabled' : '') + '>◀ 이전</button>' +
          '<button type="button" class="s61-btn pri" data-x4c9="+" ' + (st >= 2 ? 'disabled' : '') + '>다음 단계 ▶</button>' +
        '</div>' +
        u4Alt('x4', 6, '아직 헷갈려? 100칸 모눈(전체 = 100%)으로 보기 →');
      root.innerHTML = '<div class="cc-title"><span class="badge">4단원 개념 ⑨</span> 실전 킬러 — +20% 올렸다가 −20% 내리면?</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x4c9]').forEach(function (b) { b.addEventListener('click', function () { var d = b.getAttribute('data-x4c9') === '+' ? 1 : -1; var ns = Math.max(0, Math.min(2, S61.sb.x4c9.step + d)); if (ns !== S61.sb.x4c9.step) { S61.sb.x4c9.step = ns; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      u4WireAlt(root);
    }
    paint();
  }

  /* ---------- 4단원 개념 ⑩ : 실전 킬러 — 투수 6회 100구 (스트라이크 / 볼, v5.9.3) ---------- */
  function cardX4c10(root) {
    if (!S61.sb.x4c10) S61.sb.x4c10 = { hl: 0 };
    function paint() {
      var hl = S61.sb.x4c10.hl; /* 0 전체, 1 스트라이크, 2 볼 */
      var cells = '';
      for (var i = 0; i < 100; i++) {
        var cls = i < 60 ? 'on' : 'on blue';
        var dim = (hl === 1 && i >= 60) || (hl === 2 && i < 60);
        cells += '<i class="' + cls + (dim ? ' dim' : '') + '"></i>';
      }
      var left = '<div class="viz-box s61-viz">' +
          '<div class="u4-legend"><span><i class="lg o"></i>스트라이크(존 안) 60개 (60%)</span><span><i class="lg b"></i>볼(존 밖) 40개 (40%)</span></div>' +
          '<div class="u4-grid100">' + cells + '</div>' +
        '</div>';
      var right =
        '<div class="s61-qline">오늘 투수는 6회까지 <b>100구</b>를 던졌어요.<br>존 안에 들어간 <b>스트라이크 60개</b>, 존 밖 <b>볼 40개</b>!</div>' +
        '<div class="s61-big" style="font-size:19px">스트라이크 ' + fracHTML(60, 100) + ' = 0.6 = <b>60%</b></div>' +
        '<div class="s61-keybox">💡 전체 100구 = 100칸! 개수가 그대로 %가 돼요.<br>볼 40개 = ' + fracHTML(40, 100) + ' = 0.4 = <b>40%</b> · 60% + 40% = 100%!</div>' +
        '<div class="s61-why">📌 <b>스트라이크율</b> = 스트라이크 ÷ 전체 투구 수 (던진 공 중 <b>존 안</b>에 들어간 비율)<br>📌 <b>삼진율</b> = 삼진 ÷ 상대한 타자 수 (상대 타자 중 삼진으로 잡은 비율)</div>' +
        '<div class="s61-ctlrow"><span class="s61-clab">눌러서 확인</span>' +
          '<button type="button" class="s61-btn' + (hl === 0 ? ' pri' : '') + '" data-x4c10="0">전체 100구</button>' +
          '<button type="button" class="s61-btn' + (hl === 1 ? ' pri' : '') + '" data-x4c10="1">스트라이크 60%</button>' +
          '<button type="button" class="s61-btn' + (hl === 2 ? ' pri' : '') + '" data-x4c10="2">볼 40%</button>' +
        '</div>' +
        u4Alt('x4', 6, '아직 헷갈려? 100칸 모눈 변환기로 보기 →');
      root.innerHTML = '<div class="cc-title"><span class="badge">4단원 개념 ⑩</span> 실전 킬러 — 투수 6회 100구 (스트라이크 · 볼)</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x4c10]').forEach(function (b) { b.addEventListener('click', function () { S61.sb.x4c10.hl = Number(b.getAttribute('data-x4c10')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      u4WireAlt(root);
    }
    paint();
  }

  /* ---------- 4단원 개념 ⑪ : 실전 킬러 — 야구 타율 (0.300 = 3할 = 30%) ---------- */
  function cardX4c11(root) {
    var PR = [[10, 3, '0.300'], [20, 6, '0.300'], [100, 30, '0.300'], [5, 2, '0.400']];
    if (!S61.sb.x4c11) S61.sb.x4c11 = { idx: 2 };
    function paint() {
      var st = S61.sb.x4c11.idx, pr = PR[st], T = pr[0], H = pr[1], dec = pr[2];
      var cells100 = Math.round(H * 100 / T);
      var left = '<div class="viz-box s61-viz">' + u4Grid100(cells100) +
          '<div class="s61-bcap" style="text-align:center">' + T + '타수 ' + H + '안타 → 100칸 중 <b>' + cells100 + '칸</b>이 안타!</div>' +
        '</div>';
      var right =
        '<div class="s61-big" style="font-size:21px">' + H + ' ÷ ' + T + ' = <b>' + dec + '</b></div>' +
        '<div class="s61-keybox">💡 <b>' + dec + ' = ' + (dec * 10).toFixed(1).replace('.0', '') + '할 = ' + cells100 + '%</b><br>타율은 (안타 수) ÷ (타수)로 구해 <b>소수 셋째 자리</b>까지 나타내요.</div>' +
        '<div class="s61-why">💡 3할 = 0.300 = 30%! ‘할’은 소수 첫째 자리, ‘푼’은 소수 둘째 자리, ‘리’는 소수 셋째 자리예요.</div>' +
        '<div class="s61-ctlrow"><span class="s61-clab">골라 보기</span>' + PR.map(function (p, i) { return '<button type="button" class="s61-btn' + (i === st ? ' pri' : '') + '" data-x4c11="' + i + '">' + p[0] + '타수 ' + p[1] + '안타</button>'; }).join('') + '</div>' +
        u4Alt('x4', 6, '아직 헷갈려? 100칸 모눈 변환기로 보기 →');
      root.innerHTML = '<div class="cc-title"><span class="badge">4단원 개념 ⑪</span> 실전 킬러 — 야구 타율 (0.300 = 3할 = 30%)</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x4c11]').forEach(function (b) { b.addEventListener('click', function () { S61.sb.x4c11.idx = Number(b.getAttribute('data-x4c11')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      u4WireAlt(root);
    }
    paint();
  }

  /* ---------- 4단원 개념 ⑫ : 실전 킬러 — 소금물 농도 ---------- */
  function cardX4c12(root) {
    var PR = [[20, 180], [30, 120], [40, 60], [10, 90]];
    if (!S61.sb.x4c12) S61.sb.x4c12 = { idx: 0 };
    function paint() {
      var st = S61.sb.x4c12.idx, S = PR[st][0], W = PR[st][1], tot = S + W, pct = S / tot * 100;
      var fillH = 30 + 60 * (tot / 200); /* 비커 물 높이 */
      var beaker = '<svg class="r4-svg s52-svg u4-beaker" viewBox="0 0 200 150" role="img" aria-label="소금 ' + S + 'g 물 ' + W + 'g 비커">' +
        '<path d="M 40 20 v 118 a 8 8 0 0 0 8 8 h 104 a 8 8 0 0 0 8 -8 V 20" fill="none" stroke="#475569" stroke-width="3.5" stroke-linecap="round"/>' +
        '<rect x="44" y="' + (138 - fillH) + '" width="112" height="' + fillH + '" rx="6" fill="#93c5fd" fill-opacity="0.75"/>' +
        '<rect x="44" y="' + (138 - 14) + '" width="112" height="14" rx="4" fill="#fb923c" fill-opacity="0.9"/>' +
        '<text x="100" y="' + (138 - fillH / 2 - 4) + '" text-anchor="middle" font-size="15" font-weight="900" fill="#1e3a8a">물 ' + W + ' g</text>' +
        '<text x="100" y="139" text-anchor="middle" font-size="12" font-weight="900" fill="#7c2d12">소금 ' + S + ' g</text>' +
        '<text x="100" y="14" text-anchor="middle" font-size="13" font-weight="900" fill="#334155">소금물 ' + tot + ' g</text>' +
        '</svg>';
      var left = '<div class="viz-box s61-viz">' + beaker +
          '<div class="s61-bcap" style="text-align:center">소금 ' + S + ' g + 물 ' + W + ' g = 소금물 <b>' + tot + ' g</b></div>' +
        '</div>';
      var right =
        '<div class="s61-big" style="font-size:19px">농도 = 소금 ÷ (소금 + 물)</div>' +
        '<div class="s61-big" style="font-size:20px">' + S + ' ÷ ' + tot + ' = ' + (S / tot) + ' = <b>' + pct + '%</b></div>' +
        '<div class="s61-keybox">💡 기준은 <b>소금물 전체</b>! 소금물 = 소금 + 물 = ' + S + ' + ' + W + ' = ' + tot + ' g</div>' +
        '<div class="s61-warn">🚨 소금 ÷ 물 = ' + S + ' ÷ ' + W + ' = ' + (Math.round(S / W * 1000) / 10) + '% 가 아니에요!</div>' +
        '<div class="s61-ctlrow"><span class="s61-clab">소금·물 양 바꿔 보기</span>' + PR.map(function (p, i) { return '<button type="button" class="s61-btn' + (i === st ? ' pri' : '') + '" data-x4c12="' + i + '">' + p[0] + 'g+물' + p[1] + 'g</button>'; }).join('') + '</div>' +
        u4Alt('x4', 6, '아직 헷갈려? 100칸 모눈으로 보기 →');
      root.innerHTML = '<div class="cc-title"><span class="badge">4단원 개념 ⑫</span> 실전 킬러 — 소금물 농도</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x4c12]').forEach(function (b) { b.addEventListener('click', function () { S61.sb.x4c12.idx = Number(b.getAttribute('data-x4c12')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      u4WireAlt(root);
    }
    paint();
  }

  /* ---------- 4단원 개념 ⑬ : 실전 킬러 — 속력 & 인구밀도 ---------- */
  function cardX4c13(root) {
    if (!S61.sb.x4c13) S61.sb.x4c13 = { tab: 0, j: 1 };
    function paint() {
      var st = S61.sb.x4c13;
      var left, right;
      if (st.tab === 0) {
        left = '<div class="viz-box s61-viz">' + u4DoubleLineSVG([0, 30, 60, 90], [0, 1, 2, 3], '거리 (km)', '시간 (시간)', st.j) +
          '<div class="s61-bcap" style="text-align:center">1시간에 30 km → 속력 = 30 km/시!</div></div>';
        right = '<div class="s61-big" style="font-size:20px">속력 = 거리 ÷ 시간</div>' +
          '<div class="s61-big" style="font-size:20px">90 km ÷ 3시간 = <b>30 km/시</b></div>' +
          '<div class="s61-keybox">💡 시간이 2배면 거리도 2배! 한 시간(1단위)에 간 거리가 <b>속력</b>이에요.</div>' +
          '<div class="s61-btnrow">' +
            '<button type="button" class="s61-btn" data-x4c13j="-" ' + (st.j <= 0 ? 'disabled' : '') + '>◀ 이전</button>' +
            '<button type="button" class="s61-btn pri" data-x4c13j="+" ' + (st.j >= 3 ? 'disabled' : '') + '>다음 칸 ▶</button>' +
          '</div>';
      } else {
        var g = '';
        for (var r = 0; r < 2; r++) for (var c = 0; c < 2; c++) g += '<div class="u4-km2"><span>1 km²</span><b>1,200명</b></div>';
        left = '<div class="viz-box s61-viz"><div class="u4-kmgrid">' + g + '</div>' +
          '<div class="s61-bcap" style="text-align:center">넓이 4 km²에 4,800명 → 1 km²(한 칸)당 1,200명!</div></div>';
        right = '<div class="s61-big" style="font-size:20px">인구밀도 = 인구 ÷ 넓이</div>' +
          '<div class="s61-big" style="font-size:20px">4,800명 ÷ 4 km² = <b>1,200명/km²</b></div>' +
          '<div class="s61-keybox">💡 ‘1 km²당 몇 명?’처럼 1단위당 양은 <b>나눗셈</b>으로 구해요.</div>';
      }
      right += '<div class="s61-ctlrow"><span class="s61-clab">골라 보기</span>' +
          '<button type="button" class="s61-btn' + (st.tab === 0 ? ' pri' : '') + '" data-x4c13t="0">속력 (거리 ÷ 시간)</button>' +
          '<button type="button" class="s61-btn' + (st.tab === 1 ? ' pri' : '') + '" data-x4c13t="1">인구밀도 (인구 ÷ 넓이)</button>' +
        '</div>' + u4Alt('x4', 5, '아직 헷갈려? 비율 표(× · ÷)로 보기 →');
      root.innerHTML = '<div class="cc-title"><span class="badge">4단원 개념 ⑬</span> 실전 킬러 — 속력 &amp; 인구밀도 (1단위당 양)</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x4c13t]').forEach(function (b) { b.addEventListener('click', function () { S61.sb.x4c13.tab = Number(b.getAttribute('data-x4c13t')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-x4c13j]').forEach(function (b) { b.addEventListener('click', function () { var d = b.getAttribute('data-x4c13j') === '+' ? 1 : -1; S61.sb.x4c13.j = Math.max(0, Math.min(3, S61.sb.x4c13.j + d)); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      u4WireAlt(root);
    }
    paint();
  }

  /* ---------- 4단원 개념 ⑭ : 정리 + 똑같은 폭 3단 그림 변환기 (v5.9.3) ---------- */
  function u4c14Fig(a, b) {
    var dec = Math.round(a / b * 1000) / 1000, pct = a * 100 / b;
    var base = '', cmp = '', part = '';
    for (var i = 0; i < b; i++) {
      base += '<i class="b">' + (i + 1) + '</i>';
      cmp += (i < a ? '<i class="c">' + (i + 1) + '</i>' : '<i class="gap"></i>');
      part += '<i class="' + (i < a ? 'c' : 'ph') + '">' + (i + 1) + '</i>';
    }
    var g = '';
    for (i = 0; i < 100; i++) g += '<i class="' + (i < pct ? 'c' : '') + '"></i>';
    return '<div class="u4c14-rows">' +
      '<div class="u4c14-row"><span class="u4c14-lab">비</span><div class="u4c14-fig">' +
        '<div class="u4c14-bars">' +
          '<div class="u4c14-cells" style="grid-template-columns:repeat(' + b + ',1fr)">' + cmp + '</div>' +
          '<div class="u4c14-cells base" style="grid-template-columns:repeat(' + b + ',1fr)">' + base + '</div>' +
        '</div>' +
        '<span class="u4c14-val"><b>' + a + ' : ' + b + '</b><em>주황 비교 ' + a + ' · 파랑 기준 ' + b + '</em></span>' +
      '</div></div>' +
      '<div class="u4c14-row"><span class="u4c14-lab">비율</span><div class="u4c14-fig">' +
        '<div class="u4c14-bars"><div class="u4c14-cells ratio" style="grid-template-columns:repeat(' + b + ',1fr)">' + part + '</div></div>' +
        '<span class="u4c14-val"><b>' + fracHTML(a, b, 'xs') + ' = ' + dec + '</b><em>전체 = 1을 ' + b + '등분 → ' + a + '칸</em></span>' +
      '</div></div>' +
      '<div class="u4c14-row"><span class="u4c14-lab">백분율</span><div class="u4c14-fig">' +
        '<div class="u4c14-bars"><div class="u4c14-grid100">' + g + '</div></div>' +
        '<span class="u4c14-val"><b>' + pct + '%</b><em>같은 폭 100칸 중 ' + pct + '칸</em></span>' +
      '</div></div>' +
    '</div>';
  }
  function cardX4c14(root) {
    if (!S61.sb.x4c14) S61.sb.x4c14 = { ri: 0 };
    var PRES = [[3, 4], [1, 2], [2, 5]];
    function paint() {
      var pr = PRES[S61.sb.x4c14.ri], a = pr[0], b = pr[1];
      var dec = Math.round(a / b * 1000) / 1000, pct = a * 100 / b;
      var left = '<div class="viz-box s61-viz">' +
          '<div class="s61-ctlrow"><span class="s61-clab">비를 골라 바꿔 보기</span>' +
            PRES.map(function (p, i) { return '<button type="button" class="s61-btn' + (i === S61.sb.x4c14.ri ? ' pri' : '') + '" data-x4c14="' + i + '">' + p[0] + ' : ' + p[1] + '</button>'; }).join('') +
          '</div>' +
          u4c14Fig(a, b) +
          '<div class="s61-bcap" style="text-align:center">세 그림 모두 <b>똑같은 폭</b> — 모양만 다르지 <b>똑같은 양</b>!</div>' +
        '</div>';
      var right =
        '<div class="s61-steps">' +
          s61Step('①', '비: 두 수의 차례를 정해 <b>' + a + ' : ' + b + '</b>처럼 ‘:’로 나타내기 (기준량은 ‘:’ 뒤!)', true) +
          s61Step('②', '비율: 비교하는 양 ÷ 기준량 = ' + a + ' ÷ ' + b + ' = ' + fracHTML(a, b, 'sm') + ' = ' + dec, true) +
          s61Step('③', '백분율: 비율 × 100 → ' + dec + ' = <b>' + pct + '%</b> (전체 = 1 = 100%)', true) +
          s61Step('④', '실전: 할인(30% 할인 = 70% 지불) · 타율(0.300 = 3할 = 30%) · 농도(소금 ÷ 소금물) · 속력(거리 ÷ 시간)', true) +
        '</div>' +
        '<div class="s61-next61">🔗 <b>중1 예고</b> — 비율을 문자로 쓰면 비례상수 k, 정비례 y = ax, 일차방정식 활용으로 이어져요!</div>' +
        '<div class="s61-warn">🚨 시험 전 체크: 기준량 찾기 → 비교하는 양 ÷ 기준량 → × 100!</div>' +
        u4Alt('x4', 0, '처음부터 다시 보기 →');
      root.innerHTML = '<div class="cc-title"><span class="badge">4단원 개념 ⑭</span> 4단원 정리 — 비 · 비율 · 백분율 한눈에!</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x4c14]').forEach(function (b2) { b2.addEventListener('click', function () { S61.sb.x4c14.ri = Number(b2.getAttribute('data-x4c14')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      u4WireAlt(root);
    }
    paint();
  }

  /* ============================================================
     6-1 인터랙티브 개념 카드 — 5단원 여러 가지 그래프 (5장, v5.9.3)
     스트라이크(존 안) / 볼(존 밖) 통일
     ============================================================ */

  /* 스트라이크 존 네모 그림 — 안쪽 주황 = 스트라이크, 바깥 파랑 = 볼 */
  function x5ZoneSVG() {
    var s = '<svg class="r4-svg s52-svg u5c1-zone" viewBox="0 0 110 132" role="img" aria-label="스트라이크 존 — 안쪽 주황 = 스트라이크, 바깥 파랑 = 볼">';
    s += '<rect x="4" y="4" width="102" height="124" rx="12" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/>';
    s += '<text x="55" y="21" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">존 밖 = 볼</text>';
    s += '<rect x="29" y="30" width="52" height="76" rx="5" fill="#fb923c" stroke="#c2410c" stroke-width="2.5"/>';
    for (var i = 1; i < 3; i++) {
      s += '<line x1="' + (29 + 52 * i / 3).toFixed(1) + '" y1="30" x2="' + (29 + 52 * i / 3).toFixed(1) + '" y2="106" stroke="#fdba74" stroke-width="1.2"/>';
      s += '<line x1="29" y1="' + (30 + 76 * i / 3).toFixed(1) + '" x2="81" y2="' + (30 + 76 * i / 3).toFixed(1) + '" stroke="#fdba74" stroke-width="1.2"/>';
    }
    s += '<text x="55" y="66" text-anchor="middle" font-size="10.5" font-weight="900" fill="#fff">스트라이크</text>';
    s += '<text x="55" y="80" text-anchor="middle" font-size="10.5" font-weight="900" fill="#fff">존 안</text>';
    return s + '</svg>';
  }

  /* ---------- 5단원 개념 ① : 막대그래프 → 띠그래프가 필요한 이유 ---------- */
  function cardX5c1(root) {
    if (!S61.sb.x5c1) S61.sb.x5c1 = { tab: 0 };
    function paint() {
      var tab = S61.sb.x5c1.tab;
      var left;
      if (tab === 0) {
        left = '<div class="viz-box s61-viz">' +
          '<div class="u5c1-top">' + x5ZoneSVG() +
            '<div class="u5-bars u5c1-bars">' +
              '<div class="u5-bcol"><div class="u5-bwrap"><div class="u5-bar a" style="height:67%"><b>60개</b></div></div><span>A팀<br>전체 100구</span></div>' +
              '<div class="u5-bcol"><div class="u5-bwrap"><div class="u5-bar b" style="height:100%"><b>90개</b></div></div><span>B팀<br>전체 200구</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="s61-bcap" style="text-align:center">개수만 보면 90 &gt; 60 → B팀이 더 많은 것 같죠?</div></div>';
      } else {
        left = '<div class="viz-box s61-viz">' +
          '<div class="u5c1-top">' + x5ZoneSVG() +
            '<div class="u5c1-bands">' +
              '<div class="u5-bandrow"><span class="u5-bandlab">A팀 100구</span>' + x5BandSVG(x5Parts([['스트라이크', 60], ['볼', 40]])) + '</div>' +
              '<div class="u5-bandrow"><span class="u5-bandlab">B팀 200구</span>' + x5BandSVG(x5Parts([['스트라이크', 45], ['볼', 55]])) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="s61-bcap" style="text-align:center">전체를 100%로 맞추면 A팀 스트라이크 60% &gt; B팀 스트라이크 45%!</div></div>';
      }
      var right = '<div class="s61-ctlrow"><span class="s61-clab">그래프 종류 바꿔 보기</span>' +
          '<button type="button" class="s61-btn' + (tab === 0 ? ' pri' : '') + '" data-x5c1="0">막대그래프 (개수)</button>' +
          '<button type="button" class="s61-btn' + (tab === 1 ? ' pri' : '') + '" data-x5c1="1">띠그래프 (비율)</button>' +
        '</div>' +
        (tab === 0
          ? '<div class="s61-why">💡 막대그래프는 <b>개수</b>를 보여 줘요. 그런데 A팀과 B팀은 <b>전체 투구 수가 달라요</b> (100구 vs 200구)!<br>스트라이크 = 존 안에 들어간 공 · 볼 = 존 밖으로 빠진 공</div>' +
            '<div class="s61-warn">🚨 전체가 다르면 개수만으로 “누가 스트라이크를 더 많이 던졌나?”를 비교할 수 없어요.</div>'
          : '<div class="s61-why">💡 띠그래프는 <b>전체를 100%</b>로 맞춰 <b>비율</b>을 보여 줘요. 전체가 달라도 공정하게 비교!</div>' +
            '<div class="s61-keybox">💡 <b>스트라이크 비율이 더 높은 건 A팀!</b> (개수는 B팀이 90개로 많지만!)<br>A팀 스트라이크 60% &gt; B팀 스트라이크 45% — 스트라이크율 = 스트라이크 ÷ 전체 투구 수 (존 안에 들어간 비율)</div>') +
        '<div class="s61-next61">➡️ 다음: 띠그래프를 직접 조작해 보기</div>';
      root.innerHTML = '<div class="cc-title"><span class="badge">5단원 개념 ①</span> 왜 비율그래프가 필요할까? — 막대 vs 띠</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x5c1]').forEach(function (b) { b.addEventListener('click', function () { S61.sb.x5c1.tab = Number(b.getAttribute('data-x5c1')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 5단원 개념 ② : 띠그래프 (합 100% 인터랙티브 · 100구 스트라이크/볼) ---------- */
  function cardX5c2(root) {
    if (!S61.sb.x5c2) S61.sb.x5c2 = { d: 60 };
    function paint() {
      var d = S61.sb.x5c2.d, b = 100 - d;
      var parts = x5Parts([['스트라이크', d], ['볼', b]]);
      var left = '<div class="viz-box s61-viz">' + x5BandSVG(parts) +
          '<div class="s61-big" style="font-size:19px">스트라이크 ' + d + '% <b>+</b> 볼 ' + b + '% <b>=</b> 100%</div>' +
          '<div class="s61-bcap" style="text-align:center">띠의 길이는 백분율만큼! 스트라이크 = 존 안 · 볼 = 존 밖</div>' +
        '</div>';
      var right =
        '<div class="s61-qline">투수가 6회까지 <b>100구</b>를 던졌어요.<br>스트라이크가 ' + d + '개면 볼은 ' + b + '개!</div>' +
        '<div class="s61-big" style="font-size:19px">스트라이크 : 볼 = ' + d + ' : ' + b + '</div>' +
        '<div class="s61-keybox">💡 띠그래프는 <b>전체를 100%</b>로 정하고, 항목의 백분율만큼 <b>띠의 길이</b>를 나눈 그래프예요.<br>전체 100구라서 개수가 그대로 % — 스트라이크 ' + d + '개 = ' + d + '%!</div>' +
        '<div class="s61-warn">🚨 띠그래프의 합은 언제나 100%! 0%나 100%가 되면 한 항목뿐이에요.</div>' +
        '<div class="s61-btnrow">' +
          '<button type="button" class="s61-btn" data-x5c2="-" ' + (d <= 0 ? 'disabled' : '') + '>◀ 스트라이크 5% 줄이기</button>' +
          '<button type="button" class="s61-btn pri" data-x5c2="+" ' + (d >= 100 ? 'disabled' : '') + '>스트라이크 5% 늘리기 ▶</button>' +
        '</div>' +
        u4Alt('x4', 6, '아직 헷갈려? 4단원 100칸 모눈(전체 = 100%)으로 보기 →');
      root.innerHTML = '<div class="cc-title"><span class="badge">5단원 개념 ②</span> 띠그래프 — 전체 100%를 띠의 길이로!</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x5c2]').forEach(function (bt) { bt.addEventListener('click', function () { var dd = bt.getAttribute('data-x5c2') === '+' ? 5 : -5; var nd = Math.max(0, Math.min(100, S61.sb.x5c2.d + dd)); if (nd !== S61.sb.x5c2.d) { S61.sb.x5c2.d = nd; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      u4WireAlt(root);
    }
    paint();
  }

  /* ---------- 5단원 개념 ③ : 원그래프 (360° / 100% · 1% = 3.6°) ---------- */
  function cardX5c3(root) {
    if (!S61.sb.x5c3) S61.sb.x5c3 = { P: 25 };
    var PS = [10, 25, 50, 75];
    function paint() {
      var P = S61.sb.x5c3.P, ang = Math.round(P * 3.6 * 10) / 10;
      var parts = [{ label: '이 항목', pct: P, color: x5C[0] }, { label: '나머지', pct: 100 - P, color: x5C[1] }];
      var left = '<div class="viz-box s61-viz">' + x5CircleSVG(parts) +
          '<div class="s61-bcap" style="text-align:center">중심각은 ' + ang + '° — 원 전체 360°의 ' + P + '%!</div>' +
        '</div>';
      var right =
        '<div class="s61-big" style="font-size:20px">1% = <b>3.6°</b> (360° ÷ 100)</div>' +
        '<div class="s61-big" style="font-size:21px">' + P + '% → ' + P + ' × 3.6° = <b>' + ang + '°</b></div>' +
        '<div class="s61-keybox">💡 원그래프는 전체를 <b>360°인 원</b>으로 보고, 항목의 백분율만큼 <b>중심각</b>을 나눠요.<br>10% = 36°, 25% = 90°, 50% = 180°!</div>' +
        '<div class="s61-ctlrow"><span class="s61-clab">백분율 골라 보기</span>' + PS.map(function (p) { return '<button type="button" class="s61-btn' + (p === P ? ' pri' : '') + '" data-x5c3="' + p + '">' + p + '%</button>'; }).join('') + '</div>' +
        u4Alt('x5', 1, '아직 헷갈려? 띠그래프(길이로 보기) →');
      root.innerHTML = '<div class="cc-title"><span class="badge">5단원 개념 ③</span> 원그래프 — 360° · 100%, 1% = 3.6°</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x5c3]').forEach(function (b) { b.addEventListener('click', function () { S61.sb.x5c3.P = Number(b.getAttribute('data-x5c3')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      u4WireAlt(root);
    }
    paint();
  }

  /* ---------- 5단원 개념 ④ : 띠그래프 ↔ 원그래프 비교 & 해석 퀴즈 ---------- */
  function cardX5c4(root) {
    var parts = x5Parts([['스트라이크', 50], ['볼', 30], ['기타', 20]]);
    if (!S61.sb.x5c4) S61.sb.x5c4 = { pick: -1 };
    var OPTS = ['스트라이크 · 50%', '볼 · 30%', '기타 · 20%', '모두 같다'];
    function paint() {
      var st = S61.sb.x5c4;
      var left = '<div class="viz-box s61-viz"><div class="s61-duo s61-duo-pair">' +
          '<div class="s61-duo-item"><span class="s61-duo-cap">📊 띠그래프</span>' + x5BandSVG(parts) + '</div>' +
          '<div class="s61-duo-item"><span class="s61-duo-cap">🥧 원그래프</span>' + x5CircleSVG(parts) + '</div>' +
        '</div>' +
        '<div class="s61-bcap" style="text-align:center">같은 자료를 띠그래프와 원그래프로! 합 = 50% + 30% + 20% = 100%</div></div>';
      var opts = OPTS.map(function (o, i) {
        var cls = '';
        if (st.pick >= 0) { if (i === 0) cls = ' right'; else if (i === st.pick) cls = ' wrong'; }
        return '<button type="button" class="u5-qopt' + cls + '" data-x5c4="' + i + '"' + (st.pick >= 0 ? ' disabled' : '') + '>' + o + '</button>';
      }).join('');
      var fb = st.pick < 0 ? '<div class="s61-fb">가장 큰 항목을 찾아 눌러 보세요!</div>'
        : (st.pick === 0 ? '<div class="s61-fb">✅ 정답! 가장 큰 항목은 스트라이크 50%!</div>' : '<div class="s61-fb bad">❌ 아쉬워요! 가장 큰 항목은 스트라이크 50%예요.</div>');
      var right =
        '<div class="s61-qline">두 그래프에서 <b>가장 큰 항목</b>은 무엇이고 몇 %일까?</div>' +
        '<div class="u5-qopts">' + opts + '</div>' + fb +
        (st.pick === 0 ? '<div class="s61-keybox">💡 가장 큰 항목 50%는 가장 작은 항목 20%의 <b>50 ÷ 20 = 2.5배</b>!</div>' : '') +
        '<div class="s61-why">💡 띠그래프는 길이로, 원그래프는 넓이(중심각)로 백분율을 보여 줘요. 읽는 법은 똑같아요!</div>' +
        '<div class="s61-warn">🚨 그래프 모양만 다를 뿐, 항목의 백분율은 서로 같아요!</div>' +
        u4Alt('x5', 2, '아직 헷갈려? 원그래프 기본으로 보기 →');
      root.innerHTML = '<div class="cc-title"><span class="badge">5단원 개념 ④</span> 띠그래프 ↔ 원그래프 비교 &amp; 해석 퀴즈</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x5c4]').forEach(function (b) { b.addEventListener('click', function () { if (S61.sb.x5c4.pick >= 0) return; S61.sb.x5c4.pick = Number(b.getAttribute('data-x5c4')); try { if (S61.sb.x5c4.pick === 0) SFX.correct(); else SFX.wrong(); } catch (e) {} paint(); }); });
      u4WireAlt(root);
    }
    paint();
  }

  /* ---------- 5단원 개념 ⑤ : 실력굳히기 + 🔗 중1 예고 ---------- */
  function x5c5Gen() {
    var t = rnd(0, 3);
    if (t === 0) {
      var P = pick([5, 10, 15, 20, 25, 30, 40, 45, 60, 75]), ang = Math.round(P * 3.6 * 10) / 10;
      return { q: '원그래프에서 <b>' + P + '%</b>를 나타내는 중심각은?', ans: ang + '°', opts: [ang + '°', P + '°', (ang + 36) + '°', (Math.round(P * 36 * 10) / 10) + '°'], why: P + ' × 3.6° = ' + ang + '°' };
    }
    if (t === 1) {
      var A = pick([35, 40, 45, 50, 25]), B = pick([25, 20, 30, 15, 35]);
      if (A + B >= 100) { A = 40; B = 25; }
      var C = 100 - A - B;
      return { q: '띠그래프에서 스트라이크는 ' + A + '%, 볼은 ' + B + '%일 때 나머지 항목은?', ans: C + '%', opts: [C + '%', (A + B) + '%', (100 - A) + '%', (C + 10) + '%'], why: '100 − ' + A + ' − ' + B + ' = ' + C + '%' };
    }
    if (t === 2) {
      var P2 = pick([10, 20, 25, 30, 40, 50, 15]), a2 = Math.round(P2 * 3.6 * 10) / 10;
      return { q: '원그래프에서 중심각이 <b>' + a2 + '°</b>인 항목은 몇 %?', ans: P2 + '%', opts: [P2 + '%', a2 + '%', (100 - P2) + '%', (P2 * 10) + '%'], why: a2 + ' ÷ 3.6 = ' + P2 + ' → ' + P2 + '%' };
    }
    var T = pick([100, 200, 400, 50]), P3 = pick([10, 20, 25, 30, 40, 50]);
    var n = T * P3 / 100;
    return { q: '전체 <b>' + T + '명</b> 중 <b>' + P3 + '%</b>에 해당하는 사람은?', ans: comma(n) + '명', opts: [comma(n) + '명', P3 + '명', comma(T - n) + '명', comma(n * 10) + '명'], why: T + ' × ' + P3 + '/100 = ' + n + '명' };
  }
  function cardX5c5(root) {
    if (!S61.sb.x5c5) { var g = x5c5Gen(); S61.sb.x5c5 = { q: g, pick: -1, ord: null }; }
    function paint() {
      var st = S61.sb.x5c5, q = st.q;
      if (!st.ord) { /* 섞기 */
        var idxs = shuf([0, 1, 2, 3]); st.ord = idxs; st.ans = q.opts[0]; st.opts = st.ord.map(function (i) { return q.opts[i]; });
      }
      var opts = st.opts.map(function (o, i) {
        var cls = '';
        if (st.pick >= 0) { if (o === q.ans) cls = ' right'; else if (i === st.pick) cls = ' wrong'; }
        return '<button type="button" class="u5-qopt' + cls + '" data-x5c5="' + i + '"' + (st.pick >= 0 ? ' disabled' : '') + '>' + o + '</button>';
      }).join('');
      var ok = st.pick >= 0 && st.opts[st.pick] === q.ans;
      var right =
        '<div class="s61-qline">' + q.q + '</div>' +
        '<div class="u5-qopts">' + opts + '</div>' +
        (st.pick < 0 ? '<div class="s61-fb">답을 골라 보세요!</div>' : (ok ? '<div class="s61-fb">✅ 정답! ' + q.why + '</div>' : '<div class="s61-fb bad">❌ 아쉬워요! 정답은 ' + q.ans + ' — ' + q.why + '</div>')) +
        '<div class="s61-btnrow"><button type="button" class="s61-btn pri" data-x5c5-new="1">새 문제 ↻</button></div>' +
        '<div class="s61-next61">🔗 <b>중1 예고</b> — 중1에서는 <b>상대도수</b>와 <b>히스토그램</b>으로 이어져요!</div>' +
        u4Alt('x5', 0, '처음부터 다시 보기 →');
      var left = '<div class="viz-box s61-viz">' + x5CircleSVG(x5Parts([['스트라이크', 50], ['볼', 30], ['기타', 20]])) +
        '<div class="s61-bcap" style="text-align:center">그래프를 읽어 문제를 풀어 보세요!</div></div>';
      root.innerHTML = '<div class="cc-title"><span class="badge">5단원 개념 ⑤</span> 실력굳히기 + 🔗 중1 예고</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x5c5]').forEach(function (b) { b.addEventListener('click', function () { if (S61.sb.x5c5.pick >= 0) return; S61.sb.x5c5.pick = Number(b.getAttribute('data-x5c5')); try { if (S61.sb.x5c5.opts[S61.sb.x5c5.pick] === S61.sb.x5c5.q.ans) SFX.correct(); else SFX.wrong(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-x5c5-new]').forEach(function (b) { b.addEventListener('click', function () { S61.sb.x5c5 = { q: x5c5Gen(), pick: -1, ord: null }; try { SFX.swoosh(); } catch (e) {} paint(); }); });
      u4WireAlt(root);
    }
    paint();
  }

  /* ============================================================
     6-1 인터랙티브 개념 카드 — 6단원 직육면체의 부피와 겉넓이 (5장, v5.9.3)
     진짜 아이소메트릭 3D 쌓기나무(3면 음영 + 화가 알고리즘) · 3색 모서리 강조
     ============================================================ */

  /* 쌓기나무 진짜 아이소메트릭 3D — ① 1개 ② 한 줄 4개 ③ 한 층 12개 ④ 3층 36개 */
  function u6IsoStackSVG(a, b, c, step) {
    var W = 340, H = 232;
    var aria = '1cm³ 쌓기나무 ' + (step === 0 ? '1개' : step === 1 ? '한 줄 ' + a + '개' : step === 2 ? '한 층 ' + (a * b) + '개' : c + '층 ' + (a * b * c) + '개');
    var s = '<svg class="r4-svg s52-svg u6-shape" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + aria + '">';
    if (step === 0) {
      var g0 = isoCubeStack(1, 1, 1, { u: 62, W: W, H: H, topPad: 30 });
      s += g0.s;
      var P0 = g0.P;
      var mGx = P0(0.5, 1, 0), mSx = P0(1, 0.5, 0), mHx = P0(1, 0, 0.5);
      s += '<line x1="' + P0(0, 1, 0)[0].toFixed(1) + '" y1="' + P0(0, 1, 0)[1].toFixed(1) + '" x2="' + P0(1, 1, 0)[0].toFixed(1) + '" y2="' + P0(1, 1, 0)[1].toFixed(1) + '" stroke="#1d4ed8" stroke-width="4" stroke-linecap="round"/>';
      s += '<line x1="' + P0(1, 1, 0)[0].toFixed(1) + '" y1="' + P0(1, 1, 0)[1].toFixed(1) + '" x2="' + P0(1, 0, 0)[0].toFixed(1) + '" y2="' + P0(1, 0, 0)[1].toFixed(1) + '" stroke="#c2410c" stroke-width="4" stroke-linecap="round"/>';
      s += '<line x1="' + P0(1, 0, 0)[0].toFixed(1) + '" y1="' + P0(1, 0, 0)[1].toFixed(1) + '" x2="' + P0(1, 0, 1)[0].toFixed(1) + '" y2="' + P0(1, 0, 1)[1].toFixed(1) + '" stroke="#15803d" stroke-width="4" stroke-linecap="round"/>';
      s += '<text x="' + (mGx[0] - 8).toFixed(1) + '" y="' + (mGx[1] + 24).toFixed(1) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#1d4ed8">가로 1 cm</text>';
      s += '<text x="' + (mSx[0] + 8).toFixed(1) + '" y="' + (mSx[1] + 24).toFixed(1) + '" text-anchor="start" font-size="13" font-weight="900" fill="#c2410c">세로 1 cm</text>';
      s += '<text x="' + (mHx[0] + 8).toFixed(1) + '" y="' + (mHx[1] + 5).toFixed(1) + '" text-anchor="start" font-size="13" font-weight="900" fill="#15803d">높이 1 cm</text>';
      s += '<text x="' + (W / 2) + '" y="204" text-anchor="middle" font-size="16" font-weight="900" fill="#c2410c">1 cm³ (한 모서리 1 cm)</text>';
    } else {
      var u = step === 1 ? 42 : step === 2 ? 32 : 23;
      var bb = step === 1 ? 1 : b, cc = step === 3 ? c : 1;
      var g = isoCubeStack(a, bb, cc, { u: u, W: W, H: H, topPad: 34 });
      s += g.s;
      var topTxt = step === 1 ? '한 줄에 ' + a + '개 → ' + a + ' cm³' : step === 2 ? '한 층: ' + a + ' × ' + b + ' = ' + (a * b) + '개' : c + '층: ' + (a * b) + ' × ' + c + ' = ' + (a * b * c) + '개 = ' + (a * b * c) + ' cm³';
      s += '<text x="' + (W / 2) + '" y="22" text-anchor="middle" font-size="14" font-weight="900" fill="#1e3a8a">' + topTxt + '</text>';
      var dimTxt = step === 1 ? '가로 4 cm' : step === 2 ? '가로 4 cm · 세로 3 cm' : '가로 4 cm · 세로 3 cm · 높이 3 cm';
      s += '<text x="' + (W / 2) + '" y="214" text-anchor="middle" font-size="12.5" font-weight="800" fill="#64748b">' + dimTxt + '</text>';
    }
    return s + '</svg>';
  }

  /* 1 m³ — ① 1D 길이(눈금) ② 2D 입체 바닥면 ③ 3D 정육면체(3면 음영) */
  function u6M3SVG(step) {
    var W = 340, H = 232;
    var aria = step === 0 ? '1 m = 100 cm 길이 눈금' : step === 1 ? '100 cm × 100 cm = 10,000 cm² 바닥면' : '1 m³ 정육면체 — 100 × 100 × 100 = 1,000,000 cm³';
    var s = '<svg class="r4-svg s52-svg u6-shape" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + aria + '">';
    if (step === 0) {
      var x0 = 30, x1 = 310, y = 100, i;
      s += '<line x1="' + x0 + '" y1="' + y + '" x2="' + x1 + '" y2="' + y + '" stroke="#1e3a8a" stroke-width="3.5" stroke-linecap="round"/>';
      for (i = 0; i <= 100; i++) {
        var xx = x0 + (x1 - x0) * i / 100, big = (i % 10 === 0);
        s += '<line x1="' + xx.toFixed(1) + '" y1="' + (big ? y - 14 : y - 7) + '" x2="' + xx.toFixed(1) + '" y2="' + (y + 9) + '" stroke="#1e3a8a" stroke-width="' + (big ? 2 : 0.9) + '"/>';
      }
      s += '<text x="' + W / 2 + '" y="144" text-anchor="middle" font-size="15" font-weight="900" fill="#1e3a8a">1 m = 100 cm (100칸)</text>';
      s += '<text x="' + W / 2 + '" y="168" text-anchor="middle" font-size="13" font-weight="800" fill="#64748b">길이는 100배!</text>';
    } else if (step === 1) {
      var u1 = 116, c30 = u1 * 0.8660254, s30 = u1 * 0.5, ox = 170, oy = 42;
      function P1(a2, b2) { return [ox + (a2 - b2) * c30, oy + (a2 + b2) * s30]; }
      function pp(p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }
      s += '<polygon points="' + pp(P1(0, 0)) + ' ' + pp(P1(1, 0)) + ' ' + pp(P1(1, 1)) + ' ' + pp(P1(0, 1)) + '" fill="#dbeafe" stroke="#1e3a8a" stroke-width="2.5" stroke-linejoin="round"/>';
      for (var t = 1; t < 10; t++) {
        s += '<line x1="' + P1(t / 10, 0)[0].toFixed(1) + '" y1="' + P1(t / 10, 0)[1].toFixed(1) + '" x2="' + P1(t / 10, 1)[0].toFixed(1) + '" y2="' + P1(t / 10, 1)[1].toFixed(1) + '" stroke="#93c5fd" stroke-width="0.8"/>';
        s += '<line x1="' + P1(0, t / 10)[0].toFixed(1) + '" y1="' + P1(0, t / 10)[1].toFixed(1) + '" x2="' + P1(1, t / 10)[0].toFixed(1) + '" y2="' + P1(1, t / 10)[1].toFixed(1) + '" stroke="#93c5fd" stroke-width="0.8"/>';
      }
      s += '<rect x="92" y="74" width="156" height="46" rx="10" fill="#fff" fill-opacity="0.86"/>';
      s += '<text x="170" y="94" text-anchor="middle" font-size="13" font-weight="900" fill="#1e3a8a">100칸 × 100칸</text>';
      s += '<text x="170" y="113" text-anchor="middle" font-size="14" font-weight="900" fill="#c2410c">= 10,000 cm²</text>';
      s += '<text x="112" y="184" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1d4ed8">가로 100 cm</text>';
      s += '<text x="244" y="184" text-anchor="middle" font-size="12.5" font-weight="900" fill="#c2410c">세로 100 cm</text>';
      s += '<text x="170" y="214" text-anchor="middle" font-size="13" font-weight="900" fill="#1e3a8a">한 층 = 100 × 100 = 10,000 cm²</text>';
    } else {
      var g = isoCubeStack(1, 1, 1, { u: 72, W: W, H: H, topPad: 22 });
      s += g.s;
      var P = g.P;
      var gl = P(0.5, 1, 0), sl = P(1, 0.5, 0), hl = P(0, 1, 0.5);
      s += '<text x="' + (gl[0] - 6).toFixed(1) + '" y="' + (gl[1] + 22).toFixed(1) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1d4ed8">가로 1 m</text>';
      s += '<text x="' + (gl[0] - 6).toFixed(1) + '" y="' + (gl[1] + 38).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1d4ed8">(100 cm)</text>';
      s += '<text x="' + (sl[0] + 6).toFixed(1) + '" y="' + (sl[1] + 22).toFixed(1) + '" text-anchor="middle" font-size="11.5" font-weight="900" fill="#c2410c">세로 1 m</text>';
      s += '<text x="' + (sl[0] + 6).toFixed(1) + '" y="' + (sl[1] + 38).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#c2410c">(100 cm)</text>';
      s += '<text x="' + (P(0, 1, 0)[0] - 8).toFixed(1) + '" y="' + (hl[1] - 6).toFixed(1) + '" text-anchor="end" font-size="11.5" font-weight="900" fill="#15803d">높이 1 m</text>';
      s += '<text x="' + (P(0, 1, 0)[0] - 8).toFixed(1) + '" y="' + (hl[1] + 10).toFixed(1) + '" text-anchor="end" font-size="10.5" font-weight="800" fill="#15803d">(100 cm)</text>';
      s += '<text x="' + (W / 2) + '" y="212" text-anchor="middle" font-size="13.5" font-weight="900" fill="#15803d">100 × 100 × 100 = 1,000,000 cm³</text>';
    }
    return s + '</svg>';
  }

  /* 색 동기화 3D 겨냥도 — 가로 a, 세로 b, 높이 c (3색 모서리 강조 · 세로 라벨을 비스듬한 모서리 옆에 · v5.9.3) */
  function u6ColorBoxSVG(a, b, c, hl) {
    var k = Math.min(140 / a, 92 / c, 60 / (b * 0.4));
    var W = a * k, D = b * k * 0.4, Hh = c * k, dy = D * 0.55;
    if (W + D > 190) { var f = 190 / (W + D); k *= f; W = a * k; D = b * k * 0.4; Hh = c * k; dy = D * 0.55; }
    var x0 = Math.max(42, 129 - (W + D) / 2), y0 = 30 + dy;
    if (y0 + Hh > 140) { var f2 = (140 - y0) / Hh; k *= f2; W = a * k; D = b * k * 0.4; Hh = c * k; dy = D * 0.55; }
    x0 = Math.max(42, 129 - (W + D) / 2);
    function P(x, y) { return x.toFixed(1) + ',' + y.toFixed(1); }
    function col(pair, strong) {
      var m = { ab: ['#fb923c', '#fdba74'], bc: ['#60a5fa', '#bfdbfe'], ca: ['#34d399', '#a7f3d0'] };
      if (!hl || hl === 'all') return strong ? m[pair][0] : m[pair][1];
      return hl === pair ? m[pair][0] : '#f1f5f9';
    }
    function stro(pair) { return (!hl || hl === 'all' || hl === pair) ? { ab: '#9a3412', bc: '#1d4ed8', ca: '#15803d' }[pair] : '#cbd5e1'; }
    var s = '<svg class="r4-svg s52-svg u6-shape" viewBox="-16 0 290 160" role="img" aria-label="가로 ' + a + ' 세로 ' + b + ' 높이 ' + c + ' 직육면체 겉넓이">';
    s += '<polygon points="' + P(x0, y0) + ' ' + P(x0 + W, y0) + ' ' + P(x0 + W + D, y0 - dy) + ' ' + P(x0 + D, y0 - dy) + '" fill="' + col('ab', hl === 'ab') + '" stroke="' + stro('ab') + '" stroke-width="2.2" stroke-linejoin="round"/>';
    s += '<rect x="' + x0.toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + W.toFixed(1) + '" height="' + Hh.toFixed(1) + '" fill="' + col('ca', hl === 'ca') + '" stroke="' + stro('ca') + '" stroke-width="2.2"/>';
    s += '<polygon points="' + P(x0 + W, y0) + ' ' + P(x0 + W + D, y0 - dy) + ' ' + P(x0 + W + D, y0 - dy + Hh) + ' ' + P(x0 + W, y0 + Hh) + '" fill="' + col('bc', hl === 'bc') + '" stroke="' + stro('bc') + '" stroke-width="2.2" stroke-linejoin="round"/>';
    /* 3색 굵은 모서리 — 가로 파랑 · 세로 주황 · 높이 초록 */
    s += '<line x1="' + x0.toFixed(1) + '" y1="' + (y0 + Hh).toFixed(1) + '" x2="' + (x0 + W).toFixed(1) + '" y2="' + (y0 + Hh).toFixed(1) + '" stroke="#1d4ed8" stroke-width="3.8" stroke-linecap="round"/>';
    s += '<line x1="' + (x0 + W).toFixed(1) + '" y1="' + (y0 + Hh).toFixed(1) + '" x2="' + (x0 + W + D).toFixed(1) + '" y2="' + (y0 - dy + Hh).toFixed(1) + '" stroke="#c2410c" stroke-width="3.8" stroke-linecap="round"/>';
    s += '<line x1="' + (x0 + W).toFixed(1) + '" y1="' + y0.toFixed(1) + '" x2="' + (x0 + W + D).toFixed(1) + '" y2="' + (y0 - dy).toFixed(1) + '" stroke="#c2410c" stroke-width="3" stroke-linecap="round"/>';
    s += '<line x1="' + x0.toFixed(1) + '" y1="' + y0.toFixed(1) + '" x2="' + x0.toFixed(1) + '" y2="' + (y0 + Hh).toFixed(1) + '" stroke="#15803d" stroke-width="3.8" stroke-linecap="round"/>';
    /* 짧은 연결선 */
    s += '<line x1="' + (x0 + W / 2).toFixed(1) + '" y1="' + (y0 + Hh).toFixed(1) + '" x2="' + (x0 + W / 2).toFixed(1) + '" y2="' + (y0 + Hh + 9).toFixed(1) + '" stroke="#1d4ed8" stroke-width="1.6"/>';
    s += '<line x1="' + (x0 - 2).toFixed(1) + '" y1="' + (y0 + Hh / 2).toFixed(1) + '" x2="' + (x0 - 8).toFixed(1) + '" y2="' + (y0 + Hh / 2).toFixed(1) + '" stroke="#15803d" stroke-width="1.6"/>';
    s += '<line x1="' + (x0 + W + D / 2).toFixed(1) + '" y1="' + (y0 + Hh - dy / 2).toFixed(1) + '" x2="' + (x0 + W + D + 4).toFixed(1) + '" y2="' + (y0 + Hh - dy / 2 + 3).toFixed(1) + '" stroke="#c2410c" stroke-width="1.6"/>';
    /* 라벨 — 자기 모서리 바로 옆 */
    s += '<text x="' + (x0 + W / 2).toFixed(1) + '" y="' + (y0 + Hh + 16).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#1d4ed8">가로 ' + a + '</text>';
    s += '<text x="' + (x0 - 10).toFixed(1) + '" y="' + (y0 + Hh / 2 + 4).toFixed(1) + '" text-anchor="end" font-size="12" font-weight="900" fill="#15803d">높이 ' + c + '</text>';
    s += '<text x="' + (x0 + W + D + 6).toFixed(1) + '" y="' + (y0 + Hh - dy / 2 + 7).toFixed(1) + '" text-anchor="start" font-size="12" font-weight="900" fill="#c2410c">세로 ' + b + '</text></svg>';
    return s;
  }
  /* 색 동기화 전개도 — 직사각형 4개 + 위·아래 밑면 2개 */
  function u6ColorNetSVG(a, b, c, hl) {
    var k = Math.min(210 / (2 * (a + b)), 132 / (c + 2 * b));
    var wa = a * k, wb = b * k, h = c * k, db = b * k;
    var x0 = 10, yTop = 12, yRow = yTop + db, tw = 2 * (wa + wb), Wv = 240, Hv = 160;
    var ox = (Wv - tw) / 2;
    function col(pair, strong) {
      var m = { ab: ['#fb923c', '#fdba74'], bc: ['#60a5fa', '#bfdbfe'], ca: ['#34d399', '#a7f3d0'] };
      if (!hl || hl === 'all') return strong ? m[pair][0] : m[pair][1];
      return hl === pair ? m[pair][0] : '#f1f5f9';
    }
    function stro(pair) { return (!hl || hl === 'all' || hl === pair) ? { ab: '#9a3412', bc: '#1d4ed8', ca: '#15803d' }[pair] : '#cbd5e1'; }
    var s = '<svg class="r4-svg s52-svg u6-shape" viewBox="0 0 ' + Wv + ' ' + Hv + '" role="img" aria-label="직육면체 전개도 겉넓이">';
    /* 위·아래 밑면 (가로×세로) */
    s += '<rect x="' + ox.toFixed(1) + '" y="' + yTop + '" width="' + wa.toFixed(1) + '" height="' + db.toFixed(1) + '" fill="' + col('ab', hl === 'ab') + '" stroke="' + stro('ab') + '" stroke-width="2.2"/>';
    s += '<rect x="' + ox.toFixed(1) + '" y="' + (yRow + h).toFixed(1) + '" width="' + wa.toFixed(1) + '" height="' + db.toFixed(1) + '" fill="' + col('ab', hl === 'ab') + '" stroke="' + stro('ab') + '" stroke-width="2.2"/>';
    /* 옆면 4개: 앞(높이×가로, ca) · 오른쪽(세로×높이, bc) · 뒤(ca) · 왼쪽(bc) */
    var xs = ox, order = ['ca', 'bc', 'ca', 'bc'], wds = [wa, wb, wa, wb];
    for (var i = 0; i < 4; i++) {
      s += '<rect x="' + xs.toFixed(1) + '" y="' + yRow.toFixed(1) + '" width="' + wds[i].toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + col(order[i], hl === order[i]) + '" stroke="' + stro(order[i]) + '" stroke-width="2.2"/>';
      xs += wds[i];
    }
    var fsN = Math.max(8, Math.min(11, wb * 0.2));
    s += '<text x="' + (ox + wa / 2).toFixed(1) + '" y="' + (yTop + db / 2 + 4).toFixed(1) + '" text-anchor="middle" font-size="' + (fsN + 1) + '" font-weight="900" fill="#7c2d12">가로×세로</text>';
    s += '<text x="' + (ox + wa + wb / 2).toFixed(1) + '" y="' + (yRow + h / 2 + 4).toFixed(1) + '" text-anchor="middle" font-size="' + fsN + '" font-weight="900" fill="#1e3a8a">세로×높이</text>';
    s += '<text x="' + (ox + wa / 2).toFixed(1) + '" y="' + (yRow + h / 2 + 4).toFixed(1) + '" text-anchor="middle" font-size="' + fsN + '" font-weight="900" fill="#14532d">높이×가로</text>';
    return s + '</svg>';
  }

  /* ---------- 6단원 개념 ① : 부피의 뜻 & 1 cm³ 쌓기나무 (진짜 3D, v5.9.3) ---------- */
  function cardX6c1(root) {
    if (!S61.sb.x6c1) S61.sb.x6c1 = { step: 0 };
    var a = 4, b = 3, c = 3;
    function paint() {
      var st = S61.sb.x6c1.step;
      var left = '<div class="viz-box s61-viz">' + u6IsoStackSVG(a, b, c, st) +
          '<div class="s61-bcap" style="text-align:center">' + (st === 0 ? '한 모서리 1 cm인 정육면체 하나 = <b>1 cm³</b>' : st === 1 ? '가로로 ' + a + '개 → ' + a + ' cm³' : st === 2 ? '한 층: 가로 ' + a + ' × 세로 ' + b + ' = ' + (a * b) + '개' : '세로 ' + b + '줄, 높이 ' + c + '층 → ' + (a * b * c) + ' cm³!') + '</div>' +
        '</div>';
      var eq = st === 0 ? '1 × 1 × 1 = 1 cm³'
        : st === 1 ? '가로 ' + a + '개 = ' + a + ' cm³'
        : st === 2 ? a + ' × ' + b + ' = ' + (a * b) + '개'
        : a + ' × ' + b + ' × ' + c + ' = <b>' + (a * b * c) + ' cm³</b>';
      var right =
        '<div class="s61-steps">' +
          s61Step('①', '부피: 물체가 차지하는 <b>공간의 크기</b> — 1 cm³ 쌓기나무가 몇 개 들어가나!', st >= 0) +
          s61Step('②', '한 줄: 가로로 ' + a + '개', st >= 1) +
          s61Step('③', '한 층: 가로 ' + a + ' × 세로 ' + b + ' = ' + (a * b) + '개', st >= 2) +
          s61Step('④', '층수만큼 곱하기: ' + (a * b) + ' × ' + c + '층 = ' + (a * b * c) + '개', st >= 3) +
        '</div>' +
        '<div class="s61-big" style="font-size:19px">' + eq + '</div>' +
        '<div class="s61-keybox">💡 부피 = 가로 × 세로 × 높이! (한 층에 몇 개 × 몇 층)</div>' +
        '<div class="s61-btnrow">' +
          '<button type="button" class="s61-btn" data-x6c1="-" ' + (st <= 0 ? 'disabled' : '') + '>◀ 이전</button>' +
          '<button type="button" class="s61-btn pri" data-x6c1="+" ' + (st >= 3 ? 'disabled' : '') + '>다음 단계 ▶</button>' +
        '</div>';
      root.innerHTML = '<div class="cc-title"><span class="badge">6단원 개념 ①</span> 부피의 뜻 &amp; 1 cm³ 쌓기나무 — 차곡차곡 3겹!</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x6c1]').forEach(function (bt) { bt.addEventListener('click', function () { var d = bt.getAttribute('data-x6c1') === '+' ? 1 : -1; var ns = Math.max(0, Math.min(3, S61.sb.x6c1.step + d)); if (ns !== S61.sb.x6c1.step) { S61.sb.x6c1.step = ns; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
    }
    paint();
  }

  /* ---------- 6단원 개념 ② : 1 m³ = 1,000,000 cm³ (왜 100×100×100?) ---------- */
  function cardX6c2(root) {
    if (!S61.sb.x6c2) S61.sb.x6c2 = { step: 0 };
    function paint() {
      var st = S61.sb.x6c2.step;
      var left = '<div class="viz-box s61-viz">' + u6M3SVG(st) +
          '<div class="s61-bcap" style="text-align:center">' + (st === 0 ? '1 m = 100 cm → 길이는 100배 (한 번)' : st === 1 ? '한 층 = 100 × 100 = 10,000 cm² (두 번 곱)' : '100층 쌓기 → 100 × 100 × 100 = 1,000,000 cm³ (세 번 곱)!') + '</div>' +
        '</div>';
      var right =
        '<div class="s61-steps">' +
          s61Step('①', '길이: 1 m = <b>100 cm</b> (100배)', true) +
          s61Step('②', '넓이: 1 m² = 100 × 100 = <b>10,000 cm²</b>', st >= 1) +
          s61Step('③', '부피: 1 m³ = 100 × 100 × 100 = <b>1,000,000 cm³</b>', st >= 2) +
        '</div>' +
        '<div class="s61-big" style="font-size:19px">1 m³ = <b>1,000,000</b> cm³</div>' +
        '<div class="s61-warn">🚨 100이 아니에요! 가로·세로·높이 세 방향 모두 100배 → 100을 <b>세 번</b> 곱해요!</div>' +
        '<div class="s61-btnrow">' +
          '<button type="button" class="s61-btn" data-x6c2="-" ' + (st <= 0 ? 'disabled' : '') + '>◀ 이전</button>' +
          '<button type="button" class="s61-btn pri" data-x6c2="+" ' + (st >= 2 ? 'disabled' : '') + '>다음 단계 ▶</button>' +
        '</div>' +
        u4Alt('x6', 0, '아직 헷갈려? 개념① 1 cm³ 쌓기나무로 보기 →');
      root.innerHTML = '<div class="cc-title"><span class="badge">6단원 개념 ②</span> 1 m³ = 1,000,000 cm³ — 왜 100이 아니라 100×100×100?</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x6c2]').forEach(function (bt) { bt.addEventListener('click', function () { var d = bt.getAttribute('data-x6c2') === '+' ? 1 : -1; var ns = Math.max(0, Math.min(2, S61.sb.x6c2.step + d)); if (ns !== S61.sb.x6c2.step) { S61.sb.x6c2.step = ns; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      u4WireAlt(root);
    }
    paint();
  }

  /* ---------- 6단원 개념 ③ : 부피 공식 & 거꾸로 구하기 ---------- */
  function cardX6c3(root) {
    if (!S61.sb.x6c3) S61.sb.x6c3 = { tab: 0 };
    function paint() {
      var tab = S61.sb.x6c3.tab;
      var a = 5, b = 3, c = 4, cube = 4;
      var left, right;
      if (tab === 0) {
        left = '<div class="viz-box s61-viz">' + x6BoxSVG(a, b, c) +
          '<div class="s61-bcap" style="text-align:center">직육면체: 가로 ' + a + ' · 세로 ' + b + ' · 높이 ' + c + ' (cm)</div></div>';
        right = '<div class="s61-big" style="font-size:19px">부피 = 가로 × 세로 × 높이</div>' +
          '<div class="s61-big" style="font-size:20px">' + a + ' × ' + b + ' × ' + c + ' = <b>' + (a * b * c) + ' cm³</b></div>' +
          '<div class="s61-keybox">🔄 <b>거꾸로 구하기 (모르는 높이 찾기)</b>:<br>한 층(' + a + ' × ' + b + ' = ' + (a * b) + '개)씩 쌓아 ' + (a * b * c) + '개가 되려면 몇 층(? cm)일까?<br>→ ' + (a * b) + ' × ? = ' + (a * b * c) + ' → ' + (a * b * c) + ' ÷ ' + (a * b) + ' = ' + c + '층 (높이 ' + c + ' cm)!</div>' +
          '<div class="s61-warn">🚨 2 × (가로×세로 + 세로×높이 + 높이×가로)는 <b>겉넓이</b>예요!</div>';
      } else {
        left = '<div class="viz-box s61-viz">' + x6BoxSVG(cube, cube, cube) +
          '<div class="s61-bcap" style="text-align:center">정육면체: 한 모서리 ' + cube + ' cm (가로·세로·높이 모두 같아요!)</div></div>';
        right = '<div class="s61-big" style="font-size:19px">부피 = 한 모서리 × 한 모서리 × 한 모서리</div>' +
          '<div class="s61-big" style="font-size:20px">' + cube + ' × ' + cube + ' × ' + cube + ' = <b>' + (cube * cube * cube) + ' cm³</b></div>' +
          '<div class="s61-keybox">🔄 <b>거꾸로 구하기 (모르는 한 모서리 찾기)</b>:<br>부피가 ' + (cube * cube * cube) + ' cm³인 정육면체의 한 모서리는?<br>→ ? × ? × ? = ' + (cube * cube * cube) + ' → ' + cube + ' × ' + cube + ' × ' + cube + ' = ' + (cube * cube * cube) + ' → <b>' + cube + ' cm</b>! (같은 수를 세 번 곱해서 찾기)</div>' +
          '<div class="s61-warn">🚨 ' + (cube * cube * cube) + ' ÷ 3 = ' + Math.round(cube * cube * cube / 3 * 10) / 10 + '은 모서리가 아니에요!</div>';
      }
      right += '<div class="s61-ctlrow"><span class="s61-clab">도형 골라 보기</span>' +
          '<button type="button" class="s61-btn' + (tab === 0 ? ' pri' : '') + '" data-x6c3="0">직육면체</button>' +
          '<button type="button" class="s61-btn' + (tab === 1 ? ' pri' : '') + '" data-x6c3="1">정육면체</button>' +
        '</div>' + u4Alt('x6', 0, '아직 헷갈려? 개념① 3D 쌓기나무로 보기 →');
      root.innerHTML = '<div class="cc-title"><span class="badge">6단원 개념 ③</span> 부피 공식 &amp; 거꾸로 구하기 — 직육면체 · 정육면체</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x6c3]').forEach(function (bt) { bt.addEventListener('click', function () { S61.sb.x6c3.tab = Number(bt.getAttribute('data-x6c3')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      u4WireAlt(root);
    }
    paint();
  }

  /* ---------- 6단원 개념 ④ : 직육면체 겉넓이 — 3D 겨냥도 + 평면도(전개도) 나란히! ---------- */
  function cardX6c4(root) {
    if (!S61.sb.x6c4) S61.sb.x6c4 = { hl: 'all' };
    var a = 5, b = 4, c = 3;
    var PAIR = { ab: { n: '가로 × 세로', v: a * b }, bc: { n: '세로 × 높이', v: b * c }, ca: { n: '높이 × 가로', v: c * a } };
    function paint() {
      var hl = S61.sb.x6c4.hl;
      var left = '<div class="viz-box s61-viz"><div class="s61-duo s61-duo-pair">' +
          '<div class="s61-duo-item"><span class="s61-duo-cap">🧊 3D 겨냥도</span>' + u6ColorBoxSVG(a, b, c, hl) + '</div>' +
          '<div class="s61-duo-item"><span class="s61-duo-cap">📐 평면도(전개도)</span>' + u6ColorNetSVG(a, b, c, hl) + '</div>' +
        '</div>' +
        '<div class="s61-bcap" style="text-align:center">같은 색 = 마주 보는 한 쌍! 3D와 전개도에서 <b>색깔이 똑같이</b> 동기화돼요.</div></div>';
      var rows = ['ab', 'bc', 'ca'].map(function (k) {
        var p = PAIR[k], on = (hl === 'all' || hl === k);
        var col = { ab: '#fb923c', bc: '#60a5fa', ca: '#34d399' }[k];
        var expr = k === 'ab' ? a + ' × ' + b : k === 'bc' ? b + ' × ' + c : c + ' × ' + a;
        return '<div class="u6-pairrow' + (on ? ' on' : '') + '"><i style="background:' + col + '"></i><b>' + p.n + '</b><span class="u6-pairv">' + expr + ' = ' + p.v + ' → 2개 = ' + (2 * p.v) + '</span></div>';
      }).join('');
      var right = '<div class="u6-pairlist">' + rows + '</div>' +
        '<div class="s61-big" style="font-size:18px">2 × (' + (a * b) + ' + ' + (b * c) + ' + ' + (c * a) + ') = <b>' + (2 * (a * b + b * c + c * a)) + ' cm²</b></div>' +
        '<div class="s61-keybox">💡 겉넓이 = 2 × (가로×세로 + 세로×높이 + 높이×가로) — 마주 보는 면이 2개씩 <b>3쌍</b>!</div>' +
        '<div class="s61-ctlrow"><span class="s61-clab">색깔 쌍을 눌러 보기</span>' +
          '<button type="button" class="s61-btn' + (hl === 'all' ? ' pri' : '') + '" data-x6c4="all">전체</button>' +
          '<button type="button" class="s61-btn' + (hl === 'ab' ? ' pri' : '') + '" data-x6c4="ab">가로×세로</button>' +
          '<button type="button" class="s61-btn' + (hl === 'bc' ? ' pri' : '') + '" data-x6c4="bc">세로×높이</button>' +
          '<button type="button" class="s61-btn' + (hl === 'ca' ? ' pri' : '') + '" data-x6c4="ca">높이×가로</button>' +
        '</div>' +
        '<div class="s61-warn">🚨 부피(가로×세로×높이)와 헷갈리지 마세요! 겉넓이는 <b>모든 면의 넓이 합</b>.</div>' +
        u4Alt('x6', 0, '아직 헷갈려? 개념① 3D 쌓기나무로 보기 →');
      root.innerHTML = '<div class="cc-title"><span class="badge">6단원 개념 ④</span> 직육면체 겉넓이 — 3D 겨냥도 + 평면도(전개도)</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x6c4]').forEach(function (bt) { bt.addEventListener('click', function () { S61.sb.x6c4.hl = bt.getAttribute('data-x6c4'); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      u4WireAlt(root);
    }
    paint();
  }

  /* ---------- 6단원 개념 ⑤ : 실력굳히기 + 🔗 중1 예고 ---------- */
  function x6c5Gen() {
    var t = rnd(0, 3);
    if (t === 0) {
      var a = rnd(3, 7), b = rnd(2, 6), c = rnd(2, 5), V = a * b * c;
      return { q: '가로 <b>' + a + ' cm</b>, 세로 <b>' + b + ' cm</b>, 높이 <b>' + c + ' cm</b>인 직육면체의 부피는?', ans: comma(V) + ' cm³', opts: [comma(V) + ' cm³', comma(2 * (a * b + b * c + c * a)) + ' cm³', comma(a + b + c) + ' cm³', comma(a * b) + ' cm³'], why: a + ' × ' + b + ' × ' + c + ' = ' + comma(V) + ' cm³' };
    }
    if (t === 1) {
      var e = rnd(2, 7), S = 6 * e * e;
      return { q: '한 모서리가 <b>' + e + ' cm</b>인 정육면체의 겉넓이는?', ans: comma(S) + ' cm²', opts: [comma(S) + ' cm²', comma(e * e * e) + ' cm³', comma(e * e) + ' cm²', comma(4 * e * e) + ' cm²'], why: '6 × ' + e + ' × ' + e + ' = ' + comma(S) + ' cm²' };
    }
    if (t === 2) {
      var a2 = rnd(3, 6), b2 = rnd(2, 5), h = rnd(2, 5), V2 = a2 * b2 * h;
      return { q: '가로 <b>' + a2 + ' cm</b>, 세로 <b>' + b2 + ' cm</b>, 부피 <b>' + V2 + ' cm³</b>인 직육면체의 높이는?', ans: h + ' cm', opts: [h + ' cm', (h + 1) + ' cm', comma(V2 - a2 * b2) + ' cm', (a2 + b2) + ' cm'], why: '높이 = ' + V2 + ' ÷ (' + a2 + ' × ' + b2 + ') = ' + h + ' cm' };
    }
    var K = rnd(2, 6);
    return { q: '<b>' + K + ' m³</b>는 몇 cm³?', ans: comma(K * 1000000) + ' cm³', opts: [comma(K * 1000000) + ' cm³', comma(K * 100) + ' cm³', comma(K * 10000) + ' cm³', comma(K * 1000) + ' cm³'], why: K + ' × 1,000,000 = ' + comma(K * 1000000) + ' cm³' };
  }
  function cardX6c5(root) {
    if (!S61.sb.x6c5) { var g = x6c5Gen(); S61.sb.x6c5 = { q: g, pick: -1, ord: null }; }
    function paint() {
      var st = S61.sb.x6c5, q = st.q;
      if (!st.ord) { st.ord = shuf([0, 1, 2, 3]); st.opts = st.ord.map(function (i) { return q.opts[i]; }); }
      var opts = st.opts.map(function (o, i) {
        var cls = '';
        if (st.pick >= 0) { if (o === q.ans) cls = ' right'; else if (i === st.pick) cls = ' wrong'; }
        return '<button type="button" class="u5-qopt' + cls + '" data-x6c5="' + i + '"' + (st.pick >= 0 ? ' disabled' : '') + '>' + o + '</button>';
      }).join('');
      var ok = st.pick >= 0 && st.opts[st.pick] === q.ans;
      var right =
        '<div class="s61-qline">' + q.q + '</div>' +
        '<div class="u5-qopts">' + opts + '</div>' +
        (st.pick < 0 ? '<div class="s61-fb">답을 골라 보세요!</div>' : (ok ? '<div class="s61-fb">✅ 정답! ' + q.why + '</div>' : '<div class="s61-fb bad">❌ 아쉬워요! 정답은 ' + q.ans + ' — ' + q.why + '</div>')) +
        '<div class="s61-btnrow"><button type="button" class="s61-btn pri" data-x6c5-new="1">새 문제 ↻</button></div>' +
        '<div class="s61-next61">🔗 <b>중1 예고</b> — 중1에서는 입체도형의 겉넓이·부피, <b>원기둥·원뿔</b>로 이어져요!</div>' +
        u4Alt('x6', 0, '처음부터 다시 보기 →');
      var left = '<div class="viz-box s61-viz">' + x6BoxSVG(5, 4, 3) +
        '<div class="s61-bcap" style="text-align:center">부피 = 가로 × 세로 × 높이 · 겉넓이 = 2 × (세 쌍의 면)</div></div>';
      root.innerHTML = '<div class="cc-title"><span class="badge">6단원 개념 ⑤</span> 실력굳히기 + 🔗 중1 예고</div>' + s61Split(left, right);
      root.querySelectorAll('[data-x6c5]').forEach(function (b) { b.addEventListener('click', function () { if (S61.sb.x6c5.pick >= 0) return; S61.sb.x6c5.pick = Number(b.getAttribute('data-x6c5')); try { if (S61.sb.x6c5.opts[S61.sb.x6c5.pick] === S61.sb.x6c5.q.ans) SFX.correct(); else SFX.wrong(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-x6c5-new]').forEach(function (b) { b.addEventListener('click', function () { S61.sb.x6c5 = { q: x6c5Gen(), pick: -1, ord: null }; try { SFX.swoosh(); } catch (e) {} paint(); }); });
      u4WireAlt(root);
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
    '.s61-fcard{display:grid;grid-template-columns:auto auto 1fr;align-items:center;gap:8px;background:#fff;border:2px solid #e2e8f0;border-radius:12px;padding:5px 12px;text-align:left;}',
    '.s61-fcard .fl{font-size:14px;font-weight:900;color:#075985;white-space:nowrap;}',
    '.s61-fcard .ff{display:inline-flex;flex-direction:row;align-items:center;justify-content:flex-start;gap:7px;font-size:17px;font-weight:900;color:#334155;white-space:nowrap;line-height:1.2;}',
    '.s61-fcard .ff b{font-size:19px;font-weight:900;color:#c2410c;letter-spacing:.3px;}',
    '.s61-fcard .ff i{font-style:normal;font-size:18px;font-weight:900;color:#94a3b8;margin:0 1px;}',
    '.s61-fcard .fv{font-size:14.5px;font-weight:900;color:#0b1930;text-align:right;white-space:nowrap;}',
    '.s61-ntabs .s52-tab{min-height:38px;padding:0 12px;font-size:13.5px;border-radius:12px;box-shadow:0 2px 0 #fdba74;}',
    '.s61-rq{font-size:44px;font-weight:900;color:#0b1930;letter-spacing:2px;line-height:1.1;}',
    '.s61-rq .s61-hl{background:#fde047;border-radius:8px;padding:0 2px;}',
    '.s61-ell{color:#94a3b8;}',
    '.s61-optcut{font-size:12px;color:#64748b;font-weight:800;}',
    '#co-body .viz-box svg.s61-choco{max-height:none !important;height:clamp(170px,32vh,250px) !important;width:auto !important;max-width:100%;}',
    '.s61-choco-cell.hit{animation:s61ChocoHit .9s ease-in-out infinite alternate;}',
    '@keyframes s61ChocoHit{from{fill-opacity:.45;}to{fill-opacity:1;}}',
    '.s61-u1c4x-cap{font-size:14px;text-align:center;}',
    '#co-body .viz-box svg.s61-fold-duo{max-height:none !important;height:clamp(120px,23vh,186px) !important;width:auto !important;max-width:100%;}',
    '.s61-duo-pair{align-items:center;}',
    '.s61-duo-pair .s61-duo-item{gap:4px;justify-content:center;}',
    '#co-body .viz-box .s61-duo-pair svg.s61-shape{max-height:none !important;height:clamp(110px,23vh,186px) !important;}',
    '.s61-q5-cap{font-size:13.5px;text-align:center;min-height:20px;}',
    '.s61-altbtn{width:100%;min-height:38px;padding:4px 10px;border-radius:12px;border:2.5px dashed #a78bfa;background:#f5f3ff;color:#5b21b6;font-weight:900;font-size:13px;font-family:inherit;cursor:pointer;line-height:1.3;touch-action:manipulation;}',
    '.u4-cells{display:flex;gap:3px;width:100%;}',
    '.u4-cell{flex:1;height:34px;border:2px solid #475569;border-radius:7px;background:#fff;}',
    '.u4-cell.on{background:#fb923c;border-color:#c2410c;}',
    '.u4-cell.on.blue{background:#60a5fa;border-color:#1d4ed8;}',
    '.u4-rowwrap{width:100%;display:flex;flex-direction:column;gap:4px;}',
    '.u4-rowlab{display:flex;justify-content:space-between;font-size:13px;font-weight:900;color:#334155;}',
    '.u4-grid100{display:grid;grid-template-columns:repeat(10,1fr);gap:1.5px;width:min(230px,58vw);aspect-ratio:1/1;}',
    '.u4-grid100 i{display:block;border-radius:2px;background:#e2e8f0;border:1px solid #cbd5e1;box-sizing:border-box;}',
    '.u4-grid100 i.on{background:#fb923c;border-color:#c2410c;}',
    '.u4-grid100 i.on.blue{background:#60a5fa;border-color:#1d4ed8;}',
    '.u4-grid100 i.dim{opacity:.22;}',
    '.u4-tagrow{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;}',
    '.u4-tag{display:inline-block;border-radius:999px;padding:1px 9px;font-weight:900;font-size:12.5px;white-space:nowrap;}',
    '.u4-tag.base{background:#dbeafe;color:#1d4ed8;} .u4-tag.cmp{background:#ffedd5;color:#c2410c;}',
    '.u4-sent{font-size:15px;font-weight:900;color:#0b1930;line-height:1.9;background:#fff;border:2px solid #e2e8f0;border-radius:12px;padding:8px 10px;text-align:left;width:100%;}',
    '.u4-sent .b{background:#dbeafe;color:#1d4ed8;border-radius:6px;padding:0 3px;}',
    '.u4-sent .c{background:#ffedd5;color:#c2410c;border-radius:6px;padding:0 3px;}',
    '.u4-mini{font-size:12px;font-weight:800;color:#64748b;}',
    '.u4-ratioBig{display:flex;align-items:center;justify-content:center;gap:14px;font-size:64px;font-weight:900;line-height:1.05;}',
    '.u4-ratioBig .na{color:#c2410c;} .u4-ratioBig .nb{color:#1d4ed8;} .u4-ratioBig .colon{color:#475569;}',
    '.u4-readlist{display:flex;flex-direction:column;gap:5px;}',
    '.u4-readrow{display:flex;align-items:center;gap:6px;background:#fff;border:2px solid #e2e8f0;border-radius:12px;padding:5px 10px;font-size:15px;font-weight:900;color:#0b1930;font-family:inherit;cursor:pointer;text-align:left;min-height:40px;}',
    '.u4-readrow.on{border-color:#fb923c;background:#fff7ed;}',
    '.u4-readrow .na{color:#c2410c;} .u4-readrow .nb{color:#1d4ed8;} .u4-rdno{font-size:16px;margin-right:2px;}',
    '.u4-tape4{display:flex;gap:3px;width:100%;height:54px;}',
    '.u4-tape4 i{flex:1;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:900;font-size:12.5px;border:2.5px solid #475569;border-radius:8px;background:#fff;}',
    '.u4-tape4 i.red{background:#fecaca;border-color:#b91c1c;color:#7f1d1d;} .u4-tape4 i.blue{background:#bfdbfe;border-color:#1d4ed8;color:#1e3a8a;}',
    '.u4-brace{display:flex;gap:3px;font-size:12.5px;font-weight:900;color:#334155;text-align:center;}',
    '.u4-brace span{border-top:3px solid #475569;border-left:3px solid #475569;border-right:3px solid #475569;border-radius:8px 8px 0 0;padding:1px 2px;line-height:1.25;}',
    '.u4-rtable{border-collapse:separate;border-spacing:3px;width:100%;}',
    '.u4-rtable th{font-size:12px;font-weight:900;color:#475569;background:#f1f5f9;border-radius:8px;padding:3px 2px;text-align:center;}',
    '.u4-rtable td{font-size:16px;font-weight:900;color:#0b1930;background:#fff;border:2px solid #cbd5e1;border-radius:8px;padding:5px 4px;text-align:center;}',
    '.u4-rtable td.on,.u4-rtable th.on{background:#fff7ed;border-color:#fb923c;color:#c2410c;}',
    '.u4-wholebar{position:relative;display:flex;align-items:center;height:32px;border:2.5px solid #475569;border-radius:9px;overflow:hidden;background:#fff;width:100%;}',
    '.u4-wholebar i{display:block;height:100%;background:#fb923c;}',
    '.u4-wholebar span{position:absolute;right:8px;font-size:13px;font-weight:900;color:#334155;}',
    '.u4-salebar{display:flex;width:100%;height:62px;border:2.5px solid #475569;border-radius:10px;overflow:hidden;background:#fff;}',
    '.u4-sale-disc{display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fecaca;color:#7f1d1d;font-size:12px;font-weight:900;line-height:1.2;text-align:center;}',
    '.u4-sale-pay{display:flex;flex-direction:column;align-items:center;justify-content:center;background:#bbf7d0;color:#14532d;font-size:12.5px;font-weight:900;line-height:1.2;text-align:center;}',
    '.u4-chain{display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap;width:100%;}',
    '.u4-chnode{display:flex;flex-direction:column;align-items:center;border:2.5px solid #cbd5e1;border-radius:12px;padding:5px 8px;background:#fff;opacity:.4;}',
    '.u4-chnode.on{opacity:1;border-color:#fb923c;} .u4-chnode.cur{background:#fff7ed;box-shadow:0 0 0 3px rgba(251,191,36,.35);}',
    '.u4-chnode b{font-size:16px;font-weight:900;color:#0b1930;} .u4-chnode i{font-style:normal;font-size:11.5px;font-weight:900;color:#64748b;}',
    '.u4-arrow{font-size:12.5px;font-weight:900;color:#cbd5e1;} .u4-arrow.on{color:#c2410c;}',
    '.u4-legend{display:flex;gap:12px;justify-content:center;font-size:12.5px;font-weight:900;color:#334155;flex-wrap:wrap;}',
    '.u4-legend .lg{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:4px;vertical-align:middle;}',
    '.u4-legend .lg.o{background:#fb923c;} .u4-legend .lg.b{background:#60a5fa;}',
    '#co-body .viz-box svg.u4-beaker{max-height:none !important;height:clamp(120px,24vh,170px) !important;width:auto !important;}',
    '.u4-kmgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:4px;width:min(240px,62vw);}',
    '.u4-km2{display:flex;flex-direction:column;align-items:center;justify-content:center;background:#e0f2fe;border:2.5px solid #1e3a8a;border-radius:10px;height:64px;}',
    '.u4-km2 span{font-size:11px;font-weight:900;color:#1e40af;} .u4-km2 b{font-size:15px;font-weight:900;color:#0b1930;}',
    '.u4-summap{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;width:100%;}',
    '.u4-sumbox{display:flex;flex-direction:column;align-items:center;gap:2px;background:#fff;border:2px solid #e2e8f0;border-radius:12px;padding:6px 8px;min-width:74px;}',
    '.u4-sumbox i{font-style:normal;font-size:11.5px;font-weight:900;color:#64748b;} .u4-sumbox b{font-size:14px;font-weight:900;color:#0b1930;display:inline-flex;align-items:center;gap:3px;}',
    '.u4-sumar{font-size:12px;font-weight:900;color:#c2410c;}',
    '.u5-bars{display:flex;align-items:flex-end;justify-content:center;gap:30px;width:100%;height:170px;}',
    '.u5-bcol{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px;font-weight:900;color:#334155;text-align:center;line-height:1.25;}',
    '.u5-bwrap{width:62px;height:120px;display:flex;align-items:flex-end;border-bottom:3px solid #475569;}',
    '.u5-bar{width:100%;border-radius:8px 8px 0 0;display:flex;align-items:flex-start;justify-content:center;font-size:12.5px;font-weight:900;color:#fff;padding-top:2px;box-sizing:border-box;}',
    '.u5-bar.a{background:#fb923c;} .u5-bar.b{background:#60a5fa;}',
    '.u5-bandrow{display:flex;flex-direction:column;align-items:center;gap:0;width:100%;}',
    '.u5-bandlab{font-size:12px;font-weight:900;color:#475569;}',
    '.u5-qopts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;}',
    '.u5-qopt{min-height:42px;border-radius:12px;border:2.5px solid #cbd5e1;background:#fff;color:#0b1930;font-weight:900;font-size:14.5px;font-family:inherit;cursor:pointer;box-shadow:0 3px 0 #cbd5e1;padding:3px 6px;touch-action:manipulation;}',
    '.u5-qopt:disabled{cursor:default;}',
    '.u5-qopt.right{background:#dcfce7;border-color:#22c55e;box-shadow:0 3px 0 #15803d;}',
    '.u5-qopt.wrong{background:#fee2e2;border-color:#ef4444;box-shadow:0 3px 0 #b91c1c;}',
    '#co-body .viz-box svg.u6-shape{max-height:none !important;height:clamp(150px,29vh,216px) !important;width:auto !important;max-width:100%;}',
    '#co-body .viz-box .s61-duo-pair svg.u6-shape{max-height:none !important;height:clamp(118px,23vh,184px) !important;}',
    '.u6-pairlist{display:flex;flex-direction:column;gap:4px;}',
    '.u6-pairrow{display:flex;align-items:center;gap:6px;background:#f8fafc;border:2px solid #e2e8f0;border-radius:10px;padding:3px 8px;font-size:12.5px;font-weight:900;color:#334155;opacity:.45;}',
    '.u6-pairrow.on{opacity:1;background:#fff;border-color:#cbd5e1;}',
    '.u6-pairrow i{display:inline-block;width:14px;height:14px;border-radius:4px;flex:none;} .u6-pairrow b{color:#0b1930;} .u6-pairv{margin-left:auto;color:#0b1930;white-space:nowrap;}',
    /* ===== v5.9.3 ===== */
    '.s61-numchip{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;padding:0 5px;border-radius:8px;background:#fde68a;border:2px solid #f59e0b;color:#92400e;font-weight:900;font-size:15px;line-height:1;vertical-align:middle;box-sizing:border-box;}',
    '.s61-varnum{display:flex;align-items:center;justify-content:center;gap:6px;font-size:15px;font-weight:900;color:#1e3a8a;background:#eff6ff;border:2px solid #93c5fd;border-radius:12px;padding:4px 10px;}',
    '.s61-varnum b{color:#c2410c;}',
    '.s61-fcard{gap:6px;padding:5px 10px;}',
    '.s61-fcard .ff i{margin:0 1px;}',
    '.s61-fbr{display:inline-flex;align-items:center;gap:7px;}',
    '.s61-fbr i{font-style:normal;font-size:18px;font-weight:900;color:#94a3b8;margin:0 1px;}',
    /* 전역 — 개념 카드 본문 속 인라인 세로 분수 크기 통일 */
    '#co-body .s61-split .s61-why .frac,#co-body .s61-split .s61-warn .frac,#co-body .s61-split .s61-keybox .frac,#co-body .s61-split .s61-step .frac,#co-body .s61-split .s61-bcap .frac,#co-body .s61-split .s61-rulebox .frac,#co-body .s61-split .s61-next61 .frac,#co-body .s61-split .s61-fb .frac,#co-body .s61-split .s61-dtxt .frac,#co-body .s61-split .s61-qline .frac,#co-body .s61-split .s61-detail .frac,#co-body .s61-split .u4-sent .frac,#co-body .s61-split .u4c14-val .frac,#co-body .s61-split .s61-fcard .frac,#co-body .s61-split .s61-brow .frac{font-size:.9em !important;}',
    '#co-body .s61-split .s61-why .frac .mid,#co-body .s61-split .s61-warn .frac .mid,#co-body .s61-split .s61-keybox .frac .mid,#co-body .s61-split .s61-step .frac .mid,#co-body .s61-split .s61-bcap .frac .mid,#co-body .s61-split .s61-rulebox .frac .mid,#co-body .s61-split .s61-next61 .frac .mid,#co-body .s61-split .s61-fb .frac .mid,#co-body .s61-split .s61-dtxt .frac .mid,#co-body .s61-split .s61-qline .frac .mid,#co-body .s61-split .s61-detail .frac .mid,#co-body .s61-split .u4-sent .frac .mid,#co-body .s61-split .u4c14-val .frac .mid,#co-body .s61-split .s61-fcard .frac .mid,#co-body .s61-split .s61-brow .frac .mid{height:2px;margin:1px 0;min-width:1.1em;}',
    '#co-body .s61-split .s61-why .frac .num,#co-body .s61-split .s61-why .frac .den,#co-body .s61-split .s61-warn .frac .num,#co-body .s61-split .s61-warn .frac .den,#co-body .s61-split .s61-keybox .frac .num,#co-body .s61-split .s61-keybox .frac .den,#co-body .s61-split .s61-step .frac .num,#co-body .s61-split .s61-step .frac .den,#co-body .s61-split .s61-bcap .frac .num,#co-body .s61-split .s61-bcap .frac .den,#co-body .s61-split .u4-sent .frac .num,#co-body .s61-split .u4-sent .frac .den,#co-body .s61-split .s61-brow .frac .num,#co-body .s61-split .s61-brow .frac .den{padding:0 2px;}',
    /* u4c2 문장 색칠 해체기 인터랙티브 SVG */
    '.u4c2-svg{display:block;width:auto !important;height:auto !important;max-height:none !important;margin:0 auto;flex:0 0 auto;}',
    '#co-body .s61-split .u4c2-svg{width:auto !important;height:clamp(140px,30vh,212px) !important;max-height:none !important;max-width:100%;}',
    '.u4c2-cell{cursor:pointer;}',
    '.u4c2-cell.glow .u4c2-ic{animation:u4c2Glow .9s ease-in-out infinite alternate;}',
    '@keyframes u4c2Glow{from{opacity:.45;}to{opacity:1;}}',
    '.u4c2-legend{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;}',
    '.u4c2-calc{font-size:20px !important;}',
    /* u4c3 비 읽기 — 파랑 기준 받침대 4칸 + 주황 막대 3칸 */
    '.u4c3-badge{display:inline-block;font-size:12.5px;font-weight:900;color:#fff;background:#0f766e;border-radius:999px;padding:2px 12px;}',
    '.u4c3-stack{display:flex;flex-direction:column;gap:4px;width:min(300px,84%);}',
    '.u4c3-row{display:flex;align-items:center;gap:6px;}',
    '.u4c3-lab{flex:0 0 58px;font-size:12.5px;font-weight:900;text-align:right;white-space:nowrap;}',
    '.u4c3-lab.cmp{color:#c2410c;} .u4c3-lab.base{color:#1d4ed8;}',
    '.u4c3-cells{flex:1;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;}',
    '.u4c3-cells i{display:flex;align-items:center;justify-content:center;height:34px;font-style:normal;font-size:13px;font-weight:900;border-radius:8px;border:2.5px solid;}',
    '.u4c3-cells i.c{background:#ffedd5;border-color:#fb923c;color:#9a3412;}',
    '.u4c3-cells i.b{background:#dbeafe;border-color:#60a5fa;color:#1e3a8a;}',
    '.u4c3-ph{visibility:hidden;}',
    '.u4c3-on{animation:u4c3Glow .55s ease-in-out 2 alternate both;}',
    '@keyframes u4c3Glow{from{filter:brightness(1);}to{filter:brightness(1.22) drop-shadow(0 0 5px rgba(245,158,11,.95));}}',
    /* u4c4 두 양의 차이 — 2줄 비교 + 튀어나온 1칸 초록 괄호 */
    '.u4-diff2{display:flex;flex-direction:column;gap:4px;width:min(300px,84%);}',
    '.u4-diffrow{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;}',
    '.u4-diffrow i{display:flex;align-items:center;justify-content:center;height:40px;font-style:normal;font-weight:900;font-size:12.5px;border:2.5px solid #475569;border-radius:8px;background:#fff;}',
    '.u4-diffrow i.red{background:#fecaca;border-color:#b91c1c;color:#7f1d1d;}',
    '.u4-diffrow i.blue{background:#bfdbfe;border-color:#1d4ed8;color:#1e3a8a;}',
    '.u4-diffrow i.extra{border-color:#16a34a;box-shadow:0 0 0 3px rgba(22,163,74,.28);}',
    '.u4-diffph{visibility:hidden;}',
    '.u4-gbr{display:flex;align-items:center;justify-content:center;height:22px;font-size:12px;font-weight:900;color:#16a34a;border:2.5px solid #16a34a;border-top:none;border-radius:0 0 8px 8px;box-sizing:border-box;}',
    /* u4c8 할인율 — 10칸 눈금 막대 */
    '.u4c8-bar{display:grid;grid-template-columns:repeat(10,1fr);gap:3px;width:100%;}',
    '.u4c8-bar i{display:flex;align-items:center;justify-content:center;height:40px;font-style:normal;font-size:12.5px;font-weight:900;border:2px solid;border-radius:8px;}',
    '.u4c8-bar i.disc{background:#fecaca;border-color:#b91c1c;color:#7f1d1d;}',
    '.u4c8-bar i.pay{background:#bbf7d0;border-color:#15803d;color:#14532d;}',
    '.u4c8-labels{display:flex;gap:3px;width:100%;font-size:12.5px;font-weight:900;text-align:center;}',
    '.u4c8-labels span{display:block;padding:3px 2px;border-radius:8px;line-height:1.2;}',
    '.u4c8-labels .disc{background:#fff1f2;color:#9f1239;border:1.5px solid #fda4af;}',
    '.u4c8-labels .pay{background:#f0fdf4;color:#166534;border:1.5px solid #86efac;}',
    /* u4c9 세로 막대 3개 비교 */
    '.u4c9-svg{display:block;width:auto !important;height:auto !important;max-height:none !important;margin:0 auto;flex:0 0 auto;}',
    '#co-body .s61-split .u4c9-svg{width:auto !important;height:clamp(170px,36vh,258px) !important;max-height:none !important;max-width:100%;}',
    /* u4c14 똑같은 폭 3단 그림 변환기 */
    '.u4c14-rows{display:flex;flex-direction:column;gap:6px;width:100%;}',
    '.u4c14-row{display:flex;align-items:center;gap:8px;width:100%;}',
    '.u4c14-lab{flex:0 0 46px;font-size:13px;font-weight:900;color:#334155;text-align:right;}',
    '.u4c14-fig{flex:1;display:flex;align-items:center;gap:8px;min-width:0;}',
    '.u4c14-bars{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;}',
    '.u4c14-cells{display:grid;gap:2px;}',
    '.u4c14-cells i{display:flex;align-items:center;justify-content:center;height:22px;font-style:normal;font-size:10.5px;font-weight:900;border-radius:5px;border:1.5px solid;box-sizing:border-box;}',
    '.u4c14-cells i.c{background:#fb923c;border-color:#c2410c;color:#fff;}',
    '.u4c14-cells i.b{background:#bfdbfe;border-color:#1d4ed8;color:#1e3a8a;}',
    '.u4c14-cells i.ph{background:#fff;border-color:#cbd5e1;border-style:dashed;color:#94a3b8;}',
    '.u4c14-cells i.gap{visibility:hidden;border-color:transparent;background:transparent;}',
    '.u4c14-grid100{display:grid;grid-template-columns:repeat(100,1fr);height:22px;border:2px solid #475569;border-radius:5px;overflow:hidden;background:#fff;}',
    '.u4c14-grid100 i{display:block;background:#e2e8f0;}',
    '.u4c14-grid100 i.c{background:#fb923c;}',
    '.u4c14-val{flex:0 0 124px;display:flex;flex-direction:column;align-items:flex-start;gap:1px;font-weight:900;color:#0b1930;}',
    '.u4c14-val b{font-size:14px;display:inline-flex;align-items:center;gap:3px;}',
    '.u4c14-val em{font-style:normal;font-size:10.5px;font-weight:800;color:#64748b;line-height:1.25;}',
    /* u5c1 스트라이크 존 */
    '.u5c1-top{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;}',
    '#co-body .viz-box svg.u5c1-zone{max-height:none !important;height:clamp(92px,19vh,122px) !important;width:auto !important;flex:0 0 auto;}',
    '.u5c1-bars{flex:1;min-width:0;height:146px !important;}',
    '.u5c1-bars .u5-bwrap{height:104px;}',
    '.u5c1-bands{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;}',
    '@media (max-width: 640px){',
    '  .s61-altbtn{font-size:11.5px;min-height:32px;}',
    '  .u4-ratioBig{font-size:46px;gap:10px;}',
    '  .u4-grid100{width:min(186px,52vw);}',
    '  .u4-sent{font-size:12.5px;line-height:1.8;padding:6px 8px;}',
    '  .u4-readrow{font-size:12.5px;min-height:34px;padding:4px 7px;}',
    '  .u4-rtable td{font-size:13px;padding:3px 2px;} .u4-rtable th{font-size:10.5px;}',
    '  .u4-chnode b{font-size:13px;} .u4-arrow{font-size:10.5px;}',
    '  .u4-sale-disc,.u4-sale-pay{font-size:10.5px;}',
    '  .u4-tape4{height:42px;} .u4-tape4 i{font-size:10px;} .u4-brace{font-size:10.5px;}',
    '  .u4-sumbox{min-width:60px;padding:4px 6px;} .u4-sumbox b{font-size:12px;}',
    '  .u5-bars{height:140px;} .u5-bwrap{height:96px;width:50px;}',
    '  .u5-qopt{min-height:38px;font-size:12.5px;}',
    '  #co-body .viz-box svg.u6-shape{max-height:none !important;height:132px !important;}',
    '  #co-body .viz-box .s61-duo-pair svg.u6-shape{max-height:none !important;height:100px !important;}',
    '  .u6-pairrow{font-size:11px;}',
    '  .u4-legend{font-size:11px;gap:8px;}',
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
    '  #co-body .viz-box svg.s61-fold-duo{max-height:none !important;height:116px !important;}',
    '  #co-body .viz-box svg.s61-choco{max-height:none !important;height:170px !important;}',
    '  .s61-u1c4x-cap{font-size:12px;}',
    '  .s61-q5-cap{font-size:11.5px;}',
    '  #co-body .viz-box .s61-duo-pair svg.s61-shape{max-height:none !important;height:116px !important;}',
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
    '  .s61-fcard{padding:4px 7px;gap:4px;}',
    '  .s61-fcard .fl{font-size:11.5px;}',
    '  .s61-fcard .ff{font-size:12px;gap:3px;}',
    '  .s61-fcard .ff b{font-size:13px;}',
    '  .s61-fcard .ff i{font-size:12px;margin:0;}',
    '  .s61-fcard .fv{font-size:11px;}',
    '  .s61-varnum{font-size:12px;padding:3px 6px;gap:4px;}',
    '  .s61-numchip{min-width:18px;height:18px;font-size:11.5px;padding:0 3px;border-radius:6px;border-width:1.5px;}',
    '  .s61-fcard{grid-template-columns:auto 1fr;row-gap:2px;}',
    '  .s61-fcard .fv{grid-column:2;text-align:left;}',
    '  #co-body .s61-split .u4c2-svg{height:128px !important;}',
    '  .u4c2-calc{font-size:16px !important;}',
    '  .u4c3-stack{width:100%;} .u4c3-cells i{height:26px;font-size:11px;} .u4c3-lab{flex:0 0 46px;font-size:11px;}',
    '  .u4-diffrow i{height:30px;font-size:11px;} .u4-gbr{height:18px;font-size:10.5px;}',
    '  .u4c8-bar i{height:28px;font-size:10.5px;} .u4c8-labels{font-size:10.5px;}',
    '  #co-body .s61-split .u4c9-svg{height:186px !important;}',
    '  .u4c14-lab{flex:0 0 34px;font-size:11px;} .u4c14-val{flex:0 0 84px;} .u4c14-val b{font-size:11.5px;} .u4c14-val em{display:none;}',
    '  .u4c14-cells i{height:18px;font-size:9px;} .u4c14-grid100{height:18px;}',
    '  #co-body .viz-box svg.u5c1-zone{height:82px !important;}',
    '  .u5c1-bars{height:120px !important;} .u5c1-bars .u5-bwrap{height:86px;width:44px;}',
    '  .s61-fcard{padding:2px 6px;row-gap:0;}',
    '  .s61-fcard .ff{font-size:10.5px;gap:2px;height:auto;overflow:visible;}',
    '  .s61-fcard .ff b{font-size:11px;}',
    '  .s61-fcard .fv{font-size:10.5px;}',
    '  .s61-fbr{display:none;}',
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
    { term: '분수의 나눗셈', unit: 1, label: '분수의 나눗셈', easy: '분수를 자연수로 똑같이 나누는 것이에요. ÷ (자연수)를 × 1/(나누는 수)로 바꿔 계산해요.', hook: '➗ ÷ (자연수) = × 1/(나누는 수)! 분모에 그 수를 곱해요.', hanja: '分 나눌 분 + 數 셈 수', ex: '3/4 ÷ 5 = 3/4 × 1/5 = 3/20' },
    { term: '기약분수', unit: 1, label: '기약분수', easy: '분자와 분모를 더 이상 약분할 수 없을 때까지 간단히 나타낸 분수예요.', hook: '🔒 분자·분모가 서로소(1 말고는 공약수 없음)!', hanja: '旣 이미 기 + 約 줄일 약 + 分 나눌 분 + 數 셈 수', ex: '4/10 → ÷2 → 2/5 (기약분수!)' },
    { term: '가분수', unit: 1, label: '가분수', easy: '분자가 분모보다 크거나 같은 분수예요. 대분수로 바꿀 수 있어요.', hook: '⬆️ 위(분자)가 아래(분모)보다 크거나 같아요!', hanja: '假 거짓 가 + 分 나눌 분 + 數 셈 수', ex: '7/4 = 1 3/4 (가분수 ↔ 대분수)' },
    { term: '대분수', unit: 1, label: '대분수', easy: '자연수와 진분수를 합쳐 쓴 분수예요. 나눌 때는 가분수로 먼저 바꿔요!', hook: '🔁 대분수 → 가분수: 정수 × 분모 + 분자!', hanja: '帶 띠 대 + 分 나눌 분 + 數 셈 수', ex: '1 1/2 = (1×2+1)/2 = 3/2' },
    { term: '각기둥', unit: 2, label: '각기둥', easy: '서로 평행하고 합동인 두 밑면이 있고, 옆면이 직사각형인 입체도형이에요.', hook: '🏛️ 위·아래 밑면 2개! 면 변 수+2 · 모서리 변 수×3 · 꼭짓점 변 수×2 (밑면의 변 수)', hanja: '角 뿔 각 + 情(기둥 기 — 우리말)', ex: '오각기둥: 면 7개, 모서리 15개, 꼭짓점 10개' },
    { term: '각뿔', unit: 2, label: '각뿔', easy: '밑면 1개와 꼭대기 꼭짓점 1개가 만나 뾰족한 입체도형이에요.', hook: '🔺 뾰족한 꼭대기! 면 변 수+1 · 모서리 변 수×2 · 꼭짓점 변 수+1 (밑면의 변 수)', hanja: '角 뿔 각 + 뿔 뿔', ex: '사각뿔: 면 5개, 모서리 8개, 꼭짓점 5개' },
    { term: '밑면', unit: 2, label: '밑면', easy: '각기둥에서 서로 평행하고 합동인 두 면, 각뿔에서는 아래쪽의 한 면이에요.', hook: '⬇️⬆️ 각기둥은 밑면이 2개, 각뿔은 1개!', hanja: '밑 밑 + 面 낯 면', ex: '오각기둥 → 밑면은 오각형 2개' },
    { term: '옆면', unit: 2, label: '옆면', easy: '두 밑면(각뿔은 밑면과 꼭대기)을 옆에서 이어 주는 면이에요.', hook: '📐 각기둥 옆면 = 직사각형 □개 / 각뿔 옆면 = 삼각형 □개', hanja: '곁 옆 + 面 낯 면', ex: '육각기둥 → 옆면 직사각형 6개' },
    { term: '전개도', unit: 2, label: '전개도', easy: '입체도형을 잘라서 평평하게 펼쳐 놓은 그림이에요.', hook: '📄 옆면이 직사각형이면 각기둥, 삼각형이면 각뿔!', hanja: '展 펼칠 전 + 開 열 개 + 圖 그림 도', ex: '사각기둥 전개도: 직사각형 4개 + 사각형 2개' },
    { term: '소수의 나눗셈', unit: 3, label: '소수의 나눗셈', easy: '소수를 자연수로 자리값끼리 나누는 것이에요. 나누어떨어지지 않으면 0을 붙여요.', hook: '🔢 자리값끼리 → 0을 붙여 계속 → 소수점은 나누어지는 수와 같은 자리!', hanja: '小 작을 소 + 數 셈 수', ex: '4.8 ÷ 5 = 0.96 (0을 붙여 계속!)' },
    { term: '소수점', unit: 3, label: '소수점', easy: '소수에서 정수 부분과 소수 부분을 나눠 주는 점(·)이에요.', hook: '📍 몫의 소수점은 나누어지는 수의 소수점과 같은 자리!', hanja: '小 작을 소 + 數 셈 수 + 點 점 점', ex: '12.6 ÷ 3 = 4.2 (소수점 위치 그대로)' },
    { term: '소수 첫째 자리', unit: 3, label: '소수 첫째 자리', easy: '소수점 바로 오른쪽 첫 번째 자리(0.1의 자리)예요.', hook: '1️⃣ 소수점 바로 아래 첫 번째 숫자!', hanja: '小 작을 소 + 數 셈 수', ex: '3.25 → 소수 첫째 자리 수는 2' },
    { term: '소수 둘째 자리', unit: 3, label: '소수 둘째 자리', easy: '소수점 오른쪽 두 번째 자리(0.01의 자리)예요.', hook: '2️⃣ 반올림은 바로 아래 자리 수만 봐요!', hanja: '小 작을 소 + 數 셈 수', ex: '5.2 ÷ 3 = 1.733… → 소수 둘째 자리 3 → 버림 → 1.7' },
    { term: '반올림', unit: 3, label: '반올림', easy: '구하려는 자리 바로 아래 자리 수가 5 이상이면 올리고, 4 이하면 버리는 어림이에요.', hook: '🎯 5 이상 ↑ 올림 / 4 이하 ↓ 버림', hanja: '半 반 반 + 上 위 상 (Half-up)', ex: '1.733… → 소수 첫째 자리까지 반올림 → 1.7' },
    { term: '비', unit: 4, label: '비', easy: '두 수를 차례대로 짝지어 ‘:’로 나타낸 것이에요. a : b는 ‘a 대 b’라고 읽어요.', hook: '⚖️ 앞 수 : 뒤 수 — 차례를 바꾸면 다른 비!', hanja: '比 견줄 비', ex: '사과 3개 : 배 4개 → 3 : 4' },
    { term: '기준량', unit: 4, label: '기준량', easy: '비교할 때 기준이 되는 양이에요. ‘~의’, ‘~에 대한’, ‘~을 기준으로’ 바로 앞(또는 ‘:’ 뒤)에 있어요.', hook: '🎯 기준량 = ‘~의’ 앞 · ‘:’ 뒤! 비율의 분모!', hanja: '基 터 기 + 準 법 준 + 量 헤아릴 량', ex: '전체 25명 중 15명 → 기준량은 25명' },
    { term: '비교하는 양', unit: 4, label: '비교하는 양', easy: '기준량과 견주어 보는 양이에요. 비율을 구할 때 기준량으로 나누는 수예요.', hook: '🔍 비교하는 양 ÷ 기준량 = 비율!', hanja: '比 견줄 비 + 較 견줄 교 + 量 헤아릴 량', ex: '15명 ÷ 25명 = 0.6 = 60%' },
    { term: '비율', unit: 4, label: '비율', easy: '(비교하는 양) ÷ (기준량)으로 구한 값이에요. 분수·소수로 나타내요.', hook: '➗ 비율 = 비교하는 양 ÷ 기준량', hanja: '比 견줄 비 + 率 거느릴 률', ex: '3 : 4 → 3 ÷ 4 = 3/4 = 0.75' },
    { term: '백분율', unit: 4, label: '백분율', easy: '비율에 100을 곱해 %로 나타낸 것이에요. 전체를 100으로 보았을 때의 비율이에요.', hook: '💯 비율 × 100 → %! 0.6 → 60%', hanja: '百 일백 백 + 分 나눌 분 + 率 거느릴 률', ex: '0.35 = 35% · 3/4 = 75%' },
    { term: '띠그래프', unit: 5, label: '띠그래프', easy: '전체를 100%로 하여 각 항목의 백분율만큼 띠의 길이를 나눈 그래프예요.', hook: '📊 띠의 길이 = 백분율! 합은 100%', hanja: '띠 띠(우리말) + 圖 그림 도', ex: '스트라이크 60% · 볼 40% → 띠 길이 6 : 4' },
    { term: '원그래프', unit: 5, label: '원그래프', easy: '전체를 360°인 원으로 보고 각 항목의 백분율만큼 중심각을 나눈 그래프예요.', hook: '🥧 1% = 3.6°! 중심각 합 = 360°', hanja: '圓 둥글 원 + 圖 그림 도', ex: '25% → 25 × 3.6° = 90°' },
    { term: '부피', unit: 6, label: '부피', easy: '입체도형이 차지하는 공간의 크기예요. 한 모서리가 1 cm인 정육면체가 몇 개 들어가는지로 재요.', hook: '📦 부피 = 가로 × 세로 × 높이!', hanja: '負 질 부(가질 부) + 積 쌓을 적', ex: '가로 5, 세로 3, 높이 2 → 30 cm³' },
    { term: '겉넓이', unit: 6, label: '겉넓이', easy: '입체도형의 겉면 전체(모든 면)의 넓이를 더한 것이에요.', hook: '🎁 겉넓이 = 모든 면의 넓이 합! (직육면체 2×(세 쌍))', hanja: '겉 겉(우리말) + 넓이(우리말)', ex: '가로 5, 세로 4, 높이 3 → 2×(20+12+15) = 94 cm²' },
    { term: 'cm³', unit: 6, label: 'cm³ (세제곱센티미터)', easy: '한 모서리가 1 cm인 정육면체의 부피를 1 cm³라고 해요. 부피의 단위예요.', hook: '📐 부피는 cm³ — cm 위에 작은 3!', hanja: 'c 센티 + m 미터 + 3 세제곱', ex: '1 cm × 1 cm × 1 cm = 1 cm³' },
    { term: 'm³', unit: 6, label: 'm³ (세제곱미터)', easy: '한 모서리가 1 m인 정육면체의 부피예요. 1 m³ = 1,000,000 cm³예요.', hook: '📐 1 m³ = 100 × 100 × 100 = 1,000,000 cm³', hanja: 'm 미터 + 3 세제곱', ex: '1 m³ = 1,000,000 cm³' }
  ];

  var UNITS_META = [
    { id: 'x1', num: 1, kicker: '1단원', title: '분수의 나눗셈', desc: '(분수)÷(자연수), 대분수 나눗셈까지 — 분모로 나누기 원리를 막대 그림으로 하나하나!', mech: '🍕 막대 나눗셈 · 분모로 나누기 원리', playable: true },
    { id: 'x2', num: 2, kicker: '2단원', title: '각기둥과 각뿔', desc: '밑면·옆면·모서리·꼭짓점부터 각기둥·각뿔의 규칙(□), 전개도 판별까지!', mech: '🧊 입체도형 세기 · 📐 전개도 판별', playable: true },
    { id: 'x3', num: 3, kicker: '3단원', title: '소수의 나눗셈', desc: '(소수)÷(자연수), 0을 붙여 계속 나누기, 몫의 반올림까지!', mech: '🔢 자리값 표 · 🎯 반올림', playable: true },
    { id: 'x4', num: 4, kicker: '4단원', title: '비와 비율', desc: '비·비율·백분율 — 문장 색칠 해체기부터 100칸 모눈·이중 수직선·할인·타율·소금물까지 한 장에 하나씩!', mech: '⚾ 스트라이크·볼 100구 · 100칸 모눈 · 비율 표', playable: true },
    { id: 'x5', num: 5, kicker: '5단원', title: '여러 가지 그래프', desc: '띠그래프와 원그래프 — 1% = 3.6°부터 항목의 수·중심각 구하기까지!', mech: '📊 띠그래프 100% · 원그래프 360°', playable: true },
    { id: 'x6', num: 6, kicker: '6단원', title: '직육면체의 부피와 겉넓이', desc: '1 cm³ 쌓기나무부터 m³ 세 번 곱하기, 3D+전개도 겉넓이까지!', mech: '📦 3겹 레이어 · 🧊 3D+평면도 겉넓이', playable: true }
  ];
  var UNIT_TITLES = { 1: '분수의 나눗셈', 2: '각기둥과 각뿔', 3: '소수의 나눗셈', 4: '비와 비율', 5: '여러 가지 그래프', 6: '직육면체의 부피와 겉넓이' };
  var CONCEPT_LABELS = { x1: '1단원 · 분수의 나눗셈', x2: '2단원 · 각기둥과 각뿔', x3: '3단원 · 소수의 나눗셈', x4: '4단원 · 비와 비율', x5: '5단원 · 여러 가지 그래프', x6: '6단원 · 직육면체의 부피와 겉넓이' };
  var GLOSSARY_TITLES = { 1: '1단원 · 분수의 나눗셈', 2: '2단원 · 각기둥과 각뿔', 3: '3단원 · 소수의 나눗셈', 4: '4단원 · 비와 비율', 5: '5단원 · 여러 가지 그래프', 6: '6단원 · 직육면체의 부피와 겉넓이' };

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
    ],
    x4: [
      { id: 'x4-c1', render: cardX4c1 }, { id: 'x4-c2', render: cardX4c2 }, { id: 'x4-c3', render: cardX4c3 },
      { id: 'x4-c4', render: cardX4c4 }, { id: 'x4-c5', render: cardX4c5 }, { id: 'x4-c6', render: cardX4c6 },
      { id: 'x4-c7', render: cardX4c7 }, { id: 'x4-c8', render: cardX4c8 }, { id: 'x4-c9', render: cardX4c9 },
      { id: 'x4-c10', render: cardX4c10 }, { id: 'x4-c11', render: cardX4c11 }, { id: 'x4-c12', render: cardX4c12 },
      { id: 'x4-c13', render: cardX4c13 }, { id: 'x4-c14', render: cardX4c14 }
    ],
    x5: [
      { id: 'x5-c1', render: cardX5c1 }, { id: 'x5-c2', render: cardX5c2 }, { id: 'x5-c3', render: cardX5c3 },
      { id: 'x5-c4', render: cardX5c4 }, { id: 'x5-c5', render: cardX5c5 }
    ],
    x6: [
      { id: 'x6-c1', render: cardX6c1 }, { id: 'x6-c2', render: cardX6c2 }, { id: 'x6-c3', render: cardX6c3 },
      { id: 'x6-c4', render: cardX6c4 }, { id: 'x6-c5', render: cardX6c5 }
    ]
  };

  /* ============================================================
     학기 메타 등록 — status: 'open' (4~6단원은 로비 지도에 '준비 중' 자리만)
     ============================================================ */
  window.EAGLES_SEMESTERS = window.EAGLES_SEMESTERS || {};
  window.EAGLES_SEMESTERS['6-1'] = {
    id: '6-1', grade: 6, semester: 1, short: '6-1', label: '6학년 1학기', status: 'open', badge: 'OPEN',
    badgeIcon: '📙', badgeLabel: '6학년 1학기 · 전 6단원 OPEN',
    title: '초6 1학기 수학 · 전 6단원', logoSub: '초6 1학기 수학 · 전 6단원',
    desc: '분수의 나눗셈 · 각기둥과 각뿔 · 소수의 나눗셈 · 비와 비율 · 여러 가지 그래프 · 직육면체의 부피와 겉넓이',
    longDesc: '분수의 나눗셈 · 각기둥과 각뿔 · 소수의 나눗셈 · 비와 비율 · 여러 가지 그래프 · 직육면체의 부피와 겉넓이',
    soonNote: '',
    unitCount: 6, units: UNITS_META, stages: {},
    conceptLabels: CONCEPT_LABELS, derbyUnitTitles: UNIT_TITLES, glossaryUnitTitles: GLOSSARY_TITLES,
    terms: TERMS61, playerUnits: [],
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
    id: '6-1', unitCount: 6, unitsMeta: UNITS_META, concepts: CONCEPTS61, terms: TERMS61,
    labels: CONCEPT_LABELS, unitTitles: UNIT_TITLES,
    gen: gen, deep: deep, story: story, genTemplate: genTemplate,
    templates: TEMPLATES.map(function (t) { return { id: t.id, unit: t.unit, tier: t.tier }; }),
    pools: POOLS, storyDefs: STORY_DEFS, diag: {}, easy: S61_EASY
  };
})();
