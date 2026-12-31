/* ============================================================
   학습야구왕 data/6-2.js — 6학년 2학기 (OPEN · 1~3단원)
   1단원 분수의 나눗셈 · 2단원 소수의 나눗셈 · 3단원 공간과 입체
   (4~6단원은 로비 지도에 '준비 중' 자리만 표시)
   - window.EAGLES_SEMESTERS['6-2'] : 학기 메타 · 단원 · 용어(단어 비밀해독집)
   - window.EAGLES_62 : 문제 생성기(gen/deep/story/genTemplate) + 인터랙티브 개념 카드(concepts)
                        + 오답 진단(diag) + 쉬운 풀이(easy)  ← v5.10.0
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
  function fH(n, d) { var r = reduceFrac(n, d); return r.d === 1 ? String(r.n) : fracHTML(r.n, r.d); }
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
  /* 단위가 붙는 분수 옵션 (접시·컵·도막 등) */
  function fOptU(n, d, u) {
    var r = reduceFrac(n, d), o = fOpt(n, d);
    o.h = fracHOf(r.n, r.d) + '<span class="s62-unit">' + u + '</span>';
    o.txt = fracTxtOf(r.n, r.d) + u;
    return o;
  }
  function fWU(n, d, u, why, tip) {
    var r = reduceFrac(n, d);
    return { h: fracHOf(r.n, r.d) + '<span class="s62-unit">' + u + '</span>', txt: fracTxtOf(r.n, r.d) + u, why: why, tip: tip || '' };
  }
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
  /* 소수점을 오른쪽으로 k칸 옮긴 문자열 (부동소수 오차 없이) "2.4",2 → "240" */
  function shiftDec(s, k) {
    var p = String(s).split('.'), ip = p[0], fp = p[1] || '';
    while (fp.length < k) fp += '0';
    var out = ip + fp.slice(0, k) + '.' + fp.slice(k);
    out = out.replace(/\.$/, '').replace(/^0+(?=\d)/, '');
    return out;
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
    if (out.length < 4) throw new Error('EAGLES_62: 보기 4개를 만들지 못했습니다 — ' + correct.txt);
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

  /* ---------- 글자 폭 어림 ---------- */
  function tw(t, fs) {
    t = String(t); var n = 0;
    for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); n += (c === 32 || c === 44 || c === 46) ? 0.32 : (c >= 0x3131 ? 1.0 : 0.64); }
    return n * fs + 4;
  }

  /* ---------- 분수 막대 HTML (전체 = 1) — 6-2 개념 카드 · 쉬운 풀이 공용 ---------- */
  function barsHTML(n, d, opt) {
    opt = opt || {};
    var cls = opt.cls || 's62-bar';
    var h = '';
    var per = Math.max(1, Math.ceil(n / d));
    for (var k = 0; k < per; k++) {
      var c = Math.min(d, n - k * d);
      h += '<span class="' + cls + '"><i class="' + (opt.color || 'on') + '" style="flex:' + c + '"></i><i style="flex:' + (d - c) + '"></i></span>';
    }
    return '<span class="s62-bars">' + h + '</span>';
  }

  /* ============================================================
     공간과 입체 — 쌓기나무 모델 & 진짜 아이소메트릭 3D 엔진 (v5.10.0)
     H[j][i] = (i열: 가로 → 오른쪽-아래, j행: 세로 → 왼쪽-아래) 기둥의 높이(층수)
     ============================================================ */
  function hCols(H) { return H && H[0] ? H[0].length : 0; }
  function hRows(H) { return H ? H.length : 0; }
  function hTotal(H) { var s = 0; for (var j = 0; j < H.length; j++) for (var i = 0; i < H[j].length; i++) s += H[j][i]; return s; }
  function hMax(H) { var m = 0; for (var j = 0; j < H.length; j++) for (var i = 0; i < H[j].length; i++) if (H[j][i] > m) m = H[j][i]; return m; }
  function hTopCount(H) { var s = 0; for (var j = 0; j < H.length; j++) for (var i = 0; i < H[j].length; i++) if (H[j][i] > 0) s++; return s; }
  function hLayerCount(H, k) { /* k: 1층부터 */ var s = 0; for (var j = 0; j < H.length; j++) for (var i = 0; i < H[j].length; i++) if (H[j][i] >= k) s++; return s; }
  function hFrontCols(H) { var a = hCols(H), b = hRows(H), out = []; for (var i = 0; i < a; i++) { var m = 0; for (var j = 0; j < b; j++) if (H[j][i] > m) m = H[j][i]; out.push(m); } return out; }
  function hSideCols(H) { var a = hCols(H), b = hRows(H), out = []; for (var j = 0; j < b; j++) { var m = 0; for (var i = 0; i < a; i++) if (H[j][i] > m) m = H[j][i]; out.push(m); } return out; }
  function hFrontCount(H) { var c = hFrontCols(H), s = 0; for (var i = 0; i < c.length; i++) s += c[i]; return s; }
  function hSideCount(H) { var c = hSideCols(H), s = 0; for (var i = 0; i < c.length; i++) s += c[i]; return s; }
  function hAboveCount(H) { return hTotal(H) - hTopCount(H); } /* 2층 이상(위로 더 쌓은) 쌓기나무 */
  /* 보이지 않는 쌓기나무: 위·앞(오른쪽-아래)·옆(왼쪽-아래) 세 면이 모두 다른 쌓기나무에 가려진 것 */
  function hIsHidden(H, i, j, k) {
    var b = hRows(H), a = hCols(H);
    if (k + 1 >= H[j][i]) return false;
    var fc = (j + 1 < b) && H[j + 1][i] > k;
    var sc = (i + 1 < a) && H[j][i + 1] > k;
    return fc && sc;
  }
  function hHiddenList(H) {
    var out = [];
    for (var k = 0; k < hMax(H); k++) for (var j = 0; j < hRows(H); j++) for (var i = 0; i < hCols(H); i++) if (hIsHidden(H, i, j, k)) out.push([i, j, k]);
    return out;
  }

  /* ---------- 진짜 아이소메트릭 3D 쌓기나무 ----------
     opt: { u, W, VH, topPad, padB, layer(0-based 강조 층), dimOthers, cell:[i,j] 강조 기둥,
            hiddenHl:true (숨은 쌓기나무 주황 강조), hiddenOnly:true, label:'', bg } */
  function isoStackSVG(H, opt) {
    opt = opt || {};
    var a = hCols(H), b = hRows(H), c = Math.max(1, hMax(H));
    var u = opt.u || 26;
    var c30 = u * 0.8660254, s30 = u * 0.5;
    var spanW = (a + b) * c30, spanH = c * u + (a + b) * s30;
    var padX = opt.padX != null ? opt.padX : 10, topPad = opt.topPad != null ? opt.topPad : 10, padB = opt.padB != null ? opt.padB : 10;
    var W = opt.W || Math.round(spanW + padX * 2);
    var VH = opt.VH || Math.round(topPad + spanH + padB);
    var ox = opt.ox != null ? opt.ox : (W - spanW) / 2 + b * c30;
    var oy = opt.oy != null ? opt.oy : topPad + c * u;
    function P(i, j, k) { return [ox + (i - j) * c30, oy + (i + j) * s30 - k * u]; }
    function pt(p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }
    var cubes = [];
    for (var k = 0; k < c; k++) for (var i = 0; i < a; i++) for (var j = 0; j < b; j++) if (k < H[j][i]) cubes.push([i, j, k]);
    cubes.sort(function (p, q) { return (p[0] + p[1] + p[2]) - (q[0] + q[1] + q[2]) || p[2] - q[2] || (p[0] + p[1]) - (q[0] + q[1]); });
    var defTop = opt.topC || '#bfdbfe', defFront = opt.frontC || '#60a5fa', defSide = opt.sideC || '#3b82f6', defEdge = opt.edgeC || '#1e3a8a';
    var hlTop = opt.hlTop || '#fed7aa', hlFront = opt.hlFront || '#fb923c', hlSide = opt.hlSide || '#ea580c', hlEdge = opt.hlEdge || '#9a3412';
    var dimTop = '#f1f5f9', dimFront = '#e2e8f0', dimSide = '#cbd5e1', dimEdge = '#cbd5e1';
    var s = '';
    cubes.forEach(function (cb) {
      var ci = cb[0], cj = cb[1], ck = cb[2];
      var e = opt.edgePx != null ? opt.edgePx : (u >= 34 ? 1.2 : 0.9);
      var isHl = false, isDim = false;
      if (opt.hiddenHl || opt.hiddenOnly) {
        var hid = hIsHidden(H, ci, cj, ck);
        if (opt.hiddenOnly) { if (!hid) isDim = true; else isHl = true; }
        else if (hid) isHl = true;
        if (opt.ghost && !isHl) isDim = true;
      }
      if (opt.layer != null) { if (ck === opt.layer) isHl = true; else if (opt.dimOthers !== false) isDim = true; }
      if (opt.cell && ci === opt.cell[0] && cj === opt.cell[1]) isHl = true;
      var tc = isHl ? hlTop : (isDim ? dimTop : defTop);
      var fc = isHl ? hlFront : (isDim ? dimFront : defFront);
      var sc = isHl ? hlSide : (isDim ? dimSide : defSide);
      var ec = isHl ? hlEdge : (isDim ? dimEdge : defEdge);
      var op = isDim ? (opt.ghost ? ' fill-opacity="0.18"' : ' fill-opacity="0.55"') : '';
      var sw = isHl ? (e + 0.5) : e;
      s += '<polygon points="' + pt(P(ci, cj, ck + 1)) + ' ' + pt(P(ci + 1, cj, ck + 1)) + ' ' + pt(P(ci + 1, cj + 1, ck + 1)) + ' ' + pt(P(ci, cj + 1, ck + 1)) + '" fill="' + tc + '"' + op + ' stroke="' + ec + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
      s += '<polygon points="' + pt(P(ci, cj + 1, ck)) + ' ' + pt(P(ci + 1, cj + 1, ck)) + ' ' + pt(P(ci + 1, cj + 1, ck + 1)) + ' ' + pt(P(ci, cj + 1, ck + 1)) + '" fill="' + fc + '"' + op + ' stroke="' + ec + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
      s += '<polygon points="' + pt(P(ci + 1, cj, ck)) + ' ' + pt(P(ci + 1, cj + 1, ck)) + ' ' + pt(P(ci + 1, cj + 1, ck + 1)) + ' ' + pt(P(ci + 1, cj, ck + 1)) + '" fill="' + sc + '"' + op + ' stroke="' + ec + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
    });
    var svg = '<svg class="r4-svg s52-svg s62-iso" viewBox="0 0 ' + W + ' ' + VH + '" role="img" aria-label="' + esc(opt.aria || '쌓기나무로 만든 입체도형') + '">' + s + '</svg>';
    return { svg: svg, P: P, W: W, VH: VH, u: u };
  }

  /* ---------- 평면 3방향 모양 (위 · 앞 · 옆) ---------- */
  function topViewSVG(H, opt) {
    opt = opt || {}; var cs = opt.cs || 26, b = hRows(H), a = hCols(H), pad = opt.pad != null ? opt.pad : 6;
    var ghost = opt.ghost !== false;
    var W = a * cs + pad * 2, VH = b * cs + pad * 2;
    var s = '<svg class="r4-svg s52-svg s62-view" viewBox="0 0 ' + W + ' ' + VH + '" role="img" aria-label="' + esc(opt.aria || '위에서 본 모양') + '">';
    for (var j = 0; j < b; j++) for (var i = 0; i < a; i++) {
      var x = pad + i * cs, y = pad + j * cs, h = H[j][i];
      var hl = opt.cell && opt.cell[0] === i && opt.cell[1] === j;
      if (h > 0) s += '<rect x="' + x + '" y="' + y + '" width="' + cs + '" height="' + cs + '" fill="' + (hl ? '#fb923c' : (opt.fill || '#bfdbfe')) + '" stroke="' + (hl ? '#9a3412' : '#1e3a8a') + '" stroke-width="2"/>';
      else if (ghost) s += '<rect x="' + x + '" y="' + y + '" width="' + cs + '" height="' + cs + '" fill="none" stroke="#e2e8f0" stroke-width="1.4" stroke-dasharray="4 4"/>';
      if (opt.nums && h > 0) s += '<text x="' + (x + cs / 2) + '" y="' + (y + cs / 2 + cs * 0.23).toFixed(1) + '" text-anchor="middle" font-size="' + Math.round(cs * 0.52) + '" font-weight="900" fill="' + (hl ? '#fff' : '#0b1930') + '">' + h + '</text>';
    }
    return s + '</svg>';
  }
  function barsViewSVG(cols, opt) { /* 앞·옆에서 본 모양 — cols: 열별 높이 배열 (왼쪽→오른쪽 순서 그대로) */
    opt = opt || {}; var cs = opt.cs || 26, n = cols.length, mx = 1, i, k;
    for (i = 0; i < n; i++) if (cols[i] > mx) mx = cols[i];
    var pad = opt.pad != null ? opt.pad : 6;
    var W = n * cs + pad * 2, VH = mx * cs + pad * 2;
    var s = '<svg class="r4-svg s52-svg s62-view" viewBox="0 0 ' + W + ' ' + VH + '" role="img" aria-label="' + esc(opt.aria || '옆에서 본 모양') + '">';
    for (i = 0; i < n; i++) for (k = 0; k < cols[i]; k++) {
      var x = pad + i * cs, y = pad + (mx - 1 - k) * cs;
      var hl = opt.col === i;
      s += '<rect x="' + x + '" y="' + y + '" width="' + cs + '" height="' + cs + '" fill="' + (hl ? '#fb923c' : (opt.fill || '#93c5fd')) + '" stroke="#1e3a8a" stroke-width="2"/>';
    }
    return s + '</svg>';
  }
  function frontViewSVG(H, opt) { opt = opt || {}; opt.aria = opt.aria || '앞에서 본 모양'; return barsViewSVG(hFrontCols(H), opt); }
  function sideViewSVG(H, opt) { opt = opt || {}; var sc = hSideCols(H).slice().reverse(); opt.aria = opt.aria || '옆에서 본 모양'; return barsViewSVG(sc, opt); }

  /* ---------- 6-2 개념 카드: 같은 단원의 더 쉬운 카드로 점프 ---------- */
  function s62Link(unitKey, idx, label) {
    return '<button type="button" class="s62-link62" data-s62-jump="' + unitKey + ':' + idx + '">👉 아직 헷갈려? 더 쉬운 카드: <b>' + label + '</b> →</button>';
  }
  function s62WireJump(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('[data-s62-jump]').forEach(function (bt) {
      bt.addEventListener('click', function () { var p = String(bt.getAttribute('data-s62-jump')).split(':'); try { SFX.swoosh(); } catch (e) {} s62Jump(p[0], Number(p[1])); });
    });
  }
  function s62Jump(unitKey, idx) {
    try {
      var V = window.__eagles && window.__eagles.v53, ov = typeof ConceptOverlay !== 'undefined' ? ConceptOverlay : null;
      if (V) { V.openConcept(unitKey, idx); return; }
      if (ov) { ov.openFor(unitKey); ov.idx = idx; ov.render(); }
    } catch (e) {}
  }

  /* ============================================================
     UNIT 1 — 분수의 나눗셈 (6-2 · 2022 개정)
     (분수)÷(분수) · (자연수)÷(분수) · (대분수)÷(분수) · 왜 역수로 곱하나
     루키(easy) · 프로(hard) · 레전드(deep) · 📝 문장제(story)
     ============================================================ */
  function y1Eq(a, b, c, d) { return fracHTML(a, b) + ' ÷ ' + fracHTML(c, d); }

  /* ---------- 1-루키 ① : 분모가 같은 분수 ÷ 분수 (몇 번 덜어 낼 수 있나) ---------- */
  function y1_sameDenDiv() {
    var cands = [];
    for (var b = 5; b <= 9; b++) for (var c = 2; c <= 4; c++) for (var k = 2; k <= 5; k++) {
      var a = c * k;
      if (c >= b || a >= b) continue;
      if (gcdN(a, b) !== 1 || gcdN(c, b) !== 1) continue;
      cands.push([a, b, c, k]);
    }
    var p = pick(cands), a = p[0], b = p[1], c = p[2], k = p[3];
    var q = '다음 나눗셈의 몫은 얼마일까요?<br><b>' + fracHTML(a, b) + ' ÷ ' + fracHTML(c, b) + '</b> <span class="s62-hint">(분모가 같아요!)</span>';
    var sol = solStep('① 분모가 같아요', '1/' + b + ' 조각이 몇 개씩 들어 있는지 세면 돼요. ' + fracHTML(a, b) + '은 1/' + b + '이 ' + a + '개, ' + fracHTML(c, b) + '은 1/' + b + '이 ' + c + '개!');
    sol += solStep('② 분자끼리 나누기', a + ' ÷ ' + c + ' = <b>' + k + '</b>');
    sol += solStep('③ 몫', fracHTML(a, b) + ' ÷ ' + fracHTML(c, b) + ' = ' + a + ' ÷ ' + c + ' = <b>' + k + '</b> → ' + c + '/' + b + '이 ' + k + '번 들어 있어요!');
    sol += '<div class="sol-why">💡 분모가 같으면 조각 크기가 같아서 <b>분자끼리 나누면</b> 몫이 바로 나와요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 분모 ' + b + '끼리 나누면 안 돼요! 분모는 그대로 두고 분자만 ' + a + ' ÷ ' + c + ' = ' + k + '</div>';
    sol += '<div class="sol-final">정답: ' + k + '</div>';
    var wrongs = [
      nW(k + 1, '', '2/' + b + '를 ' + (k + 1) + '번 덜어낼 수 있다고 한 번 더 세었어요.', a + ' ÷ ' + c + ' = ' + k + ' → ' + k + '번이에요!'),
      nW(k - 1, '', '한 번 덜 덜어냈어요.', a + ' ÷ ' + c + ' = ' + k + ' → ' + c + '/' + b + '이 ' + k + '번 들어 있어요.'),
      nW(a, '', '나누어지는 수의 분자 ' + a + '를 그대로 썼어요.', '분자끼리 나누어요: ' + a + ' ÷ ' + c + ' = ' + k),
      nW(c, '', '나누는 수의 분자 ' + c + '를 그대로 썼어요.', '분자끼리 나누어요: ' + a + ' ÷ ' + c + ' = ' + k),
      nW(b, '', '분모 ' + b + '를 몫으로 썼어요.', '분모는 조각의 크기(이름)라서 그대로예요. 몫은 ' + a + ' ÷ ' + c + ' = ' + k)
    ];
    return mkQ(1, q, nOpt(k), wrongs, sol, '', { kind: 'y1_sameDenDiv', a: a, b: b, c: c, k: k });
  }

  /* ---------- 1-루키 ② : 분모가 다른 분수 ÷ 분수 — 통분하면 자연수 ---------- */
  function y1_diffDenDiv() {
    var cands = [];
    for (var d = 4; d <= 12; d++) for (var c = 1; c < d; c++) {
      if (gcdN(c, d) !== 1) continue;
      for (var k = 2; k <= 4; k++) {
        if (gcdN(k, d) === 1) continue;
        var num = k * c; if (num >= d) continue;
        var r = reduceFrac(num, d);
        if (r.d === d || r.n >= r.d) continue;
        cands.push([r.n, r.d, c, d, k, num]);
      }
    }
    var p = pick(cands), a = p[0], b = p[1], c = p[2], d = p[3], k = p[4], num = p[5], g = gcdN(num, d);
    var q = '다음 나눗셈의 몫은 얼마일까요?<br><b>' + fracHTML(a, b) + ' ÷ ' + fracHTML(c, d) + '</b> <span class="s62-hint">(분모가 달라요 → 통분!)</span>';
    var sol = solStep('① 통분하기', fracHTML(a, b) + ' = ' + fracHTML(num, d) + ' (분자·분모에 ' + g + '을 곱해요) → ' + fracHTML(num, d) + ' ÷ ' + fracHTML(c, d));
    sol += solStep('② 분자끼리 나누기', '분모가 같아졌으니 분자끼리: ' + num + ' ÷ ' + c + ' = <b>' + k + '</b>');
    sol += solStep('③ 몫', fracHTML(a, b) + ' ÷ ' + fracHTML(c, d) + ' = ' + fracHTML(num, d) + ' ÷ ' + fracHTML(c, d) + ' = <b>' + k + '</b>');
    sol += '<div class="sol-why">💡 분모가 다르면 조각 크기가 달라서 바로 나눌 수 없어요. <b>통분해서 같은 크기로</b> 만든 뒤 분자끼리 나눠요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 통분을 건너뛰고 ' + a + ' ÷ ' + c + '처럼 분자만 나누면 틀려요!</div>';
    sol += '<div class="sol-final">정답: ' + k + '</div>';
    var wrongs = [
      fW(a, c, '통분하지 않고 분자끼리 그냥 나눴어요.', '먼저 통분: ' + fracHTML(a, b) + ' = ' + fracHTML(num, d) + ' → ' + num + ' ÷ ' + c + ' = ' + k),
      nW(k + 1, '', '한 번 더 덜어낼 수 있다고 세었어요.', num + ' ÷ ' + c + ' = ' + k + ' → ' + k + '번!'),
      nW(k - 1, '', '한 번 덜 세었어요.', num + ' ÷ ' + c + ' = ' + k + ' → ' + k + '번!'),
      nW(k + 2, '', '두 번 더 크게 세었어요.', num + ' ÷ ' + c + ' = ' + k + ' → ' + k + '번!'),
      fW(num, d, '통분한 분수 ' + num + '/' + d + '를 그대로 몫으로 썼어요.', num + '/' + d + ' ÷ ' + c + '/' + d + ' = ' + num + ' ÷ ' + c + ' = ' + k),
      nW(num, '', '통분한 분자 ' + num + '를 그대로 썼어요.', num + ' ÷ ' + c + ' = ' + k + ' → 몫은 ' + k)
    ];
    return mkQ(1, q, nOpt(k), wrongs, sol, '', { kind: 'y1_diffDenDiv', a: a, b: b, c: c, d: d, k: k, num: num, g: g });
  }

  /* ---------- 1-루키 ③ : 자연수 ÷ 분수 ---------- */
  function y1_natDivFrac() {
    var cands = [];
    for (var d = 2; d <= 9; d++) for (var c = 1; c < d; c++) {
      if (gcdN(c, d) !== 1) continue;
      for (var t = 1; t <= 3; t++) {
        var n = c * t; if (n > 6) continue;
        var ans = t * d; if (ans > 30) continue;
        cands.push([n, c, d, ans]);
      }
    }
    var p = pick(cands), n = p[0], c = p[1], d = p[2], ans = p[3];
    var q = '다음 나눗셈의 몫은 얼마일까요?<br><b>' + n + ' ÷ ' + fracHTML(c, d) + '</b>';
    var sol = solStep('① 자연수를 분수로', n + ' = ' + fracHTML(n * d, d) + ' (' + n + ' × ' + d + ' = ' + (n * d) + ' → 1/' + d + '이 ' + (n * d) + '개!)');
    sol += solStep('② 분자끼리 나누기', (n * d) + ' ÷ ' + c + ' = <b>' + ans + '</b> → ' + fracHTML(c, d) + '이 ' + ans + '번 들어 있어요.');
    sol += solStep('③ 역수를 곱해도 같은 답', n + ' ÷ ' + fracHTML(c, d) + ' = ' + n + ' × ' + fH(d, c) + ' = ' + fH(n * d, c) + ' = <b>' + ans + '</b>');
    sol += '<div class="sol-why">💡 자연수 ÷ 분수 = 자연수 × 분수의 <b>역수</b>! ' + n + ' 안에 1/' + d + '이 ' + (n * d) + '개 있고, ' + c + '/' + d + '씩 묶으면 ' + (n * d) + ' ÷ ' + c + '예요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + n + '을 그대로 두고 분모만 곱하면 안 돼요. 자연수를 분모와 같은 분수 ' + fracHTML(n * d, d) + '로 바꿔요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '</div>';
    var wrongs = [
      nW(n * d, '', '역수로 바꿀 때 분모 ' + c + '로 나누는 것을 잊었어요.', n + ' × ' + d + ' = ' + (n * d) + ' → 그다음 ' + c + '로 나눠요: ' + (n * d) + ' ÷ ' + c + ' = ' + ans),
      nW(n * c, '', '역수(' + d + '/' + c + ')가 아니라 ' + c + '/' + d + '를 그대로 곱했어요.', '÷ ' + c + '/' + d + ' = × ' + d + '/' + c + ' → ' + n + ' × ' + d + ' ÷ ' + c + ' = ' + ans),
      nW(ans + 1, '', '몫을 하나 더 크게 세었어요.', n + ' × ' + d + ' ÷ ' + c + ' = ' + ans),
      nW(ans - 1, '', '몫을 하나 적게 세었어요.', n + ' × ' + d + ' ÷ ' + c + ' = ' + ans),
      nW(ans + 2, '', '몫을 두 더 크게 세었어요.', n + ' × ' + d + ' ÷ ' + c + ' = ' + ans),
      nW(c, '', '나누는 수의 분자 ' + c + '를 그대로 썼어요.', n + ' × ' + d + ' ÷ ' + c + ' = ' + ans),
      nW(d, '', '나누는 수의 분모 ' + d + '를 그대로 썼어요.', n + ' × ' + d + ' ÷ ' + c + ' = ' + ans)
    ];
    return mkQ(1, q, nOpt(ans), wrongs, sol, '', { kind: 'y1_natDivFrac', n: n, c: c, d: d, ans: ans });
  }

  /* ---------- 1-루키 ④ : 역수 구하기 ---------- */
  function y1_reciprocal() {
    if (Math.random() < 0.3) {
      /* 자연수의 역수 */
      var k = rnd(2, 9);
      var q2 = '<b>' + k + '</b>의 역수는 얼마일까요? <span class="s62-hint">(곱해서 1이 되는 수)</span>';
      var sol2 = solStep('① 역수의 뜻', '어떤 수와 곱해서 1이 되는 수예요. ' + k + ' × □ = 1');
      sol2 += solStep('② 자연수의 역수', k + ' = ' + fracHTML(k, 1) + ' → 분자와 분모를 바꾸면 ' + fracHTML(1, k));
      sol2 += '<div class="sol-why">💡 자연수 ' + k + '는 ' + k + '/1이에요. 분자와 분모를 바꾸면 <b>1/' + k + '</b>!</div>';
      sol2 += '<div class="sol-trap">🚨 실수 포인트: 자연수의 역수도 자연수 ' + k + '라고 하면 안 돼요. ' + k + ' × ' + k + ' = ' + (k * k) + '라서 1이 아니에요!</div>';
      sol2 += '<div class="sol-final">정답: ' + fracHTML(1, k) + '</div>';
      var w2 = [
        nW(k, '', '역수도 자연수 ' + k + '라고 했어요.', k + ' × ' + fracHTML(1, k) + ' = 1 → 역수는 1/' + k + '!'),
        fW(1, k + 1, '분모를 하나 더 크게 잡았어요.', k + '의 역수는 1/' + k + '이에요.'),
        fW(k + 1, k, '분수를 하나 더 크게 만들었어요.', k + ' = ' + k + '/1 → 뒤집으면 1/' + k + '!'),
        fW(2, k, '분자를 2로 썼어요.', '분자 ' + k + ', 분모 1을 뒤집으면 분자 1, 분모 ' + k + '예요.')
      ];
      return mkQ(1, q2, fOpt(1, k), w2, sol2, '', { kind: 'y1_reciprocal', mode: 'nat', k: k });
    }
    var cands = [];
    for (var a = 2; a <= 6; a++) for (var b = a + 1; b <= 9; b++) if (gcdN(a, b) === 1) cands.push([a, b]);
    var p = pick(cands), na = p[0], nb = p[1];
    var q = '<b>' + fracHTML(na, nb) + '</b>의 역수는 얼마일까요? <span class="s62-hint">(분자와 분모를 바꾸기!)</span>';
    var sol = solStep('① 역수의 뜻', fracHTML(na, nb) + ' × □ = 1이 되는 수예요.');
    sol += solStep('② 분자와 분모 바꾸기', fracHTML(na, nb) + ' → ' + fracHTML(nb, na) + ' (' + na + '×' + nb + ' / ' + nb + '×' + na + ' = 1 ✓)');
    sol += '<div class="sol-why">💡 분수의 역수는 <b>분자와 분모를 서로 바꾼 수</b>예요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + fracHTML(na, nb) + '을 그대로 쓰면 곱이 1이 아니라 ' + fracHTML(na * na, nb * nb) + '이 돼요!</div>';
    sol += '<div class="sol-final">정답: ' + fracHTML(nb, na) + '</div>';
    var wrongs = [
      fW(na, nb, '분자와 분모를 바꾸지 않고 그대로 썼어요.', '역수는 분자와 분모를 서로 바꿔요: ' + na + '/' + nb + ' → ' + nb + '/' + na),
      fW(1, nb, '분자만 1로 바꿨어요.', '분자 ' + na + '와 분모 ' + nb + '의 자리를 맞바꿔요 → ' + nb + '/' + na),
      fW(nb, 1, '분모만 1로 바꿨어요.', '분자 ' + na + '와 분모 ' + nb + '를 서로 바꿔요 → ' + nb + '/' + na),
      fW(nb, na + 1, '바꾼 뒤 분모를 하나 더 크게 했어요.', nb + '×' + na + ' = ' + (nb * na) + '인지 확인해요: ' + nb + '/' + na)
    ];
    return mkQ(1, q, fOpt(nb, na), wrongs, sol, '', { kind: 'y1_reciprocal', mode: 'frac', a: na, b: nb });
  }

  /* ---------- 1-루키 ⑤ : 대분수 ÷ 분수 (자연수 몫) ---------- */
  function y1_mixedDivFracEasy() {
    var cands = [];
    for (var w = 1; w <= 2; w++) for (var b = 2; b <= 5; b++) for (var a = 1; a < b; a++) {
      if (gcdN(a, b) !== 1) continue;
      var imp = w * b + a;
      for (var k = 2; k <= 5; k++) {
        var r = reduceFrac(imp, b * k); /* 나누는 분수 = imp/(b*k) → 몫 = k */
        if (r.n >= r.d) continue;
        if (b * k > 60) continue;
        cands.push([w, a, b, r.n, r.d, k]);
      }
    }
    var p = pick(cands), w = p[0], a = p[1], b = p[2], c = p[3], d = p[4], k = p[5];
    var imp = w * b + a;
    var q = '다음 나눗셈의 몫은 얼마일까요?<br><b>' + mixedHTML(w, a, b) + ' ÷ ' + fracHTML(c, d) + '</b>';
    var sol = solStep('① 대분수 → 가분수', mixedHTML(w, a, b) + ' = ' + fracHTML(imp, b) + ' (' + w + ' × ' + b + ' + ' + a + ' = ' + imp + ')');
    sol += solStep('② 역수를 곱하기', fracHTML(imp, b) + ' ÷ ' + fracHTML(c, d) + ' = ' + fracHTML(imp, b) + ' × ' + fracHTML(d, c) + ' = ' + fracHTML(imp * d, b * c));
    sol += solStep('③ 약분하면 몫', fracHTML(imp * d, b * c) + ' = <b>' + k + '</b>');
    sol += '<div class="sol-why">💡 대분수는 <b>가분수로 먼저 바꾸고</b>, 나누는 분수는 뒤집어 곱해요!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + w + '을 그대로 두고 분수 부분만 계산하면 안 돼요. ' + mixedHTML(w, a, b) + ' 전체를 ' + fracHTML(imp, b) + '로 바꿔요!</div>';
    sol += '<div class="sol-final">정답: ' + k + '</div>';
    var wrongs = [
      fW(imp * c, b * d, '가분수로 바꾼 뒤 역수를 곱하지 않고 그냥 곱했어요.', '÷ ' + c + '/' + d + ' = × ' + d + '/' + c + ' → ' + fracHTML(imp, b) + ' × ' + fracHTML(d, c) + ' = ' + k),
      nW(w, '', '대분수의 자연수 부분 ' + w + '을 그대로 답으로 썼어요.', '가분수 ' + fracHTML(imp, b) + '로 바꿔서 나눠야 해요 → ' + k),
      nW(k + 1, '', '몫을 하나 더 크게 세었어요.', fracHTML(imp, b) + ' ÷ ' + fracHTML(c, d) + ' = ' + fracHTML(imp * d, b * c) + ' = ' + k),
      nW(k - 1, '', '몫을 하나 적게 세었어요.', fracHTML(imp, b) + ' ÷ ' + fracHTML(c, d) + ' = ' + fracHTML(imp * d, b * c) + ' = ' + k),
      nW(w * b, '', '가분수로 바꿀 때 자연수 × 분모만 계산했어요.', w + ' × ' + b + ' + ' + a + ' = ' + imp + ' → ' + fracHTML(imp, b))
    ];
    return mkQ(1, q, nOpt(k), wrongs, sol, '', { kind: 'y1_mixedDivFracEasy', w: w, a: a, b: b, c: c, d: d, imp: imp, k: k });
  }

  /* ---------- 1-프로 ① : 분수 ÷ 분수 (몫이 분수) ---------- */
  function y1_fracDivFrac() {
    var a, b, c, d, num, den, r = { n: 0, d: 0, g: 1 }, guard = 0;
    do {
      b = rnd(3, 9); a = rnd(1, b - 1); d = rnd(2, 9); c = rnd(1, d - 1);
      if (gcdN(a, b) !== 1 || gcdN(c, d) !== 1) { guard++; r = { n: 999, d: 999, g: 1 }; continue; }
      num = a * d; den = b * c; r = reduceFrac(num, den);
      guard++;
    } while ((r.d === 1 || r.n > 99 || r.d > 99 || (a === c && b === d)) && guard < 400);
    if (r.d === 1 || r.n > 99 || r.d > 99) { a = 2; b = 3; c = 4; d = 5; num = 10; den = 12; r = reduceFrac(10, 12); }
    var ansTxt = fracTxtOf(r.n, r.d);
    var q = '다음 나눗셈의 몫을 기약분수로 나타내세요.<br><b>' + y1Eq(a, b, c, d) + '</b> ' + REQ;
    var sol = solStep('① 나눗셈을 곱셈으로', fracHTML(a, b) + ' ÷ ' + fracHTML(c, d) + ' = ' + fracHTML(a, b) + ' × ' + fracHTML(d, c) + ' (나누는 분수만 뒤집어요!)');
    sol += solStep('② 분자끼리 · 분모끼리', '(' + a + ' × ' + d + ') / (' + b + ' × ' + c + ') = ' + fracHTML(num, den));
    sol += solStep('③ 약분', r.g > 1 ? fracHTML(num, den) + ' = ' + fracHTML(r.n, r.d) + ' (' + r.g + '으로 약분)' : fracHTML(num, den) + '는 이미 기약분수예요 → ' + fracHTML(r.n, r.d));
    sol += '<div class="sol-why">💡 (분수) ÷ (분수) = (분수) × (나누는 분수의 <b>역수</b>)! 나누는 분수 ' + c + '/' + d + '만 뒤집어서 곱해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + fracHTML(a, b) + '까지 뒤집으면 안 돼요. 뒤집는 건 나누는 분수 ' + fracHTML(c, d) + ' 하나만!</div>';
    sol += '<div class="sol-final">정답: ' + fracHTML(r.n, r.d) + '</div>';
    var wrongs = [
      fW(a * c, b * d, '뒤집지 않고 분자끼리·분모끼리 곱했어요.', '÷ ' + c + '/' + d + ' = × ' + d + '/' + c + ' → (' + a + '×' + d + ')/(' + b + '×' + c + ') = ' + ansTxt),
      fW(b * c, a * d, '계산 결과의 분자와 분모를 뒤집었어요.', '(' + a + '×' + d + ')/(' + b + '×' + c + ') = ' + num + '/' + den + ' → ' + ansTxt),
      fW(b * d, a * c, '나누어지는 분수와 나누는 분수를 둘 다 뒤집었어요.', '뒤집는 건 나누는 분수 하나만: ' + a + '/' + b + ' × ' + d + '/' + c),
      fW(num, den + 1, '분모를 하나 더 크게 계산했어요.', b + ' × ' + c + ' = ' + den + ' → ' + fracHTML(num, den) + ' = ' + ansTxt),
      fW(num + 1, den, '분자를 하나 더 크게 계산했어요.', a + ' × ' + d + ' = ' + num + ' → ' + fracHTML(num, den) + ' = ' + ansTxt)
    ];
    return mkQ(1, q, fOpt(num, den), wrongs, sol, '', { kind: 'y1_fracDivFrac', a: a, b: b, c: c, d: d, num: num, den: den, rn: r.n, rd: r.d, g: r.g });
  }

  /* ---------- 1-프로 ② : 대분수 ÷ 분수 (몫이 분수) ---------- */
  function y1_mixedDivFrac() {
    var w, a, b, c, d, imp, num, den, r = { n: 0, d: 0, g: 1 }, guard = 0;
    do {
      w = pick([1, 2]); b = pick([2, 3, 4, 5]); a = rnd(1, b - 1); d = pick([3, 4, 5, 6, 7, 8, 9]); c = rnd(1, d - 1);
      if (gcdN(a, b) !== 1 || gcdN(c, d) !== 1) { guard++; r = { n: 999, d: 999, g: 1 }; continue; }
      imp = w * b + a; num = imp * d; den = b * c; r = reduceFrac(num, den);
      guard++;
    } while ((r.d === 1 || r.n > 80 || r.d > 80 || num > 200 || den > 200) && guard < 500);
    if (r.d === 1 || r.n > 80 || r.d > 80) { w = 1; a = 1; b = 2; c = 4; d = 5; imp = 3; num = 15; den = 8; r = reduceFrac(15, 8); }
    var q = '다음 나눗셈의 몫을 기약분수로 나타내세요.<br><b>' + mixedHTML(w, a, b) + ' ÷ ' + fracHTML(c, d) + '</b> ' + REQ;
    var sol = solStep('① 대분수 → 가분수', mixedHTML(w, a, b) + ' = ' + fracHTML(imp, b) + ' (' + w + ' × ' + b + ' + ' + a + ' = ' + imp + ')');
    sol += solStep('② 역수를 곱하기', fracHTML(imp, b) + ' ÷ ' + fracHTML(c, d) + ' = ' + fracHTML(imp, b) + ' × ' + fracHTML(d, c) + ' = ' + fracHTML(num, den));
    sol += solStep('③ 약분', r.g > 1 ? fracHTML(num, den) + ' = ' + fracHTML(r.n, r.d) + ' (' + r.g + '으로 약분)' : fracHTML(num, den) + '는 이미 기약분수예요 → ' + fracHTML(r.n, r.d));
    sol += '<div class="sol-why">💡 대분수는 가분수로 바꾸고, 나누는 분수의 역수를 곱해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 대분수 ' + mixedHTML(w, a, b) + '를 가분수로 바꾸지 않으면 계산할 수 없어요!</div>';
    sol += '<div class="sol-final">정답: ' + fracHTML(r.n, r.d) + '</div>';
    var wrongs = [
      fW(imp * c, b * d, '가분수로 바꾼 뒤 역수를 곱하지 않고 그냥 곱했어요.', '÷ ' + c + '/' + d + ' = × ' + d + '/' + c + ' → ' + fracHTML(num, den) + ' = ' + fracHTxt(r.n, r.d)),
      fW(den, num, '답의 분자와 분모를 뒤집었어요.', '(' + imp + '×' + d + ')/(' + b + '×' + c + ') = ' + logTxt(num, den, r)),
      fW(imp, b, '가분수로 바꾼 것에서 멈추고 나누지 않았어요.', fracHTML(imp, b) + ' ÷ ' + fracHTML(c, d) + ' = ' + fracHTML(imp, b) + ' × ' + fracHTML(d, c)),
      fW(w * d, b * c, '대분수를 가분수로 바꾸지 않고 자연수 부분만 계산했어요.', w + ' × ' + b + ' + ' + a + ' = ' + imp + ' → ' + fracHTML(imp, b) + ' × ' + fracHTML(d, c)),
      fW(num + 1, den, '분자를 하나 더 크게 계산했어요.', imp + ' × ' + d + ' = ' + num + ' → ' + fracHTML(num, den) + ' = ' + r.n + '/' + r.d)
    ];
    return mkQ(1, q, fOpt(num, den), wrongs, sol, '', { kind: 'y1_mixedDivFrac', w: w, a: a, b: b, c: c, d: d, imp: imp, num: num, den: den, rn: r.n, rd: r.d, g: r.g });
  }
  function fracHTxt(n, d) { return fracTxtOf(reduceFrac(n, d).n, reduceFrac(n, d).d); }
  function logTxt(num, den, r) { return fracTxtOf(r.n, r.d) + ' (' + num + '/' + den + ' = ' + r.n + '/' + r.d + ')'; }

  /* ---------- 1-프로 ③ : □ ÷ 분수 = 몫 → □ 구하기 ---------- */
  function y1_blankDividend() {
    var c, d, u, v, r = { n: 0, d: 0, g: 1 }, guard = 0;
    do {
      d = rnd(3, 9); c = rnd(1, d - 1); v = rnd(2, 9); u = rnd(1, v - 1);
      if (gcdN(c, d) !== 1 || gcdN(u, v) !== 1) { guard++; r = { n: 999, d: 999, g: 1 }; continue; }
      r = reduceFrac(u * c, v * d); guard++;
    } while ((r.n > 60 || r.d > 60 || u * c * v * d > 1200) && guard < 400);
    if (r.n > 60) { c = 2; d = 3; u = 1; v = 4; r = reduceFrac(2, 12); }
    var q = '<b>□ ÷ ' + fracHTML(c, d) + ' = ' + fracHTML(u, v) + '</b>일 때, □ 안에 알맞은 수는?' + REQ;
    var sol = solStep('① □ 찾기 공식', '□ ÷ (나누는 수) = 몫 → □ = 몫 × 나누는 수');
    sol += solStep('② 대입', '□ = ' + fracHTML(u, v) + ' × ' + fracHTML(c, d) + ' = ' + '(' + u + ' × ' + c + ') / (' + v + ' × ' + d + ') = ' + fracHTML(u * c, v * d));
    sol += solStep('③ 약분', r.g > 1 ? fracHTML(u * c, v * d) + ' = ' + fracHTML(r.n, r.d) + ' (' + r.g + '으로 약분)' : fracHTML(u * c, v * d) + '는 이미 기약분수예요 → ' + fracHTML(r.n, r.d));
    sol += '<div class="sol-why">💡 나눗셈의 반대는 곱셈! □ = <b>몫 × 나누는 수</b>로 구해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: □를 구할 때 몫을 나누는 수로 또 나누면 안 돼요. 곱해야 해요!</div>';
    sol += '<div class="sol-final">정답: ' + fracHTML(r.n, r.d) + '</div>';
    var wrongs = [
      fW(u * d, v * c, '□ = 몫 × 나누는 수 대신 몫 ÷ 나누는 수로 계산했어요.', '□ = ' + u + '/' + v + ' × ' + c + '/' + d + ' → (' + u + '×' + c + ')/(' + v + '×' + d + ')'),
      fW(u + c, v + d, '분수끼리 분자·분모를 그냥 더했어요.', '곱셈이에요: (' + u + '×' + c + ')/(' + v + '×' + d + ') = ' + fracHTML(u * c, v * d)),
      fW(u, v, '몫 ' + u + '/' + v + '를 그대로 □로 썼어요.', '□ = 몫 × 나누는 수 = ' + u + '/' + v + ' × ' + c + '/' + d),
      fW(c, d, '나누는 수 ' + c + '/' + d + '를 그대로 □로 썼어요.', '□ = 몫 × 나누는 수 = ' + u + '/' + v + ' × ' + c + '/' + d),
      fW(u * c, v * d + 1, '분모를 하나 더 크게 계산했어요.', v + ' × ' + d + ' = ' + (v * d) + ' → ' + fracHTML(u * c, v * d) + ' = ' + fracTxtOf(r.n, r.d))
    ];
    return mkQ(1, q, fOpt(u * c, v * d), wrongs, sol, '', { kind: 'y1_blankDividend', c: c, d: d, u: u, v: v, un: u * c, ud: v * d, rn: r.n, rd: r.d, g: r.g });
  }

  /* ---------- 1-프로 ④ : 분수 ÷ □ = 몫 → □ 구하기 ---------- */
  function y1_blankDivisor() {
    var a, b, u, v, num, den, r = { n: 0, d: 0, g: 1 }, guard = 0;
    do {
      b = rnd(2, 9); a = rnd(1, b - 1); v = rnd(2, 9); u = rnd(1, v - 1);
      if (gcdN(a, b) !== 1 || gcdN(u, v) !== 1) { guard++; r = { n: 999, d: 999, g: 1 }; continue; }
      if (a * v === b * u) { guard++; r = { n: 999, d: 999, g: 1 }; continue; } /* 몫 = 1 이면 □도 1 이라 제외 */
      num = a * v; den = b * u; r = reduceFrac(num, den); guard++;
    } while ((r.n > 60 || r.d > 60 || r.d === 1) && guard < 400);
    if (r.n > 60 || r.d > 60 || r.d === 1) { a = 2; b = 3; u = 4; v = 5; num = 10; den = 12; r = reduceFrac(10, 12); }
    var q = '<b>' + fracHTML(a, b) + ' ÷ □ = ' + fracHTML(u, v) + '</b>일 때, □ 안에 알맞은 수는?' + REQ;
    var sol = solStep('① □ 찾기 공식', '(나누어지는 수) ÷ □ = 몫 → □ = (나누어지는 수) ÷ 몫');
    sol += solStep('② 대입', '□ = ' + fracHTML(a, b) + ' ÷ ' + fracHTML(u, v) + ' = ' + fracHTML(a, b) + ' × ' + fracHTML(v, u) + ' = ' + fracHTML(num, den));
    sol += solStep('③ 약분', r.g > 1 ? fracHTML(num, den) + ' = ' + fH(r.n, r.d) + ' (' + r.g + '으로 약분)' : fracHTML(num, den) + '는 이미 기약분수예요 → ' + fH(r.n, r.d));
    sol += '<div class="sol-why">💡 □ = 나누어지는 수 ÷ 몫! 나눗셈을 한 번 더 하면 □가 나와요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: □ = ' + fracHTML(a, b) + ' × ' + fracHTML(u, v) + '처럼 그냥 곱하면 안 돼요. 몫 ' + fracHTML(u, v) + '로 나눠요!</div>';
    sol += '<div class="sol-final">정답: ' + fH(r.n, r.d) + '</div>';
    var wrongs = [
      fW(a * u, b * v, '□ = 나누어지는 수 ÷ 몫 대신 그냥 곱했어요.', '□ = ' + a + '/' + b + ' ÷ ' + u + '/' + v + ' = ' + a + '/' + b + ' × ' + v + '/' + u),
      fW(b * u, a * v, '계산 결과를 뒤집었어요.', '(' + a + '×' + v + ')/(' + b + '×' + u + ') = ' + num + '/' + den + ' = ' + fracTxtOf(r.n, r.d)),
      fW(u, v, '몫 ' + u + '/' + v + '를 그대로 □로 썼어요.', '□ = ' + a + '/' + b + ' ÷ ' + u + '/' + v + ' = ' + a + '/' + b + ' × ' + v + '/' + u),
      fW(a, b, '나누어지는 수 ' + a + '/' + b + '를 그대로 □로 썼어요.', '□ = ' + a + '/' + b + ' ÷ ' + u + '/' + v + ' = ' + a + '/' + b + ' × ' + v + '/' + u),
      fW(num + 1, den, '분자를 하나 더 크게 계산했어요.', a + ' × ' + v + ' = ' + num + ' → ' + fracHTML(num, den) + ' = ' + fracTxtOf(r.n, r.d))
    ];
    return mkQ(1, q, fOpt(num, den), wrongs, sol, '', { kind: 'y1_blankDivisor', a: a, b: b, u: u, v: v, num: num, den: den, rn: r.n, rd: r.d, g: r.g });
  }

  /* ---------- 1-프로 ⑤ : 두 몫의 크기 비교 (나누어지는 수가 같을 때) ---------- */
  function y1_compareQuotient() {
    var a, b, c, d, e, f, guard = 0;
    do {
      b = rnd(2, 9); a = rnd(1, b - 1); d = rnd(2, 9); c = rnd(1, d - 1); f = rnd(2, 9); e = rnd(1, f - 1);
      if (gcdN(a, b) !== 1 || gcdN(c, d) !== 1 || gcdN(e, f) !== 1) { guard++; continue; }
      if (d * e === f * c) { guard++; continue; } /* 두 몫이 같으면 제외 */
      guard++;
    } while (guard < 300 && (c === e && d === f));
    var v1 = reduceFrac(a * d, b * c), v2 = reduceFrac(a * f, b * e);
    var leftBig = d * e > f * c; /* a/b ÷ c/d > a/b ÷ e/f  ⇔ d/c > f/e ⇔ de > fc */
    var q = '㉠ <b>' + fracHTML(a, b) + ' ÷ ' + fracHTML(c, d) + '</b>　㉡ <b>' + fracHTML(a, b) + ' ÷ ' + fracHTML(e, f) + '</b><br>몫이 더 큰 쪽은 어느 것일까요?';
    var sol = solStep('① ㉠의 몫', fracHTML(a, b) + ' × ' + fracHTML(d, c) + ' = ' + fracHTML(v1.n, v1.d) + ' (' + fracTxtOf(v1.n, v1.d) + ')');
    sol += solStep('② ㉡의 몫', fracHTML(a, b) + ' × ' + fracHTML(f, e) + ' = ' + fracHTML(v2.n, v2.d) + ' (' + fracTxtOf(v2.n, v2.d) + ')');
    sol += solStep('③ 비교', '두 몫 ' + fracTxtOf(v1.n, v1.d) + ', ' + fracTxtOf(v2.n, v2.d) + ' 중 ' + (leftBig ? '㉠' : '㉡') + '이 더 커요! (나누는 수가 작을수록 몫이 커요)');
    sol += '<div class="sol-why">💡 나누어지는 수가 같으면 <b>나누는 수가 작을수록 몫이 커요</b>.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 나누는 수 ' + (leftBig ? fracTxtOf(c, d) + ' < ' + fracTxtOf(e, f) : fracTxtOf(e, f) + ' < ' + fracTxtOf(c, d)) + ' 처럼 작은 쪽으로 나눈 몫이 더 커요!</div>';
    sol += '<div class="sol-final">정답: ' + (leftBig ? '㉠' : '㉡') + ' (' + fracTxtOf(leftBig ? v1.n : v2.n, leftBig ? v1.d : v2.d) + ')</div>';
    var smallSide = leftBig ? '㉡' : '㉠';
    var smallVal = leftBig ? v2 : v1, bigVal = leftBig ? v1 : v2;
    var wrongs = [
      tW(smallSide, smallSide, '나누는 수가 더 큰 쪽을 골랐어요. 작은 수로 나눌수록 몫이 커요.', (leftBig ? '㉠' : '㉡') + '의 몫 ' + fracTxtOf(bigVal.n, bigVal.d) + ' > ' + fracTxtOf(smallVal.n, smallVal.d)),
      tW('둘이 같아요', '둘이 같아요', '두 몫이 같다고 했어요. 나누는 수가 달라서 몫도 달라요.', '㉠ = ' + fracTxtOf(v1.n, v1.d) + ', ㉡ = ' + fracTxtOf(v2.n, v2.d) + ' → 서로 달라요!'),
      tW('알 수 없어요', '알 수 없어요', '비교할 수 없다고 했어요. 두 몫을 모두 계산하면 크기를 비교할 수 있어요.', '㉠ = ' + fracTxtOf(v1.n, v1.d) + ' · ㉡ = ' + fracTxtOf(v2.n, v2.d))
    ];
    return mkQ(1, q, tOpt(leftBig ? '㉠' : '㉡', leftBig ? '㉠' : '㉡'), wrongs, sol, '', { kind: 'y1_compareQuotient', a: a, b: b, c: c, d: d, e: e, f: f, leftBig: leftBig, v1n: v1.n, v1d: v1.d, v2n: v2.n, v2d: v2.d });
  }

  /* ---------- 1-프로 ⑥ : 두 단계 계산 (괄호 덧셈 → 나눗셈) ---------- */
  function y1_twoStep() {
    var b, a, d, c, e, f, sN, sD, num, den, r = { n: 0, d: 0, g: 1 }, guard = 0;
    do {
      b = rnd(2, 6); a = rnd(1, b - 1); d = rnd(2, 6); c = rnd(1, d - 1); f = rnd(2, 6); e = rnd(1, f - 1);
      if (gcdN(a, b) !== 1 || gcdN(c, d) !== 1 || gcdN(e, f) !== 1) { guard++; r = { n: 999, d: 999, g: 1 }; continue; }
      var s = reduceFrac(a * d + c * b, b * d); sN = s.n; sD = s.d;
      num = sN * f; den = sD * e; r = reduceFrac(num, den); guard++;
    } while ((r.n > 60 || r.d > 60 || r.d === 1 || b * d > 36) && guard < 400);
    if (r.d === 1 || r.n > 60 || r.d > 60) { b = 2; a = 1; d = 3; c = 1; e = 3; f = 2; sN = 5; sD = 6; num = 10; den = 9; r = reduceFrac(10, 9); }
    var sum = reduceFrac(sN, sD), rr = reduceFrac(num, den);
    var q = '다음 계산을 하세요.<br><b>(' + fracHTML(a, b) + ' + ' + fracHTML(c, d) + ') ÷ ' + fracHTML(e, f) + '</b> ' + REQ;
    var sol = solStep('① 괄호 안 덧셈부터', fracHTML(a, b) + ' + ' + fracHTML(c, d) + ' = ' + fracHTML(a * d + c * b, b * d) + (sum.g > 1 || sum.n !== sN ? ' = ' + fracHTML(sN, sD) : '') + ' (통분해서 더해요)');
    sol += solStep('② ÷ ' + e + '/' + f + ' → × ' + f + '/' + e, fracHTML(sN, sD) + ' ÷ ' + fracHTML(e, f) + ' = ' + fracHTML(sN, sD) + ' × ' + fracHTML(f, e) + ' = ' + fracHTML(num, den));
    sol += solStep('③ 약분', rr.g > 1 ? fracHTML(num, den) + ' = ' + fracHTML(rr.n, rr.d) + ' (' + rr.g + '으로 약분)' : fracHTML(num, den) + ' → ' + fracHTML(rr.n, rr.d));
    sol += '<div class="sol-why">💡 계산 순서: <b>괄호 안 → 곱셈·나눗셈</b>! 괄호 안을 먼저 계산한 뒤 나누는 수의 역수를 곱해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 괄호를 무시하고 ÷ ' + e + '/' + f + '를 먼저 하면 답이 달라져요!</div>';
    sol += '<div class="sol-final">정답: ' + fracHTML(rr.n, rr.d) + '</div>';
    var wrongs = [
      fW(sN * e, sD * f, '괄호 안을 계산한 뒤 ÷ 대신 그냥 곱했어요.', '÷ ' + e + '/' + f + ' = × ' + f + '/' + e + ' → ' + fracHTML(sN, sD) + ' × ' + fracHTML(f, e)),
      fW(num + 1, den, '분자를 하나 더 크게 계산했어요.', sN + ' × ' + f + ' = ' + num + ' → ' + remStr(num, den)),
      fW(den, num, '답의 분자와 분모를 뒤집었어요.', '(' + sN + '×' + f + ')/(' + sD + '×' + e + ') = ' + remStr(num, den)),
      fW(a * d + c * b, b * d, '괄호 안 덧셈에서 멈추고 ÷ ' + e + '/' + f + '를 하지 않았어요.', fracHTML(sN, sD) + ' ÷ ' + fracHTML(e, f) + ' = ' + fracHTML(num, den) + ' = ' + fracTxtOf(rr.n, rr.d)),
      fW(a * c, b * d, '괄호 안에서 더하는 대신 곱했어요.', '괄호 안은 덧셈! 통분해서 더해요: ' + fracHTML(sN, sD))
    ];
    return mkQ(1, q, fOpt(num, den), wrongs, sol, '', { kind: 'y1_twoStep', a: a, b: b, c: c, d: d, e: e, f: f, sn: sN, sd: sD, num: num, den: den, rn: rr.n, rd: rr.d, g: rr.g });
  }
  function remStr(num, den) { var r = reduceFrac(num, den); return fracTxtOf(r.n, r.d) + ' (' + num + '/' + den + ')'; }

  /* ---------- 1-레전드 ① : 세 분수 연속 나눗셈 ---------- */
  function y1_deepTwoDivChain() {
    var a, b, c, d, e, f, s1 = { n: 0, d: 0, g: 1 }, s2 = { n: 0, d: 0, g: 1 }, guard = 0;
    do {
      b = pick([2, 3, 4, 5]); a = rnd(1, b - 1); d = pick([2, 3, 4, 5]); c = rnd(1, d - 1); f = pick([2, 3, 4]); e = rnd(1, f - 1);
      if (gcdN(a, b) !== 1 || gcdN(c, d) !== 1 || gcdN(e, f) !== 1) { guard++; s2 = { n: 999, d: 999, g: 1 }; continue; }
      s1 = reduceFrac(a * d, b * c); s2 = reduceFrac(s1.n * f, s1.d * e); guard++;
    } while ((s2.n > 48 || s2.d > 48 || s1.n > 48 || s1.d > 48 || s1.d === 1 || s2.d === 1) && guard < 500);
    if (s2.n > 48 || s2.d > 48 || s1.d === 1 || s2.d === 1) { a = 1; b = 2; c = 2; d = 3; e = 1; f = 2; s1 = reduceFrac(3, 4); s2 = reduceFrac(6, 4); }
    var q = '다음 계산을 왼쪽부터 차례로 하세요.<br><b>' + y1Eq(a, b, c, d) + ' ÷ ' + fracHTML(e, f) + '</b> ' + REQ;
    var sol = solStep('① 왼쪽 나눗셈부터', fracHTML(a, b) + ' ÷ ' + fracHTML(c, d) + ' = ' + fracHTML(a, b) + ' × ' + fH(d, c) + ' = ' + fracHTML(s1.n, s1.d));
    sol += solStep('② 이어서 ÷ ' + e + '/' + f, fracHTML(s1.n, s1.d) + ' × ' + fracHTML(f, e) + ' = ' + fracHTML(s1.n * f, s1.d * e) + (s2.g > 1 ? ' = ' + fracHTML(s2.n, s2.d) : ''));
    sol += '<div class="sol-why">💡 나눗셈만 있으면 <b>왼쪽부터 차례대로</b>! ÷ ' + c + '/' + d + '는 × ' + d + '/' + c + ', ÷ ' + e + '/' + f + '는 × ' + f + '/' + e + '</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 뒤쪽 ' + fracHTML(c, d) + ' ÷ ' + fracHTML(e, f) + '를 먼저 계산하면 답이 달라져요!</div>';
    sol += '<div class="sol-final">정답: ' + fracHTML(s2.n, s2.d) + '</div>';
    /* 잘못된 순서: a/b ÷ (c/d ÷ e/f) */
    var inner = reduceFrac(c * f, d * e), wrongOrder = reduceFrac(a * inner.d, b * inner.n);
    var wrongs = [
      fW(wrongOrder.n, wrongOrder.d, '뒤쪽 ' + fracHTML(c, d) + ' ÷ ' + fracHTML(e, f) + '를 먼저 계산했어요.', '나눗셈이 여러 개면 왼쪽부터: ' + fracHTML(a, b) + ' ÷ ' + fracHTML(c, d) + ' = ' + fracHTML(s1.n, s1.d) + ' 먼저!'),
      fW(a * c * e, b * d * f, '모두 뒤집지 않고 그냥 곱했어요.', '÷ ' + c + '/' + d + ' = × ' + d + '/' + c + ', ÷ ' + e + '/' + f + ' = × ' + f + '/' + e),
      fW(s1.n * e, s1.d * f, '두 번째 나눗셈에서도 역수를 곱하지 않고 ' + e + '/' + f + '를 그대로 곱했어요.', fracHTML(s1.n, s1.d) + ' × ' + f + '/' + e + ' = ' + fracHTML(s2.n, s2.d)),
      fW(s2.d, s2.n, '답의 분자와 분모를 뒤집었어요.', '(' + s1.n + '×' + f + ')/(' + s1.d + '×' + e + ') = ' + fracTxtOf(s2.n, s2.d)),
      fW(a * d, b * c, '첫 번째 나눗셈에서 멈췄어요.', '이어서 ÷ ' + e + '/' + f + '까지 해야 해요 → ' + fracTxtOf(s2.n, s2.d))
    ];
    return mkQ(1, q, fOpt(s2.n, s2.d), wrongs, sol, '', { kind: 'y1_deepTwoDivChain', a: a, b: b, c: c, d: d, e: e, f: f, s1n: s1.n, s1d: s1.d, s2n: s2.n, s2d: s2.d });
  }

  /* ---------- 1-레전드 ② : 대분수 ÷ 대분수 ---------- */
  function y1_deepMixedChain() {
    var w1, a1, b1, w2, a2, b2, imp1, imp2, r = { n: 0, d: 0, g: 1 }, guard = 0;
    do {
      w1 = pick([1, 2, 3]); b1 = pick([2, 3, 4, 5]); a1 = rnd(1, b1 - 1);
      w2 = pick([1, 2]); b2 = pick([2, 3, 4, 5]); a2 = rnd(1, b2 - 1);
      if (gcdN(a1, b1) !== 1 || gcdN(a2, b2) !== 1) { guard++; r = { n: 999, d: 999, g: 1 }; continue; }
      imp1 = w1 * b1 + a1; imp2 = w2 * b2 + a2;
      r = reduceFrac(imp1 * b2, b1 * imp2); guard++;
    } while ((r.d === 1 || r.n > 40 || r.d > 40 || imp1 * b2 > 120 || b1 * imp2 > 120) && guard < 500);
    if (r.d === 1 || r.n > 40 || r.d > 40) { w1 = 1; a1 = 1; b1 = 2; w2 = 1; a2 = 1; b2 = 3; imp1 = 3; imp2 = 4; r = reduceFrac(9, 8); }
    imp1 = w1 * b1 + a1; imp2 = w2 * b2 + a2;
    var q = '다음 나눗셈의 몫을 기약분수로 나타내세요.<br><b>' + mixedHTML(w1, a1, b1) + ' ÷ ' + mixedHTML(w2, a2, b2) + '</b> ' + REQ;
    var sol = solStep('① 둘 다 가분수로', mixedHTML(w1, a1, b1) + ' = ' + fracHTML(imp1, b1) + ', ' + mixedHTML(w2, a2, b2) + ' = ' + fracHTML(imp2, b2));
    sol += solStep('② 역수를 곱하기', fracHTML(imp1, b1) + ' ÷ ' + fracHTML(imp2, b2) + ' = ' + fracHTML(imp1, b1) + ' × ' + fracHTML(b2, imp2) + ' = ' + fracHTML(imp1 * b2, b1 * imp2));
    sol += solStep('③ 약분', r.g > 1 ? fracHTML(imp1 * b2, b1 * imp2) + ' = ' + fracHTML(r.n, r.d) + ' (' + r.g + '으로 약분)' : fracHTML(imp1 * b2, b1 * imp2) + ' = ' + fracHTML(r.n, r.d));
    sol += '<div class="sol-why">💡 대분수 나눗셈은 <b>둘 다 가분수로 바꾼 뒤</b> 나누는 수를 뒤집어 곱해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 자연수 부분끼리, 분수 부분끼리 따로 나누면 안 돼요!</div>';
    sol += '<div class="sol-final">정답: ' + fracHTML(r.n, r.d) + '</div>';
    var wrongs = [
      fW(imp1 * imp2, b1 * b2, '역수를 곱하지 않고 두 가분수를 그냥 곱했어요.', '÷ ' + imp2 + '/' + b2 + ' = × ' + b2 + '/' + imp2 + ' → ' + fracHTML(imp1 * b2, b1 * imp2) + ' = ' + fracTxtOf(r.n, r.d)),
      fW(b1 * imp2, imp1 * b2, '답의 분자와 분모를 뒤집었어요.', '(' + imp1 + '×' + b2 + ')/(' + b1 + '×' + imp2 + ') = ' + fracTxtOf(r.n, r.d)),
      fW(w1 * b2, b1 * w2, '대분수를 가분수로 바꾸지 않고 자연수 부분만 나눴어요.', mixedHTML(w1, a1, b1) + ' = ' + fracHTML(imp1, b1) + ', ' + mixedHTML(w2, a2, b2) + ' = ' + fracHTML(imp2, b2)),
      fW(imp1 * b2 + 1, b1 * imp2, '분자를 하나 더 크게 계산했어요.', imp1 + ' × ' + b2 + ' = ' + (imp1 * b2) + ' → ' + fracHTML(imp1 * b2, b1 * imp2) + ' = ' + fracTxtOf(r.n, r.d))
    ];
    return mkQ(1, q, fOpt(imp1 * b2, b1 * imp2), wrongs, sol, '', { kind: 'y1_deepMixedChain', w1: w1, a1: a1, b1: b1, w2: w2, a2: a2, b2: b2, imp1: imp1, imp2: imp2, num: imp1 * b2, den: b1 * imp2, rn: r.n, rd: r.d, g: r.g });
  }

  /* ---------- 1-레전드 ③ : □ ÷ 대분수 = 대분수 ---------- */
  function y1_deepMissingMixed() {
    var w1, a1, b1, w2, a2, b2, imp1, imp2, r = { n: 0, d: 0, g: 1 }, guard = 0;
    do {
      w1 = pick([1, 2]); b1 = pick([2, 3, 4, 5]); a1 = rnd(1, b1 - 1);
      w2 = pick([1, 2]); b2 = pick([2, 3, 4]); a2 = rnd(1, b2 - 1);
      if (gcdN(a1, b1) !== 1 || gcdN(a2, b2) !== 1) { guard++; r = { n: 999, d: 999, g: 1 }; continue; }
      imp1 = w1 * b1 + a1; imp2 = w2 * b2 + a2;
      r = reduceFrac(imp2 * imp1, b2 * b1); guard++;
    } while ((r.n > 70 || r.d > 70 || r.d === 1 || imp2 * imp1 > 200) && guard < 500);
    if (r.n > 70 || r.d > 70 || r.d === 1) { w1 = 1; a1 = 2; b1 = 3; w2 = 1; a2 = 1; b2 = 2; imp1 = 5; imp2 = 3; r = reduceFrac(15, 6); }
    imp1 = w1 * b1 + a1; imp2 = w2 * b2 + a2;
    var q = '<b>□ ÷ ' + mixedHTML(w1, a1, b1) + ' = ' + mixedHTML(w2, a2, b2) + '</b>일 때, □ 안에 알맞은 수는?' + REQ;
    var sol = solStep('① □ 찾기 공식', '□ ÷ (나누는 수) = 몫 → □ = 몫 × 나누는 수');
    sol += solStep('② 둘 다 가분수로', '□ = ' + fracHTML(imp2, b2) + ' × ' + fracHTML(imp1, b1) + ' = ' + fracHTML(imp2 * imp1, b2 * b1));
    sol += solStep('③ 약분', r.g > 1 ? fracHTML(imp2 * imp1, b2 * b1) + ' = ' + fracHTML(r.n, r.d) + ' (' + r.g + '으로 약분)' : fracHTML(imp2 * imp1, b2 * b1) + ' → ' + fracHTML(r.n, r.d));
    sol += '<div class="sol-why">💡 □ = 몫 × 나누는 수! 대분수는 가분수로 바꿔서 곱해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 몫을 나누는 수로 또 나누면 안 돼요. 대분수는 반드시 가분수로 바꾸고 곱해요!</div>';
    sol += '<div class="sol-final">정답: ' + fracHTML(r.n, r.d) + '</div>';
    var wrongs = [
      fW(imp2 * b1, b2 * imp1, '□ = 몫 × 나누는 수 대신 몫 ÷ 나누는 수로 계산했어요.', '□ = ' + imp2 + '/' + b2 + ' × ' + imp1 + '/' + b1 + ' = ' + fracHTML(imp2 * imp1, b2 * b1) + ' = ' + fracTxtOf(r.n, r.d)),
      fW(b2 * b1, imp2 * imp1, '답의 분자와 분모를 뒤집었어요.', '(' + imp2 + '×' + imp1 + ')/(' + b2 + '×' + b1 + ') = ' + fracTxtOf(r.n, r.d)),
      fW(w2 * imp1, b1, '대분수 ' + mixedHTML(w2, a2, b2) + '을 가분수로 바꾸지 않고 자연수 부분만 곱했어요.', mixedHTML(w2, a2, b2) + ' = ' + fracHTML(imp2, b2) + ' → ' + fracHTML(imp2 * imp1, b2 * b1)),
      fW(imp2, b2, '몫 ' + mixedHTML(w2, a2, b2) + '을 그대로 □로 썼어요.', '□ = 몫 × 나누는 수 = ' + fracHTML(imp2, b2) + ' × ' + fracHTML(imp1, b1)),
      fW(imp2 * imp1 + 1, b2 * b1, '분자를 하나 더 크게 계산했어요.', imp2 + ' × ' + imp1 + ' = ' + (imp2 * imp1) + ' → ' + fracHTML(imp2 * imp1, b2 * b1) + ' = ' + fracTxtOf(r.n, r.d))
    ];
    return mkQ(1, q, fOpt(imp2 * imp1, b2 * b1), wrongs, sol, '', { kind: 'y1_deepMissingMixed', w1: w1, a1: a1, b1: b1, w2: w2, a2: a2, b2: b2, imp1: imp1, imp2: imp2, num: imp2 * imp1, den: b2 * b1, rn: r.n, rd: r.d, g: r.g });
  }

  /* ---------- 1-레전드 ④ : 네 식 중 몫이 가장 큰 식 ---------- */
  function y1_deepMaxQuotient() {
    var items = [], guard = 0, i;
    var tagList = ['㉠', '㉡', '㉢', '㉣'];
    while (items.length < 4 && guard < 600) {
      guard++;
      var b = pick([2, 3, 4, 5]), a = rnd(1, b - 1), d = pick([2, 3, 4, 5, 6]), c = rnd(1, d - 1);
      if (gcdN(a, b) !== 1 || gcdN(c, d) !== 1) continue;
      var val = reduceFrac(a * d, b * c);
      if (val.n > 40 || val.d > 40 || val.d === 1) continue;
      if (val.n === val.d) continue;
      var dup = false; for (i = 0; i < items.length; i++) { if (items[i].n === val.n && items[i].d === val.d) dup = true; if (items[i].a === a && items[i].b === b && items[i].c === c && items[i].d === d) dup = true; }
      if (dup) continue;
      items.push({ a: a, b: b, c: c, d: d, n: val.n, d2: val.d });
    }
    if (items.length < 4) { items = [{ a: 1, b: 2, c: 1, d: 3, n: 3, d2: 2 }, { a: 2, b: 3, c: 1, d: 2, n: 4, d2: 3 }, { a: 3, b: 4, c: 2, d: 3, n: 9, d2: 8 }, { a: 1, b: 3, c: 1, d: 5, n: 5, d2: 3 }]; }
    /* 가장 큰 몫 찾기: n/d2 비교 (정수는 d2 === 1) */
    var best = 0;
    for (i = 1; i < 4; i++) { if (items[i].n * items[best].d2 > items[best].n * items[i].d2) best = i; }
    var lines = items.map(function (it, k) { return tagList[k] + ' ' + fracHTML(it.a, it.b) + ' ÷ ' + fracHTML(it.c, it.d); }).join('　　');
    var q = '다음 네 나눗셈 중 <b>몫이 가장 큰 식</b>은 어느 것일까요?<br>' + lines;
    var sol = '';
    items.forEach(function (it, k) { sol += solStep('① 몫 계산 ' + tagList[k], fracHTML(it.a, it.b) + ' × ' + fracHTML(it.d, it.c) + ' = ' + fracHTML(it.n, it.d2) + ' (' + fracTxtOf(it.n, it.d2) + ')'); });
    sol += '<div class="sol-why">💡 나누는 수의 역수를 곱해 모두 몫을 구한 뒤 크기를 비교해요. 몫이 가장 큰 것: <b>' + tagList[best] + ' (' + fracTxtOf(items[best].n, items[best].d2) + ')</b></div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 분자가 큰 식이 아니라, 계산한 <b>몫</b>의 크기를 비교해야 해요!</div>';
    sol += '<div class="sol-final">정답: ' + tagList[best] + ' (' + fracTxtOf(items[best].n, items[best].d2) + ')</div>';
    var wrongs = [];
    for (i = 0; i < 4; i++) if (i !== best) {
      wrongs.push(tW(tagList[i], tagList[i], '이 식의 몫은 ' + fracTxtOf(items[i].n, items[i].d2) + '예요. 가장 큰 몫은 ' + fracTxtOf(items[best].n, items[best].d2) + '이에요.', '나누는 수의 역수를 곱해 각각 몫을 구하면 ' + tagList[best] + '가 ' + fracTxtOf(items[best].n, items[best].d2) + '로 가장 커요.'));
    }
    var optItems = items.map(function (it, k) { return { a: it.a, b: it.b, c: it.c, d: it.d, n: it.n, dd: it.d2 }; });
    return mkQ(1, q, tOpt(tagList[best], tagList[best]), wrongs, sol, '', { kind: 'y1_deepMaxQuotient', items: optItems, best: best });
  }

  /* ---------- 1-레전드 ⑤ : 몫이 1보다 큰 식 찾기 ---------- */
  function y1_deepWhichGreaterThan1() {
    var items = [], guard = 0, i;
    var tagList = ['㉠', '㉡', '㉢', '㉣'];
    /* 한 개는 몫 > 1, 세 개는 몫 < 1 이 되도록 네 식 생성 */
    var bigPos = rnd(0, 3);
    while (items.length < 4 && guard < 800) {
      guard++;
      var wantBig = items.length === bigPos;
      if (!wantBig && items.length === 3 && items.filter(function (it) { return it.big; }).length === 0) wantBig = true;
      var b = pick([2, 3, 4, 5, 6]), a = rnd(1, b - 1), d = pick([2, 3, 4, 5, 6]), c = rnd(1, d - 1);
      if (gcdN(a, b) !== 1 || gcdN(c, d) !== 1) continue;
      var isBig = a * d > b * c, isEq = a * d === b * c;
      if (isEq) continue;
      if (isBig !== wantBig) continue;
      if (items.length > 0 && items.filter(function (it) { return it.big; }).length >= 1 && isBig) continue;
      var val = reduceFrac(a * d, b * c);
      if (val.n > 40 || val.d > 40 || val.d === 1) continue;
      var dup = false;
      for (i = 0; i < items.length; i++) { if (items[i].a === a && items[i].b === b && items[i].c === c && items[i].d === d) dup = true; if (items[i].n === val.n && items[i].d2 === val.d) dup = true; }
      if (dup) continue;
      items.push({ a: a, b: b, c: c, d: d, n: val.n, d2: val.d, big: isBig });
    }
    if (items.length < 4) { items = [{ a: 3, b: 4, c: 1, d: 2, n: 3, d2: 2, big: true }, { a: 1, b: 2, c: 2, d: 3, n: 3, d2: 4, big: false }, { a: 2, b: 3, c: 3, d: 4, n: 8, d2: 9, big: false }, { a: 1, b: 3, c: 1, d: 2, n: 2, d2: 3, big: false }]; }
    var best = -1; for (i = 0; i < items.length; i++) if (items[i].big) best = i;
    var lines = items.map(function (it, k) { return tagList[k] + ' ' + fracHTML(it.a, it.b) + ' ÷ ' + fracHTML(it.c, it.d); }).join('　　');
    var q = '다음 중 <b>몫이 1보다 큰 식</b>은 어느 것일까요?<br>' + lines;
    var sol = '';
    items.forEach(function (it, k) { sol += solStep('① 몫 계산 ' + tagList[k], fracHTML(it.a, it.b) + ' × ' + fracHTML(it.d, it.c) + ' = ' + fracHTML(it.n, it.d2) + ' → ' + (it.big ? '1보다 커요 ⭕' : '1보다 작아요 ❌')); });
    sol += '<div class="sol-why">💡 (나누어지는 수) > (나누는 수)이면 몫이 1보다 커요! 나눗셈을 곱셈으로 바꿔 확인해도 좋아요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 분수끼리라서 다 1보다 작다고 생각하면 안 돼요. 몫을 계산해서 1과 비교해요!</div>';
    sol += '<div class="sol-final">정답: ' + tagList[best] + ' (' + fracTxtOf(items[best].n, items[best].d2) + ')</div>';
    var wrongs = [];
    for (i = 0; i < items.length; i++) if (i !== best) wrongs.push(tW(tagList[i], tagList[i], '이 식의 몫은 ' + fracTxtOf(items[i].n, items[i].d2) + '로 1보다 작아요.', '1보다 큰 몫은 ' + tagList[best] + ' (' + fracTxtOf(items[best].n, items[best].d2) + ')예요.'));
    var optItems = items.map(function (it) { return { a: it.a, b: it.b, c: it.c, d: it.d, n: it.n, dd: it.d2, big: it.big }; });
    return mkQ(1, q, tOpt(tagList[best], tagList[best]), wrongs, sol, '', { kind: 'y1_deepWhichGreaterThan1', items: optItems, best: best });
  }

  /* ---------- 1-문장제 공통 : 나누는 분수 c/d로 딱 나누어떨어지는(몫 k) 이야기 ---------- */
  function y1StoryCase() {
    var c, d, k, a, b, guard = 0;
    do {
      d = pick([3, 4, 5, 6, 7, 8, 9]); c = rnd(1, d - 1); k = pick([2, 3, 4, 5]);
      guard++;
      if (gcdN(c, d) !== 1) continue;
      if (k * c >= d) continue; /* 나누어지는 수가 진분수(1보다 작은 분수)가 되게 */
      var r = reduceFrac(k * c, d); a = r.n; b = r.d;
      break;
    } while (guard < 200);
    if (!a) { c = 2; d = 5; k = 2; a = 4; b = 5; }
    return { c: c, d: d, k: k, a: a, b: b };
  }
  function y1StoryQ(g, qText, unitName, kind, extraMeta) {
    var c = g.c, d = g.d, k = g.k, a = g.a, b = g.b;
    var q = qText(a, b, c, d);
    var sol = solStep('① 무엇을 구하나요?', '전체 ' + fracHTML(a, b) + ' 안에 ' + fracHTML(c, d) + '이 몇 번 들어 있는지 구하는 나눗셈이에요: ' + fracHTML(a, b) + ' ÷ ' + fracHTML(c, d));
    sol += solStep('② ÷ ' + c + '/' + d + ' = × ' + d + '/' + c, fracHTML(a, b) + ' × ' + fracHTML(d, c) + ' = ' + fracHTML(a * d, b * c) + ' = ' + k);
    sol += '<div class="sol-why">💡 ' + fracHTML(c, d) + '씩 나누어 담으면 몇 ' + unitName + '인지 → ' + fracHTML(a, b) + ' ÷ ' + fracHTML(c, d) + ' = <b>' + k + '</b>' + unitName + '!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 나누어야 할 것을 곱하면 안 돼요: ' + fracHTML(a, b) + ' × ' + fracHTML(c, d) + ' = ' + fWTxt(a * c, b * d) + ' (틀린 답!)</div>';
    sol += '<div class="sol-final">정답: ' + k + unitName + '</div>';
    var wrongs = [
      fWU(k + 1, 1, unitName, '한 ' + unitName + ' 더 크게 세었어요.', fracHTML(a, b) + ' ÷ ' + fracHTML(c, d) + ' = ' + k + unitName + '이에요.'),
      fWU(k - 1, 1, unitName, '한 ' + unitName + ' 적게 세었어요.', fracHTML(a, b) + ' ÷ ' + fracHTML(c, d) + ' = ' + k + unitName + '이에요.'),
      fWU(a * c, b * d, unitName, '나누지 않고 곱했어요.', '÷ ' + c + '/' + d + ' = × ' + d + '/' + c + ' → ' + fracHTML(a, b) + ' × ' + fracHTML(d, c) + ' = ' + k),
      fWU(a, b, unitName, '나누어지는 분수 ' + a + '/' + b + '를 그대로 답으로 썼어요.', fracHTML(a, b) + ' ÷ ' + fracHTML(c, d) + ' = ' + fracHTML(a, b) + ' × ' + fracHTML(d, c) + ' = ' + k),
      fWU(c, d, unitName, '나누는 분수 ' + c + '/' + d + '를 그대로 답으로 썼어요.', fracHTML(a, b) + ' ÷ ' + fracHTML(c, d) + ' = ' + fracHTML(a, b) + ' × ' + fracHTML(d, c) + ' = ' + k)
    ];
    var meta = { kind: kind, a: a, b: b, c: c, d: d, k: k, story: true };
    if (extraMeta) for (var key in extraMeta) meta[key] = extraMeta[key];
    return mkQ(1, q, fOptU(k, 1, unitName), wrongs, sol, '', meta);
  }
  function y1_storyPizza() {
    var g = y1StoryCase();
    return y1StoryQ(g, function (a, b, c, d) { return '피자 ' + fracHTML(a, b) + '판을 한 접시에 ' + fracHTML(c, d) + '판씩 담으려고 합니다. 피자를 남기지 않고 모두 담으려면 접시는 모두 몇 개 필요할까요?'; }, '접시', 'y1_storyPizza');
  }
  function y1_storyRibbon() {
    var g = y1StoryCase();
    return y1StoryQ(g, function (a, b, c, d) { return '길이가 ' + fracHTML(a, b) + ' m인 리본을 ' + fracHTML(c, d) + ' m씩 잘라서 도막을 만들려고 합니다. 모두 몇 도막이 될까요?'; }, '도막', 'y1_storyRibbon');
  }
  function y1_storyJuice() {
    var g = y1StoryCase();
    return y1StoryQ(g, function (a, b, c, d) { return '주스 ' + fracHTML(a, b) + ' L를 한 컵에 ' + fracHTML(c, d) + ' L씩 나누어 담으려고 합니다. 모두 몇 컵에 담을 수 있을까요?'; }, '컵', 'y1_storyJuice');
  }
  function y1_storyWalk() {
    var g = y1StoryCase();
    return y1StoryQ(g, function (a, b, c, d) { return '한 시간에 ' + fracHTML(c, d) + ' km를 걷는 사람이 ' + fracHTML(a, b) + ' km를 가려면 몇 시간이 걸릴까요?'; }, '시간', 'y1_storyWalk');
  }
  function y1_storyPaint() {
    var g = y1StoryCase();
    return y1StoryQ(g, function (a, b, c, d) { return '페인트 ' + fracHTML(a, b) + ' L를 한 통에 ' + fracHTML(c, d) + ' L씩 나누어 담으려고 합니다. 모두 몇 통이 필요할까요?'; }, '통', 'y1_storyPaint');
  }

  /* ---------- 1단원 풀 ---------- */
  var S1_EASY = [y1_sameDenDiv, y1_diffDenDiv, y1_natDivFrac, y1_reciprocal, y1_mixedDivFracEasy];
  var S1_HARD = [y1_fracDivFrac, y1_mixedDivFrac, y1_blankDividend, y1_blankDivisor, y1_compareQuotient, y1_twoStep];
  var S1_DEEP = [y1_deepTwoDivChain, y1_deepMixedChain, y1_deepMissingMixed, y1_deepMaxQuotient, y1_deepWhichGreaterThan1];
  var S1_STORY = [
    ['y1_story_pizza', y1_storyPizza],
    ['y1_story_ribbon', y1_storyRibbon],
    ['y1_story_juice', y1_storyJuice],
    ['y1_story_walk', y1_storyWalk],
    ['y1_story_paint', y1_storyPaint]
  ];

  /* ============================================================
     UNIT 2 — 소수의 나눗셈 (6-2 · 2022 개정)
     (소수)÷(소수): 같은 배로 키워 자연수로 · 자릿수가 다를 때 · 나머지 · 반올림
     루키(easy) · 프로(hard) · 레전드(deep) · 📝 문장제(story)
     ============================================================ */
  function y2Eq(a, b) { return '<b>' + a + ' ÷ ' + b + '</b>'; }
  /* ---------- 2-루키 ① : 소수 한 자리 ÷ 소수 한 자리 = 자연수 ---------- */
  function y2_decDivDec1() {
    var cands = [];
    for (var D = 11; D <= 49; D++) for (var k = 2; k <= 9; k++) {
      var A = D * k; if (A > 99) continue;
      cands.push([A, D, k]);
    }
    var p = pick(cands), A = p[0], D = p[1], k = p[2];
    var aS = d1(A), bS = d1(D);
    var q = y2Eq(aS, bS) + '의 몫은 얼마일까요? <span class="s62-hint">(둘 다 같은 수를 곱해 자연수로!)</span>';
    var sol = solStep('① 나누는 수 ' + bS + '를 자연수로', bS + ' → ' + D + ' (소수점을 오른쪽으로 1칸 = ×10)');
    sol += solStep('② 나누어지는 수도 똑같이 ×10', aS + ' → ' + A + ' (' + aS + ' × 10 = ' + A + ')');
    sol += solStep('③ 자연수 나눗셈', A + ' ÷ ' + D + ' = <b>' + k + '</b>');
    sol += '<div class="sol-why">💡 (소수) ÷ (소수)는 <b>나누는 수를 자연수로 만드는 만큼</b> 두 수에 똑같이 곱해요. ' + aS + ' ÷ ' + bS + ' = ' + A + ' ÷ ' + D + ' = ' + k + '</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 한쪽에만 ×10 하면 몫이 10배 달라져요! <b>두 수에 똑같이</b> 곱해요.</div>';
    sol += '<div class="sol-final">정답: ' + k + '</div>';
    var wrongs = [
      sW(d1(k), '', '소수점을 한 칸 밀어 ' + d1(k) + '이라고 했어요.', A + ' ÷ ' + D + ' = ' + k + ' → 몫의 소수점은 일의 자리 뒤예요: ' + k),
      sW(String(k * 10), '', '소수점을 반대 방향으로 옮겼어요.', A + ' ÷ ' + D + ' = ' + k + ' (' + D + '×' + k + ' = ' + A + ')'),
      sW(String(k + 1), '', '몫을 하나 더 크게 계산했어요.', A + ' ÷ ' + D + ' = ' + k + ' (' + D + '×' + k + ' = ' + A + ')'),
      sW(String(k - 1), '', '몫을 하나 적게 계산했어요.', A + ' ÷ ' + D + ' = ' + k + ' (' + D + '×' + k + ' = ' + A + ')'),
      sW(d2(k), '', '소수점을 두 칸 밀었어요.', '소수 한 자리 ÷ 소수 한 자리 → ×10만 하면 돼요: ' + A + ' ÷ ' + D + ' = ' + k)
    ];
    return mkQ(2, q, sOpt(k), wrongs, sol, '', { kind: 'y2_decDivDec1', A: A, D: D, k: k });
  }

  /* ---------- 2-루키 ② : 소수 두 자리 ÷ 소수 두 자리 = 자연수 ---------- */
  function y2_decDivDec2() {
    var cands = [];
    for (var D = 11; D <= 49; D++) { if (D % 10 === 0) continue;
      for (var k = 2; k <= 9; k++) { var A = D * k; if (A > 999 || A % 10 === 0) continue; cands.push([A, D, k]); } }
    var p = pick(cands), A = p[0], D = p[1], k = p[2];
    var aS = d2(A), bS = d2(D);
    var q = y2Eq(aS, bS) + '의 몫은 얼마일까요? <span class="s62-hint">(소수 두 자리 → ×100!)</span>';
    var sol = solStep('① 나누는 수 ' + bS + '를 자연수로', bS + ' → ' + D + ' (소수점을 오른쪽으로 2칸 = ×100)');
    sol += solStep('② 나누어지는 수도 똑같이 ×100', aS + ' → ' + A + ' (' + aS + ' × 100 = ' + A + ')');
    sol += solStep('③ 자연수 나눗셈', A + ' ÷ ' + D + ' = <b>' + k + '</b>');
    sol += '<div class="sol-why">💡 소수 두 자리끼리는 두 수에 똑같이 <b>×100</b> → 자연수 나눗셈 ' + A + ' ÷ ' + D + ' = ' + k + '!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ×10만 하면 ' + d1(A) + ' ÷ ' + d1(D) + '이 되어 소수 나눗셈이 남아요. 두 자리니까 <b>×100</b>!</div>';
    sol += '<div class="sol-final">정답: ' + k + '</div>';
    var wrongs = [
      sW(d1(k), '', '소수점을 한 칸 밀었어요.', A + ' ÷ ' + D + ' = ' + k + ' → 몫은 자연수 ' + k),
      sW(d2(k), '', '소수점을 두 칸 밀었어요.', A + ' ÷ ' + D + ' = ' + k),
      sW(String(k * 10), '', '몫을 10배로 크게 썼어요.', A + ' ÷ ' + D + ' = ' + k + ' (' + D + ' × ' + k + ' = ' + A + ')'),
      sW(String(k + 1), '', '몫을 하나 더 크게 계산했어요.', A + ' ÷ ' + D + ' = ' + k),
      sW(String(k - 1), '', '몫을 하나 적게 계산했어요.', A + ' ÷ ' + D + ' = ' + k)
    ];
    return mkQ(2, q, sOpt(k), wrongs, sol, '', { kind: 'y2_decDivDec2', A: A, D: D, k: k });
  }

  /* ---------- 2-루키 ③ : 자연수 ÷ 소수 = 자연수 ---------- */
  function y2_natDivDec() {
    var cands = [];
    [2, 3, 4, 5, 6, 8].forEach(function (D) {
      for (var k = 2; k <= 20; k++) { if ((k * D) % 10 !== 0) continue; var n = k * D / 10; if (n < 1 || n > 30) continue; cands.push([n, D, k]); }
    });
    var p = pick(cands), n = p[0], D = p[1], k = p[2];
    var bS = d1(D);
    var q = y2Eq(n, bS) + '의 몫은 얼마일까요? <span class="s62-hint">(자연수도 ×10!)</span>';
    var sol = solStep('① 나누는 수 ' + bS + '를 자연수로', bS + ' → ' + D + ' (×10)');
    sol += solStep('② 자연수 ' + n + '도 ×10', n + ' → ' + (n * 10));
    sol += solStep('③ 자연수 나눗셈', (n * 10) + ' ÷ ' + D + ' = <b>' + k + '</b>');
    sol += '<div class="sol-why">💡 ' + n + ' ÷ ' + bS + ' = ' + (n * 10) + ' ÷ ' + D + ' = ' + k + ' → ' + bS + '이 ' + k + '번 들어 있어요!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 자연수 ' + n + '에는 소수점이 없지만 <b>' + n + '.0</b>이라고 생각하면 ×10 → ' + (n * 10) + '이 돼요!</div>';
    sol += '<div class="sol-final">정답: ' + k + '</div>';
    var wrongs = [
      sW(d1(k), '', '소수점을 한 칸 밀었어요.', (n * 10) + ' ÷ ' + D + ' = ' + k),
      sW(String(k * 10), '', '몫을 10배로 크게 썼어요.', (n * 10) + ' ÷ ' + D + ' = ' + k),
      sW(String(k + 1), '', '몫을 하나 더 크게 계산했어요.', (n * 10) + ' ÷ ' + D + ' = ' + k),
      sW(String(k - 1), '', '몫을 하나 적게 계산했어요.', (n * 10) + ' ÷ ' + D + ' = ' + k),
      sW(String(n), '', '나누어지는 수 ' + n + '을 그대로 답으로 썼어요.', (n * 10) + ' ÷ ' + D + ' = ' + k)
    ];
    return mkQ(2, q, sOpt(k), wrongs, sol, '', { kind: 'y2_natDivDec', n: n, D: D, k: k });
  }

  /* ---------- 2-루키 ④ : 소수 ÷ 소수 — 몫이 1보다 작은 소수 ---------- */
  function y2_decDivDecFrac() {
    var cands = [];
    for (var B = 12; B <= 49; B++) for (var A = 11; A < B; A++) {
      if ((A * 100) % B !== 0) continue;
      var Q = A * 100 / B; if (Q < 5 || Q > 99 || Q % 5 !== 0) continue;
      cands.push([A, B, Q]);
    }
    var p = pick(cands), A = p[0], B = p[1], Q = p[2];
    var aS = d1(A), bS = d1(B), ansS = d2(Q);
    var q = y2Eq(aS, bS) + '의 몫은 얼마일까요?';
    var sol = solStep('① 둘 다 ×10', aS + ' ÷ ' + bS + ' = ' + A + ' ÷ ' + B);
    sol += solStep('② 나누어떨어지지 않으면 0을 붙여 계속', A + ' ÷ ' + B + ' → 소수 첫째 자리, 둘째 자리까지 나눠요 → ' + ansS);
    sol += solStep('③ 확인', bS + ' × ' + ansS + ' = ' + aS + ' ✓');
    sol += '<div class="sol-why">💡 (소수) ÷ (소수)도 ×10으로 자연수로 바꾼 뒤, 나누어떨어지지 않으면 <b>0을 붙여 계속</b> 나눠요. ' + A + ' < ' + B + '이면 몫은 1보다 작아요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 몫이 1보다 작다고 0을 빼먹으면 안 돼요. ' + ansS + ' 앞의 0과 소수점을 꼭 써요!</div>';
    sol += '<div class="sol-final">정답: ' + ansS + '</div>';
    var wrongs = [
      sW(d1(Q), '', '소수점을 한 칸 밀었어요.', bS + ' × ' + ansS + ' = ' + aS + ' → ' + ansS + '이 맞아요.'),
      sW(d3(Q), '', '소수점을 한 칸 더 왼쪽에 찍었어요.', bS + ' × ' + ansS + ' = ' + aS + ' → ' + ansS),
      sW(d2(Q + 5), '', '몫을 조금 크게 계산했어요.', bS + ' × ' + ansS + ' = ' + aS + ' ✓'),
      sW(d2(Q - 5), '', '몫을 조금 작게 계산했어요.', bS + ' × ' + ansS + ' = ' + aS + ' ✓'),
      sW(String(Q), '', '소수점을 찍지 않았어요.', A + ' < ' + B + '이니까 몫은 1보다 작아요 → ' + ansS)
    ];
    return mkQ(2, q, sOpt(ansS), wrongs, sol, '', { kind: 'y2_decDivDecFrac', A: A, B: B, Q: Q });
  }

  /* ---------- 2-루키 ⑤ : 소수점 자릿수가 다른 나눗셈 (예: 2.4 ÷ 0.08) ---------- */
  function y2_decDivDecDiff() {
    var cands = [];
    for (var B = 4; B <= 45; B++) { if (B % 10 === 0) continue;
      for (var Q = 2; Q <= 60; Q++) { var A = B * Q; if (A > 9999 || A % 10 !== 0) continue; if (A >= 100 && A % 100 !== 0 && A % 10 !== 0) continue; cands.push([A, B, Q]); } }
    var p = pick(cands), A = p[0], B = p[1], Q = p[2];
    var aS = d2(A), bS = d2(B);
    var q = y2Eq(aS, bS) + '의 몫은 얼마일까요? <span class="s62-hint">(나누는 수의 소수점을 자연수로!)</span>';
    var sol = solStep('① 나누는 수 ' + bS + '를 자연수로', bS + ' → ' + B + ' (소수점 오른쪽으로 2칸 = ×100)');
    sol += solStep('② 나누어지는 수도 똑같이 ×100', aS + ' → ' + A + ' (자리가 모자라면 0을 붙여요: ' + aS + ' → ' + A + ')');
    sol += solStep('③ 자연수 나눗셈', A + ' ÷ ' + B + ' = <b>' + Q + '</b>');
    sol += '<div class="sol-why">💡 나누는 수 ' + bS + '을 자연수로 만들려면 ×100! 나누어지는 수 ' + aS + '도 똑같이 ×100 해서 ' + A + ' → ' + A + ' ÷ ' + B + ' = ' + Q + '</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + aS + '는 소수 한 자리인데 ' + bS + '는 두 자리예요. <b>나누는 수 기준</b>으로 2칸 옮겨요(×100)!</div>';
    sol += '<div class="sol-final">정답: ' + Q + '</div>';
    var wrongs = [
      sW(d1(Q), '', '소수점을 한 칸만 옮겼어요(×10).', bS + '의 소수점을 오른쪽으로 2칸 → ×100! ' + A + ' ÷ ' + B + ' = ' + Q),
      sW(String(Q * 10), '', '몫을 10배로 크게 썼어요.', A + ' ÷ ' + B + ' = ' + Q),
      sW(String(Q * 100), '', '몫을 100배로 크게 썼어요.', A + ' ÷ ' + B + ' = ' + Q),
      sW(String(Q + 1), '', '몫을 하나 더 크게 계산했어요.', A + ' ÷ ' + B + ' = ' + Q),
      sW(String(Q - 1), '', '몫을 하나 적게 계산했어요.', A + ' ÷ ' + B + ' = ' + Q)
    ];
    return mkQ(2, q, sOpt(Q), wrongs, sol, '', { kind: 'y2_decDivDecDiff', A: A, B: B, Q: Q });
  }

  /* ---------- 2-루키 ⑥ : 두 수에 똑같이 얼마를 곱해야 할까? ---------- */
  function y2_scaleWhat() {
    var cases = [
      ['0.3', 1, 10], ['0.6', 1, 10], ['0.9', 1, 10], ['1.2', 1, 10], ['2.4', 1, 10], ['0.4', 1, 10],
      ['0.08', 2, 100], ['0.15', 2, 100], ['0.25', 2, 100], ['0.36', 2, 100], ['1.25', 2, 100], ['0.07', 2, 100]
    ];
    var p = pick(cases), bS = p[0], digits = p[1], mult = p[2];
    var aS = digits === 1 ? pick(['3.6', '4.8', '2.4', '1.8']) : pick(['2.4', '3.6', '4.8', '1.5']);
    var bShift = shiftDec(bS, digits), aShift = shiftDec(aS, digits);
    var q = y2Eq(aS, bS) + '을 계산하려고 합니다.<br>나누는 수 ' + bS + '을 자연수로 만들려면, 두 수에 똑같이 <b>얼마를 곱해야</b> 할까요?';
    var sol = solStep('① 나누는 수의 소수 자릿수', bS + '는 소수 ' + (digits === 1 ? '첫째' : '둘째') + ' 자리까지 있어요 → 소수점을 오른쪽으로 ' + digits + '칸 옮겨요.');
    sol += solStep('② 곱해야 하는 수', '소수점을 ' + digits + '칸 옮기는 것은 ×' + mult + ' → ' + bS + ' × ' + mult + ' = ' + bShift);
    sol += solStep('③ 두 수에 똑같이!', aS + ' × ' + mult + ' = ' + aShift + ' → ' + aShift + ' ÷ ' + bShift + '로 계산해요.');
    sol += '<div class="sol-why">💡 (소수) ÷ (소수)는 <b>나누는 수를 자연수로 만드는 배수</b>만큼 두 수에 똑같이 곱해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 나누어지는 수 ' + aS + '의 자릿수를 보고 정하면 안 돼요. <b>나누는 수 ' + bS + '</b> 기준!</div>';
    sol += '<div class="sol-final">정답: ×' + mult + '</div>';
    var wrongs = [
      tW('×' + (mult * 10), '×' + (mult * 10), '소수 자릿수를 한 칸 더 셌어요.', bS + '의 소수점을 ' + digits + '칸 옮기면 ×' + mult + '예요.'),
      tW('×' + (mult / 10), '×' + (mult / 10), '소수 자릿수를 한 칸 덜 셌어요.', bS + '는 소수 ' + (digits === 1 ? '첫째' : '둘째') + ' 자리까지 → ×' + mult),
      tW('×1', '×1', '그대로 두면 ' + bS + '은 소수라서 자연수가 되지 않아요.', bS + '의 소수점을 오른쪽으로 ' + digits + '칸 → ×' + mult),
      tW('×' + (mult === 10 ? 1000 : 10), '×' + (mult === 10 ? 1000 : 10), '자릿수를 잘못 셌어요.', bS + ' → ' + bShift + '로 만들려면 ×' + mult)
    ];
    return mkQ(2, q, tOpt('×' + mult, '×' + mult), wrongs, sol, '', { kind: 'y2_scaleWhat', aS: aS, bS: bS, digits: digits, mult: mult });
  }

  /* ---------- 2-프로 ① : 소수 한 자리 ÷ 소수 한 자리 = 소수 한 자리 몫 ---------- */
  function y2_decDivDecQuot() {
    var cands = [];
    for (var D = 12; D <= 49; D++) for (var Q = 5; Q <= 95; Q += 5) {
      if (Q % 10 === 0) continue;
      if ((D * Q) % 10 !== 0) continue;
      var A = D * Q / 10; if (A > 99 || A < 10 || A % 1) continue;
      cands.push([A, D, Q]);
    }
    var p = pick(cands), A = p[0], D = p[1], Q = p[2];
    var aS = d1(A), bS = d1(D), ansS = d1(Q);
    var q = y2Eq(aS, bS) + '의 몫은 얼마일까요?';
    var sol = solStep('① 둘 다 ×10', aS + ' ÷ ' + bS + ' = ' + A + ' ÷ ' + D);
    sol += solStep('② 자연수 나눗셈', A + ' ÷ ' + D + ' = ' + Math.floor(A / D) + ' ··· ' + (A % D) + ' → 몫의 소수점은 나누어지는 수 ' + aS + '의 소수점과 같은 자리!');
    sol += solStep('③ 몫', A + ' ÷ ' + D + ' = <b>' + ansS + '</b> (확인: ' + bS + ' × ' + ansS + ' = ' + aS + ')');
    sol += '<div class="sol-why">💡 ' + aS + ' ÷ ' + bS + ' = ' + A + ' ÷ ' + D + ' = ' + ansS + '! 몫의 소수점은 나누어지는 수 ' + aS + '의 소수점과 같은 자리에 찍어요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + A + ' ÷ ' + D + '의 몫을 자연수 부분만 쓰면 안 돼요. 나머지 ' + (A % D) + '를 계속 나눠 소수 첫째 자리까지!</div>';
    sol += '<div class="sol-final">정답: ' + ansS + '</div>';
    var wrongs = [
      sW(d2(Q), '', '소수점을 한 칸 더 왼쪽에 찍었어요.', bS + ' × ' + ansS + ' = ' + aS + ' → ' + ansS),
      sW(String(Q), '', '소수점을 찍지 않았어요.', '몫의 소수점은 나누어지는 수 ' + aS + '의 소수점과 같은 자리 → ' + ansS),
      sW(d1(Q + 10), '', '몫을 1 더 크게 계산했어요.', bS + ' × ' + ansS + ' = ' + aS + ' ✓'),
      sW(d1(Q - 10), '', '몫을 1 더 작게 계산했어요.', bS + ' × ' + ansS + ' = ' + aS + ' ✓'),
      sW(String(Math.floor(A / D)), '', '몫의 자연수 부분만 썼어요.', '나머지 ' + (A % D) + '도 계속 나눠요: ' + A + ' ÷ ' + D + ' = ' + ansS)
    ];
    return mkQ(2, q, sOpt(ansS), wrongs, sol, '', { kind: 'y2_decDivDecQuot', A: A, D: D, Q: Q });
  }

  /* ---------- 2-프로 ② : 소수 두 자리 ÷ 소수 두 자리 = 소수 몫 ---------- */
  function y2_decDivDec2Quot() {
    var cands = [];
    for (var B = 11; B <= 49; B++) { if (B % 10 === 0) continue;
      for (var Q = 105; Q <= 995; Q += 5) { if (Q % 10 === 0) continue; var A = B * Q / 100; if (A % 1 !== 0 || A > 999 || A % 10 === 0) continue; cands.push([A, B, Q]); } }
    var p = pick(cands), A = p[0], B = p[1], Q = p[2];
    var aS = d2(A), bS = d2(B), ansS = d2(Q);
    var q = y2Eq(aS, bS) + '의 몫은 얼마일까요?';
    var sol = solStep('① 둘 다 ×100', aS + ' ÷ ' + bS + ' = ' + A + ' ÷ ' + B);
    sol += solStep('② 자연수 나눗셈', A + ' ÷ ' + B + ' = ' + Math.floor(A / B) + ' ··· ' + (A % B) + ' → 나머지도 계속 나눠 소수 둘째 자리까지 → ' + ansS);
    sol += solStep('③ 확인', bS + ' × ' + ansS + ' = ' + aS + ' ✓');
    sol += '<div class="sol-why">💡 소수 두 자리끼리는 둘 다 ×100 → ' + A + ' ÷ ' + B + ' = ' + ansS + '!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 소수점 자리를 세지 않고 그냥 ' + A + ' ÷ ' + B + '의 몫을 ' + Math.floor(A / B) + '라고 쓰면 안 돼요. 0을 붙여 계속 나눠요!</div>';
    sol += '<div class="sol-final">정답: ' + ansS + '</div>';
    var wrongs = [
      sW(d1(Q), '', '소수점을 한 칸 밀었어요.', bS + ' × ' + ansS + ' = ' + aS + ' → ' + ansS),
      sW(d3(Q), '', '소수점을 한 칸 더 왼쪽에 찍었어요.', bS + ' × ' + ansS + ' = ' + aS + ' ✓'),
      sW(d2(Q + 25), '', '몫을 0.25 더 크게 계산했어요.', bS + ' × ' + ansS + ' = ' + aS + ' ✓'),
      sW(d2(Q - 25), '', '몫을 0.25 더 작게 계산했어요.', bS + ' × ' + ansS + ' = ' + aS + ' ✓'),
      sW(String(Math.floor(A / B)), '', '몫의 자연수 부분만 썼어요.', '나머지 ' + (A % B) + '도 계속 나눠요: ' + A + ' ÷ ' + B + ' = ' + ansS)
    ];
    return mkQ(2, q, sOpt(ansS), wrongs, sol, '', { kind: 'y2_decDivDec2Quot', A: A, B: B, Q: Q });
  }

  /* ---------- 2-프로 ③ : 소수 한 자리 ÷ 소수 한 자리 — 나머지는? ---------- */
  function y2_remainder1() {
    var cands = [];
    for (var D = 2; D <= 9; D++) for (var A = 11; A <= 99; A++) {
      var q = Math.floor(A / D), rem = A - q * D;
      if (q < 1 || rem < 1) continue;
      cands.push([A, D, q, rem]);
    }
    var p = pick(cands), A = p[0], D = p[1], q = p[2], rem = p[3];
    var aS = d1(A), bS = d1(D), ansS = d1(rem);
    var qq = '<b>' + aS + ' ÷ ' + bS + ' = ' + q + ' ··· □</b>일 때, □ 안에 알맞은 수는?<br><span class="s62-hint">(나머지의 소수점 자리에 주의!)</span>';
    var sol = solStep('① 둘 다 ×10 해서 계산', aS + ' ÷ ' + bS + ' = ' + A + ' ÷ ' + D + ' = ' + q + ' ··· ' + rem);
    sol += solStep('② 나머지 ' + rem + '의 자리', '나누어지는 수 ' + aS + '의 소수점은 소수 첫째 자리 앞 → 나머지 ' + rem + '도 소수 첫째 자리 수예요 → <b>' + ansS + '</b> (1이 아니라 ' + ansS + '!)');
    sol += solStep('③ 검산', bS + ' × ' + q + ' + ' + ansS + ' = ' + d1(D * q) + ' + ' + ansS + ' = ' + aS + ' ✓');
    sol += '<div class="sol-why">💡 나머지는 나누어지는 수의 <b>소수점 자리</b>에 맞춰요. ' + aS + ' ÷ ' + bS + ' = ' + q + ' ··· ' + ansS + ' (나머지는 나누는 수 ' + bS + '보다 작아야 해요!)</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + rem + '이 아니라 ' + ansS + '! 소수점을 잊으면 안 돼요. 검산: ' + bS + '×' + q + '+' + ansS + '=' + aS + '</div>';
    sol += '<div class="sol-final">정답: ' + ansS + '</div>';
    var wrongs = [
      sW(String(rem), '', '나머지의 소수점 자리를 잊었어요.', '나머지 ' + rem + '은 소수 첫째 자리 → ' + ansS + '예요. ' + bS + ' × ' + q + ' + ' + ansS + ' = ' + aS),
      sW(d2(rem), '', '소수점을 두 칸 옮겼어요.', '나누어지는 수 ' + aS + '가 소수 한 자리 → 나머지도 소수 한 자리: ' + ansS),
      sW(d1(D - rem), '', '나누는 수에서 나머지를 뺐어요.', '나머지 = ' + aS + ' − ' + d1(D * q) + ' = ' + ansS),
      sW(String(q), '', '몫 ' + q + '을 나머지 자리에 썼어요.', '검산: ' + bS + ' × ' + q + ' = ' + d1(D * q) + ' → ' + aS + ' − ' + d1(D * q) + ' = ' + ansS),
      sW(d1(rem + D), '', '나머지를 계산할 때 한 번 더 나눴어요.', '나머지는 나누는 수 ' + bS + '보다 작아야 해요 → ' + ansS)
    ];
    return mkQ(2, qq, sOpt(ansS), wrongs, sol, '', { kind: 'y2_remainder1', A: A, D: D, q: q, rem: rem });
  }

  /* ---------- 2-프로 ④ : 소수 자릿수가 다른 나눗셈의 나머지 ---------- */
  function y2_remainder2() {
    var cands = [];
    for (var D = 2; D <= 9; D++) for (var A = 101; A <= 999; A++) {
      if (A % 10 === 0) continue;
      var Bd = D * 10, q = Math.floor(A / Bd), rem = A - q * Bd;
      if (q < 1 || rem < 1) continue;
      if (rem % 10 === 0) continue; /* 나머지가 소수 한 자리로 떨어지면 제외 */
      cands.push([A, D, q, rem]);
    }
    var p = pick(cands), A = p[0], D = p[1], q = p[2], rem = p[3];
    var aS = d2(A), bS = d1(D), ansS = d2(rem);
    var qq = '<b>' + aS + ' ÷ ' + bS + ' = ' + q + ' ··· □</b>일 때, □ 안에 알맞은 수는?<br><span class="s62-hint">(둘 다 ×100 해서 생각해요!)</span>';
    var sol = solStep('① 둘 다 ×100', aS + ' ÷ ' + bS + ' = ' + A + ' ÷ ' + (D * 10) + ' = ' + q + ' ··· ' + rem);
    sol += solStep('② 나머지 ' + rem + '의 자리', '나누어지는 수 ' + aS + '가 소수 두 자리 → 나머지도 소수 두 자리 수예요 → 0.01이 ' + rem + '개 = <b>' + ansS + '</b>');
    sol += solStep('③ 검산', bS + ' × ' + q + ' + ' + ansS + ' = ' + d1(D * q) + ' + ' + ansS + ' = ' + aS + ' ✓');
    sol += '<div class="sol-why">💡 자릿수가 다르면 <b>나누는 수 기준</b>으로 옮긴 칸 수만큼 나누어지는 수도 옮겨요: ×100 → ' + A + ' ÷ ' + (D * 10) + '. 나머지는 나누어지는 수 ' + aS + '의 소수 자리에 맞춰 <b>' + ansS + '</b>!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 나머지 ' + rem + '을 그대로 쓰면 ' + rem + '이 돼요. ' + ansS + '이 맞아요!</div>';
    sol += '<div class="sol-final">정답: ' + ansS + '</div>';
    var wrongs = [
      sW(String(rem), '', '나머지의 소수점 자리를 잊었어요.', '나머지 ' + ansS + '은 ' + rem + '의 0.01이 ' + rem + '개 → ' + ansS),
      sW(d1(rem), '', '소수점을 한 칸만 옮겼어요.', '나누어지는 수 ' + aS + '가 소수 두 자리 → 나머지도 소수 두 자리: ' + ansS),
      sW(d3(rem), '', '소수점을 한 칸 더 옮겼어요.', aS + ' − ' + d1(D * q) + ' = ' + ansS),
      sW(String(q), '', '몫 ' + q + '을 나머지 자리에 썼어요.', bS + ' × ' + q + ' = ' + d1(D * q) + ' → ' + aS + ' − ' + d1(D * q) + ' = ' + ansS),
      sW(d2(rem + D * 10), '', '나머지를 나누는 수보다 크게 만들었어요.', '나머지는 나누는 수 ' + bS + '보다 작아야 해요 → ' + ansS)
    ];
    return mkQ(2, qq, sOpt(ansS), wrongs, sol, '', { kind: 'y2_remainder2', A: A, D: D, q: q, rem: rem });
  }

  /* ---------- 2-프로 ⑤ : 몫을 소수 첫째 자리까지 반올림 ---------- */
  function y2_roundTenths() {
    var cands = [];
    for (var n = 3; n <= 9; n++) for (var A = 15; A <= 99; A++) {
      var v100 = 10 * A; var h100 = Math.floor(v100 / n), r = v100 - h100 * n;
      if (r === 0) continue; if (h100 < 15) continue;
      var t = Math.floor(h100 / 10), hd = h100 % 10;
      if (hd === 0) continue;
      cands.push([A, n, h100, t, hd, r]);
    }
    var p = pick(cands), A = p[0], n = p[1], h100 = p[2], t = p[3], hd = p[4];
    var rounded = t + (hd >= 5 ? 1 : 0);
    var h1000 = Math.floor(100 * A / n);
    var aS = d1(A), ansS = d1(rounded);
    var q = '<b>' + aS + ' ÷ ' + n + '</b>의 몫을 <b>소수 첫째 자리까지 반올림</b>하여 나타내면?';
    var sol = solStep('① 실제로 나눠 보기', aS + ' ÷ ' + n + ' = ' + d3(h1000) + '… (계속 나누어떨어지지 않아요)');
    sol += solStep('② 반올림할 자리 보기', '소수 첫째 자리까지 → 바로 아래 <b>소수 둘째 자리</b> 숫자는 ' + hd + ' → ' + (hd >= 5 ? '5 이상이니까 올림!' : '4 이하니까 버림!'));
    sol += solStep('③ 반올림한 몫', d3(h1000) + '… → <b>' + ansS + '</b>');
    sol += '<div class="sol-why">💡 반올림은 <b>구하려는 자리 바로 아래 자리</b> 숫자만 봐요. 소수 첫째 자리까지면 소수 둘째 자리 숫자가 5 이상이면 올리고, 4 이하면 버려요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 소수 둘째 자리 ' + hd + (hd >= 5 ? '은 5 이상이라 올림 → ' + ansS : '은 4 이하라 버림 → ' + ansS) + '! 반대로 하면 틀려요.</div>';
    sol += '<div class="sol-final">정답: ' + ansS + '</div>';
    var opp = t + (hd >= 5 ? 0 : 1);
    var wrongs = [
      sW(d1(opp), '', hd >= 5 ? '5 이상인데 버렸어요.' : '4 이하인데 올렸어요.', '소수 둘째 자리 ' + hd + (hd >= 5 ? ' → 올림 → ' + ansS : ' → 버림 → ' + ansS)),
      sW(d2(h100), '', '반올림하지 않고 소수 둘째 자리까지 그대로 썼어요.', '구하는 자리는 소수 첫째 자리! 소수 둘째 자리 ' + hd + '을 보고 반올림해요 → ' + ansS),
      sW(d3(h1000), '', '계속 나눈 값을 그대로 썼어요.', '소수 첫째 자리까지 반올림 → ' + ansS),
      sW(d1(rounded + 1), '', '반올림한 몫을 0.1 더 크게 했어요.', aS + ' ÷ ' + n + ' = ' + d3(h1000) + '… → ' + ansS),
      sW(d1(rounded - 1), '', '반올림한 몫을 0.1 더 작게 했어요.', aS + ' ÷ ' + n + ' = ' + d3(h1000) + '… → ' + ansS)
    ];
    return mkQ(2, q, sOpt(ansS), wrongs, sol, '', { kind: 'y2_roundTenths', A: A, n: n, h100: h100, h1000: h1000, hd: hd, rounded: rounded });
  }

  /* ---------- 2-프로 ⑥ : 두 나눗셈의 몫 크기 비교 ---------- */
  function y2_compareDiv() {
    var D1, D2, k1, k2, guard = 0;
    do {
      D1 = rnd(3, 9); k1 = rnd(2, 9); D2 = rnd(3, 9); k2 = rnd(2, 9); guard++;
    } while ((k1 === k2 || (D1 === D2)) && guard < 100);
    if (k1 === k2) k2 = k1 === 9 ? 8 : k1 + 1;
    var A1 = D1 * k1, A2 = D2 * k2;
    while (A1 > 99) { k1--; A1 = D1 * k1; }
    while (A2 > 99) { k2--; A2 = D2 * k2; }
    if (k1 === k2) k2 = k1 + 1 <= 9 ? k1 + 1 : k1 - 1;
    var leftBig = k1 > k2;
    var q = '㉠ <b>' + d1(A1) + ' ÷ ' + d1(D1) + '</b>　㉡ <b>' + d1(A2) + ' ÷ ' + d1(D2) + '</b><br>몫이 더 큰 쪽은 어느 것일까요?';
    var sol = solStep('① ㉠의 몫', d1(A1) + ' ÷ ' + d1(D1) + ' → ×10 → ' + A1 + ' ÷ ' + D1 + ' = ' + k1);
    sol += solStep('② ㉡의 몫', d1(A2) + ' ÷ ' + d1(D2) + ' → ×10 → ' + A2 + ' ÷ ' + D2 + ' = ' + k2);
    sol += solStep('③ 비교', k1 + josa(k1, ' 과/와 ') + k2 + ' 중 ' + (leftBig ? '㉠' : '㉡') + '이 더 커요!');
    sol += '<div class="sol-why">💡 두 수에 똑같이 ×10해서 자연수 나눗셈으로 바꾼 뒤 몫을 비교해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 나누어지는 수가 크다고 몫이 큰 게 아니에요. 계산한 몫을 비교해요!</div>';
    sol += '<div class="sol-final">정답: ' + (leftBig ? '㉠' : '㉡') + ' (' + (leftBig ? k1 : k2) + ')</div>';
    var small = leftBig ? '㉡' : '㉠';
    var wrongs = [
      tW(small, small, '몫이 더 작은 쪽을 골랐어요.', '㉠ = ' + k1 + ', ㉡ = ' + k2 + ' → ' + (leftBig ? '㉠' : '㉡') + '이 더 커요.'),
      tW('둘이 같아요', '둘이 같아요', '두 몫이 같다고 했어요.', '㉠ = ' + k1 + ', ㉡ = ' + k2 + ' → 서로 달라요.'),
      tW('알 수 없어요', '알 수 없어요', '비교할 수 없다고 했어요.', '㉠ = ' + k1 + ', ㉡ = ' + k2 + ' → 계산하면 비교할 수 있어요.')
    ];
    return mkQ(2, q, tOpt(leftBig ? '㉠' : '㉡', leftBig ? '㉠' : '㉡'), wrongs, sol, '', { kind: 'y2_compareDiv', A1: A1, D1: D1, A2: A2, D2: D2, k1: k1, k2: k2, leftBig: leftBig });
  }

  /* ---------- 2-레전드 ① : 몫과 나머지로 어떤 수 찾기 (검산) ---------- */
  function y2_deepFindDividend() {
    var D = rnd(3, 9), q = rnd(2, 9), rem = rnd(1, D - 1);
    var A = q * D + rem;
    var aS = d1(A), bS = d1(D), remS = d1(rem);
    var qq = '어떤 수를 ' + bS + '로 나누면 몫이 ' + q + '이고 나머지가 ' + remS + '입니다. 어떤 수는 얼마일까요?';
    var sol = solStep('① 검산식을 떠올리기', '(나누는 수) × (몫) + (나머지) = (나누어지는 수)');
    sol += solStep('② 계산', bS + ' × ' + q + ' = ' + d1(q * D) + ' → ' + d1(q * D) + ' + ' + remS + ' = <b>' + aS + '</b>');
    sol += solStep('③ 확인', aS + ' ÷ ' + bS + ' = ' + q + ' ··· ' + remS + ' ✓');
    sol += '<div class="sol-why">💡 (나누어지는 수) = (나누는 수) × (몫) + (나머지)! 나머지 ' + remS + '도 소수점을 잊지 않고 더해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 나머지 ' + remS + '을 ' + rem + '으로 쓰면 ' + d1(q * D + rem) + '이 되어 틀려요. ' + remS + '을 더해야 해요!</div>';
    sol += '<div class="sol-final">정답: ' + aS + '</div>';
    var wrongs = [
      sW(d1(q * D), '', '나머지 ' + remS + '을 더하지 않았어요.', d1(q * D) + ' + ' + remS + ' = ' + aS),
      sW(d1(q * D + rem), '', '나머지 ' + remS + '을 ' + rem + '으로 더했어요.', '나머지는 ' + remS + '! ' + d1(q * D) + ' + ' + remS + ' = ' + aS),
      sW(d1((q + 1) * D + rem), '', '몫을 1 더 크게 넣었어요.', bS + ' × ' + q + ' + ' + remS + ' = ' + aS),
      sW(d1(q * D + D - rem), '', '나머지를 나누는 수에서 뺐어요.', bS + ' × ' + q + ' + ' + remS + ' = ' + aS),
      sW(d1(A * 10), '', '소수점을 한 칸 밀었어요.', aS + ' ÷ ' + bS + ' = ' + q + ' ··· ' + remS)
    ];
    return mkQ(2, qq, sOpt(aS), wrongs, sol, '', { kind: 'y2_deepFindDividend', D: D, q: q, rem: rem, A: A });
  }

  /* ---------- 2-레전드 ② : 몫을 소수 둘째 자리까지 반올림 ---------- */
  function y2_deepRoundHundredths() {
    var cands = [];
    for (var n = 3; n <= 9; n++) for (var A = 15; A <= 99; A++) {
      var v1000 = 100 * A; var h1000 = Math.floor(v1000 / n), r = v1000 - h1000 * n;
      if (r === 0) continue; if (h1000 < 105) continue;
      var h100 = Math.floor(h1000 / 10), td = h1000 % 10;
      if (td === 0) continue;
      cands.push([A, n, h1000, h100, td]);
    }
    var p = pick(cands), A = p[0], n = p[1], h1000 = p[2], h100 = p[3], td = p[4];
    var rounded = h100 + (td >= 5 ? 1 : 0);
    var aS = d1(A), ansS = d2(rounded);
    var q = '<b>' + aS + ' ÷ ' + n + '</b>의 몫을 <b>소수 둘째 자리까지 반올림</b>하여 나타내면?';
    var sol = solStep('① 실제로 나눠 보기', aS + ' ÷ ' + n + ' = ' + d3(h1000) + '… (계속 이어져요)');
    sol += solStep('② 반올림할 자리 보기', '소수 둘째 자리까지 → 바로 아래 <b>소수 셋째 자리</b> 숫자는 ' + td + ' → ' + (td >= 5 ? '5 이상이니까 올림!' : '4 이하니까 버림!'));
    sol += solStep('③ 반올림한 몫', d3(h1000) + '… → <b>' + ansS + '</b>');
    sol += '<div class="sol-why">💡 소수 둘째 자리까지 반올림할 때는 <b>소수 셋째 자리</b> 숫자만 봐요! ' + td + josa(td, ' 은/는 ') + (td >= 5 ? '5 이상 → 올림' : '4 이하 → 버림') + ' → ' + ansS + '</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 소수 첫째 자리까지 구하는 게 아니에요. <b>소수 둘째 자리까지</b> → 소수 셋째 자리 숫자 ' + td + '을 봐요!</div>';
    sol += '<div class="sol-final">정답: ' + ansS + '</div>';
    var opp = h100 + (td >= 5 ? 0 : 1);
    var wrongs = [
      sW(d2(opp), '', td >= 5 ? '5 이상인데 버렸어요.' : '4 이하인데 올렸어요.', '소수 셋째 자리 ' + td + (td >= 5 ? ' → 올림 → ' + ansS : ' → 버림 → ' + ansS)),
      sW(d3(h1000), '', '반올림하지 않고 소수 셋째 자리까지 그대로 썼어요.', '소수 둘째 자리까지 → 소수 셋째 자리 ' + td + '을 보고 반올림 → ' + ansS),
      sW(d1(Math.floor(h100 / 10) + (h100 % 10 >= 5 ? 1 : 0)), '', '소수 첫째 자리까지 반올림했어요.', '구하는 자리는 소수 둘째 자리! → ' + ansS),
      sW(d2(rounded + 1), '', '반올림한 몫을 0.01 더 크게 했어요.', aS + ' ÷ ' + n + ' = ' + d3(h1000) + '… → ' + ansS),
      sW(d2(rounded - 1), '', '반올림한 몫을 0.01 더 작게 했어요.', aS + ' ÷ ' + n + ' = ' + d3(h1000) + '… → ' + ansS)
    ];
    return mkQ(2, q, sOpt(ansS), wrongs, sol, '', { kind: 'y2_deepRoundHundredths', A: A, n: n, h1000: h1000, h100: h100, td: td, rounded: rounded });
  }

  /* ---------- 2-레전드 ③ : □ ÷ 0.4 = 2.5 → □ ---------- */
  function y2_deepBlankDividend() {
    var D = rnd(2, 9), qT = pick([15, 25, 35, 45, 12, 24, 36, 5, 8]);
    var A = D * qT; /* hundredths */
    var aS = d2(A), bS = d1(D), qS = d1(qT);
    var q = '<b>□ ÷ ' + bS + ' = ' + qS + '</b>일 때, □ 안에 알맞은 수는?';
    var sol = solStep('① □ 찾기 공식', '□ ÷ (나누는 수) = 몫 → □ = 몫 × 나누는 수');
    sol += solStep('② 소수 × 소수 계산', qS + ' × ' + bS + ' → ' + (qT * D) + ' ÷ 100 = ' + aS + ' (' + qS + ' × ' + bS + ' = ' + aS + ')');
    sol += solStep('③ 확인', aS + ' ÷ ' + bS + ' = ' + qS + ' ✓');
    sol += '<div class="sol-why">💡 □ = 몫 × 나누는 수 = ' + qS + ' × ' + bS + ' = ' + aS + '! 소수 × 소수는 소수점 아래 자릿수(1+1=2칸)를 세어 찍어요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: □를 구할 때 몫을 ' + bS + '로 또 나누면 안 돼요. 곱해요!</div>';
    sol += '<div class="sol-final">정답: ' + aS + '</div>';
    var wrongs = [
      sW(d2(qT * D * 10), '', '소수점을 한 칸 밀었어요.', qS + ' × ' + bS + ' = ' + aS + ' (소수점 아래 1+1=2칸)'),
      sW(d1(A), '', '소수점을 한 칸 덜 옮겼어요.', qS + ' × ' + bS + ' = ' + aS),
      sW(d2(Math.abs(qT - D)), '', '몫에서 나누는 수를 뺐어요.', '□ = 몫 × 나누는 수 = ' + qS + ' × ' + bS + ' = ' + aS),
      sW(d2(qT + D), '', '몫과 나누는 수를 더했어요.', '□ = 몫 × 나누는 수 = ' + qS + ' × ' + bS + ' = ' + aS),
      sW(d2(D), '', '나누는 수 ' + bS + '를 그대로 썼어요.', '□ = 몫 × 나누는 수 = ' + qS + ' × ' + bS + ' = ' + aS)
    ];
    return mkQ(2, q, sOpt(aS), wrongs, sol, '', { kind: 'y2_deepBlankDividend', D: D, qT: qT, A: A });
  }

  /* ---------- 2-레전드 ④ : 0.18 ÷ □ = 0.6 → □ ---------- */
  function y2_deepMissingDivisor() {
    var D = rnd(2, 9), qT = pick([15, 25, 35, 45, 12, 24, 36, 5, 8]);
    var A = D * qT; /* hundredths */
    var aS = d2(A), dS = d1(D), qS = d1(qT);
    var q = '<b>' + aS + ' ÷ □ = ' + qS + '</b>일 때, □ 안에 알맞은 수는?';
    var sol = solStep('① □ 찾기 공식', '(나누어지는 수) ÷ □ = 몫 → □ = (나누어지는 수) ÷ 몫');
    sol += solStep('② 계산', '□ = ' + aS + ' ÷ ' + qS + ' → 둘 다 ×100 → ' + A + ' ÷ ' + (qT * 10) + ' = ' + dS);
    sol += solStep('③ 확인', aS + ' ÷ ' + dS + ' = ' + qS + ' ✓');
    sol += '<div class="sol-why">💡 □ = 나누어지는 수 ÷ 몫 = ' + aS + ' ÷ ' + qS + ' = ' + dS + '! 나누는 수를 자연수로 만드는 만큼 둘 다 소수점을 옮겨요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + aS + ' ÷ ' + qS + '에서 ' + aS + '는 소수 두 자리 → 둘 다 ×100 해야 해요: ' + A + ' ÷ ' + (qT * 10) + ' = ' + dS + '</div>';
    sol += '<div class="sol-final">정답: ' + dS + '</div>';
    var wrongs = [
      sW(d1(D * 10), '', '소수점을 한 칸 더 옮겼어요.', aS + ' ÷ ' + qS + ' = ' + dS + ' (' + dS + ' × ' + qS + ' = ' + aS + ')'),
      sW(d1(D + 1), '', '나누는 수를 0.1 더 크게 했어요.', dS + ' × ' + qS + ' = ' + aS + ' ✓'),
      sW(d2(D), '', '소수점을 한 칸 더 왼쪽에 찍었어요.', dS + ' × ' + qS + ' = ' + aS + ' ✓'),
      sW(qS, '', '몫 ' + qS + '을 그대로 □로 썼어요.', '□ = ' + aS + ' ÷ ' + qS + ' = ' + dS),
      sW(aS, '', '나누어지는 수 ' + aS + '를 그대로 □로 썼어요.', '□ = ' + aS + ' ÷ ' + qS + ' = ' + dS)
    ];
    return mkQ(2, q, sOpt(dS), wrongs, sol, '', { kind: 'y2_deepMissingDivisor', D: D, qT: qT, A: A });
  }

  /* ---------- 2-레전드 ⑤ : 소수 ÷ 소수 ÷ 소수 (두 단계) ---------- */
  function y2_deepTwoStep() {
    var cands = [];
    for (var B = 2; B <= 9; B++) for (var C = 2; C <= 9; C++) for (var k = 2; k <= 15; k++) {
      var A = k * B * C / 10;
      if (A % 1 !== 0 || A < 2 || A > 99) continue;
      if ((A * 10) % B !== 0) continue;
      var s1t = A * 10 / B; /* 첫 번째 나눗셈 몫의 tenths 스케일 */
      if (s1t > 999) continue;
      cands.push([A, B, C, k, s1t]);
    }
    var p = pick(cands), A = p[0], B = p[1], C = p[2], k = p[3], s1t = p[4];
    var aS = d1(A), bS = d1(B), cS = d1(C), s1S = d1(s1t);
    var q = '다음 계산을 왼쪽부터 차례로 하세요.<br><b>' + aS + ' ÷ ' + bS + ' ÷ ' + cS + ' = ?</b>';
    var sol = solStep('① 왼쪽 나눗셈부터', aS + ' ÷ ' + bS + ' → ×10 → ' + A + ' ÷ ' + B + ' = ' + s1S);
    sol += solStep('② 이어서 ÷ ' + cS, s1S + ' ÷ ' + cS + ' → ×10 → ' + s1t + ' ÷ ' + C + ' = <b>' + k + '</b>');
    sol += '<div class="sol-why">💡 나눗셈만 있으면 <b>왼쪽부터 차례대로</b>! 각각 (소수)÷(소수)를 자연수 나눗셈으로 바꿔 계산해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + bS + ' ÷ ' + cS + '를 먼저 계산하면 답이 달라져요! 왼쪽부터 해요.</div>';
    sol += '<div class="sol-final">정답: ' + k + '</div>';
    var wrongs = [
      sW(d1(k + 1), '', '몫을 1 더 크게 계산했어요.', aS + ' ÷ ' + bS + ' = ' + s1S + ' → ' + s1S + ' ÷ ' + cS + ' = ' + k),
      sW(d1(k - 1), '', '몫을 1 더 작게 계산했어요.', aS + ' ÷ ' + bS + ' = ' + s1S + ' → ' + s1S + ' ÷ ' + cS + ' = ' + k),
      sW(d1(k * 10), '', '몫을 10배로 크게 썼어요.', s1t + ' ÷ ' + C + ' = ' + k),
      sW(s1S, '', '첫 번째 나눗셈에서 멈추고 ' + cS + '로 나누지 않았어요.', s1S + ' ÷ ' + cS + ' = ' + k),
      sW(d2(k), '', '소수점을 한 칸 더 찍었어요.', s1t + ' ÷ ' + C + ' = ' + k)
    ];
    return mkQ(2, q, sOpt(k), wrongs, sol, '', { kind: 'y2_deepTwoStep', A: A, B: B, C: C, k: k, s1t: s1t });
  }

  /* ---------- 2-문장제 ---------- */
  function y2_storyRibbon() {
    var D = rnd(2, 9), q = rnd(3, 30), A = D * q;
    var aS = d1(A), bS = d1(D);
    var qq = '길이가 ' + aS + ' m인 리본을 한 도막에 ' + bS + ' m씩 되게 자르려고 합니다. 모두 몇 도막으로 자를 수 있을까요?';
    var sol = solStep('① 나눗셈으로 나타내기', aS + ' m를 ' + bS + ' m씩 나누면 몇 도막인지 → ' + aS + ' ÷ ' + bS);
    sol += solStep('② 둘 다 ×10', aS + ' ÷ ' + bS + ' = ' + A + ' ÷ ' + D);
    sol += solStep('③ 계산', A + ' ÷ ' + D + ' = <b>' + q + '</b> 도막');
    sol += '<div class="sol-why">💡 ' + aS + ' m 안에 ' + bS + ' m가 몇 번 들어가는지 구해요: ' + aS + ' ÷ ' + bS + ' = ' + q + '</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + aS + ' × ' + bS + ' = ' + d2(A * D) + '처럼 곱하면 안 돼요. 나누어야 해요!</div>';
    sol += '<div class="sol-final">정답: ' + q + '도막</div>';
    var wrongs = [
      sW(String(q + 1), '도막', '도막 수를 하나 더 크게 셌어요.', aS + ' ÷ ' + bS + ' = ' + A + ' ÷ ' + D + ' = ' + q + '도막'),
      sW(String(q - 1), '도막', '도막 수를 하나 적게 셌어요.', aS + ' ÷ ' + bS + ' = ' + A + ' ÷ ' + D + ' = ' + q + '도막'),
      sW(d2(A * D), '도막', '나누지 않고 곱했어요.', '÷ ' + bS + ' → ×10 해서 ' + A + ' ÷ ' + D + ' = ' + q),
      sW(d1(q), '도막', '몫의 소수점을 잘못 찍었어요.', A + ' ÷ ' + D + ' = ' + q + ' (도막 수는 자연수!)'),
      sW(aS, '도막', '나누어지는 수 ' + aS + '를 그대로 답으로 썼어요.', A + ' ÷ ' + D + ' = ' + q + '도막')
    ];
    return mkQ(2, qq, sOpt(q, '도막'), wrongs, sol, '', { kind: 'y2_storyRibbon', D: D, q: q, A: A, story: true });
  }
  function y2_storyJuice() {
    var cands = [];
    for (var B = 4; B <= 45; B++) { if (B % 10 === 0) continue;
      for (var q = 5; q <= 40; q++) { var A = B * q; if (A > 9999 || A % 10 !== 0) continue; cands.push([A, B, q]); } }
    var p = pick(cands), A = p[0], B = p[1], q = p[2];
    var aS = d2(A), bS = d2(B);
    var qq = '주스 ' + aS + ' L를 한 잔에 ' + bS + ' L씩 나누어 담으려고 합니다. 모두 몇 잔에 담을 수 있을까요?';
    var sol = solStep('① 나눗셈으로 나타내기', aS + ' L를 ' + bS + ' L씩 → ' + aS + ' ÷ ' + bS);
    sol += solStep('② 나누는 수 ' + bS + '를 자연수로', '소수점 오른쪽으로 2칸(×100): ' + aS + ' → ' + A + ', ' + bS + ' → ' + B);
    sol += solStep('③ 계산', A + ' ÷ ' + B + ' = <b>' + q + '</b> 잔');
    sol += '<div class="sol-why">💡 ' + aS + ' ÷ ' + bS + ' = ' + A + ' ÷ ' + B + ' = ' + q + ' → ' + aS + ' L 안에 ' + bS + ' L가 ' + q + '번 들어 있어요!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 나누는 수 ' + bS + '가 두 자리 소수라서 ×100! 한쪽만 옮기면 안 돼요.</div>';
    sol += '<div class="sol-final">정답: ' + q + '잔</div>';
    var wrongs = [
      sW(String(q + 1), '잔', '잔 수를 하나 더 크게 셌어요.', A + ' ÷ ' + B + ' = ' + q),
      sW(String(q - 1), '잔', '잔 수를 하나 적게 셌어요.', A + ' ÷ ' + B + ' = ' + q),
      sW(d1(q), '잔', '소수점을 한 칸 밀었어요.', A + ' ÷ ' + B + ' = ' + q),
      sW(String(q * 10), '잔', '몫을 10배로 크게 썼어요.', A + ' ÷ ' + B + ' = ' + q),
      sW(String(q * 100), '잔', '몫을 100배로 크게 썼어요.', A + ' ÷ ' + B + ' = ' + q)
    ];
    return mkQ(2, qq, sOpt(q, '잔'), wrongs, sol, '', { kind: 'y2_storyJuice', A: A, B: B, q: q, story: true });
  }
  function y2_storyPrice() {
    var B = 25, cands = [];
    [5, 6, 7, 8, 9, 10, 11, 12].forEach(function (q) { cands.push([B * q, B, q]); });
    var cands2 = [];
    [[15, 4], [15, 6], [15, 8], [12, 5], [12, 10], [16, 5], [24, 5], [24, 10], [35, 4], [45, 4], [45, 8]].forEach(function (pr) {
      var A = pr[0] * pr[1]; if (A <= 999 && A % 10 === 0) cands2.push([A, pr[0], pr[1]]);
    });
    var all = cands.concat(cands2);
    var p = pick(all), A = p[0], Bp = p[1], q = p[2];
    var aS = d2(A), bS = d2(Bp);
    var qq = '물 ' + aS + ' L를 한 병에 ' + bS + ' L씩 나누어 담으려고 합니다. 모두 몇 병에 담을 수 있을까요?';
    var sol = solStep('① 나눗셈으로 나타내기', aS + ' L를 ' + bS + ' L씩 → ' + aS + ' ÷ ' + bS);
    sol += solStep('② 소수점을 오른쪽으로 2칸', aS + ' → ' + A + ', ' + bS + ' → ' + Bp + ' (둘 다 ×100)');
    sol += solStep('③ 계산', A + ' ÷ ' + Bp + ' = <b>' + q + '</b> 병');
    sol += '<div class="sol-why">💡 ' + aS + ' ÷ ' + bS + ' = ' + A + ' ÷ ' + Bp + ' = ' + q + '! 두 수에 똑같이 ×100을 했어요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + aS + ' ÷ ' + bS + '에서 ' + bS + '의 소수점을 오른쪽으로 2칸 옮겼으니 ' + aS + '도 2칸 옮겨 ' + A + '로 만들어요!</div>';
    sol += '<div class="sol-final">정답: ' + q + '병</div>';
    var wrongs = [
      sW(String(q + 1), '병', '병 수를 하나 더 크게 셌어요.', A + ' ÷ ' + Bp + ' = ' + q),
      sW(String(q - 1), '병', '병 수를 하나 적게 셌어요.', A + ' ÷ ' + Bp + ' = ' + q),
      sW(d1(q), '병', '소수점을 한 칸 밀었어요.', A + ' ÷ ' + Bp + ' = ' + q),
      sW(String(q * 10), '병', '몫을 10배로 크게 썼어요.', A + ' ÷ ' + Bp + ' = ' + q),
      sW(aS, '병', '나누어지는 수 ' + aS + '를 그대로 답으로 썼어요.', A + ' ÷ ' + Bp + ' = ' + q + '병')
    ];
    return mkQ(2, qq, sOpt(q, '병'), wrongs, sol, '', { kind: 'y2_storyPrice', A: A, B: Bp, q: q, story: true });
  }
  function y2_storyRemainder() {
    var cands = [];
    for (var D = 3; D <= 9; D++) for (var A = D * 2; A <= 99; A++) { var q = Math.floor(A / D), rem = A - q * D; if (q < 1 || rem < 1) continue; cands.push([A, D, q, rem]); }
    var p = pick(cands), A = p[0], D = p[1], q = p[2], rem = p[3];
    var aS = d1(A), bS = d1(D), remS = d1(rem);
    var qq = '물 ' + aS + ' L를 한 병에 ' + bS + ' L씩 가득 채워 나누어 담으려고 합니다. 병을 최대한 많이 채우고 나면, <b>남는 물은 몇 L</b>일까요?';
    var sol = solStep('① 나눗셈으로: 몫과 나머지', aS + ' ÷ ' + bS + ' → ×10 → ' + A + ' ÷ ' + D + ' = ' + q + ' ··· ' + rem);
    sol += solStep('② 나머지의 소수 자리', '나누어지는 수 ' + aS + '가 소수 한 자리 → 나머지 ' + rem + '도 소수 첫째 자리 수예요 → <b>' + remS + ' L</b>');
    sol += solStep('③ 검산', bS + ' × ' + q + ' + ' + remS + ' = ' + d1(D * q) + ' + ' + remS + ' = ' + aS + ' ✓');
    sol += '<div class="sol-why">💡 가득 채운 병은 ' + q + '개, 남는 물은 나머지! 나머지 ' + rem + '은 소수 첫째 자리 수라서 ' + remS + ' L예요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 남는 물을 ' + rem + ' L라고 하면 안 돼요. 소수점을 살려 ' + remS + ' L!</div>';
    sol += '<div class="sol-final">정답: ' + remS + ' L</div>';
    var wrongs = [
      sW(String(rem), ' L', '나머지의 소수점 자리를 잊었어요.', '나머지 ' + rem + '은 소수 첫째 자리 → ' + remS + ' L'),
      sW(d2(rem), ' L', '소수점을 두 칸 옮겼어요.', '나누어지는 수 ' + aS + '가 소수 한 자리 → ' + remS + ' L'),
      sW(String(q), ' L', '몫 ' + q + '을 남는 양으로 썼어요.', '남는 물은 나머지: ' + aS + ' − ' + d1(D * q) + ' = ' + remS + ' L'),
      sW(d1(D - rem), ' L', '나누는 수에서 나머지를 뺐어요.', '나머지 = ' + aS + ' − ' + d1(D * q) + ' = ' + remS + ' L'),
      sW(aS, ' L', '나누어지는 수 ' + aS + '를 그대로 썼어요.', aS + ' ÷ ' + bS + ' = ' + q + ' ··· ' + remS)
    ];
    return mkQ(2, qq, sOpt(remS, ' L'), wrongs, sol, '', { kind: 'y2_storyRemainder', A: A, D: D, q: q, rem: rem, story: true });
  }
  function y2_storyRound() {
    var cands = [];
    for (var D = 3; D <= 9; D++) for (var A = 15; A <= 99; A++) {
      var v100 = 100 * A; var h100 = Math.floor(v100 / D), r = v100 - h100 * D;
      if (r === 0) continue; if (h100 < 25) continue;
      var t = Math.floor(h100 / 10), hd = h100 % 10; if (hd === 0) continue;
      cands.push([A, D, h100, t, hd]);
    }
    var p = pick(cands), A = p[0], D = p[1], h100 = p[2], t = p[3], hd = p[4];
    var rounded = t + (hd >= 5 ? 1 : 0);
    var aS = d1(A), bS = d1(D), ansS = d1(rounded);
    var qq = '길이가 ' + aS + ' m인 철사를 한 도막에 ' + bS + ' m씩 되게 자르려고 합니다. 모두 몇 도막이 되는지 <b>몫을 소수 첫째 자리까지 반올림</b>하여 나타내면?';
    var sol = solStep('① 나눗셈 세우기', aS + ' ÷ ' + bS + ' → ×10 → ' + A + ' ÷ ' + D);
    sol += solStep('② 소수 첫째 자리까지 나누기', A + ' ÷ ' + D + ' = ' + d2(h100) + '… → 소수 첫째 자리까지 소수 둘째 자리 숫자 ' + hd + '을 봐요.');
    sol += solStep('③ 반올림', hd >= 5 ? hd + '은 5 이상 → 올림 → <b>' + ansS + '</b> 도막' : hd + '은 4 이하 → 버림 → <b>' + ansS + '</b> 도막');
    sol += '<div class="sol-why">💡 ' + aS + ' ÷ ' + bS + '의 몫을 소수 첫째 자리까지 반올림해요. 소수 둘째 자리 ' + hd + (hd >= 5 ? ' → 올림' : ' → 버림') + ' → ' + ansS + ' 도막!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 도막 수를 반올림하면 실제로 자를 수 있는 도막과 다를 수 있어요. 문제에서 하라는 대로 반올림해요!</div>';
    sol += '<div class="sol-final">정답: ' + ansS + ' 도막</div>';
    var opp = t + (hd >= 5 ? 0 : 1);
    var wrongs = [
      sW(d1(opp), ' 도막', hd >= 5 ? '5 이상인데 버렸어요.' : '4 이하인데 올렸어요.', '소수 둘째 자리 ' + hd + (hd >= 5 ? ' → 올림 → ' + ansS : ' → 버림 → ' + ansS) + ' 도막'),
      sW(d2(h100), ' 도막', '반올림하지 않고 소수 둘째 자리까지 썼어요.', '소수 첫째 자리까지 반올림 → ' + ansS + ' 도막'),
      sW(d1(rounded + 1), ' 도막', '반올림한 몫을 0.1 더 크게 했어요.', A + ' ÷ ' + D + ' = ' + d2(h100) + '… → ' + ansS + ' 도막'),
      sW(d1(rounded - 1), ' 도막', '반올림한 몫을 0.1 더 작게 했어요.', A + ' ÷ ' + D + ' = ' + d2(h100) + '… → ' + ansS + ' 도막'),
      sW(String(Math.floor(t / 10)), ' 도막', '소수 부분을 떼고 버렸어요.', '반올림해요: ' + d2(h100) + '… → ' + ansS + ' 도막')
    ];
    return mkQ(2, qq, sOpt(ansS, ' 도막'), wrongs, sol, '', { kind: 'y2_storyRound', A: A, D: D, h100: h100, t: t, hd: hd, rounded: rounded, story: true });
  }

  /* ---------- 2단원 풀 ---------- */
  var S2_EASY = [y2_decDivDec1, y2_decDivDec2, y2_natDivDec, y2_decDivDecFrac, y2_decDivDecDiff, y2_scaleWhat];
  var S2_HARD = [y2_decDivDecQuot, y2_decDivDec2Quot, y2_remainder1, y2_remainder2, y2_roundTenths, y2_compareDiv];
  var S2_DEEP = [y2_deepFindDividend, y2_deepRoundHundredths, y2_deepBlankDividend, y2_deepMissingDivisor, y2_deepTwoStep];
  var S2_STORY = [
    ['y2_story_ribbon', y2_storyRibbon],
    ['y2_story_juice', y2_storyJuice],
    ['y2_story_price', y2_storyPrice],
    ['y2_story_remainder', y2_storyRemainder],
    ['y2_story_round', y2_storyRound]
  ];

  /* ============================================================
     UNIT 3 — 공간과 입체 (6-2 · 2022 개정)
     쌓기나무로 만든 입체도형 — 위·앞·옆에서 본 모양 · 층별 개수 · 숫자표
     루키(easy) · 프로(hard) · 레전드(deep) · 📝 문장제(story)
     ============================================================ */
  function y3Clone(H) { return H.map(function (r) { return r.slice(); }); }
  /* 조건을 만족하는 쌓기나무 높이표 만들기 (실패 시 기본 모양) */
  function y3RandShape(cols, rows, maxH, opt) {
    opt = opt || {};
    for (var t = 0; t < 400; t++) {
      var H = [], tot = 0, i, j;
      for (j = 0; j < rows; j++) { var r = []; for (i = 0; i < cols; i++) { var h = rnd(opt.minH || 1, maxH); r.push(h); tot += h; } H.push(r); }
      if (tot < (opt.minTotal || 4) || tot > (opt.maxTotal || 10)) continue;
      if (opt.minMax && hMax(H) < opt.minMax) continue;
      if (opt.requireHidden && hHiddenList(H).length === 0) continue;
      if (opt.exactHidden && hHiddenList(H).length !== opt.exactHidden) continue;
      if (opt.needDiffViews && hFrontCount(H) === hSideCount(H)) continue;
      if (opt.needDiffViews2 && (hFrontCount(H) === hTopCount(H) || hSideCount(H) === hTopCount(H) || hFrontCount(H) === hSideCount(H))) continue;
      return H;
    }
    return [[2, 1], [1, 2]];
  }
  function y3Iso(H, opt) {
    opt = opt || {};
    var a = hCols(H), b = hRows(H), mh = Math.max(1, hMax(H));
    var u = opt.u || Math.max(15, Math.min(26, Math.round(150 / Math.max(a + b, mh + 1))));
    var c30 = u * 0.8660254, s30 = u * 0.5;
    var spanW = (a + b) * c30, spanH = mh * u + (a + b) * s30;
    var padX = 12, topPad = 12, padB = 12;
    var W = Math.round(spanW + padX * 2), VH = Math.round(topPad + spanH + padB);
    return isoStackSVG(H, { u: u, W: W, VH: VH, topPad: topPad, padB: padB, padX: padX, layer: opt.layer, cell: opt.cell, hiddenHl: opt.hiddenHl, hiddenOnly: opt.hiddenOnly, topC: opt.topC, frontC: opt.frontC, sideC: opt.sideC, aria: opt.aria }).svg;
  }
  /* 위에서 본 칸(0/1)만 보여 주는 그림 (2층 이상 문제용) */
  function y3TopShapeV(H) { var T = H.map(function (r) { return r.map(function (h) { return h > 0 ? 1 : 0; }); }); return T; }
  function y3TopShapeCount(H) { return hTopCount(H); }
  function y3SumTxt(arr) { return arr.join(' + ') + ' = ' + arr.reduce(function (a, b) { return a + b; }, 0); }

  /* ---------- 3-루키 ① : 쌓기나무는 모두 몇 개? ---------- */
  function y3_totalCubes() {
    var H = y3RandShape(pick([2, 3]), pick([2, 3]), rnd(2, 3), { minTotal: 5, maxTotal: 11, minMax: 2 });
    var ans = hTotal(H), hs = [];
    for (var j = 0; j < hRows(H); j++) for (var i = 0; i < hCols(H); i++) hs.push(H[j][i]);
    var q = '쌓기나무로 만든 입체도형입니다. 쌓기나무는 모두 몇 개일까요?';
    var sol = solStep('① 기둥마다 높이 세기', '위에서 본 자리마다 쌓인 높이: ' + hs.join(', ') + ' (각 기둥의 쌓기나무 수)');
    sol += solStep('② 모두 더하기', hs.join(' + ') + ' = <b>' + ans + '</b>');
    sol += '<div class="sol-why">💡 쌓기나무 전체 개수 = <b>기둥마다 높이를 모두 더한 것</b>! ' + hs.join(' + ') + ' = ' + ans + '개</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 위에서 본 칸(기둥)의 수 ' + hTopCount(H) + '개만 세면 안 돼요. 높이까지 더해야 해요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '개</div>';
    var wrongs = [
      nW(hTopCount(H), '개', '바닥(기둥)의 수만 세고 높이는 더하지 않았어요.', '기둥마다 높이를 더해요: ' + hs.join(' + ') + ' = ' + ans),
      nW(hMax(H), '개', '가장 높은 곳의 쌓기나무 수만 답으로 썼어요.', '모든 기둥을 더해요: ' + hs.join(' + ') + ' = ' + ans),
      nW(ans + 1, '개', '하나 더 세었어요.', hs.join(' + ') + ' = ' + ans),
      nW(ans - 1, '개', '하나 덜 세었어요.', hs.join(' + ') + ' = ' + ans),
      nW(hFrontCount(H), '개', '앞에서 본 모양의 칸 수를 답으로 썼어요.', '앞에서 본 모양은 가장 높은 층만 보여요. 전체 개수는 높이를 모두 더해요: ' + ans + '개')
    ];
    return mkQ(3, q, nOpt(ans, '개'), wrongs, sol, y3Iso(H), { kind: 'y3_totalCubes', H: H, ans: ans, hs: hs });
  }

  /* ---------- 3-루키 ② : 위에서 본 모양의 칸 수 ---------- */
  function y3_topCount() {
    var H = y3RandShape(pick([2, 3]), pick([2, 3]), rnd(2, 3), { minTotal: 5, maxTotal: 11, minMax: 2 });
    var ans = hTopCount(H);
    var q = '쌓기나무로 만든 입체도형을 <b>위에서 본 모양</b>의 칸은 모두 몇 칸일까요?';
    var sol = solStep('① 위에서 보면 무엇이 보이나요?', '각 기둥의 <b>가장 위</b>에 있는 쌓기나무의 윗면만 보여요 → 기둥이 있는 자리마다 1칸!');
    sol += solStep('② 칸의 수 세기', '쌓기나무가 놓인 기둥이 모두 ' + ans + '개 → 위에서 본 모양은 ' + ans + '칸!');
    sol += '<div class="sol-why">💡 위에서 본 모양의 칸 수 = <b>바닥에 놓인 쌓기나무(기둥)의 수</b>와 같아요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 위에서 보면 높이는 보이지 않아요. 쌓기나무 전체 개수 ' + hTotal(H) + '개가 아니라 기둥 수 ' + ans + '칸이에요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '칸</div>';
    var wrongs = [
      nW(hTotal(H), '칸', '쌓기나무 전체 개수를 칸 수라고 했어요.', '위에서 보면 각 기둥이 1칸씩만 보여요 → ' + ans + '칸'),
      nW(hFrontCount(H), '칸', '앞에서 본 모양의 칸 수를 썼어요.', '위에서 보면 기둥 수만큼 칸이 있어요 → ' + ans + '칸'),
      nW(ans + 1, '칸', '한 칸 더 세었어요.', '기둥이 ' + ans + '개 → ' + ans + '칸'),
      nW(ans - 1, '칸', '한 칸 덜 세었어요.', '기둥이 ' + ans + '개 → ' + ans + '칸'),
      nW(hMax(H), '칸', '가장 높은 층수를 칸 수라고 했어요.', '위에서 본 모양의 칸 수 = 기둥 수 = ' + ans + '칸')
    ];
    return mkQ(3, q, nOpt(ans, '칸'), wrongs, sol, y3Iso(H), { kind: 'y3_topCount', H: H, ans: ans });
  }

  /* ---------- 3-루키 ③ : 층별 개수 (2층에 놓인 쌓기나무) ---------- */
  function y3_layerCount() {
    var H = y3RandShape(pick([2, 3]), pick([2, 3]), 3, { minTotal: 6, maxTotal: 12, minMax: 3 });
    var layer = pick([2, 3]);
    if (hLayerCount(H, layer) === 0) layer = 2;
    var ans = hLayerCount(H, layer);
    var q = '쌓기나무로 만든 입체도형입니다. <b>' + layer + '층</b>에 놓인 쌓기나무는 몇 개일까요?';
    var sol = solStep('① 1층(바닥)은 몇 개?', '바닥에 놓인 기둥이 ' + hTopCount(H) + '개 → 1층에 ' + hTopCount(H) + '개');
    sol += solStep('② ' + layer + '층은 어디에 있나요?', '높이가 ' + layer + '층 이상인 기둥에만 ' + layer + '층 째 쌓기나무가 있어요 → 그런 기둥이 ' + ans + '개');
    sol += solStep('③ 층별로 세어 보면', '1층 ' + hLayerCount(H, 1) + '개, 2층 ' + hLayerCount(H, 2) + '개, 3층 ' + hLayerCount(H, 3) + '개');
    sol += '<div class="sol-why">💡 ' + layer + '층에 놓인 쌓기나무 수 = 높이가 ' + layer + '층 이상인 기둥의 수! 위에서 본 칸이 모두 1층에 하나씩 있어요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 쌓기나무 전체 개수(' + hTotal(H) + '개)에서 ' + layer + '개를 뺀다고 생각하지 말고, 층마다 직접 세어 보세요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '개</div>';
    var other = layer === 2 ? 3 : 2;
    var wrongs = [
      nW(hLayerCount(H, 1), '개', '1층(바닥)의 개수를 답으로 썼어요.', layer + '층에 놓인 쌓기나무 = 높이가 ' + layer + '층 이상인 기둥의 수 = ' + ans + '개'),
      nW(hLayerCount(H, other), '개', other + '층의 개수를 답으로 썼어요.', layer + '층: 높이가 ' + layer + '층 이상인 기둥이 ' + ans + '개'),
      nW(hTotal(H), '개', '전체 쌓기나무 수를 답으로 썼어요.', layer + '층에 놓인 개수만 세어요: ' + ans + '개'),
      nW(ans + 1, '개', '하나 더 세었어요.', '높이 ' + layer + '층 이상인 기둥을 세어 보세요: ' + ans + '개'),
      nW(ans - 1, '개', '하나 덜 세었어요.', '높이 ' + layer + '층 이상인 기둥을 세어 보세요: ' + ans + '개')
    ];
    return mkQ(3, q, nOpt(ans, '개'), wrongs, sol, y3Iso(H), { kind: 'y3_layerCount', H: H, layer: layer, ans: ans });
  }

  /* ---------- 3-루키 ④ : 가장 높이 쌓인 곳은 몇 층? ---------- */
  function y3_tallest() {
    var H = y3RandShape(pick([2, 3]), pick([2, 3]), 3, { minTotal: 5, maxTotal: 12, minMax: 3 });
    var ans = hMax(H);
    var q = '쌓기나무로 만든 입체도형입니다. <b>가장 높이</b> 쌓인 곳은 몇 층일까요?';
    var sol = solStep('① 가장 높은 기둥 찾기', '기둥들의 높이는 ' + y3Clone(H).map(function (r) { return r.join(', '); }).join(' / ') + ' → 가장 높은 기둥은 ' + ans + '층!');
    sol += solStep('② 확인', '높이가 ' + ans + '층인 곳이 있어요. 그보다 높은 곳은 없어요.');
    sol += '<div class="sol-why">💡 가장 높이 쌓인 곳 = <b>층수가 가장 많은 기둥의 층수</b>!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 쌓기나무 전체 개수(' + hTotal(H) + '개)와 헷갈리지 마세요. 높이는 층수만 봐요.</div>';
    sol += '<div class="sol-final">정답: ' + ans + '층</div>';
    var wrongs = [
      nW(hTotal(H), '층', '쌓기나무 전체 개수를 층수라고 했어요.', '가장 높은 기둥의 층수만 보면 ' + ans + '층이에요.'),
      nW(ans + 1, '층', '층을 하나 더 세었어요.', '기둥의 가장 높은 층은 ' + ans + '층!'),
      nW(ans - 1, '층', '층을 하나 적게 세었어요.', '기둥의 가장 높은 층은 ' + ans + '층!'),
      nW(hTopCount(H), '층', '기둥의 수를 층수라고 했어요.', '기둥 수 ' + hTopCount(H) + '개와 층수 ' + ans + '층은 달라요.')
    ];
    return mkQ(3, q, nOpt(ans, '층'), wrongs, sol, y3Iso(H), { kind: 'y3_tallest', H: H, ans: ans });
  }

  /* ---------- 3-루키 ⑤ : 앞에서 본 모양의 칸 수 ---------- */
  function y3_frontCount() {
    var H = y3RandShape(pick([2, 3]), pick([2, 3]), 3, { minTotal: 6, maxTotal: 12, minMax: 2 });
    var cols = hFrontCols(H), ans = hFrontCount(H);
    var q = '쌓기나무로 만든 입체도형을 <b>앞에서 본 모양</b>의 칸은 모두 몇 칸일까요?';
    var sol = solStep('① 앞에서 보면?', '앞줄에 가려진 낮은 층은 안 보이고, <b>열마다 가장 높은 층</b>만 보여요.');
    sol += solStep('② 열마다 가장 높은 층', '왼쪽 열부터 가장 높은 층: ' + cols.join(', ') + ' → ' + cols.join(' + ') + ' = ' + ans + '칸');
    sol += '<div class="sol-why">💡 앞에서 본 모양의 칸 수 = <b>열마다 가장 높은 층을 더한 것</b>!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 뒤에 있는 쌓기나무까지 다 세면 안 돼요. 앞에서 봤을 때 보이는 칸만 세요.</div>';
    sol += '<div class="sol-final">정답: ' + ans + '칸</div>';
    var wrongs = [
      nW(hTotal(H), '칸', '쌓기나무 전체 개수를 세었어요.', '앞에서 보면 열마다 가장 높은 층만 보여요: ' + cols.join(' + ') + ' = ' + ans),
      nW(hTopCount(H), '칸', '위에서 본 칸 수를 답으로 썼어요.', '앞에서 본 모양: ' + cols.join(' + ') + ' = ' + ans + '칸'),
      nW(hSideCount(H), '칸', '옆에서 본 모양의 칸 수를 썼어요.', '앞에서 본 모양은 열마다 가장 높은 층: ' + cols.join(' + ') + ' = ' + ans),
      nW(ans + 1, '칸', '한 칸 더 세었어요.', cols.join(' + ') + ' = ' + ans),
      nW(ans - 1, '칸', '한 칸 덜 세었어요.', cols.join(' + ') + ' = ' + ans)
    ];
    return mkQ(3, q, nOpt(ans, '칸'), wrongs, sol, y3Iso(H), { kind: 'y3_frontCount', H: H, ans: ans, cols: cols });
  }

  /* ---------- 3-루키 ⑥ : 옆에서 본 모양의 칸 수 ---------- */
  function y3_sideCount() {
    var H = y3RandShape(pick([2, 3]), pick([2, 3]), 3, { minTotal: 6, maxTotal: 12, minMax: 2 });
    var cols = hSideCols(H), ans = hSideCount(H);
    var q = '쌓기나무로 만든 입체도형을 <b>옆에서 본 모양</b>의 칸은 모두 몇 칸일까요?';
    var sol = solStep('① 옆에서 보면?', '옆에서 보면 줄마다 가장 높은 층만 보여요(가려진 낮은 층은 안 보여요).');
    sol += solStep('② 줄마다 가장 높은 층', '줄마다 가장 높은 층: ' + cols.join(', ') + ' → ' + cols.join(' + ') + ' = ' + ans + '칸');
    sol += '<div class="sol-why">💡 옆에서 본 모양의 칸 수 = <b>줄마다 가장 높은 층을 더한 것</b>!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 앞에서 본 모양과 헷갈리지 마세요. 옆에서 보면 줄(앞뒤 방향)마다 가장 높은 층만 보여요.</div>';
    sol += '<div class="sol-final">정답: ' + ans + '칸</div>';
    var wrongs = [
      nW(hTotal(H), '칸', '쌓기나무 전체 개수를 세었어요.', '옆에서 보면 줄마다 가장 높은 층만: ' + cols.join(' + ') + ' = ' + ans),
      nW(hTopCount(H), '칸', '위에서 본 칸 수를 답으로 썼어요.', '옆에서 본 모양: ' + cols.join(' + ') + ' = ' + ans + '칸'),
      nW(hFrontCount(H), '칸', '앞에서 본 모양의 칸 수를 썼어요.', '옆에서 본 모양은 줄마다 가장 높은 층: ' + cols.join(' + ') + ' = ' + ans),
      nW(ans + 1, '칸', '한 칸 더 세었어요.', cols.join(' + ') + ' = ' + ans),
      nW(ans - 1, '칸', '한 칸 덜 세었어요.', cols.join(' + ') + ' = ' + ans)
    ];
    return mkQ(3, q, nOpt(ans, '칸'), wrongs, sol, y3Iso(H), { kind: 'y3_sideCount', H: H, ans: ans, cols: cols });
  }

  /* ---------- 3-프로 ① : 위에서 본 숫자표 → 전체 개수 ---------- */
  function y3_topNumTotal() {
    var H = y3RandShape(pick([2, 3]), pick([2, 3]), 3, { minTotal: 6, maxTotal: 13, minMax: 2 });
    var ans = hTotal(H), hs = [];
    for (var j = 0; j < hRows(H); j++) for (var i = 0; i < hCols(H); i++) hs.push(H[j][i]);
    var q = '위에서 본 모양에 각 칸에 쌓기나무의 개수를 숫자로 나타내었습니다.<br>쌓기나무는 <b>모두 몇 개</b>일까요?';
    var sol = solStep('① 숫자표 읽기', '숫자는 그 자리에 쌓인 쌓기나무의 개수(높이)예요.');
    sol += solStep('② 모두 더하기', hs.join(' + ') + ' = <b>' + ans + '</b>');
    sol += '<div class="sol-why">💡 위에서 본 숫자표의 숫자를 <b>모두 더하면</b> 쌓기나무 전체 개수! ' + hs.join(' + ') + ' = ' + ans + '개</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 숫자의 개수(' + hs.length + '칸)를 세면 안 돼요. 숫자를 모두 더해요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '개</div>';
    var wrongs = [
      nW(hTopCount(H), '개', '숫자가 쓰인 칸의 수만 세었어요.', '숫자를 모두 더해요: ' + hs.join(' + ') + ' = ' + ans),
      nW(hMax(H), '개', '가장 큰 숫자만 답으로 썼어요.', '숫자를 모두 더해요: ' + hs.join(' + ') + ' = ' + ans),
      nW(ans + 1, '개', '하나 더 세었어요.', hs.join(' + ') + ' = ' + ans),
      nW(ans - 1, '개', '하나 덜 세었어요.', hs.join(' + ') + ' = ' + ans),
      nW(hFrontCount(H), '개', '앞에서 본 모양의 칸 수를 답으로 썼어요.', '숫자표의 숫자를 모두 더해요: ' + hs.join(' + ') + ' = ' + ans)
    ];
    return mkQ(3, q, nOpt(ans, '개'), wrongs, sol, topViewSVG(H, { cs: 34, nums: true, aria: '위에서 본 모양 숫자표' }), { kind: 'y3_topNumTotal', H: H, ans: ans, hs: hs });
  }

  /* ---------- 3-프로 ② : 위에서 본 숫자표 → 앞에서 본 모양 칸 수 ---------- */
  function y3_topNumFront() {
    var H = y3RandShape(pick([2, 3]), pick([2, 3]), 3, { minTotal: 6, maxTotal: 13, minMax: 2 });
    var cols = hFrontCols(H), ans = hFrontCount(H);
    var q = '위에서 본 모양에 쌓기나무의 개수를 숫자로 나타내었습니다.<br>이 입체도형을 <b>앞에서 보면</b> 몇 칸일까요?';
    var sol = solStep('① 앞에서 보면?', '앞에서 보면 <b>열마다 가장 높은 숫자</b>만 보여요(뒤에 가려진 낮은 곳은 안 보여요).');
    sol += solStep('② 열마다 가장 큰 숫자', '왼쪽 열부터: ' + cols.join(', ') + ' → ' + cols.join(' + ') + ' = ' + ans + '칸');
    sol += '<div class="sol-why">💡 숫자표에서 <b>열(세로줄)마다 가장 큰 숫자</b>를 찾아 더하면 앞에서 본 모양의 칸 수!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 모든 숫자를 더하면 쌓기나무 전체 개수(' + hTotal(H) + '개)가 돼요. 앞에서 본 모양은 열마다 가장 큰 숫자만 세요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '칸</div>';
    var wrongs = [
      nW(hTotal(H), '칸', '숫자를 모두 더했어요(전체 개수).', '앞에서 본 모양은 열마다 가장 큰 숫자만: ' + cols.join(' + ') + ' = ' + ans),
      nW(hTopCount(H), '칸', '위에서 본 모양의 칸 수를 답으로 썼어요.', '앞에서 본 모양: ' + cols.join(' + ') + ' = ' + ans + '칸'),
      nW(hSideCount(H), '칸', '옆에서 본 모양의 칸 수를 썼어요.', '앞에서 본 모양은 열마다 가장 큰 숫자: ' + cols.join(' + ') + ' = ' + ans),
      nW(ans + 1, '칸', '한 칸 더 세었어요.', cols.join(' + ') + ' = ' + ans),
      nW(ans - 1, '칸', '한 칸 덜 세었어요.', cols.join(' + ') + ' = ' + ans)
    ];
    return mkQ(3, q, nOpt(ans, '칸'), wrongs, sol, topViewSVG(H, { cs: 34, nums: true, aria: '위에서 본 모양 숫자표' }), { kind: 'y3_topNumFront', H: H, ans: ans, cols: cols });
  }

  /* ---------- 3-프로 ③ : 위에서 본 숫자표 → 옆에서 본 모양 칸 수 ---------- */
  function y3_topNumSide() {
    var H = y3RandShape(pick([2, 3]), pick([2, 3]), 3, { minTotal: 6, maxTotal: 13, minMax: 2 });
    var cols = hSideCols(H), ans = hSideCount(H);
    var q = '위에서 본 모양에 쌓기나무의 개수를 숫자로 나타내었습니다.<br>이 입체도형을 <b>옆에서 보면</b> 몇 칸일까요?';
    var sol = solStep('① 옆에서 보면?', '옆에서 보면 <b>줄마다 가장 높은 숫자</b>만 보여요(가려진 낮은 곳은 안 보여요).');
    sol += solStep('② 줄마다 가장 큰 숫자', '줄마다: ' + cols.join(', ') + ' → ' + cols.join(' + ') + ' = ' + ans + '칸');
    sol += '<div class="sol-why">💡 숫자표에서 <b>가로줄마다 가장 큰 숫자</b>를 찾아 더하면 옆에서 본 모양의 칸 수!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 숫자를 모두 더하면 전체 개수(' + hTotal(H) + '개)예요. 옆에서 본 모양은 줄마다 가장 큰 숫자만 세요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '칸</div>';
    var wrongs = [
      nW(hTotal(H), '칸', '숫자를 모두 더했어요(전체 개수).', '옆에서 본 모양은 줄마다 가장 큰 숫자만: ' + cols.join(' + ') + ' = ' + ans),
      nW(hTopCount(H), '칸', '위에서 본 모양의 칸 수를 답으로 썼어요.', '옆에서 본 모양: ' + cols.join(' + ') + ' = ' + ans + '칸'),
      nW(hFrontCount(H), '칸', '앞에서 본 모양의 칸 수를 썼어요.', '옆에서 본 모양은 줄마다 가장 큰 숫자: ' + cols.join(' + ') + ' = ' + ans),
      nW(ans + 1, '칸', '한 칸 더 세었어요.', cols.join(' + ') + ' = ' + ans),
      nW(ans - 1, '칸', '한 칸 덜 세었어요.', cols.join(' + ') + ' = ' + ans)
    ];
    return mkQ(3, q, nOpt(ans, '칸'), wrongs, sol, topViewSVG(H, { cs: 34, nums: true, aria: '위에서 본 모양 숫자표' }), { kind: 'y3_topNumSide', H: H, ans: ans, cols: cols });
  }

  /* ---------- 3-프로 ④ : 위·앞·옆 중 어느 방향에서 본 모양의 칸이 더 많을까? ---------- */
  function y3_viewCompare() {
    var H = y3RandShape(3, 3, 3, { minTotal: 8, maxTotal: 14, minMax: 2, needDiffViews: true });
    var fc = hFrontCount(H), sc = hSideCount(H);
    var frontBig = fc > sc;
    var q = '쌓기나무로 만든 입체도형입니다. <b>앞에서 본 모양</b>과 <b>옆에서 본 모양</b> 중 칸이 더 많은 쪽은 어느 것일까요?';
    var fcols = hFrontCols(H), scols = hSideCols(H);
    var sol = solStep('① 앞에서 본 모양의 칸 수', '열마다 가장 높은 층 ' + fcols.join(', ') + ' → ' + fcols.join(' + ') + ' = ' + fc + '칸');
    sol += solStep('② 옆에서 본 모양의 칸 수', '줄마다 가장 높은 층 ' + scols.join(', ') + ' → ' + scols.join(' + ') + ' = ' + sc + '칸');
    sol += solStep('③ 비교', fc + '칸과 ' + sc + '칸 중 ' + (frontBig ? '앞에서 본 모양' : '옆에서 본 모양') + '이 더 많아요!');
    sol += '<div class="sol-why">💡 앞에서 본 모양은 <b>열마다 가장 높은 층의 합</b>, 옆에서 본 모양은 <b>줄마다 가장 높은 층의 합</b>이에요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 전체 개수(' + hTotal(H) + '개)나 위에서 본 칸 수(' + hTopCount(H) + '칸)와 비교하지 마세요!</div>';
    sol += '<div class="sol-final">정답: ' + (frontBig ? '앞에서 본 모양' : '옆에서 본 모양') + ' (' + Math.max(fc, sc) + '칸)</div>';
    var smallName = frontBig ? '옆에서 본 모양' : '앞에서 본 모양';
    var wrongs = [
      tW(smallName, smallName, '칸이 더 적은 쪽을 골랐어요.', '앞 ' + fc + '칸, 옆 ' + sc + '칸 → ' + (frontBig ? '앞' : '옆') + '이 더 많아요.'),
      tW('둘이 같아요', '둘이 같아요', '두 모양의 칸 수가 같다고 했어요.', '앞 ' + fc + '칸, 옆 ' + sc + '칸으로 서로 달라요.'),
      tW('알 수 없어요', '알 수 없어요', '비교할 수 없다고 했어요.', '두 모양의 칸을 각각 세면 앞 ' + fc + '칸, 옆 ' + sc + '칸이에요.')
    ];
    return mkQ(3, q, tOpt(frontBig ? '앞에서 본 모양' : '옆에서 본 모양', frontBig ? '앞에서 본 모양' : '옆에서 본 모양'), wrongs, sol, y3Iso(H), { kind: 'y3_viewCompare', H: H, fc: fc, sc: sc, frontBig: frontBig });
  }

  /* ---------- 3-프로 ⑤ : 2층+3층에 놓인 쌓기나무 수 ---------- */
  function y3_layerSum() {
    var H = y3RandShape(pick([2, 3]), pick([2, 3]), 3, { minTotal: 7, maxTotal: 13, minMax: 3 });
    var c2 = hLayerCount(H, 2), c3 = hLayerCount(H, 3), ans = c2 + c3;
    var q = '쌓기나무로 만든 입체도형입니다. <b>2층과 3층</b>에 놓인 쌓기나무는 모두 몇 개일까요?';
    var sol = solStep('① 층별로 세기', '1층 ' + hLayerCount(H, 1) + '개, 2층 ' + c2 + '개, 3층 ' + c3 + '개');
    sol += solStep('② 2층 + 3층', c2 + ' + ' + c3 + ' = <b>' + ans + '</b>');
    sol += '<div class="sol-why">💡 높이 2 이상인 기둥이 2층(또는 3층)에 쌓기나무가 있어요. 2층: 높이 2 이상 기둥 수, 3층: 높이 3인 기둥 수!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 1층(' + hLayerCount(H, 1) + '개)을 더하면 안 돼요. 문제는 <b>2층과 3층</b>의 합이에요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '개</div>';
    var wrongs = [
      nW(hTotal(H), '개', '1층까지 모두 더했어요.', '2층 ' + c2 + '개 + 3층 ' + c3 + '개 = ' + ans + '개'),
      nW(c2, '개', '2층만 세고 3층을 더하지 않았어요.', '2층 ' + c2 + '개 + 3층 ' + c3 + '개 = ' + ans + '개'),
      nW(ans + 1, '개', '하나 더 세었어요.', '2층 ' + c2 + '개 + 3층 ' + c3 + '개 = ' + ans + '개'),
      nW(ans - 1, '개', '하나 덜 세었어요.', '2층 ' + c2 + '개 + 3층 ' + c3 + '개 = ' + ans + '개'),
      nW(hLayerCount(H, 1), '개', '1층의 개수를 답으로 썼어요.', '2층 ' + c2 + '개 + 3층 ' + c3 + '개 = ' + ans + '개')
    ];
    return mkQ(3, q, nOpt(ans, '개'), wrongs, sol, y3Iso(H), { kind: 'y3_layerSum', H: H, c2: c2, c3: c3, ans: ans });
  }

  /* ---------- 3-프로 ⑥ : 숫자표에서 가장 높은 곳과 낮은 곳의 차 ---------- */
  function y3_topNumDiff() {
    var H = y3RandShape(pick([2, 3]), pick([2, 3]), 3, { minTotal: 6, maxTotal: 13, minMax: 3 });
    var mx = hMax(H), mn = 9;
    for (var j = 0; j < hRows(H); j++) for (var i = 0; i < hCols(H); i++) if (H[j][i] < mn) mn = H[j][i];
    if (mn === mx) mn = 1;
    var ans = mx - mn;
    var q = '위에서 본 모양에 쌓기나무의 개수를 숫자로 나타내었습니다.<br><b>가장 높은 곳</b>과 <b>가장 낮은 곳</b>의 쌓기나무 개수의 차이는?';
    var sol = solStep('① 가장 높은 곳 / 가장 낮은 곳', '가장 큰 숫자 = ' + mx + ', 가장 작은 숫자 = ' + mn);
    sol += solStep('② 차 구하기', mx + ' − ' + mn + ' = <b>' + ans + '</b>');
    sol += '<div class="sol-why">💡 숫자표에서 가장 큰 수와 가장 작은 수를 찾아 빼면 돼요: ' + mx + ' − ' + mn + ' = ' + ans + '</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 가장 큰 숫자만 답으로 쓰면 안 돼요. 가장 작은 숫자와의 <b>차</b>를 구해요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '층 차이</div>';
    var wrongs = [
      nW(mx, '층', '가장 높은 곳만 답으로 썼어요.', mx + ' − ' + mn + ' = ' + ans),
      nW(mn, '층', '가장 낮은 곳만 답으로 썼어요.', mx + ' − ' + mn + ' = ' + ans),
      nW(mx + mn, '층', '차가 아니라 더했어요.', mx + ' − ' + mn + ' = ' + ans),
      nW(ans + 1, '층', '하나 더 크게 계산했어요.', mx + ' − ' + mn + ' = ' + ans),
      nW(ans - 1, '층', '하나 작게 계산했어요.', mx + ' − ' + mn + ' = ' + ans)
    ];
    return mkQ(3, q, nOpt(ans, '층'), wrongs, sol, topViewSVG(H, { cs: 34, nums: true, aria: '위에서 본 모양 숫자표' }), { kind: 'y3_topNumDiff', H: H, mx: mx, mn: mn, ans: ans });
  }

  /* ---------- 3-레전드 ① : 위에서 본 칸 수 + 전체 개수 → 2층 이상 개수 ---------- */
  function y3_deepExtraAbove() {
    var H = y3RandShape(pick([2, 3]), pick([2, 3]), 3, { minTotal: 5, maxTotal: 9, minMax: 1 });
    var k = hTopCount(H), extra = rnd(2, 5), T = k + extra;
    var Tv = H.map(function (r) { return r.map(function (h) { return h > 0 ? 1 : 0; }); });
    var q = '위에서 본 모양이 아래 그림과 같이 <b>' + k + '칸</b>이고, 쌓기나무는 <b>모두 ' + T + '개</b>입니다.<br><b>2층 이상</b>에 놓인 쌓기나무는 모두 몇 개일까요?';
    var sol = solStep('① 위에서 본 칸 수 = 바닥의 개수', '위에서 본 칸마다 기둥이 하나씩 → 1층(바닥)에는 ' + k + '개가 놓여 있어요.');
    sol += solStep('② 2층 이상에 놓인 쌓기나무', '전체 ' + T + '개 − 바닥 ' + k + '개 = ' + extra + '개');
    sol += solStep('③ 확인', '바닥 ' + k + '개 + 2층 이상 ' + extra + '개 = ' + T + '개 ✓');
    sol += '<div class="sol-why">💡 위에서 본 모양의 칸 수 = 1층에 놓인 쌓기나무 수! 그래서 2층 이상에 놓인 쌓기나무 = <b>전체 개수 − 위에서 본 칸 수</b>!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 위에서 본 칸 수 ' + k + '칸은 전체 높이가 아니라 <b>바닥(1층)의 개수</b>예요. ' + T + ' − ' + k + ' = ' + extra + '</div>';
    sol += '<div class="sol-final">정답: ' + extra + '개</div>';
    var wrongs = [
      nW(T, '개', '전체 개수를 그대로 답으로 썼어요.', T + ' − ' + k + ' = ' + extra),
      nW(k, '개', '위에서 본 칸 수(바닥 개수)를 답으로 썼어요.', T + ' − ' + k + ' = ' + extra),
      nW(T + k, '개', '빼야 할 것을 더했어요.', T + ' − ' + k + ' = ' + extra),
      nW(extra + 1, '개', '하나 더 크게 계산했어요.', T + ' − ' + k + ' = ' + extra),
      nW(extra - 1, '개', '하나 작게 계산했어요.', T + ' − ' + k + ' = ' + extra)
    ];
    return mkQ(3, q, nOpt(extra, '개'), wrongs, sol, topViewSVG(Tv, { cs: 34, aria: '위에서 본 모양' }), { kind: 'y3_deepExtraAbove', k: k, T: T, extra: extra, H: Tv });
  }

  /* ---------- 3-레전드 ② : 정육면체가 되려면 몇 개 더 필요? ---------- */
  function y3_deepAddToCube() {
    var H = y3RandShape(3, 3, 2, { minTotal: 9, maxTotal: 15, minMax: 2 });
    var total = hTotal(H), full = 27, ans = full - total;
    var q = '가로 3칸, 세로 3칸 바닥 위에 쌓기나무를 <b>2층까지</b> 쌓았습니다. 이것을 <b>가로 3칸, 세로 3칸, 높이 3층</b>인 정육면체 모양으로 만들려면 쌓기나무가 모두 몇 개 더 필요할까요?';
    var sol = solStep('① 만들 정육면체의 쌓기나무 수', '3 × 3 × 3 = ' + full + '개');
    sol += solStep('② 지금 쌓은 쌓기나무 수', '기둥들의 높이를 더하면 ' + total + '개');
    sol += solStep('③ 더 필요한 쌓기나무', full + ' − ' + total + ' = <b>' + ans + '</b>');
    sol += '<div class="sol-why">💡 (만들 정육면체 전체) − (지금 쌓은 개수) = 더 필요한 개수! ' + full + ' − ' + total + ' = ' + ans + '</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 지금 쌓은 개수를 빼는 것을 잊지 마세요. 그리고 정육면체 전체는 3×3×3 = 27개예요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '개</div>';
    var wrongs = [
      nW(full, '개', '정육면체 전체 개수를 그대로 답으로 썼어요.', full + ' − ' + total + ' = ' + ans),
      nW(total, '개', '지금 쌓은 개수를 답으로 썼어요.', full + ' − ' + total + ' = ' + ans),
      nW(full - hTopCount(H), '개', '1층만 3×3으로 채운다고 생각했어요.', '3층까지 채워요: 27 − ' + total + ' = ' + ans),
      nW(ans + 1, '개', '하나 더 크게 계산했어요.', '27 − ' + total + ' = ' + ans),
      nW(ans - 1, '개', '하나 작게 계산했어요.', '27 − ' + total + ' = ' + ans)
    ];
    return mkQ(3, q, nOpt(ans, '개'), wrongs, sol, y3Iso(H), { kind: 'y3_deepAddToCube', H: H, total: total, full: full, ans: ans });
  }

  /* ---------- 3-레전드 ③ : 위·앞·옆에서 본 모양의 칸 수의 합 ---------- */
  function y3_deepViewsSum() {
    var H = y3RandShape(pick([2, 3]), pick([2, 3]), 3, { minTotal: 6, maxTotal: 12, minMax: 2 });
    var t = hTopCount(H), f = hFrontCount(H), s = hSideCount(H), ans = t + f + s;
    var q = '쌓기나무로 만든 입체도형입니다. <b>위·앞·옆</b>에서 본 모양의 칸 수를 <b>모두 더하면</b> 몇 칸일까요?';
    var fcols = hFrontCols(H), scols = hSideCols(H);
    var sol = solStep('① 위에서 본 모양', '기둥 수 = ' + t + '칸');
    sol += solStep('② 앞에서 본 모양', '열마다 가장 높은 층 ' + fcols.join(', ') + ' → ' + f + '칸');
    sol += solStep('③ 옆에서 본 모양', '줄마다 가장 높은 층 ' + scols.join(', ') + ' → ' + s + '칸');
    sol += solStep('④ 모두 더하기', t + ' + ' + f + ' + ' + s + ' = <b>' + ans + '</b>');
    sol += '<div class="sol-why">💡 위 = 기둥 수, 앞 = 열마다 가장 높은 층의 합, 옆 = 줄마다 가장 높은 층의 합! 세 값을 모두 더해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 쌓기나무 전체 개수(' + hTotal(H) + '개)를 더하는 게 아니에요. <b>세 방향에서 본 칸 수</b>의 합이에요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '칸</div>';
    var wrongs = [
      nW(hTotal(H), '칸', '쌓기나무 전체 개수를 답으로 썼어요.', '위 ' + t + ' + 앞 ' + f + ' + 옆 ' + s + ' = ' + ans),
      nW(t + f, '칸', '옆에서 본 모양의 칸 수를 더하지 않았어요.', t + ' + ' + f + ' + ' + s + ' = ' + ans),
      nW(ans + 1, '칸', '하나 더 크게 계산했어요.', t + ' + ' + f + ' + ' + s + ' = ' + ans),
      nW(ans - 1, '칸', '하나 작게 계산했어요.', t + ' + ' + f + ' + ' + s + ' = ' + ans),
      nW(ans + 2, '칸', '두 칸 더 크게 계산했어요.', t + ' + ' + f + ' + ' + s + ' = ' + ans)
    ];
    return mkQ(3, q, nOpt(ans, '칸'), wrongs, sol, y3Iso(H), { kind: 'y3_deepViewsSum', H: H, t: t, f: f, s: s, ans: ans });
  }

  /* ---------- 3-레전드 ④ : 어느 방향에서도 보이지 않는 쌓기나무 ---------- */
  function y3_deepHiddenCount() {
    var H = y3RandShape(3, 3, 3, { minTotal: 9, maxTotal: 15, minMax: 2, requireHidden: true });
    var hid = hHiddenList(H).length;
    if (hid < 1) { H = [[2, 2], [2, 1]]; hid = hHiddenList(H).length; }
    var q = '쌓기나무로 만든 입체도형입니다. <b>위·앞·옆</b> 어느 방향에서 보아도 보이지 않는 쌓기나무는 모두 몇 개일까요?';
    var sol = solStep('① 어떻게 가려지나요?', '어떤 쌓기나무가 <b>위에는 다른 쌓기나무가 있고</b>, <b>앞에도</b>, <b>옆에도</b> 다른 쌓기나무가 있어야 세 방향에서 모두 가려져요.');
    sol += solStep('② 가려진 곳 찾기', '이 입체도형에서 그렇게 가려진 쌓기나무는 모두 ' + hid + '개예요.');
    sol += '<div class="sol-why">💡 세 방향(위·앞·옆)에서 모두 보이지 않으려면 위·앞·옆 세 면이 모두 다른 쌓기나무에 막혀 있어야 해요.</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 위에서만 안 보인다고 세면 안 돼요. 앞·옆에서 봤을 때도 가려져야 해요!</div>';
    sol += '<div class="sol-final">정답: ' + hid + '개</div>';
    var wrongs = [
      nW(hid + 1, '개', '하나 더 세었어요.', '세 방향에서 모두 가려진 쌓기나무는 ' + hid + '개예요.'),
      nW(hid - 1 > 0 ? hid - 1 : hid + 2, '개', '하나 덜 세었어요.', '세 방향에서 모두 가려진 쌓기나무는 ' + hid + '개예요.'),
      nW(hTotal(H) - hid, '개', '보이는 쌓기나무 수를 답으로 썼어요.', '전체 ' + hTotal(H) + '개 중 가려진 것 ' + hid + '개!'),
      nW(hTotal(H), '개', '전체 쌓기나무 수를 답으로 썼어요.', '그중 세 방향에서 모두 가려진 것은 ' + hid + '개예요.'),
      nW(hAboveCount(H), '개', '2층 이상에 놓인 쌓기나무 수를 답으로 썼어요.', '가려진 쌓기나무는 ' + hid + '개예요.')
    ];
    return mkQ(3, q, nOpt(hid, '개'), wrongs, sol, y3Iso(H), { kind: 'y3_deepHiddenCount', H: H, hid: hid });
  }

  /* ---------- 3-레전드 ⑤ : 위에서 본 칸 수 + 전체 개수 → 가장 높게 쌓은 곳 최대 층수 ---------- */
  function y3_deepMaxHeight() {
    var H = y3RandShape(pick([2, 3]), pick([2, 3]), 3, { minTotal: 4, maxTotal: 6, minMax: 1 });
    var k = hTopCount(H), extra = rnd(3, 6), T = k + extra;
    var ans = 1 + extra;
    var Tv = y3TopShapeV(H);
    var q = '위에서 본 모양이 아래 그림과 같이 <b>' + k + '칸</b>이고, 쌓기나무 <b>' + T + '개</b>를 모두 사용하여 쌓았습니다.<br><b>가장 높게</b> 쌓은 곳은 <b>최대 몇 층</b>까지 될 수 있을까요?';
    var sol = solStep('① 바닥에 반드시 놓이는 개수', '위에서 본 칸마다 1개씩은 꼭 있어야 해요 → 1층에 ' + k + '개');
    sol += solStep('② 남는 쌓기나무', T + ' − ' + k + ' = ' + extra + '개를 한 기둥 위에 모두 올리면 가장 높아져요.');
    sol += solStep('③ 가장 높은 기둥', '1층 1개 + 올린 ' + extra + '개 = <b>' + ans + '층</b>');
    sol += '<div class="sol-why">💡 가장 높게 쌓으려면 남는 쌓기나무를 <b>한 곳에 몰아서</b> 쌓아요: 1 + (전체 − 위에서 본 칸 수) = ' + ans + '층</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: ' + extra + '개를 올렸다고 ' + extra + '층이 아니에요. 그 밑에 1층이 이미 있어서 1 + ' + extra + ' = ' + ans + '층!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '층</div>';
    var wrongs = [
      nW(extra, '층', '이미 놓인 1층을 빼고 생각했어요.', '1층 + 올린 ' + extra + '개 = ' + ans + '층'),
      nW(T, '층', '전체 쌓기나무 수를 층수로 썼어요.', '1 + ' + extra + ' = ' + ans + '층'),
      nW(k, '층', '위에서 본 칸 수를 층수로 썼어요.', '1 + ' + extra + ' = ' + ans + '층'),
      nW(ans + 1, '층', '한 층 더 크게 계산했어요.', '1 + ' + extra + ' = ' + ans + '층'),
      nW(ans - 1, '층', '한 층 작게 계산했어요.', '1 + ' + extra + ' = ' + ans + '층')
    ];
    return mkQ(3, q, nOpt(ans, '층'), wrongs, sol, topViewSVG(Tv, { cs: 34, aria: '위에서 본 모양' }), { kind: 'y3_deepMaxHeight', k: k, T: T, extra: extra, ans: ans });
  }

  /* ---------- 3-문장제 ---------- */
  function y3_storyLayers() {
    var c = rnd(1, 3), b = c + rnd(1, 3), a = b + rnd(1, 4);
    var ans = a + b + c;
    var q = '쌓기나무를 <b>1층에 ' + a + '개</b>, <b>2층에 ' + b + '개</b>, <b>3층에 ' + c + '개</b> 놓아 입체도형을 만들었습니다. 쌓기나무는 모두 몇 개일까요?';
    var sol = solStep('① 층별로 모으기', '1층 ' + a + '개, 2층 ' + b + '개, 3층 ' + c + '개');
    sol += solStep('② 모두 더하기', a + ' + ' + b + ' + ' + c + ' = <b>' + ans + '</b>');
    sol += '<div class="sol-why">💡 층별로 놓인 쌓기나무를 모두 더하면 전체 개수! ' + a + ' + ' + b + ' + ' + c + ' = ' + ans + '개</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 1층에 놓인 개수(' + a + '개)만 세면 안 돼요. 2층·3층도 더해요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '개</div>';
    var wrongs = [
      nW(a, '개', '1층에 놓인 개수만 세었어요.', a + ' + ' + b + ' + ' + c + ' = ' + ans),
      nW(a * 3, '개', '3층이니까 1층 개수의 3배라고 생각했어요.', a + ' + ' + b + ' + ' + c + ' = ' + ans),
      nW(ans + 1, '개', '하나 더 세었어요.', a + ' + ' + b + ' + ' + c + ' = ' + ans),
      nW(ans - 1, '개', '하나 덜 세었어요.', a + ' + ' + b + ' + ' + c + ' = ' + ans),
      nW(a + b, '개', '3층에 놓인 개수를 더하지 않았어요.', a + ' + ' + b + ' + ' + c + ' = ' + ans)
    ];
    return mkQ(3, q, nOpt(ans, '개'), wrongs, sol, '', { kind: 'y3_storyLayers', a: a, b: b, c: c, ans: ans, story: true });
  }
  function y3_storyBox() {
    var a = rnd(3, 6), b = rnd(2, 5), c = rnd(2, 4);
    var ans = a * b * c;
    var q = '쌓기나무를 한 줄에 <b>가로 ' + a + '개</b>씩 <b>' + b + '줄</b>로 놓고, <b>' + c + '층</b>으로 빈틈없이 쌓았습니다. 쌓기나무는 모두 몇 개일까요?';
    var sol = solStep('① 한 층에 몇 개?', a + ' × ' + b + ' = ' + (a * b) + '개');
    sol += solStep('② ' + c + '층이니까', (a * b) + ' × ' + c + ' = <b>' + ans + '</b>');
    sol += '<div class="sol-why">💡 쌓기나무 전체 개수 = 가로 × 세로 × 층수! ' + a + ' × ' + b + ' × ' + c + ' = ' + ans + '개</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 한 층만 세면 ' + (a * b) + '개예요. ' + c + '층을 곱해요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '개</div>';
    var wrongs = [
      nW(a * b, '개', '한 층에 놓인 개수만 셌어요.', (a * b) + ' × ' + c + ' = ' + ans),
      nW(a + b + c, '개', '세 수를 더했어요.', '곱해야 해요: ' + a + ' × ' + b + ' × ' + c + ' = ' + ans),
      nW(a * b + c, '개', '한 층 개수에 층수를 더했어요.', '(a × b) × c = ' + ans),
      nW(ans + a, '개', '한 줄을 더 세었어요.', a + ' × ' + b + ' × ' + c + ' = ' + ans),
      nW(ans - a, '개', '한 줄을 덜 세었어요.', a + ' × ' + b + ' × ' + c + ' = ' + ans)
    ];
    return mkQ(3, q, nOpt(ans, '개'), wrongs, sol, '', { kind: 'y3_storyBox', a: a, b: b, c: c, ans: ans, story: true });
  }
  function y3_storyLeftover() {
    var a = rnd(2, 4), b = rnd(2, 3), c = 2, need = a * b * c;
    var have = need + rnd(3, 12);
    var ans = have - need;
    var q = '쌓기나무 <b>' + have + '개</b>가 있습니다. 가로 <b>' + a + '개</b>, 세로 <b>' + b + '개</b>, <b>' + c + '층</b>인 직육면체 모양으로 빈틈없이 쌓았습니다. 남는 쌓기나무는 몇 개일까요?';
    var sol = solStep('① 직육면체에 들어간 쌓기나무', a + ' × ' + b + ' × ' + c + ' = ' + need + '개');
    sol += solStep('② 남는 쌓기나무', have + ' − ' + need + ' = <b>' + ans + '</b>');
    sol += '<div class="sol-why">💡 (처음 쌓기나무) − (직육면체에 들어간 개수) = 남는 개수! ' + have + ' − ' + need + ' = ' + ans + '개</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 직육면체에 들어간 개수를 빼지 않으면 안 돼요. 가로 × 세로 × 층수 = ' + need + '개!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '개</div>';
    var wrongs = [
      nW(need, '개', '직육면체에 들어간 개수를 답으로 썼어요.', have + ' − ' + need + ' = ' + ans),
      nW(have + need, '개', '빼야 할 것을 더했어요.', have + ' − ' + need + ' = ' + ans),
      nW(ans + 1, '개', '하나 더 크게 계산했어요.', have + ' − ' + need + ' = ' + ans),
      nW(ans - 1, '개', '하나 작게 계산했어요.', have + ' − ' + need + ' = ' + ans),
      nW(a * b, '개', '한 층에 들어가는 개수만 계산했어요.', need + '개가 들어가고 ' + have + ' − ' + need + ' = ' + ans)
    ];
    return mkQ(3, q, nOpt(ans, '개'), wrongs, sol, '', { kind: 'y3_storyLeftover', a: a, b: b, c: c, need: need, have: have, ans: ans, story: true });
  }
  function y3_storyAbove() {
    var H = y3RandShape(pick([2, 3]), pick([2, 3]), 3, { minTotal: 4, maxTotal: 7, minMax: 1 });
    var k = hTopCount(H), extra = rnd(3, 7), T = k + extra;
    var Tv = y3TopShapeV(H);
    var q = '쌓기나무를 쌓고 위에서 보았더니 오른쪽 그림과 같이 <b>' + k + '칸</b>이었습니다. 쌓기나무가 모두 <b>' + T + '개</b>라면, <b>2층 이상</b>에 놓인 쌓기나무는 몇 개일까요?';
    var sol = solStep('① 위에서 본 칸 = 바닥(1층) 개수', '위에서 본 칸마다 1개씩 바닥에 놓여 있어요 → 1층에 ' + k + '개');
    sol += solStep('② 2층 이상에 놓인 개수', '전체 ' + T + '개 − 1층 ' + k + '개 = <b>' + extra + '개</b>');
    sol += '<div class="sol-why">💡 위에서 본 모양의 칸 수는 1층에 놓인 쌓기나무 수와 같아요! 그래서 2층 이상 = 전체 − 위에서 본 칸 수!</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 전체 ' + T + '개를 그대로 답으로 쓰면 안 돼요. 1층 ' + k + '개를 빼요!</div>';
    sol += '<div class="sol-final">정답: ' + extra + '개</div>';
    var wrongs = [
      nW(T, '개', '전체 개수를 그대로 답으로 썼어요.', T + ' − ' + k + ' = ' + extra),
      nW(k, '개', '1층에 놓인 개수를 답으로 썼어요.', T + ' − ' + k + ' = ' + extra),
      nW(T + k, '개', '빼야 할 것을 더했어요.', T + ' − ' + k + ' = ' + extra),
      nW(extra + 1, '개', '하나 더 크게 계산했어요.', T + ' − ' + k + ' = ' + extra),
      nW(extra - 1, '개', '하나 작게 계산했어요.', T + ' − ' + k + ' = ' + extra)
    ];
    return mkQ(3, q, nOpt(extra, '개'), wrongs, sol, topViewSVG(Tv, { cs: 34, aria: '위에서 본 모양' }), { kind: 'y3_storyAbove', k: k, T: T, extra: extra, story: true });
  }
  function y3_storyLessSecond() {
    var a = rnd(3, 6), b = rnd(2, 4);
    var first = a * b, less = rnd(2, 5), second = first - less;
    if (second < 1) second = 1;
    var ans = first + second;
    var q = '쌓기나무를 바닥에 한 줄에 <b>' + a + '개</b>씩 <b>' + b + '줄</b>로 놓았습니다. 2층에는 1층보다 <b>' + less + '개 적게</b> 놓았습니다. 쌓기나무는 모두 몇 개일까요?';
    var sol = solStep('① 1층에 놓인 개수', a + ' × ' + b + ' = ' + first + '개');
    sol += solStep('② 2층에 놓인 개수', first + ' − ' + less + ' = ' + second + '개');
    sol += solStep('③ 모두 더하기', first + ' + ' + second + ' = <b>' + ans + '</b>');
    sol += '<div class="sol-why">💡 1층과 2층에 놓인 개수를 각각 구해서 더해요: ' + first + ' + ' + second + ' = ' + ans + '개</div>';
    sol += '<div class="sol-trap">🚨 실수 포인트: 1층 개수만 세거나, 2층에 ' + less + '개를 더하면 안 돼요. 2층은 <b>빼서</b> 구해요!</div>';
    sol += '<div class="sol-final">정답: ' + ans + '개</div>';
    var wrongs = [
      nW(first, '개', '1층에 놓인 개수만 셌어요.', first + ' + ' + second + ' = ' + ans),
      nW(first + first + less, '개', '2층에 ' + less + '개를 더했어요.', '2층 = ' + first + ' − ' + less + ' = ' + second + ' → ' + ans),
      nW(ans + 1, '개', '하나 더 크게 계산했어요.', first + ' + ' + second + ' = ' + ans),
      nW(ans - 1, '개', '하나 작게 계산했어요.', first + ' + ' + second + ' = ' + ans),
      nW(first + less, '개', '2층 개수를 더해서 구했어요.', '2층 = ' + first + ' − ' + less + ' = ' + second + ' → ' + ans)
    ];
    return mkQ(3, q, nOpt(ans, '개'), wrongs, sol, '', { kind: 'y3_storyLessSecond', a: a, b: b, first: first, less: less, second: second, ans: ans, story: true });
  }

  /* ---------- 3단원 풀 ---------- */
  var S3_EASY = [y3_totalCubes, y3_topCount, y3_layerCount, y3_tallest, y3_frontCount, y3_sideCount];
  var S3_HARD = [y3_topNumTotal, y3_topNumFront, y3_topNumSide, y3_viewCompare, y3_layerSum, y3_topNumDiff];
  var S3_DEEP = [y3_deepExtraAbove, y3_deepAddToCube, y3_deepViewsSum, y3_deepHiddenCount, y3_deepMaxHeight];
  var S3_STORY = [
    ['y3_story_layers', y3_storyLayers],
    ['y3_story_box', y3_storyBox],
    ['y3_story_leftover', y3_storyLeftover],
    ['y3_story_above', y3_storyAbove],
    ['y3_story_lessSecond', y3_storyLessSecond]
  ];

  /* ============================================================
     UNIT 4 — 비례식과 비례배분 (6-2 · v5.10.1)
     비의 성질 · 간단한 자연수의 비 · 비례식(전항·후항·외항·내항) · 비례식의 성질 · 비례배분
     루키(easy) · 프로(hard) · 레전드(deep) · 📝 문장제(story)
     ============================================================ */

  /* ---------- 4단원 공통 도우미 ---------- */
  function y4W(txt, why, tip) { return { h: String(txt), txt: String(txt), why: why || '', tip: tip || '' }; }
  function y4Pick3(correctTxt, cands) {
    var out = [], seen = {}; seen[String(correctTxt)] = 1;
    for (var i = 0; i < cands.length && out.length < 3; i++) {
      var c = cands[i]; if (!c) continue; var t = String(c.txt); if (seen[t]) continue; seen[t] = 1; out.push(c);
    }
    return out;
  }
  function y4Prop(unit, q, correct, cands, sol, vis, meta) {
    return mkQ(unit, q, correct, y4Pick3(correct.txt, cands), sol, vis || '', meta);
  }
  function y4Sol(steps, why, trap) {
    var s = '';
    for (var i = 0; i < steps.length; i++) s += solStep(steps[i][0], steps[i][1]);
    s += '<div class="sol-why">💡 ' + why + '</div><div class="sol-trap">🚨 실수 포인트: ' + trap + '</div>';
    return s;
  }
  function y4Fin(sol, ansHtml) { return sol + '<div class="sol-final">정답: ' + ansHtml + '</div>'; }

  /* ============================================================
     4-루키 (easy)
     ============================================================ */

  /* ---------- 4-루키 ① : 비의 성질 — 전항·후항에 같은 수 곱하기 ---------- */
  function y4_ratioScaleEasy() {
    var BASE = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 3], [3, 7], [4, 7], [5, 6], [2, 7]];
    var bs = pick(BASE), a = bs[0], b = bs[1], k = pick([2, 3, 4, 5]);
    var A = a * k, B = b * k;
    var ansT = A + ' : ' + B;
    var q = '비 <b>' + a + ' : ' + b + '</b>의 전항과 후항에 <b>똑같이 ' + k + '</b>' + josa(k, '을/를') + ' 곱했어요. 새로운 비는?';
    var sol = y4Sol([
      ['전항에 ' + k + ' 곱하기', a + ' × ' + k + ' = <b>' + A + '</b>'],
      ['후항에 ' + k + ' 곱하기', b + ' × ' + k + ' = <b>' + B + '</b>'],
      ['새로운 비', A + ' : ' + B + ' → ' + A + ' ÷ ' + B + ' = ' + a + ' ÷ ' + b + ' (비율이 그대로!)']
    ], '전항과 후항에 <b>같은 수를 곱하면</b> 비율은 변하지 않아요.', '더하기가 아니라 곱하기! ' + a + ' + ' + k + ' = ' + (a + k) + '가 아니에요.');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W((a + k) + ' : ' + (b + k), '곱하지 않고 ' + k + josa(k, '을/를') + ' 더했어요.', '같은 수를 <b>곱해요</b>: ' + a + ' × ' + k + ' = ' + A + ', ' + b + ' × ' + k + ' = ' + B),
      y4W(A + ' : ' + b, '전항에만 ' + k + josa(k, '을/를') + ' 곱하고 후항은 그대로 뒀어요.', '후항도 똑같이 ' + b + ' × ' + k + ' = ' + B),
      y4W(a + ' : ' + B, '후항에만 ' + k + josa(k, '을/를') + ' 곱했어요.', '전항도 똑같이 ' + a + ' × ' + k + ' = ' + A),
      y4W((A + 1) + ' : ' + B, '전항을 하나 더 크게 계산했어요.', a + ' × ' + k + ' = ' + A)
    ];
    return y4Prop(4, q, sOpt(ansT), wrongs, sol, '', { kind: 'y4_ratioScaleEasy', a: a, b: b, k: k, A: A, B: B });
  }

  /* ---------- 4-루키 ② : 전항과 후항 ---------- */
  function y4_termNames() {
    var BASE = [[3, 5], [7, 9], [2, 11], [6, 8], [4, 13], [9, 10], [5, 12], [8, 15], [11, 14]];
    var bs = pick(BASE), a = bs[0], b = bs[1];
    var ansT = '전항 ' + a + ', 후항 ' + b;
    var q = '비 <b>' + a + ' : ' + b + '</b>에서 <b>전항</b>과 <b>후항</b>을 바르게 짝지은 것은?';
    var sol = y4Sol([
      ['전항 — 앞에 있는 항', a],
      ['후항 — 뒤에 있는 항', b],
      ['짝지으면', '전항 ' + a + ', 후항 ' + b]
    ], '비에서 ‘:’의 <b>앞에 있는 항이 전항</b>, <b>뒤에 있는 항이 후항</b>이에요.', '‘전’은 앞, ‘후’는 뒤! ' + b + '가 전항이 되면 안 돼요.');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('전항 ' + b + ', 후항 ' + a, '앞뒤를 바꿔 놓았어요.', '‘:’의 앞 ' + a + '가 전항, 뒤 ' + b + '가 후항!'),
      y4W('전항 ' + a + ', 후항 ' + (a + b), '후항에 ' + b + '가 아니라 두 수를 더한 수를 썼어요.', '후항은 ‘:’ 뒤에 있는 ' + b + '예요.'),
      y4W('전항 ' + (a + b) + ', 후항 ' + b, '전항에 ' + a + '가 아니라 두 수를 더한 수를 썼어요.', '전항은 ‘:’ 앞에 있는 ' + a + '예요.'),
      y4W('전항 ' + a + '개, 후항 ' + b + '개', '항은 개수가 아니라 비의 두 수 자체예요.', '전항은 수 ' + a + ', 후항은 수 ' + b)
    ];
    return y4Prop(4, q, sOpt(ansT), wrongs, sol, '', { kind: 'y4_termNames', a: a, b: b });
  }

  /* ---------- 4-루키 ③ : 소수의 비 → 간단한 자연수의 비 (×10) ---------- */
  function y4_simplifyDecEasy() {
    var L = [[3, 5], [2, 7], [4, 9], [7, 8], [3, 8], [5, 9], [2, 5], [1, 4], [6, 7], [3, 7]];
    var p = pick(L), a = p[0], b = p[1];
    var aS = d1(a), bS = d1(b);
    var ansT = a + ' : ' + b;
    var q = '소수의 비 <b>' + aS + ' : ' + bS + '</b>를 가장 간단한 자연수의 비로 나타내면?';
    var sol = y4Sol([
      ['두 항에 10 곱하기', aS + ' × 10 = ' + a + ', ' + bS + ' × 10 = ' + b + ' → ' + a + ' : ' + b],
      ['더 간단히 할 수 있나요?', a + '와 ' + b + '는 1 말고 다른 공약수가 없어요 → ' + a + ' : ' + b + '가 가장 간단해요!']
    ], '소수 한 자리 수의 비는 두 항에 <b>똑같이 10을 곱해</b> 자연수의 비로 바꿔요.', aS + ' : ' + bS + '에서 ‘.’만 떼면 안 돼요. 두 항에 똑같이 10을 곱해요!');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W((a * 10) + ' : ' + (b * 10), '10을 한 번 더 곱했어요.', aS + ' × 10 = ' + a + ', ' + bS + ' × 10 = ' + b),
      y4W('1 : ' + b, '전항을 1로 바꿔 버렸어요.', '두 항을 똑같이 10배 해요: ' + a + ' : ' + b),
      y4W(a + ' : ' + (b * 10), '후항에만 10을 곱했어요.', '전항에도 똑같이 10을 곱해요: ' + a),
      y4W(aS + ' : ' + b, '전항만 자연수로 바꿨어요.', aS + ' : ' + bS + ' → 둘 다 ×10 → ' + a + ' : ' + b)
    ];
    return y4Prop(4, q, sOpt(ansT), wrongs, sol, '', { kind: 'y4_simplifyDecEasy', a: a, b: b, aS: aS, bS: bS });
  }

  /* ---------- 4-루키 ④ : 분수의 비 → 통분해서 간단한 자연수의 비 ---------- */
  function y4_simplifyFracEasy() {
    var L = [[1, 2, 1, 3], [1, 2, 1, 4], [2, 3, 1, 2], [1, 3, 1, 4], [3, 4, 1, 2], [1, 2, 2, 3], [2, 3, 3, 4], [3, 5, 1, 2]];
    var p = pick(L), a = p[0], b = p[1], c = p[2], d = p[3];
    var Lc = lcmN(b, d), n1 = a * (Lc / b), n2 = c * (Lc / d), g = gcdN(n1, n2), sa = n1 / g, sb = n2 / g;
    var ansT = sa + ' : ' + sb;
    var q = '분수의 비 ' + fracHTML(a, b) + ' : ' + fracHTML(c, d) + '를 가장 간단한 자연수의 비로 나타내면?';
    var sol = y4Sol([
      ['통분하기 (분모 ' + Lc + ')', fracHTML(a, b) + ' = ' + fracHTML(n1, Lc) + ', ' + fracHTML(c, d) + ' = ' + fracHTML(n2, Lc) + ' → ' + fracHTML(n1, Lc) + ' : ' + fracHTML(n2, Lc)],
      ['두 항에 ' + Lc + ' 곱하기', n1 + ' : ' + n2],
      ['약분하기', g > 1 ? '두 항을 ' + g + josa(g, '으로/로') + ' 나누기 → ' + sa + ' : ' + sb : '더 나눌 수 있는 수가 없어요 → ' + sa + ' : ' + sb]
    ], '분수의 비는 먼저 <b>통분</b>하고, 두 항에 분모를 곱해 자연수의 비로 바꾼 뒤 약분해요.', '분모는 그대로 두고 분자만 ' + a + ' : ' + c + '로 쓰면 안 돼요!');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W(n1 + ' : ' + n2, g > 1 ? '약분을 하지 않았어요. 두 항을 ' + g + josa(g, '으로/로') + ' 나눠요.' : '통분한 분자끼리의 비가 아니에요.', g > 1 ? n1 + ' ÷ ' + g + ' = ' + sa + ', ' + n2 + ' ÷ ' + g + ' = ' + sb : '통분해서 ' + n1 + ' : ' + n2),
      y4W(sb + ' : ' + sa, '전항과 후항의 차례를 바꿨어요.', '차례는 그대로! ' + sa + ' : ' + sb),
      y4W((a + c) + ' : ' + (b + d), '분자끼리, 분모끼리 더했어요. 비는 견주는 것이에요.', '통분부터: ' + fracHTML(n1, Lc) + ' : ' + fracHTML(n2, Lc) + ' → ' + n1 + ' : ' + n2 + (g > 1 ? ' → ' + ansT : '')),
      y4W(a + ' : ' + c, '통분하지 않고 분자만 골라 썼어요.', '통분해서 분모를 같게 만든 뒤 분자를 비교해요: ' + n1 + ' : ' + n2 + (g > 1 ? ' → ' + ansT : ''))
    ];
    return y4Prop(4, q, sOpt(ansT), wrongs, sol, '', { kind: 'y4_simplifyFracEasy', a: a, b: b, c: c, d: d, L: Lc, n1: n1, n2: n2, g: g, sa: sa, sb: sb });
  }

  /* ---------- 4-루키 ⑤ : 비례식 읽기 ---------- */
  function y4_propRead() {
    var BASE = [[2, 3], [3, 4], [1, 2], [3, 5], [4, 5], [2, 5]];
    var bs = pick(BASE), a = bs[0], b = bs[1], k = pick([2, 3, 4, 5]);
    var c = a * k, d = b * k;
    var ansT = a + ' 대 ' + b + '는 ' + c + ' 대 ' + d + '와 같다';
    var q = '비례식 <b>' + a + ' : ' + b + ' = ' + c + ' : ' + d + '</b>를 바르게 읽은 것은?';
    var sol = y4Sol([
      ['왼쪽 비 읽기', a + ' : ' + b + ' → ' + a + ' 대 ' + b],
      ['= 읽기', '‘=’는 ‘와 같다’'],
      ['오른쪽 비 읽기', c + ' : ' + d + ' → ' + c + ' 대 ' + d + ' → ' + ansT]
    ], '비례식은 두 비가 같다는 뜻이에요. ‘:’는 ‘대’, ‘=’는 ‘와 같다’라고 읽어요.', '‘:’를 나눗셈 ÷로 읽지 않아요!');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W(a + ' 대 ' + b + '는 ' + c + ' 대 ' + d + '보다 크다', '비례식의 ‘=’는 크기를 견주는 게 아니라 같다는 뜻이에요.', a + ' : ' + b + '와 ' + c + ' : ' + d + '는 비율이 같아요: ' + a + ' 대 ' + b + '는 ' + c + ' 대 ' + d + '와 같다'),
      y4W(a + ' 대 ' + c + '는 ' + b + ' 대 ' + d + '와 같다', '비례식의 두 비를 섞어서 읽었어요.', '왼쪽 비는 ' + a + ' : ' + b + ', 오른쪽 비는 ' + c + ' : ' + d + '예요.'),
      y4W(a + ' 나누기 ' + b + '는 ' + c + ' 나누기 ' + d + '와 같다', '‘:’는 ‘대’라고 읽어요. ÷라고 읽지 않아요.', a + ' : ' + b + '는 ‘' + a + ' 대 ' + b + '’라고 읽어요.'),
      y4W(a + ' 대 ' + b + '와 ' + c + ' 대 ' + d + '는 다르다', '실제로 두 비의 비율은 같아요.', a + ' ÷ ' + b + ' = ' + c + ' ÷ ' + d + ' (둘 다 ' + k + '배!) → 비례식이 성립해요.')
    ];
    return y4Prop(4, q, sOpt(ansT), wrongs, sol, '', { kind: 'y4_propRead', a: a, b: b, c: c, d: d, k: k });
  }

  /* ---------- 4-루키 ⑥ : 외항과 내항 찾기 ---------- */
  function y4_outerInnerNames() {
    var BASE = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 3], [3, 7], [5, 6]];
    var bs = pick(BASE), a = bs[0], b = bs[1], k = pick([2, 3, 4, 5]);
    var c = a * k, d = b * k;
    var outer = pick([true, false]);
    var ansT = outer ? a + '과 ' + d : b + '과 ' + c;
    var q = '비례식 <b>' + a + ' : ' + b + ' = ' + c + ' : ' + d + '</b>에서 <b>' + (outer ? '외항' : '내항') + '</b> 두 개를 고르면?';
    var sol = y4Sol([
      ['네 항 나란히 보기', a + ' : ' + b + ' = ' + c + ' : ' + d],
      [outer ? '외항 — 바깥쪽 두 항' : '내항 — 안쪽 두 항', outer ? '맨 앞 ' + a + '와 맨 뒤 ' + d + ' → ' + ansT : '가운데 ' + b + '와 ' + c + ' → ' + ansT],
      ['확인 — 외항의 곱 = 내항의 곱', a + ' × ' + d + ' = ' + (a * d) + ', ' + b + ' × ' + c + ' = ' + (b * c) + ' → ' + (a * d === b * c ? '같아요 ✓' : '확인!')]
    ], outer ? '<b>외항</b>은 비례식의 <b>양 끝(바깥쪽)</b>에 있는 두 항이에요.' : '<b>내항</b>은 비례식의 <b>가운데(안쪽)</b>에 있는 두 항이에요.', outer ? b + '과 ' + c + '(가운데 두 항)는 내항이에요!' : a + '과 ' + d + '(양 끝 두 항)는 외항이에요!');
    sol = y4Fin(sol, ansT);
    var wrongs = outer ? [
      y4W(b + '과 ' + c, '그건 가운데 두 항, 내항이에요.', '외항은 바깥쪽 두 항: ' + a + '과 ' + d),
      y4W(a + '과 ' + c, '앞의 두 항(전항끼리)을 골랐어요.', '외항은 양 끝에 있는 ' + a + '과 ' + d),
      y4W(b + '과 ' + d, '뒤의 두 항(후항끼리)을 골랐어요.', '외항은 양 끝에 있는 ' + a + '과 ' + d),
      y4W(a + '과 ' + b, '왼쪽 비의 두 항을 골랐어요.', '외항은 ‘양 끝’ — ' + a + '과 ' + d)
    ] : [
      y4W(a + '과 ' + d, '그건 양 끝 두 항, 외항이에요.', '내항은 가운데 두 항: ' + b + '과 ' + c),
      y4W(a + '과 ' + c, '앞의 두 항(전항끼리)을 골랐어요.', '내항은 가운데에 있는 ' + b + '과 ' + c),
      y4W(b + '과 ' + d, '뒤의 두 항(후항끼리)을 골랐어요.', '내항은 가운데에 있는 ' + b + '과 ' + c),
      y4W(c + '과 ' + d, '오른쪽 비의 두 항을 골랐어요.', '내항은 ‘가운데’ — ' + b + '과 ' + c)
    ];
    return y4Prop(4, q, sOpt(ansT), wrongs, sol, '', { kind: 'y4_outerInnerNames', a: a, b: b, c: c, d: d, outer: outer, k: k });
  }

  /* ---------- 4-루키 ⑦ : 비례식으로 바른 것 찾기 ---------- */
  function y4_propTrue() {
    var BASE = [[2, 3], [3, 4], [1, 2], [3, 5], [4, 5], [2, 5], [1, 3], [3, 7]];
    var bs = pick(BASE), a = bs[0], b = bs[1], k = pick([2, 3, 4, 5]);
    var A = a * k, B = b * k;
    var ansT = a + ' : ' + b + ' = ' + A + ' : ' + B;
    var q = '다음 중 <b>비례식으로 바른 것</b>은?';
    var sol = y4Sol([
      ['비례식인지 확인하기', '외항의 곱 = 내항의 곱인지 봐요.'],
      ['바른 것 확인', a + ' : ' + b + ' = ' + A + ' : ' + B + ' → ' + a + ' × ' + B + ' = ' + (a * B) + ', ' + b + ' × ' + A + ' = ' + (b * A) + ' → 같아요 ✓'],
      ['왜 같은가', A + ' : ' + B + '는 ' + a + ' : ' + b + '에 ' + k + josa(k, '을/를') + ' 곱한 비예요!']
    ], '두 비의 비율이 같으면 비례식이 돼요. 외항의 곱과 내항의 곱을 비교해 확인해요!', '앞의 수·뒤의 수에 같은 수를 더한(＋) 비는 비율이 달라져요.');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W(a + ' : ' + b + ' = ' + A + ' : ' + (B + 1), a + ' × ' + (B + 1) + ' = ' + (a * (B + 1)) + ', ' + b + ' × ' + A + ' = ' + (b * A) + ' → 서로 달라요.', ' ' + A + ' : ' + (B + 1) + '은 ' + a + ' : ' + b + '의 ' + k + '배가 아니에요.'),
      y4W(a + ' : ' + b + ' = ' + (A + 1) + ' : ' + B, a + ' × ' + B + ' = ' + (a * B) + ', ' + b + ' × ' + (A + 1) + ' = ' + (b * (A + 1)) + ' → 서로 달라요.', ' ' + (A + 1) + ' : ' + B + '는 ' + a + ' : ' + b + '의 ' + k + '배가 아니에요.'),
      y4W(a + ' : ' + b + ' = ' + (a + k) + ' : ' + (b + k), '두 항에 ' + k + josa(k, '을/를') + ' 더했어요. 더하면 비율이 달라져요.', '같은 수를 <b>곱해야</b> 비율이 같아요: ' + a + ' × ' + k + ' : ' + b + ' × ' + k + ' = ' + ansT),
      y4W((a + 1) + ' : ' + b + ' = ' + A + ' : ' + B, '왼쪽 비의 전항을 하나 크게 썼어요.', '왼쪽 비는 ' + a + ' : ' + b + ' 그대로여야 해요.')
    ];
    return y4Prop(4, q, sOpt(ansT), wrongs, sol, '', { kind: 'y4_propTrue', a: a, b: b, k: k, A: A, B: B });
  }

  /* ---------- 4-루키 ⑧ : 외항의 곱 구하기 (비례식이라 외항의 곱 = 내항의 곱) ---------- */
  function y4_outerProduct() {
    var BASE = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 3], [3, 7], [5, 6], [2, 7]];
    var bs = pick(BASE), a = bs[0], b = bs[1], k = pick([2, 3, 4, 5]);
    var c = a * k, d = b * k;
    var ans = a * d;
    var ansT = String(ans);
    var q = '비례식 <b>' + a + ' : ' + b + ' = ' + c + ' : ' + d + '</b>에서 <b>외항의 곱</b>은 얼마일까요?';
    var sol = y4Sol([
      ['외항 찾기', '양 끝의 두 항 → ' + a + '과 ' + d],
      ['외항의 곱', a + ' × ' + d + ' = <b>' + ans + '</b>'],
      ['내항의 곱과 비교', '가운데 두 항 ' + b + ' × ' + c + ' = ' + (b * c) + ' → 외항의 곱과 같아요 ✓']
    ], '비례식에서 <b>외항의 곱 = 내항의 곱</b>이에요. 둘 다 ' + ans + '!', '외항은 양 끝 두 항 ' + a + '과 ' + d + '예요. ' + a + ' × ' + b + '처럼 이웃한 두 항을 곱하면 안 돼요!');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      nW(a * b, '', '이웃한 두 항 ' + a + '와 ' + b + '를 곱했어요. 외항은 양 끝 두 항이에요.', '외항: ' + a + ' × ' + d + ' = ' + ans),
      nW(c * d, '', '오른쪽 비의 두 항을 곱했어요. 외항은 양 끝 두 항 ' + a + '과 ' + d + '예요.', '외항: ' + a + ' × ' + d + ' = ' + ans),
      nW(a + b + c + d, '', '네 항을 모두 더했어요. 곱해야 해요.', '외항의 곱: ' + a + ' × ' + d + ' = ' + ans),
      nW(a + d, '', '외항을 곱하지 않고 더했어요.', '외항의 곱: ' + a + ' × ' + d + ' = ' + ans)
    ];
    return y4Prop(4, q, nOpt(ans), wrongs, sol, '', { kind: 'y4_outerProduct', a: a, b: b, c: c, d: d, ans: ans });
  }

  /* ============================================================
     4-프로 (hard)
     ============================================================ */

  /* ---------- 4-프로 ① : 비례식 빈칸 — 네 번째 항 (a : b = c : □) ---------- */
  function y4_findBlankFourth() {
    var BASE = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 3], [3, 7], [5, 6], [2, 7], [4, 7]];
    var bs = pick(BASE), a = bs[0], b = bs[1], k = pick([3, 4, 5, 6, 7, 8, 9]);
    var c = a * k, d = b * k;
    var q = '<b>' + a + ' : ' + b + ' = ' + c + ' : □</b>일 때, □ 안에 알맞은 수는?';
    var sol = y4Sol([
      ['외항의 곱 = 내항의 곱', a + ' × □ = ' + b + ' × ' + c],
      ['내항의 곱 구하기', b + ' × ' + c + ' = ' + (b * c)],
      ['□ 구하기', a + ' × □ = ' + (b * c) + ' → □ = ' + (b * c) + ' ÷ ' + a + ' = <b>' + d + '</b>']
    ], '비례식에서는 <b>외항의 곱 = 내항의 곱</b>! 모르는 항은 곱을 나눠서 구해요.', c + ' : □가 ' + a + ' : ' + b + '에 ' + k + josa(k, '을/를') + ' 곱한 비라는 것도 확인해 보세요: ' + b + ' × ' + k + ' = ' + d);
    sol = y4Fin(sol, d);
    var wrongs = [
      nW(b + c, '', '두 수를 더했어요. 곱해야 해요.', '□ = (' + b + ' × ' + c + ') ÷ ' + a + ' = ' + d),
      nW(c, '', '앞 비의 두 번째 항을 그대로 썼어요.', '□ = (' + b + ' × ' + c + ') ÷ ' + a + ' = ' + d),
      nW(b * c, '', '내항의 곱을 □로 착각했어요. 아직 ' + a + '로 나누어야 해요.', '□ = ' + (b * c) + ' ÷ ' + a + ' = ' + d),
      nW(d + 1, '', '하나 더 크게 구했어요.', '□ = ' + (b * c) + ' ÷ ' + a + ' = ' + d),
      nW(d - 1, '', '하나 작게 구했어요.', '□ = ' + (b * c) + ' ÷ ' + a + ' = ' + d)
    ];
    return y4Prop(4, q, nOpt(d), wrongs, sol, '', { kind: 'y4_findBlankFourth', a: a, b: b, c: c, d: d, k: k });
  }

  /* ---------- 4-프로 ② : 비례식 빈칸 — 첫 번째 항 (□ : b = c : d) ---------- */
  function y4_findBlankFirst() {
    var BASE = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 3], [3, 7], [5, 6], [2, 7]];
    var bs = pick(BASE), a = bs[0], b = bs[1], k = pick([3, 4, 5, 6, 7, 8]);
    var c = a * k, d = b * k;
    var q = '<b>□ : ' + b + ' = ' + c + ' : ' + d + '</b>일 때, □ 안에 알맞은 수는?';
    var sol = y4Sol([
      ['외항의 곱 = 내항의 곱', '□ × ' + d + ' = ' + b + ' × ' + c],
      ['내항의 곱 구하기', b + ' × ' + c + ' = ' + (b * c)],
      ['□ 구하기', '□ × ' + d + ' = ' + (b * c) + ' → □ = ' + (b * c) + ' ÷ ' + d + ' = <b>' + a + '</b>']
    ], '비례식의 성질(<b>외항의 곱 = 내항의 곱</b>)을 이용해 모르는 항을 구해요.', c + ' : ' + d + '는 ' + a + ' : ' + b + '에 ' + k + josa(k, '을/를') + ' 곱한 비예요. □는 ' + a + '!');
    sol = y4Fin(sol, a);
    var wrongs = [
      nW(b * c, '', '내항의 곱을 □로 착각했어요. ' + d + '로 나눠야 해요.', '□ = ' + (b * c) + ' ÷ ' + d + ' = ' + a),
      nW(a + k, '', '곱하지 않고 ' + k + josa(k, '을/를') + ' 더했어요.', '□ × ' + d + ' = ' + b + ' × ' + c + ' → □ = ' + a),
      nW(a + 1, '', '하나 더 크게 구했어요.', '□ = ' + (b * c) + ' ÷ ' + d + ' = ' + a),
      nW(a - 1 > 0 ? a - 1 : a + 2, '', '계산이 조금 어긋났어요.', '□ = ' + (b * c) + ' ÷ ' + d + ' = ' + a),
      nW(d, '', '뒤의 항을 그대로 썼어요.', '□ × ' + d + ' = ' + (b * c) + ' → □ = ' + a)
    ];
    return y4Prop(4, q, nOpt(a), wrongs, sol, '', { kind: 'y4_findBlankFirst', a: a, b: b, c: c, d: d, k: k });
  }

  /* ---------- 4-프로 ③ : 비례식 빈칸 — 안쪽 항 (a : □ = c : d) ---------- */
  function y4_findBlankInner() {
    var BASE = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 3], [3, 7], [5, 6], [4, 7]];
    var bs = pick(BASE), a = bs[0], b = bs[1], k = pick([3, 4, 5, 6, 7, 8]);
    var c = a * k, d = b * k;
    var q = '<b>' + a + ' : □ = ' + c + ' : ' + d + '</b>일 때, □ 안에 알맞은 수는?';
    var sol = y4Sol([
      ['외항의 곱 = 내항의 곱', a + ' × ' + d + ' = □ × ' + c],
      ['외항의 곱 구하기', a + ' × ' + d + ' = ' + (a * d)],
      ['□ 구하기', '□ × ' + c + ' = ' + (a * d) + ' → □ = ' + (a * d) + ' ÷ ' + c + ' = <b>' + b + '</b>']
    ], '모르는 항이 <b>가운데(내항)</b>에 있어도 외항의 곱 = 내항의 곱으로 구해요!', '□ = ' + (a * d) + ' ÷ ' + c + ' = ' + b + '. ' + c + '로 나눠요(곱하지 않아요).');
    sol = y4Fin(sol, b);
    var wrongs = [
      nW(a * d, '', '외항의 곱을 □로 착각했어요. ' + c + '로 나눠야 해요.', '□ = ' + (a * d) + ' ÷ ' + c + ' = ' + b),
      nW(c, '', '앞 비의 첫째 항과 같은 수라고 생각했어요.', '□ × ' + c + ' = ' + (a * d) + ' → □ = ' + b),
      nW(b + 1, '', '하나 더 크게 구했어요.', '□ = ' + (a * d) + ' ÷ ' + c + ' = ' + b),
      nW(b - 1 > 0 ? b - 1 : b + 2, '', '계산이 조금 어긋났어요.', '□ = ' + (a * d) + ' ÷ ' + c + ' = ' + b),
      nW(d, '', '뒤의 항을 그대로 썼어요.', '□ × ' + c + ' = ' + (a * d) + ' → □ = ' + b)
    ];
    return y4Prop(4, q, nOpt(b), wrongs, sol, '', { kind: 'y4_findBlankInner', a: a, b: b, c: c, d: d, k: k });
  }

  /* ---------- 4-프로 ④ : 소수의 비 → 가장 간단한 자연수의 비 (약분 포함) ---------- */
  function y4_decRatioHard() {
    /* 백분의 1 단위(정수) 쌍 → ×10 또는 ×100 → 약분 */
    var L = [[60, 90], [150, 250], [80, 120], [120, 80], [40, 120], [160, 40], [25, 50], [75, 100], [45, 60], [36, 48], [18, 30], [225, 300], [15, 25], [24, 36], [64, 80]];
    var p = pick(L), A = p[0], B = p[1];
    var k = (A % 10 === 0 && B % 10 === 0) ? 10 : 100;
    var n1 = A * k / 100, n2 = B * k / 100;
    var g = gcdN(n1, n2), sa = n1 / g, sb = n2 / g;
    var aS = decStr(A, 2), bS = decStr(B, 2);
    var ansT = sa + ' : ' + sb;
    var q = '소수의 비 <b>' + aS + ' : ' + bS + '</b>를 가장 간단한 자연수의 비로 나타내면?';
    var sol = y4Sol([
      ['두 항에 ' + k + ' 곱하기 (소수점을 ' + (k === 10 ? '1칸' : '2칸') + ' 옮기기)', aS + ' × ' + k + ' = ' + n1 + ', ' + bS + ' × ' + k + ' = ' + n2 + ' → ' + n1 + ' : ' + n2],
      ['최대공약수로 나누기', n1 + '와 ' + n2 + '의 최대공약수 ' + g + ' → ' + n1 + ' ÷ ' + g + ' = ' + sa + ', ' + n2 + ' ÷ ' + g + ' = ' + sb],
      ['가장 간단한 자연수의 비', sa + ' : ' + sb]
    ], '소수의 비는 두 항에 똑같이 10(또는 100)을 곱해 자연수로 만든 뒤 <b>약분</b>해요.', '두 항을 <b>똑같이</b> 곱해야 비율이 그대로예요. 한쪽만 곱하면 안 돼요!');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W(n1 + ' : ' + n2, g > 1 ? '자연수로 바꿨지만 아직 ' + g + josa(g, '으로/로') + ' 나눌 수 있어요.' : '자연수로 바꾸는 것까지는 맞았어요.', g > 1 ? n1 + ' ÷ ' + g + ' = ' + sa + ', ' + n2 + ' ÷ ' + g + ' = ' + sb + ' → ' + sa + ' : ' + sb : ''),
      y4W(sb + ' : ' + sa, '앞뒤 차례를 바꿨어요.', '차례는 그대로! ' + sa + ' : ' + sb),
      y4W((n1 * 10) + ' : ' + (n2 * 10), k + '을 한 번 더 곱했어요.', aS + ' : ' + bS + ' → ×' + k + ' → ' + n1 + ' : ' + n2 + ' → ÷' + g + ' → ' + sa + ' : ' + sb),
      y4W(sa + ' : ' + (sb + 1), '후항을 하나 크게 계산했어요.', n2 + ' ÷ ' + g + ' = ' + sb)
    ];
    return y4Prop(4, q, sOpt(ansT), wrongs, sol, '', { kind: 'y4_decRatioHard', A: A, B: B, k: k, n1: n1, n2: n2, g: g, sa: sa, sb: sb, aS: aS, bS: bS });
  }

  /* ---------- 4-프로 ⑤ : 분수의 비 → 가장 간단한 자연수의 비 (난이도 상) ---------- */
  function y4_fracRatioHard() {
    var L = [[2, 3, 3, 4], [3, 4, 2, 3], [2, 5, 1, 2], [3, 5, 2, 3], [1, 4, 1, 6], [5, 6, 2, 3], [3, 4, 5, 6], [1, 2, 2, 5], [4, 5, 2, 3], [5, 8, 3, 4], [2, 9, 1, 3], [7, 10, 2, 5]];
    var p = pick(L), a = p[0], b = p[1], c = p[2], d = p[3];
    var Lc = lcmN(b, d), n1 = a * (Lc / b), n2 = c * (Lc / d), g = gcdN(n1, n2), sa = n1 / g, sb = n2 / g;
    var ansT = sa + ' : ' + sb;
    var q = '분수의 비 ' + fracHTML(a, b) + ' : ' + fracHTML(c, d) + '를 가장 간단한 자연수의 비로 나타내면?';
    var sol = y4Sol([
      ['통분하기 (분모 ' + Lc + ')', fracHTML(a, b) + ' = ' + fracHTML(n1, Lc) + ', ' + fracHTML(c, d) + ' = ' + fracHTML(n2, Lc) + ' → ' + fracHTML(n1, Lc) + ' : ' + fracHTML(n2, Lc)],
      ['두 항에 ' + Lc + ' 곱하기', n1 + ' : ' + n2],
      ['최대공약수 ' + g + josa(g, '으로/로') + ' 나누기', n1 + ' ÷ ' + g + ' = ' + sa + ', ' + n2 + ' ÷ ' + g + ' = ' + sb + ' → ' + sa + ' : ' + sb]
    ], '분수의 비 → <b>통분</b> → 두 항에 분모를 곱하기 → <b>약분</b> 순서로 자연수의 비를 만들어요.', '통분할 때 두 분모의 <b>최소공배수</b>를 써요: ' + b + '와 ' + d + '의 최소공배수는 ' + Lc + '!');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      g > 1 ? y4W(n1 + ' : ' + n2, '약분을 잊었어요. 두 항을 ' + g + josa(g, '으로/로') + ' 나눠요.', n1 + ' ÷ ' + g + ' = ' + sa + ', ' + n2 + ' ÷ ' + g + ' = ' + sb + ' → ' + sa + ' : ' + sb) : y4W((sa + 1) + ' : ' + sb, '전항을 하나 크게 썼어요.', '통분한 두 분자의 비는 ' + n1 + ' : ' + n2 + ' → ' + sa + ' : ' + sb),
      y4W(sb + ' : ' + sa, '차례를 바꿨어요.', '차례는 그대로! ' + sa + ' : ' + sb),
      y4W(a + ' : ' + c, '분자만 그대로 골라 썼어요. 분수는 분모가 다르면 크기를 바로 견줄 수 없어요.', '통분해서 ' + n1 + ' : ' + n2 + (g > 1 ? ' → ÷' + g + ' → ' + ansT : '')),
      y4W((a * d) + ' : ' + (b * c), '분자와 분모를 엇갈려 곱했어요.', '통분해서 분모를 같게 만들어요: ' + n1 + ' : ' + n2 + (g > 1 ? ' → ' + ansT : '')),
      y4W((n1 + n2) + ' : ' + n2, '통분한 두 분자를 더했어요. 비는 견주는 것이에요.', n1 + ' : ' + n2 + (g > 1 ? ' → ÷' + g + ' → ' + ansT : ''))
    ];
    return y4Prop(4, q, sOpt(ansT), wrongs, sol, '', { kind: 'y4_fracRatioHard', a: a, b: b, c: c, d: d, L: Lc, n1: n1, n2: n2, g: g, sa: sa, sb: sb });
  }

  /* ---------- 4-프로 ⑥ : 비율이 같은 비 찾기 ---------- */
  function y4_ratioEquiv() {
    var BASE = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [3, 7], [4, 5], [2, 7]];
    var bs = pick(BASE), a = bs[0], b = bs[1];
    var k = pick([2, 3, 4, 5]), m = pick([2, 3, 4, 5, 6, 7].filter(function (x) { return x !== k; }));
    var A = a * k, B = b * k;
    var ansT = (a * m) + ' : ' + (b * m);
    var q = '비 <b>' + A + ' : ' + B + '</b>와 비율이 <b>같은</b> 비는?';
    var sol = y4Sol([
      [A + ' : ' + B + ' 간단히 하기', A + ' ÷ ' + k + ' = ' + a + ', ' + B + ' ÷ ' + k + ' = ' + b + ' → ' + a + ' : ' + b],
      ['같은 비율 만들기', a + ' : ' + b + '의 두 항에 같은 수 ' + m + josa(m, '을/를') + ' 곱하면 → ' + a + ' × ' + m + ' : ' + b + ' × ' + m + ' = ' + ansT],
      ['확인', ansT + ' → ' + (a * m) + ' ÷ ' + (b * m) + ' = ' + a + ' ÷ ' + b + ' ✓']
    ], '비의 앞·뒤 두 수에 <b>같은 수를 곱하거나 나누면</b> 비율이 그대로예요.', A + ' : ' + B + '에 ' + m + josa(m, '을/를') + ' <b>더하면</b> 비율이 달라져요. 곱해야 같아요!');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W((A + m) + ' : ' + (B + m), '앞뒤에 ' + m + josa(m, '을/를') + ' 더했어요. 더하면 비율이 달라져요.', '같은 수를 곱해요: ' + a + ' × ' + m + ' : ' + b + ' × ' + m + ' = ' + ansT),
      y4W((b * m) + ' : ' + (a * m), '앞뒤를 바꿔 놓았어요.', '차례가 그대로인 ' + ansT + '여야 비율이 같아요.'),
      y4W((A + 1) + ' : ' + (B + 1), '1을 더하면 비율이 달라져요.', '비율이 같으려면 두 항에 같은 수를 곱해야 해요.'),
      y4W((a * m + 1) + ' : ' + (b * m + 1), '1을 더했어요.', a + ' : ' + b + ' → ×' + m + ' → ' + ansT)
    ];
    return y4Prop(4, q, sOpt(ansT), wrongs, sol, '', { kind: 'y4_ratioEquiv', A: A, B: B, a: a, b: b, m: m, k: k });
  }

  /* ---------- 4-프로 ⑦ : 자연수의 비 간단히 하기 (최대공약수) ---------- */
  function y4_simplifyRatioNum() {
    var BASE = [[2, 3], [3, 4], [1, 3], [3, 5], [4, 5], [2, 5], [3, 7], [5, 6], [4, 7], [5, 8]];
    var bs = pick(BASE), a = bs[0], b = bs[1], g = pick([4, 5, 6, 7, 8, 9, 12]);
    var A = a * g, B = b * g;
    var ansT = a + ' : ' + b;
    var q = '<b>' + A + ' : ' + B + '</b>를 가장 간단한 자연수의 비로 나타내면?';
    var sol = y4Sol([
      [A + '와 ' + B + '의 최대공약수', g + ' (' + A + ' = ' + a + ' × ' + g + ', ' + B + ' = ' + b + ' × ' + g + ')'],
      ['두 항을 최대공약수로 나누기', A + ' ÷ ' + g + ' = ' + a + ', ' + B + ' ÷ ' + g + ' = ' + b],
      ['가장 간단한 자연수의 비', a + ' : ' + b + ' (1 말고는 더 나눌 수 없어요!)']
    ], '가장 간단한 자연수의 비 = 두 항을 <b>최대공약수</b>로 나눈 비!', '한쪽 항만 나누면 비율이 달라져요. 두 항을 꼭 같이 나눠요!');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W(a + ' : ' + B, '전항만 ' + g + josa(g, '으로/로') + ' 나눴어요.', '후항도 ' + B + ' ÷ ' + g + ' = ' + b),
      y4W((a * 2) + ' : ' + b, '전항을 두 배로 만들었어요.', A + ' ÷ ' + g + ' = ' + a),
      y4W(b + ' : ' + a, '차례를 바꿨어요.', '차례는 그대로! ' + a + ' : ' + b),
      y4W((a + 1) + ' : ' + b, '전항을 하나 크게 썼어요.', A + ' ÷ ' + g + ' = ' + a)
    ];
    return y4Prop(4, q, sOpt(ansT), wrongs, sol, '', { kind: 'y4_simplifyRatioNum', A: A, B: B, g: g, a: a, b: b });
  }

  /* ---------- 4-프로 ⑧ : 전항이 커지면 후항은? (같은 배) ---------- */
  function y4_ratioBlankScale() {
    var BASE = [[2, 3], [3, 4], [3, 8], [2, 5], [4, 5], [3, 5], [4, 7], [5, 6], [3, 7]];
    var bs = pick(BASE), a = bs[0], b = bs[1], k = pick([3, 4, 5, 6, 7]);
    var A = a * k, B = b * k;
    var ansT = String(B);
    var q = '비 <b>' + a + ' : ' + b + '</b>의 전항을 <b>' + A + '</b>로 만들면, 비율이 같도록 후항은 얼마로 해야 할까요?';
    var sol = y4Sol([
      ['전항이 몇 배?', a + ' → ' + A + ' : ' + a + ' × ' + k + ' = ' + A + ' → ' + k + '배!'],
      ['후항도 같은 배로', b + ' × ' + k + ' = <b>' + B + '</b>'],
      ['확인', a + ' : ' + b + ' = ' + A + ' : ' + B + ' → ' + a + ' × ' + B + ' = ' + (a * B) + ', ' + b + ' × ' + A + ' = ' + (b * A) + ' ✓']
    ], '비의 성질: 전항에 ' + k + josa(k, '을/를') + ' 곱하면 <b>후항에도 똑같이 ' + k + josa(k, '을/를') + ' 곱해요</b>.', '전항에 ' + k + '를 <b>더했으면</b> 후항에도 ' + k + '를 더한다고 생각하기 쉬운데, 곱해야 해요! (' + b + ' × ' + k + ' = ' + B + ')');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      nW(b + k, '', '후항에 ' + k + josa(k, '을/를') + ' 더했어요. 곱해야 해요.', b + ' × ' + k + ' = ' + B),
      nW(b + (A - a), '', '전항에 늘어난 수만큼 후항에 더했어요.', '전항이 ' + k + '배가 됐으니 후항도 ' + k + '배: ' + b + ' × ' + k + ' = ' + B),
      nW(A, '', '후항을 전항과 같게 했어요.', '후항 = ' + b + ' × ' + k + ' = ' + B),
      nW(a * b, '', '두 항을 곱했어요.', '후항 = ' + b + ' × ' + k + ' = ' + B),
      nW(B + k, '', '곱한 값에 ' + k + josa(k, '을/를') + ' 더했어요.', '후항 = ' + b + ' × ' + k + ' = ' + B),
      nW(B + 1, '', '하나 더 크게 계산했어요.', '후항 = ' + b + ' × ' + k + ' = ' + B)
    ];
    return y4Prop(4, q, nOpt(B), wrongs, sol, '', { kind: 'y4_ratioBlankScale', a: a, b: b, k: k, A: A, B: B });
  }

  /* ============================================================
     4-레전드 (deep)
     ============================================================ */

  /* ---------- 4-레전드 ① : 비례배분 — 한 몫 구하기 ---------- */
  function y4_bibunMok() {
    var BASE = [[2, 3], [3, 5], [2, 5], [3, 4], [4, 5], [3, 7], [2, 7], [5, 6]];
    var bs = pick(BASE), a = bs[0], b = bs[1], u = pick([4, 5, 6, 7, 8, 9, 10, 12]);
    var T = (a + b) * u;
    var q = '전체 <b>' + T + '개</b>를 <b>' + a + ' : ' + b + '</b>로 비례배분할 때, <b>한 몫</b>은 몇 개일까요?';
    var sol = y4Sol([
      ['전체는 모두 몇 몫?', a + ' + ' + b + ' = ' + (a + b) + '몫'],
      ['한 몫 구하기', T + ' ÷ ' + (a + b) + ' = <b>' + u + '</b>개'],
      ['두 몫 확인', a + '몫 = ' + (a * u) + '개, ' + b + '몫 = ' + (b * u) + '개 → ' + (a * u) + ' + ' + (b * u) + ' = ' + T + ' ✓']
    ], '비례배분: <b>전체 ÷ (몫의 합) = 한 몫</b>!', '전체를 ' + a + '로도, ' + b + '로도 나누지 말고 몫의 합 ' + (a + b) + josa(a + b, '으로/로') + ' 나눠요!');
    sol = y4Fin(sol, u + '개');
    var wrongs = [
      nW(T / a >= 1 ? Math.round(T / a * 10) / 10 : a * u, '개', '전체를 ' + a + '로 나눠 버렸어요.', '전체 ÷ (몫의 합) = ' + T + ' ÷ ' + (a + b) + ' = ' + u + '개'),
      nW(a + b, '개', '몫의 합을 그대로 답했어요.', T + ' ÷ ' + (a + b) + ' = ' + u + '개'),
      nW(a * u, '개', a + '몫의 개수를 구했어요. 한 몫은 그보다 작아요.', '한 몫 = ' + T + ' ÷ ' + (a + b) + ' = ' + u + '개'),
      nW(u + 1, '개', '하나 더 크게 구했어요.', T + ' ÷ ' + (a + b) + ' = ' + u + '개')
    ];
    return y4Prop(4, q, nOpt(u, '개'), wrongs, sol, '', { kind: 'y4_bibunMok', a: a, b: b, u: u, T: T, sum: a + b });
  }

  /* ---------- 4-레전드 ② : 비례배분 — 더 큰 쪽 구하기 ---------- */
  function y4_bibunBig() {
    var BASE = [[2, 3], [3, 5], [2, 5], [3, 4], [4, 5], [3, 7], [2, 7], [5, 6]];
    var bs = pick(BASE), a = bs[0], b = bs[1], u = pick([4, 5, 6, 7, 8, 9, 10, 12, 15]);
    var T = (a + b) * u, big = b * u, sm = a * u;
    var q = '전체 <b>' + T + '개</b>를 <b>' + a + ' : ' + b + '</b>로 비례배분했어요. <b>더 많이 가진 쪽</b>은 몇 개일까요?';
    var sol = y4Sol([
      ['전체는 모두 몇 몫?', a + ' + ' + b + ' = ' + (a + b) + '몫'],
      ['한 몫의 크기', T + ' ÷ ' + (a + b) + ' = ' + u + '개'],
      ['더 큰 쪽(' + b + '몫) 구하기', u + ' × ' + b + ' = <b>' + big + '</b>개 (작은 쪽은 ' + u + ' × ' + a + ' = ' + sm + '개)']
    ], '비례배분: 한 몫을 구한 뒤 차지하는 몫만큼 곱해요. 더 큰 쪽은 <b>' + b + '몫</b>!', '작은 쪽(' + a + '몫 = ' + sm + '개)과 바꿔 쓰지 마세요! ' + b + ' > ' + a + '이므로 ' + b + '몫이 더 커요.');
    sol = y4Fin(sol, big + '개');
    var wrongs = [
      nW(sm, '개', '작은 쪽(' + a + '몫)의 개수를 구했어요.', b + '몫이 더 커요: ' + u + ' × ' + b + ' = ' + big + '개'),
      nW(u, '개', '한 몫의 개수를 그대로 답했어요.', u + ' × ' + b + ' = ' + big + '개'),
      nW(b, '개', '비의 수를 그대로 답했어요.', u + ' × ' + b + ' = ' + big + '개'),
      nW(T - u, '개', '전체에서 한 몫만 뺐어요.', u + ' × ' + b + ' = ' + big + '개')
    ];
    return y4Prop(4, q, nOpt(big, '개'), wrongs, sol, '', { kind: 'y4_bibunBig', a: a, b: b, u: u, T: T, big: big, sm: sm, sum: a + b });
  }

  /* ---------- 4-레전드 ③ : 비례배분 — 두 양의 차이 ---------- */
  function y4_bibunDiff() {
    var BASE = [[2, 3], [3, 5], [2, 5], [3, 4], [4, 5], [3, 7], [2, 7], [5, 6]];
    var bs = pick(BASE), a = bs[0], b = bs[1], u = pick([4, 5, 6, 7, 8, 9, 10, 12]);
    var T = (a + b) * u, diff = (b - a) * u;
    var q = '전체 <b>' + T + '개</b>를 <b>' + a + ' : ' + b + '</b>로 비례배분했어요. 두 양의 <b>차이</b>는 몇 개일까요?';
    var sol = y4Sol([
      ['한 몫의 크기', T + ' ÷ (' + a + ' + ' + b + ') = ' + T + ' ÷ ' + (a + b) + ' = ' + u + '개'],
      ['두 양 구하기', a + '몫 = ' + (a * u) + '개, ' + b + '몫 = ' + (b * u) + '개'],
      ['차이', (b * u) + ' − ' + (a * u) + ' = <b>' + diff + '</b>개 (또는 ' + (b - a) + '몫 × ' + u + ' = ' + diff + '개)']
    ], '두 양의 차이 = (몫의 차이 ' + (b - a) + ') × 한 몫!', '두 양의 <b>합</b>(' + T + '개)이 아니라 <b>차</b>를 물어보고 있어요!');
    sol = y4Fin(sol, diff + '개');
    var wrongs = [
      nW(T, '개', '전체 개수를 그대로 답했어요.', '차이 = (' + b + ' − ' + a + ') × ' + u + ' = ' + diff + '개'),
      nW(b - a, '개', '몫의 차이만 답했어요. 한 몫의 크기를 곱해야 해요.', (b - a) + ' × ' + u + ' = ' + diff + '개'),
      nW(b * u, '개', '더 큰 쪽의 개수를 구했어요.', (b * u) + ' − ' + (a * u) + ' = ' + diff + '개'),
      nW(diff + u, '개', '한 몫을 하나 더했습니다.', (b - a) + ' × ' + u + ' = ' + diff + '개')
    ];
    return y4Prop(4, q, nOpt(diff, '개'), wrongs, sol, '', { kind: 'y4_bibunDiff', a: a, b: b, u: u, T: T, diff: diff, sum: a + b });
  }

  /* ---------- 4-레전드 ④ : 비례식의 성질은 왜 성립하나 ---------- */
  function y4_propWhy() {
    var BASE = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 3], [3, 7], [5, 6]];
    var bs = pick(BASE), a = bs[0], b = bs[1], k = pick([2, 3, 4, 5, 6]);
    var c = a * k, d = b * k;
    var ansT = c + ' : ' + d + '가 ' + a + ' : ' + b + '의 ' + k + '배라서 ' + a + '×(' + b + '×' + k + ') = (' + a + '×' + k + ')×' + b;
    var q = '비례식 <b>' + a + ' : ' + b + ' = ' + c + ' : ' + d + '</b>에서 <b>외항의 곱과 내항의 곱이 같은 까닭</b>은?';
    var sol = y4Sol([
      ['두 번째 비는 첫 비의 ' + k + '배', c + ' : ' + d + ' = (' + a + ' × ' + k + ') : (' + b + ' × ' + k + ')'],
      ['외항의 곱', a + ' × ' + d + ' = ' + a + ' × (' + b + ' × ' + k + ') = ' + (a * d)],
      ['내항의 곱', b + ' × ' + c + ' = ' + b + ' × (' + a + ' × ' + k + ') = ' + (b * c) + ' → 곱하는 순서만 다르고 똑같아요!']
    ], 'c : d가 a : b의 ' + k + '배라서 a × (b×' + k + ')와 (a×' + k + ') × b는 <b>곱하는 수가 같아요</b>. 그래서 외항의 곱 = 내항의 곱!', '‘우연히 같다’가 아니라 <b>곱한 세 수(a, b, ' + k + ')가 똑같기 때문</b>이에요.');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('두 비의 전항끼리, 후항끼리 더했기 때문에', '더해서 같은 것이 아니라 곱해서 같은 거예요.', '외항: ' + a + ' × ' + d + ' = ' + (a * d) + ', 내항: ' + b + ' × ' + c + ' = ' + (b * c)),
      y4W('외항과 내항의 합이 서로 같기 때문에', '같은 것은 합이 아니라 곱이에요.', '비례식의 성질은 <b>외항의 곱 = 내항의 곱</b>이에요.'),
      y4W('두 비의 비율이 다르기 때문에', '비례식은 두 비의 비율이 <b>같을 때</b> 성립해요.', a + ' ÷ ' + b + ' = ' + a + '/' + b + ', ' + c + ' ÷ ' + d + ' = ' + c + '/' + d + ' (둘 다 ' + a + '/' + b + '!)'),
      y4W('두 수의 차가 ' + k + '만큼 나기 때문에', '차가 아니라 배(곱)가 까닭이에요.', c + ' : ' + d + '는 ' + a + ' : ' + b + '의 ' + k + '배!')
    ];
    return y4Prop(4, q, sOpt(ansT), wrongs, sol, '', { kind: 'y4_propWhy', a: a, b: b, c: c, d: d, k: k });
  }

  /* ---------- 4-레전드 ⑤ : 비례식이 아닌 것 찾기 ---------- */
  function y4_propWrongOne() {
    var BASE = [[2, 3], [3, 4], [1, 2], [3, 5], [4, 5], [2, 5], [1, 3], [3, 7]];
    var bs = pick(BASE), a = bs[0], b = bs[1];
    var k1 = pick([2, 3, 4, 5]), k2 = pick([2, 3, 4, 5, 6].filter(function (x) { return x !== k1; }));
    var t1 = a + ' : ' + b + ' = ' + (a * k1) + ' : ' + (b * k1);
    var t2 = a + ' : ' + b + ' = ' + (a * k2) + ' : ' + (b * k2);
    /* 셋째 참인 비례식: c : d = c*m : d*m (다른 기본 비) */
    var bb = [[1, 2], [2, 3], [3, 4], [1, 3], [2, 5], [3, 5]].filter(function (x) { return !(x[0] === a && x[1] === b); });
    var b2 = pick(bb), m = pick([2, 3, 4, 5]);
    var t3 = b2[0] + ' : ' + b2[1] + ' = ' + (b2[0] * m) + ' : ' + (b2[1] * m);
    /* 거짓: 한쪽만 바꿔 외항의 곱과 내항의 곱이 다르게 만들기 */
    var wR1 = a * k2 + 1, wR2 = b * k2;
    if (a * wR2 === b * wR1) { wR1 = a * k2; wR2 = b * k2 + 1; }
    var wT = a + ' : ' + b + ' = ' + wR1 + ' : ' + wR2;
    var ansT = wT;
    var q = '다음 중 <b>비례식이 아닌 것</b>은?';
    var t1 = t1, t2 = t2, t3 = t3;
    var tl = [t1, t2, t3].concat([wT]);
    var sol = y4Sol([
      ['비례식인지 확인하는 법', '외항의 곱과 내항의 곱이 같은지 봐요.'],
      [t1, a + ' × ' + (b * k1) + ' = ' + (a * b * k1) + ', ' + b + ' × ' + (a * k1) + ' = ' + (a * b * k1) + ' → 같아요 ✓'],
      [t2 + ' · ' + t3, '두 수도 외항·내항의 곱도 같아서 비례식이에요 ✓'],
      [wT, '외항의 곱 = ' + a + ' × ' + wR2 + ' = ' + (a * wR2) + ', 내항의 곱 = ' + b + ' × ' + wR1 + ' = ' + (b * wR1) + ' → 서로 달라요 ✗ → 비례식이 아니에요!']
    ], '비례식인지 보려면 <b>외항의 곱 = 내항의 곱</b>인지 확인해요.', '‘비례식이 아닌 것’을 고르는 문제예요. ' + wT + '는 외항의 곱과 내항의 곱이 달라요!');
    sol = y4Fin(sol, ansT);
    var wrongs = [];
    [t1, t2, t3].forEach(function (t) {
      var p = t.split(' = '), L = p[0].split(' : '), R = p[1].split(' : ');
      wrongs.push(y4W(t, '이것은 외항의 곱(' + (L[0] * R[1]) + ')과 내항의 곱(' + (L[1] * R[0]) + ')이 같아서 비례식이에요.', '비례식이 아닌 것은 ' + wT));
    });
    return y4Prop(4, q, sOpt(ansT), wrongs, sol, '', { kind: 'y4_propWrongOne', t1: t1, t2: t2, t3: t3, wT: wT });
  }

  /* ---------- 4-레전드 ⑥ : 한쪽 양을 알 때 다른 쪽 구하기 ---------- */
  function y4_bibunOther() {
    var BASE = [[2, 3], [3, 5], [2, 5], [3, 4], [4, 5], [3, 7], [2, 7], [5, 6]];
    var bs = pick(BASE), a = bs[0], b = bs[1], u = pick([4, 5, 6, 7, 8, 9, 10]);
    var sm = a * u, big = b * u;
    var q = '사탕과 초콜릿을 <b>' + a + ' : ' + b + '</b>의 비로 나누어 담으려고 해요. 사탕이 <b>' + sm + '개</b>라면 초콜릿은 몇 개여야 할까요? <span class="s62-hint">(사탕이 ' + a + '몫)</span>';
    var sol = y4Sol([
      ['사탕 ' + a + '몫이 ' + sm + '개', '한 몫 = ' + sm + ' ÷ ' + a + ' = ' + u + '개'],
      ['초콜릿은 ' + b + '몫', u + ' × ' + b + ' = <b>' + big + '</b>개'],
      ['확인', sm + ' : ' + big + ' = ' + a + ' : ' + b + ' ✓ (' + (sm / u) + ' : ' + (big / u) + ')']
    ], '한 몫의 크기를 먼저 구한 뒤, 구하려는 쪽의 몫만큼 곱해요.', '전체가 주어지지 않았어요! ' + a + '몫이 ' + sm + '개이므로 ' + sm + ' ÷ ' + a + '로 한 몫을 먼저 구해요.');
    sol = y4Fin(sol, big + '개');
    var wrongs = [
      nW(sm + b, '개', '초콜릿 몫 ' + b + '를 그대로 더했어요.', '한 몫 ' + u + '개 × ' + b + '몫 = ' + big + '개'),
      nW(sm, '개', '사탕과 같은 개수로 놓았어요.', '비가 ' + a + ' : ' + b + '이므로 초콜릿이 더 많아요: ' + big + '개'),
      nW(u, '개', '한 몫의 개수를 그대로 답했어요.', u + ' × ' + b + ' = ' + big + '개'),
      nW(sm + big, '개', '전체 개수를 구했어요. 초콜릿만 물어봤어요.', '초콜릿 = ' + u + ' × ' + b + ' = ' + big + '개')
    ];
    return y4Prop(4, q, nOpt(big, '개'), wrongs, sol, '', { kind: 'y4_bibunOther', a: a, b: b, u: u, sm: sm, big: big });
  }

  /* ---------- 4-레전드 ⑦ : 비례식 확인 — 어느 곱끼리 비교? ---------- */
  function y4_propCheckHow() {
    var BASE = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 3], [3, 7], [5, 6]];
    var bs = pick(BASE), a = bs[0], b = bs[1], k = pick([2, 3, 4, 5, 6]);
    var c = a * k, d = b * k;
    var ansT = a + ' × ' + d + ' = ' + (a * d) + ', ' + b + ' × ' + c + ' = ' + (b * c) + ' → 같아요';
    var q = '비례식 <b>' + a + ' : ' + b + ' = ' + c + ' : ' + d + '</b>이 옳은지 확인하려면 어떻게 계산할까요?';
    var sol = y4Sol([
      ['외항의 곱', a + ' × ' + d + ' = ' + (a * d)],
      ['내항의 곱', b + ' × ' + c + ' = ' + (b * c)],
      ['비교', a + ' × ' + d + ' = ' + b + ' × ' + c + ' → 같으면 비례식이 옳아요 ✓']
    ], '비례식 확인: <b>외항의 곱과 내항의 곱</b>을 비교해요.', '‘이웃한 두 항끼리’(' + a + '×' + b + ', ' + c + '×' + d + ')가 아니라 <b>양 끝 × 양 끝</b>, <b>가운데 × 가운데</b>를 곱해요!');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W(a + ' × ' + b + ' = ' + (a * b) + ', ' + c + ' × ' + d + ' = ' + (c * d) + ' → 달라요', '이웃한 두 항끼리 곱했어요. 이건 외항·내항이 아니에요.', '외항: ' + a + ' × ' + d + ' = ' + (a * d) + ', 내항: ' + b + ' × ' + c + ' = ' + (b * c)),
      y4W(a + ' + ' + d + ' = ' + (a + d) + ', ' + b + ' + ' + c + ' = ' + (b + c) + ' → 달라요', '곱하지 않고 더했어요.', '외항의 곱 = 내항의 곱이에요. ' + a + ' × ' + d + ' = ' + b + ' × ' + c),
      y4W(a + ' × ' + c + ' = ' + (a * c) + ', ' + b + ' × ' + d + ' = ' + (b * d) + ' → 달라요', '전항끼리, 후항끼리 곱했어요.', '양 끝(외항)끼리, 가운데(내항)끼리 곱해요: ' + a + ' × ' + d + ' = ' + b + ' × ' + c),
      y4W('두 비의 차를 확인해요', '차가 아니라 곱을 비교해요.', a + ' × ' + d + ' = ' + (a * d) + ', ' + b + ' × ' + c + ' = ' + (b * c) + ' ✓')
    ];
    return y4Prop(4, q, sOpt(ansT), wrongs, sol, '', { kind: 'y4_propCheckHow', a: a, b: b, c: c, d: d, k: k });
  }

  /* ---------- 4-레전드 ⑧ : 비례식 두 빈칸? → 비율이 같은 두 비로 전체 채우기 ---------- */
  function y4_propMix() {
    var BASE = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 3], [3, 7], [5, 6], [4, 7]];
    var bs = pick(BASE), a = bs[0], b = bs[1], k1 = pick([2, 3, 4]), k2 = k1 + pick([2, 3, 4]);
    var A1 = a * k1, B1 = b * k1, A2 = a * k2, B2 = b * k2;
    var ansT = A1 + ' : ' + B1 + ' = ' + A2 + ' : ' + B2;
    var q = '비 <b>' + a + ' : ' + b + '</b>와 비율이 같은 두 비 <b>' + A1 + ' : □</b>와 <b>' + A2 + ' : △</b>가 있어요. □와 △를 차례로 바르게 고른 것은? <span class="s62-hint">(A1은 ' + k1 + '배, A2는 ' + k2 + '배)</span>';
    var sol = y4Sol([
      [A1 + ' : □ — 전항이 ' + k1 + '배', '후항도 ' + k1 + '배 → □ = ' + b + ' × ' + k1 + ' = ' + B1],
      [A2 + ' : △ — 전항이 ' + k2 + '배', '후항도 ' + k2 + '배 → △ = ' + b + ' × ' + k2 + ' = ' + B2],
      ['완성', ansT + ' → 외항의 곱 ' + (A1 * B2) + ' = 내항의 곱 ' + (B1 * A2) + ' ✓']
    ], '비의 성질: 전항이 몇 배가 되면 <b>후항도 같은 배</b>가 돼야 비율이 같아요.', '전항이 ' + k1 + '배라고 해서 후항에 ' + k1 + josa(k1, '을/를') + ' 더하면 안 돼요. <b>곱하기</b>!');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W(B1 + ', ' + B2, '순서를 바꿔 놓았어요.', '□는 ' + A1 + '에 대한 것 → ' + B1 + ', △는 ' + A2 + '에 대한 것 → ' + B2),
      y4W((B1 + 1) + ', ' + B2, '□를 하나 크게 썼어요.', b + ' × ' + k1 + ' = ' + B1),
      y4W(B2 + ', ' + B1, '두 값을 서로 바꿨어요.', '□ = ' + b + ' × ' + k1 + ' = ' + B1 + ', △ = ' + b + ' × ' + k2 + ' = ' + B2),
      y4W((b + k1) + ', ' + (b + k2), '곱하지 않고 더했어요.', b + ' × ' + k1 + ' = ' + B1 + ', ' + b + ' × ' + k2 + ' = ' + B2)
    ];
    return y4Prop(4, q, sOpt(ansT), wrongs, sol, '', { kind: 'y4_propMix', a: a, b: b, k1: k1, k2: k2, A1: A1, B1: B1, A2: A2, B2: B2 });
  }

  /* ============================================================
     4-문장제 (story)
     ============================================================ */

  /* ---------- 4-문장제 ① : 야구공 비례배분 ---------- */
  function y4_storyBalls() {
    var BASE = [[2, 3], [3, 5], [2, 5], [3, 4], [4, 5], [3, 7], [2, 7]];
    var bs = pick(BASE), a = bs[0], b = bs[1], u = pick([4, 5, 6, 7, 8, 9]);
    var T = (a + b) * u, big = b * u, sm = a * u;
    var q = '야구공 <b>' + T + '개</b>를 빨간 상자와 파란 상자에 <b>' + a + ' : ' + b + '</b>로 나누어 담으려고 합니다. <b>파란 상자</b>에는 야구공이 몇 개 들어갈까요?';
    var sol = y4Sol([
      ['전체는 모두 몇 몫?', a + ' + ' + b + ' = ' + (a + b) + '몫'],
      ['한 몫의 개수', T + ' ÷ ' + (a + b) + ' = ' + u + '개'],
      ['파란 상자(' + b + '몫)', u + ' × ' + b + ' = <b>' + big + '</b>개 (빨간 상자는 ' + u + ' × ' + a + ' = ' + sm + '개)']
    ], '비례배분: 전체 ÷ (몫의 합) = 한 몫 → 한 몫 × 구하는 몫!', '빨간 상자(' + sm + '개)와 바꾸지 마세요. 파란 상자는 ' + b + '몫이에요.');
    sol = y4Fin(sol, big + '개');
    var wrongs = [
      nW(sm, '개', '빨간 상자(' + a + '몫)의 개수를 구했어요.', '파란 상자는 ' + b + '몫: ' + u + ' × ' + b + ' = ' + big + '개'),
      nW(u, '개', '한 몫의 개수를 답했어요.', u + ' × ' + b + ' = ' + big + '개'),
      nW(T, '개', '전체 개수를 그대로 답했어요.', u + ' × ' + b + ' = ' + big + '개'),
      nW(T - u, '개', '전체에서 한 몫만 뺐어요.', u + ' × ' + b + ' = ' + big + '개')
    ];
    return y4Prop(4, q, nOpt(big, '개'), wrongs, sol, '', { kind: 'y4_storyBalls', a: a, b: b, u: u, T: T, big: big, sm: sm, sum: a + b });
  }

  /* ---------- 4-문장제 ② : 음료수 L를 비로 나누기 ---------- */
  function y4_storyJuice() {
    var BASE = [[2, 3], [2, 5], [3, 5], [3, 7], [3, 4], [4, 5]];
    var bs = pick(BASE), a = bs[0], b = bs[1], u = pick([2, 3, 4, 5]);
    var sum = a + b, totalMl = sum * u * 100; /* mL */
    var sm = a * u * 100, big = b * u * 100;
    var ansS = d2(sm / 10); /* 소수 한 자리 L */
    var ansT = ansS + ' L';
    var q = '음료수 <b>' + d2(totalMl / 10) + ' L</b>를 두 병에 <b>' + a + ' : ' + b + '</b>로 나누어 담으려고 합니다. <b>적게 담는 병</b>에는 몇 L를 담아야 할까요?';
    var sol = y4Sol([
      ['단위를 mL로 바꾸기', d2(totalMl / 10) + ' L = ' + comma(totalMl) + ' mL'],
      ['전체는 모두 몇 몫?', a + ' + ' + b + ' = ' + sum + '몫 → 한 몫 = ' + comma(totalMl) + ' ÷ ' + sum + ' = ' + comma(u * 100) + ' mL'],
      ['적게 담는 병(' + a + '몫)', comma(u * 100) + ' × ' + a + ' = ' + comma(sm) + ' mL = <b>' + ansS + ' L</b>']
    ], 'L는 그대로 두고 나누기 어려우면 <b>mL(1000배)</b>로 바꿔 계산한 뒤 다시 L로!', '적게 담는 병은 ' + a + '몫이에요. ' + b + '몫(' + d2(big / 10) + ' L)이 아니에요!');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      sW(d2(big / 10), ' L', '많이 담는 병(' + b + '몫)을 구했어요.', '적게 담는 병은 ' + a + '몫 → ' + comma(sm) + ' mL = ' + ansS + ' L'),
      sW(d2(u * 100 / 10), ' L', '한 몫의 양을 그대로 답했어요.', ansS + ' L = ' + comma(sm) + ' mL (' + a + '몫)'),
      sW(d2(totalMl / 10), ' L', '전체 양을 그대로 답했어요.', comma(u * 100) + ' × ' + a + ' = ' + comma(sm) + ' mL = ' + ansS + ' L'),
      sW(d2(sm / 100), ' L', 'mL를 L로 바꿀 때 100으로 나눴어요. 1000으로 나눠요.', comma(sm) + ' mL = ' + ansS + ' L')
    ];
    return y4Prop(4, q, sOpt(ansT), wrongs, sol, '', { kind: 'y4_storyJuice', a: a, b: b, u: u, totalMl: totalMl, sm: sm, big: big, sum: sum, ansS: ansS });
  }

  /* ---------- 4-문장제 ③ : 소금과 물을 비로 섞기 ---------- */
  function y4_storySalt() {
    var BASE = [[2, 7], [2, 5], [3, 7], [2, 9], [3, 8], [4, 9]];
    var bs = pick(BASE), a = bs[0], b = bs[1], u = pick([5, 6, 8, 10, 12, 15, 20]);
    var sum = a + b, total = sum * u, salt = a * u, water = b * u;
    var q = '소금과 물을 <b>' + a + ' : ' + b + '</b>의 비로 섞어서 <b>' + total + ' g</b>짜리 소금물을 만들려고 합니다. 필요한 <b>소금</b>은 몇 g일까요?';
    var sol = y4Sol([
      ['전체는 모두 몇 몫?', a + ' + ' + b + ' = ' + sum + '몫'],
      ['한 몫의 무게', total + ' ÷ ' + sum + ' = ' + u + ' g'],
      ['소금(' + a + '몫)', u + ' × ' + a + ' = <b>' + salt + '</b> g (물은 ' + u + ' × ' + b + ' = ' + water + ' g)']
    ], '소금물 전체(' + total + ' g)를 <b>몫의 합 ' + sum + josa(sum, '으로/로') + '</b> 나눠 한 몫을 먼저 구해요.', '물의 양(' + water + ' g)을 물어보는 게 아니에요. 소금은 ' + a + '몫!');
    sol = y4Fin(sol, salt + ' g');
    var wrongs = [
      nW(water, 'g', '물(' + b + '몫)의 양을 구했어요.', '소금은 ' + a + '몫: ' + u + ' × ' + a + ' = ' + salt + ' g'),
      nW(u, 'g', '한 몫의 무게를 그대로 답했어요.', u + ' × ' + a + ' = ' + salt + ' g'),
      nW(total, 'g', '전체 무게를 그대로 답했어요.', u + ' × ' + a + ' = ' + salt + ' g'),
      nW(salt + u, 'g', '한 몫을 하나 더했습니다.', u + ' × ' + a + ' = ' + salt + ' g')
    ];
    return y4Prop(4, q, nOpt(salt, 'g'), wrongs, sol, '', { kind: 'y4_storySalt', a: a, b: b, u: u, sum: sum, total: total, salt: salt, water: water });
  }

  /* ---------- 4-문장제 ④ : 야구부 나누기 ---------- */
  function y4_storyTeam() {
    var BASE = [[2, 3], [2, 7], [3, 5], [3, 4], [4, 5], [2, 5], [3, 7]];
    var bs = pick(BASE), a = bs[0], b = bs[1], u = pick([3, 4, 5, 6, 7]);
    var sum = a + b, T = sum * u, pitch = a * u, bat = b * u;
    var q = '야구부 <b>' + T + '명</b>을 투수와 타자로 나눌 때, 투수 : 타자 = <b>' + a + ' : ' + b + '</b>가 되게 하려고 합니다. <b>타자는 몇 명</b>이어야 할까요?';
    var sol = y4Sol([
      ['전체는 모두 몇 몫?', a + ' + ' + b + ' = ' + sum + '몫'],
      ['한 몫의 인원', T + ' ÷ ' + sum + ' = ' + u + '명'],
      ['타자(' + b + '몫)', u + ' × ' + b + ' = <b>' + bat + '</b>명 (투수는 ' + u + ' × ' + a + ' = ' + pitch + '명)']
    ], '비례배분으로 한 몫의 인원을 구한 뒤 타자 몫만큼 곱해요.', '투수(' + pitch + '명)를 구한 게 아니에요. 타자는 ' + b + '몫!');
    sol = y4Fin(sol, bat + '명');
    var wrongs = [
      nW(pitch, '명', '투수(' + a + '몫)의 인원을 구했어요.', '타자는 ' + b + '몫: ' + u + ' × ' + b + ' = ' + bat + '명'),
      nW(u, '명', '한 몫의 인원을 그대로 답했어요.', u + ' × ' + b + ' = ' + bat + '명'),
      nW(T, '명', '전체 인원을 그대로 답했어요.', u + ' × ' + b + ' = ' + bat + '명'),
      nW(T - u, '명', '전체에서 한 몫만 뺐어요.', u + ' × ' + b + ' = ' + bat + '명')
    ];
    return y4Prop(4, q, nOpt(bat, '명'), wrongs, sol, '', { kind: 'y4_storyTeam', a: a, b: b, u: u, sum: sum, T: T, pitch: pitch, bat: bat });
  }

  /* ---------- 4단원 풀 ---------- */
  var S4_EASY = [y4_ratioScaleEasy, y4_termNames, y4_simplifyDecEasy, y4_simplifyFracEasy, y4_propRead, y4_outerInnerNames, y4_propTrue, y4_outerProduct];
  var S4_HARD = [y4_findBlankFourth, y4_findBlankFirst, y4_findBlankInner, y4_decRatioHard, y4_fracRatioHard, y4_ratioEquiv, y4_simplifyRatioNum, y4_ratioBlankScale];
  var S4_DEEP = [y4_bibunMok, y4_bibunBig, y4_bibunDiff, y4_propWhy, y4_propWrongOne, y4_bibunOther, y4_propCheckHow, y4_propMix];
  var S4_STORY = [
    ['y4_story_balls', y4_storyBalls],
    ['y4_story_juice', y4_storyJuice],
    ['y4_story_salt', y4_storySalt],
    ['y4_story_team', y4_storyTeam]
  ];

  /* ============================================================
     UNIT 5 — 원의 둘레와 넓이 (6-2 · v5.10.1)
     원주율(3.14) · 원주 구하기 · 원의 넓이 어림 · 원을 직사각형으로 · 여러 가지 원의 넓이
     루키(easy) · 프로(hard) · 레전드(deep) · 📝 문장제(story)
     모든 계산은 100배 정수(100분의 1 단위)로 → 소수 오차 0!
     ============================================================ */
  function y5CircH(d) { return d * 314; }
  function y5AreaH(r) { return r * r * 314; }
  function y5CircStr(d) { return decStr(y5CircH(d), 2); }
  function y5AreaStr(r) { return decStr(y5AreaH(r), 2); }

  /* ============================================================
     5-루키 (easy)
     ============================================================ */

  /* ---------- 5-루키 ① : 지름 → 원주 ---------- */
  function y5_circFromDiameter() {
    var D = pick([2, 4, 5, 6, 8, 10, 20, 30]);
    var C = y5CircStr(D);
    var q = '지름이 <b>' + D + ' cm</b>인 원의 원주는 얼마일까요? <span class="s62-hint">(원주 = 지름 × 3.14)</span>';
    var sol = y4Sol([
      ['원주 구하는 식', '원주 = 지름 × 원주율(3.14)'],
      ['계산', D + ' × 3.14 = <b>' + C + '</b> cm']
    ], '원주는 지름의 약 3.14배예요. 지름이 주어지면 바로 <b>지름 × 3.14</b>!', '지름이 그대로 주어졌으니 반지름으로 바꾸지 말고 바로 곱해요.');
    sol = y4Fin(sol, C + ' cm');
    var wrongs = [
      sW(decStr(D * 628, 2), ' cm', '3.14를 두 번 곱했어요(6.28배).', '원주 = ' + D + ' × 3.14 = ' + C + ' cm'),
      sW(decStr(Math.round(D * 314 / 2), 2), ' cm', '원주율을 반으로 줄였어요.', '원주 = ' + D + ' × 3.14 = ' + C + ' cm'),
      sW(String(D * 3), ' cm', '3.14 대신 3만 곱했어요.', '0.14를 잊지 마세요: ' + D + ' × 3.14 = ' + C + ' cm'),
      sW(String(D), ' cm', '지름을 그대로 답했어요.', '원주는 지름의 약 3.14배! ' + D + ' × 3.14 = ' + C + ' cm')
    ];
    return y4Prop(5, q, sOpt(C, ' cm'), wrongs, sol, '', { kind: 'y5_circFromDiameter', D: D, C: C });
  }

  /* ---------- 5-루키 ② : 반지름 → 원주 ---------- */
  function y5_circFromRadius() {
    var r = pick([2, 3, 4, 5, 6, 8, 10, 15]);
    var d = 2 * r, C = y5CircStr(d);
    var q = '반지름이 <b>' + r + ' cm</b>인 원의 원주는 얼마일까요? <span class="s62-hint">(지름을 먼저 구해요!)</span>';
    var sol = y4Sol([
      ['지름 구하기', '지름 = 반지름 × 2 = ' + r + ' × 2 = ' + d + ' cm'],
      ['원주 구하기', '원주 = 지름 × 3.14 = ' + d + ' × 3.14 = <b>' + C + '</b> cm']
    ], '원주 = <b>지름</b> × 3.14! 반지름이 주어지면 <b>× 2</b> 해서 지름부터 구해요.', '반지름에 3.14만 곱하면(' + decStr(r * 314, 2) + ') 지름의 절반밖에 안 돼요!');
    sol = y4Fin(sol, C + ' cm');
    var wrongs = [
      sW(decStr(r * 314, 2), ' cm', '반지름에 3.14만 곱했어요. 원주는 지름 × 3.14!', '지름 = ' + r + ' × 2 = ' + d + ' → ' + d + ' × 3.14 = ' + C + ' cm'),
      sW(decStr(d * 628, 2), ' cm', '3.14를 두 번 곱했어요.', '원주 = ' + d + ' × 3.14 = ' + C + ' cm'),
      sW(String(d), ' cm', '원주가 아니라 지름을 답했어요.', d + ' × 3.14 = ' + C + ' cm'),
      sW(y5AreaStr(r), ' cm', '원의 넓이 공식을 썼어요(단위도 cm²). 원주는 지름 × 3.14!', '지름 ' + d + ' × 3.14 = ' + C + ' cm')
    ];
    return y4Prop(5, q, sOpt(C, ' cm'), wrongs, sol, '', { kind: 'y5_circFromRadius', r: r, d: d, C: C });
  }

  /* ---------- 5-루키 ③ : 원주 → 지름 ---------- */
  function y5_diameterFromCirc() {
    var d = pick([2, 4, 5, 6, 8, 10, 12, 20, 30]);
    var C = y5CircStr(d);
    var q = '원주가 <b>' + C + ' cm</b>인 원의 지름은 얼마일까요? <span class="s62-hint">(원주 ÷ 3.14)</span>';
    var sol = y4Sol([
      ['원주 구하는 식 되돌리기', '지름 = 원주 ÷ 3.14'],
      ['계산', C + ' ÷ 3.14 = <b>' + d + '</b> cm'],
      ['확인', d + ' × 3.14 = ' + C + ' ✓']
    ], '원주 = 지름 × 3.14이므로 <b>지름 = 원주 ÷ 3.14</b>!', '원주를 3.14로 나눌 때 곱하지 않아요. ' + C + ' ÷ 3.14 = ' + d);
    sol = y4Fin(sol, d + ' cm');
    var wrongs = [
      nW(d * 2, ' cm', '3.14로 나눈 값에 2를 또 곱했어요.', C + ' ÷ 3.14 = ' + d + ' cm'),
      nW(d / 2, ' cm', '반지름을 구했어요. 지름은 반지름의 2배!', '지름 = ' + C + ' ÷ 3.14 = ' + d + ' cm'),
      sW(C, ' cm', '원주를 그대로 답했어요.', C + ' ÷ 3.14 = ' + d + ' cm'),
      nW(d + 1, ' cm', '하나 크게 구했어요.', C + ' ÷ 3.14 = ' + d + ' cm')
    ];
    return y4Prop(5, q, nOpt(d, ' cm'), wrongs, sol, '', { kind: 'y5_diameterFromCirc', d: d, C: C });
  }

  /* ---------- 5-루키 ④ : 원주 → 반지름 ---------- */
  function y5_radiusFromCirc() {
    var r = pick([2, 3, 4, 5, 6, 8, 10]);
    var d = 2 * r, C = y5CircStr(d);
    var q = '원주가 <b>' + C + ' cm</b>인 원의 반지름은 얼마일까요?';
    var sol = y4Sol([
      ['지름 구하기', '지름 = 원주 ÷ 3.14 = ' + C + ' ÷ 3.14 = ' + d + ' cm'],
      ['반지름 구하기', '반지름 = 지름 ÷ 2 = ' + d + ' ÷ 2 = <b>' + r + '</b> cm']
    ], '원주 ÷ 3.14 = 지름, 그다음 <b>지름 ÷ 2 = 반지름</b>!', '원주 ÷ 3.14 = ' + d + '는 지름이에요. 반지름은 그 절반 ' + r + ' cm!');
    sol = y4Fin(sol, r + ' cm');
    var wrongs = [
      nW(d, ' cm', '지름을 구했어요. 반지름은 지름 ÷ 2!', '반지름 = ' + C + ' ÷ 3.14 ÷ 2 = ' + r + ' cm'),
      nW(r + 1, ' cm', '하나 크게 구했어요.', C + ' ÷ 3.14 ÷ 2 = ' + r + ' cm'),
      nW(r - 1 > 0 ? r - 1 : r + 2, ' cm', '하나 작게 구했어요.', C + ' ÷ 3.14 ÷ 2 = ' + r + ' cm'),
      sW(C, ' cm', '원주를 그대로 답했어요.', C + ' ÷ 3.14 = ' + d + ' → ' + d + ' ÷ 2 = ' + r + ' cm')
    ];
    return y4Prop(5, q, nOpt(r, ' cm'), wrongs, sol, '', { kind: 'y5_radiusFromCirc', r: r, d: d, C: C });
  }

  /* ---------- 5-루키 ⑤ : 원주율의 뜻 ---------- */
  function y5_piMeaning() {
    var ansT = '원의 지름에 대한 원주의 비, 약 3.14';
    var q = '원주율에 대한 설명으로 <b>바른 것</b>은?';
    var sol = y4Sol([
      ['원주율의 뜻', '(원주) ÷ (지름) — 원의 지름에 대한 원주의 비'],
      ['값', '어떤 원이든 원주는 지름의 약 3.14배 → 원주율 ≈ 3.14']
    ], '원주율 = 원주 ÷ 지름 ≈ 3.14! 크기가 다른 원이어도 늘 같아요.', '원주를 <b>반지름</b>이 아니라 <b>지름</b>으로 나눠요. 반지름으로 나누면 약 6.28이 돼요.');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('원의 반지름에 대한 원주의 비, 약 3.14', '원주율은 원주 ÷ <b>지름</b>이에요. 반지름으로 나누면 약 6.28이 돼요.', '원주율 = 원주 ÷ 지름 ≈ 3.14'),
      y4W('원의 넓이를 지름으로 나눈 값, 약 3.14', '원주율은 넓이가 아니라 <b>원주(둘레)</b>를 지름으로 나눈 값이에요.', '원주율 = 원주 ÷ 지름 ≈ 3.14'),
      y4W('원주를 반지름으로 나눈 값, 약 6.28', '원주 ÷ 지름 = 3.14! 반지름으로 나누면 2배인 6.28이 돼요.', '원주 ÷ 지름 = 3.14'),
      y4W('원의 지름을 원주로 나눈 값, 약 3.14', '나누는 순서가 바뀌었어요. 원주 ÷ 지름이에요.', '원주 ÷ 지름 ≈ 3.14 (원주가 지름보다 길어요)')
    ];
    return y4Prop(5, q, sOpt(ansT), wrongs, sol, '', { kind: 'y5_piMeaning' });
  }

  /* ---------- 5-루키 ⑥ : 반지름 → 원의 넓이 ---------- */
  function y5_areaFromRadius() {
    var r = pick([2, 3, 4, 5, 6, 8, 10, 20]);
    var A = y5AreaStr(r);
    var q = '반지름이 <b>' + r + ' cm</b>인 원의 넓이는 얼마일까요? <span class="s62-hint">(반지름 × 반지름 × 3.14)</span>';
    var sol = y4Sol([
      ['원의 넓이 구하는 식', '원의 넓이 = 반지름 × 반지름 × 3.14'],
      ['계산', r + ' × ' + r + ' = ' + (r * r) + ' → ' + (r * r) + ' × 3.14 = <b>' + A + '</b> cm²']
    ], '원의 넓이 = 반지름 × 반지름 × 3.14! (원을 잘라 직사각형으로 바꾸면 밑변 = 반지름×3.14, 높이 = 반지름)', '원주(둘레)를 묻는 게 아니에요! 넓이는 반지름을 <b>두 번</b> 곱해요.');
    sol = y4Fin(sol, A + ' cm²');
    var wrongs = [
      sW(y5CircStr(2 * r), ' cm²', '원주(둘레)를 구했어요. 넓이는 반지름 × 반지름 × 3.14!', r + ' × ' + r + ' × 3.14 = ' + A + ' cm²'),
      sW(decStr(r * 314, 2), ' cm²', '반지름에 3.14만 곱했어요. 반지름을 한 번 더 곱해야 해요.', r + ' × ' + r + ' = ' + (r * r) + ' → × 3.14 = ' + A + ' cm²'),
      sW(decStr(r * r * 300, 2), ' cm²', '3.14 대신 3만 곱했어요.', '0.14를 잊지 마세요: ' + (r * r) + ' × 3.14 = ' + A + ' cm²'),
      sW(decStr(r * r * 628, 2), ' cm²', '3.14를 두 번 곱했어요.', (r * r) + ' × 3.14 = ' + A + ' cm²')
    ];
    return y4Prop(5, q, sOpt(A, ' cm²'), wrongs, sol, '', { kind: 'y5_areaFromRadius', r: r, A: A });
  }

  /* ---------- 5-루키 ⑦ : 지름 → 원의 넓이 ---------- */
  function y5_areaFromDiameter() {
    var d = pick([4, 6, 8, 10, 12, 20, 30]);
    var r = d / 2, A = y5AreaStr(r);
    var q = '지름이 <b>' + d + ' cm</b>인 원의 넓이는 얼마일까요?';
    var sol = y4Sol([
      ['반지름 구하기', '반지름 = 지름 ÷ 2 = ' + d + ' ÷ 2 = ' + r + ' cm'],
      ['원의 넓이', r + ' × ' + r + ' × 3.14 = <b>' + A + '</b> cm²']
    ], '지름이 주어지면 먼저 <b>÷ 2</b> 해서 반지름을 구한 뒤 반지름 × 반지름 × 3.14!', '지름 ' + d + '를 반지름처럼 제곱하면 안 돼요. 반지름은 ' + r + ' cm!');
    sol = y4Fin(sol, A + ' cm²');
    var wrongs = [
      sW(y5AreaStr(d), ' cm²', '지름을 반지름으로 생각하고 곱했어요.', '반지름 = ' + d + ' ÷ 2 = ' + r + ' → ' + r + ' × ' + r + ' × 3.14 = ' + A + ' cm²'),
      sW(y5CircStr(d), ' cm²', '원주를 구했어요. 넓이는 반지름 × 반지름 × 3.14!', r + ' × ' + r + ' × 3.14 = ' + A + ' cm²'),
      sW(decStr(r * 314, 2), ' cm²', '반지름에 3.14만 곱했어요.', r + ' × ' + r + ' = ' + (r * r) + ' → × 3.14 = ' + A + ' cm²'),
      sW(decStr(r * r * 300, 2), ' cm²', '3.14 대신 3만 곱했어요.', (r * r) + ' × 3.14 = ' + A + ' cm²')
    ];
    return y4Prop(5, q, sOpt(A, ' cm²'), wrongs, sol, '', { kind: 'y5_areaFromDiameter', d: d, r: r, A: A });
  }

  /* ---------- 5-루키 ⑧ : 원주는 지름의 약 몇 배? ---------- */
  function y5_piMultiple() {
    var ansT = '약 3.14배';
    var q = '원주는 지름의 약 <b>몇 배</b>일까요?';
    var sol = y4Sol([
      ['원주와 지름의 관계', '원주 ÷ 지름 = 원주율'],
      ['원주율의 값', '어떤 원이든 약 3.14 → 원주 = 지름 × 3.14']
    ], '원주는 지름의 약 <b>3.14배</b>예요. (정확히 3배가 아니라 조금 더!)', '원주와 <b>반지름</b>을 비교하면 약 6.28배예요. 지름과 비교해야 3.14배!');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('약 2배', '2배가 아니라 3.14배예요.', '원주 = 지름 × 3.14'),
      y4W('약 6.28배', '6.28배는 원주 ÷ <b>반지름</b>이에요. 지름으로 나누면 3.14배!', '원주 = 지름 × 3.14'),
      y4W('정확히 3배', '3배보다 조금 더 길어요. 약 3.14배!', '원주 = 지름 × 3.14'),
      y4W('약 1.57배', '1.57배는 원주 ÷ (지름×2)예요.', '원주 = 지름 × 3.14')
    ];
    return y4Prop(5, q, sOpt(ansT), wrongs, sol, '', { kind: 'y5_piMultiple' });
  }

  /* ============================================================
     5-프로 (hard)
     ============================================================ */

  /* ---------- 5-프로 ① : 원의 넓이 어림하기 (안·밖 정사각형 사이) ---------- */
  function y5_areaApprox() {
    var r = pick([5, 10, 20, 4, 6, 8]);
    var inner = 2 * r * r, outer = 4 * r * r, area = y5AreaStr(r), t3 = 3 * r * r;
    var ansT = inner + ' cm²와 ' + outer + ' cm² 사이';
    var q = '반지름이 <b>' + r + ' cm</b>인 원의 넓이는 <b>어느 두 값 사이</b>에 있을까요?';
    var sol = y4Sol([
      ['원 안에 꼭 맞는 정사각형', '대각선 = 지름 ' + (2 * r) + ' cm → (' + (2 * r) + ' × ' + (2 * r) + ') ÷ 2 = ' + inner + ' cm²'],
      ['원 밖에서 꼭 감싸는 정사각형', '한 변 = 지름 ' + (2 * r) + ' cm → ' + (2 * r) + ' × ' + (2 * r) + ' = ' + outer + ' cm²'],
      ['원은 그 사이!', inner + ' cm² < 원의 넓이 < ' + outer + ' cm² → 실제 넓이는 ' + area + ' cm²']
    ], '원은 안쪽 정사각형보다 크고 바깥쪽 정사각형보다 작아요 → 넓이는 <b>2r²과 4r² 사이</b>!', '원 안 정사각형(' + inner + ')과 원 밖 정사각형(' + outer + ')을 바꿔 쓰지 마세요.');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W(r * r + ' cm²와 ' + inner + ' cm² 사이', '원은 안쪽 정사각형(' + inner + ' cm²)보다 <b>커요</b>.', inner + ' < 넓이 < ' + outer),
      y4W(outer + ' cm²와 ' + (2 * outer) + ' cm² 사이', '원은 바깥쪽 정사각형(' + outer + ' cm²)보다 <b>작아요</b>.', inner + ' < 넓이 < ' + outer),
      y4W(inner + ' cm²와 ' + t3 + ' cm² 사이', '실제 넓이는 ' + area + ' cm²로 ' + t3 + ' cm²보다 커요.', inner + ' < ' + area + ' < ' + outer),
      y4W((2 * r) + ' cm²와 ' + inner + ' cm² 사이', '넓이의 기준은 정사각형이에요. 지름(' + (2 * r) + ')이 아니에요.', inner + ' < 넓이 < ' + outer)
    ];
    return y4Prop(5, q, sOpt(ansT), wrongs, sol, '', { kind: 'y5_areaApprox', r: r, inner: inner, outer: outer, area: area, t3: t3 });
  }

  /* ---------- 5-프로 ② : 반원의 넓이 ---------- */
  function y5_semiArea() {
    var r = pick([4, 6, 8, 10, 20]);
    var H = y5AreaH(r), A = decStr(H / 2, 2), full = decStr(H, 2), qu = decStr(H / 4, 2);
    var q = '반지름이 <b>' + r + ' cm</b>인 <b>반원</b>의 넓이는 얼마일까요?';
    var sol = y4Sol([
      ['원 전체의 넓이', r + ' × ' + r + ' × 3.14 = ' + full + ' cm²'],
      ['반원은 절반', full + ' ÷ 2 = <b>' + A + '</b> cm²']
    ], '반원은 원 전체의 <b>절반</b> → 반지름 × 반지름 × 3.14 ÷ 2!', '원 전체(' + full + ' cm²)를 그대로 쓰지 말고 ÷ 2 해요.');
    sol = y4Fin(sol, A + ' cm²');
    var wrongs = [
      sW(full, ' cm²', '원 전체의 넓이를 구했어요. 반원은 그 절반!', full + ' ÷ 2 = ' + A + ' cm²'),
      sW(qu, ' cm²', '사분원(÷4)의 넓이를 구했어요. 반원은 ÷ 2!', full + ' ÷ 2 = ' + A + ' cm²'),
      sW(y5CircStr(2 * r), ' cm²', '원주를 구했어요(단위도 cm²가 아니에요).', '반원의 넓이 = ' + full + ' ÷ 2 = ' + A + ' cm²'),
      sW(decStr(H / 2 + 314, 2), ' cm²', '계산이 조금 어긋났어요.', full + ' ÷ 2 = ' + A + ' cm²')
    ];
    return y4Prop(5, q, sOpt(A, ' cm²'), wrongs, sol, '', { kind: 'y5_semiArea', r: r, full: full, A: A, qu: qu });
  }

  /* ---------- 5-프로 ③ : 사분원의 넓이 ---------- */
  function y5_quarterArea() {
    var r = pick([4, 6, 8, 10, 20]);
    var H = y5AreaH(r), A = decStr(H / 4, 2), full = decStr(H, 2), half = decStr(H / 2, 2);
    var q = '반지름이 <b>' + r + ' cm</b>인 <b>사분원</b>(원의 4분의 1)의 넓이는 얼마일까요?';
    var sol = y4Sol([
      ['원 전체의 넓이', r + ' × ' + r + ' × 3.14 = ' + full + ' cm²'],
      ['사분원은 4분의 1', full + ' ÷ 4 = <b>' + A + '</b> cm²']
    ], '사분원은 원 전체의 <b>4분의 1</b> → 반지름 × 반지름 × 3.14 ÷ 4!', '반원(÷2, ' + half + ' cm²)이 아니라 사분원(÷4)!');
    sol = y4Fin(sol, A + ' cm²');
    var wrongs = [
      sW(full, ' cm²', '원 전체의 넓이를 구했어요. 사분원은 ÷ 4!', full + ' ÷ 4 = ' + A + ' cm²'),
      sW(half, ' cm²', '반원(÷2)의 넓이를 구했어요. 사분원은 ÷ 4!', full + ' ÷ 4 = ' + A + ' cm²'),
      sW(decStr(H / 8, 2), ' cm²', '÷ 8을 했어요. 사분원은 원의 4분의 1!', full + ' ÷ 4 = ' + A + ' cm²'),
      sW(y5CircStr(2 * r), ' cm²', '원주를 구했어요.', full + ' ÷ 4 = ' + A + ' cm²')
    ];
    return y4Prop(5, q, sOpt(A, ' cm²'), wrongs, sol, '', { kind: 'y5_quarterArea', r: r, full: full, A: A, half: half });
  }

  /* ---------- 5-프로 ④ : 도넛(고리) 모양의 넓이 ---------- */
  function y5_donutArea() {
    var L = [[10, 6], [10, 8], [5, 3], [8, 6], [6, 4], [12, 8], [12, 10], [20, 10], [5, 2], [10, 2], [6, 2], [8, 4]];
    var p = pick(L), R = p[0], r = p[1];
    var A = decStr((R * R - r * r) * 314, 2);
    var q = '바깥 반지름이 <b>' + R + ' cm</b>, 안쪽 반지름이 <b>' + r + ' cm</b>인 도넛 모양(고리 모양)의 넓이는 얼마일까요?';
    var sol = y4Sol([
      ['큰 원의 넓이', R + ' × ' + R + ' × 3.14 = ' + y5AreaStr(R) + ' cm²'],
      ['작은 원(구멍)의 넓이', r + ' × ' + r + ' × 3.14 = ' + y5AreaStr(r) + ' cm²'],
      ['큰 원 − 작은 원', '(' + (R * R) + ' − ' + (r * r) + ') × 3.14 = ' + (R * R - r * r) + ' × 3.14 = <b>' + A + '</b> cm²']
    ], '도넛 넓이 = 큰 원의 넓이 − 구멍(작은 원)의 넓이 = (R×R − r×r) × 3.14!', '반지름의 차(' + (R - r) + ')를 제곱하면 안 돼요. <b>제곱의 차</b> R×R − r×r!');
    sol = y4Fin(sol, A + ' cm²');
    var wrongs = [
      sW(y5AreaStr(R), ' cm²', '구멍(작은 원)을 빼지 않고 큰 원 전체를 구했어요.', '(' + (R * R) + ' − ' + (r * r) + ') × 3.14 = ' + A + ' cm²'),
      sW(y5AreaStr(r), ' cm²', '구멍의 넓이만 구했어요. 큰 원에서 빼야 해요.', '(' + (R * R) + ' − ' + (r * r) + ') × 3.14 = ' + A + ' cm²'),
      sW(y5AreaStr(R - r), ' cm²', '반지름의 차를 반지름처럼 제곱했어요.', '(' + (R * R) + ' − ' + (r * r) + ') × 3.14 = ' + A + ' cm²'),
      sW(decStr((R * R + r * r) * 314, 2), ' cm²', '두 원의 넓이를 빼지 않고 더했어요.', '(' + (R * R) + ' − ' + (r * r) + ') × 3.14 = ' + A + ' cm²')
    ];
    return y4Prop(5, q, sOpt(A, ' cm²'), wrongs, sol, '', { kind: 'y5_donutArea', R: R, r: r, A: A });
  }

  /* ---------- 5-프로 ⑤ : 큰 지름 → 원의 넓이 ---------- */
  function y5_areaFromDiameterBig() {
    var d = pick([20, 30, 40, 50, 60]);
    var r = d / 2, A = y5AreaStr(r);
    var q = '지름이 <b>' + d + ' cm</b>인 원의 넓이는 얼마일까요?';
    var sol = y4Sol([
      ['반지름 구하기', d + ' ÷ 2 = ' + r + ' cm'],
      ['원의 넓이', r + ' × ' + r + ' × 3.14 = ' + (r * r) + ' × 3.14 = <b>' + A + '</b> cm²']
    ], '지름 → 반지름(÷2) → 반지름 × 반지름 × 3.14!', '지름 ' + d + '를 그대로 제곱하면(' + y5AreaStr(d) + ') 4배 큰 값이 돼요.');
    sol = y4Fin(sol, A + ' cm²');
    var wrongs = [
      sW(y5AreaStr(d), ' cm²', '지름을 반지름처럼 제곱했어요.', '반지름 = ' + d + ' ÷ 2 = ' + r + ' → ' + r + ' × ' + r + ' × 3.14 = ' + A),
      sW(y5CircStr(d), ' cm²', '원주를 구했어요.', r + ' × ' + r + ' × 3.14 = ' + A + ' cm²'),
      sW(decStr(r * 314, 2), ' cm²', '반지름에 3.14만 곱했어요.', r + ' × ' + r + ' × 3.14 = ' + A + ' cm²'),
      sW(decStr(r * r * 314 * 2, 2), ' cm²', '3.14를 두 번 곱한 것과 같아요.', r + ' × ' + r + ' × 3.14 = ' + A + ' cm²')
    ];
    return y4Prop(5, q, sOpt(A, ' cm²'), wrongs, sol, '', { kind: 'y5_areaFromDiameterBig', d: d, r: r, A: A });
  }

  /* ---------- 5-프로 ⑥ : 반지름 2배 → 원주는? ---------- */
  function y5_scaleCirc() {
    var ansT = '2배';
    var q = '원의 반지름을 <b>2배</b>로 늘리면 원주는 몇 배가 될까요?';
    var sol = y4Sol([
      ['원주 구하는 식', '원주 = 지름 × 3.14 = (반지름 × 2) × 3.14'],
      ['반지름이 2배', '지름도 2배 → 원주도 <b>2배</b> (예: 반지름 5 cm 원주 31.4 cm → 반지름 10 cm 원주 62.8 cm)']
    ], '원주는 반지름(지름)에 <b>비례</b>해요. 반지름이 2배면 원주도 2배!', '원주는 길이예요. 넓이처럼 제곱(4배)되지 않아요.');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('4배', '원주는 길이예요. 반지름 2배 → 원주 2배! (넓이가 4배)', '원주 = (반지름 × 2) × 3.14 → 반지름이 2배면 원주도 2배'),
      y4W('3.14배', '3.14는 원주와 지름의 관계예요. 반지름이 2배면 원주는 2배!', '반지름 5 cm → 원주 31.4 cm, 반지름 10 cm → 원주 62.8 cm'),
      y4W('그대로', '반지름이 커지면 원주도 길어져요.', '원주 = (반지름 × 2) × 3.14 → 2배!')
    ];
    return y4Prop(5, q, sOpt(ansT), wrongs, sol, '', { kind: 'y5_scaleCirc' });
  }

  /* ---------- 5-프로 ⑦ : 반지름 2배 → 넓이는? ---------- */
  function y5_scaleArea() {
    var ansT = '4배';
    var q = '원의 반지름을 <b>2배</b>로 늘리면 원의 넓이는 몇 배가 될까요?';
    var sol = y4Sol([
      ['원의 넓이 구하는 식', '넓이 = 반지름 × 반지름 × 3.14'],
      ['반지름이 2배', '(2배) × (2배) = <b>4배</b> (예: 반지름 5 cm 넓이 78.5 cm² → 반지름 10 cm 넓이 314 cm²)']
    ], '넓이는 반지름을 <b>두 번</b> 곱해요. 반지름이 2배면 2 × 2 = 4배!', '원주는 2배지만 넓이는 <b>4배</b>! 둘을 바꿔 쓰지 마세요.');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('2배', '넓이는 반지름을 두 번 곱해요: 2 × 2 = 4배!', '반지름 5 cm → 78.5 cm², 반지름 10 cm → 314 cm² (4배)'),
      y4W('3.14배', '3.14는 넓이 공식에 들어 있는 수일 뿐이에요.', '(2배) × (2배) = 4배'),
      y4W('8배', '2배를 세 번 곱한 8배가 아니에요. 반지름은 두 번 곱해요.', '2 × 2 = 4배')
    ];
    return y4Prop(5, q, sOpt(ansT), wrongs, sol, '', { kind: 'y5_scaleArea' });
  }

  /* ---------- 5-프로 ⑧ : 어림값으로 가장 알맞은 것 ---------- */
  function y5_areaEstimateBest() {
    var ansT = '314 cm²';
    var q = '반지름이 <b>10 cm</b>인 원의 넓이를 어림한 값으로 <b>가장 알맞은 것</b>은?';
    var sol = y4Sol([
      ['어림의 틀', '원 안 정사각형 200 cm² < 원의 넓이 < 원 밖 정사각형 400 cm²'],
      ['정확히 계산', '10 × 10 × 3.14 = <b>314</b> cm² → 200과 400 사이, 314가 딱!']
    ], '원의 넓이는 안쪽 정사각형(2r²)과 바깥쪽 정사각형(4r²) <b>사이</b>에 있어요.', '100(반지름×반지름)이나 200(원 안 정사각형)은 원보다 작아요. 400은 원보다 커요.');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('100 cm²', '반지름 × 반지름만 계산했어요. 3.14를 곱해야 해요.', '10 × 10 × 3.14 = 314 cm²'),
      y4W('200 cm²', '원 <b>안</b> 정사각형의 넓이예요. 원은 그보다 커요.', '200 < 314 < 400'),
      y4W('400 cm²', '원 <b>밖</b> 정사각형의 넓이예요. 원은 그보다 작아요.', '200 < 314 < 400'),
      y4W('62.8 cm²', '그건 원주(둘레)예요. 넓이는 단위가 cm²!', '10 × 10 × 3.14 = 314 cm²')
    ];
    return y4Prop(5, q, sOpt(ansT), wrongs, sol, '', { kind: 'y5_areaEstimateBest' });
  }

  /* ============================================================
     5-레전드 (deep)
     ============================================================ */

  /* ---------- 5-레전드 ① : 정사각형 안 사분원 → 남은 모서리 넓이 ---------- */
  function y5_cornerArea() {
    var s = pick([4, 6, 8, 10, 12, 20]);
    var sq = s * s * 100, qu = s * s * 314 / 4, H = sq - qu;
    var A = decStr(H, 2), quS = decStr(qu, 2), sqS = decStr(sq, 2);
    var q = '한 변이 <b>' + s + ' cm</b>인 정사각형 안에 한 꼭짓점을 중심으로 하는 <b>사분원</b>을 그렸어요. 사분원을 빼고 남은 <b>모서리 부분</b>의 넓이는?';
    var sol = y4Sol([
      ['정사각형의 넓이', s + ' × ' + s + ' = ' + (s * s) + ' cm²'],
      ['사분원의 넓이', '(반지름 ' + s + ' cm) ' + s + ' × ' + s + ' × 3.14 ÷ 4 = ' + quS + ' cm²'],
      ['남은 부분', (s * s) + ' − ' + quS + ' = <b>' + A + '</b> cm²']
    ], '모서리 부분 = 정사각형 − 사분원! 사분원의 반지름은 정사각형의 <b>한 변</b>이에요.', '남은 부분은 정사각형의 약 21.5%로 작아요. 사분원(' + quS + ' cm²)을 답으로 쓰지 마세요.');
    sol = y4Fin(sol, A + ' cm²');
    var wrongs = [
      sW(quS, ' cm²', '사분원의 넓이를 구했어요. 정사각형에서 <b>빼야</b> 해요.', sqS + ' − ' + quS + ' = ' + A + ' cm²'),
      sW(sqS, ' cm²', '정사각형 전체의 넓이를 그대로 답했어요.', sqS + ' − ' + quS + ' = ' + A + ' cm²'),
      sW(y5AreaStr(s), ' cm²', '원 전체(반지름 ' + s + ' cm)의 넓이를 구했어요. 사분원은 ÷ 4!', sqS + ' − ' + quS + ' = ' + A + ' cm²'),
      sW(decStr(qu * 2, 2), ' cm²', '반원의 넓이를 구했어요. 모서리 부분은 정사각형 − 사분원!', sqS + ' − ' + quS + ' = ' + A + ' cm²')
    ];
    return y4Prop(5, q, sOpt(A, ' cm²'), wrongs, sol, '', { kind: 'y5_cornerArea', s: s, A: A, qu: quS, sq: sqS });
  }

  /* ---------- 5-레전드 ② : 넓이 → 반지름 (거꾸로 구하기) ---------- */
  function y5_areaReverse() {
    var r = pick([3, 4, 5, 6, 8, 10, 12, 20]);
    var A = y5AreaStr(r), r2 = r * r;
    var q = '원의 넓이가 <b>' + A + ' cm²</b>인 원의 반지름은 얼마일까요? <span class="s62-hint">(거꾸로 구하기)</span>';
    var sol = y4Sol([
      ['□ × □ × 3.14 = ' + A, '□ × □ = ' + A + ' ÷ 3.14 = ' + r2],
      ['□ × □ = ' + r2 + '이 되는 수 찾기', r + ' × ' + r + ' = ' + r2 + ' → □ = <b>' + r + '</b>'],
      ['확인', r + ' × ' + r + ' × 3.14 = ' + A + ' ✓']
    ], '넓이 ÷ 3.14 = 반지름 × 반지름! 같은 수를 두 번 곱해서 그 수가 되는 수를 찾아요.', r2 + '을 2로 나누지 마세요! □×□ = ' + r2 + ' → □ = ' + r);
    sol = y4Fin(sol, r + ' cm');
    var wrongs = [
      nW(r2, ' cm', '□×□ = ' + r2 + '까지는 구했지만, 그 수 자체(반지름)를 찾지 않았어요.', '□ × □ = ' + r2 + ' → □ = ' + r + ' cm'),
      nW(r * 2, ' cm', '하나 더 크게 잡았어요.', '□ × □ = ' + r2 + ' → □ = ' + r + ' cm'),
      nW(r + 1, ' cm', '하나 크게 잡았어요.', r + ' × ' + r + ' = ' + r2 + ' → ' + r + ' cm'),
      nW(r - 1 > 0 ? r - 1 : r + 2, ' cm', '하나 작게 잡았어요.', r + ' × ' + r + ' = ' + r2 + ' → ' + r + ' cm')
    ];
    return y4Prop(5, q, nOpt(r, ' cm'), wrongs, sol, '', { kind: 'y5_areaReverse', r: r, A: A, r2: r2 });
  }

  /* ---------- 5-레전드 ③ : 원주 → 넓이 (두 단계) ---------- */
  function y5_circReverse() {
    var L = [[62.8, 20, 10], [31.4, 10, 5], [25.12, 8, 4], [37.68, 12, 6], [18.84, 6, 3], [43.96, 14, 7], [50.24, 16, 8], [12.56, 4, 2], [94.2, 30, 15]];
    var p = pick(L), C = p[0], d = p[1], r = p[2];
    var A = y5AreaStr(r);
    var q = '원주가 <b>' + C + ' cm</b>인 원의 <b>넓이</b>는 얼마일까요?';
    var sol = y4Sol([
      ['지름 구하기', '지름 = 원주 ÷ 3.14 = ' + C + ' ÷ 3.14 = ' + d + ' cm'],
      ['반지름 구하기', d + ' ÷ 2 = ' + r + ' cm'],
      ['원의 넓이', r + ' × ' + r + ' × 3.14 = <b>' + A + '</b> cm²']
    ], '원주 → 지름(÷3.14) → 반지름(÷2) → 넓이(반지름×반지름×3.14)! 세 단계를 차례로!', '원주를 바로 넓이 공식에 넣을 수 없어요. 반지름 ' + r + ' cm를 먼저 찾아요!');
    sol = y4Fin(sol, A + ' cm²');
    var wrongs = [
      sW(y5AreaStr(d), ' cm²', '지름을 반지름으로 생각하고 제곱했어요. 반지름은 ' + r + ' cm!', r + ' × ' + r + ' × 3.14 = ' + A + ' cm²'),
      sW(C, ' cm²', '원주(길이)를 그대로 답했어요. 넓이는 반지름 × 반지름 × 3.14!', r + ' × ' + r + ' × 3.14 = ' + A + ' cm²'),
      sW(decStr(r * 314, 2), ' cm²', '반지름에 3.14만 곱했어요.', r + ' × ' + r + ' × 3.14 = ' + A + ' cm²'),
      sW(decStr(r * r * 314 * 2, 2), ' cm²', '3.14를 두 번 곱했어요.', r + ' × ' + r + ' × 3.14 = ' + A + ' cm²')
    ];
    return y4Prop(5, q, sOpt(A, ' cm²'), wrongs, sol, '', { kind: 'y5_circReverse', C: C, d: d, r: r, A: A });
  }

  /* ---------- 5-레전드 ④ : 반원 모양의 둘레 (굽은 부분 + 곧은 지름) ---------- */
  function y5_halfCirclePerim() {
    var r = pick([2, 4, 5, 6, 8, 10, 15]);
    var halfC = r * 314, dH = 2 * r * 100, per = decStr(halfC + dH, 2);
    var q = '반지름이 <b>' + r + ' cm</b>인 <b>반원</b> 모양의 둘레는 몇 cm일까요? <span class="s62-hint">(굽은 부분 + 곧은 부분)</span>';
    var sol = y4Sol([
      ['굽은 부분 (원주 ÷ 2)', '지름 ' + (2 * r) + ' cm × 3.14 = ' + y5CircStr(2 * r) + ' → 절반은 ' + decStr(halfC, 2) + ' cm'],
      ['곧은 부분 (지름)', '반원의 밑변은 지름 ' + (2 * r) + ' cm'],
      ['둘레', decStr(halfC, 2) + ' + ' + (2 * r) + ' = <b>' + per + '</b> cm']
    ], '반원의 둘레 = <b>원주 ÷ 2 + 지름</b>! 굽은 부분만이 아니라 곧은 지름까지 더해요.', '곧은 부분은 반지름(' + r + ')이 아니라 <b>지름(' + (2 * r) + ')</b>이에요!');
    sol = y4Fin(sol, per + ' cm');
    var wrongs = [
      sW(decStr(halfC, 2), ' cm', '굽은 부분(원주 ÷ 2)만 구했어요. 곧은 지름 ' + (2 * r) + ' cm를 더해야 해요.', decStr(halfC, 2) + ' + ' + (2 * r) + ' = ' + per + ' cm'),
      sW(y5CircStr(2 * r), ' cm', '원 전체의 원주를 구했어요. 반원의 둘레는 원주 ÷ 2 + 지름!', decStr(halfC, 2) + ' + ' + (2 * r) + ' = ' + per + ' cm'),
      sW(decStr(halfC + r * 100, 2), ' cm', '곧은 부분에 반지름을 더했어요. 지름(' + (2 * r) + ' cm)을 더해야 해요!', decStr(halfC, 2) + ' + ' + (2 * r) + ' = ' + per + ' cm'),
      sW(y5AreaStr(r), ' cm²', '넓이를 구했어요. 둘레는 길이예요.', decStr(halfC, 2) + ' + ' + (2 * r) + ' = ' + per + ' cm')
    ];
    return y4Prop(5, q, sOpt(per, ' cm'), wrongs, sol, '', { kind: 'y5_halfCirclePerim', r: r, halfC: halfC, per: per });
  }

  /* ---------- 5-레전드 ⑤ : 바퀴가 굴러간 거리 (원주 × 바퀴 수) ---------- */
  function y5_rollTurns() {
    var L = [[20, 5], [10, 10], [30, 4], [50, 2], [40, 5], [15, 4], [25, 4], [8, 5], [6, 10]];
    var p = pick(L), d = p[0], n = p[1];
    var C = y5CircH(d), dist = decStr(C * n, 2);
    var q = '지름이 <b>' + d + ' cm</b>인 바퀴가 <b>' + n + '바퀴</b> 굴러갔어요. 굴러간 거리는 몇 cm일까요?';
    var sol = y4Sol([
      ['한 바퀴에 굴러가는 거리 (원주)', d + ' × 3.14 = ' + y5CircStr(d) + ' cm'],
      [n + '바퀴', y5CircStr(d) + ' × ' + n + ' = <b>' + dist + '</b> cm']
    ], '바퀴가 한 바퀴 굴러가면 원주만큼 이동해요 → 굴러간 거리 = 원주 × 바퀴 수!', '지름 × 바퀴 수(' + (d * n) + ')가 아니라 <b>원주 × 바퀴 수</b>예요.');
    sol = y4Fin(sol, dist + ' cm');
    var wrongs = [
      sW(y5CircStr(d), ' cm', '한 바퀴의 거리(원주)만 구했어요. ' + n + '바퀴이니까 ' + n + josa(n, '을/를') + ' 곱해요.', y5CircStr(d) + ' × ' + n + ' = ' + dist + ' cm'),
      nW(d * n, ' cm', '원주 대신 지름에 바퀴 수를 곱했어요.', d + ' × 3.14 = ' + y5CircStr(d) + ' → × ' + n + ' = ' + dist + ' cm'),
      sW(decStr(C * n * 2, 2), ' cm', '원주를 두 번 곱했어요.', y5CircStr(d) + ' × ' + n + ' = ' + dist + ' cm'),
      sW(decStr(C * 2, 2), ' cm', '원주를 두 배로 했어요.', y5CircStr(d) + ' × ' + n + ' = ' + dist + ' cm')
    ];
    return y4Prop(5, q, sOpt(dist, ' cm'), wrongs, sol, '', { kind: 'y5_rollTurns', d: d, n: n, C: y5CircStr(d), dist: dist });
  }

  /* ---------- 5-레전드 ⑥ : 두 원의 넓이의 차 ---------- */
  function y5_areaDiff() {
    var L = [[4, 8], [2, 6], [5, 10], [3, 6], [6, 12], [4, 12], [5, 15], [2, 8], [10, 20]];
    var p = pick(L), r1 = p[0], r2 = p[1];
    var A1 = y5AreaH(r1), A2 = y5AreaH(r2), diff = decStr(A2 - A1, 2);
    var q = '반지름이 <b>' + r1 + ' cm</b>인 원과 <b>' + r2 + ' cm</b>인 원이 있어요. 두 원의 <b>넓이의 차</b>는 몇 cm²일까요?';
    var sol = y4Sol([
      ['큰 원의 넓이', r2 + ' × ' + r2 + ' × 3.14 = ' + y5AreaStr(r2) + ' cm²'],
      ['작은 원의 넓이', r1 + ' × ' + r1 + ' × 3.14 = ' + y5AreaStr(r1) + ' cm²'],
      ['차', y5AreaStr(r2) + ' − ' + y5AreaStr(r1) + ' = <b>' + diff + '</b> cm²']
    ], '두 원의 넓이를 각각 구해서 뺀다! (또는 (r2×r2 − r1×r1) × 3.14)', '반지름의 차(' + (r2 - r1) + ' cm)를 반지름으로 넓이를 구하면 안 돼요.');
    sol = y4Fin(sol, diff + ' cm²');
    var wrongs = [
      sW(y5AreaStr(r2), ' cm²', '큰 원의 넓이만 구했어요. 작은 원의 넓이를 빼야 해요.', y5AreaStr(r2) + ' − ' + y5AreaStr(r1) + ' = ' + diff + ' cm²'),
      sW(y5AreaStr(r1), ' cm²', '작은 원의 넓이만 구했어요.', y5AreaStr(r2) + ' − ' + y5AreaStr(r1) + ' = ' + diff + ' cm²'),
      sW(y5AreaStr(r2 - r1), ' cm²', '반지름의 차를 반지름으로 넓이를 구했어요.', '(' + (r2 * r2) + ' − ' + (r1 * r1) + ') × 3.14 = ' + diff + ' cm²'),
      sW(decStr((A2 - A1) * 2, 2), ' cm²', '차를 두 배로 했어요.', y5AreaStr(r2) + ' − ' + y5AreaStr(r1) + ' = ' + diff + ' cm²')
    ];
    return y4Prop(5, q, sOpt(diff, ' cm²'), wrongs, sol, '', { kind: 'y5_areaDiff', r1: r1, r2: r2, diff: diff });
  }

  /* ---------- 5-레전드 ⑦ : 원 → 직사각형으로 바꾼 까닭 ---------- */
  function y5_rectCutWhy() {
    var ansT = '밑변 = 원주 ÷ 2, 높이 = 반지름';
    var q = '원을 잘라 직사각형 모양으로 바꾸어 붙였어요. 직사각형의 <b>밑변</b>과 <b>높이</b>는 원의 어느 부분과 같을까요?';
    var sol = y4Sol([
      ['조각을 번갈아 붙이기', '원을 반으로 갈라 위쪽 조각과 아래쪽 조각을 엇갈리게 늘어놓으면 직사각형 모양!'],
      ['밑변', '원의 굽은 바깥쪽을 다 이어 붙인 길이 = 원주 ÷ 2 = 반지름 × 3.14'],
      ['높이', '조각 하나의 길이 = 반지름 → 넓이 = (반지름 × 3.14) × 반지름 = 반지름 × 반지름 × 3.14']
    ], '직사각형의 넓이 = 밑변 × 높이 = (원주 ÷ 2) × 반지름 = 반지름 × 반지름 × 3.14!', '밑변은 원주 전체가 아니라 <b>절반</b>(원주 ÷ 2)이에요.');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('밑변 = 원주, 높이 = 반지름', '원을 반으로 갈라 번갈아 붙여서 밑변은 원주의 <b>절반</b>만큼이에요.', '밑변 = 원주 ÷ 2 = 반지름 × 3.14, 높이 = 반지름'),
      y4W('밑변 = 반지름, 높이 = 원주 ÷ 2', '밑변과 높이가 바뀌었어요. 조각을 늘어놓은 긴 쪽이 밑변!', '밑변 = 원주 ÷ 2, 높이 = 반지름'),
      y4W('밑변 = 지름, 높이 = 반지름', '밑변은 원주 ÷ 2 = 반지름 × 3.14로 지름보다 길어요.', '밑변 = 원주 ÷ 2 = 반지름 × 3.14, 높이 = 반지름')
    ];
    return y4Prop(5, q, sOpt(ansT), wrongs, sol, '', { kind: 'y5_rectCutWhy' });
  }

  /* ---------- 5-레전드 ⑧ : 넓이와 원주 짝짓기 ---------- */
  function y5_areaCircPair() {
    var ansT = '넓이 314 cm², 원주 62.8 cm';
    var q = '반지름이 <b>10 cm</b>인 원의 <b>넓이</b>와 <b>원주</b>를 바르게 짝지은 것은?';
    var sol = y4Sol([
      ['넓이', '10 × 10 × 3.14 = 314 cm²'],
      ['원주', '지름 20 × 3.14 = 62.8 cm']
    ], '넓이 = 반지름 × 반지름 × 3.14 (cm²) · 원주 = 지름 × 3.14 (cm)!', '넓이는 <b>cm²</b>, 원주(길이)는 <b>cm</b>! 단위도 다르고 값도 달라요.');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('넓이 314 cm², 원주 31.4 cm', '31.4 cm는 10 × 3.14예요. 원주는 지름 20 × 3.14 = 62.8 cm!', '원주 = (10 × 2) × 3.14 = 62.8 cm'),
      y4W('넓이 62.8 cm², 원주 314 cm', '넓이와 원주를 바꿔 놓았어요.', '넓이 314 cm², 원주 62.8 cm'),
      y4W('넓이 628 cm², 원주 62.8 cm', '넓이는 10 × 10 × 3.14 = 314 cm²예요.', '10 × 10 × 3.14 = 314 cm²'),
      y4W('넓이 314 cm, 원주 62.8 cm²', '단위가 바뀌었어요. 넓이는 cm², 원주는 cm!', '넓이 314 cm², 원주 62.8 cm')
    ];
    return y4Prop(5, q, sOpt(ansT), wrongs, sol, '', { kind: 'y5_areaCircPair' });
  }

  /* ============================================================
     5-문장제 (story)
     ============================================================ */

  /* ---------- 5-문장제 ① : 피자 가장자리 둘레 ---------- */
  function y5_storyPizzaCirc() {
    var d = pick([20, 30, 40, 24, 28, 32]);
    var C = y5CircStr(d);
    var q = '지름이 <b>' + d + ' cm</b>인 원 모양 피자를 샀어요. 피자의 <b>가장자리 둘레(원주)</b>는 몇 cm일까요?';
    var sol = y4Sol([
      ['원주 구하는 식', '원주 = 지름 × 3.14'],
      ['계산', d + ' × 3.14 = <b>' + C + '</b> cm']
    ], '가장자리 둘레 = 원주 = 지름 × 3.14!', '지름이 주어졌으니 지름 × 3.14 바로! (÷2 하지 않아요)');
    sol = y4Fin(sol, C + ' cm');
    var wrongs = [
      sW(decStr(d * 628, 2), ' cm', '3.14를 두 번 곱했어요.', d + ' × 3.14 = ' + C + ' cm'),
      sW(String(d), ' cm', '지름을 그대로 답했어요.', '원주 = ' + d + ' × 3.14 = ' + C + ' cm'),
      sW(y5AreaStr(d / 2), ' cm²', '피자의 넓이를 구했어요. 둘레는 길이(cm)!', d + ' × 3.14 = ' + C + ' cm'),
      sW(decStr(d * 314 / 2, 2), ' cm', '원주를 반으로 줄였어요.', d + ' × 3.14 = ' + C + ' cm')
    ];
    return y4Prop(5, q, sOpt(C, ' cm'), wrongs, sol, '', { kind: 'y5_storyPizzaCirc', d: d, C: C });
  }

  /* ---------- 5-문장제 ② : 피자 넓이 ---------- */
  function y5_storyPizzaArea() {
    var d = pick([20, 30, 40, 24, 28]);
    var r = d / 2, A = y5AreaStr(r);
    var q = '지름이 <b>' + d + ' cm</b>인 원 모양 피자의 <b>넓이</b>는 몇 cm²일까요?';
    var sol = y4Sol([
      ['반지름 구하기', d + ' ÷ 2 = ' + r + ' cm'],
      ['원의 넓이', r + ' × ' + r + ' × 3.14 = <b>' + A + '</b> cm²']
    ], '피자의 넓이 = 반지름 × 반지름 × 3.14! 지름이 나오면 먼저 ÷ 2!', '지름 ' + d + '를 반지름처럼 제곱하면 4배 큰 값(' + y5AreaStr(d) + ')이 돼요.');
    sol = y4Fin(sol, A + ' cm²');
    var wrongs = [
      sW(y5AreaStr(d), ' cm²', '지름을 반지름으로 생각하고 제곱했어요.', '반지름 = ' + d + ' ÷ 2 = ' + r + ' → ' + r + ' × ' + r + ' × 3.14 = ' + A + ' cm²'),
      sW(y5CircStr(d), ' cm', '원주(가장자리 둘레)를 구했어요. 넓이는 반지름 × 반지름 × 3.14!', r + ' × ' + r + ' × 3.14 = ' + A + ' cm²'),
      sW(decStr(r * 314, 2), ' cm²', '반지름에 3.14만 곱했어요.', r + ' × ' + r + ' × 3.14 = ' + A + ' cm²'),
      sW(decStr(r * r * 300, 2), ' cm²', '3.14 대신 3만 곱했어요.', r + ' × ' + r + ' × 3.14 = ' + A + ' cm²')
    ];
    return y4Prop(5, q, sOpt(A, ' cm²'), wrongs, sol, '', { kind: 'y5_storyPizzaArea', d: d, r: r, A: A });
  }

  /* ---------- 5-문장제 ③ : 원 모양 운동장 한 바퀴 ---------- */
  function y5_storyTrack() {
    var r = pick([20, 30, 40, 50, 10, 25]);
    var d = 2 * r, C = y5CircStr(d);
    var q = '원 모양 운동장의 <b>반지름</b>이 <b>' + r + ' m</b>예요. 이 운동장을 가장자리를 따라 <b>한 바퀴</b> 돌면 몇 m를 달린 걸까요?';
    var sol = y4Sol([
      ['지름 구하기', r + ' × 2 = ' + d + ' m'],
      ['원주 = 한 바퀴', d + ' × 3.14 = <b>' + C + '</b> m']
    ], '한 바퀴 도는 거리 = 원주 = 지름 × 3.14! 반지름이 나오면 × 2부터!', '반지름에 3.14만 곱하면(' + decStr(r * 314, 2) + ') 한 바퀴의 절반이 돼요.');
    sol = y4Fin(sol, C + ' m');
    var wrongs = [
      sW(decStr(r * 314, 2), ' m', '반지름에 3.14만 곱했어요. 지름 = 반지름 × 2!', '지름 ' + d + ' × 3.14 = ' + C + ' m'),
      sW(y5AreaStr(r), ' m²', '운동장의 넓이를 구했어요. 한 바퀴는 둘레(원주)!', d + ' × 3.14 = ' + C + ' m'),
      sW(decStr(d * 628, 2), ' m', '3.14를 두 번 곱했어요.', d + ' × 3.14 = ' + C + ' m'),
      sW(String(d), ' m', '지름을 그대로 답했어요.', d + ' × 3.14 = ' + C + ' m')
    ];
    return y4Prop(5, q, sOpt(C, ' m'), wrongs, sol, '', { kind: 'y5_storyTrack', r: r, d: d, C: C });
  }

  /* ---------- 5-문장제 ④ : 원 모양 연못 울타리 ---------- */
  function y5_storyPond() {
    var d = pick([6, 8, 10, 12, 4, 16]);
    var C = y5CircStr(d), r = d / 2;
    var q = '지름이 <b>' + d + ' m</b>인 원 모양 연못의 가장자리를 따라 <b>울타리</b>를 치려고 해요. 필요한 울타리의 길이는 몇 m일까요?';
    var sol = y4Sol([
      ['울타리 길이 = 원주', '원주 = 지름 × 3.14'],
      ['계산', d + ' × 3.14 = <b>' + C + '</b> m']
    ], '연못 가장자리 한 바퀴 = 원주 = 지름 × 3.14!', '연못의 넓이(' + y5AreaStr(r) + ' m²)가 아니라 가장자리 길이를 물어요!');
    sol = y4Fin(sol, C + ' m');
    var wrongs = [
      sW(y5AreaStr(r), ' m²', '연못의 넓이를 구했어요. 울타리 길이는 원주!', d + ' × 3.14 = ' + C + ' m'),
      sW(decStr(d * 314 / 2, 2), ' m', '원주를 반으로 줄였어요.', d + ' × 3.14 = ' + C + ' m'),
      sW(String(d), ' m', '지름을 그대로 답했어요.', d + ' × 3.14 = ' + C + ' m'),
      sW(decStr(d * 628, 2), ' m', '3.14를 두 번 곱했어요.', d + ' × 3.14 = ' + C + ' m')
    ];
    return y4Prop(5, q, sOpt(C, ' m'), wrongs, sol, '', { kind: 'y5_storyPond', d: d, r: r, C: C });
  }

  /* ---------- 5단원 풀 ---------- */
  var S5_EASY = [y5_circFromDiameter, y5_circFromRadius, y5_diameterFromCirc, y5_radiusFromCirc, y5_piMeaning, y5_areaFromRadius, y5_areaFromDiameter, y5_piMultiple];
  var S5_HARD = [y5_areaApprox, y5_semiArea, y5_quarterArea, y5_donutArea, y5_areaFromDiameterBig, y5_scaleCirc, y5_scaleArea, y5_areaEstimateBest];
  var S5_DEEP = [y5_cornerArea, y5_areaReverse, y5_circReverse, y5_halfCirclePerim, y5_rollTurns, y5_areaDiff, y5_rectCutWhy, y5_areaCircPair];
  var S5_STORY = [
    ['y5_story_pizza_circ', y5_storyPizzaCirc],
    ['y5_story_pizza_area', y5_storyPizzaArea],
    ['y5_story_track', y5_storyTrack],
    ['y5_story_pond', y5_storyPond]
  ];

  /* ============================================================
     UNIT 6 — 원기둥, 원뿔, 구 (6-2 · v5.10.1)
     구성 요소 · 전개도(옆면 가로 = 원주) · 모선과 높이 · 위·앞·옆에서 본 모양 · 회전체
     루키(easy) · 프로(hard) · 레전드(deep) · 📝 문장제(story)
     ============================================================ */

  /* ============================================================
     6-루키 (easy)
     ============================================================ */

  /* ---------- 6-루키 ① : 원기둥의 밑면 ---------- */
  function y6_cylBaseShape() {
    var ansT = '원 모양 2개';
    var q = '원기둥의 <b>밑면</b>은 어떤 모양이 몇 개 있을까요?';
    var sol = y4Sol([
      ['원기둥의 생김새', '동그란 밑면이 위·아래에 하나씩, 그 사이를 둥글게 감싼 옆면이 있어요.'],
      ['밑면', '서로 평행하고 합동인 <b>원 모양 2개</b>!']
    ], '원기둥은 <b>원 모양 밑면 2개</b>와 옆면 1개로 되어 있어요.', '밑면은 1개가 아니라 위·아래 2개! (원뿔은 밑면이 1개예요)');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('원 모양 1개', '원기둥은 위·아래에 밑면이 <b>2개</b> 있어요. (1개인 것은 원뿔)', '원기둥의 밑면: 위 1개 + 아래 1개 = 2개'),
      y4W('직사각형 2개', '직사각형은 옆면을 펼쳤을 때의 모양이에요. 밑면은 원!', '밑면은 원 모양 2개, 옆면은 직사각형 1개'),
      y4W('삼각형 2개', '삼각형은 밑면이 될 수 없어요. 원기둥의 밑면은 원!', '원 모양 2개'),
      y4W('원 모양 3개', '밑면은 위·아래 2개예요. 옆면은 원이 아니에요.', '원 모양 2개')
    ];
    return y4Prop(6, q, sOpt(ansT), wrongs, sol, '', { kind: 'y6_cylBaseShape' });
  }

  /* ---------- 6-루키 ② : 원기둥의 면의 수 ---------- */
  function y6_cylFaceCount() {
    var ansT = '3개 (밑면 2개 + 옆면 1개)';
    var q = '원기둥의 면은 모두 몇 개일까요?';
    var sol = y4Sol([
      ['밑면 세기', '위·아래 원 모양 밑면 2개'],
      ['옆면 세기', '둥글게 감싼 옆면 1개'],
      ['모두 더하기', '2 + 1 = <b>3개</b>']
    ], '원기둥의 면 = 밑면 2개 + 옆면 1개 = <b>3개</b>!', '옆면 1개를 빼먹으면 안 돼요. 2 + 1 = 3개!');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('2개 (밑면 2개)', '옆면 1개를 빼먹었어요.', '밑면 2개 + 옆면 1개 = 3개'),
      y4W('4개 (밑면 2개 + 옆면 2개)', '옆면은 하나로 이어진 1개예요.', '밑면 2개 + 옆면 1개 = 3개'),
      y4W('6개', '6개는 정육면체의 면의 수예요.', '원기둥은 밑면 2개 + 옆면 1개 = 3개'),
      y4W('1개 (옆면 1개)', '밑면 2개도 면이에요.', '2 + 1 = 3개')
    ];
    return y4Prop(6, q, sOpt(ansT), wrongs, sol, '', { kind: 'y6_cylFaceCount' });
  }

  /* ---------- 6-루키 ③ : 원기둥 옆면을 펼치면? ---------- */
  function y6_cylSideNet() {
    var ansT = '직사각형';
    var q = '원기둥을 펼쳤을 때(전개도) <b>옆면</b>의 모양은?';
    var sol = y4Sol([
      ['옆면을 가위로 잘라 펴기', '둥글게 감싸고 있던 옆면을 세로로 한 번 잘라 펴면 → <b>직사각형</b>!'],
      ['가로와 세로', '가로 = 밑면 원의 둘레(원주), 세로 = 원기둥의 높이']
    ], '원기둥의 옆면을 펼치면 <b>직사각형</b>이에요. (원뿔의 옆면을 펴면 부채꼴!)', '원 모양은 밑면이에요. 옆면은 직사각형!');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('원', '원은 밑면의 모양이에요. 옆면을 펴면 직사각형!', '옆면을 펴면 가로 = 원주, 세로 = 높이인 직사각형'),
      y4W('삼각형', '옆면을 펴면 네 각이 모두 직각인 직사각형이 돼요.', '옆면 = 직사각형'),
      y4W('부채꼴', '부채꼴은 원뿔의 옆면을 폈을 때의 모양이에요.', '원기둥의 옆면 = 직사각형'),
      y4W('사다리꼴', '위·아래 길이가 같은 직사각형이에요.', '옆면 = 직사각형')
    ];
    return y4Prop(6, q, sOpt(ansT), wrongs, sol, '', { kind: 'y6_cylSideNet' });
  }

  /* ---------- 6-루키 ④ : 원뿔의 꼭짓점 ---------- */
  function y6_coneApex() {
    var ansT = '1개';
    var q = '원뿔에서 <b>꼭짓점</b>은 모두 몇 개일까요?';
    var sol = y4Sol([
      ['원뿔의 생김새', '밑면인 원에서 뾰족한 한 점으로 모여요.'],
      ['꼭짓점', '뾰족하게 모이는 그 점이 <b>1개</b>!']
    ], '원뿔은 꼭짓점이 <b>1개</b>, 밑면이 원 1개, 옆면 1개예요.', '원뿔의 밑면은 원이라 꼭짓점이 없어요. 뾰족한 꼭대기 점만 1개!');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('2개', '뾰족한 점은 꼭대기에 1개뿐이에요.', '원뿔의 꼭짓점 = 1개'),
      y4W('3개', '밑면이 원이라 꼭짓점이 3개인 것은 삼각뿔이에요.', '원뿔의 꼭짓점 = 1개'),
      y4W('없다', '원기둥에는 꼭짓점이 없지만, 원뿔에는 꼭대기에 1개 있어요.', '원뿔의 꼭짓점 = 1개'),
      y4W('밑면의 점마다 1개씩 있어서 셀 수 없다', '밑면의 둘레는 매끄러운 곡선이라 꼭짓점이 아니에요.', '꼭짓점은 뾰족한 꼭대기 1개!')
    ];
    return y4Prop(6, q, sOpt(ansT), wrongs, sol, '', { kind: 'y6_coneApex' });
  }

  /* ---------- 6-루키 ⑤ : 원뿔의 밑면 ---------- */
  function y6_coneBase() {
    var ansT = '원';
    var q = '원뿔의 <b>밑면</b>의 모양은?';
    var sol = y4Sol([
      ['원뿔의 밑면', '원뿔을 바닥에 세웠을 때 바닥에 닿는 면 → <b>원</b> 모양 1개'],
      ['옆면', '꼭짓점에서 밑면의 둘레까지 이어진 옆면은 펼치면 부채꼴!']
    ], '원뿔의 밑면은 <b>원 모양 1개</b>예요.', '부채꼴은 옆면을 펼쳤을 때의 모양이에요. 밑면은 원!');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('삼각형', '원뿔을 앞에서 본 모양이 삼각형이지, 밑면은 원이에요.', '밑면 = 원 모양 1개'),
      y4W('직사각형', '직사각형은 원기둥 옆면을 펼쳤을 때의 모양이에요.', '원뿔의 밑면 = 원'),
      y4W('부채꼴', '부채꼴은 원뿔의 <b>옆면</b>을 펼쳤을 때의 모양이에요. 밑면은 원!', '밑면 = 원, 옆면을 펴면 = 부채꼴'),
      y4W('원 모양 2개', '원뿔의 밑면은 1개예요. 2개인 것은 원기둥!', '원뿔의 밑면 = 원 모양 1개')
    ];
    return y4Prop(6, q, sOpt(ansT), wrongs, sol, '', { kind: 'y6_coneBase' });
  }

  /* ---------- 6-루키 ⑥ : 구의 지름 ---------- */
  function y6_sphereDiameter() {
    var r = pick([3, 4, 5, 6, 7, 8, 9, 10, 12, 15]);
    var d = 2 * r;
    var q = '구의 <b>반지름</b>이 <b>' + r + ' cm</b>일 때, 이 구의 <b>지름</b>은 얼마일까요?';
    var sol = y4Sol([
      ['구의 중심', '구 안의 한 점(중심)에서 겉면까지의 거리가 반지름이에요.'],
      ['지름과 반지름', '지름 = 반지름 × 2 = ' + r + ' × 2 = <b>' + d + '</b> cm']
    ], '구의 지름은 반지름의 <b>2배</b>예요. (원에서와 똑같아요!)', '반지름 ' + r + ' cm를 그대로 답하지 말고 × 2!');
    sol = y4Fin(sol, d + ' cm');
    var wrongs = [
      nW(r, ' cm', '반지름을 그대로 답했어요. 지름은 반지름 × 2!', r + ' × 2 = ' + d + ' cm'),
      nW(r * 2 + 2, ' cm', '하나 더 크게 계산했어요.', r + ' × 2 = ' + d + ' cm'),
      nW(r * 2 - 2 > 0 ? r * 2 - 2 : r + 3, ' cm', '하나 작게 계산했어요.', r + ' × 2 = ' + d + ' cm'),
      nW(r * r, ' cm', '반지름을 제곱했어요. 지름은 곱하기 2!', r + ' × 2 = ' + d + ' cm')
    ];
    return y4Prop(6, q, nOpt(d, ' cm'), wrongs, sol, '', { kind: 'y6_sphereDiameter', r: r, d: d });
  }

  /* ---------- 6-루키 ⑦ : 회전체 (돌리면 어떤 입체도형?) ---------- */
  function y6_rotateShape() {
    var L = [
      { sh: '직사각형', ax: '한 변', solid: '원기둥' },
      { sh: '직각삼각형', ax: '한 변', solid: '원뿔' },
      { sh: '반원', ax: '지름', solid: '구' }
    ];
    var it = pick(L);
    var ansT = it.solid;
    var q = '<b>' + it.sh + '</b>을 ' + it.ax + '을 축으로 하여 한 바퀴 돌렸어요. 만들어지는 입체도형은?';
    var sol = y4Sol([
      ['돌리기 전 모양', it.sh + ' (' + it.ax + '을 축으로)'],
      ['한 바퀴 돌리면', it.sh === '직사각형' ? '직사각형이 지나간 자리 → 밑면이 원인 <b>원기둥</b>!' : it.sh === '직각삼각형' ? '직각삼각형이 지나간 자리 → 꼭짓점이 뾰족한 <b>원뿔</b>!' : '반원이 지나간 자리 → 어느 방향에서 봐도 원인 <b>구</b>!']
    ], '돌려서 만든 입체도형을 <b>회전체</b>라고 해요: 직사각형 → 원기둥 · 직각삼각형 → 원뿔 · 반원 → 구!', it.sh + '을 돌리면 ' + it.solid + '이 돼요. 다른 도형과 바꿔 쓰지 마세요!');
    sol = y4Fin(sol, ansT);
    var wrongs = ['원기둥', '원뿔', '구', '원'].filter(function (s) { return s !== it.solid; }).map(function (s) {
      return y4W(s, it.sh + '을 ' + it.ax + '을 축으로 돌리면 ' + it.solid + '이 돼요.', it.sh + ' → ' + it.solid);
    });
    return y4Prop(6, q, sOpt(ansT), wrongs, sol, '', { kind: 'y6_rotateShape', sh: it.sh, solid: it.solid });
  }

  /* ---------- 6-루키 ⑧ : 원기둥을 본 모양 ---------- */
  function y6_cylView() {
    var top = pick([true, false]);
    var ansT = top ? '원' : '직사각형';
    var q = '원기둥을 <b>' + (top ? '위' : '앞') + '에서 본 모양은?';
    var sol = y4Sol([
      [top ? '위에서 보기' : '앞에서 보기', top ? '위에서 내려다보면 동그란 윗면만 보여요 → <b>원</b>' : '앞에서 바라보면 높이만큼 긴 네모가 보여요 → <b>직사각형</b>'],
      ['확인', top ? '위 → 원 / 앞 → 직사각형 / 옆 → 직사각형' : '앞 → 직사각형 / 옆 → 직사각형 / 위 → 원']
    ], '원기둥: 위에서 보면 <b>원</b>, 앞·옆에서 보면 <b>직사각형</b>!', '위에서 본 모양(원)과 앞에서 본 모양(직사각형)을 바꿔 쓰지 마세요.');
    sol = y4Fin(sol, ansT);
    var wrongs = top ? [
      y4W('직사각형', '직사각형은 앞이나 옆에서 본 모양이에요. 위에서 보면 동그란 원!', '원기둥을 위에서 보면 원'),
      y4W('삼각형', '삼각형은 원뿔을 앞에서 본 모양이에요.', '원기둥을 위에서 보면 원'),
      y4W('원뿔', '원뿔은 입체도형 이름이에요. 위에서 본 <b>모양</b>은 원!', '위에서 본 모양 = 원'),
      y4W('사다리꼴', '위에서 보면 윗면 그대로 원 모양이에요.', '원기둥을 위에서 보면 원')
    ] : [
      y4W('원', '원은 위에서 본 모양이에요. 앞에서 보면 네모(직사각형)!', '원기둥을 앞에서 보면 직사각형'),
      y4W('삼각형', '삼각형은 원뿔을 앞에서 본 모양이에요.', '원기둥을 앞에서 보면 직사각형'),
      y4W('사다리꼴', '위·아래가 같은 직사각형이에요.', '원기둥을 앞에서 보면 직사각형'),
      y4W('부채꼴', '부채꼴은 원뿔의 옆면을 폈을 때의 모양이에요.', '원기둥을 앞에서 보면 직사각형')
    ];
    return y4Prop(6, q, sOpt(ansT), wrongs, sol, '', { kind: 'y6_cylView', top: top });
  }

  /* ============================================================
     6-프로 (hard)
     ============================================================ */

  /* ---------- 6-프로 ① : 원기둥 전개도 — 옆면 가로 = 밑면의 원주 (지름) ---------- */
  function y6_cylNetWidth() {
    var d = pick([2, 4, 5, 6, 8, 10, 20]);
    var W = decStr(d * 314, 2);
    var q = '밑면의 지름이 <b>' + d + ' cm</b>인 원기둥의 전개도를 그렸어요. 옆면인 직사각형의 <b>가로</b>는 몇 cm일까요?';
    var sol = y4Sol([
      ['옆면의 가로 = 밑면 원의 둘레', '원기둥을 펴면 옆면 직사각형의 가로는 밑면인 원의 둘레(원주)와 같아요.'],
      ['계산', '원주 = 지름 × 3.14 = ' + d + ' × 3.14 = <b>' + W + '</b> cm']
    ], '원기둥 전개도에서 <b>옆면 직사각형의 가로 = 밑면 원의 원주</b>!', '밑면의 지름(' + d + ' cm)이 아니라 그 원의 <b>둘레</b>예요. ' + d + ' × 3.14 = ' + W + ' cm!');
    sol = y4Fin(sol, W + ' cm');
    var wrongs = [
      nW(d, ' cm', '지름을 그대로 답했어요. 가로는 원의 둘레(원주)예요.', d + ' × 3.14 = ' + W + ' cm'),
      sW(decStr(d * 628, 2), ' cm', '3.14를 두 번 곱했어요.', d + ' × 3.14 = ' + W + ' cm'),
      sW(decStr(Math.round(d * 314 / 2), 2), ' cm', '원주를 반으로 줄였어요.', d + ' × 3.14 = ' + W + ' cm'),
      sW(String(d * 3), ' cm', '3.14 대신 3만 곱했어요.', d + ' × 3.14 = ' + W + ' cm')
    ];
    return y4Prop(6, q, sOpt(W, ' cm'), wrongs, sol, '', { kind: 'y6_cylNetWidth', d: d, W: W });
  }

  /* ---------- 6-프로 ② : 원기둥 전개도 — 옆면 가로 (반지름) ---------- */
  function y6_cylNetWidthR() {
    var r = pick([2, 3, 4, 5, 6, 8, 10]);
    var d = 2 * r, W = decStr(d * 314, 2);
    var q = '밑면의 반지름이 <b>' + r + ' cm</b>인 원기둥의 전개도에서 옆면인 직사각형의 <b>가로</b>는 몇 cm일까요?';
    var sol = y4Sol([
      ['밑면의 지름', r + ' × 2 = ' + d + ' cm'],
      ['옆면의 가로 = 원주', d + ' × 3.14 = <b>' + W + '</b> cm']
    ], '옆면 가로 = 밑면 원의 원주 = (반지름 × 2) × 3.14!', '반지름에 3.14만 곱하면(' + decStr(r * 314, 2) + ' cm) 원주의 절반이 돼요.');
    sol = y4Fin(sol, W + ' cm');
    var wrongs = [
      sW(decStr(r * 314, 2), ' cm', '반지름에 3.14만 곱했어요. 지름 = 반지름 × 2!', '지름 ' + d + ' × 3.14 = ' + W + ' cm'),
      nW(d, ' cm', '지름을 그대로 답했어요.', d + ' × 3.14 = ' + W + ' cm'),
      sW(decStr(d * 628, 2), ' cm', '3.14를 두 번 곱했어요.', d + ' × 3.14 = ' + W + ' cm'),
      sW(String(r * 3), ' cm', '3.14 대신 3을 반지름에만 곱했어요.', d + ' × 3.14 = ' + W + ' cm')
    ];
    return y4Prop(6, q, sOpt(W, ' cm'), wrongs, sol, '', { kind: 'y6_cylNetWidthR', r: r, d: d, W: W });
  }

  /* ---------- 6-프로 ③ : 전개도 옆면 직사각형의 세로 ---------- */
  function y6_cylNetHeight() {
    var ansT = '원기둥의 높이';
    var q = '원기둥의 전개도에서 옆면인 직사각형의 <b>세로</b>는 원기둥의 무엇과 같을까요?';
    var sol = y4Sol([
      ['옆면을 펴 보면', '옆면의 세로는 두 밑면 사이를 이어 주는 길이예요.'],
      ['그 길이의 이름', '두 밑면 사이의 거리 = <b>원기둥의 높이</b>!']
    ], '전개도 옆면의 <b>가로 = 밑면 원의 원주</b>, <b>세로 = 원기둥의 높이</b>!', '세로는 원의 둘레가 아니라 높이예요. 가로가 원주!');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('밑면의 원주', '원주는 옆면 직사각형의 <b>가로</b>예요. 세로는 높이!', '가로 = 원주, 세로 = 높이'),
      y4W('밑면의 지름', '지름은 가로(원주) 안에 들어 있는 길이예요. 세로는 높이!', '가로 = 원주, 세로 = 높이'),
      y4W('밑면의 반지름', '반지름은 원의 크기예요. 세로는 두 밑면 사이의 거리 = 높이!', '가로 = 원주, 세로 = 높이'),
      y4W('옆면의 넓이', '넓이가 아니라 길이예요. 세로는 높이!', '가로 = 원주, 세로 = 높이')
    ];
    return y4Prop(6, q, sOpt(ansT), wrongs, sol, '', { kind: 'y6_cylNetHeight' });
  }

  /* ---------- 6-프로 ④ : 옆면(직사각형)의 넓이 ---------- */
  function y6_cylLateralArea() {
    var L = [[10, 5], [20, 4], [10, 10], [6, 10], [4, 5], [8, 3], [5, 4], [2, 10]];
    var p = pick(L), d = p[0], h = p[1];
    var W = d * 314, side = decStr(W * h, 2);
    var q = '밑면의 지름이 <b>' + d + ' cm</b>, 높이가 <b>' + h + ' cm</b>인 원기둥이 있어요. 전개도에서 <b>옆면인 직사각형의 넓이</b>는 몇 cm²일까요?';
    var sol = y4Sol([
      ['옆면의 가로 = 원주', d + ' × 3.14 = ' + decStr(W, 2) + ' cm'],
      ['옆면의 세로 = 높이', h + ' cm'],
      ['직사각형의 넓이', '가로 × 세로 = ' + decStr(W, 2) + ' × ' + h + ' = <b>' + side + '</b> cm²']
    ], '옆면의 넓이 = (밑면 원의 원주) × (원기둥의 높이)!', '지름 ' + d + '와 높이 ' + h + '를 그대로 곱하면(' + (d * h) + ') 안 돼요. 가로는 원주 ' + decStr(W, 2) + ' cm!');
    sol = y4Fin(sol, side + ' cm²');
    var wrongs = [
      nW(d * h, ' cm²', '가로에 원주가 아니라 지름을 썼어요.', '가로 = ' + d + ' × 3.14 = ' + decStr(W, 2) + ' → × ' + h + ' = ' + side + ' cm²'),
      sW(decStr(W, 2), ' cm', '가로(원주)만 구했어요. 세로(높이)를 곱해야 해요.', decStr(W, 2) + ' × ' + h + ' = ' + side + ' cm²'),
      sW(decStr(W * h * 2, 2), ' cm²', '두 배로 계산했어요.', decStr(W, 2) + ' × ' + h + ' = ' + side + ' cm²'),
      sW(decStr(d * 314 * h + d * 314, 2), ' cm²', '높이를 하나 더했어요.', decStr(W, 2) + ' × ' + h + ' = ' + side + ' cm²')
    ];
    return y4Prop(6, q, sOpt(side, ' cm²'), wrongs, sol, '', { kind: 'y6_cylLateralArea', d: d, h: h, W: decStr(W, 2), side: side });
  }

  /* ---------- 6-프로 ⑤ : 원기둥의 앞·위에서 본 모양 ---------- */
  function y6_cylViews() {
    var ansT = '앞: 직사각형, 위: 원';
    var q = '원기둥을 <b>앞</b>에서 본 모양과 <b>위</b>에서 본 모양을 바르게 짝지은 것은?';
    var sol = y4Sol([
      ['위에서 보면', '동그란 윗면이 그대로 보여요 → 원'],
      ['앞에서 보면', '높이만큼 긴 네모가 보여요 → 직사각형']
    ], '원기둥: 위 → 원, 앞 → 직사각형, 옆 → 직사각형', '앞에서는 원이 아니라 직사각형, 위에서는 직사각형이 아니라 원!');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('앞: 원, 위: 직사각형', '앞뒤가 바뀌었어요. 위에서 보면 원, 앞에서 보면 직사각형!', '앞: 직사각형, 위: 원'),
      y4W('앞: 직사각형, 위: 직사각형', '위에서 보면 동그란 윗면만 보여요 → 원!', '앞: 직사각형, 위: 원'),
      y4W('앞: 원, 위: 원', '앞에서 보면 높이만큼 긴 직사각형이 보여요.', '앞: 직사각형, 위: 원'),
      y4W('앞: 삼각형, 위: 원', '삼각형은 원뿔을 앞에서 본 모양이에요.', '원기둥을 앞에서 보면 직사각형')
    ];
    return y4Prop(6, q, sOpt(ansT), wrongs, sol, '', { kind: 'y6_cylViews' });
  }

  /* ---------- 6-프로 ⑥ : 원뿔을 앞에서 본 모양 ---------- */
  function y6_coneViewFront() {
    var ansT = '삼각형';
    var q = '원뿔을 <b>앞에서</b> 본 모양은?';
    var sol = y4Sol([
      ['앞에서 보기', '꼭짓점에서 밑면의 양 끝으로 곧게 내려오는 두 변과 밑면(지름)이 보여요.'],
      ['모양', '이등변삼각형 모양 → <b>삼각형</b>!']
    ], '원뿔을 앞·옆에서 보면 <b>삼각형</b>, 위에서 보면 <b>원</b>!', '원뿔의 밑면이 원이지만 앞에서 보면 삼각형으로 보여요.');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('원', '원은 위에서 본 모양이에요. 앞에서 보면 뾰족한 삼각형!', '원뿔을 앞에서 보면 삼각형'),
      y4W('직사각형', '직사각형은 원기둥을 앞에서 본 모양이에요.', '원뿔을 앞에서 보면 삼각형'),
      y4W('사다리꼴', '위가 뾰족한 한 점으로 모여요 → 삼각형!', '원뿔을 앞에서 보면 삼각형'),
      y4W('부채꼴', '부채꼴은 원뿔의 옆면을 펼쳤을 때의 모양이에요.', '앞에서 본 모양은 삼각형')
    ];
    return y4Prop(6, q, sOpt(ansT), wrongs, sol, '', { kind: 'y6_coneViewFront' });
  }

  /* ---------- 6-프로 ⑦ : 모선 ---------- */
  function y6_coneGenerator() {
    var ansT = '모선';
    var q = '원뿔에서 <b>꼭짓점과 밑면의 한 점을 이은 선분</b>을 무엇이라고 할까요?';
    var sol = y4Sol([
      ['꼭짓점에서 밑면 둘레로', '꼭짓점과 밑면 위의 한 점을 곧게 이은 선분 → <b>모선</b>'],
      ['높이와 구별하기', '높이는 꼭짓점에서 밑면의 <b>중심</b>까지 수직으로 내린 선분이에요.']
    ], '원뿔의 <b>모선</b>은 꼭짓점과 밑면 위의 한 점을 이은 선분이에요. (높이보다 길어요!)', '높이는 밑면의 <b>중심</b>까지 수직으로 내려간 선분이라 모선과 달라요.');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('높이', '높이는 꼭짓점에서 밑면의 <b>중심</b>까지 수직으로 내린 선분이에요.', '꼭짓점 → 밑면의 한 점 = 모선'),
      y4W('밑면', '밑면은 원뿔의 바닥에 있는 원이에요.', '꼭짓점과 밑면의 한 점을 이은 선분 = 모선'),
      y4W('지름', '지름은 원 위의 두 점을 중심을 지나 이은 선분이에요.', '꼭짓점과 밑면의 한 점을 이은 선분 = 모선'),
      y4W('옆면', '옆면은 꼭짓점에서 밑면 둘레까지 이어진 면이에요.', '선분의 이름은 모선!')
    ];
    return y4Prop(6, q, sOpt(ansT), wrongs, sol, '', { kind: 'y6_coneGenerator' });
  }

  /* ---------- 6-프로 ⑧ : 구를 보는 방향 ---------- */
  function y6_sphereView() {
    var ansT = '위·앞·옆 어느 방향에서 봐도 원';
    var q = '구를 여러 방향에서 보면 어떤 모양이 보일까요?';
    var sol = y4Sol([
      ['구의 생김새', '어느 쪽에서 봐도 동그란 공 모양이에요.'],
      ['보는 방향', '위에서도, 앞에서도, 옆에서도 → 늘 <b>원</b>!']
    ], '구는 <b>어느 방향에서 봐도 원</b> 모양이에요.', '원기둥은 앞에서 직사각형, 원뿔은 앞에서 삼각형이지만 구는 늘 원!');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('앞에서만 원', '구는 옆에서도 위에서도 원 모양이에요.', '구: 어느 방향에서 봐도 원'),
      y4W('위에서 원, 앞에서는 직사각형', '직사각형은 원기둥을 앞에서 본 모양이에요.', '구: 어느 방향에서 봐도 원'),
      y4W('앞에서는 삼각형', '삼각형은 원뿔을 앞에서 본 모양이에요.', '구: 어느 방향에서 봐도 원'),
      y4W('방향마다 모양이 달라요', '구는 어느 방향에서 봐도 똑같은 원이에요.', '구: 어느 방향에서 봐도 원')
    ];
    return y4Prop(6, q, sOpt(ansT), wrongs, sol, '', { kind: 'y6_sphereView' });
  }

  /* ============================================================
     6-레전드 (deep) — 겉넓이·부피는 🔗 중1 예고 (도전)
     ============================================================ */

  /* ---------- 6-레전드 ① : 원기둥의 겉넓이 (도전) ---------- */
  function y6_cylSurfaceArea() {
    var L = [[5, 4], [5, 10], [10, 5], [3, 10], [4, 5], [2, 5], [6, 4], [5, 2], [10, 2], [4, 10]];
    var p = pick(L), r = p[0], h = p[1];
    var baseH = 2 * r * r * 314, sideH = (2 * r * 314) * h, total = decStr(baseH + sideH, 2);
    var q = '반지름이 <b>' + r + ' cm</b>, 높이가 <b>' + h + ' cm</b>인 원기둥의 <b>겉넓이</b>는 몇 cm²일까요? <span class="s62-hint">(밑면 2개 + 옆면)</span>';
    var sol = y4Sol([
      ['밑면 2개의 넓이', r + ' × ' + r + ' × 3.14 = ' + y5AreaStr(r) + ' → 2개 = ' + decStr(baseH, 2) + ' cm²'],
      ['옆면의 넓이', '원주 ' + y5CircStr(2 * r) + ' × 높이 ' + h + ' = ' + decStr(sideH, 2) + ' cm²'],
      ['겉넓이', decStr(baseH, 2) + ' + ' + decStr(sideH, 2) + ' = <b>' + total + '</b> cm²']
    ], '원기둥의 겉넓이 = 밑면 2개(원 2개) + 옆면(원주 × 높이)!', '밑면은 2개예요. 1개만 더하거나, 옆면(원주 × 높이)을 빼먹지 마세요!');
    sol = y4Fin(sol, total + ' cm²');
    var wrongs = [
      sW(decStr(baseH + sideH / 2, 2), ' cm²', '밑면을 1개만 더했어요. 원기둥은 밑면이 2개!', decStr(baseH, 2) + ' + ' + decStr(sideH, 2) + ' = ' + total + ' cm²'),
      sW(decStr(sideH, 2), ' cm²', '옆면만 구했어요. 밑면 2개를 더해야 해요.', decStr(baseH, 2) + ' + ' + decStr(sideH, 2) + ' = ' + total + ' cm²'),
      sW(decStr(baseH, 2), ' cm²', '밑면 2개만 구했어요. 옆면을 더해야 해요.', decStr(baseH, 2) + ' + ' + decStr(sideH, 2) + ' = ' + total + ' cm²'),
      sW(y5AreaStr(r), ' cm²', '밑면 1개의 넓이만 구했어요.', decStr(baseH, 2) + ' + ' + decStr(sideH, 2) + ' = ' + total + ' cm²')
    ];
    return y4Prop(6, q, sOpt(total, ' cm²'), wrongs, sol, '', { kind: 'y6_cylSurfaceArea', r: r, h: h, base: decStr(baseH, 2), side: decStr(sideH, 2), total: total });
  }

  /* ---------- 6-레전드 ② : 원기둥의 부피 (도전) ---------- */
  function y6_cylVolume() {
    var L = [[5, 10], [10, 5], [4, 10], [3, 5], [2, 10], [6, 5], [5, 4], [2, 5], [8, 5], [5, 8]];
    var p = pick(L), r = p[0], h = p[1];
    var baseH = r * r * 314, V = decStr(baseH * h, 2);
    var q = '반지름이 <b>' + r + ' cm</b>, 높이가 <b>' + h + ' cm</b>인 원기둥의 <b>부피</b>는 몇 cm³일까요? <span class="s62-hint">(밑면의 넓이 × 높이)</span>';
    var sol = y4Sol([
      ['밑면(원)의 넓이', r + ' × ' + r + ' × 3.14 = ' + y5AreaStr(r) + ' cm²'],
      ['부피 = 밑면의 넓이 × 높이', y5AreaStr(r) + ' × ' + h + ' = <b>' + V + '</b> cm³']
    ], '원기둥의 부피 = (밑면의 넓이) × 높이 = 반지름 × 반지름 × 3.14 × 높이!', '원주 × 높이가 아니라 <b>밑면의 넓이</b> × 높이예요!');
    sol = y4Fin(sol, V + ' cm³');
    var wrongs = [
      sW(decStr(y5CircH(2 * r) * h, 2), ' cm³', '밑면의 원주에 높이를 곱했어요. 밑면의 <b>넓이</b> × 높이!', y5AreaStr(r) + ' × ' + h + ' = ' + V + ' cm³'),
      sW(y5AreaStr(r), ' cm²', '밑면의 넓이만 구했어요. 높이를 곱해야 해요.', y5AreaStr(r) + ' × ' + h + ' = ' + V + ' cm³'),
      sW(decStr(baseH * h * 2, 2), ' cm³', '두 배로 계산했어요.', y5AreaStr(r) + ' × ' + h + ' = ' + V + ' cm³'),
      sW(decStr(r * 314 * h, 2), ' cm³', '반지름에 3.14만 곱했어요. 반지름 × 반지름부터!', y5AreaStr(r) + ' × ' + h + ' = ' + V + ' cm³')
    ];
    return y4Prop(6, q, sOpt(V, ' cm³'), wrongs, sol, '', { kind: 'y6_cylVolume', r: r, h: h, base: y5AreaStr(r), V: V });
  }

  /* ---------- 6-레전드 ③ : 옆면의 넓이 (반지름과 높이) ---------- */
  function y6_cylLateralFromR() {
    var L = [[4, 5], [5, 8], [3, 10], [10, 5], [2, 6], [6, 4], [5, 4], [4, 10]];
    var p = pick(L), r = p[0], h = p[1];
    var W = 2 * r * 314, side = decStr(W * h, 2);
    var q = '반지름이 <b>' + r + ' cm</b>, 높이가 <b>' + h + ' cm</b>인 원기둥의 <b>옆면의 넓이</b>는 몇 cm²일까요?';
    var sol = y4Sol([
      ['옆면의 가로 = 밑면의 원주', r + ' × 2 × 3.14 = ' + decStr(W, 2) + ' cm'],
      ['옆면의 세로 = 높이', h + ' cm'],
      ['옆면의 넓이', decStr(W, 2) + ' × ' + h + ' = <b>' + side + '</b> cm²']
    ], '옆면의 넓이 = 밑면의 원주 × 높이 = (반지름 × 2 × 3.14) × 높이!', '반지름에 3.14만 곱한 ' + decStr(r * 314, 2) + '는 원주의 절반이에요. × 2를 잊지 마세요!');
    sol = y4Fin(sol, side + ' cm²');
    var wrongs = [
      sW(decStr(r * 314 * h, 2), ' cm²', '원주를 구할 때 반지름 × 2를 잊었어요.', decStr(W, 2) + ' × ' + h + ' = ' + side + ' cm²'),
      nW(2 * r * h, ' cm²', '원주 대신 지름을 그대로 썼어요.', decStr(W, 2) + ' × ' + h + ' = ' + side + ' cm²'),
      sW(decStr(W, 2), ' cm', '가로(원주)만 구했어요. 높이를 곱해야 해요.', decStr(W, 2) + ' × ' + h + ' = ' + side + ' cm²'),
      sW(decStr(W * h * 2, 2), ' cm²', '두 배로 계산했어요.', decStr(W, 2) + ' × ' + h + ' = ' + side + ' cm²')
    ];
    return y4Prop(6, q, sOpt(side, ' cm²'), wrongs, sol, '', { kind: 'y6_cylLateralFromR', r: r, h: h, W: decStr(W, 2), side: side });
  }

  /* ---------- 6-레전드 ④ : 회전체의 밑면 반지름과 높이 ---------- */
  function y6_rotateDims() {
    var a = pick([4, 5, 6, 8, 8, 10]), b = pick([2, 3, 4, 5, 6, 7]);
    if (a === b) b = a + 1;
    var ansT = '밑면의 반지름 ' + b + ' cm, 높이 ' + a + ' cm';
    var q = '가로 <b>' + a + ' cm</b>, 세로 <b>' + b + ' cm</b>인 직사각형을 <b>가로 변</b>을 축으로 하여 한 바퀴 돌려 원기둥을 만들었어요. 이 원기둥의 밑면의 반지름과 높이는?';
    var sol = y4Sol([
      ['축이 되는 변', '가로 변(' + a + ' cm)이 축 → 그대로 서서 <b>높이 ' + a + ' cm</b>가 돼요.'],
      ['축에서 멀어진 변', '세로 변(' + b + ' cm)이 축을 중심으로 돌며 <b>밑면의 반지름 ' + b + ' cm</b>가 돼요.'],
      ['정리', '밑면의 반지름 ' + b + ' cm, 높이 ' + a + ' cm']
    ], '축으로 삼은 변 = 높이, 축과 수직인 변 = 밑면의 반지름!', '축을 가로 변으로 잡았으니 높이는 가로 변 ' + a + ' cm예요. 둘을 바꿔 쓰지 마세요!');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('밑면의 반지름 ' + a + ' cm, 높이 ' + b + ' cm', '축을 삼은 변이 높이예요. 반지름과 높이가 바뀌었어요!', '축 = 높이 ' + a + ' cm, 축과 수직인 변 = 반지름 ' + b + ' cm'),
      y4W('밑면의 반지름 ' + (b * 2) + ' cm, 높이 ' + a + ' cm', '세로 변 전체가 반지름이 돼요. ÷2 하지 않아요.', '반지름 = 세로 변 = ' + b + ' cm'),
      y4W('밑면의 반지름 ' + b + ' cm, 높이 ' + (b * 2) + ' cm', '높이는 축으로 삼은 가로 변 ' + a + ' cm예요.', '높이 = 가로 변 = ' + a + ' cm'),
      y4W('밑면의 반지름 ' + (a / 2) + ' cm, 높이 ' + b + ' cm', '축은 가로 변이에요. 가로 변이 높이가 돼요.', '반지름 ' + b + ' cm, 높이 ' + a + ' cm')
    ];
    return y4Prop(6, q, sOpt(ansT), wrongs, sol, '', { kind: 'y6_rotateDims', a: a, b: b });
  }

  /* ---------- 6-레전드 ⑤ : 모선과 높이 ---------- */
  function y6_coneSlantVsHeight() {
    var ansT = '모선 (빗변이라서)';
    var q = '원뿔에서 <b>모선</b>과 <b>높이</b> 중 어느 것이 더 길까요?';
    var sol = y4Sol([
      ['높이', '꼭짓점에서 밑면의 중심까지 <b>수직</b>으로 내린 선분'],
      ['모선', '꼭짓점에서 밑면의 둘레까지 <b>비스듬히</b> 이은 선분'],
      ['비교', '밑면의 중심과 둘레를 이으면 직각삼각형이 돼서 모선이 빗변 → 모선이 더 길어요!']
    ], '모선은 직각삼각형의 <b>빗변</b>, 높이는 직각을 낀 변 → 모선이 더 길어요!', '높이는 밑면의 중심까지만 내려가요. 모선은 밑면의 둘레까지 가니 더 길 수밖에 없어요.');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('높이', '높이는 밑면의 중심까지 수직으로 내린 선분이라 모선보다 짧아요.', '모선 = 빗변, 높이 = 직각을 낀 변 → 모선이 더 길어요'),
      y4W('둘은 항상 같다', '모선은 비스듬히 밑면의 둘레까지 가니 더 길어요.', '모선 > 높이'),
      y4W('알 수 없다', '직각삼각형에서 빗변이 가장 긴 변이에요.', '모선 > 높이'),
      y4W('밑면의 반지름', '반지름은 밑면 위의 길이예요. 모선과 높이를 비교해요.', '모선 > 높이')
    ];
    return y4Prop(6, q, sOpt(ansT), wrongs, sol, '', { kind: 'y6_coneSlantVsHeight' });
  }

  /* ---------- 6-레전드 ⑥ : 원뿔을 펼치면? ---------- */
  function y6_coneNetShape() {
    var ansT = '부채꼴';
    var q = '원뿔을 펼치면 밑면은 원이에요. 그렇다면 <b>옆면</b>은 어떤 모양일까요?';
    var sol = y4Sol([
      ['꼭짓점에서 밑면 둘레까지', '옆면은 꼭짓점에서 밑면의 둘레를 따라 부채처럼 펼쳐져요.'],
      ['펼치면', '곡선(밑면 둘레)이 부채의 활 모양, 모선이 부채의 두 변 → <b>부채꼴</b>!']
    ], '원뿔의 옆면을 펼치면 <b>부채꼴</b>이에요. (원기둥은 직사각형!)', '삼각형은 원뿔을 앞에서 본 모양이에요. 펼친 옆면은 부채꼴!');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('직사각형', '직사각형은 원기둥의 옆면을 폈을 때의 모양이에요.', '원뿔의 옆면을 펴면 부채꼴'),
      y4W('삼각형', '삼각형은 원뿔을 앞에서 본 모양이에요. 펴면 부채꼴!', '원뿔의 옆면 → 부채꼴'),
      y4W('원', '원은 밑면이에요. 옆면은 부채꼴!', '밑면 = 원, 옆면 = 부채꼴'),
      y4W('원 모양 2개', '원뿔의 밑면은 1개예요. 옆면을 펴면 부채꼴!', '원뿔의 옆면 → 부채꼴')
    ];
    return y4Prop(6, q, sOpt(ansT), wrongs, sol, '', { kind: 'y6_coneNetShape' });
  }

  /* ---------- 6-레전드 ⑦ : 세 도형을 위에서 본 모양 ---------- */
  function y6_compare3View() {
    var ansT = '원기둥·원뿔·구 모두 원 모양';
    var q = '원기둥, 원뿔, 구를 <b>위에서 본 모양</b>을 바르게 말한 것은?';
    var sol = y4Sol([
      ['원기둥을 위에서', '동그란 윗면 → 원'],
      ['원뿔을 위에서', '동그란 밑면과 가운데 꼭짓점 → 원'],
      ['구를 위에서', '어느 방향에서 봐도 → 원']
    ], '세 도형 모두 위에서 보면 <b>원 모양</b>이에요! (앞에서 보면 각각 직사각형·삼각형·원)', '위에서 본 모양은 셋 다 원! 앞에서 본 모양이 서로 달라요.');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('원기둥만 원 모양', '원뿔도 구도 위에서 보면 원 모양이에요.', '위에서 본 모양: 셋 다 원'),
      y4W('원기둥과 구만 원 모양', '원뿔도 위에서 보면 원 모양이에요. (가운데에 꼭짓점이 점으로 보여요)', '위에서 본 모양: 셋 다 원'),
      y4W('셋 다 서로 다른 모양', '위에서 보면 셋 다 원 모양이에요.', '위에서: 원기둥 원 · 원뿔 원 · 구 원'),
      y4W('원기둥과 원뿔만 원 모양', '구도 어느 방향에서 봐도 원 모양이에요.', '위에서 본 모양: 셋 다 원')
    ];
    return y4Prop(6, q, sOpt(ansT), wrongs, sol, '', { kind: 'y6_compare3View' });
  }

  /* ---------- 6-레전드 ⑧ : 전개도 옆면 가로 → 밑면의 지름 (거꾸로) ---------- */
  function y6_cylNetReverse() {
    var L = [[31.4, 10], [62.8, 20], [18.84, 6], [25.12, 8], [37.68, 12], [43.96, 14], [15.7, 5], [9.42, 3], [12.56, 4]];
    var p = pick(L), W = p[0], d = p[1], r = d / 2;
    var q = '원기둥 전개도의 옆면인 직사각형의 <b>가로가 ' + W + ' cm</b>예요. 이 원기둥의 <b>밑면의 지름</b>은 몇 cm일까요?';
    var sol = y4Sol([
      ['옆면의 가로 = 밑면의 원주', '가로 ' + W + ' cm는 밑면인 원의 둘레(원주)예요.'],
      ['지름 = 원주 ÷ 3.14', W + ' ÷ 3.14 = <b>' + d + '</b> cm (반지름은 ' + r + ' cm)']
    ], '옆면 직사각형의 가로 = 밑면 원의 원주 → <b>지름 = 가로 ÷ 3.14</b>!', '가로 ' + W + ' cm를 지름이라고 생각하면 안 돼요. 가로는 원의 <b>둘레</b>예요!');
    sol = y4Fin(sol, d + ' cm');
    var wrongs = [
      sW(String(W), ' cm', '가로(원주)를 그대로 지름이라고 했어요.', W + ' ÷ 3.14 = ' + d + ' cm'),
      nW(d * 2, ' cm', '3.14로 나눈 값에 2를 또 곱했어요.', W + ' ÷ 3.14 = ' + d + ' cm'),
      nW(r, ' cm', '반지름을 구했어요. 지름 = ' + d + ' cm!', W + ' ÷ 3.14 = ' + d + ' → 지름은 ' + d + ' cm'),
      nW(d + 1, ' cm', '하나 크게 구했어요.', W + ' ÷ 3.14 = ' + d + ' cm')
    ];
    return y4Prop(6, q, nOpt(d, ' cm'), wrongs, sol, '', { kind: 'y6_cylNetReverse', W: W, d: d, r: r });
  }

  /* ============================================================
     6-문장제 (story)
     ============================================================ */

  /* ---------- 6-문장제 ① : 캔 음료수의 옆면 ---------- */
  function y6_storyCan() {
    var d = pick([10, 6, 8, 12, 20, 5, 7, 9]);
    var W = decStr(d * 314, 2);
    var q = '원기둥 모양 캔 음료수의 밑면 <b>지름이 ' + d + ' cm</b>예요. 이 캔의 옆면을 가위로 잘라 펼쳤을 때, 직사각형의 <b>가로</b>는 몇 cm일까요?';
    var sol = y4Sol([
      ['옆면을 펴면', '옆면 직사각형의 가로 = 밑면 원의 둘레(원주)'],
      ['원주 계산', d + ' × 3.14 = <b>' + W + '</b> cm']
    ], '캔의 옆면을 펴면 가로는 밑면 원의 원주예요!', '캔의 지름(' + d + ' cm)이 아니라 지름 × 3.14 = ' + W + ' cm예요.');
    sol = y4Fin(sol, W + ' cm');
    var wrongs = [
      nW(d, ' cm', '지름을 그대로 답했어요. 가로는 원의 둘레(원주)!', d + ' × 3.14 = ' + W + ' cm'),
      sW(decStr(d * 628, 2), ' cm', '3.14를 두 번 곱했어요.', d + ' × 3.14 = ' + W + ' cm'),
      sW(String(d * 3), ' cm', '3.14 대신 3만 곱했어요.', d + ' × 3.14 = ' + W + ' cm'),
      sW(decStr(Math.round(d * 314 / 2), 2), ' cm', '원주를 반으로 줄였어요.', d + ' × 3.14 = ' + W + ' cm')
    ];
    return y4Prop(6, q, sOpt(W, ' cm'), wrongs, sol, '', { kind: 'y6_storyCan', d: d, W: W });
  }

  /* ---------- 6-문장제 ② : 원뿔 모자 밑면 둘레 ---------- */
  function y6_storyConeHat() {
    var d = pick([14, 10, 20, 16, 8, 12, 21]);
    var C = decStr(d * 314, 2);
    var q = '원뿔 모양 생일 모자의 밑면 <b>지름이 ' + d + ' cm</b>예요. 모자 밑면 둘레에 리본을 두르려면 리본은 몇 cm 필요할까요?';
    var sol = y4Sol([
      ['밑면은 원 모양', '모자 밑면의 둘레 = 원주 = 지름 × 3.14'],
      ['계산', d + ' × 3.14 = <b>' + C + '</b> cm']
    ], '모자의 밑면은 원 → 둘레 = 원주 = 지름 × 3.14!', '모자의 옆면(부채꼴)이 아니라 밑면인 원의 둘레를 구해요.');
    sol = y4Fin(sol, C + ' cm');
    var wrongs = [
      nW(d, ' cm', '지름을 그대로 답했어요. 둘레는 지름의 3.14배!', d + ' × 3.14 = ' + C + ' cm'),
      sW(decStr(d * 628, 2), ' cm', '3.14를 두 번 곱했어요.', d + ' × 3.14 = ' + C + ' cm'),
      sW(String(d * 3), ' cm', '3.14 대신 3만 곱했어요.', d + ' × 3.14 = ' + C + ' cm'),
      sW(decStr(Math.round(d * 314 / 2), 2), ' cm', '원주를 반으로 줄였어요.', d + ' × 3.14 = ' + C + ' cm')
    ];
    return y4Prop(6, q, sOpt(C, ' cm'), wrongs, sol, '', { kind: 'y6_storyConeHat', d: d, C: C });
  }

  /* ---------- 6-문장제 ③ : 구 모양 지구본의 반지름 ---------- */
  function y6_storyGlobe() {
    var d = pick([30, 24, 40, 20, 18, 16, 36]);
    var r = d / 2;
    var q = '구 모양 지구본의 <b>지름이 ' + d + ' cm</b>예요. 이 지구본의 <b>반지름</b>은 몇 cm일까요?';
    var sol = y4Sol([
      ['구의 중심', '지구본 한가운데 점(중심)에서 겉면까지의 거리가 반지름!'],
      ['반지름 = 지름 ÷ 2', d + ' ÷ 2 = <b>' + r + '</b> cm']
    ], '구의 반지름은 지름의 절반 → 지름 ÷ 2!', '지름 ' + d + ' cm를 그대로 답하지 말고 ÷ 2 해요.');
    sol = y4Fin(sol, r + ' cm');
    var wrongs = [
      nW(d, ' cm', '지름을 그대로 답했어요. 반지름 = 지름 ÷ 2!', d + ' ÷ 2 = ' + r + ' cm'),
      nW(d * 2, ' cm', '÷ 2 대신 × 2를 했어요.', d + ' ÷ 2 = ' + r + ' cm'),
      nW(r + 1, ' cm', '하나 크게 구했어요.', d + ' ÷ 2 = ' + r + ' cm'),
      nW(r - 1, ' cm', '하나 작게 구했어요.', d + ' ÷ 2 = ' + r + ' cm')
    ];
    return y4Prop(6, q, nOpt(r, ' cm'), wrongs, sol, '', { kind: 'y6_storyGlobe', d: d, r: r });
  }

  /* ---------- 6-문장제 ④ : 깃대를 축으로 깃발 돌리기 ---------- */
  function y6_storyFlag() {
    var ansT = '원기둥';
    var q = '깃대에 단 <b>직사각형 깃발</b>을 깃대를 축으로 하여 한 바퀴 돌렸어요. 깃발이 지나간 자리에 만들어지는 입체도형은?';
    var sol = y4Sol([
      ['깃대 = 축', '직사각형의 한 변(깃대 쪽 변)이 축이 돼요.'],
      ['한 바퀴 돌리면', '축 쪽 변은 높이, 축과 수직인 변은 밑면의 반지름 → <b>원기둥</b>!']
    ], '직사각형을 한 변을 축으로 돌리면 <b>원기둥</b>이 만들어져요. (회전체)', '원뿔은 직각삼각형을, 구는 반원을 돌릴 때 만들어져요.');
    sol = y4Fin(sol, ansT);
    var wrongs = [
      y4W('원뿔', '원뿔은 직각삼각형을 돌릴 때 만들어져요.', '직사각형 → 원기둥'),
      y4W('구', '구는 반원을 지름을 축으로 돌릴 때 만들어져요.', '직사각형 → 원기둥'),
      y4W('원', '원은 평면도형이에요. 돌리면 입체도형 원기둥이 돼요.', '직사각형 → 원기둥'),
      y4W('삼각기둥', '밑면이 동그란 원이 돼요. 밑면이 삼각형이 아니에요.', '직사각형 → 원기둥')
    ];
    return y4Prop(6, q, sOpt(ansT), wrongs, sol, '', { kind: 'y6_storyFlag' });
  }

  /* ---------- 6단원 풀 ---------- */
  var S6_EASY = [y6_cylBaseShape, y6_cylFaceCount, y6_cylSideNet, y6_coneApex, y6_coneBase, y6_sphereDiameter, y6_rotateShape, y6_cylView];
  var S6_HARD = [y6_cylNetWidth, y6_cylNetWidthR, y6_cylNetHeight, y6_cylLateralArea, y6_cylViews, y6_coneViewFront, y6_coneGenerator, y6_sphereView];
  var S6_DEEP = [y6_cylSurfaceArea, y6_cylVolume, y6_cylLateralFromR, y6_rotateDims, y6_coneSlantVsHeight, y6_coneNetShape, y6_compare3View, y6_cylNetReverse];
  var S6_STORY = [
    ['y6_story_can', y6_storyCan],
    ['y6_story_hat', y6_storyConeHat],
    ['y6_story_globe', y6_storyGlobe],
    ['y6_story_flag', y6_storyFlag]
  ];

  /* ============================================================
     6-2 쉬운 풀이 (EaglesEasy 확장: window.EAGLES_62.easy) — 1단원 분수의 나눗셈
     builder(q, meta, ansText) → HTML (.sol-step > .sol-easy / .sol-pic / sol-why / sol-trap / sol-final)
     ============================================================ */
  var EZ_NO62 = ['①', '②', '③', '④', '⑤', '⑥', '⑦'];
  function ezPack62(steps, pic, why, trap, fin) {
    var h = '', idx = 0;
    for (var i = 0; i < steps.length; i++) {
      var s = steps[i]; if (!s) continue;
      h += '<div class="sol-step"><div class="sol-step-h">' + EZ_NO62[idx++] + ' ' + s[0] + '</div><div class="sol-easy">' + s[1] + '</div>' + (s[2] ? '<div class="sol-pic">' + s[2] + '</div>' : '') + '</div>';
    }
    if (pic) h += '<div class="sol-pic">' + pic + '</div>';
    return h + '<div class="sol-why">💡 왜 그럴까요? ' + why + '</div><div class="sol-trap">🚨 실수 포인트: ' + trap + '</div><div class="sol-final">정답: ' + fin + '</div>';
  }
  /* 분수 막대 그림 (ez-bar CSS 재사용) */
  function ezBar62(n, d, label, cls) {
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
  function ezSplitBar62(a, b, n, label) {
    var d2 = b * n, h = '';
    h += '<div class="ez-line bar"><span class="ez-name">' + (label || fracHTML(a, b, 'sm')) + '</span><span class="ez-bars"><span class="ez-bar">';
    for (var i = 0; i < d2; i++) h += '<i class="' + (i < a ? 'on' : '') + '"></i>';
    h += '</span></span></div>';
    return h;
  }
  var S62_EASY = {};

  /* ---------- UNIT 1 쉬운 풀이 ---------- */
  S62_EASY.y1_sameDenDiv = function (q, m) {
    return ezPack62([
      ['분모가 같아요', fracHTML(m.a, m.b, 'sm') + '은 1/' + m.b + '이 ' + m.a + '개, ' + fracHTML(m.c, m.b, 'sm') + '은 1/' + m.b + '이 ' + m.c + '개예요.', ezBar62(m.a, m.b, fracHTML(m.a, m.b, 'sm'))],
      ['분자끼리 나누기', m.a + ' ÷ ' + m.c + ' = ' + m.k + ' → 1/' + m.b + ' 조각 ' + m.c + '개씩 ' + m.k + '묶음이에요.'],
      ['몫 쓰기', fracHTML(m.a, m.b, 'sm') + ' ÷ ' + fracHTML(m.c, m.b, 'sm') + ' = ' + m.k]
    ], '', '분모가 같으면 조각 크기가 같아서 <b>분자끼리 나누면</b> 돼요.', '분모 ' + m.b + '끼리 나누면 안 돼요!', String(m.k));
  };
  S62_EASY.y1_diffDenDiv = function (q, m) {
    return ezPack62([
      ['분모가 달라요 → 통분', fracHTML(m.a, m.b, 'sm') + ' = ' + fracHTML(m.num, m.d, 'sm') + ' (' + m.g + '을 곱해 분모를 ' + m.d + '로!)', ezBar62(m.num, m.d, fracHTML(m.num, m.d, 'sm'))],
      ['같은 분모가 됐으니 분자끼리', m.num + ' ÷ ' + m.c + ' = ' + m.k],
      ['몫 쓰기', fracHTML(m.a, m.b, 'sm') + ' ÷ ' + fracHTML(m.c, m.d, 'sm') + ' = ' + fracHTML(m.num, m.d, 'sm') + ' ÷ ' + fracHTML(m.c, m.d, 'sm') + ' = ' + m.k]
    ], '', '분모가 다르면 조각 크기가 달라요. <b>통분</b>해서 같은 크기로 만든 뒤 분자끼리 나눠요.', '통분하지 않고 ' + m.a + ' ÷ ' + m.c + '로 계산하면 안 돼요!', String(m.k));
  };
  S62_EASY.y1_natDivFrac = function (q, m) {
    return ezPack62([
      ['자연수를 분수로', m.n + ' = ' + fracHTML(m.n * m.d, m.d, 'sm') + ' (' + m.n + ' × ' + m.d + ' = ' + (m.n * m.d) + ' → 1/' + m.d + '이 ' + (m.n * m.d) + '개)', ezBar62(m.n * m.d, m.d, m.n)],
      ['분자끼리 나누기', (m.n * m.d) + ' ÷ ' + m.c + ' = ' + m.ans],
      ['확인 (역수 곱하기)', m.n + ' × ' + fH(m.d, m.c) + ' = ' + fH(m.n * m.d, m.c) + ' = ' + m.ans]
    ], '', '자연수 ÷ 분수 = 자연수 × 분수의 <b>역수</b>! ' + m.n + ' 안에 ' + m.c + '/' + m.d + '가 ' + m.ans + '번 들어 있어요.', '분모만 곱하고 분자로 나누는 것을 잊지 마세요!', String(m.ans));
  };
  S62_EASY.y1_reciprocal = function (q, m) {
    if (m.mode === 'nat') {
      return ezPack62([
        ['역수의 뜻', m.k + ' × □ = 1이 되는 수예요.'],
        ['자연수는 분모가 1인 분수', m.k + ' = ' + fracHTML(m.k, 1, 'sm') + ' → 분자와 분모를 바꾸면 ' + fracHTML(1, m.k, 'sm')],
        ['확인', m.k + ' × ' + fracHTML(1, m.k, 'sm') + ' = 1']
      ], '', '자연수의 역수는 <b>1/자연수</b>!', '역수도 자연수 ' + m.k + '라고 하면 안 돼요.', fracHTML(1, m.k, 'sm'));
    }
    return ezPack62([
      ['역수의 뜻', fracHTML(m.a, m.b, 'sm') + ' × □ = 1이 되는 수예요.'],
      ['분자와 분모 바꾸기', fracHTML(m.a, m.b, 'sm') + ' → ' + fracHTML(m.b, m.a, 'sm') + ' (' + m.b + '×' + m.a + ' / ' + m.a + '×' + m.b + ' = 1)'],
      ['확인', fracHTML(m.a, m.b, 'sm') + ' × ' + fracHTML(m.b, m.a, 'sm') + ' = 1']
    ], '', '분수의 역수는 <b>분자와 분모를 서로 바꾼 수</b>예요.', '그대로 두면 곱이 1이 되지 않아요.', fracHTML(m.b, m.a, 'sm'));
  };
  S62_EASY.y1_mixedDivFracEasy = function (q, m) {
    return ezPack62([
      ['대분수 → 가분수', mixedHTML(m.w, m.a, m.b, 'sm') + ' = ' + fracHTML(m.imp, m.b, 'sm') + ' (' + m.w + ' × ' + m.b + ' + ' + m.a + ' = ' + m.imp + ')'],
      ['역수를 곱하기', fracHTML(m.imp, m.b, 'sm') + ' × ' + fracHTML(m.d, m.c, 'sm') + ' = ' + fracHTML(m.imp * m.d, m.b * m.c, 'sm')],
      ['약분하면 몫', fracHTML(m.imp * m.d, m.b * m.c, 'sm') + ' = ' + m.k]
    ], '', '대분수는 <b>가분수로 먼저</b> 바꾸고, 나누는 분수의 역수를 곱해요.', m.w + '을 그대로 두면 안 돼요!', String(m.k));
  };
  S62_EASY.y1_fracDivFrac = function (q, m) {
    return ezPack62([
      ['나눗셈을 곱셈으로', fracHTML(m.a, m.b, 'sm') + ' ÷ ' + fracHTML(m.c, m.d, 'sm') + ' = ' + fracHTML(m.a, m.b, 'sm') + ' × ' + fracHTML(m.d, m.c, 'sm') + ' (나누는 분수만 뒤집기!)'],
      ['분자끼리 · 분모끼리', '(' + m.a + ' × ' + m.d + ') / (' + m.b + ' × ' + m.c + ') = ' + fracHTML(m.num, m.den, 'sm')],
      ['약분', m.g > 1 ? fracHTML(m.num, m.den, 'sm') + ' = ' + fracHTML(m.rn, m.rd, 'sm') + ' (' + m.g + '으로 약분)' : fracHTML(m.rn, m.rd, 'sm') + '는 이미 기약분수예요.']
    ], '', '분수 ÷ 분수 = 분수 × <b>나누는 분수의 역수</b>!', fracHTML(m.c, m.d, 'sm') + '만 뒤집어요. ' + fracHTML(m.a, m.b, 'sm') + '는 그대로!', fracHTML(m.rn, m.rd, 'sm'));
  };
  S62_EASY.y1_mixedDivFrac = function (q, m) {
    return ezPack62([
      ['대분수 → 가분수', mixedHTML(m.w, m.a, m.b, 'sm') + ' = ' + fracHTML(m.imp, m.b, 'sm') + ' (' + m.w + ' × ' + m.b + ' + ' + m.a + ' = ' + m.imp + ')'],
      ['역수를 곱하기', fracHTML(m.imp, m.b, 'sm') + ' ÷ ' + fracHTML(m.c, m.d, 'sm') + ' = ' + fracHTML(m.imp, m.b, 'sm') + ' × ' + fracHTML(m.d, m.c, 'sm') + ' = ' + fracHTML(m.num, m.den, 'sm')],
      ['약분', m.g > 1 ? fracHTML(m.num, m.den, 'sm') + ' = ' + fracHTML(m.rn, m.rd, 'sm') + ' (' + m.g + '으로 약분)' : fracHTML(m.rn, m.rd, 'sm') + ' 그대로 기약분수!']
    ], '', '대분수는 가분수로 바꾸고 나누는 분수의 역수를 곱해요.', '대분수를 가분수로 바꾸지 않으면 계산할 수 없어요!', fracHTML(m.rn, m.rd, 'sm'));
  };
  S62_EASY.y1_blankDividend = function (q, m) {
    return ezPack62([
      ['□는 무엇일까요?', '□ ÷ ' + fracHTML(m.c, m.d, 'sm') + ' = ' + fracHTML(m.u, m.v, 'sm') + ' → □ = 몫 × 나누는 수'],
      ['곱하기', '□ = ' + fracHTML(m.u, m.v, 'sm') + ' × ' + fracHTML(m.c, m.d, 'sm') + ' = ' + fracHTML(m.un, m.ud, 'sm')],
      ['약분', m.g > 1 ? fracHTML(m.un, m.ud, 'sm') + ' = ' + fracHTML(m.rn, m.rd, 'sm') + ' (' + m.g + '으로 약분)' : fracHTML(m.rn, m.rd, 'sm')]
    ], '', '나눗셈의 반대는 곱셈! □ = <b>몫 × 나누는 수</b>', '□를 구할 때 또 나누면 안 돼요. 곱해요!', fracHTML(m.rn, m.rd, 'sm'));
  };
  S62_EASY.y1_blankDivisor = function (q, m) {
    return ezPack62([
      ['□는 무엇일까요?', fracHTML(m.a, m.b, 'sm') + ' ÷ □ = ' + fracHTML(m.u, m.v, 'sm') + ' → □ = 나누어지는 수 ÷ 몫'],
      ['나눗셈으로 구하기', '□ = ' + fracHTML(m.a, m.b, 'sm') + ' ÷ ' + fracHTML(m.u, m.v, 'sm') + ' = ' + fracHTML(m.a, m.b, 'sm') + ' × ' + fracHTML(m.v, m.u, 'sm') + ' = ' + fracHTML(m.num, m.den, 'sm')],
      ['약분', m.g > 1 ? fracHTML(m.num, m.den, 'sm') + ' = ' + fH(m.rn, m.rd) + ' (' + m.g + '으로 약분)' : fH(m.rn, m.rd)]
    ], '', '□ = 나누어지는 수 ÷ 몫!', '그냥 곱하면 안 돼요. 몫으로 나눠요.', fH(m.rn, m.rd));
  };
  S62_EASY.y1_compareQuotient = function (q, m) {
    var big = m.leftBig ? '㉠' : '㉡';
    return ezPack62([
      ['㉠의 몫', fracHTML(m.a, m.b, 'sm') + ' × ' + fracHTML(m.d, m.c, 'sm') + ' = ' + fracHTML(m.v1n, m.v1d, 'sm') + ' (' + fracTxtOf(m.v1n, m.v1d) + ')'],
      ['㉡의 몫', fracHTML(m.a, m.b, 'sm') + ' × ' + fracHTML(m.f, m.e, 'sm') + ' = ' + fracHTML(m.v2n, m.v2d, 'sm') + ' (' + fracTxtOf(m.v2n, m.v2d) + ')'],
      ['비교', '두 몫 중 <b>' + big + '</b>이 더 커요! (나누는 수가 작을수록 몫이 커요)']
    ], '', '나누어지는 수가 같으면 <b>나누는 수가 작을수록 몫이 커요</b>.', '나누는 수가 큰 쪽이 몫이 크다고 생각하면 틀려요!', big + ' (' + fracTxtOf(m.leftBig ? m.v1n : m.v2n, m.leftBig ? m.v1d : m.v2d) + ')');
  };
  S62_EASY.y1_twoStep = function (q, m) {
    return ezPack62([
      ['괄호 안 덧셈부터', fracHTML(m.a, m.b, 'sm') + ' + ' + fracHTML(m.c, m.d, 'sm') + ' = 통분 → ' + fracHTML(m.sn, m.sd, 'sm')],
      ['÷ → × 역수', fracHTML(m.sn, m.sd, 'sm') + ' × ' + fracHTML(m.f, m.e, 'sm') + ' = ' + fracHTML(m.num, m.den, 'sm')],
      ['약분', m.g > 1 ? fracHTML(m.num, m.den, 'sm') + ' = ' + fracHTML(m.rn, m.rd, 'sm') + ' (' + m.g + '으로 약분)' : fracHTML(m.rn, m.rd, 'sm')]
    ], '', '계산 순서는 <b>괄호 → 곱셈·나눗셈</b>! 괄호 안을 먼저 계산해요.', '괄호를 무시하고 ÷ ' + m.e + '/' + m.f + '를 먼저 하면 답이 달라져요!', fracHTML(m.rn, m.rd, 'sm'));
  };
  S62_EASY.y1_deepTwoDivChain = function (q, m) {
    return ezPack62([
      ['왼쪽 나눗셈부터', fracHTML(m.a, m.b, 'sm') + ' ÷ ' + fracHTML(m.c, m.d, 'sm') + ' = ' + fracHTML(m.a, m.b, 'sm') + ' × ' + fracHTML(m.d, m.c, 'sm') + ' = ' + fracHTML(m.s1n, m.s1d, 'sm')],
      ['이어서 ÷ ' + m.e + '/' + m.f, fracHTML(m.s1n, m.s1d, 'sm') + ' × ' + fracHTML(m.f, m.e, 'sm') + ' = ' + fracHTML(m.s2n, m.s2d, 'sm')],
      ['확인', '나눗셈이 여러 개면 왼쪽부터 차례로!']
    ], '', '나눗셈만 있으면 <b>왼쪽부터 차례대로</b> 계산해요.', '뒤쪽 나눗셈을 먼저 하면 답이 달라져요!', fracHTML(m.s2n, m.s2d, 'sm'));
  };
  S62_EASY.y1_deepMixedChain = function (q, m) {
    return ezPack62([
      ['둘 다 가분수로', mixedHTML(m.w1, m.a1, m.b1, 'sm') + ' = ' + fracHTML(m.imp1, m.b1, 'sm') + ', ' + mixedHTML(m.w2, m.a2, m.b2, 'sm') + ' = ' + fracHTML(m.imp2, m.b2, 'sm')],
      ['역수를 곱하기', fracHTML(m.imp1, m.b1, 'sm') + ' × ' + fracHTML(m.b2, m.imp2, 'sm') + ' = ' + fracHTML(m.num, m.den, 'sm')],
      ['약분', m.g > 1 ? fracHTML(m.num, m.den, 'sm') + ' = ' + fracHTML(m.rn, m.rd, 'sm') + ' (' + m.g + '으로 약분)' : fracHTML(m.rn, m.rd, 'sm')]
    ], '', '대분수 ÷ 대분수 = <b>둘 다 가분수로 바꾼 뒤</b> 역수를 곱해요.', '자연수 부분끼리 따로 나누면 안 돼요!', fracHTML(m.rn, m.rd, 'sm'));
  };
  S62_EASY.y1_deepMissingMixed = function (q, m) {
    return ezPack62([
      ['□는 무엇일까요?', '□ ÷ (나누는 수) = 몫 → □ = 몫 × 나누는 수'],
      ['가분수로 바꿔 곱하기', '□ = ' + fracHTML(m.imp2, m.b2, 'sm') + ' × ' + fracHTML(m.imp1, m.b1, 'sm') + ' = ' + fracHTML(m.num, m.den, 'sm')],
      ['약분', m.g > 1 ? fracHTML(m.num, m.den, 'sm') + ' = ' + fracHTML(m.rn, m.rd, 'sm') + ' (' + m.g + '으로 약분)' : fracHTML(m.rn, m.rd, 'sm')]
    ], '', '□ = 몫 × 나누는 수! 대분수는 가분수로 바꿔서 곱해요.', '몫을 나누는 수로 또 나누면 안 돼요!', fracHTML(m.rn, m.rd, 'sm'));
  };
  S62_EASY.y1_deepMaxQuotient = function (q, m) {
    var tag = ['㉠', '㉡', '㉢', '㉣'], steps = [];
    for (var i = 0; i < m.items.length; i++) {
      var it = m.items[i];
      steps.push([tag[i] + '의 몫', fracHTML(it.a, it.b, 'sm') + ' × ' + fracHTML(it.d, it.c, 'sm') + ' = ' + fracHTML(it.n, it.dd, 'sm') + ' (' + fracTxtOf(it.n, it.dd) + ')']);
    }
    steps.push(['가장 큰 몫', '네 몫 중 <b>' + tag[m.best] + '</b> (' + fracTxtOf(m.items[m.best].n, m.items[m.best].dd) + ')이 가장 커요!']);
    return ezPack62(steps, '', '나누는 수의 <b>역수를 곱해</b> 몫을 각각 구한 뒤 크기를 비교해요.', '분자가 큰 식이 아니라 계산한 <b>몫</b>이 큰 식을 골라요!', tag[m.best]);
  };
  S62_EASY.y1_deepWhichGreaterThan1 = function (q, m) {
    var tag = ['㉠', '㉡', '㉢', '㉣'], steps = [];
    for (var i = 0; i < m.items.length; i++) {
      var it = m.items[i];
      steps.push([tag[i] + '의 몫', fracHTML(it.a, it.b, 'sm') + ' × ' + fracHTML(it.d, it.c, 'sm') + ' = ' + fracHTML(it.n, it.dd, 'sm') + ' → ' + (it.big ? '1보다 커요 ⭕' : '1보다 작아요 ❌')]);
    }
    steps.push(['1보다 큰 식', '<b>' + tag[m.best] + '</b> (' + fracTxtOf(m.items[m.best].n, m.items[m.best].dd) + ')이 1보다 커요!']);
    return ezPack62(steps, '', '몫을 계산해서 <b>1과 비교</b>해요. 나누어지는 수가 나누는 수보다 크면 몫이 1보다 커요.', '분수끼리니까 다 1보다 작다고 생각하면 안 돼요!', tag[m.best]);
  };

  /* ============================================================
     6-2 쉬운 풀이 — 2단원 소수의 나눗셈
     ============================================================ */
  function ezDec62(s, unit) { return s; }
  S62_EASY.y2_decDivDec1 = function (q, m) {
    return ezPack62([
      ['나누는 수를 자연수로', d1(m.D) + ' → ' + m.D + ' (소수점을 오른쪽으로 1칸 = ×10)'],
      ['나누어지는 수도 똑같이 ×10', d1(m.A) + ' → ' + m.A + ' (두 수에 똑같이 곱해요!)'],
      ['자연수 나눗셈', m.A + ' ÷ ' + m.D + ' = ' + m.k + ' (확인: ' + m.D + ' × ' + m.k + ' = ' + m.A + ')']
    ], '', '(소수)÷(소수)는 <b>두 수에 똑같이 ×10</b> 해서 자연수 나눗셈으로 바꿔요.', '한쪽에만 ×10 하면 몫이 달라져요!', String(m.k));
  };
  S62_EASY.y2_decDivDec2 = function (q, m) {
    return ezPack62([
      ['나누는 수를 자연수로', d2(m.D) + ' → ' + m.D + ' (소수점을 오른쪽으로 2칸 = ×100)'],
      ['나누어지는 수도 똑같이 ×100', d2(m.A) + ' → ' + m.A],
      ['자연수 나눗셈', m.A + ' ÷ ' + m.D + ' = ' + m.k + ' (확인: ' + m.D + ' × ' + m.k + ' = ' + m.A + ')']
    ], '', '소수 두 자리끼리는 <b>둘 다 ×100</b> → 자연수 나눗셈!', '×10만 하면 소수가 남아요. 두 자리니까 ×100!', String(m.k));
  };
  S62_EASY.y2_natDivDec = function (q, m) {
    return ezPack62([
      ['나누는 수를 자연수로', d1(m.D) + ' → ' + m.D + ' (×10)'],
      ['자연수도 ×10', m.n + ' → ' + (m.n * 10) + ' (' + m.n + '.0을 생각해요)'],
      ['자연수 나눗셈', (m.n * 10) + ' ÷ ' + m.D + ' = ' + m.k]
    ], '', '자연수 ÷ 소수는 자연수도 소수로 보고 <b>두 수에 똑같이 ×10</b> 해요.', '자연수는 ×10하지 않으면 안 돼요!', String(m.k));
  };
  S62_EASY.y2_decDivDecFrac = function (q, m) {
    return ezPack62([
      ['둘 다 ×10', d1(m.A) + ' ÷ ' + d1(m.B) + ' = ' + m.A + ' ÷ ' + m.B],
      ['나누어떨어지지 않으면 0을 붙여 계속', m.A + ' ÷ ' + m.B + ' → 소수 첫째 자리, 둘째 자리까지 나눠요 → ' + d2(m.Q)],
      ['확인', d1(m.B) + ' × ' + d2(m.Q) + ' = ' + d1(m.A)]
    ], '', '나누어떨어지지 않으면 <b>0을 붙여 계속</b> 나눠요. ' + m.A + ' < ' + m.B + '이면 몫은 1보다 작아요.', '몫이 1보다 작으니까 소수점 앞에 0을 꼭 써요!', d2(m.Q));
  };
  S62_EASY.y2_decDivDecDiff = function (q, m) {
    return ezPack62([
      ['나누는 수의 소수 자릿수 세기', d2(m.B) + '는 소수 둘째 자리까지 → 소수점 오른쪽으로 2칸(×100) → ' + m.B],
      ['나누어지는 수도 똑같이 ×100', d2(m.A) + ' → ' + m.A + ' (자리가 모자라면 0을 붙여요!)'],
      ['자연수 나눗셈', m.A + ' ÷ ' + m.B + ' = ' + m.Q]
    ], '', '나누는 수 기준으로 <b>소수점 옮긴 칸 수만큼</b> 나누어지는 수도 옮겨요.', d2(m.A) + '는 한 자리인데 ' + d2(m.B) + '는 두 자리 → ×100!', String(m.Q));
  };
  S62_EASY.y2_scaleWhat = function (q, m) {
    return ezPack62([
      ['나누는 수를 봐요', m.bS + '은 소수 ' + (m.digits === 1 ? '첫째' : '둘째') + ' 자리까지 있어요.'],
      ['소수점을 몇 칸 옮기나요?', '오른쪽으로 ' + m.digits + '칸 → ×' + m.mult + ' (' + m.bS + ' × ' + m.mult + ' = ' + shiftDec(m.bS, m.digits) + ')'],
      ['두 수에 똑같이!', m.aS + '도 ×' + m.mult + ' 해서 ' + shiftDec(m.aS, m.digits) + ' ÷ ' + shiftDec(m.bS, m.digits) + '로 계산해요.']
    ], '', '나누는 수를 <b>자연수로 만드는 배수</b>만큼 두 수에 똑같이 곱해요.', '나누어지는 수의 자릿수를 보고 정하면 안 돼요. 나누는 수 기준!', '×' + m.mult);
  };
  S62_EASY.y2_decDivDecQuot = function (q, m) {
    return ezPack62([
      ['둘 다 ×10', d1(m.A) + ' ÷ ' + d1(m.D) + ' = ' + m.A + ' ÷ ' + m.D],
      ['자연수 나눗셈', m.A + ' ÷ ' + m.D + ' = ' + Math.floor(m.A / m.D) + ' ··· ' + (m.A % m.D) + ' → 나머지도 계속 나눠 소수 첫째 자리까지!'],
      ['몫의 소수점', d1(m.A) + '의 소수점과 같은 자리에 찍어요 → ' + d1(m.Q) + ' (확인: ' + d1(m.D) + ' × ' + d1(m.Q) + ' = ' + d1(m.A) + ')']
    ], '', '몫의 소수점은 <b>나누어지는 수의 소수점과 같은 자리</b>에 찍어요.', '자연수 부분만 쓰고 멈추면 안 돼요. 계속 나눠요!', d1(m.Q));
  };
  S62_EASY.y2_decDivDec2Quot = function (q, m) {
    return ezPack62([
      ['둘 다 ×100', d2(m.A) + ' ÷ ' + d2(m.B) + ' = ' + m.A + ' ÷ ' + m.B],
      ['자연수 나눗셈', m.A + ' ÷ ' + m.B + ' = ' + Math.floor(m.A / m.B) + ' ··· ' + (m.A % m.B) + ' → 0을 붙여 소수 둘째 자리까지 계속!'],
      ['확인', d2(m.B) + ' × ' + d2(m.Q) + ' = ' + d2(m.A)]
    ], '', '소수 두 자리끼리는 둘 다 ×100 → 자연수 나눗셈 뒤 계속 나눠요.', '나머지가 있으면 0을 붙여 계속 나눠야 해요!', d2(m.Q));
  };
  S62_EASY.y2_remainder1 = function (q, m) {
    return ezPack62([
      ['둘 다 ×10 해서 계산', d1(m.A) + ' ÷ ' + d1(m.D) + ' = ' + m.A + ' ÷ ' + m.D + ' = ' + m.q + ' ··· ' + m.rem],
      ['나머지의 소수 자리', '나머지 ' + m.rem + '은 소수 첫째 자리 수 → <b>' + d1(m.rem) + '</b> (1이 아니라 ' + d1(m.rem) + '!)'],
      ['검산', d1(m.D) + ' × ' + m.q + ' + ' + d1(m.rem) + ' = ' + d1(m.D * m.q) + ' + ' + d1(m.rem) + ' = ' + d1(m.A) + ' ✓']
    ], '', '나머지는 <b>나누어지는 수의 소수점 자리</b>에 맞춰요.', '나머지 ' + m.rem + '을 그대로 쓰면 소수점을 잊은 거예요!', d1(m.rem));
  };
  S62_EASY.y2_remainder2 = function (q, m) {
    return ezPack62([
      ['둘 다 ×100', d2(m.A) + ' ÷ ' + d1(m.D) + ' = ' + m.A + ' ÷ ' + (m.D * 10) + ' = ' + m.q + ' ··· ' + m.rem],
      ['나머지의 소수 자리', '나누어지는 수 ' + d2(m.A) + '가 소수 두 자리 → 나머지 ' + m.rem + '은 0.01이 ' + m.rem + '개 → <b>' + d2(m.rem) + '</b>'],
      ['검산', d1(m.D) + ' × ' + m.q + ' + ' + d2(m.rem) + ' = ' + d1(m.D * m.q) + ' + ' + d2(m.rem) + ' = ' + d2(m.A) + ' ✓']
    ], '', '자릿수가 다르면 <b>나누는 수 기준</b>으로 옮긴 칸 수만큼 ×100! 나머지는 소수 두 자리로 맞춰요.', '나머지 ' + m.rem + '을 그대로 쓰면 안 돼요. ' + d2(m.rem) + '!', d2(m.rem));
  };
  S62_EASY.y2_roundTenths = function (q, m) {
    return ezPack62([
      ['실제로 나눠 보기', d1(m.A) + ' ÷ ' + m.n + ' = ' + d3(m.h1000) + '… (계속 나누어떨어지지 않아요)'],
      ['반올림할 자리 보기', '소수 첫째 자리까지 → 소수 둘째 자리 숫자 ' + m.hd + ' → ' + (m.hd >= 5 ? '5 이상이니까 올림!' : '4 이하니까 버림!')],
      ['반올림한 몫', d3(m.h1000) + '… → ' + d1(m.rounded)]
    ], '', '반올림은 <b>구하려는 자리 바로 아래 자리</b> 숫자만 봐요.', '소수 둘째 자리 ' + m.hd + (m.hd >= 5 ? '은 올림' : '은 버림') + ' → ' + d1(m.rounded), d1(m.rounded));
  };
  S62_EASY.y2_compareDiv = function (q, m) {
    return ezPack62([
      ['㉠의 몫', d1(m.A1) + ' ÷ ' + d1(m.D1) + ' → ×10 → ' + m.A1 + ' ÷ ' + m.D1 + ' = ' + m.k1],
      ['㉡의 몫', d1(m.A2) + ' ÷ ' + d1(m.D2) + ' → ×10 → ' + m.A2 + ' ÷ ' + m.D2 + ' = ' + m.k2],
      ['비교', m.k1 + '과 ' + m.k2 + ' 중 ' + (m.leftBig ? '㉠' : '㉡') + '이 더 커요!']
    ], '', '두 수에 똑같이 ×10 해서 자연수 나눗셈으로 바꾼 뒤 몫을 비교해요.', '나누어지는 수가 크다고 몫이 큰 게 아니에요!', (m.leftBig ? '㉠' : '㉡') + ' (' + (m.leftBig ? m.k1 : m.k2) + ')');
  };
  S62_EASY.y2_deepFindDividend = function (q, m) {
    return ezPack62([
      ['검산식', '(나누는 수) × (몫) + (나머지) = (나누어지는 수)'],
      ['계산', d1(m.D) + ' × ' + m.q + ' = ' + d1(m.q * m.D) + ' → ' + d1(m.q * m.D) + ' + ' + d1(m.rem) + ' = ' + d1(m.A)],
      ['확인', d1(m.A) + ' ÷ ' + d1(m.D) + ' = ' + m.q + ' ··· ' + d1(m.rem) + ' ✓']
    ], '', '나누어지는 수 = <b>나누는 수 × 몫 + 나머지</b>!', '나머지 ' + d1(m.rem) + '을 더하는 것을 잊지 마세요!', d1(m.A));
  };
  S62_EASY.y2_deepRoundHundredths = function (q, m) {
    return ezPack62([
      ['실제로 나눠 보기', d1(m.A) + ' ÷ ' + m.n + ' = ' + d3(m.h1000) + '…'],
      ['반올림할 자리 보기', '소수 둘째 자리까지 → 소수 셋째 자리 숫자 ' + m.td + ' → ' + (m.td >= 5 ? '5 이상이니까 올림!' : '4 이하니까 버림!')],
      ['반올림한 몫', d3(m.h1000) + '… → ' + d2(m.rounded)]
    ], '', '소수 둘째 자리까지 반올림할 때는 <b>소수 셋째 자리</b> 숫자만 봐요!', '소수 첫째 자리까지 구하는 게 아니에요. 소수 셋째 자리 ' + m.td + '을 봐요!', d2(m.rounded));
  };
  S62_EASY.y2_deepBlankDividend = function (q, m) {
    return ezPack62([
      ['□는 무엇일까요?', '□ ÷ ' + d1(m.D) + ' = ' + d1(m.qT) + ' → □ = 몫 × 나누는 수'],
      ['소수 × 소수', d1(m.qT) + ' × ' + d1(m.D) + ' → ' + (m.qT * m.D) + ' ÷ 100 = ' + d2(m.A) + ' (소수점 아래 1+1=2칸)'],
      ['확인', d2(m.A) + ' ÷ ' + d1(m.D) + ' = ' + d1(m.qT) + ' ✓']
    ], '', '□ = <b>몫 × 나누는 수</b>! 소수 × 소수는 소수점 아래 자릿수를 세어 찍어요.', '몫을 나누는 수로 또 나누면 안 돼요. 곱해요!', d2(m.A));
  };
  S62_EASY.y2_deepMissingDivisor = function (q, m) {
    return ezPack62([
      ['□는 무엇일까요?', '□ = 나누어지는 수 ÷ 몫'],
      ['계산', d2(m.A) + ' ÷ ' + d1(m.qT) + ' → 둘 다 ×100 → ' + m.A + ' ÷ ' + (m.qT * 10) + ' = ' + d1(m.D)],
      ['확인', d2(m.A) + ' ÷ ' + d1(m.D) + ' = ' + d1(m.qT) + ' ✓']
    ], '', '□ = 나누어지는 수 ÷ 몫! 둘 다 소수점을 옮겨 자연수로 계산해요.', '소수점을 옮길 때 한쪽만 옮기면 안 돼요!', d1(m.D));
  };
  S62_EASY.y2_deepTwoStep = function (q, m) {
    return ezPack62([
      ['왼쪽 나눗셈부터', d1(m.A) + ' ÷ ' + d1(m.B) + ' → ×10 → ' + m.A + ' ÷ ' + m.B + ' = ' + d1(m.s1t)],
      ['이어서 ÷ ' + d1(m.C), d1(m.s1t) + ' ÷ ' + d1(m.C) + ' → ×10 → ' + m.s1t + ' ÷ ' + m.C + ' = ' + m.k],
      ['확인', '각각 (소수)÷(소수)를 자연수 나눗셈으로 바꿔 왼쪽부터 차례로!']
    ], '', '나눗셈만 있으면 <b>왼쪽부터 차례대로</b> 계산해요.', d1(m.B) + ' ÷ ' + d1(m.C) + '를 먼저 하면 답이 달라져요!', String(m.k));
  };

  /* ============================================================
     6-2 쉬운 풀이 — 3단원 공간과 입체 (쌓기나무)
     ============================================================ */
  function ezHList62(H) { var out = []; for (var j = 0; j < H.length; j++) for (var i = 0; i < H[j].length; i++) out.push(H[j][i]); return out; }
  S62_EASY.y3_totalCubes = function (q, m) {
    return ezPack62([
      ['기둥마다 높이 세기', '위에서 본 자리마다 쌓인 높이는 ' + m.hs.join(', ') + ' → 이 수가 각 기둥의 쌓기나무 수예요.'],
      ['모두 더하기', m.hs.join(' + ') + ' = ' + m.ans + '개'],
      ['확인', '바닥(기둥)이 ' + m.hs.length + '개, 높이를 모두 더하면 ' + m.ans + '개!']
    ], q.vis, '쌓기나무 전체 개수 = <b>기둥마다 높이를 모두 더한 것</b>.', '바닥의 칸 수(' + m.hs.length + '개)만 세면 안 돼요! 높이까지 더해요.', m.ans + '개');
  };
  S62_EASY.y3_topCount = function (q, m) {
    return ezPack62([
      ['위에서 보면?', '위에서 보면 각 기둥의 <b>가장 위</b> 쌓기나무 윗면만 1칸씩 보여요.'],
      ['기둥의 수 세기', '쌓기나무가 놓인 기둥이 모두 ' + m.ans + '개 → 위에서 본 모양은 ' + m.ans + '칸!'],
      ['확인', '위에서 본 모양의 칸 수 = 바닥에 놓인 쌓기나무(기둥) 수']
    ], q.vis, '위에서 본 모양의 칸 수 = <b>기둥의 수</b>예요. 높이는 보이지 않아요.', '쌓기나무 전체 개수와 헷갈리지 마세요. 기둥 ' + m.ans + '개 = ' + m.ans + '칸!', m.ans + '칸');
  };
  S62_EASY.y3_layerCount = function (q, m) {
    var all = ezHList62(m.H);
    return ezPack62([
      ['1층(바닥)은 몇 개?', '기둥이 ' + m.H.length * m.H[0].length + '칸 중 쌓기나무가 놓인 기둥이 ' + all.length + '개 → 1층에 ' + all.length + '개'],
      [m.layer + '층은 어디에?', '높이가 ' + m.layer + '층 이상인 기둥에만 ' + m.layer + '층 쌓기나무가 있어요. 기둥 높이: ' + all.join(', ') + ' → ' + m.ans + '개'],
      ['확인', '높이 ' + m.layer + '층 이상인 기둥을 세면 ' + m.ans + '개!']
    ], q.vis, m.layer + '층에 놓인 쌓기나무 = <b>높이가 ' + m.layer + '층 이상인 기둥의 수</b>!', '1층(바닥)이나 전체 개수와 헷갈리지 마세요.', m.ans + '개');
  };
  S62_EASY.y3_tallest = function (q, m) {
    var all = ezHList62(m.H);
    return ezPack62([
      ['기둥 높이 보기', '기둥들의 높이: ' + all.join(', ')],
      ['가장 높은 기둥 찾기', '가장 큰 수는 ' + m.ans + ' → 가장 높이 쌓인 곳은 ' + m.ans + '층!'],
      ['확인', '높이 ' + m.ans + '층인 기둥이 있고, 그보다 높은 곳은 없어요.']
    ], q.vis, '가장 높이 쌓인 곳 = <b>층수가 가장 많은 기둥의 층수</b>!', '전체 개수(' + all.reduce(function (a, b) { return a + b; }, 0) + '개)와 헷갈리지 마세요.', m.ans + '층');
  };
  S62_EASY.y3_frontCount = function (q, m) {
    return ezPack62([
      ['앞에서 보면?', '앞에서 보면 <b>열마다 가장 높은 층</b>만 보여요(뒤에 가려진 낮은 층은 안 보여요).'],
      ['열마다 가장 높은 층', '왼쪽 열부터 ' + m.cols.join(', ') + ' → ' + m.cols.join(' + ') + ' = ' + m.ans + '칸'],
      ['확인', '앞에서 본 모양의 칸 수 = 열마다 가장 높은 층의 합!']
    ], q.vis, '앞에서 본 모양의 칸 수 = <b>열마다 가장 높은 층을 더한 것</b>.', '뒤쪽에 가려진 쌓기나무까지 세면 안 돼요!', m.ans + '칸');
  };
  S62_EASY.y3_sideCount = function (q, m) {
    return ezPack62([
      ['옆에서 보면?', '옆에서 보면 <b>줄마다 가장 높은 층</b>만 보여요(가려진 낮은 층은 안 보여요).'],
      ['줄마다 가장 높은 층', '줄마다 ' + m.cols.join(', ') + ' → ' + m.cols.join(' + ') + ' = ' + m.ans + '칸'],
      ['확인', '옆에서 본 모양의 칸 수 = 줄마다 가장 높은 층의 합!']
    ], q.vis, '옆에서 본 모양의 칸 수 = <b>줄마다 가장 높은 층을 더한 것</b>.', '앞에서 본 모양과 헷갈리지 마세요. 옆은 줄마다 가장 높은 층!', m.ans + '칸');
  };
  S62_EASY.y3_topNumTotal = function (q, m) {
    return ezPack62([
      ['숫자표 읽기', '위에서 본 칸의 숫자는 그 자리에 쌓인 쌓기나무의 개수(높이)예요: ' + m.hs.join(', ')],
      ['모두 더하기', m.hs.join(' + ') + ' = ' + m.ans + '개'],
      ['확인', '숫자가 쓰인 칸은 ' + m.hs.length + '칸, 숫자를 모두 더하면 ' + m.ans + '개!']
    ], q.vis, '위에서 본 숫자표의 숫자를 <b>모두 더하면</b> 쌓기나무 전체 개수!', '숫자가 쓰인 칸의 수만 세면 안 돼요. 숫자를 더해요!', m.ans + '개');
  };
  S62_EASY.y3_topNumFront = function (q, m) {
    return ezPack62([
      ['앞에서 보면?', '앞에서 보면 <b>열마다 가장 높은 숫자</b>만 보여요(뒤에 가려진 낮은 곳은 안 보여요).'],
      ['열마다 가장 큰 숫자', '왼쪽 열부터 ' + m.cols.join(', ') + ' → ' + m.cols.join(' + ') + ' = ' + m.ans + '칸'],
      ['확인', '숫자를 모두 더하면 전체 개수지만, 앞에서 본 모양은 열마다 가장 큰 숫자만 세요!']
    ], q.vis, '숫자표에서 <b>열마다 가장 큰 숫자</b>를 더하면 앞에서 본 모양의 칸 수!', '모든 숫자를 더하면 전체 개수가 돼요. 열마다 가장 큰 숫자만!', m.ans + '칸');
  };
  S62_EASY.y3_topNumSide = function (q, m) {
    return ezPack62([
      ['옆에서 보면?', '옆에서 보면 <b>줄마다 가장 높은 숫자</b>만 보여요(가려진 낮은 곳은 안 보여요).'],
      ['줄마다 가장 큰 숫자', '줄마다 ' + m.cols.join(', ') + ' → ' + m.cols.join(' + ') + ' = ' + m.ans + '칸'],
      ['확인', '옆에서 본 모양은 줄마다 가장 큰 숫자만 세요!']
    ], q.vis, '숫자표에서 <b>줄마다 가장 큰 숫자</b>를 더하면 옆에서 본 모양의 칸 수!', '모든 숫자를 더하면 전체 개수예요. 줄마다 가장 큰 숫자만!', m.ans + '칸');
  };
  S62_EASY.y3_viewCompare = function (q, m) {
    var big = m.frontBig ? '앞에서 본 모양' : '옆에서 본 모양';
    return ezPack62([
      ['앞에서 본 모양의 칸 수', '열마다 가장 높은 층을 더하면 ' + m.fc + '칸'],
      ['옆에서 본 모양의 칸 수', '줄마다 가장 높은 층을 더하면 ' + m.sc + '칸'],
      ['비교', m.fc + '칸과 ' + m.sc + '칸 중 <b>' + big + '</b>이 더 많아요!']
    ], q.vis, '앞 = 열마다 가장 높은 층의 합, 옆 = 줄마다 가장 높은 층의 합!', '전체 개수나 위에서 본 칸 수와 비교하지 마세요!', big + ' (' + Math.max(m.fc, m.sc) + '칸)');
  };
  S62_EASY.y3_layerSum = function (q, m) {
    return ezPack62([
      ['층별로 세기', '1층에 바닥 전체, 2층은 높이 2층 이상인 기둥 ' + m.c2 + '개, 3층은 높이 3층인 기둥 ' + m.c3 + '개'],
      ['2층 + 3층', m.c2 + ' + ' + m.c3 + ' = ' + m.ans + '개'],
      ['확인', '1층은 빼고 2층과 3층만 더해요!']
    ], q.vis, '2층·3층에 놓인 쌓기나무 = 높이가 2층 이상인 기둥에서 각각 세어요.', '1층을 더하면 안 돼요. 문제는 2층과 3층의 합!', m.ans + '개');
  };
  S62_EASY.y3_topNumDiff = function (q, m) {
    return ezPack62([
      ['가장 높은 곳 / 가장 낮은 곳', '숫자표에서 가장 큰 숫자는 ' + m.mx + ', 가장 작은 숫자는 ' + m.mn + '이에요.'],
      ['차 구하기', m.mx + ' − ' + m.mn + ' = ' + m.ans + '층 차이'],
      ['확인', '가장 큰 수에서 가장 작은 수를 빼면 돼요!']
    ], q.vis, '가장 높은 곳과 가장 낮은 곳의 차이 = <b>가장 큰 수 − 가장 작은 수</b>!', '가장 큰 숫자만 답으로 쓰면 안 돼요. 차를 구해요!', m.ans + '층');
  };
  S62_EASY.y3_deepExtraAbove = function (q, m) {
    return ezPack62([
      ['위에서 본 칸 수 = 바닥의 개수', '위에서 본 칸마다 기둥이 하나씩 → 1층(바닥)에는 ' + m.k + '개가 놓여 있어요.'],
      ['2층 이상에 놓인 쌓기나무', '전체 ' + m.T + '개 − 바닥 ' + m.k + '개 = ' + m.extra + '개'],
      ['확인', '바닥 ' + m.k + '개 + 2층 이상 ' + m.extra + '개 = ' + m.T + '개 ✓']
    ], q.vis, '위에서 본 모양의 칸 수 = 1층에 놓인 개수! 그래서 2층 이상 = <b>전체 − 위에서 본 칸 수</b>!', '위에서 본 칸 수는 전체 높이가 아니라 바닥(1층)의 개수예요.', m.extra + '개');
  };
  S62_EASY.y3_deepAddToCube = function (q, m) {
    return ezPack62([
      ['만들 정육면체의 쌓기나무 수', '3 × 3 × 3 = ' + m.full + '개'],
      ['지금 쌓은 개수', '기둥들의 높이를 더하면 ' + m.total + '개'],
      ['더 필요한 개수', m.full + ' − ' + m.total + ' = ' + m.ans + '개']
    ], q.vis, '더 필요한 개수 = <b>만들 정육면체 전체 − 지금 쌓은 개수</b>!', '정육면체 전체는 3×3×3 = 27개! 빼는 것을 잊지 마세요.', m.ans + '개');
  };
  S62_EASY.y3_deepViewsSum = function (q, m) {
    return ezPack62([
      ['위에서 본 모양', '기둥 수 = ' + m.t + '칸'],
      ['앞에서 본 모양 / 옆에서 본 모양', '앞 ' + m.f + '칸 (열마다 가장 높은 층의 합), 옆 ' + m.s + '칸 (줄마다 가장 높은 층의 합)'],
      ['모두 더하기', m.t + ' + ' + m.f + ' + ' + m.s + ' = ' + m.ans + '칸']
    ], q.vis, '위 = 기둥 수, 앞 = 열마다 가장 높은 층의 합, 옆 = 줄마다 가장 높은 층의 합! 세 값을 더해요.', '쌓기나무 전체 개수를 더하는 게 아니에요!', m.ans + '칸');
  };
  S62_EASY.y3_deepHiddenCount = function (q, m) {
    return ezPack62([
      ['어떻게 가려지나요?', '어떤 쌓기나무가 세 방향에서 모두 안 보이려면 <b>위에도, 앞에도, 옆에도</b> 다른 쌓기나무가 있어야 해요.'],
      ['가려진 곳 찾기', '이 입체도형에서 그렇게 가려진 쌓기나무는 ' + m.hid + '개예요.'],
      ['확인', '전체 ' + ezHList62(m.H).reduce(function (a, b) { return a + b; }, 0) + '개 중 세 방향에서 모두 가려진 것은 ' + m.hid + '개!']
    ], q.vis, '세 방향(위·앞·옆)에서 모두 보이지 않으려면 위·앞·옆 세 면이 모두 막혀 있어야 해요.', '위에서만 안 보이는 것으로 세면 안 돼요!', m.hid + '개');
  };
  S62_EASY.y3_deepMaxHeight = function (q, m) {
    return ezPack62([
      ['바닥에 반드시 놓이는 개수', '위에서 본 칸마다 1개씩은 꼭 있어야 해요 → 1층에 ' + m.k + '개'],
      ['남는 쌓기나무', m.T + ' − ' + m.k + ' = ' + m.extra + '개를 한 기둥 위에 모두 올리면 가장 높아져요.'],
      ['가장 높은 기둥', '1층 1개 + 올린 ' + m.extra + '개 = ' + m.ans + '층']
    ], q.vis, '가장 높게 쌓으려면 남는 쌓기나무를 <b>한 곳에 몰아서</b> 쌓아요: 1 + (' + m.T + ' − ' + m.k + ') = ' + m.ans + '층', '' + m.extra + '개를 올렸다고 ' + m.extra + '층이 아니에요. 1층이 이미 있어서 1 + ' + m.extra + ' = ' + m.ans + '층!', m.ans + '층');
  };

  /* ============================================================
     6-2 쉬운 풀이 (EaglesEasy 확장) — 4~6단원 (v5.10.1)
     S62_EASY[kind] = function (q, m) → ezPack62(...)
     ============================================================ */

  /* ---------- UNIT 4 : 비례식과 비례배분 ---------- */
  S62_EASY.y4_ratioScaleEasy = function (q, m) {
    return ezPack62([
      ['전항에 ' + m.k + ' 곱하기', m.a + ' × ' + m.k + ' = ' + m.A],
      ['후항에 ' + m.k + ' 곱하기', m.b + ' × ' + m.k + ' = ' + m.B],
      ['새로운 비', m.a + ' : ' + m.b + ' → ' + m.A + ' : ' + m.B + ' (두 항에 같은 수를 곱했어요!)']
    ], ezBar62(m.a, m.a + m.b, m.a + ' : ' + m.b), '전항과 후항에 같은 수를 곱하면 비율은 그대로예요.', '더하기가 아니라 곱하기!', q.ansHtml);
  };
  S62_EASY.y4_termNames = function (q, m) {
    return ezPack62([
      ['전항', '‘:’ 앞에 있는 항 → ' + m.a],
      ['후항', '‘:’ 뒤에 있는 항 → ' + m.b]
    ], '', '‘전’은 앞, ‘후’는 뒤! ' + m.a + ' : ' + m.b + '에서 전항은 ' + m.a + ', 후항은 ' + m.b, '앞뒤를 바꾸지 마세요!', q.ansHtml);
  };
  S62_EASY.y4_simplifyDecEasy = function (q, m) {
    return ezPack62([
      ['두 항에 10 곱하기', m.aS + ' × 10 = ' + m.a + ', ' + m.bS + ' × 10 = ' + m.b],
      ['간단한 자연수의 비', m.a + ' : ' + m.b + ' (더 이상 나눌 수 없어요!)']
    ], '', '소수 한 자리 수의 비는 두 항에 똑같이 10을 곱해요.', '‘.’만 떼면 안 돼요. 두 항에 10을 곱해요!', q.ansHtml);
  };
  S62_EASY.y4_simplifyFracEasy = function (q, m) {
    return ezPack62([
      ['통분하기', '분모를 ' + m.L + '로: ' + fracHTML(m.n1, m.L, 'sm') + ' : ' + fracHTML(m.n2, m.L, 'sm')],
      ['두 항에 ' + m.L + ' 곱하기', m.n1 + ' : ' + m.n2],
      ['약분하기', m.g > 1 ? '두 항을 ' + m.g + '으로 나누기 → ' + m.sa + ' : ' + m.sb : '더 나눌 수 없어요 → ' + m.sa + ' : ' + m.sb]
    ], '', '분수의 비는 통분 → 분모 곱하기 → 약분 순서로!', '분자만 그대로 ' + m.a + ' : ' + m.c + '로 쓰면 안 돼요!', q.ansHtml);
  };
  S62_EASY.y4_propRead = function (q, m) {
    return ezPack62([
      ['‘:’는 ‘대’라고 읽어요', m.a + ' : ' + m.b + ' → ' + m.a + ' 대 ' + m.b],
      ['‘=’는 ‘와 같다’', m.a + ' 대 ' + m.b + '는 ' + m.c + ' 대 ' + m.d + '와 같다']
    ], '', '비례식은 두 비가 같다는 뜻이에요.', '‘:’를 ÷로 읽지 않아요!', q.ansHtml);
  };
  S62_EASY.y4_outerInnerNames = function (q, m) {
    return ezPack62([
      ['네 항 나란히', m.a + ' : ' + m.b + ' = ' + m.c + ' : ' + m.d],
      [m.outer ? '외항 = 양 끝' : '내항 = 가운데', m.outer ? '맨 앞 ' + m.a + '과 맨 뒤 ' + m.d : '가운데 ' + m.b + '와 ' + m.c]
    ], '', m.outer ? '외항은 양 끝(바깥쪽) 두 항!' : '내항은 가운데(안쪽) 두 항!', '외항과 내항을 바꿔 쓰지 마세요!', q.ansHtml);
  };
  S62_EASY.y4_propTrue = function (q, m) {
    return ezPack62([
      ['외항의 곱과 내항의 곱 비교', m.a + ' × ' + m.B + ' = ' + (m.a * m.B) + ', ' + m.b + ' × ' + m.A + ' = ' + (m.b * m.A) + ' → 같아요 ✓'],
      ['왜 같은가', m.A + ' : ' + m.B + '는 ' + m.a + ' : ' + m.b + '에 ' + m.k + '을 곱한 비!']
    ], '', '두 비의 비율이 같으면 비례식이 돼요.', '더한(＋) 비는 비율이 달라져요. 곱해야 같아요!', q.ansHtml);
  };
  S62_EASY.y4_outerProduct = function (q, m) {
    return ezPack62([
      ['외항 찾기', '양 끝의 두 항 → ' + m.a + '과 ' + m.d],
      ['외항의 곱', m.a + ' × ' + m.d + ' = ' + m.ans],
      ['내항의 곱과 비교', m.b + ' × ' + m.c + ' = ' + (m.b * m.c) + ' → 같아요 ✓']
    ], '', '비례식에서 외항의 곱 = 내항의 곱!', '이웃한 두 항이 아니라 양 끝 두 항을 곱해요!', q.ansHtml);
  };
  S62_EASY.y4_findBlankFourth = function (q, m) {
    return ezPack62([
      ['외항의 곱 = 내항의 곱', m.a + ' × □ = ' + m.b + ' × ' + m.c],
      ['내항의 곱', m.b + ' × ' + m.c + ' = ' + (m.b * m.c)],
      ['□ 구하기', '□ = ' + (m.b * m.c) + ' ÷ ' + m.a + ' = ' + m.d]
    ], '', '모르는 항은 곱을 나눠서 구해요.', m.c + ' : □는 ' + m.a + ' : ' + m.b + '에 ' + m.k + '을 곱한 비예요.', q.ansHtml);
  };
  S62_EASY.y4_findBlankFirst = function (q, m) {
    return ezPack62([
      ['외항의 곱 = 내항의 곱', '□ × ' + m.d + ' = ' + m.b + ' × ' + m.c],
      ['내항의 곱', m.b + ' × ' + m.c + ' = ' + (m.b * m.c)],
      ['□ 구하기', '□ = ' + (m.b * m.c) + ' ÷ ' + m.d + ' = ' + m.a]
    ], '', '□가 양 끝(외항)에 있어도 같은 방법!', m.d + '로 나눠요(곱하지 않아요).', q.ansHtml);
  };
  S62_EASY.y4_findBlankInner = function (q, m) {
    return ezPack62([
      ['외항의 곱 = 내항의 곱', m.a + ' × ' + m.d + ' = □ × ' + m.c],
      ['외항의 곱', m.a + ' × ' + m.d + ' = ' + (m.a * m.d)],
      ['□ 구하기', '□ = ' + (m.a * m.d) + ' ÷ ' + m.c + ' = ' + m.b]
    ], '', '모르는 항이 가운데(내항)에 있어도 외항의 곱 = 내항의 곱!', m.c + '로 나눠요.', q.ansHtml);
  };
  S62_EASY.y4_decRatioHard = function (q, m) {
    return ezPack62([
      ['두 항에 ' + m.k + ' 곱하기', m.aS + ' × ' + m.k + ' = ' + m.n1 + ', ' + m.bS + ' × ' + m.k + ' = ' + m.n2],
      ['최대공약수로 나누기', m.n1 + ', ' + m.n2 + '의 최대공약수 ' + m.g + ' → ' + m.sa + ' : ' + m.sb]
    ], '', '소수의 비 → ×10(또는 ×100) → 약분!', '두 항을 똑같이 곱해야 해요.', q.ansHtml);
  };
  S62_EASY.y4_fracRatioHard = function (q, m) {
    return ezPack62([
      ['통분하기 (분모 ' + m.L + ')', fracHTML(m.n1, m.L, 'sm') + ' : ' + fracHTML(m.n2, m.L, 'sm')],
      ['두 항에 ' + m.L + ' 곱하기', m.n1 + ' : ' + m.n2],
      ['최대공약수 ' + m.g + '으로 나누기', m.n1 + ' ÷ ' + m.g + ' = ' + m.sa + ', ' + m.n2 + ' ÷ ' + m.g + ' = ' + m.sb + ' → ' + m.sa + ' : ' + m.sb]
    ], '', '통분 → 분모 곱하기 → 약분!', '분모의 최소공배수 ' + m.L + '로 통분해요.', q.ansHtml);
  };
  S62_EASY.y4_ratioEquiv = function (q, m) {
    return ezPack62([
      [m.A + ' : ' + m.B + ' 간단히', m.A + ' ÷ ' + m.k + ' = ' + m.a + ', ' + m.B + ' ÷ ' + m.k + ' = ' + m.b + ' → ' + m.a + ' : ' + m.b],
      ['같은 수 곱하기', m.a + ' × ' + m.m + ' : ' + m.b + ' × ' + m.m + ' = ' + (m.a * m.m) + ' : ' + (m.b * m.m)]
    ], '', '앞뒤에 같은 수를 곱하거나 나누면 비율이 그대로!', '같은 수를 더하면 비율이 달라져요.', q.ansHtml);
  };
  S62_EASY.y4_simplifyRatioNum = function (q, m) {
    return ezPack62([
      ['최대공약수', m.A + '와 ' + m.B + '의 최대공약수 ' + m.g],
      ['두 항을 나누기', m.A + ' ÷ ' + m.g + ' = ' + m.a + ', ' + m.B + ' ÷ ' + m.g + ' = ' + m.b + ' → ' + m.a + ' : ' + m.b]
    ], '', '가장 간단한 자연수의 비 = 최대공약수로 나눈 비!', '한쪽 항만 나누면 비율이 달라져요.', q.ansHtml);
  };
  S62_EASY.y4_ratioBlankScale = function (q, m) {
    return ezPack62([
      ['전항이 몇 배?', m.a + ' → ' + m.A + ' : ' + m.k + '배'],
      ['후항도 같은 배', m.b + ' × ' + m.k + ' = ' + m.B],
      ['확인', m.a + ' : ' + m.b + ' = ' + m.A + ' : ' + m.B + ' ✓']
    ], '', '전항이 ' + m.k + '배가 되면 후항도 ' + m.k + '배!', '더하기가 아니라 곱하기예요.', q.ansHtml);
  };
  S62_EASY.y4_bibunMok = function (q, m) {
    return ezPack62([
      ['전체는 모두 몇 몫?', m.a + ' + ' + m.b + ' = ' + m.sum + '몫'],
      ['한 몫 구하기', m.T + ' ÷ ' + m.sum + ' = ' + m.u + '개'],
      ['두 몫 확인', (m.a * m.u) + ' + ' + (m.b * m.u) + ' = ' + m.T + ' ✓']
    ], ezBar62(m.a, m.sum, m.a + ' : ' + m.b + ' (전체 ' + m.sum + '몫)'), '전체 ÷ (몫의 합) = 한 몫!', '전체를 ' + m.a + '나 ' + m.b + '로 나누지 말고 ' + m.sum + '으로 나눠요!', q.ansHtml);
  };
  S62_EASY.y4_bibunBig = function (q, m) {
    return ezPack62([
      ['전체는 모두 몇 몫?', m.a + ' + ' + m.b + ' = ' + m.sum + '몫'],
      ['한 몫', m.T + ' ÷ ' + m.sum + ' = ' + m.u + '개'],
      ['더 큰 쪽(' + m.b + '몫)', m.u + ' × ' + m.b + ' = ' + m.big + '개']
    ], ezBar62(m.a, m.sum, m.a + ' : ' + m.b), '더 큰 쪽은 ' + m.b + '몫!', '작은 쪽(' + m.sm + '개)과 바꾸지 마세요.', q.ansHtml);
  };
  S62_EASY.y4_bibunDiff = function (q, m) {
    return ezPack62([
      ['한 몫', m.T + ' ÷ ' + m.sum + ' = ' + m.u + '개'],
      ['두 양', m.a + '몫 ' + (m.a * m.u) + '개, ' + m.b + '몫 ' + (m.b * m.u) + '개'],
      ['차이', (m.b * m.u) + ' − ' + (m.a * m.u) + ' = ' + m.diff + '개']
    ], '', '두 양의 차이 = (몫의 차이 ' + (m.b - m.a) + ') × 한 몫!', '합(' + m.T + '개)이 아니라 차를 물어봐요!', q.ansHtml);
  };
  S62_EASY.y4_propWhy = function (q, m) {
    return ezPack62([
      ['두 번째 비는 첫 비의 ' + m.k + '배', m.c + ' : ' + m.d + ' = (' + m.a + ' × ' + m.k + ') : (' + m.b + ' × ' + m.k + ')'],
      ['외항의 곱', m.a + ' × ' + m.d + ' = ' + (m.a * m.d)],
      ['내항의 곱', m.b + ' × ' + m.c + ' = ' + (m.b * m.c) + ' → 곱하는 수가 똑같아요!']
    ], '', m.a + ' × (' + m.b + '×' + m.k + ') = (' + m.a + '×' + m.k + ') × ' + m.b, '우연이 아니라 곱한 세 수가 같아서예요.', q.ansHtml);
  };
  S62_EASY.y4_propWrongOne = function (q, m) {
    return ezPack62([
      ['외항의 곱과 내항의 곱 비교', m.wT + ' → 외항의 곱과 내항의 곱이 달라요 ✗'],
      ['나머지 셋은?', m.t1 + ' / ' + m.t2 + ' / ' + m.t3 + ' → 모두 외항의 곱 = 내항의 곱 ✓']
    ], '', '비례식인지 보려면 외항의 곱 = 내항의 곱인지 확인해요.', '‘비례식이 아닌 것’을 고르는 문제예요.', q.ansHtml);
  };
  S62_EASY.y4_bibunOther = function (q, m) {
    return ezPack62([
      ['한 몫 구하기', m.sm + ' ÷ ' + m.a + ' = ' + m.u + '개'],
      ['다른 쪽(' + m.b + '몫)', m.u + ' × ' + m.b + ' = ' + m.big + '개'],
      ['확인', m.sm + ' : ' + m.big + ' = ' + m.a + ' : ' + m.b + ' ✓']
    ], '', '한 몫의 크기를 먼저 구해요.', '전체가 없으니 ' + m.sm + ' ÷ ' + m.a + '부터!', q.ansHtml);
  };
  S62_EASY.y4_propCheckHow = function (q, m) {
    return ezPack62([
      ['외항의 곱', m.a + ' × ' + m.d + ' = ' + (m.a * m.d)],
      ['내항의 곱', m.b + ' × ' + m.c + ' = ' + (m.b * m.c)],
      ['비교', '두 곱이 같으면 비례식이 옳아요 ✓']
    ], '', '비례식 확인 = 외항의 곱과 내항의 곱 비교!', '이웃한 두 항끼리 곱하지 않아요.', q.ansHtml);
  };
  S62_EASY.y4_propMix = function (q, m) {
    return ezPack62([
      [m.A1 + ' : □ — 전항이 ' + m.k1 + '배', '□ = ' + m.b + ' × ' + m.k1 + ' = ' + m.B1],
      [m.A2 + ' : △ — 전항이 ' + m.k2 + '배', '△ = ' + m.b + ' × ' + m.k2 + ' = ' + m.B2],
      ['완성', m.A1 + ' : ' + m.B1 + ' = ' + m.A2 + ' : ' + m.B2]
    ], '', '전항이 몇 배가 되면 후항도 같은 배!', '더하기가 아니라 곱하기예요.', q.ansHtml);
  };
  S62_EASY.y4_storyBalls = function (q, m) {
    return ezPack62([
      ['전체는 모두 몇 몫?', m.a + ' + ' + m.b + ' = ' + m.sum + '몫'],
      ['한 몫', m.T + ' ÷ ' + m.sum + ' = ' + m.u + '개'],
      ['파란 상자(' + m.b + '몫)', m.u + ' × ' + m.b + ' = ' + m.big + '개']
    ], ezBar62(m.a, m.sum, m.a + ' : ' + m.b), '비례배분: 한 몫 × 구하는 몫!', '빨간 상자(' + m.sm + '개)와 바꾸지 마세요.', q.ansHtml);
  };
  S62_EASY.y4_storyJuice = function (q, m) {
    return ezPack62([
      ['mL로 바꾸기', d2(m.totalMl / 10) + ' L = ' + comma(m.totalMl) + ' mL'],
      ['한 몫', comma(m.totalMl) + ' ÷ ' + m.sum + ' = ' + comma(m.u * 100) + ' mL'],
      ['적게 담는 병(' + m.a + '몫)', comma(m.u * 100) + ' × ' + m.a + ' = ' + comma(m.sm) + ' mL = ' + m.ansS + ' L']
    ], '', 'L는 mL로 바꿔 계산한 뒤 다시 L로!', '적게 담는 병은 ' + m.a + '몫이에요.', q.ansHtml);
  };
  S62_EASY.y4_storySalt = function (q, m) {
    return ezPack62([
      ['전체는 모두 몇 몫?', m.a + ' + ' + m.b + ' = ' + m.sum + '몫'],
      ['한 몫의 무게', m.total + ' ÷ ' + m.sum + ' = ' + m.u + ' g'],
      ['소금(' + m.a + '몫)', m.u + ' × ' + m.a + ' = ' + m.salt + ' g']
    ], '', '소금물 전체를 몫의 합으로 나눠 한 몫부터!', '물(' + m.water + ' g)이 아니라 소금!', q.ansHtml);
  };
  S62_EASY.y4_storyTeam = function (q, m) {
    return ezPack62([
      ['전체는 모두 몇 몫?', m.a + ' + ' + m.b + ' = ' + m.sum + '몫'],
      ['한 몫의 인원', m.T + ' ÷ ' + m.sum + ' = ' + m.u + '명'],
      ['타자(' + m.b + '몫)', m.u + ' × ' + m.b + ' = ' + m.bat + '명']
    ], ezBar62(m.a, m.sum, m.a + ' : ' + m.b), '한 몫의 인원을 구한 뒤 타자 몫만큼 곱해요.', '투수(' + m.pitch + '명)가 아니라 타자!', q.ansHtml);
  };

  /* ---------- UNIT 5 : 원의 둘레와 넓이 ---------- */
  S62_EASY.y5_circFromDiameter = function (q, m) {
    return ezPack62([
      ['원주 구하는 식', '원주 = 지름 × 3.14'],
      ['계산', m.D + ' × 3.14 = ' + m.C + ' cm']
    ], '', '원주는 지름의 약 3.14배예요.', '지름이 그대로 주어졌으니 바로 지름 × 3.14!', q.ansHtml);
  };
  S62_EASY.y5_circFromRadius = function (q, m) {
    return ezPack62([
      ['지름 구하기', m.r + ' × 2 = ' + m.d + ' cm'],
      ['원주 구하기', m.d + ' × 3.14 = ' + m.C + ' cm']
    ], '', '원주 = 지름 × 3.14! 반지름이 나오면 × 2부터!', '반지름에 3.14만 곱하면 절반밖에 안 돼요.', q.ansHtml);
  };
  S62_EASY.y5_diameterFromCirc = function (q, m) {
    return ezPack62([
      ['식 되돌리기', '지름 = 원주 ÷ 3.14'],
      ['계산', m.C + ' ÷ 3.14 = ' + m.d + ' cm'],
      ['확인', m.d + ' × 3.14 = ' + m.C + ' ✓']
    ], '', '원주 = 지름 × 3.14이므로 지름 = 원주 ÷ 3.14!', '곱하지 않고 나눠요.', q.ansHtml);
  };
  S62_EASY.y5_radiusFromCirc = function (q, m) {
    return ezPack62([
      ['지름 구하기', m.C + ' ÷ 3.14 = ' + m.d + ' cm'],
      ['반지름 구하기', m.d + ' ÷ 2 = ' + m.r + ' cm']
    ], '', '원주 ÷ 3.14 = 지름, 그 절반이 반지름!', '지름 ' + m.d + '에서 멈추지 말고 ÷ 2!', q.ansHtml);
  };
  S62_EASY.y5_piMeaning = function (q, m) {
    return ezPack62([
      ['원주율의 뜻', '원주 ÷ 지름'],
      ['값', '원주는 지름의 약 3.14배 → 원주율 ≈ 3.14']
    ], '', '원주율 = 원주 ÷ 지름 ≈ 3.14!', '반지름이 아니라 지름으로 나눠요.', q.ansHtml);
  };
  S62_EASY.y5_areaFromRadius = function (q, m) {
    return ezPack62([
      ['원의 넓이 식', '반지름 × 반지름 × 3.14'],
      ['계산', m.r + ' × ' + m.r + ' = ' + (m.r * m.r) + ' → × 3.14 = ' + m.A + ' cm²']
    ], '', '원의 넓이 = 반지름 × 반지름 × 3.14!', '원주가 아니라 넓이! 반지름을 두 번 곱해요.', q.ansHtml);
  };
  S62_EASY.y5_areaFromDiameter = function (q, m) {
    return ezPack62([
      ['반지름 구하기', m.d + ' ÷ 2 = ' + m.r + ' cm'],
      ['원의 넓이', m.r + ' × ' + m.r + ' × 3.14 = ' + m.A + ' cm²']
    ], '', '지름이 나오면 먼저 ÷ 2 해서 반지름부터!', '지름을 반지름처럼 제곱하지 마세요.', q.ansHtml);
  };
  S62_EASY.y5_piMultiple = function (q, m) {
    return ezPack62([
      ['원주와 지름의 관계', '원주 ÷ 지름 = 원주율'],
      ['값', '약 3.14배 → 원주 = 지름 × 3.14']
    ], '', '원주는 지름의 약 3.14배!', '반지름과 비교하면 약 6.28배예요.', q.ansHtml);
  };
  S62_EASY.y5_areaApprox = function (q, m) {
    return ezPack62([
      ['원 안 정사각형', '대각선 ' + (2 * m.r) + ' → ' + m.inner + ' cm²'],
      ['원 밖 정사각형', '한 변 ' + (2 * m.r) + ' → ' + m.outer + ' cm²'],
      ['원은 그 사이', m.inner + ' < 원의 넓이 < ' + m.outer + ' → 실제 ' + m.area + ' cm²']
    ], '', '원은 안쪽 정사각형보다 크고 바깥쪽 정사각형보다 작아요.', '안쪽·바깥쪽 정사각형을 바꿔 쓰지 마세요.', q.ansHtml);
  };
  S62_EASY.y5_semiArea = function (q, m) {
    return ezPack62([
      ['원 전체의 넓이', m.r + ' × ' + m.r + ' × 3.14 = ' + m.full + ' cm²'],
      ['반원은 절반', m.full + ' ÷ 2 = ' + m.A + ' cm²']
    ], '', '반원은 원 전체의 절반!', '원 전체를 그대로 쓰지 말고 ÷ 2!', q.ansHtml);
  };
  S62_EASY.y5_quarterArea = function (q, m) {
    return ezPack62([
      ['원 전체의 넓이', m.r + ' × ' + m.r + ' × 3.14 = ' + m.full + ' cm²'],
      ['사분원은 4분의 1', m.full + ' ÷ 4 = ' + m.A + ' cm²']
    ], '', '사분원은 원 전체의 4분의 1!', '반원(÷2)이 아니라 ÷4!', q.ansHtml);
  };
  S62_EASY.y5_donutArea = function (q, m) {
    return ezPack62([
      ['큰 원의 넓이', m.R + ' × ' + m.R + ' × 3.14 = ' + (Math.round(m.R * m.R * 314) / 100) + ' cm²'],
      ['작은 원의 넓이', m.r + ' × ' + m.r + ' × 3.14 = ' + (Math.round(m.r * m.r * 314) / 100) + ' cm²'],
      ['큰 원 − 작은 원', '(' + (m.R * m.R) + ' − ' + (m.r * m.r) + ') × 3.14 = ' + m.A + ' cm²']
    ], '', '도넛 넓이 = 큰 원 − 구멍(작은 원)!', '반지름의 차를 제곱하지 말고 제곱의 차!', q.ansHtml);
  };
  S62_EASY.y5_areaFromDiameterBig = function (q, m) {
    return ezPack62([
      ['반지름 구하기', m.d + ' ÷ 2 = ' + m.r + ' cm'],
      ['원의 넓이', m.r + ' × ' + m.r + ' × 3.14 = ' + m.A + ' cm²']
    ], '', '지름 → 반지름(÷2) → 반지름 × 반지름 × 3.14!', '지름을 그대로 제곱하면 4배가 돼요.', q.ansHtml);
  };
  S62_EASY.y5_scaleCirc = function (q, m) {
    return ezPack62([
      ['원주 구하는 식', '원주 = (반지름 × 2) × 3.14'],
      ['반지름이 2배', '지름도 2배 → 원주도 2배!']
    ], '', '원주는 반지름(지름)에 비례해요.', '원주는 길이예요. 4배가 아니에요.', q.ansHtml);
  };
  S62_EASY.y5_scaleArea = function (q, m) {
    return ezPack62([
      ['원의 넓이 식', '넓이 = 반지름 × 반지름 × 3.14'],
      ['반지름이 2배', '(2배) × (2배) = 4배!']
    ], '', '넓이는 반지름을 두 번 곱해요 → 4배!', '원주는 2배, 넓이는 4배!', q.ansHtml);
  };
  S62_EASY.y5_areaEstimateBest = function (q, m) {
    return ezPack62([
      ['어림의 틀', '원 안 정사각형 200 < 원의 넓이 < 원 밖 정사각형 400'],
      ['정확히 계산', '10 × 10 × 3.14 = 314 cm²']
    ], '', '원의 넓이는 200과 400 사이, 314가 딱!', '100이나 200은 원보다 작아요.', q.ansHtml);
  };
  S62_EASY.y5_cornerArea = function (q, m) {
    return ezPack62([
      ['정사각형의 넓이', m.s + ' × ' + m.s + ' = ' + m.sq + ' cm²'],
      ['사분원의 넓이', m.s + ' × ' + m.s + ' × 3.14 ÷ 4 = ' + m.qu + ' cm²'],
      ['남은 부분', m.sq + ' − ' + m.qu + ' = ' + m.A + ' cm²']
    ], '', '모서리 부분 = 정사각형 − 사분원!', '사분원을 답으로 쓰지 말고 빼요.', q.ansHtml);
  };
  S62_EASY.y5_areaReverse = function (q, m) {
    return ezPack62([
      ['□ × □ × 3.14 = ' + m.A, '□ × □ = ' + m.A + ' ÷ 3.14 = ' + m.r2],
      ['□ × □ = ' + m.r2 + '이 되는 수', m.r + ' × ' + m.r + ' = ' + m.r2 + ' → □ = ' + m.r],
      ['확인', m.r + ' × ' + m.r + ' × 3.14 = ' + m.A + ' ✓']
    ], '', '넓이 ÷ 3.14 = 반지름 × 반지름!', m.r2 + '을 2로 나누지 마세요.', q.ansHtml);
  };
  S62_EASY.y5_circReverse = function (q, m) {
    return ezPack62([
      ['지름', m.C + ' ÷ 3.14 = ' + m.d + ' cm'],
      ['반지름', m.d + ' ÷ 2 = ' + m.r + ' cm'],
      ['넓이', m.r + ' × ' + m.r + ' × 3.14 = ' + m.A + ' cm²']
    ], '', '원주 → 지름 → 반지름 → 넓이!', '원주를 바로 넓이 공식에 넣을 수 없어요.', q.ansHtml);
  };
  S62_EASY.y5_halfCirclePerim = function (q, m) {
    return ezPack62([
      ['굽은 부분 (원주 ÷ 2)', m.r + ' × 2 × 3.14 = ' + (Math.round(m.r * 628) / 100) + ' → 절반 = ' + (Math.round(m.halfC) / 100) + ' cm'],
      ['곧은 부분 (지름)', m.r + ' × 2 = ' + (m.r * 2) + ' cm'],
      ['둘레', (Math.round(m.halfC) / 100) + ' + ' + (m.r * 2) + ' = ' + m.per + ' cm']
    ], '', '반원의 둘레 = 원주 ÷ 2 + 지름!', '곧은 부분은 반지름이 아니라 지름!', q.ansHtml);
  };
  S62_EASY.y5_rollTurns = function (q, m) {
    return ezPack62([
      ['한 바퀴 거리 (원주)', m.d + ' × 3.14 = ' + m.C + ' cm'],
      [m.n + '바퀴', m.C + ' × ' + m.n + ' = ' + m.dist + ' cm']
    ], '', '굴러간 거리 = 원주 × 바퀴 수!', '지름 × 바퀴 수가 아니라 원주 × 바퀴 수!', q.ansHtml);
  };
  S62_EASY.y5_areaDiff = function (q, m) {
    return ezPack62([
      ['큰 원의 넓이', m.r2 + ' × ' + m.r2 + ' × 3.14'],
      ['작은 원의 넓이', m.r1 + ' × ' + m.r1 + ' × 3.14'],
      ['차', '큰 원 − 작은 원 = ' + m.diff + ' cm²']
    ], '', '두 원의 넓이를 각각 구해서 빼요.', '반지름의 차를 제곱하면 안 돼요.', q.ansHtml);
  };
  S62_EASY.y5_rectCutWhy = function (q, m) {
    return ezPack62([
      ['조각을 번갈아 붙이기', '원을 반으로 갈라 엇갈리게 늘어놓으면 직사각형 모양!'],
      ['밑변과 높이', '밑변 = 원주 ÷ 2 = 반지름 × 3.14, 높이 = 반지름']
    ], '', '넓이 = (원주 ÷ 2) × 반지름 = 반지름 × 반지름 × 3.14!', '밑변은 원주 전체가 아니라 절반!', q.ansHtml);
  };
  S62_EASY.y5_areaCircPair = function (q, m) {
    return ezPack62([
      ['넓이', '10 × 10 × 3.14 = 314 cm²'],
      ['원주', '지름 20 × 3.14 = 62.8 cm']
    ], '', '넓이 = 반지름 × 반지름 × 3.14 (cm²), 원주 = 지름 × 3.14 (cm)!', '단위도 값도 다르고, 둘을 바꿔 쓰지 마세요.', q.ansHtml);
  };
  S62_EASY.y5_storyPizzaCirc = function (q, m) {
    return ezPack62([
      ['원주 구하는 식', '원주 = 지름 × 3.14'],
      ['계산', m.d + ' × 3.14 = ' + m.C + ' cm']
    ], '', '가장자리 둘레 = 원주 = 지름 × 3.14!', '지름이 주어졌으니 ÷2 하지 않아요.', q.ansHtml);
  };
  S62_EASY.y5_storyPizzaArea = function (q, m) {
    return ezPack62([
      ['반지름 구하기', m.d + ' ÷ 2 = ' + m.r + ' cm'],
      ['원의 넓이', m.r + ' × ' + m.r + ' × 3.14 = ' + m.A + ' cm²']
    ], '', '피자 넓이 = 반지름 × 반지름 × 3.14!', '지름을 반지름처럼 제곱하지 마세요.', q.ansHtml);
  };
  S62_EASY.y5_storyTrack = function (q, m) {
    return ezPack62([
      ['지름 구하기', m.r + ' × 2 = ' + m.d + ' m'],
      ['원주 = 한 바퀴', m.d + ' × 3.14 = ' + m.C + ' m']
    ], '', '한 바퀴 거리 = 원주 = 지름 × 3.14!', '반지름에 3.14만 곱하면 절반이 돼요.', q.ansHtml);
  };
  S62_EASY.y5_storyPond = function (q, m) {
    return ezPack62([
      ['울타리 길이 = 원주', '원주 = 지름 × 3.14'],
      ['계산', m.d + ' × 3.14 = ' + m.C + ' m']
    ], '', '가장자리 한 바퀴 = 원주 = 지름 × 3.14!', '넓이가 아니라 길이를 물어요.', q.ansHtml);
  };

  /* ---------- UNIT 6 : 원기둥, 원뿔, 구 ---------- */
  S62_EASY.y6_cylBaseShape = function (q, m) {
    return ezPack62([
      ['원기둥의 생김새', '위·아래에 동그란 밑면, 사이를 감싼 옆면'],
      ['밑면', '서로 평행하고 합동인 원 모양 2개!']
    ], '', '원기둥 = 원 모양 밑면 2개 + 옆면 1개', '밑면이 1개인 것은 원뿔이에요.', q.ansHtml);
  };
  S62_EASY.y6_cylFaceCount = function (q, m) {
    return ezPack62([
      ['밑면', '2개'],
      ['옆면', '1개'],
      ['모두', '2 + 1 = 3개']
    ], '', '원기둥의 면 = 밑면 2개 + 옆면 1개 = 3개!', '옆면 1개를 빼먹지 마세요.', q.ansHtml);
  };
  S62_EASY.y6_cylSideNet = function (q, m) {
    return ezPack62([
      ['옆면을 펴면', '직사각형!'],
      ['가로와 세로', '가로 = 밑면 원의 원주, 세로 = 원기둥의 높이']
    ], '', '원기둥 옆면을 펴면 직사각형!', '원 모양은 밑면이에요.', q.ansHtml);
  };
  S62_EASY.y6_coneApex = function (q, m) {
    return ezPack62([
      ['원뿔의 생김새', '밑면인 원에서 뾰족한 한 점으로 모여요'],
      ['꼭짓점', '꼭대기 뾰족한 점 1개!']
    ], '', '원뿔의 꼭짓점은 1개!', '밑면이 원이라 꼭짓점이 여러 개일 수 없어요.', q.ansHtml);
  };
  S62_EASY.y6_coneBase = function (q, m) {
    return ezPack62([
      ['밑면', '바닥에 닿는 면 → 원 모양 1개'],
      ['옆면', '펴면 부채꼴!']
    ], '', '원뿔의 밑면은 원 모양 1개!', '부채꼴은 옆면을 폈을 때의 모양이에요.', q.ansHtml);
  };
  S62_EASY.y6_sphereDiameter = function (q, m) {
    return ezPack62([
      ['반지름', '중심에서 겉면까지의 거리 = ' + m.r + ' cm'],
      ['지름 = 반지름 × 2', m.r + ' × 2 = ' + m.d + ' cm']
    ], '', '구의 지름은 반지름의 2배!', '반지름을 그대로 답하지 마세요.', q.ansHtml);
  };
  S62_EASY.y6_rotateShape = function (q, m) {
    return ezPack62([
      ['돌리기 전', m.sh + '을 축으로 한 바퀴'],
      ['돌린 뒤', m.sh + ' → ' + m.solid]
    ], '', '직사각형 → 원기둥, 직각삼각형 → 원뿔, 반원 → 구!', '다른 입체도형과 바꿔 쓰지 마세요.', q.ansHtml);
  };
  S62_EASY.y6_cylView = function (q, m) {
    return ezPack62([
      ['위에서 보면', '동그란 윗면 → 원'],
      ['앞·옆에서 보면', '높이만큼 긴 네모 → 직사각형']
    ], '', '원기둥: 위 → 원, 앞·옆 → 직사각형!', '위에서 본 모양과 앞에서 본 모양을 바꾸지 마세요.', q.ansHtml);
  };
  S62_EASY.y6_cylNetWidth = function (q, m) {
    return ezPack62([
      ['옆면의 가로 = 밑면 원의 원주', '옆면을 펴면 가로는 밑면 원의 둘레와 같아요'],
      ['원주 계산', m.d + ' × 3.14 = ' + m.W + ' cm']
    ], '', '옆면 직사각형의 가로 = 밑면 원의 원주!', '지름이 아니라 그 원의 둘레예요.', q.ansHtml);
  };
  S62_EASY.y6_cylNetWidthR = function (q, m) {
    return ezPack62([
      ['밑면의 지름', m.r + ' × 2 = ' + m.d + ' cm'],
      ['옆면의 가로 = 원주', m.d + ' × 3.14 = ' + m.W + ' cm']
    ], '', '옆면 가로 = (반지름 × 2) × 3.14!', '반지름에 3.14만 곱하면 절반이 돼요.', q.ansHtml);
  };
  S62_EASY.y6_cylNetHeight = function (q, m) {
    return ezPack62([
      ['옆면의 세로', '두 밑면 사이를 이어 주는 길이'],
      ['그 길이의 이름', '원기둥의 높이!']
    ], '', '가로 = 원주, 세로 = 높이!', '세로는 원주가 아니라 높이예요.', q.ansHtml);
  };
  S62_EASY.y6_cylLateralArea = function (q, m) {
    return ezPack62([
      ['옆면의 가로 = 원주', m.d + ' × 3.14 = ' + m.W + ' cm'],
      ['옆면의 세로 = 높이', m.h + ' cm'],
      ['직사각형의 넓이', m.W + ' × ' + m.h + ' = ' + m.side + ' cm²']
    ], '', '옆면의 넓이 = 원주 × 높이!', '지름 × 높이가 아니라 원주 × 높이!', q.ansHtml);
  };
  S62_EASY.y6_cylViews = function (q, m) {
    return ezPack62([
      ['위에서 보면', '원'],
      ['앞에서 보면', '직사각형']
    ], '', '원기둥: 앞 → 직사각형, 위 → 원!', '앞뒤를 바꾸지 마세요.', q.ansHtml);
  };
  S62_EASY.y6_coneViewFront = function (q, m) {
    return ezPack62([
      ['앞에서 보면', '꼭짓점에서 밑면 양 끝으로 내려오는 삼각형!'],
      ['위에서 보면', '원']
    ], '', '원뿔: 앞·옆 → 삼각형, 위 → 원!', '원은 위에서 본 모양이에요.', q.ansHtml);
  };
  S62_EASY.y6_coneGenerator = function (q, m) {
    return ezPack62([
      ['꼭짓점 → 밑면의 한 점', '모선'],
      ['꼭짓점 → 밑면의 중심 (수직)', '높이']
    ], '', '모선은 꼭짓점과 밑면 위의 한 점을 이은 선분!', '높이는 밑면의 중심까지 수직으로 내린 선분이에요.', q.ansHtml);
  };
  S62_EASY.y6_sphereView = function (q, m) {
    return ezPack62([
      ['어느 방향에서 보아도', '동그란 공 모양 → 원!'],
      ['위·앞·옆', '모두 원']
    ], '', '구는 어느 방향에서 봐도 원!', '원기둥·원뿔과 다르게 늘 원이에요.', q.ansHtml);
  };
  S62_EASY.y6_cylSurfaceArea = function (q, m) {
    return ezPack62([
      ['밑면 2개', m.r + ' × ' + m.r + ' × 3.14 × 2 = ' + m.base + ' cm²'],
      ['옆면', '원주 ' + (Math.round(m.r * 628) / 100) + ' × 높이 ' + m.h + ' = ' + m.side + ' cm²'],
      ['겉넓이', m.base + ' + ' + m.side + ' = ' + m.total + ' cm²']
    ], '', '원기둥의 겉넓이 = 밑면 2개 + 옆면!', '밑면은 2개예요.', q.ansHtml);
  };
  S62_EASY.y6_cylVolume = function (q, m) {
    return ezPack62([
      ['밑면의 넓이', m.r + ' × ' + m.r + ' × 3.14 = ' + m.base + ' cm²'],
      ['부피 = 밑면의 넓이 × 높이', m.base + ' × ' + m.h + ' = ' + m.V + ' cm³']
    ], '', '원기둥의 부피 = 밑면의 넓이 × 높이!', '원주 × 높이가 아니라 밑면의 넓이 × 높이!', q.ansHtml);
  };
  S62_EASY.y6_cylLateralFromR = function (q, m) {
    return ezPack62([
      ['옆면의 가로 = 원주', m.r + ' × 2 × 3.14 = ' + m.W + ' cm'],
      ['옆면의 세로 = 높이', m.h + ' cm'],
      ['옆면의 넓이', m.W + ' × ' + m.h + ' = ' + m.side + ' cm²']
    ], '', '옆면의 넓이 = (반지름 × 2 × 3.14) × 높이!', '× 2를 잊지 마세요.', q.ansHtml);
  };
  S62_EASY.y6_rotateDims = function (q, m) {
    return ezPack62([
      ['축으로 삼은 변', '가로 변 ' + m.a + ' cm → 높이 ' + m.a + ' cm'],
      ['축과 수직인 변', '세로 변 ' + m.b + ' cm → 밑면의 반지름 ' + m.b + ' cm']
    ], '', '축 = 높이, 축과 수직인 변 = 밑면의 반지름!', '둘을 바꿔 쓰지 마세요.', q.ansHtml);
  };
  S62_EASY.y6_coneSlantVsHeight = function (q, m) {
    return ezPack62([
      ['높이', '꼭짓점 → 밑면의 중심 (수직)'],
      ['모선', '꼭짓점 → 밑면의 둘레 (비스듬히) → 빗변!']
    ], '', '모선이 빗변이라 높이보다 길어요!', '높이는 밑면의 중심까지만 내려가요.', q.ansHtml);
  };
  S62_EASY.y6_coneNetShape = function (q, m) {
    return ezPack62([
      ['밑면', '원'],
      ['옆면을 펴면', '부채꼴!']
    ], '', '원뿔의 옆면을 펴면 부채꼴!', '삼각형은 앞에서 본 모양이에요.', q.ansHtml);
  };
  S62_EASY.y6_compare3View = function (q, m) {
    return ezPack62([
      ['원기둥을 위에서', '원'],
      ['원뿔을 위에서', '원 (가운데 꼭짓점)'],
      ['구를 위에서', '원']
    ], '', '세 도형 모두 위에서 보면 원 모양!', '앞에서 본 모양이 서로 달라요.', q.ansHtml);
  };
  S62_EASY.y6_cylNetReverse = function (q, m) {
    return ezPack62([
      ['옆면의 가로 = 원주', '가로 ' + m.W + ' cm는 밑면 원의 둘레'],
      ['지름 = 원주 ÷ 3.14', m.W + ' ÷ 3.14 = ' + m.d + ' cm']
    ], '', '가로(원주) ÷ 3.14 = 지름!', '가로를 그대로 지름이라고 하면 안 돼요.', q.ansHtml);
  };
  S62_EASY.y6_storyCan = function (q, m) {
    return ezPack62([
      ['옆면을 펴면', '가로 = 밑면 원의 원주'],
      ['원주 계산', m.d + ' × 3.14 = ' + m.W + ' cm']
    ], '', '캔의 옆면을 펴면 가로는 밑면 원의 원주!', '지름이 아니라 원주예요.', q.ansHtml);
  };
  S62_EASY.y6_storyConeHat = function (q, m) {
    return ezPack62([
      ['밑면은 원 모양', '둘레 = 원주 = 지름 × 3.14'],
      ['계산', m.d + ' × 3.14 = ' + m.C + ' cm']
    ], '', '모자의 밑면은 원 → 둘레 = 원주!', '옆면(부채꼴)이 아니라 밑면의 둘레예요.', q.ansHtml);
  };
  S62_EASY.y6_storyGlobe = function (q, m) {
    return ezPack62([
      ['구의 중심', '중심에서 겉면까지 = 반지름'],
      ['반지름 = 지름 ÷ 2', m.d + ' ÷ 2 = ' + m.r + ' cm']
    ], '', '구의 반지름은 지름의 절반!', '지름을 그대로 답하지 마세요.', q.ansHtml);
  };
  S62_EASY.y6_storyFlag = function (q, m) {
    return ezPack62([
      ['깃대 = 축', '직사각형의 한 변이 축'],
      ['한 바퀴 돌리면', '밑면이 원인 원기둥!']
    ], '', '직사각형을 한 변을 축으로 돌리면 원기둥!', '원뿔은 직각삼각형, 구는 반원을 돌릴 때예요.', q.ansHtml);
  };

  /* ============================================================
     6-2 인터랙티브 개념 카드 — 1단원 분수의 나눗셈 (5장)
     ① 분모가 같은 분수 ÷ 분수 ② 분모가 다른 분수 ÷ 분수(통분) ③ 자연수 ÷ 분수
     ④ 왜 뒤집어 곱하기(역수)로 바뀌나? (4겹 레이어) ⑤ 대분수 ÷ 분수 + 중1 예고
     ============================================================ */
  var S62 = { sb: {} };

  function s62Split(leftHTML, rightHTML, dense) {
    return '<div class="s52-split s62-split' + (dense ? ' s62-dense' : '') + '"><div class="s52-split-l">' + leftHTML + '</div><div class="s52-split-r">' + rightHTML + '</div></div>';
  }
  function s62Step(n, text, on) {
    return '<div class="s62-step' + (on ? '' : ' dim') + '"><span class="k">' + n + '</span>' + text + '</div>';
  }
  function s62Brow(label, inner) {
    return '<div class="s62-brow"><span class="s62-blab">' + label + '</span><div class="s62-bars">' + inner + '</div></div>';
  }
  function s62Bar(d, colorFn) {
    var s = '<span class="s62-bar">';
    for (var i = 0; i < d; i++) s += '<i class="' + (colorFn ? (colorFn(i) || '') : '') + '"></i>';
    return s + '</span>';
  }
  function s62BtnRow(prevAttr, nextAttr, newAttr, st, maxStep) {
    return '<div class="s62-btnrow">' +
      '<button type="button" class="s62-btn" ' + prevAttr + (st === 0 ? ' disabled' : '') + '>◀ 이전</button>' +
      '<button type="button" class="s62-btn pri" ' + nextAttr + (st >= maxStep ? ' disabled' : '') + '>다음 단계 ▶</button>' +
      (newAttr ? '<button type="button" class="s62-btn blue" ' + newAttr + '>새 문제 ↻</button>' : '') +
      '</div>';
  }

  /* ---------- 1단원 개념 ① : 분모가 같은 분수 ÷ 분수 ---------- */
  function cardY1c1(root) {
    var POOL = [[6, 7, 2], [4, 5, 2], [6, 7, 3], [8, 9, 2], [8, 9, 4], [6, 11, 2], [8, 11, 4], [9, 10, 3], [6, 13, 3], [8, 15, 4]];
    if (!S62.sb.y1c1) S62.sb.y1c1 = { ex: 0, step: 0 };
    function paint() {
      var st = S62.sb.y1c1, ex = POOL[st.ex], a = ex[0], b = ex[1], c = ex[2], k = Math.floor(a / c), s = st.step;
      var COL = ['on', 'on2', 'on3', 'on'];
      var bar0 = s62Bar(b, function (i) { return i < a ? 'on' : ''; });
      var barG = s62Bar(b, function (i) { return i < a ? COL[Math.floor(i / c) % 3] : ''; });
      var capt = s < 1 ? '전체 ' + b + '칸 중 ' + a + '칸 = ' + fracHTML(a, b, 'sm') + ' → 1/' + b + ' 조각이 ' + a + '개!'
        : fracHTML(c, b, 'sm') + '씩 덜어 내면 → ' + k + '묶음! (' + c + '칸씩 ' + k + '번)';
      var eq = s === 0 ? fracHTML(a, b) + ' <b>÷</b> ' + fracHTML(c, b) + ' = ?'
        : s === 1 ? fracHTML(a, b) + ' <b>÷</b> ' + fracHTML(c, b) + ' = ' + a + ' ÷ ' + c + ' = ?'
          : fracHTML(a, b) + ' <b>÷</b> ' + fracHTML(c, b) + ' = ' + a + ' ÷ ' + c + ' = <b>' + k + '</b>';
      var left = '<div class="viz-box s62-viz">' +
        s62Brow(fracHTML(a, b, 'sm'), (s < 1 ? bar0 : barG) + '<div class="s62-bcap">' + capt + '</div>') +
        '<div class="s62-big">' + eq + '</div></div>';
      var right = '<div class="s62-steps">' +
        s62Step('①', '분모가 같아요 → <b>1/' + b + ' 조각</b>의 개수로 생각해요. ' + fracHTML(a, b, 'sm') + '은 1/' + b + '이 ' + a + '개!', true) +
        s62Step('②', fracHTML(c, b, 'sm') + '은 1/' + b + '이 ' + c + '개 → ' + a + '개 안에 ' + c + '개씩 몇 번? ' + a + ' ÷ ' + c + ' = ' + k, s >= 1) +
        s62Step('③', fracHTML(a, b, 'sm') + ' ÷ ' + fracHTML(c, b, 'sm') + ' = <b>' + k + '</b> → ' + fracHTML(c, b, 'sm') + '이 ' + k + '번 들어 있어요!', s >= 2) +
        '</div>' +
        '<div class="s62-why">💡 분모가 같으면 <b>조각 크기가 같아서</b> 분자끼리 나누면 돼요: ' + a + ' ÷ ' + c + ' = ' + k + '</div>' +
        '<div class="s62-warn">🚨 분모 ' + b + '끼리 나누면 안 돼요! 분모는 그대로!</div>' +
        s62BtnRow('data-y1c1-prev="1"', 'data-y1c1-step="1"', 'data-y1c1-new="1"', s, 2);
      root.innerHTML = '<div class="cc-title"><span class="badge">1단원 개념 ①</span> 분모가 같은 분수 ÷ 분수 — 몇 번 덜어 낼 수 있나?</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + fracHTML(a, b, 'xs') + ' ÷ ' + fracHTML(c, b, 'xs') + '</span><span class="s62-hintpill">' + fracHTML(c, b, 'xs') + '이 몇 번 들어 있을까?</span></div>' +
        s62Split(left, right);
      root.querySelectorAll('[data-y1c1-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y1c1.step > 0) { S62.sb.y1c1.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y1c1-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y1c1.step < 2) { S62.sb.y1c1.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y1c1-new]').forEach(function (bt) { bt.addEventListener('click', function () { var nx = Math.floor(Math.random() * POOL.length); if (nx === S62.sb.y1c1.ex) nx = (nx + 1) % POOL.length; S62.sb.y1c1 = { ex: nx, step: 0 }; try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 1단원 개념 ② : 분모가 다른 분수 ÷ 분수 (통분!) ---------- */
  function cardY1c2(root) {
    var POOL = [[3, 4, 3, 8], [2, 3, 2, 9], [3, 5, 3, 10], [1, 2, 1, 8], [5, 6, 5, 12], [3, 4, 1, 8], [2, 5, 2, 15]];
    if (!S62.sb.y1c2) S62.sb.y1c2 = { ex: 0, step: 0 };
    function paint() {
      var st = S62.sb.y1c2, ex = POOL[st.ex], a = ex[0], b = ex[1], c = ex[2], d = ex[3], s = st.step;
      var g = d / b, num = a * g, k = num / c;
      var bar1 = s === 0 ? s62Bar(b, function (i) { return i < a ? 'on' : ''; }) : s62Bar(d, function (i) { return i < num ? 'on' : ''; });
      var bar2 = s62Bar(d, function (i) { return i < c ? 'on2' : ''; });
      var bar2g = s62Bar(d, function (i) { return i < num ? (Math.floor(i / c) % 2 ? 'on3' : 'on2') : ''; });
      var left = '<div class="viz-box s62-viz">' +
        s62Brow(fracHTML(a, b, 'sm'), bar1 + '<div class="s62-bcap">' + (s === 0 ? '분모 ' + b + ' → 조각이 ' + b + '개' : fracHTML(a, b, 'sm') + ' = ' + fracHTML(num, d, 'sm') + ' (분자·분모 ×' + g + '로 통분!)') + '</div>') +
        s62Brow(fracHTML(c, d, 'sm'), (s >= 2 ? bar2g : bar2) + '<div class="s62-bcap">' + (s >= 2 ? fracHTML(c, d, 'sm') + '씩 묶으면 → ' + k + '묶음!' : '분모 ' + d + ' → 조각이 더 잘게 쪼개져 폭이 달라요!') + '</div>') +
        '<div class="s62-big">' + (s === 0 ? fracHTML(a, b) + ' <b>÷</b> ' + fracHTML(c, d) + ' = ? (통분 먼저!)'
          : s === 1 ? fracHTML(a, b) + ' <b>÷</b> ' + fracHTML(c, d) + ' = ' + fracHTML(num, d) + ' <b>÷</b> ' + fracHTML(c, d) + ' = ?'
            : fracHTML(a, b) + ' <b>÷</b> ' + fracHTML(c, d) + ' = ' + num + ' ÷ ' + c + ' = <b>' + k + '</b>') + '</div></div>';
      var right = '<div class="s62-steps">' +
        s62Step('①', '분모가 달라요 → 조각 크기가 달라서 바로 나눌 수 없어요. <b>통분</b>으로 같은 크기로!', true) +
        s62Step('②', fracHTML(a, b, 'sm') + ' = ' + fracHTML(num, d, 'sm') + ' (분자·분모에 ' + g + '을 곱해요) → 폭이 같은 막대 두 개 완성!', s >= 1) +
        s62Step('③', fracHTML(num, d, 'sm') + ' ÷ ' + fracHTML(c, d, 'sm') + ' = ' + num + ' ÷ ' + c + ' = <b>' + k + '</b>', s >= 2) +
        '</div>' +
        '<div class="s62-why">💡 분모가 다르면 <b>통분해서 같은 크기</b>로 만든 뒤 분자끼리 나눠요.</div>' +
        '<div class="s62-warn">🚨 통분을 건너뛰고 ' + a + ' ÷ ' + c + '처럼 분자만 나누면 틀려요!</div>' +
        s62Link('y1', 0, '개념 ① 분모가 같은 분수 ÷ 분수') +
        s62BtnRow('data-y1c2-prev="1"', 'data-y1c2-step="1"', 'data-y1c2-new="1"', s, 2);
      root.innerHTML = '<div class="cc-title"><span class="badge">1단원 개념 ②</span> 분모가 다른 분수 ÷ 분수 — 통분하면 같은 폭 막대!</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + fracHTML(a, b, 'xs') + ' ÷ ' + fracHTML(c, d, 'xs') + '</span><span class="s62-hintpill">분모가 달라요 → 통분!</span></div>' +
        s62Split(left, right);
      root.querySelectorAll('[data-y1c2-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y1c2.step > 0) { S62.sb.y1c2.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y1c2-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y1c2.step < 2) { S62.sb.y1c2.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y1c2-new]').forEach(function (bt) { bt.addEventListener('click', function () { var nx = Math.floor(Math.random() * POOL.length); if (nx === S62.sb.y1c2.ex) nx = (nx + 1) % POOL.length; S62.sb.y1c2 = { ex: nx, step: 0 }; try { SFX.swoosh(); } catch (e) {} paint(); }); });
      s62WireJump(root);
    }
    paint();
  }

  /* ---------- 1단원 개념 ③ : 자연수 ÷ 분수 ---------- */
  function cardY1c3(root) {
    var POOL = [[3, 2, 5], [2, 3, 4], [4, 3, 5], [3, 4, 5], [2, 3, 5], [5, 3, 4], [4, 2, 3], [2, 1, 4]];
    if (!S62.sb.y1c3) S62.sb.y1c3 = { ex: 0, step: 0 };
    function paint() {
      var st = S62.sb.y1c3, ex = POOL[st.ex], n = ex[0], c = ex[1], d = ex[2], s = st.step;
      var tot = n * d, full = Math.floor(tot / c), left = tot % c, r = reduceFrac(tot, c);
      var COL = ['on', 'on2', 'on3'];
      function cellColor(t) { if (s < 1) return 'on'; if (t < full * c) return COL[Math.floor(t / c) % 3]; return 'on4'; }
      var bars = '';
      for (var bi = 0; bi < n; bi++) bars += s62Bar(d, (function (base) { return function (i) { return cellColor(base + i); }; })(bi * d));
      var ansH = r.d === 1 ? String(r.n) : fracHTML(r.n, r.d);
      var ansMixed = r.d === 1 ? String(r.n) : (r.n > r.d ? (Math.floor(r.n / r.d) + ' ' + fracHTML(r.n % r.d, r.d, 'sm')) : fracHTML(r.n, r.d));
      var eq = s === 0 ? '<b>' + n + '</b> ÷ ' + fracHTML(c, d) + ' = ?'
        : s === 1 ? '<b>' + n + '</b> ÷ ' + fracHTML(c, d) + ' = ' + fracHTML(tot, d) + ' ÷ ' + fracHTML(c, d) + ' = ' + tot + ' ÷ ' + c
          : '<b>' + n + '</b> ÷ ' + fracHTML(c, d) + ' = ' + fracHTML(tot, c) + (r.g > 1 ? ' = ' + ansH : '') + ' = ' + ansMixed;
      var capt = s === 0 ? n + '을 ' + d + '등분한 막대 ' + n + '개 → 1/' + d + '이 모두 ' + tot + '개!'
        : (fracHTML(c, d, 'sm') + '씩 묶으면 ' + full + '묶음' + (left ? ' + ' + fracHTML(left, d, 'sm') + ' 남음' : '') + ' → 몫은 ' + fracHTML(tot, c));
      var left2 = '<div class="viz-box s62-viz">' +
        '<div class="s62-bars s62-bars-multi">' + bars + '</div>' +
        '<div class="s62-bcap">' + capt + '</div>' +
        '<div class="s62-big">' + eq + '</div></div>';
      var right = '<div class="s62-steps">' +
        s62Step('①', '자연수 ' + n + '을 분모와 같은 분수로: ' + n + ' = ' + fracHTML(tot, d, 'sm') + ' (1/' + d + '이 ' + tot + '개!)', true) +
        s62Step('②', fracHTML(c, d, 'sm') + '씩 묶으면? ' + tot + ' ÷ ' + c + ' = ' + full + (left ? ' ··· ' + left : '') + ' → ' + fracHTML(tot, c), s >= 1) +
        s62Step('③', fracHTML(tot, c) + (r.g > 1 ? ' = ' + ansH + ' (' + r.g + '으로 약분)' : '') + ' = <b>' + ansMixed + '</b>' + (r.d > 1 && r.n > r.d ? ' (대분수)' : ''), s >= 2) +
        '</div>' +
        '<div class="s62-why">💡 자연수 ÷ 분수 = 자연수 × 분수의 <b>역수</b>! ' + n + ' × ' + fracHTML(d, c, 'sm') + ' = ' + fracHTML(tot, c) + ' = ' + ansH + '</div>' +
        '<div class="s62-warn">🚨 ' + n + '을 그대로 두고 분모만 곱하면 안 돼요!</div>' +
        s62BtnRow('data-y1c3-prev="1"', 'data-y1c3-step="1"', 'data-y1c3-new="1"', s, 2);
      root.innerHTML = '<div class="cc-title"><span class="badge">1단원 개념 ③</span> 자연수 ÷ 분수 — ' + n + ' 안에 ' + fracHTML(c, d, 'xs') + '은 몇 번?</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + n + ' ÷ ' + fracHTML(c, d, 'xs') + '</span><span class="s62-hintpill">자연수를 분수로 바꿔요!</span></div>' +
        s62Split(left2, right);
      root.querySelectorAll('[data-y1c3-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y1c3.step > 0) { S62.sb.y1c3.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y1c3-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y1c3.step < 2) { S62.sb.y1c3.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y1c3-new]').forEach(function (bt) { bt.addEventListener('click', function () { var nx = Math.floor(Math.random() * POOL.length); if (nx === S62.sb.y1c3.ex) nx = (nx + 1) % POOL.length; S62.sb.y1c3 = { ex: nx, step: 0 }; try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 1단원 개념 ④ : 왜 뒤집어 곱하기(역수)로 바꾸나? (4겹 레이어) ---------- */
  function cardY1c4(root) {
    var POOL = [[3, 2, 5], [2, 3, 4], [4, 3, 5], [3, 4, 5], [5, 3, 4], [2, 3, 5], [4, 2, 3], [5, 2, 3]];
    if (!S62.sb.y1c4) S62.sb.y1c4 = { ex: 0, step: 0 };
    function paint() {
      var st = S62.sb.y1c4, ex = POOL[st.ex], n = ex[0], c = ex[1], d = ex[2], s = st.step;
      var tot = n * d, full = Math.floor(tot / c), left = tot % c, r = reduceFrac(tot, c);
      var COL = ['on', 'on2', 'on3'];
      function cellColor(t) {
        if (s === 0) return 'on';
        if (t < full * c) return COL[Math.floor(t / c) % 3];
        return 'on4';
      }
      var bars = '';
      for (var bi = 0; bi < n; bi++) bars += s62Bar(d, (function (base) { return function (i) { return cellColor(base + i); }; })(bi * d));
      var ansH = r.d === 1 ? String(r.n) : fracHTML(r.n, r.d);
      var ansMixed = r.d === 1 ? String(r.n) : (r.n > r.d ? (Math.floor(r.n / r.d) + ' ' + fracHTML(r.n % r.d, r.d, 'sm')) : fracHTML(r.n, r.d));
      var cap = s === 0 ? '3 묶음 대신 1/' + d + ' 조각부터 세요! ' + n + ' = ' + fracHTML(tot, d, 'sm') + ' → 1/' + d + '이 ' + tot + '개'
        : s === 1 ? fracHTML(c, d, 'sm') + ' 1묶음은 1/' + d + ' ' + c + '개 → ' + tot + ' ÷ ' + c + ' = ' + full + (left ? ' ··· ' + left + ' → ' + mixedHTML(full, left, c, 'sm') + '묶음!' : '묶음!') : fracHTML(c, d, 'sm') + '씩 묶은 모습!';
      var eq = s === 0 ? '<b>' + n + '</b> ÷ ' + fracHTML(c, d) + ' = ?'
        : s === 1 ? '<b>' + n + '</b> ÷ ' + fracHTML(c, d) + ' = ' + fracHTML(tot, d) + ' ÷ ' + fracHTML(c, d) + ' = ' + tot + ' ÷ ' + c
          : s === 2 ? '<b>' + n + '</b> ÷ ' + fracHTML(c, d) + ' = (' + n + ' × ' + d + ') ÷ ' + c + ' = ' + n + ' × ' + fracHTML(d, c)
            : '<b>' + n + '</b> ÷ ' + fracHTML(c, d) + ' = ' + n + ' × ' + fracHTML(d, c) + ' = ' + ansH + ' = ' + ansMixed;
      var left2 = '<div class="viz-box s62-viz">' +
        '<div class="s62-bars s62-bars-multi">' + bars + '</div>' +
        '<div class="s62-bcap">' + cap + '</div>' +
        '<div class="s62-big">' + eq + '</div></div>';
      var right = '<div class="s62-steps">' +
        s62Step('①', '<b>1/' + d + ' 단위</b>로 세면 ' + n + ' = ' + fracHTML(tot, d, 'sm') + ' → 1/' + d + '이 ' + tot + '개!', true) +
        s62Step('②', fracHTML(c, d, 'sm') + '는 1/' + d + ' ' + c + '개 → ' + tot + '개를 ' + c + '개씩: <b>' + tot + ' ÷ ' + c + '</b>', s >= 1) +
        s62Step('③', '(' + n + ' × ' + d + ') ÷ ' + c + ' = ' + n + ' × ' + fracHTML(d, c, 'sm') + ' → <b>자연수 × 역수</b>!', s >= 2) +
        s62Step('④', '÷ ' + fracHTML(c, d, 'sm') + ' = × ' + fracHTML(d, c, 'sm') + ' → ' + ansH + (ansMixed !== ansH ? ' = ' + ansMixed : ''), s >= 3) +
        '</div>' +
        '<div class="s62-why">💡 1/' + d + ' 조각 세기에서 시작! 1/' + d + '을 ' + c + '개씩 묶으면 ' + tot + ' ÷ ' + c + ' → 역수를 곱해요!</div>' +
        '<div class="s62-keybox"><b>역수</b> = 분자·분모를 바꾼 수! ' + fracHTML(c, d, 'sm') + ' → ' + fracHTML(d, c, 'sm') + ' → <b>÷ ' + c + '/' + d + ' = × ' + d + '/' + c + '</b></div>' +
        s62BtnRow('data-y1c4-prev="1"', 'data-y1c4-step="1"', 'data-y1c4-new="1"', s, 3);
      root.innerHTML = '<div class="cc-title"><span class="badge">1단원 개념 ④</span> 왜 나누기를 뒤집어 곱하기(역수)로 바꿀까?</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + n + ' ÷ ' + fracHTML(c, d, 'xs') + '</span><span class="s62-hintpill">' + (s + 1) + ' / 4 단계 · 1/' + d + ' 조각으로 생각!</span></div>' +
        s62Split(left2, right, true);
      root.querySelectorAll('[data-y1c4-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y1c4.step > 0) { S62.sb.y1c4.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y1c4-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y1c4.step < 3) { S62.sb.y1c4.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y1c4-new]').forEach(function (bt) { bt.addEventListener('click', function () { var nx = Math.floor(Math.random() * POOL.length); if (nx === S62.sb.y1c4.ex) nx = (nx + 1) % POOL.length; S62.sb.y1c4 = { ex: nx, step: 0 }; try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 1단원 개념 ⑤ : 대분수 ÷ 분수 (가분수로!) + 중1 예고 ---------- */
  function cardY1c5(root) {
    var POOL = [[1, 1, 2, 3, 4, 2], [2, 1, 4, 3, 8, 6], [1, 2, 3, 5, 9, 3], [2, 1, 2, 5, 8, 4], [1, 3, 4, 7, 8, 2], [2, 1, 3, 7, 6, 2]];
    if (!S62.sb.y1c5) S62.sb.y1c5 = { ex: 0, step: 0 };
    function paint() {
      var st = S62.sb.y1c5, ex = POOL[st.ex], w = ex[0], a = ex[1], b = ex[2], c = ex[3], d = ex[4], k = ex[5], s = st.step;
      var imp = w * b + a;
      /* 대분수 막대: 정수 w개(꽉 찬 막대) + 분수 a/b 막대 */
      var bars = '';
      for (var wi = 0; wi < w; wi++) bars += s62Bar(b, function () { return 'on'; });
      bars += s62Bar(b, function (i) { return i < a ? 'on2' : ''; });
      var eq = s === 0 ? mixedHTML(w, a, b) + ' = ' + fracHTML(imp, b) + ' (' + w + ' × ' + b + ' + ' + a + ' = ' + imp + ')'
        : s === 1 ? mixedHTML(w, a, b) + ' ÷ ' + fracHTML(c, d) + ' = ' + fracHTML(imp, b) + ' × ' + fracHTML(d, c)
          : mixedHTML(w, a, b) + ' ÷ ' + fracHTML(c, d) + ' = ' + fracHTML(imp * d, b * c) + ' = <b>' + k + '</b>';
      var left2 = '<div class="viz-box s62-viz">' +
        '<div class="s62-bars s62-bars-multi">' + bars + '</div>' +
        '<div class="s62-bcap">' + (s === 0 ? '정수 ' + w + '개 = ' + fracHTML(w * b, b, 'sm') + ' + ' + fracHTML(a, b, 'sm') + ' = ' + fracHTML(imp, b, 'sm') : '대분수를 가분수 ' + fracHTML(imp, b, 'sm') + '로 바꿔서 계산해요!') + '</div>' +
        '<div class="s62-big">' + eq + '</div></div>';
      var right = '<div class="s62-steps">' +
        s62Step('①', '대분수 → 가분수: ' + mixedHTML(w, a, b, 'sm') + ' = ' + fracHTML(imp, b, 'sm') + ' (' + w + '×' + b + '+' + a + ')', true) +
        s62Step('②', fracHTML(imp, b, 'sm') + ' ÷ ' + fracHTML(c, d, 'sm') + ' = ' + fracHTML(imp, b, 'sm') + ' × ' + fracHTML(d, c, 'sm') + ' (역수 곱하기!)', s >= 1) +
        s62Step('③', '(' + imp + '×' + d + ')/(' + b + '×' + c + ') = ' + fracHTML(imp * d, b * c, 'sm') + ' = <b>' + k + '</b>', s >= 2) +
        '</div>' +
        '<div class="s62-why">💡 대분수는 <b>가분수로 먼저</b> 바꾸고, <b>역수</b>를 곱해요!</div>' +
        '<div class="s62-warn">🚨 ' + w + '을 그대로 두고 분수 부분만 나누면 안 돼요!</div>' +
        '<div class="s62-next61">🔗 중1 예고: 중학교 <b>유리수</b>의 나눗셈도 똑같아요! (-3/4) ÷ (2/5) = (-3/4) × (5/2) = -15/8</div>' +
        s62BtnRow('data-y1c5-prev="1"', 'data-y1c5-step="1"', 'data-y1c5-new="1"', s, 2);
      root.innerHTML = '<div class="cc-title"><span class="badge">1단원 개념 ⑤</span> 대분수 ÷ 분수 — 가분수로 바꾸고 역수 곱하기!</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + mixedHTML(w, a, b, 'xs') + ' ÷ ' + fracHTML(c, d, 'xs') + '</span><span class="s62-hintpill">대분수 → 가분수!</span></div>' +
        s62Split(left2, right, true);
      root.querySelectorAll('[data-y1c5-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y1c5.step > 0) { S62.sb.y1c5.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y1c5-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y1c5.step < 2) { S62.sb.y1c5.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y1c5-new]').forEach(function (bt) { bt.addEventListener('click', function () { var nx = Math.floor(Math.random() * POOL.length); if (nx === S62.sb.y1c5.ex) nx = (nx + 1) % POOL.length; S62.sb.y1c5 = { ex: nx, step: 0 }; try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ============================================================
     6-2 인터랙티브 개념 카드 — 2단원 소수의 나눗셈 (5장)
     ① 소수 ÷ 소수 (×10·×100으로 자연수로) ② 자릿수가 다를 때 ③ 세로셈 나머지 주의
     ④ 몫을 반올림하여 나타내기 ⑤ 실전 정리 + 중1 예고 (순환소수·유리수)
     ============================================================ */

  /* ---------- 세로셈 SVG (나머지 강조) ---------- */
  function s62LongDivSVG(divisorStr, dividendStr, quotientStr, prodStr, remStr, note, remColor) {
    var W = 250, H = 146;
    var s = '<svg class="r4-svg s52-svg s62-ld" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="세로셈 ' + esc(dividendStr) + ' ÷ ' + esc(divisorStr) + '">';
    /* 괄호(나눗셈 기호) */
    s += '<path d="M 72 28 H 162" stroke="#0b1930" stroke-width="3" stroke-linecap="round" fill="none"/>';
    s += '<path d="M 72 28 V 104" stroke="#0b1930" stroke-width="3" stroke-linecap="round" fill="none"/>';
    s += '<text x="62" y="74" text-anchor="end" font-size="21" font-weight="900" fill="#0b1930">' + esc(divisorStr) + '</text>';
    s += '<text x="156" y="74" text-anchor="end" font-size="21" font-weight="900" fill="#0b1930">' + esc(dividendStr) + '</text>';
    s += '<text x="156" y="21" text-anchor="end" font-size="21" font-weight="900" fill="#c2410c">' + esc(quotientStr) + '</text>';
    s += '<text x="156" y="98" text-anchor="end" font-size="21" font-weight="700" fill="#334155">' + esc(prodStr) + '</text>';
    s += '<path d="M 80 107 H 162" stroke="#334155" stroke-width="2.5" stroke-linecap="round"/>';
    s += '<text x="156" y="130" text-anchor="end" font-size="21" font-weight="900" fill="' + (remColor || '#c2410c') + '">' + esc(remStr) + '</text>';
    if (note) s += '<text x="166" y="129" text-anchor="start" font-size="12.5" font-weight="900" fill="#64748b">' + esc(note) + '</text>';
    return s + '</svg>';
  }
  /* ---------- 수직선 SVG (반올림 자리 표시) ---------- */
  function s62LineSVG(t, pos, label, showTarget) {
    var lo = d1(t), hi = d1(t + 1);
    var x0 = 46, x1 = 274, y = 62, xd = x0 + (x1 - x0) * pos;
    var W = 320, H = 124;
    var s = '<svg class="r4-svg s52-svg s62-line" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="수직선 ' + lo + '에서 ' + hi + ' 사이">';
    s += '<path d="M ' + x0 + ' ' + y + ' H ' + x1 + '" stroke="#334155" stroke-width="3" stroke-linecap="round"/>';
    /* 눈금 10개 */
    for (var i = 0; i <= 10; i++) {
      var xt = x0 + (x1 - x0) * i / 10;
      s += '<path d="M ' + xt.toFixed(1) + ' ' + (y - 5) + ' V ' + (y + 5) + '" stroke="#94a3b8" stroke-width="1.6"/>';
    }
    s += '<path d="M ' + x0 + ' ' + (y - 12) + ' V ' + (y + 12) + '" stroke="#0b1930" stroke-width="2.6"/>';
    s += '<path d="M ' + x1 + ' ' + (y - 12) + ' V ' + (y + 12) + '" stroke="#0b1930" stroke-width="2.6"/>';
    s += '<text x="' + x0 + '" y="' + (y + 32) + '" text-anchor="middle" font-size="18" font-weight="900" fill="#0b1930">' + lo + '</text>';
    s += '<text x="' + x1 + '" y="' + (y + 32) + '" text-anchor="middle" font-size="18" font-weight="900" fill="#0b1930">' + hi + '</text>';
    /* 점 */
    s += '<circle cx="' + xd.toFixed(1) + '" cy="' + y + '" r="8" fill="#fb923c" stroke="#c2410c" stroke-width="2.6"/>';
    var lx = Math.max(x0 + 44, Math.min(x1 - 44, xd));
    s += '<text x="' + lx.toFixed(1) + '" y="' + (y - 22) + '" text-anchor="middle" font-size="15" font-weight="900" fill="#c2410c">' + label + '</text>';
    if (showTarget) {
      var tx = t; /* 반올림 결과가 왼쪽 끝(lo)이나 오른쪽 끝(hi) 중 어디인지: 점이 왼쪽 절반이면 lo, 아니면 hi */
      var tgtX = pos < 0.5 ? x0 : x1, tgt = pos < 0.5 ? lo : hi;
      s += '<path d="M ' + xd.toFixed(1) + ' ' + (y + 14) + ' Q ' + ((xd + tgtX) / 2).toFixed(1) + ' ' + (y + 44) + ' ' + tgtX + ' ' + (y + 44) + '" stroke="#15803d" stroke-width="2.6" fill="none" stroke-dasharray="6 4" stroke-linecap="round"/>';
      s += '<text x="' + tgtX + '" y="' + (y + 60) + '" text-anchor="middle" font-size="17" font-weight="900" fill="#15803d">' + tgt + ' 로!</text>';
    }
    return s + '</svg>';
  }

  /* ---------- 2단원 개념 ① : 소수 ÷ 소수 — 같은 배(×10) 키워서 자연수로 ---------- */
  function cardY2c1(root) {
    var POOL = [[36, 12], [48, 12], [24, 6], [45, 15], [28, 7], [54, 18], [63, 9], [35, 5]];
    if (!S62.sb.y2c1) S62.sb.y2c1 = { ex: 0, step: 0 };
    function paint() {
      var st = S62.sb.y2c1, ex = POOL[st.ex], A = ex[0], D = ex[1], k = A / D, s = st.step;
      var COL = ['on', 'on2', 'on3', 'on'];
      var barA = s62Bar(A, function (i) { return s === 0 ? 'on' : COL[Math.floor(i / D) % 3]; });
      var barD = s62Bar(D, function () { return 'on2'; });
      var left = '<div class="viz-box s62-viz">' +
        s62Brow(d1(A), barA + '<div class="s62-bcap">' + (s === 0 ? d1(A) + ' = 0.1이 ' + A + '개' : d1(A) + ' → ' + A + ' (×10) → ' + D + '개씩 ' + k + '묶음!') + '</div>') +
        s62Brow(d1(D), barD + '<div class="s62-bcap">' + d1(D) + ' = 0.1이 ' + D + '개 → ×10 → ' + D + '</div>') +
        '<div class="s62-big">' + (s === 0 ? d1(A) + ' <b>÷</b> ' + d1(D) + ' = ?'
          : s === 1 ? d1(A) + ' <b>÷</b> ' + d1(D) + ' = ' + A + ' ÷ ' + D + ' = ?'
            : d1(A) + ' <b>÷</b> ' + d1(D) + ' = ' + A + ' ÷ ' + D + ' = <b>' + k + '</b>') + '</div></div>';
      var right = '<div class="s62-steps">' +
        s62Step('①', '나누는 수 ' + d1(D) + '를 자연수로 만들려면? 소수점을 오른쪽으로 1칸 → <b>×10</b> → ' + D, true) +
        s62Step('②', '나누어지는 수 ' + d1(A) + '도 <b>똑같이 ×10</b> → ' + A, s >= 1) +
        s62Step('③', A + ' ÷ ' + D + ' = <b>' + k + '</b> → ' + d1(A) + ' ÷ ' + d1(D) + ' = ' + k, s >= 2) +
        '</div>' +
        '<div class="s62-why">💡 (소수) ÷ (소수) = <b>두 수에 똑같이 ×10</b> 해서 자연수 나눗셈으로! 몫은 그대로예요.</div>' +
        '<div class="s62-warn">🚨 한쪽에만 ×10 하면 몫이 10배 달라져요. 꼭 두 수에 똑같이!</div>' +
        s62BtnRow('data-y2c1-prev="1"', 'data-y2c1-step="1"', 'data-y2c1-new="1"', s, 2);
      root.innerHTML = '<div class="cc-title"><span class="badge">2단원 개념 ①</span> 소수 ÷ 소수 — 같은 배(×10)로 키워서 자연수로!</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + d1(A) + ' ÷ ' + d1(D) + '</span><span class="s62-hintpill">둘 다 ×10 → ' + A + ' ÷ ' + D + '</span></div>' +
        s62Split(left, right);
      root.querySelectorAll('[data-y2c1-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y2c1.step > 0) { S62.sb.y2c1.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y2c1-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y2c1.step < 2) { S62.sb.y2c1.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y2c1-new]').forEach(function (bt) { bt.addEventListener('click', function () { var nx = Math.floor(Math.random() * POOL.length); if (nx === S62.sb.y2c1.ex) nx = (nx + 1) % POOL.length; S62.sb.y2c1 = { ex: nx, step: 0 }; try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 2단원 개념 ② : 소수점 자릿수가 다른 나눗셈 ---------- */
  function cardY2c2(root) {
    var POOL = [[240, 8], [180, 6], [360, 9], [250, 5], [120, 4], [480, 6], [90, 3], [320, 8]];
    if (!S62.sb.y2c2) S62.sb.y2c2 = { ex: 0, step: 0 };
    function paint() {
      var st = S62.sb.y2c2, ex = POOL[st.ex], A = ex[0], B = ex[1], k = A / B, s = st.step;
      var aS = d2(A), bS = d2(B);
      function row(lab, before, after, show, tag) {
        var h = '<div class="s62-move' + (show ? '' : ' dim') + '"><span class="s62-mlab">' + lab + '</span>' +
          '<span class="s62-mnum">' + before + '</span><span class="s62-marr">→</span>' +
          '<span class="s62-mnum hl">' + after + '</span><span class="s62-mtag">' + tag + '</span></div>';
        return h;
      }
      var left = '<div class="viz-box s62-viz">' +
        row('나누는 수', bS, String(B), s >= 0, '×100 (2칸 오른쪽)') +
        row('나누어지는 수', aS, String(A), s >= 1, '×100 (0을 붙여요)') +
        '<div class="s62-big">' + (s === 0 ? d2(A) + ' <b>÷</b> ' + bS + ' = ?'
          : s === 1 ? d2(A) + ' <b>÷</b> ' + bS + ' = ' + A + ' ÷ ' + B + ' = ?'
            : d2(A) + ' <b>÷</b> ' + bS + ' = ' + A + ' ÷ ' + B + ' = <b>' + k + '</b>') + '</div>' +
        '<div class="s62-bcap">' + (s === 0 ? bS + '의 소수점을 오른쪽으로 2칸 → ' + B : s === 1 ? aS + '도 똑같이 2칸! 자리가 모자라면 0을 붙여요: ' + aS + ' → ' + A : A + ' ÷ ' + B + ' = ' + k + ' → 몫은 ' + k) + '</div></div>';
      var right = '<div class="s62-steps">' +
        s62Step('①', '나누는 수 ' + bS + '가 소수 두 자리 → 소수점을 오른쪽으로 <b>2칸</b> 옮겨 자연수로: ×100 → ' + B, true) +
        s62Step('②', '나누어지는 수 ' + aS + '도 똑같이 ×100 → <b>' + A + '</b> (모자란 자리는 0을 붙여요: ' + aS + ' → ' + A + ')', s >= 1) +
        s62Step('③', A + ' ÷ ' + B + ' = <b>' + k + '</b>', s >= 2) +
        '</div>' +
        '<div class="s62-why">💡 소수점을 몇 칸 옮길지는 <b>나누는 수</b>가 정해요! ' + bS + '는 2칸 → 두 수 모두 ×100!</div>' +
        '<div class="s62-warn">🚨 ' + aS + '는 소수 한 자리인데 ' + bS + '는 두 자리예요. 나누어지는 수 자리를 보지 말고 나누는 수 기준으로 2칸!</div>' +
        s62Link('y2', 0, '개념 ① 소수 ÷ 소수 (×10으로 자연수로!)') +
        s62BtnRow('data-y2c2-prev="1"', 'data-y2c2-step="1"', 'data-y2c2-new="1"', s, 2);
      root.innerHTML = '<div class="cc-title"><span class="badge">2단원 개념 ②</span> 소수점 자릿수가 다른 나눗셈 — 둘 다 ×100, 0을 붙여요!</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + aS + ' ÷ ' + bS + '</span><span class="s62-hintpill">나누는 수 기준으로 2칸!</span></div>' +
        s62Split(left, right);
      root.querySelectorAll('[data-y2c2-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y2c2.step > 0) { S62.sb.y2c2.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y2c2-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y2c2.step < 2) { S62.sb.y2c2.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y2c2-new]').forEach(function (bt) { bt.addEventListener('click', function () { var nx = Math.floor(Math.random() * POOL.length); if (nx === S62.sb.y2c2.ex) nx = (nx + 1) % POOL.length; S62.sb.y2c2 = { ex: nx, step: 0 }; try { SFX.swoosh(); } catch (e) {} paint(); }); });
      s62WireJump(root);
    }
    paint();
  }

  /* ---------- 2단원 개념 ③ : 세로셈 나머지 주의 (2.5 ÷ 0.6 = 4 ··· 0.1) ---------- */
  function cardY2c3(root) {
    var POOL = [[25, 6], [41, 6], [53, 8], [34, 7], [44, 9], [52, 7], [37, 5]];
    if (!S62.sb.y2c3) S62.sb.y2c3 = { ex: 0, step: 0 };
    function paint() {
      var st = S62.sb.y2c3, ex = POOL[st.ex], A = ex[0], D = ex[1], s = st.step;
      var q = Math.floor(A / D), rem = A - q * D;
      var aS = d1(A), bS = d1(D), remS = d1(rem);
      var prodS = d1(D * q);
      var fig;
      if (s === 0) fig = s62LongDivSVG(bS, aS, String(q), prodS, '?', '', '#c2410c');
      else fig = s62LongDivSVG(bS, aS, String(q), prodS, remS, remS + ' 자리', '#c2410c');
      var cap = s === 0 ? bS + ' × ' + q + ' = ' + prodS + ' → ' + aS + ' − ' + prodS + ' = ' + rem + '. 나머지를 그냥 ' + rem + '이라고 하면 될까요?'
        : s === 1 ? '나누어지는 수 ' + aS + '가 소수 한 자리 → 나머지 ' + rem + '도 소수 첫째 자리 숫자! → ' + remS
          : '검산: ' + bS + ' × ' + q + ' + ' + remS + ' = ' + prodS + ' + ' + remS + ' = ' + aS + ' ✓';
      var left = '<div class="viz-box s62-viz">' + fig + '<div class="s62-bcap">' + cap + '</div>' +
        '<div class="s62-big">' + (s === 0 ? aS + ' ÷ ' + bS + ' = ' + q + ' ··· ?' : aS + ' ÷ ' + bS + ' = ' + q + ' ··· <b>' + remS + '</b>')
        + '</div></div>';
      var right = '<div class="s62-steps">' +
        s62Step('①', '둘 다 ×10 해서 세로셈: ' + A + ' ÷ ' + D + ' = ' + q + ' ··· ' + rem, true) +
        s62Step('②', '나누어지는 수 ' + aS + '의 소수점은 소수 첫째 자리 앞 → 나머지 ' + rem + '도 <b>소수 첫째 자리 숫자</b> → ' + remS + '!', s >= 1) +
        s62Step('③', '검산: ' + bS + ' × ' + q + ' + ' + remS + ' = ' + prodS + ' + ' + remS + ' = ' + aS + ' ✓', s >= 2) +
        '</div>' +
        '<div class="s62-why">💡 소수 ÷ 소수의 나머지는 <b>나누어지는 수의 소수점 자리</b>에 맞춰요: ' + aS + ' ÷ ' + bS + ' = ' + q + ' ··· ' + remS + '</div>' +
        '<div class="s62-warn">🚨 나머지는 나누는 수 ' + bS + '보다 작아야 해요! ' + remS + ' < ' + bS + ' ✓ (' + rem + ' > ' + bS + ' ✗)</div>' +
        s62BtnRow('data-y2c3-prev="1"', 'data-y2c3-step="1"', 'data-y2c3-new="1"', s, 2);
      root.innerHTML = '<div class="cc-title"><span class="badge">2단원 개념 ③</span> 세로셈 나머지 주의 — ' + aS + ' ÷ ' + bS + ' = ' + q + ' ··· ' + remS + ' (1 아님!)</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + aS + ' ÷ ' + bS + ' = ' + q + ' ··· ?</span><span class="s62-hintpill">나머지의 소수점 자리!</span></div>' +
        s62Split(left, right);
      root.querySelectorAll('[data-y2c3-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y2c3.step > 0) { S62.sb.y2c3.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y2c3-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y2c3.step < 2) { S62.sb.y2c3.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y2c3-new]').forEach(function (bt) { bt.addEventListener('click', function () { var nx = Math.floor(Math.random() * POOL.length); if (nx === S62.sb.y2c3.ex) nx = (nx + 1) % POOL.length; S62.sb.y2c3 = { ex: nx, step: 0 }; try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 2단원 개념 ④ : 몫을 반올림하여 나타내기 (수직선) ---------- */
  function cardY2c4(root) {
    var POOL = [[52, 3], [65, 4], [71, 6], [76, 3], [55, 4], [88, 7], [104, 7], [96, 7]];
    if (!S62.sb.y2c4) S62.sb.y2c4 = { ex: 0, step: 0 };
    function paint() {
      var st = S62.sb.y2c4, ex = POOL[st.ex], A = ex[0], n = ex[1], s = st.step;
      var v100 = 10 * A, h100 = Math.floor(v100 / n), hd = h100 % 10, t = Math.floor(h100 / 10);
      var rounded = t + (hd >= 5 ? 1 : 0);
      var h1000 = Math.floor(100 * A / n);
      var pos = (A - t * n) / n;
      var label = d3(h1000) + '…';
      var left = '<div class="viz-box s62-viz">' + s62LineSVG(t, pos, label, s >= 2) +
        '<div class="s62-big">' + (s === 0 ? d1(A) + ' ÷ ' + n + ' = ' + d3(h1000) + '…'
          : s === 1 ? d1(A) + ' ÷ ' + n + ' = ' + d3(h1000) + '… → 소수 둘째 자리 <b>' + hd + '</b>은 ' + (hd >= 5 ? '5 이상 → 올림!' : '4 이하 → 버림!')
            : d1(A) + ' ÷ ' + n + ' → 소수 첫째 자리까지 <b>' + d1(rounded) + '</b>') + '</div>' +
        '<div class="s62-bcap">' + (s === 0 ? d1(A) + ' ÷ ' + n + '은 나누어떨어지지 않아요. 수직선에서 ' + d1(t) + '와 ' + d1(t + 1) + ' 사이에 있어요.' : s === 1 ? '구하는 자리(소수 첫째 자리) 바로 아래 <b>소수 둘째 자리</b> 숫자를 봐요: ' + hd : d1(t) + '과 ' + d1(t + 1) + ' 중 ' + d1(rounded) + '이 더 가까워요!') + '</div></div>';
      var right = '<div class="s62-steps">' +
        s62Step('①', '실제로 나눠 보기: ' + d1(A) + ' ÷ ' + n + ' = ' + d3(h1000) + '… (계속 이어져요)', true) +
        s62Step('②', '소수 첫째 자리까지 → 바로 아래 <b>소수 둘째 자리</b> 숫자 ' + hd + '을 봐요 → ' + (hd >= 5 ? '5 이상이니까 올림!' : '4 이하니까 버림!'), s >= 1) +
        s62Step('③', d3(h1000) + '… → <b>' + d1(rounded) + '</b>', s >= 2) +
        '</div>' +
        '<div class="s62-why">💡 반올림: 구하려는 자리 <b>바로 아래 자리</b> 숫자만 봐요. 5 이상이면 올림, 4 이하면 버림!</div>' +
        '<div class="s62-keybox">📍 수직선에서 ' + label + '은 ' + d1(t) + '에 더 가까워요 → 소수 첫째 자리까지 반올림하면 <b>' + d1(rounded) + '</b></div>' +
        s62Link('y2', 0, '개념 ① 소수 ÷ 소수 (×10으로 자연수로!)') +
        s62BtnRow('data-y2c4-prev="1"', 'data-y2c4-step="1"', 'data-y2c4-new="1"', s, 2);
      root.innerHTML = '<div class="cc-title"><span class="badge">2단원 개념 ④</span> 몫을 반올림하여 나타내기 — 수직선에서 가까운 쪽!</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + d1(A) + ' ÷ ' + n + '</span><span class="s62-hintpill">소수 첫째 자리까지 반올림</span></div>' +
        s62Split(left, right);
      root.querySelectorAll('[data-y2c4-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y2c4.step > 0) { S62.sb.y2c4.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y2c4-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y2c4.step < 2) { S62.sb.y2c4.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y2c4-new]').forEach(function (bt) { bt.addEventListener('click', function () { var nx = Math.floor(Math.random() * POOL.length); if (nx === S62.sb.y2c4.ex) nx = (nx + 1) % POOL.length; S62.sb.y2c4 = { ex: nx, step: 0 }; try { SFX.swoosh(); } catch (e) {} paint(); }); });
      s62WireJump(root);
    }
    paint();
  }

  /* ---------- 2단원 개념 ⑤ : 실전 정리 + 중1 예고 (순환소수·유리수) ---------- */
  function cardY2c5(root) {
    if (!S62.sb.y2c5) S62.sb.y2c5 = { step: 0 };
    function paint() {
      var s = S62.sb.y2c5.step;
      var CARD = [
        '<div class="s62-sumh">① 소수 ÷ 소수 — 같은 배로 키우기</div><div class="s62-sumeq">3.6 ÷ 1.2 = (3.6 × 10) ÷ (1.2 × 10) = 36 ÷ 12 = <b>3</b></div><div class="s62-bcap">나누는 수를 자연수로 만드는 만큼 <b>둘 다</b> 똑같이!</div>',
        '<div class="s62-sumh">② 나머지 — 나누어지는 수의 소수점 자리</div><div class="s62-sumeq">2.5 ÷ 0.6 = 4 ··· <b>0.1</b></div><div class="s62-bcap">검산: 0.6 × 4 + 0.1 = 2.4 + 0.1 = 2.5 ✓ 나머지는 나누는 수보다 작아야 해요!</div>',
        '<div class="s62-sumh">③ 반올림 — 바로 아래 자리 숫자만 보기</div><div class="s62-sumeq">5.2 ÷ 3 = 1.733… → 소수 첫째 자리까지 → <b>1.7</b></div><div class="s62-bcap">소수 첫째 자리까지면 소수 둘째 자리 숫자만 봐요: 3은 4 이하 → 버림!</div>',
        '<div class="s62-sumh">🔗 중1 예고 — 순환소수와 유리수</div><div class="s62-sumeq">1 ÷ 3 = 0.333… = 0.3̇</div><div class="s62-bcap">계속 똑같이 반복되는 소수를 <b>순환소수</b>라고 해요. 중학교에서 유리수와 함께 배워요!</div>'
      ];
      var left = '<div class="viz-box s62-viz"><div class="s62-sumcard">' + CARD[s] + '</div>' +
        '<div class="s62-next61">🔗 중1 예고: 중학교 <b>유리수</b> — 분수 ÷ 분수는 역수를 곱해서, 1 ÷ 3 = 0.333… 같은 <b>순환소수</b>도 유리수예요!</div></div>';
      var right = '<div class="s62-steps">' +
        s62Step('①', '소수 ÷ 소수: 나누는 수를 자연수로 만드는 만큼 <b>둘 다</b> 똑같이 곱해요.', s >= 0) +
        s62Step('②', '나머지: 나누어지는 수의 소수점 자리에 맞춰요. (2.5 ÷ 0.6 = 4 ··· 0.1)', s >= 1) +
        s62Step('③', '반올림: 구하는 자리 바로 아래 자리 숫자가 5 이상이면 올림, 4 이하면 버림.', s >= 2) +
        s62Step('④', '실제로 나눠지는지 확인하고, 나머지가 나누는 수보다 작은지 꼭 검산해요!', s >= 3) +
        '</div>' +
        '<div class="s62-why">💡 세 가지 규칙을 기억해요: <b>같은 배·소수점 자리·바로 아래 자리</b>!</div>' +
        s62Link('y2', 0, '개념 ① 소수 ÷ 소수 (×10으로 자연수로!)') +
        s62BtnRow('data-y2c5-prev="1"', 'data-y2c5-step="1"', '', s, 3);
      root.innerHTML = '<div class="cc-title"><span class="badge">2단원 개념 ⑤</span> 소수의 나눗셈 실전 정리 — 같은 배 · 나머지 자리 · 반올림</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + (s + 1) + ' / 4 단계</span><span class="s62-hintpill">단계를 넘기며 세 가지 규칙을 확인해요!</span></div>' +
        s62Split(left, right);
      root.querySelectorAll('[data-y2c5-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y2c5.step > 0) { S62.sb.y2c5.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y2c5-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y2c5.step < 3) { S62.sb.y2c5.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      s62WireJump(root);
    }
    paint();
  }

  /* ============================================================
     6-2 인터랙티브 개념 카드 — 3단원 공간과 입체 (5장) · 진짜 3면 음영 3D 쌓기나무
     ① 어느 방향에서 볼까? (위·앞·옆 버튼 ↔ 2D 모양 동기화)
     ② 위·앞·옆 모양으로 숨은 개수 찾기 (숨은 쌓기나무 하이라이트 토글)
     ③ 층별 개수 (1층·2층·3층)로 세기
     ④ 위에서 본 모양 + 숫자표로 3D 복원하기
     ⑤ 실전 정리 + 중1 예고 (회전체·단면)
     ============================================================ */
  function s62IsoSVG(H, opt) {
    opt = opt || {};
    var a = hCols(H), b = hRows(H), c = Math.max(1, hMax(H)), u = opt.u || 36;
    var c30 = u * 0.8660254, s30 = u * 0.5;
    var spanW = (a + b) * c30, spanH = c * u + (a + b) * s30;
    var topPad = opt.topPad != null ? opt.topPad : 12, padX = 14, padB = 14;
    var W = Math.round(spanW + padX * 2), VH = Math.round(topPad + spanH + padB);
    return isoStackSVG(H, { u: u, W: W, VH: VH, topPad: topPad, padB: padB, padX: padX, layer: opt.layer, dimOthers: opt.dimOthers, cell: opt.cell, hiddenHl: opt.hiddenHl, hiddenOnly: opt.hiddenOnly, ghost: opt.ghost, aria: opt.aria }).svg;
  }

  /* ---------- 3단원 개념 ① : 3D 둘레 방향 화살표 (위 ↓ · 앞 ↗ · 옆 ↖) — v5.10.1 ---------- */
  function y3c1DirArrow(sx, sy, ex, ey, on) {
    var dx = ex - sx, dy = ey - sy, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var col = on ? '#ea580c' : '#94a3b8', w = on ? 5.6 : 3.6;
    var hw = on ? 8.6 : 6.4, hl = on ? 15 : 12;
    var bx = ex - ux * hl, by = ey - uy * hl;
    var op = on ? '' : ' opacity="0.78"';
    var s = '';
    s += '<line x1="' + sx.toFixed(1) + '" y1="' + sy.toFixed(1) + '" x2="' + bx.toFixed(1) + '" y2="' + by.toFixed(1) + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"' + op + '/>';
    s += '<polygon points="' + ex.toFixed(1) + ',' + ey.toFixed(1) + ' ' + (bx + px * hw).toFixed(1) + ',' + (by + py * hw).toFixed(1) + ' ' + (bx - px * hw).toFixed(1) + ',' + (by - py * hw).toFixed(1) + '" fill="' + col + '"' + op + '/>';
    return s;
  }
  function y3c1DirLabel(x, y, label, on, anchor) {
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + (anchor || 'middle') + '" font-size="' + (on ? 17 : 14) + '" font-weight="900" fill="' + (on ? '#c2410c' : '#94a3b8') + '" stroke="#ffffff" stroke-width="4" paint-order="stroke" stroke-linejoin="round">' + label + '</text>';
  }
  function y3c1IsoSVG(H, v) {
    var u = 40, c30 = u * 0.8660254, s30 = u * 0.5;
    var a = hCols(H), b = hRows(H);
    var W = 282, VH = 230, ox = 148, oy = 118;
    var g = isoStackSVG(H, { u: u, W: W, VH: VH, topPad: 0, padB: 0, padX: 0, ox: ox, oy: oy, aria: '쌓기나무로 만든 입체도형과 보는 방향 화살표' });
    function P(i, j, k) { return [ox + (i - j) * c30, oy + (i + j) * s30 - k * u]; }
    /* 가장 높은 기둥의 윗면(위에서 보는 자리) 찾기 */
    var bi = 0, bj = 0, bh = -1, bestY = 1e9, i, j;
    for (j = 0; j < b; j++) for (i = 0; i < a; i++) {
      if (H[j][i] <= 0) continue;
      var ty = P(i, j, H[j][i])[1];
      if (ty < bestY) { bestY = ty; bi = i; bj = j; bh = H[j][i]; }
    }
    var tc = P(bi + 0.5, bj + 0.5, bh);
    var arr = '';
    /* 위 ↓ — 가장 높은 기둥 위에서 아래로 */
    arr += y3c1DirArrow(tc[0], bestY - 30, tc[0], bestY - 4, v === 0);
    arr += y3c1DirLabel(tc[0] + 11, bestY - 11, '위', v === 0, 'start');
    /* 앞 ↗ — 앞면(오른쪽-아래에서 왼쪽-위로) */
    var cf = P(a / 2, b, 0.5);
    arr += y3c1DirArrow(cf[0] - 1.12 * c30, cf[1] + 1.12 * s30, cf[0] + 0.3 * c30, cf[1] - 0.3 * s30, v === 1);
    arr += y3c1DirLabel(cf[0] - 1.12 * c30 - 2, cf[1] + 1.12 * s30 + 18, '앞', v === 1, 'middle');
    /* 옆 ↖ — 옆면(오른쪽-아래에서 왼쪽-위로) */
    var cs = P(a, b / 2, 0.5);
    arr += y3c1DirArrow(cs[0] + 1.12 * c30, cs[1] + 1.12 * s30, cs[0] - 0.3 * c30, cs[1] - 0.3 * s30, v === 2);
    arr += y3c1DirLabel(cs[0] + 1.12 * c30 + 2, cs[1] + 1.12 * s30 + 18, '옆', v === 2, 'middle');
    return g.svg.replace('</svg>', arr + '</svg>');
  }

  /* ---------- 3단원 개념 ① : 어느 방향에서 볼까? (3D ↔ 2D 위·앞·옆) ---------- */
  function cardY3c1(root) {
    var H = [[2, 1, 1], [1, 1, 2]];
    var VC = { top: hTopCount(H), front: hFrontCount(H), side: hSideCount(H) };
    var VN = ['위에서 본 모양', '앞에서 본 모양', '옆에서 본 모양'];
    var DIRN = ['위', '앞', '옆'];
    if (!S62.sb.y3c1) S62.sb.y3c1 = { view: 0 };
    function paint() {
      var v = S62.sb.y3c1.view;
      var viewSVG = v === 0 ? topViewSVG(H, { cs: 30, aria: '위에서 본 모양' })
        : v === 1 ? frontViewSVG(H, { cs: 30 })
          : sideViewSVG(H, { cs: 30 });
      var cnt = v === 0 ? VC.top : v === 1 ? VC.front : VC.side;
      var expl = v === 0 ? '위에서 보면 각 기둥의 <b>윗면</b>만 보여요 → 기둥이 ' + VC.top + '개니까 <b>' + VC.top + '칸</b>!'
        : v === 1 ? '앞에서 보면 <b>열마다 가장 높은 층</b>만 보여요 → ' + hFrontCols(H).join(' + ') + ' = <b>' + VC.front + '칸</b>!'
          : '옆에서 보면 <b>줄마다 가장 높은 층</b>만 보여요 → ' + hSideCols(H).join(' + ') + ' = <b>' + VC.side + '칸</b>!';
      var btns = '<button type="button" class="s62-btn' + (v === 0 ? ' on' : '') + '" data-y3c1-view="0">위에서 ⬇️</button>' +
        '<button type="button" class="s62-btn' + (v === 1 ? ' on' : '') + '" data-y3c1-view="1">앞에서 ↗️</button>' +
        '<button type="button" class="s62-btn' + (v === 2 ? ' on' : '') + '" data-y3c1-view="2">옆에서 ⬅️</button>';
      var left = '<div class="viz-box s62-viz">' + y3c1IsoSVG(H, v) +
        '<div class="s62-bcap">같은 3D 쌓기나무를 <b>방향만 바꿔</b> 보는 거예요! 주황색 화살표가 <b>' + DIRN[v] + '에서 보는 방향</b>!</div></div>';
      var right = '<div class="s62-ctlrow s62-viewbtns"><span class="s62-clab">어느 방향에서 볼까요? 버튼을 눌러 보세요!</span>' + btns + '</div>' +
        '<div class="s62-viewbox"><div class="s62-viewwrap">' + viewSVG + '</div><div class="s62-viewlab">' + VN[v] + ' · <b>' + cnt + '칸</b></div></div>' +
        '<div class="s62-why">💡 ' + expl + '</div>' +
        '<div class="s62-keybox"><b>세 방향의 칸 수</b>를 비교해 보세요: 위 ' + VC.top + '칸 · 앞 ' + VC.front + '칸 · 옆 ' + VC.side + '칸!</div>';
      root.innerHTML = '<div class="cc-title"><span class="badge">3단원 개념 ①</span> 어느 방향에서 볼까? — 위 · 앞 · 옆에서 본 모양</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">🔄 방향 버튼을 눌러 보세요</span><span class="s62-hintpill">같은 쌓기나무, 다른 모양!</span></div>' +
        s62Split(left, right);
      root.querySelectorAll('[data-y3c1-view]').forEach(function (bt) { bt.addEventListener('click', function () { S62.sb.y3c1.view = Number(bt.getAttribute('data-y3c1-view')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 3단원 개념 ② : 위·앞·옆 모양으로 숨은 개수 찾기 ---------- */
  function cardY3c2(root) {
    var H = [[2, 1, 1], [1, 2, 1], [1, 1, 2]];
    var tot = hTotal(H), top = hTopCount(H), hid = hHiddenList(H).length;
    if (!S62.sb.y3c2) S62.sb.y3c2 = { show: false };
    function paint() {
      var sh = S62.sb.y3c2.show;
      var left = '<div class="viz-box s62-viz">' + s62IsoSVG(H, { u: 30, hiddenHl: sh, ghost: sh, aria: '숨은 쌓기나무가 있는 입체도형' }) +
        '<div class="s62-bcap">' + (sh ? '🟧 주황색이 <b>세 방향에서 모두 가려진</b> 쌓기나무!' : '겉에서 보면 안 보이는 쌓기나무가 숨어 있어요!') + '</div></div>';
      var right = '<div class="s62-ctlrow"><button type="button" class="s62-btn' + (sh ? ' pri' : ' smooth') + '" data-y3c2-toggle="1">' + (sh ? '🙈 숨은 쌓기나무 숨기기' : '👀 숨은 쌓기나무 보이기') + '</button></div>' +
        '<div class="s62-steps">' +
        s62Step('①', '위에서 본 모양은 <b>' + top + '칸</b> → 바닥(1층)에 ' + top + '개가 놓여 있어요. 쌓기나무는 모두 ' + tot + '개!', true) +
        s62Step('②', '2층에 놓인 쌓기나무는 ' + (tot - top) + '개 → 높이가 2층인 기둥이 ' + (tot - top) + '곳이에요.', true) +
        s62Step('③', '그중 앞줄에 있는 1곳은 앞에서 보이고, 나머지 <b>' + hid + '곳</b>의 1층 쌓기나무는 위·앞·옆이 모두 막혀서 보이지 않아요 → <b>' + hid + '개</b>!', true) +
        '</div>' +
        '<div class="s62-why">💡 어떤 쌓기나무가 세 방향에서 모두 안 보이려면 <b>위에도, 앞에도, 옆에도</b> 다른 쌓기나무가 있어야 해요.</div>' +
        '<div class="s62-keybox">전체 ' + tot + '개 = 1층 ' + top + '개 + 2층 ' + (tot - top) + '개 · 세 방향에서 모두 가려진 쌓기나무는 <b>' + hid + '개</b>!</div>' +
        s62Link('y3', 0, '개념 ① 위·앞·옆에서 본 모양');
      root.innerHTML = '<div class="cc-title"><span class="badge">3단원 개념 ②</span> 위·앞·옆 모양으로 숨은 개수 찾기 — 가려진 쌓기나무</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">전체 ' + tot + '개 · 위에서 본 모양 ' + top + '칸</span><span class="s62-hintpill">숨은 쌓기나무는 몇 개?</span></div>' +
        s62Split(left, right);
      root.querySelectorAll('[data-y3c2-toggle]').forEach(function (bt) { bt.addEventListener('click', function () { S62.sb.y3c2.show = !S62.sb.y3c2.show; try { SFX.swoosh(); } catch (e) {} paint(); }); });
      s62WireJump(root);
    }
    paint();
  }

  /* ---------- 3단원 개념 ③ : 층별 개수로 세기 ---------- */
  function cardY3c3(root) {
    var H = [[1, 2, 1], [2, 3, 1], [1, 1, 1]];
    var L1 = hLayerCount(H, 1), L2 = hLayerCount(H, 2), L3 = hLayerCount(H, 3), TOT = hTotal(H);
    if (!S62.sb.y3c3) S62.sb.y3c3 = { layer: null };
    function paint() {
      var ly = S62.sb.y3c3.layer; /* null=전체, 0=1층, 1=2층, 2=3층 */
      var left = '<div class="viz-box s62-viz">' + s62IsoSVG(H, { u: 30, layer: ly, dimOthers: true, aria: '층별로 강조한 입체도형' }) +
        '<div class="s62-bcap">' + (ly == null ? '전체 모습! 아래 버튼으로 층을 하나씩 켜 보세요.' : (ly + 1) + '층만 주황색으로 켜졌어요 → ' + (ly === 0 ? L1 : ly === 1 ? L2 : L3) + '개!') + '</div></div>';
      var rows = '<div class="s62-layerrows">' +
        '<div class="s62-layerrow' + (ly === 0 ? ' on' : '') + '"><span>1층</span><b>' + L1 + '개</b></div>' +
        '<div class="s62-layerrow' + (ly === 1 ? ' on' : '') + '"><span>2층</span><b>' + L2 + '개</b></div>' +
        '<div class="s62-layerrow' + (ly === 2 ? ' on' : '') + '"><span>3층</span><b>' + L3 + '개</b></div>' +
        '</div>';
      var btns = '<button type="button" class="s62-btn' + (ly == null ? ' on' : '') + '" data-y3c3-layer="all">전체</button>' +
        '<button type="button" class="s62-btn' + (ly === 0 ? ' on' : '') + '" data-y3c3-layer="0">1층</button>' +
        '<button type="button" class="s62-btn' + (ly === 1 ? ' on' : '') + '" data-y3c3-layer="1">2층</button>' +
        '<button type="button" class="s62-btn' + (ly === 2 ? ' on' : '') + '" data-y3c3-layer="2">3층</button>';
      var right = '<div class="s62-ctlrow"><span class="s62-clab">층을 눌러 그 층만 켜 보세요!</span>' + btns + '</div>' + rows +
        '<div class="s62-big">' + L1 + ' + ' + L2 + ' + ' + L3 + ' = <b>' + TOT + '개</b></div>' +
        '<div class="s62-why">💡 <b>층별 개수의 합</b> = 전체 개수! 2층은 높이 2층 이상, 3층은 높이 3층인 기둥 수예요.</div>' +
        '<div class="s62-warn">🚨 그 층에 놓인 개수 = <b>높이가 그 층 이상인 기둥의 수</b>!</div>' +
        s62Link('y3', 0, '개념 ① 위·앞·옆에서 본 모양');
      root.innerHTML = '<div class="cc-title"><span class="badge">3단원 개념 ③</span> 층별 개수(1층·2층·3층)로 세기 — 층을 하나씩 켜 보세요!</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">1층 ' + L1 + '개 · 2층 ' + L2 + '개 · 3층 ' + L3 + '개</span><span class="s62-hintpill">합계 ' + TOT + '개</span></div>' +
        s62Split(left, right, true);
      root.querySelectorAll('[data-y3c3-layer]').forEach(function (bt) {
        bt.addEventListener('click', function () {
          var v = bt.getAttribute('data-y3c3-layer');
          S62.sb.y3c3.layer = v === 'all' ? null : Number(v);
          try { SFX.swoosh(); } catch (e) {} paint();
        });
      });
      s62WireJump(root);
    }
    paint();
  }

  /* ---------- 3단원 개념 ④ : 위에서 본 모양 + 숫자표로 3D 복원 ---------- */
  function cardY3c4(root) {
    var H = [[2, 1, 1], [1, 3, 1], [2, 1, 2]];
    var TOT = hTotal(H);
    if (!S62.sb.y3c4) S62.sb.y3c4 = { cell: -1 };
    function paint() {
      var cidx = S62.sb.y3c4.cell;
      var ci = cidx >= 0 ? cidx % 3 : -1, cj = cidx >= 0 ? Math.floor(cidx / 3) : -1;
      var selH = cidx >= 0 ? H[cj][ci] : 0;
      var left = '<div class="viz-box s62-viz">' + s62IsoSVG(H, { u: 30, cell: cidx >= 0 ? [ci, cj] : null, aria: '숫자표로 복원한 입체도형' }) +
        '<div class="s62-bcap">' + (cidx >= 0 ? '숫자 <b>' + selH + '</b>인 칸 → 그 자리 기둥은 <b>' + selH + '층</b> = 쌓기나무 ' + selH + '개!' : '숫자표의 칸을 눌러 3D 기둥을 찾아보세요!') + '</div></div>';
      var grid = '<div class="s62-tgrid">';
      for (var j = 0; j < 3; j++) for (var i = 0; i < 3; i++) {
        var id = j * 3 + i;
        grid += '<button type="button" class="s62-tcell' + (cidx === id ? ' on' : '') + '" data-y3c4-cell="' + id + '">' + H[j][i] + '</button>';
      }
      grid += '</div>';
      var list = []; for (var jj = 0; jj < 3; jj++) for (var ii = 0; ii < 3; ii++) list.push(H[jj][ii]);
      var right = '<div class="s62-ctlrow"><span class="s62-clab">위에서 본 모양에 숫자를 쓴 표 (숫자 = 그 자리 기둥의 높이)</span></div>' +
        '<div class="s62-tgridwrap">' + grid + '</div>' +
        '<div class="s62-big">' + list.join(' + ') + ' = <b>' + TOT + '개</b></div>' +
        '<div class="s62-why">💡 위에서 본 숫자표의 <b>숫자 하나 = 그 자리 기둥에 쌓인 쌓기나무 수</b>! 숫자를 모두 더하면 전체 개수 ' + TOT + '개예요.</div>' +
        '<div class="s62-keybox">👉 숫자표를 누르면 3D 그림의 <b>그 기둥</b>이 주황색으로 켜져요!</div>' +
        s62Link('y3', 0, '개념 ① 위·앞·옆에서 본 모양');
      root.innerHTML = '<div class="cc-title"><span class="badge">3단원 개념 ④</span> 위에서 본 모양 + 숫자표로 3D 입체 복원하기</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">숫자표 → 3D 쌓기나무</span><span class="s62-hintpill">칸을 눌러 기둥을 찾아요!</span></div>' +
        s62Split(left, right);
      root.querySelectorAll('[data-y3c4-cell]').forEach(function (bt) {
        bt.addEventListener('click', function () {
          var id = Number(bt.getAttribute('data-y3c4-cell'));
          S62.sb.y3c4.cell = (S62.sb.y3c4.cell === id) ? -1 : id;
          try { SFX.swoosh(); } catch (e) {} paint();
        });
      });
      s62WireJump(root);
    }
    paint();
  }

  /* ---------- 3단원 개념 ⑤ : 실전 정리 + 중1 예고 (회전체·단면) ---------- */
  function cardY3c5(root) {
    var H = [[2, 1], [1, 1]];
    var T = hTopCount(H), F = hFrontCount(H), S = hSideCount(H), TOT = hTotal(H);
    if (!S62.sb.y3c5) S62.sb.y3c5 = { step: 0 };
    function paint() {
      var s = S62.sb.y3c5.step;
      var left = '<div class="viz-box s62-viz"><div class="s62-mini3wrap">' +
        '<div class="s62-mini3main">' + s62IsoSVG(H, { u: 30, aria: '정리 예시 입체도형' }).replace('class="r4-svg s52-svg s62-iso"', 'class="r4-svg s52-svg s62-iso s62-iso-sm"') + '</div>' +
        '<div class="s62-mini3">' +
        '<div class="s62-minibox' + (s === 0 ? ' on' : '') + '">' + topViewSVG(H, { cs: 16, ghost: false, aria: '위에서 본 모양' }) + '<span>위 ' + T + '칸</span></div>' +
        '<div class="s62-minibox' + (s === 1 ? ' on' : '') + '">' + frontViewSVG(H, { cs: 16 }) + '<span>앞 ' + F + '칸</span></div>' +
        '<div class="s62-minibox' + (s === 1 ? ' on' : '') + '">' + sideViewSVG(H, { cs: 16 }) + '<span>옆 ' + S + '칸</span></div>' +
        '</div></div></div>';
      var rule = function (k, title, body) {
        return '<div class="s62-rulebox' + (s >= k ? '' : ' dim') + '"><b>' + title + '</b> ' + body + '</div>';
      };
      var right = '<div class="s62-steps">' +
        rule(0, '① 위에서 본 모양', '기둥의 윗면만 보여요 → 칸 수 = <b>기둥 수</b> (' + T + '칸)') +
        rule(1, '② 앞·옆에서 본 모양', '열·줄마다 <b>가장 높은 층</b>만 보여요 → 앞 ' + F + '칸 · 옆 ' + S + '칸') +
        rule(2, '③ 전체 개수', '<b>숫자표 숫자의 합</b> = <b>층별 개수의 합</b> = ' + TOT + '개 (1층 ' + T + ' + 2층 ' + (TOT - T) + ')') +
        '</div>' +
        '<div class="s62-next61">🔗 중1 예고: 중학교에서는 <b>회전체</b>(직사각형→원기둥, 삼각형→원뿔)와 <b>단면</b>을 배워요.</div>' +
        s62Link('y3', 0, '개념 ① 위·앞·옆에서 본 모양') +
        s62BtnRow('data-y3c5-prev="1"', 'data-y3c5-step="1"', '', s, 3);
      root.innerHTML = '<div class="cc-title"><span class="badge">3단원 개념 ⑤</span> 공간과 입체 실전 정리 — 위·앞·옆·개수 한눈에!</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + (s + 1) + ' / 4 단계</span><span class="s62-hintpill">세 가지 규칙을 차례로 확인해요!</span></div>' +
        s62Split(left, right, true);
      root.querySelectorAll('[data-y3c5-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y3c5.step > 0) { S62.sb.y3c5.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y3c5-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y3c5.step < 3) { S62.sb.y3c5.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      s62WireJump(root);
    }
    paint();
  }

  /* ============================================================
     6-2 인터랙티브 개념 카드 — 4단원 비례식과 비례배분 (6장 · v5.10.1)
     ① 비의 성질 (바 모델) ② 간단한 자연수의 비 ③ 비례식의 뜻 (전항·후항·외항·내항)
     ④ 비례식의 성질 (외항의 곱 = 내항의 곱) ⑤ 비례배분 (싱가포르 바 모델) ⑥ 실전 정리 + 중1 예고
     ============================================================ */

  /* ---------- 4단원 개념 ① : 비의 성질 — 전항·후항에 같은 수를 곱해도 비율 그대로 ---------- */
  function cardY4c1(root) {
    var a = 2, b = 3;
    if (!S62.sb.y4c1) S62.sb.y4c1 = { m: 1 };
    function paint() {
      var m = S62.sb.y4c1.m, A = a * m, B = b * m;
      var barA = s62Bar(A, function () { return 'on'; });
      var barB = s62Bar(B, function () { return 'on2'; });
      var left = '<div class="viz-box s62-viz">' +
        s62Brow('전항 ' + A, barA + '<div class="s62-bcap">' + a + ' × ' + m + ' = ' + A + '</div>') +
        s62Brow('후항 ' + B, barB + '<div class="s62-bcap">' + b + ' × ' + m + ' = ' + B + '</div>') +
        '<div class="s62-big">' + a + ' : ' + b + ' = ' + A + ' : ' + B + '</div>' +
        '<div class="s62-bcap">' + (m === 1 ? '처음 비 그대로! 위 버튼으로 전항·후항에 같은 수를 곱해 보세요.' : '전항·후항에 똑같이 ' + m + josa(m, '을/를') + ' 곱했어요 → 막대 길이만 길어지고 모양(비율)은 그대로!') + '</div>' +
        '</div>';
      var eq = fracHTML(a, b, 'md') + ' = ' + fH(A, B) + ' (' + a + ' ÷ ' + b + ' = ' + A + ' ÷ ' + B + ')';
      var right = '<div class="s62-steps">' +
        s62Step('①', '원래 비는 <b>' + a + ' : ' + b + '</b> → 비율 ' + fracHTML(a, b, 'sm'), true) +
        s62Step('②', '전항과 후항에 <b>같은 수 ' + m + '</b>' + josa(m, '을/를') + ' 곱하면 → ' + A + ' : ' + B, true) +
        s62Step('③', '비율 확인: ' + eq + ' → <b>변하지 않아요!</b>', true) +
        '</div>' +
        '<div class="s62-big">' + eq + '</div>' +
        '<div class="s62-why">💡 비의 성질: 전항과 후항에 <b>0이 아닌 같은 수를 곱하거나 나누어도</b> 비율은 그대로예요.</div>' +
        '<div class="s62-warn">🚨 전항에만 곱하거나, 더하기(＋' + m + ')를 하면 비율이 달라져요!</div>' +
        '<div class="s62-ctlrow"><span class="s62-clab">전항·후항에 같은 수를 곱해 보세요 (0이 아닌 수!)</span>' +
        [1, 2, 3, 4, 5].map(function (k) { return '<button type="button" class="s62-btn' + (m === k ? ' on' : '') + '" data-y4c1-m="' + k + '">' + (k === 1 ? '그대로' : '×' + k) + '</button>'; }).join('') +
        '</div>';
      root.innerHTML = '<div class="cc-title"><span class="badge">4단원 개념 ①</span> 비의 성질 — 전항·후항에 같은 수를 곱해도 비율은 그대로!</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + a + ' : ' + b + ' = ' + A + ' : ' + B + '</span><span class="s62-hintpill">막대 모양은 그대로, 길이만 길어져요</span></div>' +
        s62Split(left, right, true);
      root.querySelectorAll('[data-y4c1-m]').forEach(function (bt) { bt.addEventListener('click', function () { S62.sb.y4c1.m = Number(bt.getAttribute('data-y4c1-m')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 4단원 개념 ② : 간단한 자연수의 비 (소수·분수·자연수) ---------- */
  function cardY4c2(root) {
    if (!S62.sb.y4c2) S62.sb.y4c2 = { tab: 0, step: 0 };
    var TABS = ['소수 비', '분수 비', '자연수 비'];
    function rowsFor(tab, step) {
      function row(lab, val, show, tag, cls) {
        return '<div class="s62-move' + (show ? '' : ' dim') + '"><span class="s62-mlab">' + lab + '</span>' +
          '<span class="s62-mnum' + (cls || '') + '">' + val + '</span>' + (tag ? '<span class="s62-mtag">' + tag + '</span>' : '') + '</div>';
      }
      if (tab === 0) {
        return row('원래 비', '0.4 : 0.6', true, '소수 한 자리') +
          row('×10', '4 : 6', step >= 1, '소수점을 1칸 오른쪽으로!') +
          row('÷2', '<b>2 : 3</b>', step >= 2, '가장 간단한 자연수의 비!', ' hl');
      }
      if (tab === 1) {
        return row('원래 비', fracHTML(1, 2, 'sm') + ' : ' + fracHTML(1, 3, 'sm'), true, '분모가 달라요') +
          row('통분', fracHTML(3, 6, 'sm') + ' : ' + fracHTML(2, 6, 'sm'), step >= 1, '분모를 6으로!') +
          row('×6', '<b>3 : 2</b>', step >= 2, '두 항에 6을 곱하면 끝!', ' hl');
      }
      return row('원래 비', '12 : 18', true, '자연수의 비') +
        row('최대공약수', '6', step >= 1, '12와 18의 최대공약수') +
        row('÷6', '<b>2 : 3</b>', step >= 2, '가장 간단한 자연수의 비!', ' hl');
    }
    function paint() {
      var tab = S62.sb.y4c2.tab, s = S62.sb.y4c2.step;
      var left = '<div class="viz-box s62-viz">' + rowsFor(tab, s) +
        '<div class="s62-bcap">' + (tab === 0 ? '소수는 두 항에 10을 곱해 자연수로 만든 뒤 약분해요.' : tab === 1 ? '분수는 통분한 뒤 분모를 곱해 자연수로 만들어요.' : '자연수는 최대공약수로 나눠요.') + '</div></div>';
      var STEPS = [
        [
          '두 항에 <b>똑같이 10</b>을 곱해요: 0.4 × 10 = 4, 0.6 × 10 = 6 → 4 : 6',
          '4와 6을 최대공약수 <b>2</b>로 나눠요: 4 ÷ 2 = 2, 6 ÷ 2 = 3 → <b>2 : 3</b>'
        ],
        [
          '최소공배수 <b>6</b>으로 통분: ' + fracHTML(1, 2, 'sm') + ' = ' + fracHTML(3, 6, 'sm') + ', ' + fracHTML(1, 3, 'sm') + ' = ' + fracHTML(2, 6, 'sm'),
          '두 항에 분모 <b>6</b>을 곱하면 3 : 2 → <b>가장 간단한 자연수의 비</b>!'
        ],
        [
          '12와 18의 최대공약수는 <b>6</b>이에요.',
          '두 항을 6으로 나눠요: 12 ÷ 6 = 2, 18 ÷ 6 = 3 → <b>2 : 3</b>'
        ]
      ];
      var right = '<div class="s62-ctlrow"><span class="s62-clab">어떤 비를 간단히 해 볼까요?</span>' +
        TABS.map(function (t, i) { return '<button type="button" class="s62-btn' + (tab === i ? ' on' : '') + '" data-y4c2-tab="' + i + '">' + t + '</button>'; }).join('') + '</div>' +
        '<div class="s62-steps">' +
        s62Step('①', STEPS[tab][0], true) +
        s62Step('②', STEPS[tab][1], s >= 1) +
        s62Step('③', '가장 간단한 자연수의 비 → <b>' + (tab === 0 ? '2 : 3' : tab === 1 ? '3 : 2' : '2 : 3') + '</b> (1 말고는 더 나눌 수 없어요!)', s >= 2) +
        '</div>' +
        '<div class="s62-why">💡 소수 비 → <b>×10(×100)</b> · 분수 비 → <b>통분</b> · 자연수 비 → <b>최대공약수로 나누기</b>!</div>' +
        '<div class="s62-warn">🚨 한쪽 항에만 곱하거나 나누면 비율이 달라져요. 꼭 두 항을 같이!</div>' +
        s62Link('y4', 0, '개념 ① 비의 성질 (바 모델)') +
        s62BtnRow('data-y4c2-prev="1"', 'data-y4c2-step="1"', '', s, 2);
      root.innerHTML = '<div class="cc-title"><span class="badge">4단원 개념 ②</span> 간단한 자연수의 비 — 소수·분수 비를 깔끔하게!</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + TABS[tab] + ' → 가장 간단한 자연수의 비</span><span class="s62-hintpill">' + (s + 1) + ' / 3 단계</span></div>' +
        s62Split(left, right, true);
      root.querySelectorAll('[data-y4c2-tab]').forEach(function (bt) { bt.addEventListener('click', function () { S62.sb.y4c2 = { tab: Number(bt.getAttribute('data-y4c2-tab')), step: 0 }; try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-y4c2-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y4c2.step < 2) { S62.sb.y4c2.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y4c2-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y4c2.step > 0) { S62.sb.y4c2.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      s62WireJump(root);
    }
    paint();
  }

  /* ---------- 비례식 상자 그리기 도우미 (전항·후항·외항·내항 색깔) ---------- */
  function y4PropBoxesSVG(vals, opt) {
    opt = opt || {};
    var W = 320, VH = opt.tall ? 168 : 150;
    var yTop = 54, bh = 40, bw = 44;
    var xs = [42, 100, 220, 278];
    var s = '<svg class="r4-svg s52-svg s62-shape" viewBox="0 0 ' + W + ' ' + VH + '" role="img" aria-label="비례식 ' + vals.join(' ') + '">';
    function fill(i) {
      if (opt.mode === 'terms') return i === 0 || i === 2 ? '#dbeafe' : '#ffedd5';
      if (opt.mode === 'outer') return i === 0 || i === 3 ? '#fee2e2' : '#f1f5f9';
      if (opt.mode === 'inner') return i === 1 || i === 2 ? '#dcfce7' : '#f1f5f9';
      return '#ffffff';
    }
    function stro(i) {
      if (opt.mode === 'terms') return i === 0 || i === 2 ? '#1d4ed8' : '#ea580c';
      if (opt.mode === 'outer') return i === 0 || i === 3 ? '#dc2626' : '#cbd5e1';
      if (opt.mode === 'inner') return i === 1 || i === 2 ? '#16a34a' : '#cbd5e1';
      return '#94a3b8';
    }
    /* 기호 : 와 = */
    s += '<text x="71" y="' + (yTop + 29) + '" text-anchor="middle" font-size="24" font-weight="900" fill="#0b1930">:</text>';
    s += '<text x="160" y="' + (yTop + 29) + '" text-anchor="middle" font-size="26" font-weight="900" fill="#0b1930">=</text>';
    s += '<text x="249" y="' + (yTop + 29) + '" text-anchor="middle" font-size="24" font-weight="900" fill="#0b1930">:</text>';
    for (var i = 0; i < 4; i++) {
      s += '<rect x="' + (xs[i] - bw / 2) + '" y="' + yTop + '" width="' + bw + '" height="' + bh + '" rx="10" fill="' + fill(i) + '" stroke="' + stro(i) + '" stroke-width="2.6"/>';
      s += '<text x="' + xs[i] + '" y="' + (yTop + 29) + '" text-anchor="middle" font-size="23" font-weight="900" fill="#0b1930">' + vals[i] + '</text>';
    }
    if (opt.mode === 'outer') {
      var x1 = xs[0], x4 = xs[3], ya = yTop - 6, yc = 16;
      s += '<path d="M ' + x1 + ' ' + ya + ' Q ' + ((x1 + x4) / 2) + ' ' + (yc - 12) + ' ' + x4 + ' ' + ya + '" fill="none" stroke="#dc2626" stroke-width="3.2" stroke-linecap="round"/>';
      s += '<circle cx="' + x1 + '" cy="' + ya + '" r="4.5" fill="#dc2626"/><circle cx="' + x4 + '" cy="' + ya + '" r="4.5" fill="#dc2626"/>';
      s += '<text x="160" y="19" text-anchor="middle" font-size="13.5" font-weight="900" fill="#b91c1c">외항 — 양 끝의 두 항</text>';
    }
    if (opt.mode === 'inner') {
      var x2 = xs[1], x3 = xs[2], yb = yTop + bh + 6, yc2 = VH - 22;
      s += '<path d="M ' + x2 + ' ' + yb + ' Q ' + ((x2 + x3) / 2) + ' ' + (yc2 + 14) + ' ' + x3 + ' ' + yb + '" fill="none" stroke="#16a34a" stroke-width="3.2" stroke-linecap="round"/>';
      s += '<circle cx="' + x2 + '" cy="' + yb + '" r="4.5" fill="#16a34a"/><circle cx="' + x3 + '" cy="' + yb + '" r="4.5" fill="#16a34a"/>';
      s += '<text x="160" y="' + (VH - 5) + '" text-anchor="middle" font-size="13.5" font-weight="900" fill="#15803d">내항 — 가운데 두 항</text>';
    }
    if (opt.mode === 'terms') {
      s += '<text x="' + xs[0] + '" y="' + (yTop - 10) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#1d4ed8">전항</text>';
      s += '<text x="' + xs[1] + '" y="' + (yTop - 10) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#c2410c">후항</text>';
      s += '<text x="' + xs[2] + '" y="' + (yTop - 10) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#1d4ed8">전항</text>';
      s += '<text x="' + xs[3] + '" y="' + (yTop - 10) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#c2410c">후항</text>';
      s += '<text x="160" y="' + (yTop + bh + 26) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="#475569">‘:’의 앞 = 전항 · ‘:’의 뒤 = 후항</text>';
    }
    return s + '</svg>';
  }

  /* ---------- 4단원 개념 ③ : 비례식의 뜻 — 전항·후항·외항·내항 ---------- */
  function cardY4c3(root) {
    if (!S62.sb.y4c3) S62.sb.y4c3 = { view: 0 };
    var VALS = [2, 3, 4, 6];
    var MODES = ['terms', 'outer', 'inner'];
    var BTNS = ['전항·후항', '외항', '내항'];
    function paint() {
      var v = S62.sb.y4c3.view, mode = MODES[v];
      var left = '<div class="viz-box s62-viz">' + y4PropBoxesSVG(VALS, { mode: mode }) +
        '<div class="s62-bcap">2 : 3 = 4 : 6 → ‘2 대 3은 4 대 6과 같다’ (두 비의 비율이 같아요!)</div></div>';
      var right = '<div class="s62-ctlrow"><span class="s62-clab">색깔로 이름을 확인해 보세요!</span>' +
        BTNS.map(function (t, i) { return '<button type="button" class="s62-btn' + (v === i ? ' on' : '') + '" data-y4c3-view="' + i + '">' + t + '</button>'; }).join('') + '</div>' +
        (v === 0 ? '<div class="s62-steps">' +
          s62Step('①', '<b>전항</b> — ‘:’의 앞에 있는 항 → 2와 4', true) +
          s62Step('②', '<b>후항</b> — ‘:’의 뒤에 있는 항 → 3과 6', true) +
          '</div><div class="s62-big">2 : 3 = 4 : 6</div><div class="s62-why">💡 비례식은 두 비가 같다는 뜻! ‘:’ 앞이 전항, 뒤가 후항이에요.</div>'
          : v === 1 ? '<div class="s62-steps">' +
            s62Step('①', '<b>외항</b> — 비례식의 <b>양 끝(바깥쪽)</b>에 있는 두 항', true) +
            s62Step('②', '2 : 3 = 4 : 6에서 양 끝 → <b>2와 6</b>', true) +
            s62Step('③', '외항의 곱: 2 × 6 = <b>12</b>', true) +
            '</div><div class="s62-big">외항: 2, 6</div><div class="s62-why">💡 ‘외(바깥)’항 = 비례식의 바깥쪽 두 항! 양 끝을 기억해요.</div>'
            : '<div class="s62-steps">' +
              s62Step('①', '<b>내항</b> — 비례식의 <b>가운데(안쪽)</b>에 있는 두 항', true) +
              s62Step('②', '2 : 3 = 4 : 6에서 가운데 → <b>3과 4</b>', true) +
              s62Step('③', '내항의 곱: 3 × 4 = <b>12</b>', true) +
              '</div><div class="s62-big">내항: 3, 4</div><div class="s62-why">💡 ‘내(안)’항 = 비례식의 가운데 두 항! 외항의 곱 12와 같아요.</div>') +
        '<div class="s62-keybox">📍 정리: 전항 = 각 비의 <b>앞</b>(2, 4) · 후항 = 각 비의 <b>뒤</b>(3, 6) · 외항 = <b>양 끝</b>(2, 6) · 내항 = <b>가운데</b>(3, 4)</div>' +
        s62Link('y4', 0, '개념 ① 비의 성질 (바 모델)');
      root.innerHTML = '<div class="cc-title"><span class="badge">4단원 개념 ③</span> 비례식의 뜻 — 전항·후항·외항·내항을 색깔로!</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">2 : 3 = 4 : 6</span><span class="s62-hintpill">외항은 양 끝, 내항은 가운데</span></div>' +
        s62Split(left, right, true);
      root.querySelectorAll('[data-y4c3-view]').forEach(function (bt) { bt.addEventListener('click', function () { S62.sb.y4c3.view = Number(bt.getAttribute('data-y4c3-view')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      s62WireJump(root);
    }
    paint();
  }

  /* ---------- 비례식 성질 SVG — 외항의 곱(위 호) · 내항의 곱(아래 호) ---------- */
  function y4PropProductSVG(showOuter, showInner) {
    var W = 320, VH = 178, yTop = 66, bh = 40, bw = 44, xs = [42, 100, 220, 278];
    var vals = [2, 3, 4, 6];
    var s = '<svg class="r4-svg s52-svg s62-shape s62-shape-s" viewBox="0 0 ' + W + ' ' + VH + '" role="img" aria-label="비례식 2 : 3 = 4 : 6 외항의 곱과 내항의 곱">';
    s += '<text x="71" y="' + (yTop + 29) + '" text-anchor="middle" font-size="24" font-weight="900" fill="#0b1930">:</text>';
    s += '<text x="160" y="' + (yTop + 29) + '" text-anchor="middle" font-size="26" font-weight="900" fill="#0b1930">=</text>';
    s += '<text x="249" y="' + (yTop + 29) + '" text-anchor="middle" font-size="24" font-weight="900" fill="#0b1930">:</text>';
    for (var i = 0; i < 4; i++) {
      var outer = (i === 0 || i === 3), inner = (i === 1 || i === 2);
      var on = (outer && showOuter) || (inner && showInner);
      var f = outer && showOuter ? '#fee2e2' : inner && showInner ? '#dcfce7' : '#ffffff';
      var st = outer && showOuter ? '#dc2626' : inner && showInner ? '#16a34a' : '#94a3b8';
      s += '<rect x="' + (xs[i] - bw / 2) + '" y="' + yTop + '" width="' + bw + '" height="' + bh + '" rx="10" fill="' + f + '" stroke="' + st + '" stroke-width="2.6"' + (on ? '' : ' opacity="0.55"') + '/>';
      s += '<text x="' + xs[i] + '" y="' + (yTop + 29) + '" text-anchor="middle" font-size="23" font-weight="900" fill="#0b1930"' + (on ? '' : ' opacity="0.5"') + '>' + vals[i] + '</text>';
    }
    /* 외항 호 (위) */
    var oo = showOuter ? 1 : 0.22;
    s += '<path d="M 42 ' + (yTop - 6) + ' Q 160 10 278 ' + (yTop - 6) + '" fill="none" stroke="#dc2626" stroke-width="3.4" stroke-linecap="round" opacity="' + oo + '"/>';
    s += '<text x="160" y="26" text-anchor="middle" font-size="14" font-weight="900" fill="#b91c1c" opacity="' + oo + '">외항의 곱: 2 × 6 = 12</text>';
    /* 내항 호 (아래) */
    var oi = showInner ? 1 : 0.22;
    s += '<path d="M 100 ' + (yTop + bh + 8) + ' Q 160 ' + (VH - 16) + ' 220 ' + (yTop + bh + 8) + '" fill="none" stroke="#16a34a" stroke-width="3.4" stroke-linecap="round" opacity="' + oi + '"/>';
    s += '<text x="160" y="' + (VH - 4) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#15803d" opacity="' + oi + '">내항의 곱: 3 × 4 = 12</text>';
    return s + '</svg>';
  }

  /* ---------- 4단원 개념 ④ : 비례식의 성질 — 외항의 곱 = 내항의 곱 ---------- */
  function cardY4c4(root) {
    if (!S62.sb.y4c4) S62.sb.y4c4 = { step: 0 };
    function paint() {
      var s = S62.sb.y4c4.step;
      var showOuter = s >= 1, showInner = s >= 2;
      var left = '<div class="viz-box s62-viz">' + y4PropProductSVG(showOuter, showInner) +
        (s >= 2 ? '<div class="s62-eqpill">12 = 12 ✓ 외항의 곱 = 내항의 곱!</div>' : '<div class="s62-bcap">' + (s === 0 ? '비례식 2 : 3 = 4 : 6 — 무엇이 같을까요?' : s === 1 ? '외항끼리 곱하면 2 × 6 = 12! 이제 내항끼리 곱해 봐요.' : '') + '</div>') +
        (s === 3 ? '<div class="s62-big">3 : 4 = □ : 8 → □ = <b>6</b></div>' : '') + '</div>';
      var right = '<div class="s62-steps">' +
        s62Step('①', '비례식 <b>2 : 3 = 4 : 6</b> — 외항은 양 끝(2, 6), 내항은 가운데(3, 4)', true) +
        s62Step('②', '외항끼리 곱하기: 2 × 6 = <b>12</b>', s >= 1) +
        s62Step('③', '내항끼리 곱하기: 3 × 4 = <b>12</b> → <b>같아요!</b>', s >= 2) +
        s62Step('④', '<b>□ 구하기</b>: 3 : 4 = □ : 8 → □ × 4 = 3 × 8 = 24 → □ = 24 ÷ 4 = <b>6</b>', s >= 3) +
        '</div>' +
        '<div class="s62-why">💡 왜 같을까? 4 : 6은 2 : 3에 2를 곱한 비! → 2 × (3×2) = (2×2) × 3 → 곱하는 세 수(2, 3, 2)가 똑같아요.</div>' +
        '<div class="s62-keybox">📐 비례식의 성질: <b>외항의 곱 = 내항의 곱</b> → ' + (s >= 3 ? '3 : 4 = 6 : 8 (3×8 = 4×6 = 24 ✓)' : '모르는 항은 곱을 나눠서 구해요!') + '</div>' +
        '<div class="s62-warn">🚨 이웃한 두 항(2×3, 4×6)끼리 곱하면 안 돼요. 양 끝 × 양 끝, 가운데 × 가운데!</div>' +
        s62Link('y4', 2, '개념 ③ 비례식의 뜻 (전항·후항·외항·내항)') +
        s62BtnRow('data-y4c4-prev="1"', 'data-y4c4-step="1"', '', s, 3);
      root.innerHTML = '<div class="cc-title"><span class="badge">4단원 개념 ④</span> ★ 비례식의 성질 — 외항의 곱 = 내항의 곱!</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + (s < 3 ? '2 : 3 = 4 : 6 → 2×6 ? 3×4' : '3 : 4 = □ : 8') + '</span><span class="s62-hintpill">' + (s + 1) + ' / 4 단계</span></div>' +
        s62Split(left, right, true);
      root.querySelectorAll('[data-y4c4-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y4c4.step < 3) { S62.sb.y4c4.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y4c4-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y4c4.step > 0) { S62.sb.y4c4.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      s62WireJump(root);
    }
    paint();
  }

  /* ---------- 4단원 개념 ⑤ : 비례배분 — 싱가포르 바 모델 ---------- */
  function cardY4c5(root) {
    var POOL = [[30, 2, 3], [40, 3, 5], [24, 1, 3], [35, 2, 5], [45, 4, 5], [28, 3, 4], [32, 3, 5], [60, 4, 6]];
    if (!S62.sb.y4c5) S62.sb.y4c5 = { ex: 0, step: 0 };
    function paint() {
      var st = S62.sb.y4c5, ex = POOL[st.ex], T = ex[0], a = ex[1], b = ex[2], sum = a + b, u = T / sum, s = st.step;
      var blocks = '';
      for (var i = 0; i < sum; i++) blocks += '<i class="' + (i < a ? 'red' : 'blue') + '">' + (s >= 1 ? u : '?') + '</i>';
      var left = '<div class="viz-box s62-viz">' +
        '<div class="s62-hintpill">전체 ' + T + '개 = ' + sum + '몫 (' + a + ' : ' + b + ')</div>' +
        '<div class="s62-bibunwrap">' + blocks + '</div>' +
        '<div class="s62-bibunlab">' +
        '<span style="flex:' + a + ';color:#b91c1c">' + (s >= 2 ? '사탕 ' + a + '몫 = ' + (a * u) + '개' : a + '몫') + '</span>' +
        '<span style="flex:' + b + ';color:#1d4ed8">' + (s >= 2 ? '초콜릿 ' + b + '몫 = ' + (b * u) + '개' : b + '몫') + '</span></div>' +
        '<div class="s62-big">' + (s === 0 ? T + '개를 ' + a + ' : ' + b + '로 → 모두 몇 몫?'
          : s === 1 ? T + ' ÷ ' + sum + ' = <b>' + u + '</b>개 (한 몫!)'
            : (a * u) + '개, ' + (b * u) + '개 → ' + (a * u) + ' + ' + (b * u) + ' = ' + T + ' ✓') + '</div>' +
        '<div class="s62-bcap">' + (s === 0 ? '비 ' + a + ' : ' + b + ' → 모두 ' + a + ' + ' + b + ' = ' + sum + '몫으로 나눠요!' : s === 1 ? '전체 ' + T + '개를 똑같이 ' + sum + '몫으로 나누면 한 몫은 ' + u + '개!' : '한 몫 ' + u + '개 × ' + a + '몫 = ' + (a * u) + '개, × ' + b + '몫 = ' + (b * u) + '개!') + '</div></div>';
      var right = '<div class="s62-steps">' +
        s62Step('①', '전체는 모두 몇 몫? ' + a + ' + ' + b + ' = <b>' + sum + '몫</b>', true) +
        s62Step('②', '한 몫의 크기: ' + T + ' ÷ ' + sum + ' = <b>' + u + '</b>개', s >= 1) +
        s62Step('③', '차지하는 몫만큼 곱하기: ' + u + ' × ' + a + ' = <b>' + (a * u) + '</b>개, ' + u + ' × ' + b + ' = <b>' + (b * u) + '</b>개', s >= 2) +
        s62Step('④', '확인: ' + (a * u) + ' + ' + (b * u) + ' = ' + T + ' ✓ (' + a + ' : ' + b + ' = ' + (a * u) + ' : ' + (b * u) + ')', s >= 2) +
        '</div>' +
        '<div class="s62-why">💡 비례배분: <b>전체 ÷ (몫의 합) = 한 몫</b> → 한 몫 × 구하는 몫!</div>' +
        '<div class="s62-warn">🚨 전체를 ' + a + '로도 ' + b + '로도 나누지 말고 <b>몫의 합 ' + sum + '으로</b> 나눠요!</div>' +
        s62Link('y4', 0, '개념 ① 비의 성질 (바 모델)') +
        s62BtnRow('data-y4c5-prev="1"', 'data-y4c5-step="1"', 'data-y4c5-new="1"', s, 2);
      root.innerHTML = '<div class="cc-title"><span class="badge">4단원 개념 ⑤</span> 비례배분 — 전체를 주어진 비로 나누기 (바 모델!)</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + T + '개를 ' + a + ' : ' + b + '로</span><span class="s62-hintpill">' + (s + 1) + ' / 3 단계</span></div>' +
        s62Split(left, right);
      root.querySelectorAll('[data-y4c5-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y4c5.step < 2) { S62.sb.y4c5.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y4c5-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y4c5.step > 0) { S62.sb.y4c5.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y4c5-new]').forEach(function (bt) { bt.addEventListener('click', function () { var nx = Math.floor(Math.random() * POOL.length); if (nx === S62.sb.y4c5.ex) nx = (nx + 1) % POOL.length; S62.sb.y4c5 = { ex: nx, step: 0 }; try { SFX.swoosh(); } catch (e) {} paint(); }); });
      s62WireJump(root);
    }
    paint();
  }

  /* ---------- 4단원 개념 ⑥ : 실전 정리 + 중1 예고 (방정식·정비례) ---------- */
  function cardY4c6(root) {
    if (!S62.sb.y4c6) S62.sb.y4c6 = { step: 0 };
    function paint() {
      var s = S62.sb.y4c6.step;
      var CARD = [
        '<div class="s62-sumh">① 비의 성질</div><div class="s62-sumeq">2 : 3 = <b>4 : 6</b> = 6 : 9</div><div class="s62-bcap">전항·후항에 0이 아닌 <b>같은 수를 곱하거나 나누어도</b> 비율은 그대로!</div>',
        '<div class="s62-sumh">② 간단한 자연수의 비</div><div class="s62-sumeq">0.4 : 0.6 → ×10 → 4 : 6 → ÷2 → <b>2 : 3</b></div><div class="s62-bcap">소수는 ×10(×100), 분수는 통분 → 분모 곱하기, 자연수는 최대공약수로 나누기!</div>',
        '<div class="s62-sumh">③ 비례식의 성질</div><div class="s62-sumeq">3 : 4 = 9 : 12 → 3 × 12 = 4 × 9 = <b>36</b></div><div class="s62-bcap"><b>외항의 곱 = 내항의 곱</b>! 모르는 항은 곱을 나눠서 구해요: □ × 4 = 3 × 8 → □ = 6</div>',
        '<div class="s62-sumh">④ 비례배분</div><div class="s62-sumeq">30개를 2 : 3 → 한 몫 6개 → <b>12개, 18개</b></div><div class="s62-bcap">전체 ÷ (몫의 합) = 한 몫 → 한 몫 × 차지하는 몫! 12 + 18 = 30 ✓</div>'
      ];
      var left = '<div class="viz-box s62-viz"><div class="s62-sumcard">' + CARD[s] + '</div>' +
        '<div class="s62-next61">🔗 중1 예고: 중학교에서는 <b>방정식</b>으로 □를 구하고, <b>정비례(y = ax)</b>·반비례를 배워요!</div></div>';
      var right = '<div class="s62-steps">' +
        s62Step('①', '비의 성질: 전항·후항에 같은 수를 곱하거나 나누기 → 비율 그대로.', s >= 0) +
        s62Step('②', '간단한 자연수의 비: 소수 ×10 · 분수 통분 · 자연수 최대공약수.', s >= 1) +
        s62Step('③', '비례식의 성질: 외항의 곱 = 내항의 곱 → □ 구하기.', s >= 2) +
        s62Step('④', '비례배분: 전체 ÷ (몫의 합) = 한 몫 → 한 몫 × 구하는 몫.', s >= 3) +
        '</div>' +
        '<div class="s62-why">💡 네 가지 도구를 기억해요: <b>비의 성질 · 간단한 비 · 외항의 곱 = 내항의 곱 · 비례배분</b>!</div>' +
        s62Link('y4', 0, '개념 ① 비의 성질 (바 모델)') +
        s62BtnRow('data-y4c6-prev="1"', 'data-y4c6-step="1"', '', s, 3);
      root.innerHTML = '<div class="cc-title"><span class="badge">4단원 개념 ⑥</span> 비례식과 비례배분 실전 정리 + 🔗 중1 예고</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + (s + 1) + ' / 4 단계</span><span class="s62-hintpill">네 가지 도구를 차례로 확인해요!</span></div>' +
        s62Split(left, right);
      root.querySelectorAll('[data-y4c6-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y4c6.step < 3) { S62.sb.y4c6.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y4c6-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y4c6.step > 0) { S62.sb.y4c6.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      s62WireJump(root);
    }
    paint();
  }

  /* ============================================================
     6-2 인터랙티브 개념 카드 — 5단원 원의 둘레와 넓이 (6장 · v5.10.1)
     ① 원주와 지름 (원을 굴려 펴기 · 원주율 3.14) ② 원주 구하기 (지름↔반지름×2 함정)
     ③ 원의 넓이 어림하기 (안·밖 정사각형) ④ ★ 원 → 직사각형 (8·16·32조각)
     ⑤ 여러 가지 원의 넓이 (반원·사분원·도넛·모서리) ⑥ 실전 정리 + 중1 예고 (π)
     ============================================================ */

  /* ---------- 5단원 개념 ① : 원을 한 바퀴 굴려 직선으로 펴기 ---------- */
  function y5c1RollSVG(step) {
    var W = 320, VH = 184;
    var cx = 72, cy = 74, R = 36; /* 지름 72 px = 10 cm */
    var x0 = 30, yL = 150, L = 3.14 * 2 * R; /* 226.1 px */
    var s = '<svg class="r4-svg s52-svg s62-shape" viewBox="0 0 ' + W + ' ' + VH + '" role="img" aria-label="원을 굴려 원주를 직선으로 펴기">';
    /* 위쪽 안내 글 */
    if (step === 1) s += '<text x="160" y="20" text-anchor="middle" font-size="13.5" font-weight="900" fill="#1e3a8a">원을 한 바퀴 굴리면 → 직선으로 펴져요!</text>';
    if (step === 2) {
      s += '<text x="160" y="18" text-anchor="middle" font-size="13.5" font-weight="900" fill="#1e3a8a">지름 3개 + 조금(0.14) = 3.14개!</text>';
      s += '<text x="160" y="34" text-anchor="middle" font-size="13" font-weight="900" fill="#c2410c">원주 ÷ 지름 = 31.4 ÷ 10 = 3.14</text>';
    }
    if (step === 3) {
      s += '<text x="160" y="18" text-anchor="middle" font-size="13.5" font-weight="900" fill="#1e3a8a">원주 = 지름 × 3.14</text>';
      s += '<text x="160" y="35" text-anchor="middle" font-size="14.5" font-weight="900" fill="#c2410c">10 × 3.14 = 31.4 cm</text>';
    }
    /* 원 */
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="#bfdbfe" stroke="#1e3a8a" stroke-width="2.6"/>';
    s += '<line x1="' + (cx - R) + '" y1="' + cy + '" x2="' + (cx + R) + '" y2="' + cy + '" stroke="#c2410c" stroke-width="3.4" stroke-linecap="round"/>';
    s += '<circle cx="' + (cx - R) + '" cy="' + cy + '" r="4" fill="#c2410c"/><circle cx="' + (cx + R) + '" cy="' + cy + '" r="4" fill="#c2410c"/>';
    s += '<text x="' + cx + '" y="' + (cy + 20) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#9a3412" stroke="#ffffff" stroke-width="3.5" paint-order="stroke">지름 10 cm</text>';
    /* 굴린 직선 (원주) */
    var on = step >= 1;
    s += '<line x1="' + x0 + '" y1="' + yL + '" x2="' + (x0 + L).toFixed(1) + '" y2="' + yL + '" stroke="' + (on ? '#ea580c' : '#cbd5e1') + '" stroke-width="6" stroke-linecap="round"' + (on ? '' : ' opacity="0.5"') + '/>';
    var dpx = 2 * R; /* 지름 1개 = 72 px */
    for (var i = 1; i <= 3; i++) {
      var tx = x0 + i * dpx;
      s += '<line x1="' + tx + '" y1="' + (yL - 8) + '" x2="' + tx + '" y2="' + (yL + 8) + '" stroke="' + (on ? '#9a3412' : '#cbd5e1') + '" stroke-width="2.2"/>';
    }
    s += '<line x1="' + x0 + '" y1="' + (yL - 8) + '" x2="' + x0 + '" y2="' + (yL + 8) + '" stroke="' + (on ? '#9a3412' : '#cbd5e1') + '" stroke-width="2.2"/>';
    if (on) {
      s += '<text x="' + (x0 + dpx / 2) + '" y="' + (yL + 26) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#9a3412">10 cm</text>';
      s += '<text x="' + (x0 + dpx * 1.5) + '" y="' + (yL + 26) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#9a3412">20 cm</text>';
      s += '<text x="' + (x0 + dpx * 2.5) + '" y="' + (yL + 26) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#9a3412">30 cm</text>';
      if (step >= 2) {
        var ex = x0 + L;
        s += '<line x1="' + (x0 + 3 * dpx) + '" y1="' + (yL - 22) + '" x2="' + ex.toFixed(1) + '" y2="' + (yL - 22) + '" stroke="#15803d" stroke-width="2.4"/>';
        s += '<text x="' + (ex + 4).toFixed(1) + '" y="' + (yL - 18) + '" text-anchor="start" font-size="11.5" font-weight="900" fill="#15803d">0.14</text>';
        s += '<text x="' + (x0 + 3 * dpx / 2) + '" y="' + (yL - 28) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#1e3a8a">지름 3개</text>';
      }
    }
    return s + '</svg>';
  }
  function cardY5c1(root) {
    if (!S62.sb.y5c1) S62.sb.y5c1 = { step: 0 };
    function paint() {
      var s = S62.sb.y5c1.step;
      var left = '<div class="viz-box s62-viz">' + y5c1RollSVG(s) +
        '<div class="s62-bcap">' + (s === 0 ? '원의 가장자리(원주)를 자로 잴 수 있을까요? 원을 한 바퀴 굴려 펴 보세요!'
          : s === 1 ? '원을 한 바퀴 굴리면 원주만큼 직선이 그어져요. 지름이 몇 개 들어갈까요?'
            : s === 2 ? '지름 3개(30 cm)보다 조금 더! 원주는 늘 지름의 <b>약 3.14배</b> → 원주율 ≈ 3.14'
              : '원주 = 지름 × 3.14 = 10 × 3.14 = 31.4 cm!') + '</div></div>';
      var right = '<div class="s62-steps">' +
        s62Step('①', '원의 둘레를 <b>원주</b>라고 해요.', true) +
        s62Step('②', '원을 한 바퀴 굴려 펴면 → 원주만큼 직선이 돼요: 지름 <b>3개 + 조금</b>', s >= 1) +
        s62Step('③', '원주 ÷ 지름 = 3.14… → 이 일정한 수를 <b>원주율</b>이라 하고 약 <b>3.14</b>로 계산해요!', s >= 2) +
        s62Step('④', '<b>원주 = 지름 × 3.14</b> → 10 × 3.14 = 31.4 cm', s >= 3) +
        '</div>' +
        '<div class="s62-big">' + (s >= 3 ? '원주 = 지름 × 3.14 = <b>31.4 cm</b>' : s >= 2 ? '원주율 = 원주 ÷ 지름 ≈ 3.14' : '원주 = 지름의 약 3.14배') + '</div>' +
        '<div class="s62-why">💡 어떤 크기의 원이든 <b>원주는 지름의 약 3.14배</b>예요. (정확히 3배가 아니라 조금 더!)</div>' +
        '<div class="s62-warn">🚨 원주율은 원주 ÷ <b>지름</b>이에요. 반지름으로 나누면 6.28(2배)이 돼요!</div>' +
        s62BtnRow('data-y5c1-prev="1"', 'data-y5c1-step="1"', '', s, 3);
      root.innerHTML = '<div class="cc-title"><span class="badge">5단원 개념 ①</span> 원주와 지름의 관계 — 원을 굴려 펴면 3.14바퀴!</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + (s >= 2 ? '원주율 ≈ 3.14' : '원주 = ?') + '</span><span class="s62-hintpill">' + (s + 1) + ' / 4 단계</span></div>' +
        s62Split(left, right);
      root.querySelectorAll('[data-y5c1-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y5c1.step < 3) { S62.sb.y5c1.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y5c1-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y5c1.step > 0) { S62.sb.y5c1.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
    }
    paint();
  }

  /* ---------- 5단원 개념 ② : 원주 구하기 (지름 ↔ 반지름×2 함정) ---------- */
  function y5c2CircleSVG(mode) {
    var W = 320, VH = 164;
    var cx = 160, cy = 84, R = 44; /* 반지름 5 cm → 44 px (1 cm ≈ 8.8 px) */
    var s = '<svg class="r4-svg s52-svg s62-shape" viewBox="0 0 ' + W + ' ' + VH + '" role="img" aria-label="' + (mode === 0 ? '지름이 주어진 원' : '반지름이 주어진 원') + '">';
    s += '<text x="160" y="20" text-anchor="middle" font-size="14" font-weight="900" fill="#1e3a8a">' + (mode === 0 ? '지름이 10 cm 주어졌어요' : '반지름이 5 cm 주어졌어요') + '</text>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="#bfdbfe" fill-opacity="0.55" stroke="#1e3a8a" stroke-width="2.6"/>';
    if (mode === 0) {
      s += '<line x1="' + (cx - R) + '" y1="' + cy + '" x2="' + (cx + R) + '" y2="' + cy + '" stroke="#c2410c" stroke-width="4" stroke-linecap="round"/>';
      s += '<text x="' + cx + '" y="' + (cy - 8) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#9a3412">지름 10 cm</text>';
    } else {
      s += '<line x1="' + (cx - R) + '" y1="' + cy + '" x2="' + (cx + R) + '" y2="' + cy + '" stroke="#94a3b8" stroke-width="2.2" stroke-dasharray="5 4"/>';
      s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + R) + '" y2="' + cy + '" stroke="#c2410c" stroke-width="4" stroke-linecap="round"/>';
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="4.5" fill="#c2410c"/>';
      s += '<text x="' + (cx + R / 2) + '" y="' + (cy - 10) + '" text-anchor="middle" font-size="13.5" font-weight="900" fill="#9a3412">반지름 5 cm</text>';
      s += '<text x="' + (cx - R / 2) + '" y="' + (cy - 10) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#64748b">? cm</text>';
    }
    s += '<text x="160" y="' + (VH - 8) + '" text-anchor="middle" font-size="13.5" font-weight="900" fill="#0b1930">원주 = ' + (mode === 0 ? '10' : '5 × 2') + ' × 3.14</text>';
    return s + '</svg>';
  }
  function cardY5c2(root) {
    if (!S62.sb.y5c2) S62.sb.y5c2 = { mode: 0, step: 0 };
    function paint() {
      var st = S62.sb.y5c2, mode = st.mode, s = st.step;
      var left = '<div class="viz-box s62-viz">' + y5c2CircleSVG(mode) + '</div>';
      var STEPS = mode === 0 ? [
        ['지름이 <b>10 cm</b> 그대로! 원주 = 지름 × 3.14 = 10 × 3.14', '원주 = 10 × 3.14 = <b>31.4 cm</b>', '확인: 반지름은 10 ÷ 2 = 5 cm → 5 × 3.14 = 15.7 cm는 원주의 절반이라 틀려요!']
      ] : [
        ['반지름 5 cm → <b>지름 = 반지름 × 2 = 10 cm</b> 먼저!', '원주 = 지름 × 3.14 = 10 × 3.14 = <b>31.4 cm</b>', '함정 주의: 반지름 5 cm에 3.14만 곱한 15.7 cm는 원주의 <b>절반</b>이에요!']
      ];
      var S = STEPS[0];
      var right = '<div class="s62-ctlrow"><span class="s62-clab">어떤 것이 주어졌나요?</span>' +
        '<button type="button" class="s62-btn' + (mode === 0 ? ' on' : '') + '" data-y5c2-mode="0">지름이 주어짐</button>' +
        '<button type="button" class="s62-btn' + (mode === 1 ? ' on' : '') + '" data-y5c2-mode="1">반지름이 주어짐</button>' +
        '</div>' +
        '<div class="s62-steps">' +
        s62Step('①', S[0], true) +
        s62Step('②', S[1], s >= 1) +
        s62Step('③', S[2], s >= 2) +
        '</div>' +
        '<div class="s62-big">' + (s >= 1 ? '원주 = <b>31.4 cm</b>' : '원주 = ?') + '</div>' +
        '<div class="s62-why">💡 원주 = <b>지름</b> × 3.14! 반지름이 주어지면 <b>× 2</b> 해서 지름부터 구해요.</div>' +
        '<div class="s62-warn">🚨 반지름에 3.14만 곱하면(15.7 cm) 지름의 절반밖에 안 돼요!</div>' +
        s62Link('y5', 0, '개념 ① 원주와 지름의 관계 (원 굴리기)') +
        s62BtnRow('data-y5c2-prev="1"', 'data-y5c2-step="1"', '', s, 2);
      root.innerHTML = '<div class="cc-title"><span class="badge">5단원 개념 ②</span> 원주 구하기 — 지름 ↔ 반지름×2 함정 주의!</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + (mode === 0 ? '지름 10 cm' : '반지름 5 cm') + ' → 원주</span><span class="s62-hintpill">' + (s + 1) + ' / 3 단계</span></div>' +
        s62Split(left, right, true);
      root.querySelectorAll('[data-y5c2-mode]').forEach(function (bt) { bt.addEventListener('click', function () { S62.sb.y5c2 = { mode: Number(bt.getAttribute('data-y5c2-mode')), step: 0 }; try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-y5c2-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y5c2.step < 2) { S62.sb.y5c2.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y5c2-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y5c2.step > 0) { S62.sb.y5c2.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      s62WireJump(root);
    }
    paint();
  }

  /* ---------- 5단원 개념 ③ : 원의 넓이 어림하기 (안·밖 정사각형) ---------- */
  function y5c3ApproxSVG(step) {
    var W = 320, VH = 190;
    var cx = 160, cy = 96, R = 60; /* 10 cm = 60 px */
    var s = '<svg class="r4-svg s52-svg s62-shape s62-shape-s" viewBox="0 0 ' + W + ' ' + VH + '" role="img" aria-label="원 안과 밖의 정사각형으로 넓이 어림하기">';
    /* 바깥 정사각형 (한 변 20 cm) */
    s += '<rect x="' + (cx - R) + '" y="' + (cy - R) + '" width="' + (2 * R) + '" height="' + (2 * R) + '" fill="' + (step === 0 || step === 2 ? '#dbeafe' : '#f1f5f9') + '" fill-opacity="' + (step === 0 || step === 2 ? '0.85' : '0.4') + '" stroke="' + (step === 0 || step === 2 ? '#1d4ed8' : '#cbd5e1') + '" stroke-width="2.6"/>';
    /* 안쪽 정사각형 (마름모, 대각선 20 cm) */
    s += '<polygon points="' + cx + ',' + (cy - R) + ' ' + (cx + R) + ',' + cy + ' ' + cx + ',' + (cy + R) + ' ' + (cx - R) + ',' + cy + '" fill="' + (step === 1 || step === 2 ? '#fde68a' : '#f1f5f9') + '" fill-opacity="' + (step === 1 || step === 2 ? '0.9' : '0.35') + '" stroke="' + (step === 1 || step === 2 ? '#b45309' : '#cbd5e1') + '" stroke-width="2.6"/>';
    /* 원 */
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="#60a5fa" fill-opacity="0.45" stroke="#1e3a8a" stroke-width="2.8"/>';
    if (step === 0) s += '<text x="160" y="24" text-anchor="middle" font-size="13.5" font-weight="900" fill="#1d4ed8">원 밖 정사각형: 한 변 20 cm → 400 cm²</text>';
    if (step === 1) s += '<text x="160" y="24" text-anchor="middle" font-size="13.5" font-weight="900" fill="#b45309">원 안 정사각형(마름모): (20 × 20) ÷ 2 = 200 cm²</text>';
    if (step === 2) {
      s += '<text x="160" y="22" text-anchor="middle" font-size="13.5" font-weight="900" fill="#0b1930">200 cm² &lt; 원의 넓이 &lt; 400 cm²</text>';
      s += '<text x="160" y="' + (VH - 8) + '" text-anchor="middle" font-size="13.5" font-weight="900" fill="#c2410c">실제 넓이 = 10 × 10 × 3.14 = 314 cm² (사이에 딱!)</text>';
    }
    if (step < 2) s += '<text x="160" y="' + (VH - 8) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#475569">원의 넓이는 이 정사각형과 저 정사각형 사이!</text>';
    return s + '</svg>';
  }
  function cardY5c3(root) {
    if (!S62.sb.y5c3) S62.sb.y5c3 = { step: 0 };
    function paint() {
      var s = S62.sb.y5c3.step;
      var left = '<div class="viz-box s62-viz">' + y5c3ApproxSVG(s) + '</div>';
      var right = '<div class="s62-steps">' +
        s62Step('①', '<b>원 밖</b> 정사각형: 한 변이 지름 20 cm → 20 × 20 = <b>400 cm²</b>. 원은 이보다 작아요!', true) +
        s62Step('②', '<b>원 안</b> 정사각형(마름모): 대각선이 지름 20 cm → (20 × 20) ÷ 2 = <b>200 cm²</b>. 원은 이보다 커요!', s >= 1) +
        s62Step('③', '200 cm² < 원의 넓이 < 400 cm² → 실제로 10 × 10 × 3.14 = <b>314 cm²</b>!', s >= 2) +
        '</div>' +
        '<div class="s62-big">' + (s >= 2 ? '200 < <b>314</b> < 400' : '원의 넓이는 얼마쯤일까?') + '</div>' +
        '<div class="s62-why">💡 원은 <b>안쪽 정사각형(2r²)보다 크고 바깥쪽 정사각형(4r²)보다 작아요</b> → 넓이는 200과 400 사이!</div>' +
        '<div class="s62-warn">🚨 안쪽 정사각형 200 cm²를 원의 넓이라고 하면 안 돼요. 원이 그보다 커요!</div>' +
        s62Link('y5', 0, '개념 ① 원주와 지름의 관계 (원 굴리기)') +
        s62BtnRow('data-y5c3-prev="1"', 'data-y5c3-step="1"', '', s, 2);
      root.innerHTML = '<div class="cc-title"><span class="badge">5단원 개념 ③</span> 원의 넓이 어림하기 — 안·밖 정사각형 사이에 끼워 보기!</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">반지름 10 cm인 원</span><span class="s62-hintpill">' + (s + 1) + ' / 3 단계</span></div>' +
        s62Split(left, right, true);
      root.querySelectorAll('[data-y5c3-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y5c3.step < 2) { S62.sb.y5c3.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y5c3-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y5c3.step > 0) { S62.sb.y5c3.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      s62WireJump(root);
    }
    paint();
  }

  /* ---------- 5단원 개념 ④ : 원을 직사각형으로 잘라 붙이기 (8·16·32조각) ---------- */
  function y5c4RectSVG(n, step) {
    var W = 340, VH = 196, R = 70;
    var al = Math.PI / n;
    var s = '<svg class="r4-svg s52-svg s62-shape s62-shape-s" viewBox="0 0 ' + W + ' ' + VH + '" role="img" aria-label="원을 ' + n + '조각으로 잘라 직사각형으로 바꾸기">';
    var C1 = '#60a5fa', C2 = '#fb923c', ST = '#1e3a8a';
    if (step === 0) {
      var cx = 170, cy = 98;
      for (var j = 0; j < n; j++) {
        var t0 = 2 * Math.PI * j / n, t1 = 2 * Math.PI * (j + 1) / n;
        var x1 = (cx + R * Math.cos(t0)).toFixed(1), y1 = (cy + R * Math.sin(t0)).toFixed(1);
        var x2 = (cx + R * Math.cos(t1)).toFixed(1), y2 = (cy + R * Math.sin(t1)).toFixed(1);
        s += '<path d="M ' + cx + ' ' + cy + ' L ' + x1 + ' ' + y1 + ' A ' + R + ' ' + R + ' 0 0 1 ' + x2 + ' ' + y2 + ' Z" fill="' + (j % 2 ? C2 : C1) + '" stroke="' + ST + '" stroke-width="1.1" stroke-linejoin="round"/>';
      }
      s += '<text x="170" y="' + (VH - 10) + '" text-anchor="middle" font-size="13.5" font-weight="900" fill="#1e3a8a">원을 똑같이 ' + n + '조각으로 잘랐어요!</text>';
      return s + '</svg>';
    }
    var sn = Math.sin(al), cn = Math.cos(al);
    var chord = 2 * R * sn, width = (n / 2 + 0.5) * chord;
    var x0 = (W - width) / 2;
    var yTop = 34, yBase = yTop + R;
    for (var k = 0; k < n; k++) {
      if (k % 2 === 0) {
        var ax = x0 + (k / 2 + 0.5) * chord, ay = yBase;
        var lx = (ax - R * sn).toFixed(1), ly = (ay - R * cn).toFixed(1), rx = (ax + R * sn).toFixed(1), ry = (ay - R * cn).toFixed(1);
        s += '<path d="M ' + ax.toFixed(1) + ' ' + ay + ' L ' + lx + ' ' + ly + ' A ' + R + ' ' + R + ' 0 0 1 ' + rx + ' ' + ry + ' Z" fill="' + C1 + '" stroke="' + ST + '" stroke-width="1" stroke-linejoin="round"/>';
      } else {
        var bx2 = x0 + ((k - 1) / 2 + 1) * chord, by2 = yTop;
        var lx2 = (bx2 - R * sn).toFixed(1), ly2 = (by2 + R * cn).toFixed(1), rx2 = (bx2 + R * sn).toFixed(1), ry2 = (by2 + R * cn).toFixed(1);
        s += '<path d="M ' + bx2.toFixed(1) + ' ' + by2 + ' L ' + rx2 + ' ' + ry2 + ' A ' + R + ' ' + R + ' 0 0 1 ' + lx2 + ' ' + ly2 + ' Z" fill="' + C2 + '" stroke="' + ST + '" stroke-width="1" stroke-linejoin="round"/>';
      }
    }
    if (step >= 2) {
      var xr = x0 + width;
      var yA = yBase + 20;
      s += '<line x1="' + x0.toFixed(1) + '" y1="' + yA + '" x2="' + xr.toFixed(1) + '" y2="' + yA + '" stroke="#c2410c" stroke-width="2.6" stroke-linecap="round"/>';
      s += '<line x1="' + x0.toFixed(1) + '" y1="' + (yA - 6) + '" x2="' + x0.toFixed(1) + '" y2="' + (yA + 6) + '" stroke="#c2410c" stroke-width="2.2"/>';
      s += '<line x1="' + xr.toFixed(1) + '" y1="' + (yA - 6) + '" x2="' + xr.toFixed(1) + '" y2="' + (yA + 6) + '" stroke="#c2410c" stroke-width="2.2"/>';
      s += '<text x="' + (x0 + width / 2).toFixed(1) + '" y="' + (yA + 20) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#9a3412">밑변 = 원주 ÷ 2 = 반지름 × 3.14</text>';
      var xv = xr + 10;
      s += '<line x1="' + xv.toFixed(1) + '" y1="' + yTop + '" x2="' + xv.toFixed(1) + '" y2="' + yBase + '" stroke="#15803d" stroke-width="2.6" stroke-linecap="round"/>';
      s += '<line x1="' + (xv - 6).toFixed(1) + '" y1="' + yTop + '" x2="' + (xv + 6).toFixed(1) + '" y2="' + yTop + '" stroke="#15803d" stroke-width="2.2"/>';
      s += '<line x1="' + (xv - 6).toFixed(1) + '" y1="' + yBase + '" x2="' + (xv + 6).toFixed(1) + '" y2="' + yBase + '" stroke="#15803d" stroke-width="2.2"/>';
      s += '<text x="' + (xv + 5).toFixed(1) + '" y="' + (yTop + R / 2 + 4) + '" text-anchor="start" font-size="11.5" font-weight="900" fill="#15803d">높이</text>';
    } else {
      s += '<text x="170" y="' + (VH - 12) + '" text-anchor="middle" font-size="13.5" font-weight="900" fill="#1e3a8a">조각을 엇갈리게 붙이면 직사각형 모양으로 변해요!</text>';
    }
    return s + '</svg>';
  }
  function cardY5c4(root) {
    if (!S62.sb.y5c4) S62.sb.y5c4 = { n: 8, step: 0 };
    function paint() {
      var st = S62.sb.y5c4, n = st.n, s = st.step;
      var left = '<div class="viz-box s62-viz">' + y5c4RectSVG(n, s) +
        '<div class="s62-bcap">' + (s === 0 ? '원을 ' + n + '조각으로 잘라요. [다음 단계 ▶]로 펼쳐 붙여 보세요!'
          : s === 1 ? '조각을 번갈아 붙이면 점점 직사각형에 가까워져요! (조각이 많을수록 더 네모!)'
            : '밑변 = 원주 ÷ 2 = 반지름 × 3.14 · 높이 = 반지름 → 넓이 = 반지름 × 반지름 × 3.14!') + '</div></div>';
      var right = '<div class="s62-ctlrow"><span class="s62-clab">조각 수를 바꿔 보세요! (많을수록 직사각형에 가까워요)</span>' +
        [8, 16, 32].map(function (k) { return '<button type="button" class="s62-btn' + (n === k ? ' on' : '') + '" data-y5c4-n="' + k + '">' + k + '조각</button>'; }).join('') + '</div>' +
        '<div class="s62-steps">' +
        s62Step('①', '원을 똑같은 조각으로 잘라요. (' + n + '조각)', true) +
        s62Step('②', '위·아래로 번갈아 붙이면 → 직사각형 모양!', s >= 1) +
        s62Step('③', '밑변 = 원주 ÷ 2 = <b>반지름 × 3.14</b> · 높이 = <b>반지름</b> → 넓이 = (반지름 × 3.14) × 반지름 = <b>반지름 × 반지름 × 3.14</b>', s >= 2) +
        '</div>' +
        '<div class="s62-why">💡 원을 잘라 붙여 만든 직사각형의 <b>가로 = 원주 ÷ 2</b>, <b>세로 = 반지름</b>! 그래서 원의 넓이 = 반지름 × 반지름 × 3.14!</div>' +
        '<div class="s62-warn">🚨 밑변은 원주 전체가 아니라 <b>원주 ÷ 2</b>예요!</div>' +
        s62Link('y5', 2, '개념 ③ 원의 넓이 어림하기') +
        s62BtnRow('data-y5c4-prev="1"', 'data-y5c4-step="1"', '', s, 2);
      root.innerHTML = '<div class="cc-title"><span class="badge">5단원 개념 ④</span> ★ 원을 잘라 직사각형으로! — 8 → 16 → 32조각</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + n + '조각 · 밑변 = 원주 ÷ 2 · 높이 = 반지름</span><span class="s62-hintpill">' + (s + 1) + ' / 3 단계</span></div>' +
        s62Split(left, right, true);
      root.querySelectorAll('[data-y5c4-n]').forEach(function (bt) { bt.addEventListener('click', function () { S62.sb.y5c4.n = Number(bt.getAttribute('data-y5c4-n')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-y5c4-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y5c4.step < 2) { S62.sb.y5c4.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y5c4-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y5c4.step > 0) { S62.sb.y5c4.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      s62WireJump(root);
    }
    paint();
  }

  /* ---------- 5단원 개념 ⑤ : 여러 가지 원의 넓이 (반원·사분원·도넛·모서리) ---------- */
  function y5c5ShapeSVG(tab) {
    var W = 320, VH = 186;
    var s = '<svg class="r4-svg s52-svg s62-shape" viewBox="0 0 ' + W + ' ' + VH + '" role="img" aria-label="' + ['반원', '사분원', '도넛 모양', '정사각형 모서리 부분'][tab] + '">';
    if (tab === 0) {
      var cx = 160, cy = 120, R = 56;
      s += '<path d="M ' + (cx - R) + ' ' + cy + ' A ' + R + ' ' + R + ' 0 0 1 ' + (cx + R) + ' ' + cy + ' Z" fill="#60a5fa" fill-opacity="0.6" stroke="#1e3a8a" stroke-width="2.8"/>';
      s += '<line x1="' + (cx - R) + '" y1="' + cy + '" x2="' + (cx + R) + '" y2="' + cy + '" stroke="#1e3a8a" stroke-width="2.6"/>';
      s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + R) + '" y2="' + cy + '" stroke="#c2410c" stroke-width="3.4" stroke-linecap="round"/>';
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#c2410c"/>';
      s += '<text x="' + (cx + R / 2) + '" y="' + (cy - 10) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#9a3412">r = 10 cm</text>';
      s += '<text x="160" y="158" text-anchor="middle" font-size="13.5" font-weight="900" fill="#0b1930">반원 = 원의 절반</text>';
    } else if (tab === 1) {
      var ox = 110, oy = 120, R2 = 56;
      s += '<circle cx="' + ox + '" cy="' + oy + '" r="' + R2 + '" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6 5"/>';
      s += '<path d="M ' + ox + ' ' + (oy - R2) + ' A ' + R2 + ' ' + R2 + ' 0 0 1 ' + (ox + R2) + ' ' + oy + ' L ' + ox + ' ' + oy + ' Z" fill="#60a5fa" fill-opacity="0.6" stroke="#1e3a8a" stroke-width="2.8"/>';
      s += '<line x1="' + ox + '" y1="' + oy + '" x2="' + (ox + R2) + '" y2="' + oy + '" stroke="#c2410c" stroke-width="3.2" stroke-linecap="round"/>';
      s += '<text x="' + (ox + R2 / 2) + '" y="' + (oy + 18) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#9a3412">r = 10 cm</text>';
      s += '<text x="242" y="62" text-anchor="middle" font-size="13.5" font-weight="900" fill="#0b1930">사분원</text>';
      s += '<text x="242" y="82" text-anchor="middle" font-size="12" font-weight="800" fill="#475569">원의 4분의 1</text>';
      s += '<text x="160" y="' + (VH - 6) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="#475569">점선 = 원 전체 (4등분 중 1조각)</text>';
    } else if (tab === 2) {
      var dcx = 160, dcy = 86, Ro = 62, Ri = 37;
      s += '<circle cx="' + dcx + '" cy="' + dcy + '" r="' + Ro + '" fill="#60a5fa" fill-opacity="0.55" stroke="#1e3a8a" stroke-width="2.8"/>';
      s += '<circle cx="' + dcx + '" cy="' + dcy + '" r="' + Ri + '" fill="#ffffff" stroke="#1e3a8a" stroke-width="2.6"/>';
      s += '<line x1="' + dcx + '" y1="' + dcy + '" x2="' + (dcx + Ro) + '" y2="' + dcy + '" stroke="#c2410c" stroke-width="3" stroke-linecap="round"/>';
      s += '<line x1="' + dcx + '" y1="' + dcy + '" x2="' + (dcx + Ri * 0.72) + '" y2="' + (dcy - Ri * 0.69).toFixed(1) + '" stroke="#15803d" stroke-width="3" stroke-linecap="round"/>';
      s += '<text x="' + (dcx + Ro * 0.55) + '" y="' + (dcy + 19) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#9a3412">R = 10 cm</text>';
      s += '<text x="' + (dcx + Ri * 0.3 + 16) + '" y="' + (dcy - Ri * 0.5 - 10).toFixed(1) + '" text-anchor="start" font-size="12" font-weight="900" fill="#15803d">r = 6 cm</text>';
      s += '<text x="160" y="166" text-anchor="middle" font-size="13" font-weight="900" fill="#0b1930">도넛 = 큰 원 − 구멍(작은 원)</text>';
    } else {
      var sx = 102, sy = 26, S = 116;
      var ox2 = sx, oy2 = sy + S;
      s += '<rect x="' + sx + '" y="' + sy + '" width="' + S + '" height="' + S + '" fill="#ffffff" stroke="#1e3a8a" stroke-width="2.8"/>';
      s += '<path d="M ' + ox2 + ' ' + oy2 + ' L ' + ox2 + ' ' + sy + ' A ' + S + ' ' + S + ' 0 0 1 ' + (sx + S) + ' ' + oy2 + ' Z" fill="#60a5fa" fill-opacity="0.6" stroke="#1e3a8a" stroke-width="2.2"/>';
      s += '<path d="M ' + sx + ' ' + sy + ' L ' + (sx + S) + ' ' + sy + ' L ' + (sx + S) + ' ' + oy2 + ' A ' + S + ' ' + S + ' 0 0 0 ' + sx + ' ' + sy + ' Z" fill="#fbbf24" fill-opacity="0.85" stroke="#b45309" stroke-width="2.6" stroke-linejoin="round"/>';
      s += '<text x="' + (sx + S * 0.8) + '" y="' + (sy + S * 0.2) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#7c2d12">여기!</text>';
      s += '<text x="' + (sx + S * 0.42) + '" y="' + (sy + S * 0.85) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1e3a8a">사분원 (r = 10 cm)</text>';
      s += '<text x="' + (sx + S + 6) + '" y="' + (sy + S / 2 + 4) + '" text-anchor="start" font-size="12" font-weight="900" fill="#1d4ed8">10 cm</text>';
      s += '<text x="160" y="' + (VH - 4) + '" text-anchor="middle" font-size="12.5" font-weight="900" fill="#0b1930">한 변 10 cm 정사각형 − 사분원 = 모서리 부분</text>';
    }
    return s + '</svg>';
  }
  function cardY5c5(root) {
    if (!S62.sb.y5c5) S62.sb.y5c5 = { tab: 0 };
    var TABS = ['반원', '사분원', '도넛', '모서리'];
    function paint() {
      var t = S62.sb.y5c5.tab;
      var D = [
        { eq: '314 ÷ 2 = <b>157 cm²</b>', st: ['원 전체의 넓이: 10 × 10 × 3.14 = 314 cm²', '반원은 <b>절반</b> → 314 ÷ 2 = 157 cm²'], why: '반원은 원 전체의 절반 → 반지름 × 반지름 × 3.14 ÷ 2!', warn: '원 전체(314 cm²)를 그대로 쓰지 말고 ÷ 2!' },
        { eq: '314 ÷ 4 = <b>78.5 cm²</b>', st: ['원 전체의 넓이: 10 × 10 × 3.14 = 314 cm²', '사분원은 <b>4분의 1</b> → 314 ÷ 4 = 78.5 cm²'], why: '사분원은 원 전체의 4분의 1 → 반지름 × 반지름 × 3.14 ÷ 4!', warn: '반원(÷2)이 아니라 사분원(÷4)!' },
        { eq: '(100 − 36) × 3.14 = <b>200.96 cm²</b>', st: ['큰 원: 10 × 10 × 3.14 = 314 cm²', '작은 원(구멍): 6 × 6 × 3.14 = 113.04 cm²', '도넛 = 314 − 113.04 = 200.96 cm²'], why: '도넛(고리)의 넓이 = 큰 원의 넓이 − 구멍(작은 원)의 넓이!', warn: '반지름의 차(10 − 6 = 4)를 제곱하면 안 돼요! (10×10 − 6×6)으로!' },
        { eq: '100 − 78.5 = <b>21.5 cm²</b>', st: ['정사각형: 10 × 10 = 100 cm²', '사분원: 10 × 10 × 3.14 ÷ 4 = 78.5 cm²', '모서리 = 100 − 78.5 = 21.5 cm²'], why: '모서리 부분 = 정사각형 − 사분원! (사분원의 반지름 = 정사각형의 한 변)', warn: '사분원(78.5 cm²)이 아니라, 빼고 남은 모서리 부분(21.5 cm²)을 구해요!' }
      ][t];
      var left = '<div class="viz-box s62-viz">' + y5c5ShapeSVG(t) + '</div>';
      var right = '<div class="s62-ctlrow"><span class="s62-clab">어떤 모양의 넓이를 구해 볼까요?</span>' +
        TABS.map(function (nm, i) { return '<button type="button" class="s62-btn' + (t === i ? ' on' : '') + '" data-y5c5-tab="' + i + '">' + nm + '</button>'; }).join('') + '</div>' +
        '<div class="s62-steps">' +
        D.st.map(function (x, i) { return s62Step(['①', '②', '③'][i], x, true); }).join('') +
        '</div>' +
        '<div class="s62-big">' + D.eq + '</div>' +
        '<div class="s62-why">💡 ' + D.why + '</div>' +
        '<div class="s62-warn">🚨 ' + D.warn + '</div>' +
        s62Link('y5', 2, '개념 ③ 원의 넓이 어림하기');
      root.innerHTML = '<div class="cc-title"><span class="badge">5단원 개념 ⑤</span> 여러 가지 원의 넓이 — 반원 · 사분원 · 도넛 · 모서리</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + TABS[t] + '</span><span class="s62-hintpill">원의 넓이 = 반지름 × 반지름 × 3.14를 응용!</span></div>' +
        s62Split(left, right);
      root.querySelectorAll('[data-y5c5-tab]').forEach(function (bt) { bt.addEventListener('click', function () { S62.sb.y5c5.tab = Number(bt.getAttribute('data-y5c5-tab')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      s62WireJump(root);
    }
    paint();
  }

  /* ---------- 5단원 개념 ⑥ : 실전 정리 + 중1 예고 (π 기호) ---------- */
  function cardY5c6(root) {
    if (!S62.sb.y5c6) S62.sb.y5c6 = { step: 0 };
    function paint() {
      var s = S62.sb.y5c6.step;
      var CARD = [
        '<div class="s62-sumh">① 원주율과 원주</div><div class="s62-sumeq">원주 = 지름 × 3.14</div><div class="s62-bcap">원주는 지름의 약 3.14배! 지름 10 cm → 원주 31.4 cm</div>',
        '<div class="s62-sumh">② 반지름이 주어졌다면?</div><div class="s62-sumeq">지름 = 반지름 × 2 → <b>원주 = 반지름 × 2 × 3.14</b></div><div class="s62-bcap">반지름 5 cm → 지름 10 cm → 원주 31.4 cm (5 × 3.14 = 15.7 ✗ 절반!)</div>',
        '<div class="s62-sumh">③ 원의 넓이</div><div class="s62-sumeq">반지름 × 반지름 × 3.14</div><div class="s62-bcap">원을 잘라 직사각형으로: 밑변 = 원주 ÷ 2 = 반지름 × 3.14, 높이 = 반지름!</div>',
        '<div class="s62-sumh">④ 여러 가지 원의 넓이</div><div class="s62-sumeq">반원 ÷2 · 사분원 ÷4 · 도넛 = 큰 원 − 작은 원</div><div class="s62-bcap">반지름 10 cm: 반원 157 · 사분원 78.5 · 도넛(R 10, r 6) 200.96 · 모서리 21.5 cm²</div>'
      ];
      var left = '<div class="viz-box s62-viz"><div class="s62-sumcard">' + CARD[s] + '</div>' +
        '<div class="s62-next61">🔗 중1 예고: 중학교에서는 원주율을 <b>π(파이)</b> 기호로 써요. 원주 = 2πr, 원의 넓이 = πr²!</div></div>';
      var right = '<div class="s62-steps">' +
        s62Step('①', '원주 = 지름 × 3.14 (원주율 ≈ 3.14).', s >= 0) +
        s62Step('②', '반지름이 주어지면 × 2 해서 지름부터! (함정 주의)', s >= 1) +
        s62Step('③', '원의 넓이 = 반지름 × 반지름 × 3.14 (잘라서 직사각형으로!)', s >= 2) +
        s62Step('④', '반원 ÷ 2 · 사분원 ÷ 4 · 도넛 = 큰 원 − 작은 원 · 모서리 = 정사각형 − 사분원.', s >= 3) +
        '</div>' +
        '<div class="s62-why">💡 원주는 <b>길이(cm)</b>, 원의 넓이는 <b>넓이(cm²)</b> — 단위와 공식을 바꿔 쓰지 않아요!</div>' +
        s62Link('y5', 0, '개념 ① 원주와 지름의 관계 (원 굴리기)') +
        s62BtnRow('data-y5c6-prev="1"', 'data-y5c6-step="1"', '', s, 3);
      root.innerHTML = '<div class="cc-title"><span class="badge">5단원 개념 ⑥</span> 원의 둘레와 넓이 실전 정리 + 🔗 중1 예고</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + (s + 1) + ' / 4 단계</span><span class="s62-hintpill">네 가지 공식을 차례로 확인해요!</span></div>' +
        s62Split(left, right);
      root.querySelectorAll('[data-y5c6-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y5c6.step < 3) { S62.sb.y5c6.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y5c6-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y5c6.step > 0) { S62.sb.y5c6.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      s62WireJump(root);
    }
    paint();
  }

  /* ============================================================
     6-2 인터랙티브 개념 카드 — 6단원 원기둥, 원뿔, 구 (5장 · v5.10.1)
     ① 원기둥의 구성 요소 (3D 클릭 하이라이트) ② ★ 원기둥의 전개도 (3D + 전개도, 색깔 동기화)
     ③ 원뿔의 구성 요소 (꼭짓점·밑면·모선·높이 — 모선 vs 높이) ④ 구 + 세 도형 한눈에 비교
     ⑤ 실전 정리 + 중1 예고 (회전체·겉넓이·부피)
     ============================================================ */

  /* ---------- 원기둥 3D ---------- */
  function y6Cyl3DSVG(hl) {
    var W = 256, VH = 214, cx = 118;
    var rx = 62, ry = 20, yT = 54, yB = 168;
    var baseOn = hl === 'base' || hl === 'all', sideOn = hl === 'side' || hl === 'all', hOn = hl === 'height' || hl === 'all';
    var sideFill = hl === 'side' ? '#3b82f6' : (hl === 'all' ? '#60a5fa' : '#dbeafe');
    var sideStroke = hl === 'side' || hl === 'all' ? '#1e3a8a' : '#93c5fd';
    var topFill = hl === 'base' ? '#fb923c' : (hl === 'all' ? '#fdba74' : '#fed7aa');
    var topStroke = hl === 'base' || hl === 'all' ? '#9a3412' : '#fdba74';
    var s = '<svg class="r4-svg s52-svg s62-shape" viewBox="0 0 ' + W + ' ' + VH + '" role="img" aria-label="원기둥 겨냥도">';
    /* 옆면 */
    s += '<path d="M ' + (cx - rx) + ' ' + yT + ' L ' + (cx - rx) + ' ' + yB + ' A ' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ' ' + yB + ' L ' + (cx + rx) + ' ' + yT + ' Z" fill="' + sideFill + '" stroke="' + sideStroke + '" stroke-width="' + (hl === 'side' ? 3.2 : 2.4) + '" stroke-linejoin="round"/>';
    /* 밑면(아래) */
    s += '<ellipse cx="' + cx + '" cy="' + yB + '" rx="' + rx + '" ry="' + ry + '" fill="' + (hl === 'base' ? '#fb923c' : 'none') + '" fill-opacity="0.45" stroke="' + (hl === 'base' ? '#9a3412' : '#64748b') + '" stroke-width="' + (hl === 'base' ? 3.2 : 2) + '" stroke-dasharray="' + (hl === 'base' ? 'none' : '5 4') + '"/>';
    /* 윗면(밑면) */
    s += '<ellipse cx="' + cx + '" cy="' + yT + '" rx="' + rx + '" ry="' + ry + '" fill="' + topFill + '" stroke="' + topStroke + '" stroke-width="' + (hl === 'base' ? 3.2 : 2.4) + '"/>';
    /* 라벨 */
    if (baseOn) {
      s += '<line x1="66" y1="46" x2="' + (cx - 40) + '" y2="' + (yT - 8) + '" stroke="#9a3412" stroke-width="1.6"/>';
      s += '<text x="62" y="44" text-anchor="end" font-size="13" font-weight="900" fill="#c2410c" stroke="#fff" stroke-width="3.5" paint-order="stroke">밑면 (위)</text>';
      s += '<text x="' + (cx + rx + 6) + '" y="' + (yB + 6) + '" text-anchor="start" font-size="13" font-weight="900" fill="#c2410c" stroke="#fff" stroke-width="3.5" paint-order="stroke">밑면 (아래)</text>';
    }
    if (sideOn) {
      s += '<line x1="54" y1="116" x2="' + (cx - rx + 4) + '" y2="112" stroke="#1d4ed8" stroke-width="1.6"/>';
      s += '<text x="50" y="121" text-anchor="end" font-size="13" font-weight="900" fill="#1d4ed8" stroke="#fff" stroke-width="3.5" paint-order="stroke">옆면</text>';
    }
    if (hOn) {
      s += '<line x1="' + cx + '" y1="' + (yT + 4) + '" x2="' + cx + '" y2="' + (yB - 4) + '" stroke="#15803d" stroke-width="3.2" stroke-dasharray="6 4"/>';
      s += '<line x1="' + (cx - 7) + '" y1="' + (yT + 4) + '" x2="' + (cx + 7) + '" y2="' + (yT + 4) + '" stroke="#15803d" stroke-width="2.4"/>';
      s += '<line x1="' + (cx - 7) + '" y1="' + (yB - 4) + '" x2="' + (cx + 7) + '" y2="' + (yB - 4) + '" stroke="#15803d" stroke-width="2.4"/>';
      s += '<text x="' + (cx + 10) + '" y="' + ((yT + yB) / 2 + 5) + '" text-anchor="start" font-size="13.5" font-weight="900" fill="#15803d" stroke="#fff" stroke-width="3.5" paint-order="stroke">높이</text>';
    }
    return s + '</svg>';
  }

  /* ---------- 원기둥 전개도 (밑면 지름 10 cm · 높이 6 cm) ---------- */
  function y6CylNetSVG(hl) {
    var W = 320, VH = 196;
    var k = 6.5, r = 5 * k, rw = 31.4 * k, rh = 6 * k; /* r=32.5, rw=204.1, rh=39 */
    var x0 = (W - rw) / 2, yR = 76, yR2 = yR + rh, cTop = yR - r, cBot = yR2 + r;
    var baseStrong = hl === 'base' || hl === 'all', sideStrong = hl === 'side' || hl === 'all';
    var circFill = hl === 'base' ? '#fb923c' : (hl === 'all' ? '#fdba74' : '#fed7aa');
    var circStroke = hl === 'base' || hl === 'all' ? '#9a3412' : '#fdba74';
    var rectFill = hl === 'side' ? '#60a5fa' : (hl === 'all' ? '#93c5fd' : '#dbeafe');
    var s = '<svg class="r4-svg s52-svg s62-shape" viewBox="0 0 ' + W + ' ' + VH + '" role="img" aria-label="원기둥 전개도 — 밑면 원 2개와 옆면 직사각형">';
    /* 위 밑면 원 */
    s += '<circle cx="160" cy="' + cTop + '" r="' + r + '" fill="' + circFill + '" stroke="' + circStroke + '" stroke-width="' + (hl === 'base' ? 3.2 : 2.4) + '"/>';
    /* 옆면 직사각형 */
    s += '<rect x="' + x0.toFixed(1) + '" y="' + yR + '" width="' + rw.toFixed(1) + '" height="' + rh + '" fill="' + rectFill + '" stroke="#1e3a8a" stroke-width="' + (hl === 'side' ? 3.2 : 2.4) + '"/>';
    /* 아래 밑면 원 */
    s += '<circle cx="160" cy="' + cBot + '" r="' + r + '" fill="' + circFill + '" stroke="' + circStroke + '" stroke-width="' + (hl === 'base' ? 3.2 : 2.4) + '"/>';
    /* 밑면 글자 */
    s += '<text x="160" y="' + (cTop + 5) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#7c2d12">밑면</text>';
    s += '<text x="160" y="' + (cBot + 5) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#7c2d12">밑면</text>';
    if (hl === 'width') {
      s += '<line x1="' + x0.toFixed(1) + '" y1="' + yR + '" x2="' + (x0 + rw).toFixed(1) + '" y2="' + yR + '" stroke="#ea580c" stroke-width="5" stroke-linecap="round"/>';
      s += '<text x="160" y="' + (yR + 24) + '" text-anchor="middle" font-size="13.5" font-weight="900" fill="#9a3412" stroke="#fff" stroke-width="3.5" paint-order="stroke">가로 = 원주 = 31.4 cm</text>';
    } else if (hl === 'height') {
      s += '<line x1="' + (x0 - 10).toFixed(1) + '" y1="' + yR + '" x2="' + (x0 - 10).toFixed(1) + '" y2="' + yR2 + '" stroke="#15803d" stroke-width="3.2"/>';
      s += '<text x="' + (x0 + rw / 2).toFixed(1) + '" y="' + (yR + 24) + '" text-anchor="middle" font-size="13.5" font-weight="900" fill="#15803d" stroke="#fff" stroke-width="3.5" paint-order="stroke">세로 = 높이 = 6 cm</text>';
    } else {
      s += '<text x="160" y="' + (yR + 24) + '" text-anchor="middle" font-size="13.5" font-weight="900" fill="' + (hl === 'side' ? '#ffffff' : '#1e3a8a') + '">옆면 (직사각형)</text>';
    }
    /* 가로 표시 화살표 (width/all) */
    if (hl === 'width' || hl === 'all') {
      s += '<line x1="' + x0.toFixed(1) + '" y1="' + (yR - 7) + '" x2="' + (x0 + rw).toFixed(1) + '" y2="' + (yR - 7) + '" stroke="#ea580c" stroke-width="1.8" stroke-dasharray="4 3"/>';
      s += '<text x="' + (x0 + rw + 6).toFixed(1) + '" y="' + (yR + 13) + '" text-anchor="start" font-size="11.5" font-weight="900" fill="#9a3412">지름</text>';
      s += '<text x="' + (x0 + rw + 6).toFixed(1) + '" y="' + (yR + 27) + '" text-anchor="start" font-size="11.5" font-weight="900" fill="#9a3412">10 cm</text>';
    }
    s += '<text x="160" y="' + (VH - 5) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="#475569">원기둥 전개도 = 밑면 원 2개 + 옆면 직사각형 1개</text>';
    return s + '</svg>';
  }

  /* ---------- 원뿔 3D ---------- */
  function y6Cone3DSVG(hl) {
    var W = 224, VH = 214, cx = 110, apY = 30, by = 168, rx = 70, ry = 21;
    var apexOn = hl === 'apex' || hl === 'all', baseOn = hl === 'base' || hl === 'all', slantOn = hl === 'slant' || hl === 'all', hOn = hl === 'height' || hl === 'all';
    var s = '<svg class="r4-svg s52-svg s62-shape" viewBox="0 0 ' + W + ' ' + VH + '" role="img" aria-label="원뿔 겨냥도">';
    /* 옆면 */
    s += '<path d="M ' + (cx - rx) + ' ' + by + ' A ' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ' ' + by + ' L ' + cx + ' ' + apY + ' Z" fill="' + (slantOn ? '#60a5fa' : '#bfdbfe') + '" stroke="#1e3a8a" stroke-width="2.4" stroke-linejoin="round"/>';
    /* 밑면 (뒤쪽 반만 보이게 점선 호) */
    if (baseOn) s += '<ellipse cx="' + cx + '" cy="' + by + '" rx="' + rx + '" ry="' + ry + '" fill="#fb923c" fill-opacity="0.5" stroke="#9a3412" stroke-width="3"/>';
    s += '<path d="M ' + (cx - rx) + ' ' + by + ' A ' + rx + ' ' + ry + ' 0 0 1 ' + (cx + rx) + ' ' + by + '" fill="none" stroke="' + (baseOn ? '#9a3412' : '#64748b') + '" stroke-width="2" stroke-dasharray="5 4"/>';
    /* 높이 (점선) */
    if (hOn) {
      s += '<line x1="' + cx + '" y1="' + (apY + 4) + '" x2="' + cx + '" y2="' + (by - 2) + '" stroke="#15803d" stroke-width="3.2" stroke-dasharray="6 4"/>';
      s += '<path d="M ' + cx + ' ' + (by - 12) + ' h 12 v 12" fill="none" stroke="#15803d" stroke-width="2"/>';
      s += '<text x="' + (cx + 8) + '" y="' + ((apY + by) / 2 + 4) + '" text-anchor="start" font-size="13.5" font-weight="900" fill="#15803d" stroke="#fff" stroke-width="3.5" paint-order="stroke">높이</text>';
    }
    /* 모선 (꼭짓점 → 오른쪽 밑면 끝) */
    s += '<line x1="' + cx + '" y1="' + apY + '" x2="' + (cx + rx) + '" y2="' + by + '" stroke="' + (slantOn ? '#ea580c' : '#fb923c') + '" stroke-width="' + (slantOn ? 4.2 : 2.2) + '" stroke-linecap="round"' + (slantOn ? '' : ' opacity="0.55"') + '/>';
    if (slantOn) s += '<text x="' + (cx + rx + 5) + '" y="' + ((apY + by) / 2 + 4) + '" text-anchor="start" font-size="13.5" font-weight="900" fill="#c2410c" stroke="#fff" stroke-width="3.5" paint-order="stroke">모선</text>';
    /* 꼭짓점 */
    s += '<circle cx="' + cx + '" cy="' + apY + '" r="' + (apexOn ? 6.5 : 4) + '" fill="' + (apexOn ? '#ea580c' : '#64748b') + '"/>';
    if (apexOn) s += '<text x="' + (cx + 10) + '" y="' + (apY + 2) + '" text-anchor="start" font-size="13.5" font-weight="900" fill="#c2410c" stroke="#fff" stroke-width="3.5" paint-order="stroke">꼭짓점</text>';
    if (baseOn) s += '<text x="' + (cx + rx + 6) + '" y="' + (by + 14) + '" text-anchor="start" font-size="13.5" font-weight="900" fill="#c2410c" stroke="#fff" stroke-width="3.5" paint-order="stroke">밑면</text>';
    return s + '</svg>';
  }

  /* ---------- 구 3D ---------- */
  function y6Sphere3DSVG(hl) {
    var W = 224, VH = 214, cx = 110, cy = 104, R = 78;
    var cOn = hl === 'center' || hl === 'all', rOn = hl === 'radius' || hl === 'all', dOn = hl === 'diameter' || hl === 'all';
    var s = '<svg class="r4-svg s52-svg s62-shape" viewBox="0 0 ' + W + ' ' + VH + '" role="img" aria-label="구 겨냥도">';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="#bfdbfe" fill-opacity="0.8" stroke="#1e3a8a" stroke-width="2.8"/>';
    s += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + R + '" ry="26" fill="none" stroke="#3b82f6" stroke-width="1.8" stroke-dasharray="6 5"/>';
    if (dOn) {
      s += '<line x1="' + (cx - R) + '" y1="' + cy + '" x2="' + (cx + R) + '" y2="' + cy + '" stroke="#ea580c" stroke-width="4" stroke-linecap="round"/>';
      s += '<text x="' + cx + '" y="' + (cy - 10) + '" text-anchor="middle" font-size="13.5" font-weight="900" fill="#c2410c" stroke="#fff" stroke-width="3.5" paint-order="stroke">지름</text>';
    }
    if (rOn) {
      var ex = cx + R * Math.cos(-Math.PI / 4), ey = cy + R * Math.sin(-Math.PI / 4);
      s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '" stroke="#ea580c" stroke-width="4" stroke-linecap="round"/>';
      s += '<text x="' + (cx + R * 0.5 + 4).toFixed(1) + '" y="' + (cy - R * 0.34).toFixed(1) + '" text-anchor="start" font-size="13.5" font-weight="900" fill="#c2410c" stroke="#fff" stroke-width="3.5" paint-order="stroke">반지름</text>';
    }
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (cOn ? 6 : 4) + '" fill="' + (cOn ? '#ea580c' : '#1e3a8a') + '"/>';
    if (cOn) s += '<text x="' + (cx + 10) + '" y="' + (cy + 20) + '" text-anchor="start" font-size="13.5" font-weight="900" fill="#c2410c" stroke="#fff" stroke-width="3.5" paint-order="stroke">중심</text>';
    s += '<text x="' + cx + '" y="' + (VH - 4) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="#475569">어느 방향에서 봐도 원 모양!</text>';
    return s + '</svg>';
  }

  /* ---------- 6단원 개념 ① : 원기둥의 구성 요소 ---------- */
  function cardY6c1(root) {
    if (!S62.sb.y6c1) S62.sb.y6c1 = { hl: 'all' };
    var BTNS = [['all', '전체'], ['base', '밑면'], ['side', '옆면'], ['height', '높이']];
    function paint() {
      var hl = S62.sb.y6c1.hl;
      var left = '<div class="viz-box s62-viz">' + y6Cyl3DSVG(hl) +
        '<div class="s62-bcap">' + (hl === 'all' ? '원기둥을 살펴보세요. 버튼을 눌러 부분을 하나씩 켜 보세요!'
          : hl === 'base' ? '🟧 주황색 = <b>밑면</b> (위·아래 원 모양 2개)'
            : hl === 'side' ? '🟦 파란색 = <b>옆면</b> (둥글게 감싼 면 1개)'
              : '🟩 초록 점선 = <b>높이</b> (두 밑면 사이의 거리)') + '</div></div>';
      var right = '<div class="s62-ctlrow"><span class="s62-clab">원기둥의 부분을 눌러 켜 보세요!</span>' +
        BTNS.map(function (b) { return '<button type="button" class="s62-btn' + (hl === b[0] ? ' pri' : '') + '" data-y6c1="' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div>' +
        '<div class="s62-steps">' +
        s62Step('①', '<b>밑면</b> — 서로 평행하고 합동인 원 모양 2개 (위·아래)', hl === 'all' || hl === 'base') +
        s62Step('②', '<b>옆면</b> — 두 밑면 사이를 둥글게 감싼 면 1개 → 펴면 직사각형!', hl === 'all' || hl === 'side') +
        s62Step('③', '<b>높이</b> — 두 밑면 사이의 거리 (옆면 직사각형의 세로)', hl === 'all' || hl === 'height') +
        '</div>' +
        '<div class="s62-big">원기둥 = 밑면 2개 + 옆면 1개 (면 3개)</div>' +
        '<div class="s62-why">💡 원기둥은 원 모양 밑면 2개가 나란히 있고, 그 사이를 직사각형 모양 옆면이 둥글게 감싸요.</div>' +
        '<div class="s62-warn">🚨 원기둥의 밑면은 <b>2개</b>! (1개인 것은 원뿔)</div>';
      root.innerHTML = '<div class="cc-title"><span class="badge">6단원 개념 ①</span> 원기둥의 구성 요소 — 밑면 · 옆면 · 높이</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">밑면 2개 · 옆면 1개 · 높이</span><span class="s62-hintpill">버튼을 눌러 부분을 켜요!</span></div>' +
        s62Split(left, right);
      root.querySelectorAll('[data-y6c1]').forEach(function (bt) { bt.addEventListener('click', function () { S62.sb.y6c1.hl = bt.getAttribute('data-y6c1'); try { SFX.swoosh(); } catch (e) {} paint(); }); });
    }
    paint();
  }

  /* ---------- 6단원 개념 ② : ★ 원기둥의 전개도 (3D + 전개도 색깔 동기화) ---------- */
  function cardY6c2(root) {
    if (!S62.sb.y6c2) S62.sb.y6c2 = { hl: 'all' };
    var BTNS = [['all', '전체'], ['base', '밑면'], ['side', '옆면'], ['width', '가로 = 원주'], ['height', '세로 = 높이']];
    function paint() {
      var hl = S62.sb.y6c2.hl;
      var left = '<div class="viz-box s62-viz"><div class="s62-duo">' +
        '<div class="s62-duo-item"><span class="s62-duo-cap">🥫 3D 겨냥도</span>' + y6Cyl3DSVG(hl) + '</div>' +
        '<div class="s62-duo-item"><span class="s62-duo-cap">📐 전개도</span>' + y6CylNetSVG(hl) + '</div>' +
        '</div><div class="s62-bcap">같은 색 = 같은 면! 3D와 전개도에서 <b>색깔이 똑같이</b> 켜져요.</div></div>';
      var notes = {
        all: '원기둥을 펴면 → 옆면 직사각형 1개 + 밑면 원 2개!',
        base: '🟧 밑면 — 원 모양 2개 (전개도에서는 위·아래 동그란 원)',
        side: '🟦 옆면 — 펴면 직사각형! 가로는 밑면의 원주, 세로는 높이',
        width: '📏 옆면의 <b>가로</b> = 밑면 원의 <b>원주</b> = 10 × 3.14 = <b>31.4 cm</b>',
        height: '📏 옆면의 <b>세로</b> = 원기둥의 <b>높이</b> = 6 cm'
      };
      var right = '<div class="s62-ctlrow"><span class="s62-clab">색깔을 눌러 3D와 전개도를 함께 확인해요!</span>' +
        BTNS.map(function (b) { return '<button type="button" class="s62-btn' + (hl === b[0] ? ' pri' : '') + '" data-y6c2="' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div>' +
        '<div class="s62-keybox">' + notes[hl] + '</div>' +
        '<div class="s62-big">가로 = 원주 = 10 × 3.14 = <b>31.4 cm</b></div>' +
        '<div class="s62-why">💡 원기둥의 옆면을 펴면 직사각형! 그 <b>가로는 밑면인 원의 둘레(원주)</b>와 같아요. 원을 한 바퀴 감은 것이 옆면이니까요!</div>' +
        '<div class="s62-warn">🚨 가로는 밑면의 <b>지름(10 cm)</b>이 아니라 <b>원주(31.4 cm)</b>예요!</div>' +
        s62Link('y6', 0, '개념 ① 원기둥의 구성 요소');
      root.innerHTML = '<div class="cc-title"><span class="badge">6단원 개념 ②</span> ★ 원기둥의 전개도 — 3D + 평면도, 옆면 가로 = 밑면의 원주!</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">옆면 직사각형의 가로 = 밑면 원의 원주</span><span class="s62-hintpill">색깔이 3D와 전개도에서 똑같이 켜져요!</span></div>' +
        s62Split(left, right);
      root.querySelectorAll('[data-y6c2]').forEach(function (bt) { bt.addEventListener('click', function () { S62.sb.y6c2.hl = bt.getAttribute('data-y6c2'); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      s62WireJump(root);
    }
    paint();
  }

  /* ---------- 6단원 개념 ③ : 원뿔의 구성 요소 (꼭짓점·밑면·모선·높이) ---------- */
  function cardY6c3(root) {
    if (!S62.sb.y6c3) S62.sb.y6c3 = { hl: 'all' };
    var BTNS = [['all', '전체'], ['apex', '꼭짓점'], ['base', '밑면'], ['slant', '모선'], ['height', '높이']];
    function paint() {
      var hl = S62.sb.y6c3.hl;
      var left = '<div class="viz-box s62-viz">' + y6Cone3DSVG(hl) +
        '<div class="s62-bcap">' + (hl === 'all' ? '원뿔을 살펴보세요. 버튼을 눌러 부분을 하나씩 켜 보세요!'
          : hl === 'apex' ? '🟠 뾰족한 꼭대기 점 = <b>꼭짓점</b> (1개)'
            : hl === 'base' ? '🟧 바닥의 동그란 면 = <b>밑면</b> (원 모양 1개)'
              : hl === 'slant' ? '🟠 꼭짓점 → 밑면의 한 점 = <b>모선</b> (비스듬해요!)'
                : '🟩 꼭짓점 → 밑면의 중심 (수직) = <b>높이</b> (수직!)') + '</div></div>';
      var right = '<div class="s62-ctlrow"><span class="s62-clab">원뿔의 부분을 눌러 켜 보세요!</span>' +
        BTNS.map(function (b) { return '<button type="button" class="s62-btn' + (hl === b[0] ? ' pri' : '') + '" data-y6c3="' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div>' +
        '<div class="s62-steps">' +
        s62Step('①', '<b>꼭짓점</b> — 뾰족하게 모인 점 1개', hl === 'all' || hl === 'apex') +
        s62Step('②', '<b>밑면</b> — 원 모양 1개 (옆면을 펴면 부채꼴)', hl === 'all' || hl === 'base') +
        s62Step('③', '<b>모선</b> — 꼭짓점과 밑면의 한 점을 이은 선분 (비스듬!)', hl === 'all' || hl === 'slant') +
        s62Step('④', '<b>높이</b> — 꼭짓점에서 밑면의 <b>중심</b>까지 수직으로 내린 선분', hl === 'all' || hl === 'height') +
        '</div>' +
        '<div class="s62-why">💡 모선은 직각삼각형의 <b>빗변</b>, 높이는 직각을 낀 변 → 모선 &gt; 높이! 높이는 밑면의 <b>중심</b>까지, 모선은 <b>둘레</b>까지예요.</div>' +
        '<div class="s62-warn">🚨 높이와 모선을 바꿔 쓰지 마세요!</div>' +
        s62Link('y6', 0, '개념 ① 원기둥의 구성 요소');
      root.innerHTML = '<div class="cc-title"><span class="badge">6단원 개념 ③</span> 원뿔의 구성 요소 — 꼭짓점 · 밑면 · 모선 · 높이</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">꼭짓점 1개 · 밑면(원) 1개 · 모선과 높이</span><span class="s62-hintpill">모선과 높이를 꼭 구별해요!</span></div>' +
        s62Split(left, right, true);
      root.querySelectorAll('[data-y6c3]').forEach(function (bt) { bt.addEventListener('click', function () { S62.sb.y6c3.hl = bt.getAttribute('data-y6c3'); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      s62WireJump(root);
    }
    paint();
  }

  /* ---------- 6단원 개념 ④ : 구 + 세 도형 한눈에 비교 ---------- */
  function y6MiniSVG(kind) {
    var s = '<svg class="s62-micon" viewBox="0 0 44 44" role="img" aria-label="모양 아이콘">';
    if (kind === 'circle') s += '<circle cx="22" cy="22" r="16" fill="#93c5fd" stroke="#1e3a8a" stroke-width="2.2"/>';
    else if (kind === 'circleDot') s += '<circle cx="22" cy="22" r="16" fill="#93c5fd" stroke="#1e3a8a" stroke-width="2.2"/><circle cx="22" cy="22" r="3.2" fill="#c2410c"/>';
    else if (kind === 'rect') s += '<rect x="10" y="6" width="24" height="32" rx="2" fill="#93c5fd" stroke="#1e3a8a" stroke-width="2.2"/>';
    else if (kind === 'tri') s += '<polygon points="22,6 38,38 6,38" fill="#93c5fd" stroke="#1e3a8a" stroke-width="2.2" stroke-linejoin="round"/>';
    return s + '</svg>';
  }
  function cardY6c4(root) {
    if (!S62.sb.y6c4) S62.sb.y6c4 = { tab: 0, hl: 'radius' };
    var HB = [['center', '중심'], ['radius', '반지름'], ['diameter', '지름']];
    function paint() {
      var tab = S62.sb.y6c4.tab, hl = S62.sb.y6c4.hl;
      var left, right;
      var ctl = '<div class="s62-ctlrow"><span class="s62-clab">보고 싶은 것을 골라 보세요</span>' +
        '<button type="button" class="s62-btn' + (tab === 0 ? ' pri' : '') + '" data-y6c4-tab="0">구</button>' +
        '<button type="button" class="s62-btn' + (tab === 1 ? ' pri' : '') + '" data-y6c4-tab="1">세 도형 비교</button>' +
        (tab === 0 ? HB.map(function (b) { return '<button type="button" class="s62-btn' + (hl === b[0] ? ' on' : '') + '" data-y6c4-hl="' + b[0] + '">' + b[1] + '</button>'; }).join('') : '') +
        '</div>';
      if (tab === 0) {
        left = '<div class="viz-box s62-viz">' + y6Sphere3DSVG(hl) +
          '<div class="s62-bcap">' + (hl === 'center' ? '🟠 구 한가운데의 점 = <b>중심</b>'
            : hl === 'radius' ? '🟠 중심에서 겉면까지의 거리 = <b>반지름</b>'
              : '🟠 중심을 지나 겉면의 두 점을 이은 선분 = <b>지름</b> (반지름 × 2)') + '</div></div>';
        right = ctl +
          '<div class="s62-steps">' +
          s62Step('①', '<b>중심</b> — 구 한가운데의 한 점', hl === 'center') +
          s62Step('②', '<b>반지름</b> — 중심에서 겉면까지의 거리', hl === 'radius') +
          s62Step('③', '<b>지름</b> — 중심을 지나 겉면의 두 점을 이은 선분 = 반지름 × 2', hl === 'diameter') +
          '</div>' +
          '<div class="s62-why">💡 구는 어느 방향에서 보아도 <b>원</b> 모양! 중심·반지름·지름은 어디서나 똑같아요. 모서리도 꼭짓점도 없어요.</div>' +
          '<div class="s62-warn">🚨 지름 = 반지름 × 2! 둘을 바꿔 쓰지 마세요.</div>' +
          s62Link('y6', 0, '개념 ① 원기둥의 구성 요소');
      } else {
        var rows = [
          ['원기둥', ['circle', '원'], ['rect', '직사각형'], ['rect', '직사각형']],
          ['원뿔', ['circleDot', '원'], ['tri', '삼각형'], ['tri', '삼각형']],
          ['구', ['circle', '원'], ['circle', '원'], ['circle', '원']]
        ];
        var html = '<div class="s62-cmp"><div class="h"></div><div class="h">위에서</div><div class="h">앞에서</div><div class="h">옆에서</div>';
        rows.forEach(function (r) {
          html += '<div class="h">' + r[0] + '</div>';
          for (var i = 1; i <= 3; i++) html += '<div class="c">' + y6MiniSVG(r[i][0]) + '<span>' + r[i][1] + '</span></div>';
        });
        html += '</div>';
        left = '<div class="viz-box s62-viz">' + html +
          '<div class="s62-bcap">위에서 보면 셋 다 <b>원</b>! 앞·옆에서 보면 원기둥은 직사각형, 원뿔은 삼각형, 구는 원!</div></div>';
        right = ctl + '<div class="s62-steps">' +
          s62Step('①', '<b>위에서</b> — 원기둥 원 · 원뿔 원(가운데 점) · 구 원 → <b>셋 다 원!</b>', true) +
          s62Step('②', '<b>앞에서</b> — 원기둥 직사각형 · 원뿔 삼각형 · 구 원', true) +
          s62Step('③', '<b>옆에서</b> — 앞에서와 같아요: 직사각형 · 삼각형 · 원', true) +
          '</div>' +
          '<div class="s62-why">💡 세 도형을 구별하는 열쇠는 <b>앞에서 본 모양</b>: 원기둥(직사각형) · 원뿔(삼각형) · 구(원)!</div>' +
          '<div class="s62-warn">🚨 ‘위에서 본 모양’은 셋 다 원이라 구별이 안 돼요.</div>' +
          s62Link('y6', 0, '개념 ① 원기둥의 구성 요소');
      }
      root.innerHTML = '<div class="cc-title"><span class="badge">6단원 개념 ④</span> 구 — 반지름·지름·중심 &amp; 세 도형 한눈에 비교!</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + (tab === 0 ? '구의 구성 요소' : '원기둥 · 원뿔 · 구 비교') + '</span><span class="s62-hintpill">' + (tab === 0 ? '어느 방향에서 봐도 원!' : '위·앞·옆에서 본 모양') + '</span></div>' +
        s62Split(left, right, true);
      root.querySelectorAll('[data-y6c4-tab]').forEach(function (bt) { bt.addEventListener('click', function () { S62.sb.y6c4.tab = Number(bt.getAttribute('data-y6c4-tab')); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      root.querySelectorAll('[data-y6c4-hl]').forEach(function (bt) { bt.addEventListener('click', function () { S62.sb.y6c4.hl = bt.getAttribute('data-y6c4-hl'); try { SFX.swoosh(); } catch (e) {} paint(); }); });
      s62WireJump(root);
    }
    paint();
  }

  /* ---------- 6단원 개념 ⑤ : 실전 정리 + 중1 예고 (회전체·겉넓이·부피) ---------- */
  function cardY6c5(root) {
    if (!S62.sb.y6c5) S62.sb.y6c5 = { step: 0 };
    function paint() {
      var s = S62.sb.y6c5.step;
      var CARD = [
        '<div class="s62-sumh">① 원기둥</div><div class="s62-sumeq">밑면(원) 2개 + 옆면 1개</div><div class="s62-bcap">전개도: 옆면 직사각형의 <b>가로 = 밑면의 원주</b>, <b>세로 = 높이</b> + 밑면 원 2개</div>',
        '<div class="s62-sumh">② 원뿔</div><div class="s62-sumeq">꼭짓점 1개 + 밑면(원) 1개 + <b>모선</b></div><div class="s62-bcap">옆면을 펴면 부채꼴! 모선(빗변)은 높이보다 길어요.</div>',
        '<div class="s62-sumh">③ 구</div><div class="s62-sumeq">중심 · 반지름 · 지름</div><div class="s62-bcap">어느 방향에서 보아도 원 모양! 지름 = 반지름 × 2</div>',
        '<div class="s62-sumh">④ 위·앞·옆에서 본 모양</div><div class="s62-sumeq">위: 셋 다 <b>원</b> / 앞: 직사각형 · 삼각형 · 원</div><div class="s62-bcap">원기둥 → 직사각형, 원뿔 → 삼각형, 구 → 원</div>'
      ];
      var left = '<div class="viz-box s62-viz"><div class="s62-sumcard">' + CARD[s] + '</div>' +
        '<div class="s62-next61">🔗 중1 예고: 중학교에서는 <b>회전체</b>(직사각형→원기둥·직각삼각형→원뿔·반원→구)와 원기둥의 겉넓이(2πr² + 2πrh)·부피(πr²h)를 배워요!</div></div>';
      var right = '<div class="s62-steps">' +
        s62Step('①', '원기둥: 밑면(원) 2개 + 옆면 1개 → 전개도 옆면의 가로 = 원주, 세로 = 높이.', s >= 0) +
        s62Step('②', '원뿔: 꼭짓점 1개 + 밑면(원) 1개 + 모선 (모선 > 높이).', s >= 1) +
        s62Step('③', '구: 중심·반지름·지름, 어느 방향에서 봐도 원.', s >= 2) +
        s62Step('④', '위에서 보면 셋 다 원, 앞에서 보면 직사각형·삼각형·원.', s >= 3) +
        '</div>' +
        '<div class="s62-why">💡 입체도형은 <b>3D 모양</b>과 <b>펼친 전개도</b>를 함께 보며 면의 모양과 길이를 확인해요!</div>' +
        s62Link('y6', 0, '개념 ① 원기둥의 구성 요소') +
        s62BtnRow('data-y6c5-prev="1"', 'data-y6c5-step="1"', '', s, 3);
      root.innerHTML = '<div class="cc-title"><span class="badge">6단원 개념 ⑤</span> 원기둥, 원뿔, 구 실전 정리 + 🔗 중1 예고</div>' +
        '<div class="s62-toprow"><span class="s62-eqpill">' + (s + 1) + ' / 4 단계</span><span class="s62-hintpill">세 도형을 차례로 확인해요!</span></div>' +
        s62Split(left, right);
      root.querySelectorAll('[data-y6c5-step]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y6c5.step < 3) { S62.sb.y6c5.step++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      root.querySelectorAll('[data-y6c5-prev]').forEach(function (bt) { bt.addEventListener('click', function () { if (S62.sb.y6c5.step > 0) { S62.sb.y6c5.step--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
      s62WireJump(root);
    }
    paint();
  }

  /* ============================================================
     6-2 CSS (s62-css) — 개념 카드 전용
     ============================================================ */
  var S62_CSS = [
    '.s62-split .viz-box{margin-top:0;}',
    '.s62-viz{display:flex;flex-direction:column;gap:8px;align-items:center;justify-content:center;}',
    '.s62-hintpill{display:inline-flex;align-items:center;font-size:12.5px;font-weight:900;color:#1d4ed8;background:#eff6ff;border:1.5px solid #bfdbfe;border-radius:999px;padding:2px 10px;white-space:nowrap;}',
    '.s62-toprow{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;min-height:30px;}',
    '.s62-eqpill{display:inline-flex;align-items:center;gap:4px;min-height:32px;padding:0 12px;border-radius:12px;border:2px solid #fdba74;background:#fff7ed;color:#9a3412;font-weight:900;font-size:14px;line-height:1.1;}',
    '.frac.xs{font-size:15px;} .frac.xs .num,.frac.xs .den{line-height:1.05;}',
    '.mfrac.xs{font-size:15px;} .mfrac.xs .frac{font-size:15px;}',
    '#co-body .s62-split .frac.md,#co-body .s62-toprow .frac.md,#co-body .s62-split .frac.sm,#co-body .s62-toprow .frac.sm{font-size:15px;}',
    '#co-body .s62-split .mfrac.md,#co-body .s62-toprow .mfrac.md,#co-body .s62-split .mfrac.sm{font-size:15px;}',
    '#co-body .s62-big .frac.md,#co-body .s62-big .frac.sm,#co-body .s62-big .frac.xs{font-size:21px;}',
    '#co-body .s62-big .mfrac.md,#co-body .s62-big .mfrac.sm{font-size:21px;}',
    '.s62-brow{display:flex;align-items:center;gap:8px;width:100%;}',
    '.s62-blab{flex:0 0 auto;min-width:52px;font-size:14px;font-weight:900;color:#475569;text-align:center;}',
    '.s62-bars{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;}',
    '.s62-bars-multi{width:100%;}',
    '.s62-bar{display:flex;height:28px;border:2.5px solid #475569;border-radius:8px;overflow:hidden;background:#fff;width:100%;}',
    '.s62-bar i{display:block;flex:1;border-right:1px solid #94a3b8;}',
    '.s62-bar i:last-child{border-right:0;}',
    '.s62-bar i.on{background:#60a5fa;}',
    '.s62-bar i.on2{background:#fb923c;}',
    '.s62-bar i.on3{background:#34d399;}',
    '.s62-bar i.on4{background:#fde047;}',
    '.s62-bcap{font-size:12.5px;font-weight:800;color:#475569;line-height:1.35;text-align:center;}',
    '.s62-big{font-size:19px;font-weight:900;color:#0b1930;text-align:center;line-height:1.35;display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap;}',
    '.s62-big .frac.md{font-size:22px;}',
    '.s62-steps{display:flex;flex-direction:column;gap:6px;}',
    '.s62-step{font-size:13.5px;font-weight:800;color:#334155;line-height:1.45;background:#fff;border:2px solid #e2e8f0;border-radius:12px;padding:6px 10px;text-align:left;}',
    '.s62-step.dim{opacity:.3;}',
    '.s62-step .k{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:999px;background:#ff6a00;color:#fff;font-size:12px;font-weight:900;margin-right:6px;vertical-align:middle;}',
    '.s62-why{font-size:13px;font-weight:800;color:#1e3a8a;background:#eff6ff;border:2px solid #bfdbfe;border-radius:12px;padding:6px 10px;line-height:1.45;text-align:left;}',
    '.s62-warn{font-size:12.5px;font-weight:800;color:#9f1239;background:#fff1f2;border:2px solid #fda4af;border-radius:12px;padding:5px 10px;line-height:1.4;text-align:left;}',
    '.s62-btnrow{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;}',
    '.s62-btn{min-height:40px;padding:0 14px;border-radius:12px;border:2.5px solid #fdba74;background:#fff7ed;color:#9a3412;font-weight:900;font-size:14px;font-family:inherit;cursor:pointer;box-shadow:0 3px 0 #fdba74;white-space:nowrap;touch-action:manipulation;display:inline-flex;align-items:center;justify-content:center;gap:4px;}',
    '.s62-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #fdba74;}',
    '.s62-btn[disabled]{opacity:.38;cursor:default;pointer-events:none;box-shadow:0 1px 0 #fdba74;transform:none;}',
    '.s62-btn[hidden]{display:none !important;}',
    '.s62-btn.on{background:linear-gradient(180deg,#ff9a3d,#ff6a00);color:#fff;border-color:#ffd76a;box-shadow:0 3px 0 #b84a00;}',
    '.s62-btn.pri{background:linear-gradient(180deg,#ff9a3d,#ff6a00);color:#fff;border-color:#ffd76a;box-shadow:0 3px 0 #b84a00;}',
    '.s62-btn.blue{background:linear-gradient(180deg,#38bdf8,#0284c7);color:#fff;border-color:#bae6fd;box-shadow:0 3px 0 #075985;}',
    '.s62-keybox{font-size:12.5px;font-weight:800;color:#7c2d12;background:#fffbeb;border:2px solid #fcd34d;border-radius:12px;padding:6px 10px;line-height:1.45;text-align:left;}',
    '.s62-next61{font-size:12.5px;font-weight:900;color:#6d28d9;background:#f5f3ff;border:2px solid #c4b5fd;border-radius:12px;padding:5px 10px;line-height:1.4;text-align:center;}',
    '.s62-unit{font-size:13px;font-weight:900;margin-left:1px;}',
    '.s62-hint{font-size:12.5px;color:#64748b;font-weight:800;}',
    '.s62-ctlrow{display:flex;gap:6px;justify-content:center;align-items:center;flex-wrap:wrap;}',
    '.s62-clab{flex:1 0 100%;font-size:12px;font-weight:900;color:#64748b;text-align:center;}',
    '.s62-viewbox{display:flex;flex-direction:column;align-items:center;gap:2px;background:#f8fafc;border:2px solid #e2e8f0;border-radius:14px;padding:8px 10px;width:100%;box-sizing:border-box;}',
    '.s62-viewwrap{display:flex;align-items:center;justify-content:center;min-height:96px;}',
    '.s62-viewlab{font-size:13.5px;font-weight:900;color:#1e3a8a;}',
    '.s62-viewbtns .s62-btn{min-height:38px;padding:0 12px;font-size:13.5px;}',
    '#co-body .viz-box svg.s62-iso{max-height:none !important;height:clamp(170px,31vh,222px) !important;width:auto !important;max-width:100%;}',
    '#co-body .viz-box svg.s62-view{max-height:none !important;height:clamp(96px,19vh,136px) !important;width:auto !important;max-width:100%;}',
    '#co-body .s62-viewbox svg.s62-view{max-height:none !important;height:clamp(104px,21vh,150px) !important;width:auto !important;max-width:100%;}',
    '#co-body .viz-box svg.s62-ld{max-height:none !important;height:clamp(150px,29vh,206px) !important;width:auto !important;max-width:100%;}',
    '#co-body .viz-box svg.s62-line{max-height:none !important;height:clamp(104px,20vh,146px) !important;width:auto !important;max-width:100%;}',
    '.s62-move{display:flex;align-items:center;justify-content:center;gap:8px;background:#fff;border:2px solid #e2e8f0;border-radius:12px;padding:5px 10px;width:100%;box-sizing:border-box;flex-wrap:nowrap;}',
    '.s62-move.dim{opacity:.22;}',
    '.s62-mlab{font-size:12.5px;font-weight:900;color:#475569;white-space:nowrap;}',
    '.s62-mnum{font-size:22px;font-weight:900;color:#0b1930;letter-spacing:.5px;}',
    '.s62-mnum.hl{color:#c2410c;background:#fff7ed;border:2px solid #fdba74;border-radius:10px;padding:0 8px;}',
    '.s62-marr{font-size:20px;font-weight:900;color:#64748b;}',
    '.s62-mtag{font-size:11.5px;font-weight:900;color:#1d4ed8;background:#eff6ff;border:1.5px solid #bfdbfe;border-radius:999px;padding:1px 8px;white-space:nowrap;}',
    '.s62-layerrows{display:flex;flex-direction:column;gap:5px;width:100%;}',
    '.s62-layerrow{display:flex;justify-content:space-between;align-items:center;font-size:14.5px;font-weight:900;color:#334155;background:#fff;border:2px solid #e2e8f0;border-radius:12px;padding:4px 12px;}',
    '.s62-layerrow.on{background:#fff7ed;border-color:#fb923c;color:#9a3412;}',
    '.s62-tgridwrap{display:flex;justify-content:center;}',
    '.s62-tgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;width:min(196px,72vw);}',
    '.s62-tcell{min-height:46px;border-radius:12px;border:2.5px solid #cbd5e1;background:#fff;font-size:21px;font-weight:900;color:#0b1930;font-family:inherit;cursor:pointer;box-shadow:0 3px 0 #cbd5e1;touch-action:manipulation;}',
    '.s62-tcell:active{transform:translateY(2px);box-shadow:0 1px 0 #cbd5e1;}',
    '.s62-tcell.on{background:#fb923c;border-color:#c2410c;color:#fff;box-shadow:0 3px 0 #9a3412;}',
    '.s62-sumcard{display:flex;flex-direction:column;gap:8px;align-items:center;text-align:center;padding:6px 4px;}',
    '.s62-sumh{font-size:16px;font-weight:900;color:#c2410c;}',
    '.s62-sumeq{font-size:19px;font-weight:900;color:#0b1930;line-height:1.5;display:flex;flex-wrap:wrap;gap:4px;justify-content:center;align-items:center;}',
    '.s62-mini3wrap{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;}',
    '.s62-mini3main{display:flex;justify-content:center;}',
    '.s62-mini3{display:flex;gap:10px;justify-content:center;align-items:flex-end;flex-wrap:wrap;}',
    '.s62-minibox{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11.5px;font-weight:900;color:#475569;border:2px solid #e2e8f0;border-radius:10px;padding:3px 5px;background:#fff;}',
    '.s62-minibox.on{border-color:#fb923c;background:#fff7ed;color:#9a3412;}',
    '.s62-minibox svg{height:42px !important;width:auto !important;max-height:none !important;}',
    '.s62-rulebox{font-size:12.5px;font-weight:800;color:#334155;background:#fff;border:2px solid #e2e8f0;border-radius:12px;padding:6px 10px;line-height:1.5;text-align:left;}',
    '.s62-rulebox.dim{opacity:.3;}',
    '.s62-link62{width:100%;min-height:34px;padding:4px 10px;border-radius:12px;border:2.5px dashed #a78bfa;background:#f5f3ff;color:#5b21b6;font-weight:900;font-size:12.5px;font-family:inherit;cursor:pointer;line-height:1.35;touch-action:manipulation;}',
    '.s62-link62:active{transform:translateY(2px);}',
    '.s62-split.s62-dense{padding:10px 16px;gap:18px;}',
    '.s62-dense .s62-rulebox{font-size:12px;padding:4px 8px;line-height:1.38;}',
    '#co-body .viz-box svg.s62-iso-sm{height:clamp(110px,20vh,146px) !important;}',
    '.s62-dense .s62-steps{gap:4px;}',
    '.s62-dense .s62-step{font-size:12.5px;padding:4px 8px;line-height:1.38;}',
    '.s62-dense .s62-why,.s62-dense .s62-keybox,.s62-dense .s62-warn{font-size:12px;padding:4px 8px;line-height:1.38;}',
    '.s62-dense .s62-btn{min-height:34px;padding:0 10px;font-size:12.5px;}',
    '.s62-dense .s62-btnrow{gap:6px;}',
    '.s62-sq{font-size:12px;font-weight:800;color:#475569;line-height:1.35;text-align:left;}',
    '.s62-bibunwrap{display:flex;gap:4px;width:100%;}',
    '.s62-bibunwrap i{flex:1;height:44px;border-radius:10px;border:2.5px solid #1e3a8a;background:#bfdbfe;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:900;font-size:14px;color:#0b1930;box-sizing:border-box;}',
    '.s62-bibunwrap i.red{background:#fecaca;border-color:#b91c1c;}',
    '.s62-bibunlab{display:flex;gap:4px;width:100%;font-size:12.5px;font-weight:900;text-align:center;}',
    '.s62-bibunlab span{padding:2px 0;}',
    '.s62-duo{display:flex;align-items:center;justify-content:center;gap:4px;width:100%;}',
    '.s62-duo-item{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;}',
    '.s62-duo-cap{font-size:11.5px;font-weight:900;color:#475569;background:#f1f5f9;border:1.5px solid #cbd5e1;border-radius:999px;padding:1px 8px;white-space:nowrap;}',
    '#co-body .viz-box svg.s62-shape{max-height:none !important;height:clamp(150px,29vh,212px) !important;width:auto !important;max-width:100%;}',
    '#co-body .viz-box svg.s62-shape-s{max-height:none !important;height:clamp(116px,22vh,164px) !important;width:auto !important;max-width:100%;}',
    '#co-body .viz-box .s62-duo svg.s62-shape{height:clamp(118px,24vh,178px) !important;}',
    '.s62-cmp{display:grid;grid-template-columns:64px repeat(3,minmax(0,1fr));gap:5px;width:100%;font-size:12px;font-weight:900;text-align:center;align-items:stretch;}',
    '.s62-cmp .h{background:#f1f5f9;border-radius:8px;padding:5px 2px;color:#475569;display:flex;align-items:center;justify-content:center;}',
    '.s62-cmp .c{background:#fff;border:2px solid #e2e8f0;border-radius:10px;padding:3px 2px;display:flex;flex-direction:column;align-items:center;gap:1px;color:#0b1930;}',
    '.s62-cmp svg.s62-micon{height:34px !important;width:auto !important;max-height:none !important;}',
    '@media (max-width: 640px){',
    '  #co-body .s62-split .frac.md,#co-body .s62-split .frac.sm,#co-body .s62-split .frac.xs,#co-body .s62-toprow .frac.md,#co-body .s62-toprow .frac.sm{font-size:14px !important;}',
    '  #co-body .s62-big .frac.md,#co-body .s62-big .frac.sm,#co-body .s62-big .frac.xs{font-size:19px !important;}',
    '  #co-body .s62-split .mfrac.md,#co-body .s62-toprow .mfrac.md{font-size:14px !important;}',
    '  #co-body .s62-big .mfrac.md{font-size:19px !important;}',
    '  .s62-big{font-size:15px;line-height:1.3;}',
    '  .s62-steps{gap:4px;}',
    '  .s62-step{font-size:12px;padding:4px 8px;line-height:1.38;}',
    '  .s62-step .k{width:17px;height:17px;font-size:11px;margin-right:4px;}',
    '  .s62-why,.s62-warn,.s62-rulebox,.s62-keybox,.s62-next61{font-size:11.5px;padding:4px 8px;line-height:1.35;}',
    '  .s62-viz{gap:5px;}',
    '  .s62-ctlrow{gap:4px;}',
    '  .s62-btn{min-height:34px;padding:0 10px;font-size:12px;}',
    '  .s62-viewbtns .s62-btn{min-height:34px;padding:0 10px;font-size:12.5px;}',
    '  .s62-bar{height:22px;}',
    '  .s62-blab{min-width:44px;font-size:12px;}',
    '  .s62-bcap{font-size:11.5px;line-height:1.3;}',
    '  .s62-eqpill{min-height:28px;font-size:12.5px;padding:0 9px;}',
    '  .s62-hintpill{font-size:11.5px;padding:2px 8px;}',
    '  #co-body .viz-box svg.s62-iso{height:148px !important;}',
    '  #co-body .viz-box svg.s62-view{height:86px !important;}',
    '  #co-body .s62-viewbox svg.s62-view{height:92px !important;}',
    '  #co-body .viz-box svg.s62-ld{height:144px !important;}',
    '  #co-body .viz-box svg.s62-line{height:106px !important;}',
    '  .s62-viewbox{padding:5px 8px;}',
    '  .s62-viewwrap{min-height:86px;}',
    '  .s62-viewlab{font-size:12px;}',
    '  .s62-move{gap:5px;padding:4px 6px;}',
    '  .s62-mlab{font-size:11px;}',
    '  .s62-mnum{font-size:18px;}',
    '  .s62-mtag{font-size:10.5px;padding:1px 6px;}',
    '  .s62-layerrow{font-size:13px;padding:3px 10px;}',
    '  .s62-tcell{min-height:40px;font-size:18px;}',
    '  .s62-tgrid{width:min(172px,64vw);}',
    '  .s62-sumh{font-size:13.5px;}',
    '  .s62-sumeq{font-size:15px;}',
    '  .s62-minibox{font-size:10.5px;padding:2px 4px;}',
    '  .s62-minibox svg{height:34px !important;}',
    '  .s62-mini3{gap:7px;}',
    '  .s62-link62{font-size:11.5px;min-height:30px;padding:3px 8px;}',
    '  .s62-dense .s62-step{font-size:11.5px;padding:3px 7px;}',
    '  .s62-split.s62-dense{padding:8px 10px;gap:14px;}',
    '  #co-body .viz-box svg.s62-iso-sm{height:96px !important;}',
    '  .s62-dense .s62-why,.s62-dense .s62-keybox,.s62-dense .s62-warn{font-size:11px;padding:3px 7px;}',
    '  .s62-dense .s62-btn{min-height:32px;padding:0 8px;font-size:11.5px;}',
    '  .s62-bibunwrap i{height:34px;font-size:12px;}',
    '  .s62-bibunlab{font-size:11px;}',
    '  .s62-duo-cap{font-size:10px;padding:1px 5px;}',
    '  #co-body .viz-box svg.s62-shape{height:132px !important;}',
    '  #co-body .viz-box svg.s62-shape-s{height:106px !important;}',
    '  #co-body .viz-box .s62-duo svg.s62-shape{height:104px !important;}',
    '  .s62-cmp{grid-template-columns:52px repeat(3,minmax(0,1fr));font-size:10.5px;gap:4px;}',
    '  .s62-cmp svg.s62-micon{height:26px !important;}',
    '}'
  ].join('\n');
  if (typeof document !== 'undefined' && !document.getElementById('s62-css')) {
    var st62 = document.createElement('style'); st62.id = 's62-css'; st62.textContent = S62_CSS;
    (document.head || document.documentElement).appendChild(st62);
  }

  /* ============================================================
     용어 (단어 비밀해독집) · 단원 메타 — 6-2 (1~3단원 OPEN)
     ============================================================ */
  var TERMS62 = [
    { term: '분수의 나눗셈', unit: 1, label: '분수의 나눗셈', easy: '분수를 분수로 나누는 것이에요. 나누는 분수의 분자와 분모를 바꿔(역수) 곱해요.', hook: '➗ (분수) ÷ (분수) = (분수) × (나누는 분수의 역수)!', hanja: '分 나눌 분 + 數 셈 수', ex: '3/4 ÷ 2/3 = 3/4 × 3/2 = 9/8' },
    { term: '역수', unit: 1, label: '역수', easy: '어떤 수와 곱해서 1이 되는 수예요. 분자와 분모를 서로 바꾼 수와 같아요.', hook: '🔄 분자와 분모를 바꾼 수! 3/4의 역수는 4/3', hanja: '逆 거스를 역 + 數 셈 수', ex: '3/4 × 4/3 = 1 · 5의 역수는 1/5' },
    { term: '통분', unit: 1, label: '통분', easy: '분모가 다른 분수를 분모가 같게 고치는 것이에요. 분수의 크기는 그대로예요.', hook: '📏 분모가 다르면 통분부터! 1/2 = 2/4 = 3/6', hanja: '通 통할 통 + 分 나눌 분', ex: '3/4 ÷ 3/8 = 6/8 ÷ 3/8 = 2' },
    { term: '대분수', unit: 1, label: '대분수', easy: '자연수와 진분수를 합쳐 쓴 분수예요. 나눗셈할 때는 가분수로 먼저 바꿔요!', hook: '🔁 대분수 → 가분수: 자연수 × 분모 + 분자!', hanja: '帶 띠 대 + 分 나눌 분 + 數 셈 수', ex: '1 1/2 = (1×2+1)/2 = 3/2' },
    { term: '가분수', unit: 1, label: '가분수', easy: '분자가 분모보다 크거나 같은 분수예요. 대분수로 바꿀 수 있어요.', hook: '⬆️ 위(분자)가 아래(분모)보다 크거나 같아요!', hanja: '假 거짓 가 + 分 나눌 분 + 數 셈 수', ex: '15/2 = 7 1/2' },
    { term: '몫', unit: 1, label: '몫', easy: '나눗셈에서 나누어지는 수를 나누는 수로 나눈 결과예요.', hook: '➗ (나누어지는 수) ÷ (나누는 수) = 몫', hanja: '몫 몫(우리말)', ex: '6/7 ÷ 2/7 = 3 → 몫은 3' },
    { term: '소수의 나눗셈', unit: 2, label: '소수의 나눗셈', easy: '(소수) ÷ (소수)는 나누는 수를 자연수로 만드는 만큼 두 수에 똑같이 곱해서 계산해요.', hook: '🔢 나누는 수를 자연수로! 두 수에 똑같이 ×10·×100', hanja: '小 작을 소 + 數 셈 수', ex: '3.6 ÷ 1.2 = 36 ÷ 12 = 3' },
    { term: '소수점', unit: 2, label: '소수점', easy: '소수에서 정수 부분과 소수 부분을 나눠 주는 점(·)이에요.', hook: '📍 소수점을 오른쪽으로 옮긴 칸 수만큼 ×10·×100!', hanja: '小 작을 소 + 數 셈 수 + 點 점 점', ex: '2.4 ÷ 0.08 = 240 ÷ 8 = 30' },
    { term: '나머지', unit: 2, label: '나머지', easy: '나누고 남은 수예요. 소수 ÷ 소수의 나머지는 나누어지는 수의 소수점 자리에 맞춰요.', hook: '🔴 나머지는 나누는 수보다 작아야 해요!', hanja: '나머지(우리말)', ex: '2.5 ÷ 0.6 = 4 ··· 0.1 (검산: 0.6×4+0.1=2.5)' },
    { term: '반올림', unit: 2, label: '반올림', easy: '구하려는 자리 바로 아래 자리 숫자가 5 이상이면 올리고, 4 이하면 버리는 어림이에요.', hook: '🎯 5 이상 ↑ 올림 / 4 이하 ↓ 버림', hanja: '半 반 반 + 上 위 상', ex: '5.2 ÷ 3 = 1.733… → 소수 첫째 자리까지 → 1.7' },
    { term: '소수 첫째 자리', unit: 2, label: '소수 첫째 자리', easy: '소수점 바로 오른쪽 첫 번째 자리(0.1의 자리)예요.', hook: '1️⃣ 소수점 바로 아래 첫 번째 숫자!', hanja: '小 작을 소 + 數 셈 수', ex: '3.25 → 소수 첫째 자리 수는 2' },
    { term: '소수 둘째 자리', unit: 2, label: '소수 둘째 자리', easy: '소수점 오른쪽 두 번째 자리(0.01의 자리)예요. 소수 첫째 자리까지 반올림할 때 보는 자리예요.', hook: '2️⃣ 반올림은 바로 아래 자리 숫자만 봐요!', hanja: '小 작을 소 + 數 셈 수', ex: '1.733… → 소수 둘째 자리 3 → 버림 → 1.7' },
    { term: '순환소수', unit: 2, label: '순환소수', easy: '소수점 아래 숫자가 일정한 부분이 계속 반복되는 소수예요. 중학교에서 배워요.', hook: '🔁 1 ÷ 3 = 0.333… 처럼 계속 반복!', hanja: '循 돌 순 + 環 고리 환 + 小 작을 소 + 數 셈 수', ex: '1 ÷ 3 = 0.333… = 0.3̇' },
    { term: '쌓기나무', unit: 3, label: '쌓기나무', easy: '작은 정육면체 모양의 나무 블록이에요. 이것을 쌓아 입체도형을 만들어요.', hook: '🧊 쌓기나무로 만든 입체도형을 위·앞·옆에서 봐요!', hanja: '쌓다(우리말) + 나무(우리말)', ex: '쌓기나무 6개로 만든 입체도형' },
    { term: '위에서 본 모양', unit: 3, label: '위에서 본 모양', easy: '입체도형을 위에서 내려다본 모양이에요. 각 기둥의 윗면이 1칸씩 보여요.', hook: '⬇️ 위에서 본 칸 수 = 바닥에 놓인 기둥의 수!', hanja: '위(우리말) + 본(우리말) + 模 모양 모 + 樣 모양 양', ex: '기둥이 5개 → 위에서 본 모양은 5칸' },
    { term: '앞에서 본 모양', unit: 3, label: '앞에서 본 모양', easy: '입체도형을 앞에서 바라본 모양이에요. 열마다 가장 높은 층만 보여요.', hook: '➡️ 열마다 가장 높은 층의 합!', hanja: '앞(우리말) + 본(우리말)', ex: '높이 2, 1, 2 → 앞에서 본 모양은 2+1+2 = 5칸' },
    { term: '옆에서 본 모양', unit: 3, label: '옆에서 본 모양', easy: '입체도형을 옆에서 바라본 모양이에요. 줄마다 가장 높은 층만 보여요.', hook: '↔️ 줄마다 가장 높은 층의 합!', hanja: '옆(우리말) + 본(우리말)', ex: '높이 2, 2 → 옆에서 본 모양은 2+2 = 4칸' },
    { term: '층', unit: 3, label: '층', easy: '쌓기나무를 아래에서부터 세었을 때의 높이 단위예요. 1층은 바닥, 2층은 그 위예요.', hook: '🏗️ 그 층에 놓인 쌓기나무 = 높이가 그 층 이상인 기둥의 수!', hanja: '層 층 층', ex: '1층 9개 · 2층 3개 · 3층 1개 → 13개' },
    { term: '전항', unit: 4, label: '전항', easy: '비이나 비례식에서 ‘:’의 앞에 있는 항이에요. 비 a : b에서 a가 전항이에요.', hook: '⬅️ ‘전’은 앞! a : b의 앞 수 a', hanja: '前 앞 전 + 項 항 항', ex: '3 : 5에서 전항은 3' },
    { term: '후항', unit: 4, label: '후항', easy: '비이나 비례식에서 ‘:’의 뒤에 있는 항이에요. 비 a : b에서 b가 후항이에요.', hook: '➡️ ‘후’는 뒤! a : b의 뒤 수 b', hanja: '後 뒤 후 + 項 항 항', ex: '3 : 5에서 후항은 5' },
    { term: '비의 성질', unit: 4, label: '비의 성질', easy: '비의 전항과 후항에 0이 아닌 같은 수를 곱하거나 나누어도 비율은 변하지 않아요.', hook: '⚖️ 전항·후항에 같은 수를 곱하거나 나누기 → 비율 그대로!', hanja: '比 견줄 비 + 性 성질 성 + 質 바탕 질', ex: '2 : 3 = 4 : 6 = 6 : 9' },
    { term: '비례식', unit: 4, label: '비례식', easy: '두 비가 같다는 것을 ‘=’로 나타낸 식이에요. a : b = c : d처럼 써요.', hook: '🟰 두 비의 비율이 같을 때 성립!', hanja: '比 견줄 비 + 例 법례 례 + 式 법 식', ex: '2 : 3 = 4 : 6 (2×6 = 3×4 = 12)' },
    { term: '외항', unit: 4, label: '외항', easy: '비례식에서 양 끝(바깥쪽)에 있는 두 항이에요.', hook: '🟥 바깥쪽 두 항! a : b = c : d의 a와 d', hanja: '外 바깥 외 + 項 항 항', ex: '2 : 3 = 4 : 6에서 외항은 2와 6' },
    { term: '내항', unit: 4, label: '내항', easy: '비례식에서 가운데(안쪽)에 있는 두 항이에요.', hook: '🟩 가운데 두 항! a : b = c : d의 b와 c', hanja: '內 안 내 + 項 항 항', ex: '2 : 3 = 4 : 6에서 내항은 3과 4' },
    { term: '비례식의 성질', unit: 4, label: '비례식의 성질', easy: '비례식에서는 항상 외항의 곱과 내항의 곱이 같아요.', hook: '📐 외항의 곱 = 내항의 곱! a×d = b×c', hanja: '比 견줄 비 + 例 법례 례 + 式 법 식', ex: '3 : 4 = 9 : 12 → 3×12 = 4×9 = 36' },
    { term: '비례배분', unit: 4, label: '비례배분', easy: '전체를 주어진 비로 나누어 나누어 가지는 것이에요. 전체 ÷ 몫의 합 = 한 몫!', hook: '🍰 전체 ÷ (몫의 합) = 한 몫 → 한 몫 × 구하는 몫', hanja: '比 견줄 비 + 例 법례 례 + 配 나눌 배 + 分 나눌 분', ex: '30개를 2 : 3으로 → 한 몫 6개 → 12개, 18개' },
    { term: '원주', unit: 5, label: '원주', easy: '원의 둘레, 즉 원 모양 가장자리를 한 바퀴 돈 길이예요.', hook: '⭕ 원주 = 지름 × 3.14!', hanja: '圓 둥근 원 + 周 둘레 주', ex: '지름 10 cm인 원의 원주 = 10 × 3.14 = 31.4 cm' },
    { term: '원주율', unit: 5, label: '원주율', easy: '(원주) ÷ (지름)의 값이에요. 어떤 원이든 약 3.14예요.', hook: '🔢 원주 ÷ 지름 ≈ 3.14 → 원주 = 지름 × 3.14', hanja: '圓 둥근 원 + 周 둘레 주 + 率 비율 률', ex: '31.4 ÷ 10 = 3.14' },
    { term: '원의 넓이', unit: 5, label: '원의 넓이', easy: '원 안의 공간의 크기예요. 반지름 × 반지름 × 3.14로 구해요.', hook: '🟦 반지름 × 반지름 × 3.14! (직사각형으로 바꾸면 밑변 = 반지름×3.14, 높이 = 반지름)', hanja: '圓 둥근 원 · 廣 넓을 광 + 積 쌓을 적', ex: '반지름 10 cm → 10 × 10 × 3.14 = 314 cm²' },
    { term: '반지름', unit: 5, label: '반지름', easy: '원의 중심에서 원 위의 한 점까지의 거리예요. 지름의 절반이에요.', hook: '📏 지름 = 반지름 × 2! 반지름 = 지름 ÷ 2', hanja: '半 반 반 + 지름(우리말)', ex: '지름 10 cm → 반지름 5 cm' },
    { term: '지름', unit: 5, label: '지름', easy: '원의 중심을 지나 원 위의 두 점을 이은 선분이에요. 반지름의 2배예요.', hook: '📏 원주 = 지름 × 3.14!', hanja: '지름(우리말)', ex: '반지름 5 cm → 지름 10 cm' },
    { term: '원기둥', unit: 6, label: '원기둥', easy: '서로 평행하고 합동인 원 모양 밑면 2개와, 그것을 감싼 옆면으로 된 입체도형이에요.', hook: '🥫 밑면(원) 2개 + 옆면 1개 → 펴면 직사각형!', hanja: '圓 둥근 원 + 기둥(우리말)', ex: '캔 음료수, 원기둥 모양 통' },
    { term: '옆면', unit: 6, label: '옆면', easy: '입체도형에서 밑면이 아닌, 둘레를 감싸고 있는 굽은 면이에요.', hook: '🔄 원기둥 옆면 → 펴면 직사각형 · 원뿔 옆면 → 펴면 부채꼴', hanja: '옆(우리말) + 面 낯 면', ex: '원기둥의 옆면은 직사각형으로 펼쳐져요' },
    { term: '밑면', unit: 6, label: '밑면', easy: '입체도형에서 위·아래에 있는, 서로 평행하고 합동인 두 면(또는 바닥에 닿는 면)이에요.', hook: '⬇️ 원기둥·원뿔의 밑면은 원 모양!', hanja: '밑(우리말) + 面 낯 면', ex: '원기둥의 밑면은 원 2개, 원뿔의 밑면은 원 1개' },
    { term: '전개도', unit: 6, label: '전개도', easy: '입체도형을 모서리를 따라 잘라 펼쳐서 평면 위에 놓은 그림이에요.', hook: '📐 원기둥 전개도: 옆면 직사각형의 가로 = 밑면 원의 원주, 세로 = 높이!', hanja: '展 펼칠 전 + 開 열 개 + 圖 그림 도', ex: '원기둥 전개도 = 직사각형 1개 + 원 2개' },
    { term: '원뿔', unit: 6, label: '원뿔', easy: '밑면이 원 1개이고, 꼭짓점 1개로 뾰족하게 모인 입체도형이에요.', hook: '🍦 꼭짓점 1개 + 밑면(원) 1개 + 옆면(펴면 부채꼴)', hanja: '圓 둥근 원 + 뿔(우리말)', ex: '아이스크림 콘, 파티 모자' },
    { term: '모선', unit: 6, label: '모선', easy: '원뿔에서 꼭짓점과 밑면의 한 점을 이은 선분이에요. 높이보다 길어요.', hook: '📐 모선 = 빗변! 높이보다 길어요', hanja: '母 어미 모 + 線 줄 선', ex: '꼭짓점 → 밑면의 한 점 (비스듬히)' },
    { term: '구', unit: 6, label: '구', easy: '공 모양의 입체도형이에요. 어느 방향에서 보아도 원 모양이에요.', hook: '⚽ 반지름·지름·중심이 있고, 어느 방향에서 봐도 원!', hanja: '球 공 구', ex: '지구본, 축구공' },
    { term: '회전체', unit: 6, label: '회전체', easy: '평면도형을 한 직선을 축으로 하여 한 바퀴 돌릴 때 만들어지는 입체도형이에요.', hook: '🔄 직사각형 → 원기둥 · 직각삼각형 → 원뿔 · 반원 → 구!', hanja: '回 돌 회 + 轉 구를 전 + 體 몸 체', ex: '직사각형을 한 변을 축으로 돌리면 원기둥' }
  ];

  var UNITS_META = [
    { id: 'y1', num: 1, kicker: '1단원', title: '분수의 나눗셈', desc: '(분수)÷(분수), (자연수)÷(분수), 대분수 나눗셈까지 — 왜 역수를 곱하는지 막대 그림으로 하나하나!', mech: '➗ 막대 나눗셈 · 뒤집어 곱하기', playable: true },
    { id: 'y2', num: 2, kicker: '2단원', title: '소수의 나눗셈', desc: '(소수)÷(소수) — 같은 배로 키우기, 자릿수가 다를 때, 나머지 소수점 주의, 몫의 반올림까지!', mech: '🔢 소수점 이동 · 나머지 자리 · 반올림', playable: true },
    { id: 'y3', num: 3, kicker: '3단원', title: '공간과 입체', desc: '쌓기나무로 만든 입체도형 — 위·앞·옆에서 본 모양, 층별 개수, 숫자표로 3D 복원까지!', mech: '🧊 3D 쌓기나무 · 위·앞·옆', playable: true },
    { id: 'y4', num: 4, kicker: '4단원', title: '비례식과 비례배분', desc: '비의 성질, 간단한 자연수의 비, 비례식(전항·후항·외항·내항), 외항의 곱 = 내항의 곱, 비례배분 바 모델까지!', mech: '⚖️ 비례식 · 외항의 곱 = 내항의 곱', playable: true },
    { id: 'y5', num: 5, kicker: '5단원', title: '원의 둘레와 넓이', desc: '원주율 3.14, 원주 구하기, 원의 넓이 어림, 원을 잘라 직사각형으로 바꾸기(8·16·32조각), 반원·사분원·도넛!', mech: '⭕ 원주율 · 원의 넓이', playable: true },
    { id: 'y6', num: 6, kicker: '6단원', title: '원기둥, 원뿔, 구', desc: '원기둥·원뿔·구의 구성 요소, 3D + 전개도(옆면 가로 = 원주!), 모선과 높이, 위·앞·옆에서 본 모양 비교!', mech: '🥫 3D + 전개도 · 회전체', playable: true }
  ];
  var UNIT_TITLES = { 1: '분수의 나눗셈', 2: '소수의 나눗셈', 3: '공간과 입체', 4: '비례식과 비례배분', 5: '원의 둘레와 넓이', 6: '원기둥, 원뿔, 구' };
  var CONCEPT_LABELS = { y1: '1단원 · 분수의 나눗셈', y2: '2단원 · 소수의 나눗셈', y3: '3단원 · 공간과 입체', y4: '4단원 · 비례식과 비례배분', y5: '5단원 · 원의 둘레와 넓이', y6: '6단원 · 원기둥, 원뿔, 구' };
  var GLOSSARY_TITLES = { 1: '1단원 · 분수의 나눗셈', 2: '2단원 · 소수의 나눗셈', 3: '3단원 · 공간과 입체', 4: '4단원 · 비례식과 비례배분', 5: '5단원 · 원의 둘레와 넓이', 6: '6단원 · 원기둥, 원뿔, 구' };

  /* ============================================================
     인터랙티브 개념 카드 목록 (단원별 5~6장)
     ============================================================ */
  var CONCEPTS62 = {
    y1: [
      { id: 'y1-c1', render: cardY1c1 },
      { id: 'y1-c2', render: cardY1c2 },
      { id: 'y1-c3', render: cardY1c3 },
      { id: 'y1-c4', render: cardY1c4 },
      { id: 'y1-c5', render: cardY1c5 }
    ],
    y2: [
      { id: 'y2-c1', render: cardY2c1 },
      { id: 'y2-c2', render: cardY2c2 },
      { id: 'y2-c3', render: cardY2c3 },
      { id: 'y2-c4', render: cardY2c4 },
      { id: 'y2-c5', render: cardY2c5 }
    ],
    y3: [
      { id: 'y3-c1', render: cardY3c1 },
      { id: 'y3-c2', render: cardY3c2 },
      { id: 'y3-c3', render: cardY3c3 },
      { id: 'y3-c4', render: cardY3c4 },
      { id: 'y3-c5', render: cardY3c5 }
    ],
    y4: [
      { id: 'y4-c1', render: cardY4c1 },
      { id: 'y4-c2', render: cardY4c2 },
      { id: 'y4-c3', render: cardY4c3 },
      { id: 'y4-c4', render: cardY4c4 },
      { id: 'y4-c5', render: cardY4c5 },
      { id: 'y4-c6', render: cardY4c6 }
    ],
    y5: [
      { id: 'y5-c1', render: cardY5c1 },
      { id: 'y5-c2', render: cardY5c2 },
      { id: 'y5-c3', render: cardY5c3 },
      { id: 'y5-c4', render: cardY5c4 },
      { id: 'y5-c5', render: cardY5c5 },
      { id: 'y5-c6', render: cardY5c6 }
    ],
    y6: [
      { id: 'y6-c1', render: cardY6c1 },
      { id: 'y6-c2', render: cardY6c2 },
      { id: 'y6-c3', render: cardY6c3 },
      { id: 'y6-c4', render: cardY6c4 },
      { id: 'y6-c5', render: cardY6c5 }
    ]
  };

  /* ============================================================
     학기 메타 등록 — status: 'open' (4~6단원은 로비 지도에 '준비 중' 자리만)
     ============================================================ */
  window.EAGLES_SEMESTERS = window.EAGLES_SEMESTERS || {};
  window.EAGLES_SEMESTERS['6-2'] = {
    id: '6-2', grade: 6, semester: 2, short: '6-2', label: '6학년 2학기', status: 'open', badge: 'OPEN',
    badgeIcon: '📕', badgeLabel: '6학년 2학기 · 전 6단원 OPEN',
    title: '초6 2학기 수학 · 전 6단원', logoSub: '초6 2학기 수학 · 전 6단원',
    desc: '분수의 나눗셈 · 소수의 나눗셈 · 공간과 입체 · 비례식과 비례배분 · 원의 둘레와 넓이 · 원기둥, 원뿔, 구',
    longDesc: '분수의 나눗셈 · 소수의 나눗셈 · 공간과 입체 · 비례식과 비례배분 · 원의 둘레와 넓이 · 원기둥, 원뿔, 구',
    soonNote: '',
    unitCount: 6, units: UNITS_META, stages: {},
    conceptLabels: CONCEPT_LABELS, derbyUnitTitles: UNIT_TITLES, glossaryUnitTitles: GLOSSARY_TITLES,
    terms: TERMS62, playerUnits: [],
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
      POOLS[u][tier].forEach(function (fn, i) { TEMPLATES.push({ id: 'y' + u + '_' + tier + '_' + i + '_' + (fn.name || 'gen'), unit: Number(u), fn: fn, tier: tier }); });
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

  window.EAGLES_62 = {
    id: '6-2', unitCount: 6, unitsMeta: UNITS_META, concepts: CONCEPTS62, terms: TERMS62,
    labels: CONCEPT_LABELS, unitTitles: UNIT_TITLES,
    gen: gen, deep: deep, story: story, genTemplate: genTemplate,
    templates: TEMPLATES.map(function (t) { return { id: t.id, unit: t.unit, tier: t.tier }; }),
    pools: POOLS, storyDefs: STORY_DEFS, diag: {}, easy: S62_EASY
  };
})();
