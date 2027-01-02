/* ============================================================
   학습야구왕 data/all-mix.js — 초등 수학 종합문제 (all-mix · OPEN)
   6영역: ① 수와 연산 믹스 ② 분수·소수 총결산 ③ 비·비율·비례식 믹스
           ④ 평면·입체도형 믹스 ⑤ 규칙·자료·평균·가능성 믹스 ⑥ 복합 킬러 도전
   - 1~5영역: 4-review · 5-1 · 5-2 · 6-1 · 6-2 문제은행에서 동적으로 당겨오는 믹스
              (출제 시 원래 학기·단원을 meta.origin 에 심고, 문제 머리에는 영역만 보여 준다)
   - 6영역: 신규 복합 킬러 48템플릿(12가족 × rookie/pro/legend/story)
   - window.EAGLES_SEMESTERS['all-mix'] : 학기 메타 · 6영역 · 용어(단어 비밀해독집)
   - window.EAGLES_ALLMIX : gen/deep/story/genTemplate + concepts(18장) + easy(복합 킬러 쉬운 풀이)
   ============================================================ */
(function () {
  'use strict';

  /* ---------- tiny helpers ---------- */
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuf(arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function comma(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function fmtNum(v) {
    if (typeof v !== 'number' || !isFinite(v)) return String(v);
    if (Math.floor(v) === v) return comma(v);
    var s = String(Math.round(v * 1000000) / 1000000), p = s.split('.');
    return comma(Number(p[0])) + '.' + p[1];
  }
  function fmtDec(v) { return String(Math.round(v * 1000000) / 1000000); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); }
  function hasBatchim(w) { var s = String(w == null ? '' : w), c = s.charCodeAt(s.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && ((c - 0xAC00) % 28) !== 0; }
  function withJosa(w, j1, j2) { return String(w) + (hasBatchim(w) ? j1 : j2); }
  function gcdN(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function lcmN(a, b) { return a * b / (gcdN(a, b) || 1); }
  function fracHTML(n, d, cls) { return '<span class="frac ' + (cls || 'md') + '"><span class="num">' + n + '</span><span class="mid"></span><span class="den">' + d + '</span></span>'; }
  function mixedHTML(w, n, d, cls) { return '<span class="mfrac ' + (cls || 'md') + '"><span class="w">' + w + '</span>' + fracHTML(n, d, 'f') + '</span>'; }
  function reduceFrac(n, d) { var g = gcdN(n, d) || 1; return { n: n / g, d: d / g, g: g }; }
  function fracTxtOf(rn, rd) { if (rd === 1) return String(rn); return rn + '/' + rd; }
  function fracHOf(rn, rd) { if (rd === 1) return String(rn); return fracHTML(rn, rd, 'md'); }
  function fOpt(n, d) { var r = reduceFrac(n, d); return { h: fracHOf(r.n, r.d), txt: fracTxtOf(r.n, r.d), rn: r.n, rd: r.d }; }
  function fW(n, d, why, tip) { var r = reduceFrac(n, d); return { h: fracHOf(r.n, r.d), txt: fracTxtOf(r.n, r.d), why: why, tip: tip || '' }; }
  function nOpt(v, unit) { var s = fmtNum(v) + (unit || ''); return { h: s, txt: s }; }
  function nW(v, unit, why, tip) { var s = fmtNum(v) + (unit || ''); return { h: s, txt: s, why: why, tip: tip || '' }; }
  function sOpt(v) { var s = String(v); return { h: s, txt: s }; }
  function sW(v, why, tip) { var s = String(v); return { h: s, txt: s, why: why, tip: tip || '' }; }
  function tOpt(html, txt) { return { h: html, txt: String(txt) }; }
  function tW(html, txt, why, tip) { return { h: html, txt: String(txt), why: why, tip: tip || '' }; }
  function solStep(title, valueHtml) { return '<div class="sol-step"><div class="sol-step-h">' + title + '</div><div class="sol-step-v">' + valueHtml + '</div></div>'; }
  function stripAnsLabel(s) { return String(s == null ? '' : s).replace(/^\s*정답\s*[:：]\s*/, ''); }
  function pack(steps, why, trap, finalHtml) {
    var s = '';
    for (var i = 0; i < steps.length; i++) s += solStep(steps[i][0], steps[i][1]);
    s += '<div class="sol-why">' + why + '</div><div class="sol-trap">🚨 실수 포인트: ' + trap + '</div><div class="sol-final">정답: ' + stripAnsLabel(finalHtml) + '</div>';
    return s;
  }

  /* ---------- question builder (4 options, exactly 1 ok) ---------- */
  function mkQ(unit, qHtml, correct, wrongs, solHtml, vis, meta) {
    var seenT = {}, seenH = {}, out = [];
    function add(o) {
      if (!o) return false;
      var t = String(o.txt), h = String(o.h);
      if (t === '' || t === 'NaN' || t === 'undefined' || t === 'Infinity' || t === '-Infinity') return false;
      if (seenT[t] || seenH[h]) return false;
      seenT[t] = 1; seenH[h] = 1;
      out.push({ h: h, txt: t, ok: !!o.ok, why: o.why || '', tip: o.tip || '' });
      return true;
    }
    add({ h: correct.h, txt: correct.txt, ok: true });
    for (var i = 0; i < wrongs.length && out.length < 4; i++) { if (!wrongs[i]) continue; add(wrongs[i]); }
    if (out.length < 4) throw new Error('EAGLES_ALLMIX: 보기 4개를 만들지 못했습니다 — ' + correct.txt);
    var shuffled = shuf(out);
    var ansIdx = 0; for (var k = 0; k < shuffled.length; k++) if (shuffled[k].ok) { ansIdx = k; break; }
    var ans = shuffled[ansIdx];
    var q = { unit: unit, q: qHtml, opts: shuffled, ansIdx: ansIdx, ansHtml: ans.h, ansText: ans.txt, sol: solHtml || '', vis: vis || '' };
    q.meta = meta || {};
    return q;
  }

  /* ---------- small visual builders (HTML/CSS — EaglesEasy 그림) ---------- */
  function ePack(steps, pic, why, trap, fin) {
    var NO = ['①', '②', '③', '④', '⑤', '⑥', '⑦'];
    var h = '';
    for (var i = 0; i < steps.length; i++) {
      var s = steps[i]; if (!s) continue;
      h += '<div class="sol-step"><div class="sol-step-h">' + NO[i] + ' ' + s[0] + '</div><div class="sol-easy">' + s[1] + '</div>' + (s[2] ? '<div class="sol-pic">' + s[2] + '</div>' : '') + '</div>';
    }
    if (pic) h += pic;
    h += '<div class="sol-why">💡 왜 그럴까요? ' + why + '</div><div class="sol-trap">🚨 실수 포인트: ' + trap + '</div><div class="sol-final">정답: ' + stripAnsLabel(fin) + '</div>';
    return h;
  }
  function eBar(parts) { /* parts: [{w:비율, cls:'on'|'on2'|'on3'|'', lab:'라벨'}] */
    var s = '<span class="sam-ebar">';
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      s += '<i class="' + (p.cls || '') + '" style="flex:' + p.w + '">' + (p.lab || '') + '</i>';
    }
    return s + '</span>';
  }
  function eBarRow(label, parts) { return '<div class="sam-eqrow">' + (label ? '<span class="sam-eblab">' + label + '</span>' : '') + eBar(parts) + '</div>'; }
  function eGrid100(fill, cls) { /* 10x10 모눈 — fill칸 채움(0~100) */
    var n = Math.max(0, Math.min(100, fill)), cells = '';
    for (var i = 0; i < 100; i++) cells += '<i class="' + (i < n ? (cls || 'on') : '') + '"></i>';
    return '<span class="sam-grid100">' + cells + '</span>';
  }
  function eStackRow(label, list, hi) { /* 쌓기나무 층 시각화: 각 칸(열) 높이 */
    var s = '<span class="sam-stk">';
    for (var i = 0; i < list.length; i++) {
      var h = list[i], col = '<span class="sam-stkcol' + (hi === i ? ' hi' : '') + '">';
      for (var k = 0; k < 4; k++) col += '<i class="' + (k < h ? 'on' : '') + '"></i>';
      s += col + '<b>' + h + '</b></span>';
    }
    return '<div class="sam-eqrow">' + (label ? '<span class="sam-eblab">' + label + '</span>' : '') + s + '</div>';
  }

  /* ============================================================
     종합문제(all-mix) 전용 CSS — 개념 카드 · 복합 킬러 · 출처 개념 배지
     ============================================================ */
  var SALL_CSS = [
    /* --- 📚 출처 개념 배지 (풀이 패널 안) --- */
    '.sol-origin{display:flex;flex-direction:column;gap:6px;background:#f5f3ff;border:2px solid #c4b5fd;border-radius:14px;padding:8px 10px;}',
    '.sol-origin-h{font-size:13.5px;font-weight:900;color:#5b21b6;letter-spacing:.2px;}',
    '.sol-origin-btns{display:flex;gap:6px;flex-wrap:wrap;}',
    '.sol-origin-btn{min-height:42px;padding:4px 12px;border-radius:12px;border:2.5px solid #a78bfa;background:#fff;color:#5b21b6;font-weight:900;font-size:13.5px;font-family:inherit;cursor:pointer;box-shadow:0 3px 0 #a78bfa;line-height:1.25;touch-action:manipulation;}',
    '.sol-origin-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #a78bfa;}',
    '@media (max-width:640px){.sol-origin{padding:6px 8px;gap:4px;}.sol-origin-h{font-size:12px;}.sol-origin-btn{min-height:36px;padding:3px 9px;font-size:12px;border-radius:10px;}}',
    /* --- 개념 카드 2단 레이아웃 --- */
    '.sam-split{display:flex;flex-direction:column;gap:8px;min-width:0;background:#fff;border:2px solid #e2e8f0;border-radius:16px;padding:10px 12px;margin-top:6px;text-align:center;}',
    '.sam-split-l,.sam-split-r{display:flex;flex-direction:column;gap:8px;min-width:0;align-items:stretch;}',
    '.sam-split .viz-box{margin-top:0;padding:8px 10px;}',
    '@media (min-width:641px){',
    '  .sam-split{display:grid;grid-template-columns:minmax(0,1.06fr) minmax(0,1fr);gap:24px;align-items:center;padding:14px 20px;margin-top:0;}',
    '  .sam-split-l,.sam-split-r{gap:10px;justify-content:center;}',
    '  .sam-split-l .viz-box{width:100%;}',
    '}',
    '.sam-viz{display:flex;flex-direction:column;gap:8px;align-items:center;justify-content:center;}',
    '.sam-cap{font-size:12.5px;font-weight:800;color:#475569;line-height:1.35;}',
    '.sam-eq{font-size:19px;font-weight:900;color:#0b1930;text-align:center;line-height:1.4;display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap;}',
    '.sam-steps{display:flex;flex-direction:column;gap:6px;}',
    '.sam-step{font-size:13.5px;font-weight:800;color:#334155;line-height:1.45;background:#fff;border:2px solid #e2e8f0;border-radius:12px;padding:6px 10px;text-align:left;}',
    '.sam-step .k{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:999px;background:#ff6a00;color:#fff;font-size:12px;font-weight:900;margin-right:6px;vertical-align:middle;}',
    '.sam-why{font-size:13px;font-weight:800;color:#1e3a8a;background:#eff6ff;border:2px solid #bfdbfe;border-radius:12px;padding:6px 10px;line-height:1.45;text-align:left;}',
    '.sam-warn{font-size:12.5px;font-weight:800;color:#9f1239;background:#fff1f2;border:2px solid #fda4af;border-radius:12px;padding:5px 10px;line-height:1.4;text-align:left;}',
    '.sam-key{font-size:12.5px;font-weight:800;color:#7c2d12;background:#fffbeb;border:2px solid #fcd34d;border-radius:12px;padding:6px 10px;line-height:1.45;text-align:left;}',
    '.sam-btnrow{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;}',
    '.sam-btn{min-height:40px;padding:0 14px;border-radius:12px;border:2.5px solid #fdba74;background:#fff7ed;color:#9a3412;font-weight:900;font-size:14px;font-family:inherit;cursor:pointer;box-shadow:0 3px 0 #fdba74;white-space:nowrap;touch-action:manipulation;display:inline-flex;align-items:center;justify-content:center;gap:4px;}',
    '.sam-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #fdba74;}',
    '.sam-btn[disabled]{opacity:.38;cursor:default;pointer-events:none;box-shadow:1px 0 0 #fdba74;transform:none;}',
    '.sam-btn.pri{background:linear-gradient(180deg,#ff9a3d,#ff6a00);color:#fff;border-color:#ffd76a;box-shadow:0 3px 0 #b84a00;}',
    /* --- 표 · 칩 · 막대 · 100칸 모눈 · 쌓기나무 --- */
    '.sam-tbl{border-collapse:separate;border-spacing:3px;margin:4px auto;font-weight:900;font-size:13.5px;color:#0b1930;}',
    '.sam-tbl th{background:#132645;color:#ffd76a;border-radius:8px;padding:3px 9px;font-size:12.5px;}',
    '.sam-tbl td{background:#fff;border:2px solid #cbd5e1;border-radius:8px;padding:3px 9px;text-align:center;}',
    '.sam-tbl td.hi{background:#fff7ed;border-color:#fb923c;color:#9a3412;}',
    '.sam-tbl td.top{background:#e0f2fe;border-color:#38bdf8;color:#075985;}',
    '.sam-chiprow{display:flex;gap:5px;flex-wrap:wrap;justify-content:center;}',
    '.sam-chip{display:inline-flex;align-items:center;justify-content:center;min-width:34px;padding:3px 9px;border-radius:999px;background:#f1f5f9;border:2px solid #cbd5e1;font-weight:900;font-size:13px;color:#334155;}',
    '.sam-chip.on{background:#fb923c;border-color:#c2410c;color:#fff;}',
    '.sam-chip.best{background:#34d399;border-color:#047857;color:#052e16;}',
    '.sam-ebar{display:flex;height:30px;border:2.5px solid #475569;border-radius:8px;overflow:hidden;background:#fff;width:100%;min-width:120px;}',
    '.sam-ebar i{display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:900;font-size:11.5px;color:#0b1930;border-right:1px solid #94a3b8;min-width:0;overflow:hidden;white-space:nowrap;}',
    '.sam-ebar i:last-child{border-right:0;}',
    '.sam-ebar i.on{background:#60a5fa;} .sam-ebar i.on2{background:#fb923c;} .sam-ebar i.on3{background:#34d399;} .sam-ebar i.on4{background:#fde047;} .sam-ebar i.dim{background:#f1f5f9;}',
    '.sam-eqrow{display:flex;align-items:center;gap:8px;width:100%;}',
    '.sam-eblab{flex:0 0 auto;font-size:12.5px;font-weight:900;color:#475569;white-space:nowrap;}',
    '.sam-grid100{display:grid;grid-template-columns:repeat(10,1fr);gap:1px;width:min(220px,60vw);background:#cbd5e1;border:2px solid #475569;border-radius:6px;padding:1px;box-sizing:border-box;}',
    '.sam-grid100 i{aspect-ratio:1;background:#fff;display:block;}',
    '.sam-grid100 i.on{background:#fb923c;} .sam-grid100 i.on2{background:#34d399;}',
    '.sam-stk{display:flex;gap:10px;align-items:flex-end;justify-content:center;}',
    '.sam-stkcol{display:flex;flex-direction:column;gap:2px;align-items:center;font-size:12px;font-weight:900;color:#475569;}',
    '.sam-stkcol i{width:26px;height:16px;border-radius:4px;border:2px solid #cbd5e1;background:#fff;display:block;box-sizing:border-box;}',
    '.sam-stkcol i.on{background:#93c5fd;border-color:#1d4ed8;}',
    '.sam-stkcol.hi i.on{background:#fb923c;border-color:#c2410c;}',
    '.sam-badge{display:inline-flex;align-items:center;justify-content:center;padding:2px 10px;border-radius:999px;background:#132645;color:#ffd76a;font-size:12px;font-weight:900;white-space:nowrap;}',
    '.sam-u{margin-left:3px;font-size:.82em;font-weight:900;}',
    '@media (max-width:640px){',
    '  .sam-split{padding:8px 9px;gap:6px;}',
    '  .sam-split-l,.sam-split-r{gap:6px;}',
    '  .sam-eq{font-size:15px;line-height:1.3;}',
    '  .sam-steps{gap:4px;}',
    '  .sam-step{font-size:11.5px;padding:4px 8px;line-height:1.38;}',
    '  .sam-step .k{width:17px;height:17px;font-size:11px;margin-right:4px;}',
    '  .sam-why,.sam-warn,.sam-key{font-size:11px;padding:4px 8px;line-height:1.35;}',
    '  .sam-viz{gap:5px;}',
    '  .sam-btn{min-height:34px;padding:0 10px;font-size:12px;}',
    '  .sam-btnrow{gap:6px;}',
    '  .sam-tbl{font-size:11.5px;} .sam-tbl th{font-size:11px;padding:2px 6px;} .sam-tbl td{padding:2px 6px;}',
    '  .sam-chip{font-size:11.5px;min-width:28px;padding:2px 7px;}',
    '  .sam-ebar{height:24px;} .sam-ebar i{font-size:10px;}',
    '  .sam-stkcol i{width:22px;height:13px;}',
    '  .sam-cap{font-size:11px;line-height:1.3;}',
    '}'
  ].join('\n');
  if (typeof document !== 'undefined' && !document.getElementById('sall-css')) {
    var st = document.createElement('style'); st.id = 'sall-css'; st.textContent = SALL_CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  var SAM = { sb: {} };

  /* ============================================================
     1~5영역 — 다른 학기 문제은행에서 동적으로 당겨오는 믹스 풀
     ============================================================ */
  var SEM_UNIT_TITLES = {
    '4-review': { 1: '곱셈과 나눗셈', 2: '규칙 찾기', 3: '분수의 덧셈과 뺄셈', 4: '삼각형·사각형·다각형', 5: '소수의 덧셈과 뺄셈' },
    '5-1': { 1: '자연수의 혼합 계산', 2: '약수와 배수', 3: '규칙과 대응', 4: '약분과 통분', 5: '분수의 덧셈과 뺄셈', 6: '다각형의 둘레와 넓이' },
    '5-2': { 1: '수의 범위와 올림·버림·반올림', 2: '분수의 곱셈', 3: '합동과 대칭', 4: '소수의 곱셈', 5: '직육면체와 정육면체', 6: '평균과 가능성' },
    '6-1': { 1: '분수의 나눗셈', 2: '각기둥과 각뿔', 3: '소수의 나눗셈', 4: '비와 비율', 5: '여러 가지 그래프', 6: '직육면체의 부피와 겉넓이' },
    '6-2': { 1: '분수의 나눗셈', 2: '소수의 나눗셈', 3: '공간과 입체', 4: '비례식과 비례배분', 5: '원의 둘레와 넓이', 6: '원기둥, 원뿔, 구' }
  };
  var SEM_SHORT = { '4-review': '4학년', '5-1': '5-1', '5-2': '5-2', '6-1': '6-1', '6-2': '6-2' };
  var SEM_PREFIX = { '4-review': 'r', '5-1': 'u', '5-2': 's', '6-1': 'x', '6-2': 'y', 'all-mix': 'z' };
  var SEM_MODNAME = { '4-review': 'EAGLES_4REVIEW', '5-2': 'EAGLES_52', '6-1': 'EAGLES_61', '6-2': 'EAGLES_62' };

  function originLink(sem, unit) {
    var t = (SEM_UNIT_TITLES[sem] && SEM_UNIT_TITLES[sem][unit]) || (unit + '단원');
    return { sem: sem, unit: Number(unit), short: SEM_SHORT[sem] + ' ' + unit + '단원', label: SEM_SHORT[sem] + ' ' + unit + '단원 · ' + t };
  }

  /* 영역별 출처(다른 학기·단원) 목록 — 이 목록만 문제 풀에 들어간다 */
  var MIX_AREAS = {
    1: [{ sem: '4-review', unit: 1 }, { sem: '4-review', unit: 5 }, { sem: '5-1', unit: 1 }, { sem: '5-1', unit: 2 }, { sem: '5-2', unit: 1 }],
    2: [{ sem: '5-1', unit: 4 }, { sem: '5-1', unit: 5 }, { sem: '5-2', unit: 2 }, { sem: '5-2', unit: 4 }, { sem: '6-1', unit: 1 }, { sem: '6-1', unit: 3 }, { sem: '6-2', unit: 1 }, { sem: '6-2', unit: 2 }],
    3: [{ sem: '6-1', unit: 4 }, { sem: '6-2', unit: 4 }],
    4: [{ sem: '5-1', unit: 6 }, { sem: '5-2', unit: 3 }, { sem: '5-2', unit: 5 }, { sem: '6-1', unit: 2 }, { sem: '6-1', unit: 6 }, { sem: '6-2', unit: 3 }, { sem: '6-2', unit: 5 }, { sem: '6-2', unit: 6 }],
    5: [{ sem: '4-review', unit: 2 }, { sem: '5-1', unit: 3 }, { sem: '5-2', unit: 6 }, { sem: '6-1', unit: 5 }]
  };

  /* 학기 모듈별 템플릿 목록(준비 중 단계) — bridge(연계) 템플릿은 제외 */
  var _tplCache = {};
  function moduleOfSem(sem) { var nm = SEM_MODNAME[sem]; return nm ? (window[nm] || null) : null; }
  function templateIdsOf(M, unit, tier) {
    if (!M || !Array.isArray(M.templates)) return [];
    var out = [];
    for (var i = 0; i < M.templates.length; i++) {
      var t = M.templates[i];
      if (!t || t.bridge) continue;
      if (Number(t.unit) === Number(unit) && (t.tier || 'story') === tier) out.push(t.id);
    }
    return out;
  }
  function validMixQ(q) {
    if (!q || !q.opts || q.opts.length !== 4) return false;
    var ok = 0; for (var i = 0; i < 4; i++) if (q.opts[i] && q.opts[i].ok) ok++;
    return ok === 1;
  }
  var TIER_CASCADE = { easy: ['easy'], hard: ['hard', 'easy'], deep: ['deep', 'hard', 'easy'], story: ['story'] };

  function pullFromSource(src, tier) {
    if (src.sem === '5-1') {
      if (tier === 'story') {
        try { var st = window.EaglesStory && typeof window.EaglesStory.gen === 'function' ? window.EaglesStory.gen(src.unit) : null; if (validMixQ(st)) return st; } catch (e) {}
      }
      var L = window.EAGLES_51_LEGACY; if (!L) return null;
      var lt = (tier === 'story') ? ['hard', 'easy'] : (TIER_CASCADE[tier] || ['easy']);
      for (var a = 0; a < lt.length; a++) {
        var q1 = null; try { q1 = L.gen(src.unit, lt[a]); } catch (e) { q1 = null; }
        if (validMixQ(q1)) return q1;
      }
      return null;
    }
    var M = moduleOfSem(src.sem); if (!M || typeof M.genTemplate !== 'function') return null;
    var order = TIER_CASCADE[tier] || ['easy'];
    for (var k = 0; k < order.length; k++) {
      var ck = src.sem + ':' + src.unit + ':' + order[k];
      var ids = _tplCache[ck]; if (!ids) { ids = _tplCache[ck] = templateIdsOf(M, src.unit, order[k]); }
      if (!ids.length) continue;
      var start = Math.floor(Math.random() * ids.length);
      for (var j = 0; j < ids.length; j++) {
        var id = ids[(start + j) % ids.length], q2 = null;
        try { q2 = M.genTemplate(id); } catch (e) { q2 = null; }
        if (validMixQ(q2) && !(q2.meta && q2.meta.bridge)) return q2;
      }
    }
    return null;
  }

  function pullOne(unit, tier) {
    var srcs = MIX_AREAS[unit]; if (!srcs || !srcs.length) return null;
    var order = shuf(srcs.slice());
    for (var i = 0; i < order.length; i++) {
      var q = pullFromSource(order[i], tier);
      if (q) return { q: q, src: order[i] };
    }
    return null;
  }

  /* 당겨온 문제를 all-mix 영역에 맞게 감싼다 — 원래 학기·단원은 meta.origin 에만 저장(스포일러 방지) */
  function wrapMixQ(q, areaUnit, src, tier) {
    q.meta = q.meta || {};
    var link = originLink(src.sem, src.unit);
    q.meta.origin = { sem: link.sem, unit: link.unit, label: link.label, short: link.short, extraLinks: [] };
    q.meta.allmix = true;
    q.meta.area = Number(areaUnit);
    q.meta.srcSem = src.sem;
    q.meta.srcUnit = Number(src.unit);
    q.meta.srcTier = tier;
    if (tier === 'story') q.meta.story = true;
    q.meta.allmixTmpl = 'mix_' + areaUnit + '_' + SEM_PREFIX[src.sem] + src.unit + '_' + tier;
    if (!q.meta.tmpl) q.meta.tmpl = q.meta.allmixTmpl;
    q.unit = Number(areaUnit);
    q._allmixMix = true;
    return q;
  }

  var _lastMixSig = {};
  function sigOf(q) { return String(q.unit) + ':' + String(q.q).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }

  function genMix(unit, tier) {
    var u = Number(unit) || 1;
    var last = _lastMixSig[u + '|' + tier] || '';
    for (var tries = 0; tries < 10; tries++) {
      var p = pullOne(u, tier); if (!p) continue;
      var wrapped = wrapMixQ(p.q, u, p.src, tier);
      var sig = sigOf(wrapped);
      if (sig === last && tries < 8) continue;
      _lastMixSig[u + '|' + tier] = sig;
      return wrapped;
    }
    var fb = pullOne(u, 'easy');
    return fb ? wrapMixQ(fb.q, u, fb.src, 'easy') : null;
  }

  /* ============================================================
     ★ 6영역 — 신규 복합 킬러 12가족 × 4단계 = 48템플릿
     (each family function: famName(tier) → mkQ 질문, tier: easy|hard|deep|story)
     ============================================================ */
  function mkOrigin(primary, extraArr) {
    var o = originLink(primary.sem, primary.unit);
    o.extraLinks = (extraArr || []).map(function (x) { var l = originLink(x.sem, x.unit); return { sem: l.sem, unit: l.unit, short: l.short, label: l.label }; });
    return o;
  }
  function fusionQ(fam, tier, o) {
    var meta = { kind: 'am_' + fam, family: fam, tier: tier, tmpl: 'am_' + fam + '_' + tier, allmix: true, story: tier === 'story', params: o.params || {}, origin: o.origin };
    var wrongs = [];
    for (var i = 0; i < o.wrongs.length; i++) {
      var w = o.wrongs[i]; if (!w) continue;
      wrongs.push({ h: w.h || w.txt, txt: w.txt, why: w.why, tip: w.tip || '' });
    }
    return mkQ(6, o.q, { h: o.ansH || o.ans, txt: o.ans }, wrongs, '', o.vis || '', meta);
  }
  function fOptU(n, d, u) { var r = reduceFrac(n, d); var h = (r.d === 1 ? String(r.n) : fracHTML(r.n, r.d, 'md')) + '<span class="sam-u">' + u + '</span>'; return { h: h, txt: fracTxtOf(r.n, r.d) + u }; }
  function fWU(n, d, u, why, tip) { var r = reduceFrac(n, d); var h = (r.d === 1 ? String(r.n) : fracHTML(r.n, r.d, 'md')) + '<span class="sam-u">' + u + '</span>'; return { h: h, txt: fracTxtOf(r.n, r.d) + u, why: why, tip: tip || '' }; }
  function fracRawOpt(n, d, why, tip) { return { h: fracHTML(n, d, 'md'), txt: n + '/' + d, why: why, tip: tip || '' }; }
  function hun(n) { return Math.round(n * 100); }          /* ×100 정수 스케일 (소수 오차 방지) */
  function fromHun(q) { return q / 100; }

  /* ---------- 1. 할인(%) + 소수 연산 + 거스름돈 ---------- */
  function famDiscount(tier) {
    /* v5.11.1 — 문항별 실제 개념만: 할인율·백분율(6-1 4) + 정가×할인율 곱셈·나눗셈(4-review 1). 소수의 곱셈은 이 문제들에 쓰이지 않음 */
    var origin = mkOrigin({ sem: '6-1', unit: 4 }, [{ sem: '4-review', unit: 1 }]);
    var S, P, d, pay, n, d1, d2;
    if (tier === 'easy') S = pick([{ P: 5000, d: 10, pay: 10000 }, { P: 8000, d: 25, pay: 10000 }, { P: 12000, d: 20, pay: 20000 }, { P: 20000, d: 30, pay: 30000 }, { P: 6000, d: 50, pay: 10000 }]);
    else if (tier === 'hard') S = pick([{ P: 8500, d: 20, n: 2, pay: 20000 }, { P: 4200, d: 25, n: 3, pay: 20000 }, { P: 1500, d: 40, n: 4, pay: 10000 }, { P: 3600, d: 15, n: 2, pay: 10000 }, { P: 12500, d: 12, n: 2, pay: 50000 }]);
    else if (tier === 'deep') S = pick([{ P: 15000, d1: 20, d2: 10 }, { P: 20000, d1: 25, d2: 20 }, { P: 24000, d1: 25, d2: 10 }, { P: 30000, d1: 30, d2: 20 }, { P: 12000, d1: 10, d2: 25 }, { P: 16000, d1: 20, d2: 25 }, { P: 40000, d1: 15, d2: 10 }]);
    else S = pick([{ P: 32000, d: 25, pay: 50000 }, { P: 24000, d: 30, pay: 30000 }, { P: 18500, d: 20, pay: 20000 }, { P: 45000, d: 40, pay: 100000 }, { P: 6800, d: 15, pay: 10000 }]);
    P = S.P;
    if (tier === 'deep') {
      d1 = S.d1; d2 = S.d2;
      var a1 = P * (100 - d1) / 100, fin = a1 * (100 - d2) / 100;
      var sumRate = P * (100 - d1 - d2) / 100;
      var q = '정가가 <b>' + comma(P) + '원</b>인 야구 배트를 <b>' + d1 + '% 할인</b>한 가격에서 <b>' + d2 + '%</b>를 한 번 더 할인해 주었어요. 최종 판매가는 얼마일까요?';
      var wrongs = [
        nW(sumRate, '원', d1 + '%와 ' + d2 + '%를 합쳐 ' + (d1 + d2) + '%를 한 번에 뺐어요. 할인은 차례차례 따로따로 해요!', '① ' + comma(P) + ' × ' + (100 - d1) + '/100 = ' + comma(a1) + '원 ② ' + comma(a1) + ' × ' + (100 - d2) + '/100'),
        nW(a1, '원', '첫 번째 ' + d1 + '% 할인한 가격에서 멈췄어요. 여기서 ' + d2 + '%를 한 번 더 할인해야 해요.', comma(a1) + ' × ' + (100 - d2) + '/100 = ?'),
        nW(a1 + a1 * d2 / 100, '원', '두 번째 할인을 빼지 않고 더했어요. "더 할인"은 가격이 내려가요.', a1 + '에서 ' + d2 + '%만큼 빼요.')
      ];
      return fusionQ('discount', tier, { q: q, ans: fmtNum(fin) + '원', wrongs: wrongs, params: { tier: tier, P: P, d1: d1, d2: d2, after1: a1, final: fin }, origin: origin });
    }
    if (tier === 'hard') {
      n = S.n; d = S.d;
      var total = P * n, disc = total * d / 100, sale = total - disc, change = S.pay - sale;
      var qh = '야구공 한 개가 <b>' + comma(P) + '원</b>이에요. <b>' + n + '개</b>를 <b>' + d + '% 할인</b>해서 사고 <b>' + comma(S.pay) + '원</b>을 냈어요. 거스름돈은 얼마일까요?';
      var oneSale = P - P * d / 100;
      var wh = [
        nW(S.pay - oneSale, '원', '한 개 값만 계산했어요. ' + n + '개를 샀으니 모두 ' + comma(total) + '원에서 할인해야 해요!', comma(total) + ' × ' + d + '/100 = ' + comma(disc) + '원 할인'),
        nW(S.pay - total, '원', '할인을 하나도 하지 않았어요. ' + comma(total) + '원에서 ' + comma(disc) + '원을 빼야 해요.', '판매가 = ' + comma(total) + ' − ' + comma(disc) + ' = ' + comma(sale) + '원'),
        nW(S.pay - (total - d), '원', d + '% 할인은 ' + comma(d) + '원을 빼는 게 아니에요. ' + comma(total) + '원의 ' + d + '/100만큼이에요.', '할인 금액 = ' + comma(total) + ' × ' + d + '/100 = ' + comma(disc) + '원'),
        nW(disc, '원', '그건 할인 금액이에요. 거스름돈은 낸 돈에서 판매가를 뺀 값!', comma(S.pay) + ' − ' + comma(sale) + ' = ?')
      ];
      return fusionQ('discount', tier, { q: qh, ans: fmtNum(change) + '원', wrongs: wh, params: { tier: tier, P: P, n: n, d: d, total: total, disc: disc, sale: sale, pay: S.pay, change: change }, origin: origin });
    }
    /* easy · story: 한 개 할인 + 거스름돈 */
    d = S.d; pay = S.pay;
    var dd = P * d / 100, ss = P - dd, cc = pay - ss;
    var qs = tier === 'story'
      ? '동네 야구단에서 응원용 유니폼을 샀어요. 정가 <b>' + comma(P) + '원</b>인 유니폼을 <b>' + d + '% 할인</b>해서 사고 <b>' + comma(pay) + '원</b>을 냈습니다. 거스름돈은 얼마인가요?'
      : '야구 모자 한 개의 정가가 <b>' + comma(P) + '원</b>이에요. <b>' + d + '% 할인</b>해서 사고 <b>' + comma(pay) + '원</b>을 냈을 때, 거스름돈은 얼마일까요?';
    var ws = [
      nW(pay - (P - d), '원', d + '% 할인은 ' + comma(d) + '원을 빼는 게 아니에요. 정가의 ' + d + '/100만큼(=' + comma(dd) + '원)을 빼요!', '할인 금액 = ' + comma(P) + ' × ' + d + '/100 = ' + comma(dd) + '원'),
      nW(pay - P, '원', '할인을 하나도 빼지 않았어요. 정가 ' + comma(P) + '원에서 ' + comma(dd) + '원을 빼야 해요.', '판매가 = ' + comma(P) + ' − ' + comma(dd) + ' = ' + comma(ss) + '원'),
      nW(dd, '원', '그건 할인 금액이에요. 거스름돈은 낸 돈에서 판매가를 뺀 값이에요.', comma(pay) + ' − ' + comma(ss) + ' = ?'),
      nW(ss, '원', '그건 할인된 판매가예요. 거스름돈은 낸 돈에서 판매가를 빼요.', comma(pay) + ' − ' + comma(ss) + ' = ?')
    ];
    return fusionQ('discount', tier, { q: qs, ans: fmtNum(cc) + '원', wrongs: ws, params: { tier: tier, P: P, d: d, pay: pay, disc: dd, sale: ss, change: cc }, origin: origin });
  }

  /* ---------- 2. 비례배분 + 분수의 나눗셈 (비로 나눈 뒤 컵·병으로 소분) ---------- */
  function famShare(tier) {
    /* v5.11.1 — 비례배분(6-2 4) + (자연수)÷(분수) 분수의 나눗셈(6-2 1). 6-1 1(분수÷자연수)은 쓰이지 않음 */
    var origin = mkOrigin({ sem: '6-2', unit: 4 }, [{ sem: '6-2', unit: 1 }]);
    var S;
    if (tier === 'easy') S = pick([{ T: 9, a: 2, b: 1, who: 'a', c: 3, d: 4 }, { T: 8, a: 3, b: 1, who: 'a', c: 1, d: 2 }, { T: 10, a: 4, b: 1, who: 'a', c: 2, d: 5 }, { T: 12, a: 1, b: 2, who: 'b', c: 2, d: 3 }, { T: 6, a: 2, b: 1, who: 'a', c: 1, d: 4 }]);
    else if (tier === 'hard') S = pick([{ T: 15, a: 3, b: 2, who: 'a', c: 3, d: 8 }, { T: 18, a: 1, b: 2, who: 'b', c: 3, d: 4 }, { T: 14, a: 4, b: 3, who: 'a', c: 1, d: 2 }, { T: 30, a: 3, b: 2, who: 'a', c: 3, d: 5 }, { T: 40, a: 5, b: 3, who: 'a', c: 5, d: 6 }]);
    else if (tier === 'deep') S = pick([{ T: 18, a: 1, b: 2, who: 'b', keep: 3, c: 1, d: 2 }, { T: 24, a: 3, b: 5, who: 'b', keep: 3, c: 1, d: 2 }, { T: 30, a: 2, b: 3, who: 'b', keep: 3, c: 3, d: 4 }, { T: 20, a: 3, b: 2, who: 'b', keep: 4, c: 1, d: 4 }, { T: 28, a: 4, b: 3, who: 'b', keep: 2, c: 1, d: 2 }]);
    else S = pick([{ T: 18, a: 1, b: 2, who: 'b', c: 3, d: 4 }, { T: 24, a: 1, b: 3, who: 'b', c: 2, d: 5 }, { T: 16, a: 3, b: 1, who: 'b', c: 1, d: 2 }, { T: 21, a: 4, b: 3, who: 'a', c: 3, d: 5 }, { T: 10, a: 1, b: 4, who: 'b', c: 2, d: 3 }]);
    var T = S.T, a = S.a, b = S.b, sum = a + b, c = S.c, d = S.d;
    var who = S.who, other = who === 'a' ? 'b' : 'a';
    var share = T * (who === 'a' ? a : b) / sum, shareO = T * (who === 'a' ? b : a) / sum;
    var cupT = c + '/' + d + ' L';
    var cupLab = fracHTML(c, d, 'sm') + '<span class="sam-u">L</span>';
    var whoName = tier === 'story' ? (who === 'a' ? '코치님' : '선수') : (who === 'a' ? '형' : '동생'), otherName = tier === 'story' ? (who === 'a' ? '선수' : '코치님') : (who === 'a' ? '동생' : '형');
    var q, ans, wrongs, params, kept = null, cups;
    var qHeadBase = '주스 <b>' + T + ' L</b>를 ' + whoName + '과 ' + otherName + '에게 <b>' + a + ' : ' + b + '</b>로 나누어 주었어요. ';
    if (tier === 'deep') {
      var keep = S.keep;
      kept = share / keep;
      cups = kept * d / c;
      q = qHeadBase + whoName + ' 몫의 <b>1/' + keep + '</b>만 남기고 마셨어요. 남은 주스를 한 컵에 <b>' + cupLab + '</b>씩 담으면 몇 컵이 될까요?';
      ans = fmtNum(cups) + '컵';
      var cupsSkip = share * d / c, cupsMul = (share * keep) * d / c;
      wrongs = [
        fWU(share * d, c, '컵', '1/' + keep + '만 남긴 것을 건너뛰었어요. ' + whoName + ' 몫 ' + comma(share) + ' L를 그대로 컵에 담으면 안 돼요!', comma(share) + ' × 1/' + keep + ' = ' + comma(kept) + ' L 남았어요'),
        fWU(share * keep * d, c, '컵', '1/' + keep + '만 남기는 건 나누기예요. 곱하면 남은 양이 ' + comma(share * keep) + ' L로 너무 커져요.', comma(share) + ' ÷ ' + keep + ' = ' + comma(kept) + ' L'),
        fWU(shareO * d, c * keep, '컵', otherName + ' 몫으로 계산했어요. ' + whoName + ' 몫 ' + comma(share) + ' L로 풀어야 해요.', '비 ' + a + ' : ' + b + '에서 ' + whoName + ' 몫은 전체의 ' + (who === 'a' ? a : b) + '/' + sum)
      ];
      params = { tier: tier, T: T, a: a, b: b, who: who, keep: keep, c: c, d: d, share: share, kept: kept, cups: cups, whoLab: whoName, otherLab: otherName };
    } else {
      cups = share * d / c;
      if (tier === 'story') {
        q = '야구부에서 준비한 이온음료 <b>' + T + ' L</b>를 코치님과 선수들에게 <b>' + a + ' : ' + b + '</b>로 나누어 주었어요. ' + whoName + ' 몫을 한 컵에 <b>' + cupLab + '</b>씩 담으면 모두 몇 컵일까요?';
      } else if (tier === 'hard') {
        q = qHeadBase + whoName + ' 몫을 한 컵에 <b>' + cupLab + '</b>씩 담으면 모두 몇 컵일까요?';
      } else {
        q = qHeadBase + whoName + ' 몫을 한 컵에 <b>' + cupLab + '</b>씩 담으면 몇 컵이 될까요?';
      }
      ans = fmtNum(cups) + '컵';
      var cupsO = shareO * d / c, cupsWhole = T * d / c, cupsMul = share * c / d;
      wrongs = [
        fWU(shareO * d, c, '컵', otherName + ' 몫(' + comma(shareO) + ' L)으로 계산했어요. ' + whoName + ' 몫은 ' + comma(share) + ' L예요!', T + ' × ' + (who === 'a' ? a : b) + '/' + sum + ' = ' + comma(share) + ' L'),
        fWU(T * d, c, '컵', '비로 나누기 전의 전체 ' + T + ' L로 계산했어요. 먼저 ' + a + ' : ' + b + '로 나눠야 해요!', '한 칸(1/' + sum + ') = ' + T + ' ÷ ' + sum + ' = ' + fmtNum(T / sum) + ' L'),
        fWU(share * c, d, '컵', '나눗셈은 나누는 분수의 분자와 분모를 바꿔서 <b>곱해야</b> 해요. 그냥 곱하면 안 돼요!', comma(share) + ' ÷ ' + c + '/' + d + ' = ' + comma(share) + ' × ' + d + '/' + c)
      ];
      params = { tier: tier, T: T, a: a, b: b, who: who, c: c, d: d, share: share, cups: cups, whoLab: whoName, otherLab: otherName };
    }
    return fusionQ('share', tier, { q: q, ans: ans, wrongs: wrongs, params: params, origin: origin });
  }

  /* ---------- 3. 원주/원넓이 + 직육면체 부피 (트랙·물탱크) ---------- */
  function famTank(tier) {
    var origin;
    if (tier === 'easy') {
      origin = mkOrigin({ sem: '6-2', unit: 5 }, [{ sem: '5-1', unit: 6 }]);
      var e = pick([{ w: 50, h: 20 }, { w: 40, h: 10 }, { w: 60, h: 20 }, { w: 30, h: 10 }, { w: 70, h: 20 }]);
      var w = e.w, h = e.h, per = 2 * w + fromHun(h * 314);
      var q = '운동장 양 끝이 반원 모양인 트랙이 있어요. 가운데 직사각형의 가로는 <b>' + w + ' m</b>, 세로는 <b>' + h + ' m</b>이고 양 끝 반원의 지름은 세로와 같아요. 이 트랙을 한 바퀴 돌면 몇 m일까요? (원주율 3.14)';
      var wrongs = [
        nW(2 * (w + h), ' m', '직사각형의 둘레만 구했어요. 양 끝의 반원 2개를 합치면 원 1개(원주)가 돼요!', '직선 2개(' + w + '×2) + 원주(지름 ' + h + '×3.14)'),
        nW(2 * w + fromHun((h / 2) * 314), ' m', '원주에는 지름을 곱해요. 반지름(' + (h / 2) + ' m)을 곱했어요.', '원주 = 지름 × 3.14 = ' + h + ' × 3.14 = ' + fmtNum(fromHun(h * 314)) + ' m'),
        nW(2 * w + fromHun(h * 628), ' m', '반원 2개는 원 <b>1개</b>예요. 원을 2개로 계산했어요.', '반원 2개 = 원 1개 → 원주는 ' + h + ' × 3.14')
      ];
      return fusionQ('tank', tier, { q: q, ans: fmtNum(per) + ' m', wrongs: wrongs, params: { tier: tier, kind: 'trackP', w: w, h: h, per: per, ans: per, circ: fromHun(h * 314) }, origin: origin });
    }
    if (tier === 'hard') {
      origin = mkOrigin({ sem: '6-2', unit: 5 }, [{ sem: '5-1', unit: 6 }]);
      var e2 = pick([{ w: 50, h: 20 }, { w: 40, h: 10 }, { w: 60, h: 20 }, { w: 30, h: 10 }, { w: 80, h: 20 }]);
      var w2 = e2.w, h2 = e2.h, r2 = h2 / 2, rect = w2 * h2, circ2 = fromHun(hun(r2 * r2 * 3.14)), area = rect + circ2;
      var q2 = '가운데 직사각형(가로 <b>' + w2 + ' m</b>, 세로 <b>' + h2 + ' m</b>) 양 끝에 지름이 ' + h2 + ' m인 반원 2개를 붙인 트랙이 있어요. 이 트랙 <b>안쪽 전체의 넓이</b>는 몇 m²일까요? (원주율 3.14)';
      var w2r = [
        nW(rect, ' m²', '직사각형 넓이만 구했어요. 양 끝 반원 2개 = 원 1개(반지름 ' + r2 + ' m)의 넓이도 더해야 해요!', '원의 넓이 = ' + r2 + ' × ' + r2 + ' × 3.14 = ' + fmtNum(circ2) + ' m²'),
        nW(rect + fromHun(hun(h2 * h2 * 3.14)), ' m²', '원의 넓이는 지름이 아니라 <b>반지름</b>을 곱해요. 지름 ' + h2 + '을 그대로 썼어요.', '반지름 = ' + h2 + ' ÷ 2 = ' + r2 + ' m → ' + r2 + ' × ' + r2 + ' × 3.14'),
        nW(rect + fromHun(hun(r2 * 3.14)), ' m²', '원의 넓이는 반지름 × 반지름 × 3.14예요. 반지름을 한 번만 곱했어요.', r2 + ' × ' + r2 + ' × 3.14 = ' + fmtNum(circ2) + ' m²')
      ];
      return fusionQ('tank', tier, { q: q2, ans: fmtNum(area) + ' m²', wrongs: w2r, params: { tier: tier, kind: 'trackA', w: w2, h: h2, r: r2, rect: rect, circ: circ2, area: area }, origin: origin });
    }
    if (tier === 'deep') {
      /* v5.11.1 — 직육면체 부피(6-1 6) + 백분율(6-1 4). 원기둥·원뿔·구(6-2 6)는 쓰이지 않음 */
      origin = mkOrigin({ sem: '6-1', unit: 6 }, [{ sem: '6-1', unit: 4 }]);
      var e3 = pick([{ a: 40, b: 30, c: 25, f: 75 }, { a: 50, b: 20, c: 30, f: 80 }, { a: 25, b: 20, c: 40, f: 60 }, { a: 30, b: 30, c: 20, f: 60 }, { a: 60, b: 25, c: 20, f: 90 }]);
      var A = e3.a, B = e3.b, C = e3.c, F = e3.f, full = A * B * C, water = full * F / 100;
      var q3 = '가로 <b>' + A + ' cm</b>, 세로 <b>' + B + ' cm</b>, 높이 <b>' + C + ' cm</b>인 직육면체 모양 물탱크가 있어요. 이 물탱크의 <b>' + F + '%</b>만큼 물을 채웠다면 물의 부피는 몇 cm³일까요?';
      var w3r = [
        nW(full, ' cm³', '물탱크를 가득 채웠을 때의 부피예요. ' + F + '%만큼만 채웠으니 전체의 ' + F + '/100을 곱해야 해요.', comma(full) + ' × ' + F + '/100 = ' + comma(water) + ' cm³'),
        nW(full * (100 - F) / 100, ' cm³', F + '%가 아니라 <b>빈 부분</b>(' + (100 - F) + '%)의 부피를 구했어요. 물이 채워진 부분은 ' + F + '%예요.', comma(full) + ' × ' + F + '/100'),
        nW(full * F, ' cm³', F + '%는 ' + F + '/100이에요. 100으로 나누지 않고 그대로 곱했어요.', comma(full) + ' × 0.' + (F < 10 ? '0' + F : F))
      ];
      return fusionQ('tank', tier, { q: q3, ans: fmtNum(water) + ' cm³', wrongs: w3r, params: { tier: tier, kind: 'tank', a: A, b: B, c: C, f: F, full: full, water: water }, origin: origin });
    }
    origin = mkOrigin({ sem: '6-2', unit: 5 }, [{ sem: '5-1', unit: 6 }]);
    var e4 = pick([{ w: 80, h: 20, laps: 2 }, { w: 50, h: 10, laps: 3 }, { w: 60, h: 20, laps: 2 }, { w: 40, h: 20, laps: 3 }, { w: 70, h: 10, laps: 2 }]);
    var w4 = e4.w, h4 = e4.h, laps = e4.laps, per4 = 2 * w4 + fromHun(h4 * 314), ans4 = per4 * laps;
    var q4 = '야구장 밖 트랙은 가운데 직사각형(가로 <b>' + w4 + ' m</b>, 세로 <b>' + h4 + ' m</b>) 양 끝에 지름 ' + h4 + ' m인 반원 2개를 붙인 모양이에요. 선수가 이 트랙을 <b>' + laps + '바퀴</b> 달렸다면 모두 몇 m를 달린 것일까요? (원주율 3.14)';
    var w4r = [
      nW(per4, ' m', '한 바퀴만 계산했어요. ' + laps + '바퀴를 달렸으니 한 바퀴 거리에 ' + laps + '를 곱해야 해요!', '한 바퀴 = ' + w4 + '×2 + ' + h4 + '×3.14 = ' + fmtNum(per4) + ' m'),
      nW(2 * (w4 + h4) * laps, ' m', '직사각형 둘레만 계산했어요. 양 끝 반원 2개 = 원 1개를 잊었어요!', '직선 2개 + 원주 1개 = 한 바퀴'),
      nW((2 * w4 + fromHun(h4 * 628)) * laps, ' m', '반원 2개는 원 1개예요. 원을 2개로 계산했어요.', '원주 = 지름 × 3.14 = ' + h4 + ' × 3.14')
    ];
    return fusionQ('tank', tier, { q: q4, ans: fmtNum(ans4) + ' m', wrongs: w4r, params: { tier: tier, kind: 'trackLaps', w: w4, h: h4, laps: laps, per: per4, ans: ans4 }, origin: origin });
  }

  /* ---------- 4. 그래프 비율 + 평균 + 백분율 비교 ---------- */
  function famGraph(tier) {
    /* v5.11.1 — 문항별 실제 개념만: 표·백분율(6-1 4) / 스트라이크율 비교(6-1 4) / 평균+백분율(5-2 6 + 6-1 4). 그래프(6-1 5)는 그리지 않음 */
    if (tier === 'easy' || tier === 'story') {
      var origin = mkOrigin({ sem: '6-1', unit: 4 }, []);
      var G = tier === 'easy'
        ? pick([
          { title: '야구부 40명이 좋아하는 포지션', total: 40, rows: [['투수', 16], ['포수', 10], ['내야수', 8], ['외야수', 6]], ask: 0 },
          { title: '40명이 좋아하는 운동 종목', total: 40, rows: [['야구', 10], ['축구', 14], ['농구', 8], ['피구', 8]], ask: 1 },
          { title: '5학년 50명이 좋아하는 간식', total: 50, rows: [['떡볶이', 15], ['피자', 20], ['치킨', 10], ['아이스크림', 5]], ask: 1 },
          { title: '도서관에서 25명이 빌린 책 종류', total: 25, rows: [['과학', 5], ['만화', 10], ['동화', 6], ['역사', 4]], ask: 2, verb: '빌린' },
          { title: '20명이 좋아하는 계절', total: 20, rows: [['봄', 8], ['여름', 5], ['가을', 4], ['겨울', 3]], ask: 0 }
        ])
        : pick([
          { title: '체육 대회 참가 종목', total: 80, p1: 40, l1: '야구', p2: 25, l2: '축구', l3: '피구' },
          { title: '좋아하는 음식', total: 60, p1: 35, l1: '치킨', p2: 20, l2: '피자', l3: '국수' },
          { title: '방과 후 활동', total: 40, p1: 50, l1: '야구부', p2: 20, l2: '미술부', l3: '음악부' },
          { title: '좋아하는 교통수단', total: 200, p1: 45, l1: '기차', p2: 30, l2: '버스', l3: '자전거' },
          { title: '응원 도구', total: 120, p1: 25, l1: '응원봉', p2: 40, l2: '막대풍선', p3: 0, l3: '깃발' }
        ]);
      if (tier === 'easy') {
        var askRow = G.rows[G.ask], cnt = askRow[1], pct = cnt / G.total * 100, gVerb = G.verb || '좋아하는';
        var q = '다음은 <b>' + G.title + '</b> 조사 결과예요.<table class="sam-tbl"><tr><th>항목</th><th>학생 수</th></tr>' + G.rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '명</td></tr>'; }).join('') + '</table>전체 ' + G.total + '명 중 ' + withJosa(askRow[0], '을', '를') + ' ' + gVerb + ' 학생은 몇 %일까요?';
        var pctOther = 100 - pct, pctRev = cnt / (G.total - cnt) * 100;
        var wrongs = [
          nW(cnt, '%', cnt + '명을 %로 그대로 썼어요. 백분율은 (좋아하는 학생 수) ÷ (전체 학생 수) × 100이에요!', cnt + ' ÷ ' + G.total + ' = ' + fmtDec(cnt / G.total) + ' → × 100'),
          nW(pctOther, '%', '나머지 학생(' + (G.total - cnt) + '명)의 백분율이에요. 묻는 것은 ' + withJosa(askRow[0], '을', '를') + ' ' + gVerb + ' 학생!', cnt + ' ÷ ' + G.total + ' × 100'),
          nW(Math.round(pctRev * 10) / 10, '%', '분모를 전체(' + G.total + '명)가 아니라 나머지(' + (G.total - cnt) + '명)로 나눴어요. 기준량은 전체예요!', '기준량(전체) = ' + G.total + '명')
        ];
        return fusionQ('graph', tier, { q: q, ans: fmtNum(pct) + '%', wrongs: wrongs, params: { tier: tier, title: G.title, total: G.total, rows: G.rows, ask: G.ask, cnt: cnt, pct: pct }, origin: origin });
      }
      var restPct = 100 - G.p1 - G.p2;
      var rest = G.total * restPct / 100;
      var l2Obj = withJosa(G.l2, '을', '를'), l3Obj = withJosa(G.l3, '을', '를'), l1Obj = withJosa(G.l1, '을', '를'), l1Gwa = withJosa(G.l1, '과', '와'), l3Neun = withJosa(G.l3, '은', '는');
      var qs = '다음은 <b>' + G.title + '</b> 조사 결과예요. 전체 ' + G.total + '명 중 <b>' + G.p1 + '%</b>가 ' + G.l1 + ', <b>' + G.p2 + '%</b>가 ' + l2Obj + ' 골랐고, 나머지는 ' + l3Obj + ' 골랐어요. ' + l3Obj + ' 고른 학생은 몇 명일까요?';
      var wst = [
        nW(restPct, '명', restPct + '%는 학생 비율이에요. 학생 수는 전체 ' + G.total + '명 × ' + restPct + '/100으로 구해요.', G.total + ' × ' + restPct + '/100 = ?'),
        nW(G.total * G.p1 / 100, '명', l1Obj + ' 고른 학생 수예요. ' + l3Neun + ' 나머지 ' + restPct + '%예요!', restPct + '% = 100% − ' + G.p1 + '% − ' + G.p2 + '%'),
        nW(G.total * (G.p1 + G.p2) / 100, '명', l1Gwa + ' ' + l2Obj + ' 합한 학생 수예요. ' + l3Neun + ' 나머지 학생!', restPct + '% → ' + G.total + ' × ' + restPct + '/100')
      ];
      return fusionQ('graph', tier, { q: qs, ans: fmtNum(rest) + '명', wrongs: wst, params: { tier: tier, total: G.total, p1: G.p1, p2: G.p2, restPct: restPct, rest: rest, l1: G.l1, l2: G.l2, l3: G.l3 }, origin: origin });
    }
    if (tier === 'hard') {
      var originH = mkOrigin({ sem: '6-1', unit: 4 }, []);
      var H = pick([{ aN: 25, aS: 15, bN: 40, bS: 20 }, { aN: 50, aS: 35, bN: 40, bS: 26 }, { aN: 25, aS: 18, bN: 20, bS: 12 }, { aN: 40, aS: 30, bN: 50, bS: 30 }, { aN: 50, aS: 35, bN: 25, bS: 16 }]);
      var aP = H.aS / H.aN * 100, bP = H.bS / H.bN * 100, diff = aP - bP;
      var qh = 'A팀 투수는 <b>' + H.aN + '번</b> 던져 <b>' + H.aS + '번</b> 스트라이크(존 안)를 던졌고, B팀 투수는 <b>' + H.bN + '번</b> 중 <b>' + H.bS + '번</b> 스트라이크를 던졌어요. A팀의 스트라이크율은 B팀보다 몇 %p 더 높을까요?';
      var wh = [
        nW(aP, '%p', 'A팀의 스트라이크율 그 자체예요. B팀과 <b>차이</b>를 물어봤어요!', 'A팀 ' + fmtNum(aP) + '% − B팀 ' + fmtNum(bP) + '%'),
        nW(bP, '%p', 'B팀의 스트라이크율 그 자체예요. A팀과 B팀의 차이를 구해요.', 'A팀 ' + fmtNum(aP) + '% − B팀 ' + fmtNum(bP) + '%'),
        nW(Math.abs(H.aS - H.bS), '%p', '스트라이크 <b>개수</b>의 차이예요. 전체 투구 수가 다르면 개수만으로 비교할 수 없어요!', '팀마다 (스트라이크 ÷ 전체 투구 수 × 100)로 비율을 구해요')
      ];
      return fusionQ('graph', tier, { q: qh, ans: fmtNum(diff) + '%p', wrongs: wh, params: { tier: tier, aN: H.aN, aS: H.aS, bN: H.bN, bS: H.bS, aP: aP, bP: bP, diff: diff }, origin: originH });
    }
    /* deep: 5경기 평균 + □ + 3안타 이상 경기 비율 */
    var originD = mkOrigin({ sem: '5-2', unit: 6 }, [{ sem: '6-1', unit: 4 }]);
    var D = pick([
      { avg: 2, games: [1, 3, 2, null, 1] },
      { avg: 2, games: [2, 4, 1, null, 1] },
      { avg: 3, games: [2, 3, 4, null, 3] },
      { avg: 2, games: [0, 3, 2, null, 2] },
      { avg: 2, games: [3, 0, 1, null, 2] }
    ]);
    var known = 0; for (var gi = 0; gi < D.games.length; gi++) if (D.games[gi] != null) known += D.games[gi];
    var total = D.avg * 5, blank = total - known;
    var full = D.games.map(function (v) { return v == null ? blank : v; });
    var good = 0; for (var gj = 0; gj < full.length; gj++) if (full[gj] >= 3) good++;
    var goodPct = good / 5 * 100;
    var qd = '어느 야구 선수의 5경기 안타 수예요.<table class="sam-tbl"><tr><th>경기</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr><tr><td>안타 수</td>' + D.games.map(function (v) { return v == null ? '<td class="hi">□</td>' : '<td>' + v + '</td>'; }).join('') + '</tr></table>5경기 평균 안타가 <b>' + D.avg + '개</b>일 때, <b>3개 이상</b> 친 경기는 전체 5경기 중 몇 %일까요?';
    var wd = [
      nW(good, '%', good + '경기는 <b>경기 수</b>예요. 전체 5경기에 대한 백분율로 바꿔야 해요!', good + ' ÷ 5 × 100 = ' + fmtNum(goodPct) + '%'),
      nW(blank, '%', '□ 안에 들어갈 안타 수(' + blank + '개)를 그대로 %로 썼어요. 먼저 □를 구한 뒤 3개 이상 경기의 비율을 구해요.', '5경기 전체 = ' + D.avg + ' × 5 = ' + total + '개 → □ = ' + blank + '개'),
      nW(100 - goodPct, '%', '3개 <b>미만</b>(0~2개)인 경기의 비율이에요. 묻는 것은 3개 이상!', good + '경기 ÷ 5경기 × 100')
    ];
    return fusionQ('graph', tier, { q: qd, ans: fmtNum(goodPct) + '%', wrongs: wd, params: { tier: tier, avg: D.avg, games: D.games, full: full, blank: blank, total: total, good: good, goodPct: goodPct }, origin: originD });
  }

  /* ---------- 5. 약수·배수/최소공배수 + 기약분수 통분 추리 ---------- */
  function famGcdFrac(tier) {
    /* v5.11.1 — 약분과 통분(5-1 4) + 약수와 배수(5-1 2). easy 'fill'은 약분·같은 크기 분수만 써서 5-1 4만 연결 */
    var origin = mkOrigin({ sem: '5-1', unit: 4 }, [{ sem: '5-1', unit: 2 }]);
    if (tier === 'easy') {
      var mode = pick(['fill', 'lcm']);
      if (mode === 'fill') {
        var A = pick([{ D: 8, a: 1, b: 2 }, { D: 12, a: 2, b: 3 }, { D: 9, a: 1, b: 3 }, { D: 10, a: 3, b: 5 }, { D: 15, a: 2, b: 3 }]);
        var N = A.a * A.D / A.b;
        var q = '분수 <b>□/' + A.D + '</b>를 기약분수로 나타내면 <b>' + fracHTML(A.a, A.b, 'sm') + '</b>. □ 안에 알맞은 수는?';
        var w = [
          nW(A.a + A.b, '', '분자 ' + A.a + '와 분모 ' + A.b + '를 더했어요. □/' + A.D + '의 값이 ' + A.a + '/' + A.b + '와 같아야 해요!', '□ ÷ ' + A.D + ' = ' + A.a + ' ÷ ' + A.b + ' → □ = ' + A.a + ' × ' + A.D + ' ÷ ' + A.b),
          nW(A.D - A.a, '', '분모 ' + A.D + '에서 분자만 뺐어요. 분수의 크기가 ' + A.a + '/' + A.b + '가 되려면 분모·분자를 같은 수로 곱해야 해요.', A.a + '/' + A.b + ' → 분모·분자 × ' + (A.D / A.b) + ' = ' + N + '/' + A.D),
          nW(A.a * A.D, '', '분모 ' + A.D + '에 분자만 곱했어요. ' + A.b + '로 나누는 것을 빠뜨렸어요!', '□ = ' + A.a + ' × ' + A.D + ' ÷ ' + A.b)
        ];
        return fusionQ('gcdfrac', tier, { q: q, ans: fmtNum(N), wrongs: w, params: { tier: tier, mode: 'fill', D: A.D, a: A.a, b: A.b, N: N, k: A.D / A.b }, origin: mkOrigin({ sem: '5-1', unit: 4 }, []) });
      }
      var L = pick([{ d1: 4, d2: 6 }, { d1: 6, d2: 8 }, { d1: 4, d2: 10 }, { d1: 6, d2: 9 }, { d1: 8, d2: 12 }]);
      var lcm = lcmN(L.d1, L.d2);
      var q2 = '두 분수 <b>' + fracHTML(1, L.d1, 'sm') + '</b>와 <b>' + fracHTML(1, L.d2, 'sm') + '</b>을 통분할 때, 가장 작은 공통분모는 얼마일까요?';
      var w2 = [
        nW(L.d1 * L.d2, '', '두 분모를 그냥 곱했어요. 공통분모가 될 수는 있지만 <b>가장 작은</b> 수는 아니에요!', '최소공배수: ' + L.d1 + '과 ' + L.d2 + '의 공배수 중 가장 작은 수'),
        nW(L.d1 + L.d2, '', '두 분모를 더했어요. 공통분모는 두 분모의 <b>공배수</b>여야 해요.', L.d1 + '의 배수와 ' + L.d2 + '의 배수 중 공통인 수'),
        nW(Math.max(L.d1, L.d2), '', '더 큰 분모를 그대로 썼어요. ' + L.d1 + '과 ' + L.d2 + '를 모두 나눌 수 있어야 해요!', L.d1 + '과 ' + L.d2 + '의 최소공배수')
      ];
      return fusionQ('gcdfrac', tier, { q: q2, ans: fmtNum(lcm), wrongs: w2, params: { tier: tier, mode: 'lcm', d1: L.d1, d2: L.d2, lcm: lcm }, origin: origin });
    }
    if (tier === 'hard') {
      var H = pick([{ n: 12, d: 18 }, { n: 24, d: 32 }, { n: 18, d: 27 }, { n: 16, d: 40 }, { n: 20, d: 30 }]);
      var r = reduceFrac(H.n, H.d), g = r.g;
      var small = (g % 2 === 0) ? 2 : (g % 3 === 0 ? 3 : g);
      var w1n = H.n / small, w1d = H.d / small;
      var w2n = H.n - g, w2d = H.d - g;
      var qh = '분수 <b>' + fracHTML(H.n, H.d, 'sm') + '</b>를 기약분수로 나타내면 얼마일까요?';
      var wh = [
        fracRawOpt(w1n, w1d, '아직 더 약분할 수 있어요! ' + H.n + '과 ' + H.d + '의 최대공약수는 ' + g + '예요. 한꺼번에 ' + g + '로 나눠요.', '최대공약수 ' + g + '로 분자·분모를 나누기'),
        fracRawOpt(w2n, w2d, '분자·분모에서 최대공약수를 <b>뺐어요</b>. 약분은 빼는 게 아니라 <b>나누는</b> 거예요!', '(' + H.n + ' ÷ ' + g + ') / (' + H.d + ' ÷ ' + g + ')'),
        fW(H.n, H.d / g, '분자 ' + H.n + '은 그대로 두고 분모만 나눴어요. 위아래를 같은 수로 나눠야 크기가 그대로예요.', '분자도 ' + g + '로 나눠요: ' + H.n + ' ÷ ' + g)
      ];
      return fusionQ('gcdfrac', tier, { q: qh, ansH: fracHOf(r.n, r.d), ans: fracTxtOf(r.n, r.d), wrongs: wh, params: { tier: tier, n: H.n, d: H.d, g: g, rn: r.n, rd: r.d, small: small, w1n: w1n, w1d: w1d }, origin: origin });
    }
    if (tier === 'deep') {
      var D = pick([[5, 6, 7, 9], [3, 4, 5, 7], [4, 9, 3, 7], [7, 10, 5, 8], [2, 3, 5, 8]]);
      var n1 = D[0], d1 = D[1], n2 = D[2], d2 = D[3];
      var L2 = lcmN(d1, d2), x1 = n1 * L2 / d1, x2 = n2 * L2 / d2;
      var bigFirst = x1 > x2;
      var bigN = bigFirst ? n1 : n2, bigD = bigFirst ? d1 : d2, smN = bigFirst ? n2 : n1, smD = bigFirst ? d2 : d1;
      var qd = '두 분수 <b>' + fracHTML(n1, d1, 'sm') + '</b>와 <b>' + fracHTML(n2, d2, 'sm') + '</b> 중에서 더 큰 분수는 어느 것일까요?';
      var wd = [
        fW(smN, smD, '통분하면 ' + fracHTML(x1, L2, 'sm') + ', ' + fracHTML(x2, L2, 'sm') + ' → 분자가 ' + Math.max(x1, x2) + '인 쪽이 더 커요!', '공통분모 ' + L2 + '로 통분 → 분자끼리 비교'),
        sW('같다', '통분해 보면 분자가 ' + x1 + '과 ' + x2 + '로 달라요. 크기가 같지 않아요.', '분자를 비교하면 ' + (bigFirst ? x1 + ' > ' + x2 : x2 + ' > ' + x1)),
        sW('분모가 달라 비교할 수 없다', '분모가 달라도 <b>통분</b>하면 크기를 비교할 수 있어요!', '최소공배수 ' + L2 + '로 통분해요')
      ];
      return fusionQ('gcdfrac', tier, { q: qd, ansH: fracHOf(bigN, bigD), ans: fracTxtOf(bigN, bigD), wrongs: wd, params: { tier: tier, n1: n1, d1: d1, n2: n2, d2: d2, L: L2, x1: x1, x2: x2, bigN: bigN, bigD: bigD }, origin: origin });
    }
    var S = pick([{ a: 12, b: 18 }, { a: 8, b: 12 }, { a: 10, b: 15 }, { a: 6, b: 8 }, { a: 9, b: 12 }]);
    var lc = lcmN(S.a, S.b), gc = gcdN(S.a, S.b);
    var qs = '지민이는 똑같은 케이크 2개를 각각 <b>' + S.a + '조각</b>, <b>' + S.b + '조각</b>으로 잘랐어요. 두 케이크의 조각 크기를 같게 만들려면 케이크를 각각 몇 조각으로 잘라야 할까요? (가장 적은 수)';
    var ws = [
      nW(gc, '조각', '최대공약수 ' + gc + '는 두 수를 <b>나눌 수 있는</b> 수예요. 조각 수를 맞추는 것은 공배수!', S.a + '과 ' + S.b + '의 <b>최소공배수</b>를 구해요'),
      nW(S.a * S.b, '조각', '두 수를 그냥 곱했어요. 공통으로 맞출 수는 있지만 <b>가장 적은</b> 수는 아니에요!', '최소공배수: ' + S.a + '과 ' + S.b + '의 공배수 중 가장 작은 수'),
      nW(S.a + S.b, '조각', '두 수를 더했어요. 조각 수가 두 케이크 모두의 배수가 되어야 해요.', '최소공배수 = ' + lc)
    ];
    return fusionQ('gcdfrac', tier, { q: qs, ans: fmtNum(lc) + '조각', wrongs: ws, params: { tier: tier, a: S.a, b: S.b, lcm: lc, gcd: gc }, origin: mkOrigin({ sem: '5-1', unit: 2 }, [{ sem: '5-1', unit: 4 }]) });
  }

  /* ---------- 6. 속력/시간 + 단위 변환 + 비례식 ---------- */
  function famSpeed(tier) {
    /* v5.11.1 — 속력(6-1 4). story(비례식 6-2 4)만 비례식 링크 추가 */
    var origin = mkOrigin({ sem: '6-1', unit: 4 }, []);
    if (tier === 'easy') {
      var E = pick([{ v: 60, t: 3 }, { v: 70, t: 2 }, { v: 80, t: 4 }, { v: 90, t: 3 }, { v: 50, t: 5 }]);
      var ans = E.v * E.t;
      var q = '시속 <b>' + E.v + ' km</b>로 달리는 자동차가 <b>' + E.t + '시간</b> 동안 달리면 몇 km를 갈 수 있을까요?';
      var w = [
        nW(E.v + E.t, ' km', '속력과 시간을 더했어요. 거리 = 속력 × 시간이에요!', E.v + ' × ' + E.t),
        nW(Math.round(E.v / E.t), ' km', '나눗셈을 했어요. 1시간에 ' + E.v + ' km씩 ' + E.t + '시간이면 곱해야 해요.', E.v + ' × ' + E.t + ' = ?'),
        nW(E.v * E.t * 10, ' km', '0을 하나 더 붙였어요. ' + E.v + ' × ' + E.t + '를 다시 계산해 봐요.', E.v + ' × ' + E.t)
      ];
      return fusionQ('speed', tier, { q: q, ans: fmtNum(ans) + ' km', wrongs: w, params: { tier: tier, v: E.v, t: E.t, ans: ans }, origin: origin });
    }
    if (tier === 'hard') {
      var H = pick([{ v: 200, t: 15 }, { v: 150, t: 40 }, { v: 250, t: 8 }, { v: 300, t: 15 }, { v: 320, t: 25 }, { v: 450, t: 12 }]);
      var meters = H.v * H.t, km = meters / 1000;
      var qh = '분속 <b>' + H.v + ' m</b>로 걷는 사람이 <b>' + H.t + '분</b> 동안 걸으면 몇 km를 갈 수 있을까요?';
      var wh = [
        nW(meters, ' km', meters + ' m를 구했어요. 단위를 m가 아니라 <b>km</b>로 물어봤어요! 1 km = 1,000 m예요.', meters + ' m ÷ 1,000 = ' + fmtNum(km) + ' km'),
        nW(Math.round(H.v / H.t * 100) / 100, ' km', '속력과 시간을 나눴어요. 거리 = 속력 × 시간이에요!', H.v + ' × ' + H.t + ' = ' + comma(meters) + ' m'),
        nW(meters / 100, ' km', '1,000으로 나눠야 km가 돼요. 100으로 나눠서 단위가 틀렸어요!', '1 km = 1,000 m')
      ];
      return fusionQ('speed', tier, { q: qh, ans: fmtNum(km) + ' km', wrongs: wh, params: { tier: tier, v: H.v, t: H.t, meters: meters, km: km }, origin: origin });
    }
    if (tier === 'deep') {
      var D = pick([{ dist: 240, v1: 80, t1: 3, t2: 2.5 }, { dist: 180, v1: 60, t1: 3, t2: 2 }, { dist: 300, v1: 100, t1: 3, t2: 2.5 }, { dist: 150, v1: 50, t1: 3, t2: 2 }, { dist: 200, v1: 50, t1: 4, t2: 2.5 }]);
      var v2 = D.dist / D.t2;
      var t2Txt = D.t2 === 2.5 ? '2시간 30분' : (D.t2 === 1.5 ? '1시간 30분' : D.t2 + '시간');
      var qd = '할머니 댁까지 <b>' + D.dist + ' km</b>예요. 시속 <b>' + D.v1 + ' km</b>로 가면 ' + D.t1 + '시간 걸려요. <b>' + t2Txt + '</b> 만에 도착하려면 시속 몇 km로 가야 할까요?';
      var wd = [
        nW(D.v1, ' km', '처음 속력 그대로예요. 시간을 줄이려면 속력을 더 빠르게 해야 해요!', D.dist + ' ÷ ' + D.t2 + ' = ?'),
        nW(Math.round(D.dist / (D.t1 + D.t2) * 10) / 10, ' km', '두 시간을 더했어요. 걸린 시간은 ' + t2Txt + '(=' + D.t2 + '시간)이에요.', '속력 = 거리 ÷ 걸린 시간 = ' + D.dist + ' ÷ ' + D.t2),
        nW(D.dist * D.t2, ' km', '거리에 시간을 곱했어요. 속력은 거리를 시간으로 나눠야 해요!', D.dist + ' ÷ ' + D.t2)
      ];
      return fusionQ('speed', tier, { q: qd, ans: fmtNum(v2) + ' km', wrongs: wd, params: { tier: tier, dist: D.dist, v1: D.v1, t1: D.t1, t2: D.t2, v2: v2 }, origin: origin });
    }
    var S = pick([{ t1: 2, d1: 24, t2: 5 }, { t1: 3, d1: 18, t2: 5 }, { t1: 4, d1: 32, t2: 7 }, { t1: 2, d1: 15, t2: 6 }, { t1: 5, d1: 40, t2: 8 }]);
    var unit = S.d1 / S.t1, anss = unit * S.t2;
    var qs = '어느 자전거 선수가 ' + S.t1 + '시간 동안 ' + S.d1 + ' km를 달렸어요. 같은 빠르기로 ' + S.t2 + '시간 동안 달리면 몇 km를 갈 수 있을까요?';
    var ws = [
      nW(S.d1 * S.t2, ' km', '거리와 시간을 곱했어요. 먼저 1시간에 가는 거리(' + fmtNum(unit) + ' km)를 구해요!', S.d1 + ' ÷ ' + S.t1 + ' = ' + fmtNum(unit) + ' km (1시간)'),
      nW(Math.round((unit + S.t2) * 10) / 10, ' km', '1시간 거리에 시간을 더했어요. ' + S.t2 + '시간이면 ' + S.t2 + '배를 곱해야 해요.', fmtNum(unit) + ' × ' + S.t2),
      nW(Math.round(S.d1 * S.t1 / S.t2 * 100) / 100, ' km', '비례식을 반대로 세웠어요. 시간이 늘면 거리도 늘어나요!', S.t1 + '시간 : ' + S.d1 + ' km = ' + S.t2 + '시간 : □ km')
    ];
    return fusionQ('speed', tier, { q: qs, ans: fmtNum(anss) + ' km', wrongs: ws, params: { tier: tier, t1: S.t1, d1: S.d1, t2: S.t2, unit: unit, ans: anss }, origin: mkOrigin({ sem: '6-1', unit: 4 }, [{ sem: '6-2', unit: 4 }]) });
  }

  /* ---------- 7. 겉넓이/전개도 + 비례식 (포장지·페인트) ---------- */
  function famSurface(tier) {
    /* v5.11.1 — 직육면체의 부피와 겉넓이(6-1 6). deep(색종이 비례식)만 6-2 4 추가 */
    var origin = mkOrigin({ sem: '6-1', unit: 6 }, []);
    if (tier === 'easy') {
      var a = pick([3, 4, 5, 7, 8]), area1 = a * a, ans = 6 * area1;
      var q = '한 모서리의 길이가 <b>' + a + ' cm</b>인 정육면체 모양 선물 상자가 있어요. 이 상자의 <b>겉넓이</b>는 몇 cm²일까요?';
      var w = [
        nW(a * a * a, ' cm²', '그건 <b>부피</b>(' + a + '×' + a + '×' + a + ')예요. 겉넓이는 겉을 감싼 면 6개를 모두 더해요!', '겉넓이 = 한 면의 넓이 × 6'),
        nW(area1, ' cm²', '한 면의 넓이(' + a + '×' + a + ')만 구했어요. 정육면체는 똑같은 면이 <b>6개</b>예요!', area1 + ' × 6'),
        nW(12 * a, ' cm²', '모서리 12개의 길이를 더했어요. 겉넓이는 <b>면</b>의 넓이를 구해요.', '한 면 ' + area1 + ' cm² × 6')
      ];
      return fusionQ('surface', tier, { q: q, ans: fmtNum(ans) + ' cm²', wrongs: w, params: { tier: tier, kind: 'cube', a: a, area1: area1, ans: ans }, origin: origin });
    }
    if (tier === 'hard') {
      var H = pick([{ a: 8, b: 5, c: 4 }, { a: 10, b: 6, c: 3 }, { a: 7, b: 4, c: 5 }, { a: 9, b: 5, c: 2 }, { a: 6, b: 6, c: 4 }]);
      var A = H.a, B = H.b, C = H.c, half = A * B + A * C + B * C, ans2 = half * 2, vol = A * B * C;
      var q2 = '가로 <b>' + A + ' cm</b>, 세로 <b>' + B + ' cm</b>, 높이 <b>' + C + ' cm</b>인 직육면체 상자의 <b>겉넓이</b>는 몇 cm²일까요?';
      var w2 = [
        nW(vol, ' cm²', '그건 <b>부피</b>(' + A + '×' + B + '×' + C + ')예요. 겉넓이는 겉을 감싼 면의 넓이를 모두 더해요!', '겉넓이 = (' + A + '×' + B + ' + ' + A + '×' + C + ' + ' + B + '×' + C + ') × 2'),
        nW(half, ' cm²', '서로 다른 세 면의 넓이만 더했어요. 마주 보는 면이 짝으로 <b>2개씩</b> 있어 × 2를 해야 해요!', fmtNum(half) + ' × 2 = ' + fmtNum(ans2)),
        nW((A + B + C) * 4, ' cm²', '모서리 12개를 (가로+세로+높이)×4로 더했어요. 겉넓이는 <b>면</b>의 넓이예요.', '(' + A + '×' + B + ' + ' + A + '×' + C + ' + ' + B + '×' + C + ') × 2')
      ];
      return fusionQ('surface', tier, { q: q2, ans: fmtNum(ans2) + ' cm²', wrongs: w2, params: { tier: tier, kind: 'box', a: A, b: B, c: C, ab: A * B, ac: A * C, bc: B * C, half: half, ans: ans2, vol: vol }, origin: origin });
    }
    if (tier === 'deep') {
      var D = pick([{ a: 5, n1: 3, n2: 7 }, { a: 4, n1: 5, n2: 8 }, { a: 6, n1: 2, n2: 5 }, { a: 3, n1: 4, n2: 6 }, { a: 2, n1: 6, n2: 9 }]);
      var per = 6 * D.a * D.a, t1 = per * D.n1, anss = per * D.n2;
      var q3 = '한 모서리가 <b>' + D.a + ' cm</b>인 정육면체 모양 상자 ' + D.n1 + '개를 포장하는 데 색종이 <b>' + comma(t1) + ' cm²</b>가 들었어요. 같은 상자 <b>' + D.n2 + '개</b>를 포장하려면 색종이가 모두 몇 cm² 필요할까요?';
      var w3 = [
        nW(t1 * D.n2, ' cm²', '상자 수와 색종이 양을 모두 곱했어요. 먼저 상자 <b>1개</b>에 드는 양을 구해요!', comma(t1) + ' ÷ ' + D.n1 + ' = ' + comma(per) + ' cm² (1개)'),
        nW(t1 + D.n2, ' cm²', '색종이 양에 상자 개수만 더했어요. 상자가 ' + D.n2 + '개면 1개 양의 ' + D.n2 + '배예요!', comma(per) + ' × ' + D.n2),
        nW(t1 * D.n1 * D.n2, ' cm²', '1개 양을 구할 때 나눠야 하는데 곱했어요. ' + comma(t1) + ' ÷ ' + D.n1 + '이 1개 양이에요.', comma(t1) + ' ÷ ' + D.n1 + ' × ' + D.n2)
      ];
      return fusionQ('surface', tier, { q: q3, ans: fmtNum(anss) + ' cm²', wrongs: w3, params: { tier: tier, kind: 'ratio', a: D.a, n1: D.n1, n2: D.n2, per: per, t1: t1, ans: anss }, origin: mkOrigin({ sem: '6-1', unit: 6 }, [{ sem: '6-2', unit: 4 }]) });
    }
    var S = pick([{ a: 4, n: 5 }, { a: 3, n: 8 }, { a: 5, n: 4 }, { a: 7, n: 2 }, { a: 2, n: 9 }]);
    var per4 = 6 * S.a * S.a, ans4 = per4 * S.n;
    var q4 = '학교 축제에서 한 모서리가 <b>' + S.a + ' cm</b>인 정육면체 모양 선물 상자 <b>' + S.n + '개</b>를 만들려고 해요. 상자 1개를 싸는 데 필요한 색종이는 겉넓이와 같을 때, 모두 몇 cm²의 색종이가 필요할까요?';
    var w4 = [
      nW(S.a * S.a * S.a * S.n, ' cm²', '상자 1개의 <b>부피</b>를 구해서 개수를 곱했어요. 색종이는 겉을 싸는 <b>겉넓이</b>만큼 필요해요!', '한 상자 겉넓이 = ' + S.a + '×' + S.a + '×6 = ' + comma(per4) + ' cm²'),
      nW(S.a * S.a * 6 + S.n, ' cm²', '한 상자 겉넓이에 상자 개수를 더했어요. ' + S.n + '개면 ' + S.n + '배를 곱해야 해요!', comma(per4) + ' × ' + S.n),
      nW(per4, ' cm²', '상자 <b>1개</b>의 겉넓이예요. ' + S.n + '개를 싸야 하니 ' + S.n + '배를 해야 해요!', comma(per4) + ' × ' + S.n)
    ];
    return fusionQ('surface', tier, { q: q4, ans: fmtNum(ans4) + ' cm²', wrongs: w4, params: { tier: tier, kind: 'story', a: S.a, n: S.n, per: per4, ans: ans4 }, origin: origin });
  }

  /* ---------- 8. 확률/가능성 + 백분율 + 야구 스트라이크(존 안)/볼(존 밖) ---------- */
  function famProb(tier) {
    /* v5.11.1 — easy: 가능성(5-2 6)+백분율(6-1 4) / hard·deep·story: 백분율·스트라이크율(6-1 4)만 */
    if (tier === 'easy') {
      var origin = mkOrigin({ sem: '5-2', unit: 6 }, [{ sem: '6-1', unit: 4 }]);
      var E = pick([{ r: 4, b: 1 }, { r: 1, b: 3 }, { r: 6, b: 4 }, { r: 7, b: 3 }, { r: 12, b: 8 }]);
      var tot = E.r + E.b, pct = E.b / tot * 100, pctR = E.r / tot * 100;
      var q = '주머니에 빨간 공 <b>' + E.r + '개</b>, 파란 공 <b>' + E.b + '개</b>가 들어 있어요. 주머니에서 공 1개를 꺼낼 때 <b>파란 공</b>이 나올 가능성은 몇 %일까요?';
      var w = [
        nW(pctR, '%', '빨간 공이 나올 가능성을 구했어요. 묻는 것은 <b>파란 공</b>이에요!', E.b + ' ÷ ' + tot + ' × 100'),
        nW(E.b, '%', '파란 공의 <b>개수</b>를 그대로 %로 썼어요. (파란 공 수) ÷ (전체 공 수)를 먼저 구해요!', E.b + ' ÷ ' + tot + ' = ' + fmtDec(E.b / tot) + ' → × 100'),
        nW(Math.round(E.b / E.r * 1000) / 10, '%', '전체(' + tot + '개)가 아니라 빨간 공(' + E.r + '개)으로 나눴어요. 기준은 전체 공 수예요!', '기준량 = 빨간 공 + 파란 공 = ' + tot + '개')
      ];
      return fusionQ('prob', tier, { q: q, ans: fmtNum(pct) + '%', wrongs: w, params: { tier: tier, kind: 'bag', r: E.r, b: E.b, tot: tot, pct: pct }, origin: origin });
    }
    if (tier === 'hard') {
      var origin2 = mkOrigin({ sem: '6-1', unit: 4 }, []);
      var H = pick([{ n: 50, s: 30 }, { n: 40, s: 26 }, { n: 25, s: 15 }, { n: 20, s: 13 }, { n: 80, s: 52 }]);
      var pct2 = H.s / H.n * 100, ballP = (H.n - H.s) / H.n * 100;
      var q2 = '투수가 오늘 <b>' + H.n + '구</b>를 던졌더니 <b>' + H.s + '개</b>가 스트라이크(존 안)였어요. 오늘 투수의 <b>스트라이크율</b>은 몇 %일까요?';
      var w2 = [
        nW(H.s, '%', '스트라이크 <b>개수</b>를 그대로 %로 썼어요. 스트라이크율 = 스트라이크 ÷ 전체 투구 수 × 100이에요!', H.s + ' ÷ ' + H.n + ' = ' + fmtDec(H.s / H.n) + ' → × 100'),
        nW(ballP, '%', '볼(존 밖)의 비율을 구했어요. 스트라이크율은 <b>존 안에 들어간 공</b>의 비율이에요!', H.s + ' ÷ ' + H.n + ' × 100'),
        nW(Math.round(H.s / (H.n - H.s) * 1000) / 10, '%', '전체 ' + H.n + '구가 아니라 볼(' + (H.n - H.s) + '구)로 나눴어요. 기준은 전체 투구 수예요!', '기준량 = 전체 투구 수 ' + H.n + '구')
      ];
      return fusionQ('prob', tier, { q: q2, ans: fmtNum(pct2) + '%', wrongs: w2, params: { tier: tier, kind: 'strike', n: H.n, s: H.s, pct: pct2 }, origin: origin2 });
    }
    if (tier === 'deep') {
      var origin3 = mkOrigin({ sem: '6-1', unit: 4 }, []);
      var D = pick([{ n: 50, s: 25, add: 20, p2: 60 }, { n: 40, s: 24, add: 20, p2: 65 }, { n: 80, s: 44, add: 20, p2: 60 }, { n: 60, s: 30, add: 20, p2: 60 }, { n: 25, s: 10, add: 15, p2: 60 }]);
      var needTotal = (D.n + D.add) * D.p2 / 100, need = needTotal - D.s, nowPct = D.s / D.n * 100;
      var q3 = '투수가 지금까지 <b>' + D.n + '구</b>를 던져 <b>' + D.s + '개</b>가 스트라이크(존 안)였어요. <b>' + D.add + '구</b>를 더 던져 스트라이크율을 <b>' + D.p2 + '%</b>로 만들려면, 남은 ' + D.add + '구 중 몇 개를 스트라이크로 던져야 할까요?';
      var w3 = [
        nW(D.s, '개', '지금까지의 스트라이크 <b>개수</b>예요. 더 던진 뒤 전체(' + (D.n + D.add) + '구) 기준으로 다시 계산해야 해요!', (D.n + D.add) + ' × ' + D.p2 + '/100 = ' + fmtNum(needTotal) + '개'),
        nW(needTotal, '개', '목표를 이루었을 때 <b>전체</b> 스트라이크 개수예요. 이미 던진 ' + D.s + '개를 빼야 남은 개수가 나와요!', fmtNum(needTotal) + ' − ' + D.s + ' = ' + fmtNum(need)),
        nW(D.add, '개', '남은 공의 <b>전체 개수</b>예요. 그중 몇 개가 스트라이크여야 하는지 계산해요!', '목표 스트라이크 수 − 지금까지 스트라이크 수')
      ];
      return fusionQ('prob', tier, { q: q3, ans: fmtNum(need) + '개', wrongs: w3, params: { tier: tier, kind: 'target', n: D.n, s: D.s, add: D.add, p2: D.p2, nowPct: nowPct, needTotal: needTotal, need: need }, origin: origin3 });
    }
    var S = pick([{ total: 40, pct: 60, what: '야구를 좋아하는' }, { total: 50, pct: 70, what: '스트라이크(존 안)를 던진' }, { total: 20, pct: 35, what: '야구장에 온' }, { total: 60, pct: 45, what: '응원봉을 든' }, { total: 80, pct: 25, what: '야구 모자를 쓴' }]);
    var count = S.total * S.pct / 100, comp = S.total - count;
    var q4 = '야구 동호회 회원 <b>' + S.total + '명</b> 중 <b>' + S.pct + '%</b>가 ' + S.what + ' 회원이에요. ' + S.what + ' 회원은 몇 명일까요?';
    var w4 = [
      nW(S.pct, '명', S.pct + '%는 <b>비율</b>이에요. 회원 수를 구하려면 전체 ' + S.total + '명에 ' + S.pct + '/100을 곱해요!', S.total + ' × ' + S.pct + '/100'),
      nW(comp, '명', '나머지 회원(' + (100 - S.pct) + '%)의 수예요. 묻는 것은 ' + S.pct + '%인 회원!', S.total + ' × ' + S.pct + '/100'),
      nW(S.total * S.pct / 10, '명', S.pct + '%는 ' + fmtDec(S.pct / 100) + '이에요. 100으로 나누지 않고 10으로 나눠서 10배가 됐어요!', S.pct + '% = ' + S.pct + '/100 = ' + fmtDec(S.pct / 100))
    ];
    return fusionQ('prob', tier, { q: q4, ans: fmtNum(count) + '명', wrongs: w4, params: { tier: tier, kind: 'pctCount', total: S.total, pct: S.pct, count: count, comp: comp }, origin: mkOrigin({ sem: '6-1', unit: 4 }, []) });
  }

  /* ---------- 9. 혼합계산 + 올림·버림·반올림 ---------- */
  function roundAt(n, place, op) {
    if (op === '올림') return Math.ceil(n / place) * place;
    if (op === '버림') return Math.floor(n / place) * place;
    return Math.floor((n + place / 2) / place) * place; /* 반올림: 0.5 이상 올림 */
  }
  function roundPlaceName(place) { return place === 10 ? '십의 자리' : place === 100 ? '백의 자리' : place === 1000 ? '천의 자리' : place + '의 자리'; }
  function roundOpWhy(otherOp, placeStr) { return '그건 <b>' + otherOp + '</b> 값이에요. 이 문제는 <b>' + placeStr + '까지 ' + '어림</b>하는 거예요.'; }
  function famRound(tier) {
    /* v5.11.1 — 수의 범위와 올림·버림·반올림(5-2 1). hard(혼합계산 먼저)만 5-1 1 추가 */
    var origin = mkOrigin({ sem: '5-2', unit: 1 }, []);
    if (tier === 'easy') {
      var E = pick([{ n: 17851, op: '반올림', place: 100 }, { n: 3426, op: '올림', place: 100 }, { n: 5064, op: '버림', place: 100 }, { n: 2850, op: '반올림', place: 100 }, { n: 7392, op: '올림', place: 100 }, { n: 9604, op: '버림', place: 100 }]);
      var n = E.n, op = E.op, place = E.place, ans = roundAt(n, place, op), pName = roundPlaceName(place);
      var q = '<b>' + comma(n) + '</b>을 <b>' + pName + '까지 ' + op + '</b>하여 나타내면 얼마일까요?';
      var others = ['올림', '버림', '반올림'].filter(function (x) { return x !== op; });
      var cands = [];
      others.forEach(function (o) { cands.push({ v: roundAt(n, place, o), why: '그건 <b>' + o + '</b> 값이에요. 이 문제는 <b>' + op + '</b>이에요!', tip: op + ': ' + (op === '올림' ? '구하는 자리 아래에 수가 있으면 무조건 ↑' : op === '버림' ? '구하는 자리 아래를 무조건 버림 ↓' : '바로 아래 자리 숫자가 5 이상 ↑, 4 이하 ↓') }); });
      cands.push({ v: roundAt(n, 10, op), why: withJosa(pName, '이', '가') + ' 아니라 <b>십의 자리</b>까지 어림했어요. ' + withJosa(pName, '은', '는') + ' 어느 자리인지 확인해요!', tip: pName + ' = 오른쪽에서 ' + (place === 100 ? '셋째' : place === 1000 ? '넷째' : '둘째') + ' 자리' });
      cands.push({ v: roundAt(n, 1000, op), why: withJosa(pName, '이', '가') + ' 아니라 <b>천의 자리</b>까지 어림했어요.', tip: pName + ' 자리 숫자 ' + String(n).charAt(String(n).length - String(place).length) + '을 봐요' });
      cands.push({ v: n, why: '어림하지 않고 그대로 썼어요. ' + pName + '까지 ' + op + '해야 해요!', tip: pName + ' 아래 자리를 ' + op });
      var w = []; var used = {}; used[String(ans)] = 1;
      for (var i = 0; i < cands.length && w.length < 3; i++) { var cv = cands[i]; if (used[String(cv.v)]) continue; used[String(cv.v)] = 1; w.push(sW(comma(cv.v), cv.why, cv.tip)); }
      return fusionQ('round', tier, { q: q, ansH: comma(ans), ans: comma(ans), wrongs: w, params: { tier: tier, kind: 'one', n: n, op: op, place: place, ans: ans }, origin: origin });
    }
    if (tier === 'hard') {
      var Hs = pick([
        { expr: '36 × 25 + 1,240', val: 36 * 25 + 1240, op: '반올림' },
        { expr: '480 ÷ 6 + 1,730', val: 480 / 6 + 1730, op: '올림' },
        { expr: '(72 − 18) × 15', val: (72 - 18) * 15, op: '반올림' },
        { expr: '1,250 + 36 × 40', val: 1250 + 36 * 40, op: '버림' },
        { expr: '3,600 ÷ 9 + 1,280', val: 3600 / 9 + 1280, op: '올림' }
      ]);
      var val = Hs.val, op2 = Hs.op, place2 = 100, ans2 = roundAt(val, place2, op2);
      var q2 = '다음 식을 먼저 계산한 뒤, 그 결과를 <b>백의 자리까지 ' + op2 + '</b>하여 나타내면 얼마일까요?<br><span style="font-size:24px;font-weight:900;color:#0b1930;">' + Hs.expr + '</span>';
      var others2 = ['올림', '버림', '반올림'].filter(function (x) { return x !== op2; });
      var c2 = [];
      others2.forEach(function (o) { var v = roundAt(val, place2, o); if (v !== ans2) c2.push({ v: v, why: '그건 <b>' + o + '</b> 값이에요. 결과 ' + comma(val) + '을 ' + op2 + '해야 해요!', tip: op2 + ' 규칙을 다시 확인' }); });
      c2.push({ v: val, why: '계산 결과 ' + comma(val) + ' 그대로예요. 백의 자리까지 ' + op2 + '해야 해요!', tip: '십의 자리 숫자 ' + String(val).charAt(String(val).length - 2) + '을 보고 ' + op2 });
      c2.push({ v: roundAt(val, 1000, op2), why: '백의 자리가 아니라 <b>천의 자리</b>까지 어림했어요.', tip: '구하는 자리는 백의 자리!' });
      c2.push({ v: roundAt(val, 10, op2), why: '백의 자리가 아니라 <b>십의 자리</b>까지 어림했어요.', tip: '구하는 자리는 백의 자리!' });
      var w2 = []; var used2 = {}; used2[String(ans2)] = 1;
      for (var j = 0; j < c2.length && w2.length < 3; j++) { var c2v = c2[j]; if (used2[String(c2v.v)]) continue; used2[String(c2v.v)] = 1; w2.push(sW(comma(c2v.v), c2v.why, c2v.tip)); }
      return fusionQ('round', tier, { q: q2, ansH: comma(ans2), ans: comma(ans2), wrongs: w2, params: { tier: tier, kind: 'mix', expr: Hs.expr, val: val, op: op2, place: place2, ans: ans2 }, origin: mkOrigin({ sem: '5-2', unit: 1 }, [{ sem: '5-1', unit: 1 }]) });
    }
    if (tier === 'deep') {
      function rangeOf(T, p, op) {
        if (op === '반올림') return { lo: T - p / 2, hi: T + p / 2, txt: comma(T - p / 2) + ' 이상 ' + comma(T + p / 2) + ' 미만' };
        if (op === '올림') return { lo: T - p, hi: T, txt: comma(T - p) + ' 초과 ' + comma(T) + ' 이하' };
        return { lo: T, hi: T + p, txt: comma(T) + ' 이상 ' + comma(T + p) + ' 미만' };
      }
      var D = pick([{ T: 3700, p: 100, op: '반올림' }, { T: 5000, p: 1000, op: '올림' }, { T: 8000, p: 1000, op: '버림' }, { T: 2400, p: 100, op: '반올림' }, { T: 6000, p: 1000, op: '올림' }]);
      var rT = rangeOf(D.T, D.p, D.op), pn = roundPlaceName(D.p);
      var q3 = '어떤 수를 <b>' + D.op + '</b>하여 ' + pn + '까지 나타내면 <b>' + comma(D.T) + '</b>이에요. 이 수가 될 수 있는 수의 범위는?';
      var others3 = ['올림', '버림', '반올림'].filter(function (x) { return x !== D.op; });
      var w3 = []; var seenR = {}; seenR[rT.txt] = 1;
      var opTip = D.op === '반올림' ? '반올림: 아래 끝=기준−절반 포함, 위 끝=기준+절반 미만' : D.op === '올림' ? '올림: 기준−한 단위 초과 ~ 기준 이하' : '버림: 기준 이상 ~ 기준+한 단위 미만';
      others3.forEach(function (o) { var rr = rangeOf(D.T, D.p, o); if (seenR[rr.txt] || w3.length >= 3) return; seenR[rr.txt] = 1; w3.push(sW(rr.txt, '<b>' + o + '</b>했을 때의 범위예요. 이 문제는 <b>' + D.op + '</b>!', opTip)); });
      var extraRanges = [
        { txt: comma(D.T - D.p) + ' 이상 ' + comma(D.T + D.p) + ' 미만', why: '양쪽으로 한 단위씩 넓게 잡았어요. ' + D.op + '은 한쪽 방향으로만 범위가 생겨요!' },
        { txt: comma(D.T - D.p) + ' 초과 ' + comma(D.T) + ' 미만', why: '범위의 끝을 잘못 잡았어요. ' + D.op + '의 끝은 어디까지 포함하는지 다시 봐요.' },
        { txt: comma(D.T) + ' 초과 ' + comma(D.T + D.p) + ' 이하', why: '기준 수의 포함 여부가 달라요. ' + D.op + '의 범위를 다시 확인해요.' },
        { txt: comma(D.T - D.p) + ' 이상 ' + comma(D.T) + ' 미만', why: '기준 수가 빠졌어요. 범위의 끝을 다시 확인해요.' }
      ];
      for (var xi = 0; xi < extraRanges.length && w3.length < 3; xi++) { var xr = extraRanges[xi]; if (seenR[xr.txt]) continue; seenR[xr.txt] = 1; w3.push(sW(xr.txt, xr.why, opTip)); }
      return fusionQ('round', tier, { q: q3, ans: rT.txt, wrongs: w3.slice(0, 3), params: { tier: tier, kind: 'range', T: D.T, p: D.p, op: D.op, lo: rT.lo, hi: rT.hi, ansTxt: rT.txt }, origin: origin });
    }
    var S = pick([
      { a: 1890, b: 2450, op: '올림' }, { a: 3270, b: 4180, op: '반올림' }, { a: 6250, b: 1980, op: '버림' },
      { a: 1940, b: 2790, op: '올림' }, { a: 5480, b: 3650, op: '반올림' }
    ]);
    var sum = S.a + S.b, ans4 = roundAt(sum, 100, S.op);
    var q4 = '마트에서 ' + comma(S.a) + '원짜리 과자와 ' + comma(S.b) + '원짜리 음료수를 샀어요. 합계 금액을 <b>백의 자리까지 ' + S.op + '</b>하여 계산하면 얼마일까요?';
    var others4 = ['올림', '버림', '반올림'].filter(function (x) { return x !== S.op; });
    var w4 = []; var used4 = {}; used4[String(ans4)] = 1;
    w4.push(sW(comma(sum), '두 수를 그대로 더했어요. 합계를 백의 자리까지 ' + S.op + '해야 해요!', '합계 ' + comma(sum) + ' → ' + roundAt(sum, 100, S.op)));
    others4.forEach(function (o) { var v = roundAt(sum, 100, o); if (used4[String(v)] || w4.length >= 3) return; used4[String(v)] = 1; w4.push(sW(comma(v), '그건 <b>' + o + '</b>한 값이에요. 이 문제는 <b>' + S.op + '</b>!', '구하는 자리: 백의 자리, 십의 자리 숫자는 ' + String(sum).charAt(String(sum).length - 2))); });
    var extra4 = [roundAt(sum, 1000, S.op), roundAt(sum, 10, S.op), sum + 100, sum - 100];
    for (var yi = 0; yi < extra4.length && w4.length < 3; yi++) { var yv = extra4[yi]; if (yv < 0 || used4[String(yv)]) continue; used4[String(yv)] = 1; w4.push(sW(comma(yv), '구하는 자리(백의 자리)가 아니에요. 십의 자리 숫자를 보고 백의 자리까지 ' + S.op + '해요!', '합계 ' + comma(sum) + ' → 백의 자리까지 ' + S.op)); }
    return fusionQ('round', tier, { q: q4, ansH: comma(ans4), ans: comma(ans4), wrongs: w4.slice(0, 3), params: { tier: tier, kind: 'sum', a: S.a, b: S.b, sum: sum, op: S.op, place: 100, ans: ans4 }, origin: origin });
  }

  /* ---------- 10. 쌓기나무(공간과 입체) + 백분율 ---------- */
  function cubeTable(H, hide) {
    /* H[j][i]: j=0 앞줄, j=1 뒷줄 */
    return '<table class="sam-tbl"><tr><th>구분</th><th>왼쪽</th><th>오른쪽</th></tr>' +
      '<tr><td>뒷줄</td><td>' + H[1][0] + '</td><td>' + H[1][1] + '</td></tr>' +
      '<tr><td>앞줄</td><td>' + H[0][0] + '</td><td>' + H[0][1] + '</td></tr></table>';
  }
  function hTotal(H) { var s = 0; for (var j = 0; j < H.length; j++) for (var i = 0; i < H[j].length; i++) s += H[j][i]; return s; }
  function hMax(H) { var m = 0; for (var j = 0; j < H.length; j++) for (var i = 0; i < H[j].length; i++) m = Math.max(m, H[j][i]); return m; }
  function hNonzero(H) { var s = 0; for (var j = 0; j < H.length; j++) for (var i = 0; i < H[j].length; i++) if (H[j][i] > 0) s++; return s; }
  function hFront(H) { var a = H[0].length, b = H.length, out = []; for (var i = 0; i < a; i++) { var m = 0; for (var j = 0; j < b; j++) if (H[j][i] > m) m = H[j][i]; out.push(m); } return out; }
  function famCube(tier) {
    /* v5.11.1 — 공간과 입체(6-2 3). story(1층 비율 %)만 백분율(6-1 4) 추가 */
    var origin = mkOrigin({ sem: '6-2', unit: 3 }, []);
    if (tier === 'easy') {
      var H = pick([[[2, 1], [1, 0]], [[1, 2], [2, 1]], [[3, 1], [1, 2]], [[2, 1], [1, 1]], [[3, 2], [2, 1]]]);
      var tot = hTotal(H), mx = hMax(H), nz = hNonzero(H);
      var q = '쌓기나무를 아래 표의 숫자만큼씩 쌓았어요.<br>' + cubeTable(H) + '쌓기나무는 모두 몇 개일까요?';
      var cands = [{ v: mx * 4, why: '가장 높은 층(' + mx + '층)을 네 자리 모두에 쌓았다고 계산했어요. 자리마다 높이가 달라요!', tip: '자리마다 그 숫자만큼 더해요: ' + H[0][0] + '+' + H[0][1] + '+' + H[1][0] + '+' + H[1][1] }, { v: tot + mx, why: '한 자리를 더 셌어요. 표의 네 숫자를 한 번씩만 더해요.', tip: '표의 숫자를 모두 더하기' }, { v: nz, why: '쌓기나무가 있는 <b>자리 수</b>만 셌어요. 2층·3층 자리는 쌓기나무가 여러 개예요!', tip: '높이 ' + mx + '인 자리는 쌓기나무가 ' + mx + '개' }, { v: tot - 1, why: '하나를 덜 셌어요. 다시 더해 보세요.', tip: '표의 숫자를 모두 더하기' }, { v: mx + 4, why: '높이에 자리 수를 더했어요. 곱하거나 더할 대상이 달라요.', tip: '표의 숫자를 모두 더하기' }];
      var w = []; var used = {}; used[String(tot)] = 1;
      for (var i = 0; i < cands.length && w.length < 3; i++) { var c = cands[i]; if (used[String(c.v)]) continue; used[String(c.v)] = 1; w.push(nW(c.v, '개', c.why, c.tip)); }
      return fusionQ('cube', tier, { q: q, ans: fmtNum(tot) + '개', wrongs: w, params: { tier: tier, kind: 'total', H: H, tot: tot, mx: mx, nz: nz }, origin: origin });
    }
    if (tier === 'hard') {
      var H2 = pick([[[4, 1], [2, 3]], [[2, 3], [3, 1]], [[3, 1], [3, 2]], [[2, 2], [4, 1]], [[3, 2], [4, 4]]]);
      var fr = hFront(H2), ans = fr[0] + fr[1], tot2 = hTotal(H2), mx2 = hMax(H2), fr0 = H2[0][0] + H2[0][1], fr1 = H2[1][0] + H2[1][1];
      var q2 = '쌓기나무를 아래 표의 숫자만큼씩 쌓았어요.<br>' + cubeTable(H2) + '앞에서 보았을 때 보이는 네모 칸은 모두 몇 칸일까요?';
      var c2 = [{ v: tot2, why: '쌓기나무 <b>전체 개수</b>예요. 앞에서 보면 뒤에 가려진 쌓기나무는 안 보여요!', tip: '앞에서 볼 때는 세로줄마다 가장 높은 층만 보여요' }, { v: mx2, why: '가장 높은 층 하나만 셌어요. 왼쪽 줄과 오른쪽 줄을 각각 봐요.', tip: '왼쪽 줄: ' + H2[0][0] + '과 ' + H2[1][0] + ' 중 큰 수 / 오른쪽 줄: ' + H2[0][1] + '과 ' + H2[1][1] + ' 중 큰 수' }, { v: fr0, why: '앞줄만 봤어요. 뒤줄에 더 높은 쌓기나무가 있으면 그것도 보여요!', tip: '앞에서 본 모양 = 세로줄마다 <b>가장 높은 층</b>' }, { v: fr1, why: '뒷줄만 봤어요. 앞줄과 뒷줄을 함께 비교해요.', tip: '세로줄마다 앞·뒤 중 가장 높은 층' }];
      var w2 = []; var used2 = {}; used2[String(ans)] = 1;
      for (var k = 0; k < c2.length && w2.length < 3; k++) { var d = c2[k]; if (used2[String(d.v)]) continue; used2[String(d.v)] = 1; w2.push(nW(d.v, '칸', d.why, d.tip)); }
      return fusionQ('cube', tier, { q: q2, ans: fmtNum(ans) + '칸', wrongs: w2, params: { tier: tier, kind: 'front', H: H2, front: fr, ans: ans, tot: tot2, mx: mx2 }, origin: origin });
    }
    if (tier === 'deep') {
      var H3 = pick([[[2, 1], [1, 0]], [[1, 2], [2, 1]], [[3, 1], [1, 2]], [[2, 1], [1, 1]], [[3, 2], [2, 1]]]);
      var tot3 = hTotal(H3), mx3 = hMax(H3), nz3 = hNonzero(H3), target = 3 * 4, need = target - tot3;
      var q3 = '쌓기나무를 아래 표의 숫자만큼씩 쌓았어요.<br>' + cubeTable(H3) + '네 자리 모두를 <b>3층</b>으로 꽉 채우려면 쌓기나무가 모두 몇 개 더 필요할까요?';
      var c3 = [{ v: target, why: '꽉 채웠을 때의 <b>전체</b> 개수예요. 이미 쌓은 ' + tot3 + '개를 빼야 <b>더</b> 필요한 개수예요!', tip: '3층 전체 = 3 × 4 = 12개 → 12 − ' + tot3 }, { v: tot3, why: '지금 쌓여 있는 개수예요. 3층까지 채우려면 얼마나 더 필요한지 물어봤어요.', tip: '12 − ' + tot3 + ' = ?' }, { v: mx3 * 4 - tot3, why: '가장 높은 층(' + mx3 + '층)까지만 채운다고 생각했어요. 목표는 <b>3층</b>이에요!', tip: '목표 총개수 = 3 × 4 = 12개' }, { v: 4 - nz3, why: '비어 있는 <b>자리 수</b>예요. 자리마다 채워야 할 높이가 달라요!', tip: '자리마다 (3 − 그 자리 높이)를 더해요' }];
      var w3 = []; var used3 = {}; used3[String(need)] = 1;
      for (var m = 0; m < c3.length && w3.length < 3; m++) { var e = c3[m]; if (used3[String(e.v)]) continue; used3[String(e.v)] = 1; w3.push(nW(e.v, '개', e.why, e.tip)); }
      return fusionQ('cube', tier, { q: q3, ans: fmtNum(need) + '개', wrongs: w3, params: { tier: tier, kind: 'fill', H: H3, tot: tot3, target: target, need: need, mx: mx3 }, origin: origin });
    }
    var S = pick([{ total: 20, up: 8 }, { total: 25, up: 10 }, { total: 20, up: 5 }, { total: 16, up: 4 }, { total: 25, up: 15 }]);
    var only1 = S.total - S.up, pct = only1 / S.total * 100;
    var q4 = '쌓기나무를 모두 <b>' + S.total + '개</b> 쌓았어요. 그중 <b>2층 이상</b> 위에 놓인 쌓기나무가 <b>' + S.up + '개</b>예요. 1층에만 있는 쌓기나무는 전체의 몇 %일까요?';
    var w4 = [
      nW(S.up / S.total * 100, '%', '2층 <b>이상</b>인 쌓기나무의 비율이에요. 묻는 것은 <b>1층에만</b> 있는 쌓기나무!', '1층만 = ' + S.total + ' − ' + S.up + ' = ' + only1 + '개'),
      nW(only1, '%', only1 + '개는 <b>개수</b>예요. 전체 ' + S.total + '개에 대한 백분율로 바꿔야 해요!', only1 + ' ÷ ' + S.total + ' × 100'),
      nW(Math.round(only1 / S.up * 1000) / 10, '%', '기준이 전체(' + S.total + '개)가 아니라 2층 이상(' + S.up + '개)이에요!', '기준량 = 전체 ' + S.total + '개')
    ];
    return fusionQ('cube', tier, { q: q4, ans: fmtNum(pct) + '%', wrongs: w4, params: { tier: tier, kind: 'pct', total: S.total, up: S.up, only1: only1, pct: pct }, origin: mkOrigin({ sem: '6-2', unit: 3 }, [{ sem: '6-1', unit: 4 }]) });
  }

  /* ---------- 11. 비례식 + 분수 곱셈 (레시피·피켓) ---------- */
  function famScale(tier) {
    /* v5.11.1 — easy·hard·deep: 비례식(6-2 4)+분수의 곱셈(5-2 2) / story: 분수의 곱셈(5-2 2)만. 6-2 1(분수 나눗셈)은 쓰이지 않음 */
    var origin = mkOrigin({ sem: '6-2', unit: 4 }, [{ sem: '5-2', unit: 2 }]);
    function amtOf(S) { return S.w ? { n: S.w * S.b + S.a, d: S.b } : { n: S.a, d: S.b }; }
    if (tier === 'story') {
      var St = pick([{ per: [3, 4], n: 6 }, { per: [2, 5], n: 5 }, { per: [3, 8], n: 4 }, { per: [4, 5], n: 3 }, { per: [5, 6], n: 9 }]);
      var an = St.per[0] * St.n, ad = St.per[1], r = reduceFrac(an, ad);
      var q = '야구 응원 피켓 1장을 만드는 데 색종이 <b>' + fracHTML(St.per[0], St.per[1], 'sm') + '장</b>이 필요해요. 피켓 <b>' + St.n + '장</b>을 만들려면 색종이는 모두 몇 장 필요할까요?';
      var cands = [{ n: St.per[0], d: St.per[1], why: '피켓 <b>1장</b>에 드는 색종이예요. ' + St.n + '장 만드니 ' + St.n + '배를 해야 해요!', tip: fracHTML(St.per[0], St.per[1], 'sm') + ' × ' + St.n }, { n: St.per[0], d: St.per[1] * St.n, why: '곱해야 할 것을 나눴어요. 피켓이 늘면 색종이도 늘어나요!', tip: '× ' + St.n }, { n: St.per[0] * (St.n + 1), d: St.per[1], why: '개수를 하나 더 세었어요. 만들어야 하는 것은 ' + St.n + '장이에요!', tip: St.n + '장 = 1장 양 × ' + St.n }];
      var w = []; var used = {}; used[fracTxtOf(r.n, r.d)] = 1;
      for (var i = 0; i < cands.length && w.length < 3; i++) { var c = cands[i], rr = reduceFrac(c.n, c.d); if (used[fracTxtOf(rr.n, rr.d)]) continue; used[fracTxtOf(rr.n, rr.d)] = 1; w.push(fW(c.n, c.d, c.why, c.tip)); }
      while (w.length < 3) w.push(fW(St.per[0], St.per[1] + 1, '계산을 다시 해 보세요.', ''));
      return fusionQ('scale', tier, { q: q, ansH: fracHOf(r.n, r.d), ans: fracTxtOf(r.n, r.d), wrongs: w.slice(0, 3), params: { tier: tier, kind: 'story', per: St.per, n: St.n, rn: r.n, rd: r.d }, origin: mkOrigin({ sem: '5-2', unit: 2 }, []) });
    }
    var S;
    if (tier === 'easy') S = pick([{ s: 2, a: 1, b: 2, to: 4 }, { s: 2, a: 1, b: 2, to: 8 }, { s: 2, a: 3, b: 4, to: 4 }, { s: 3, a: 1, b: 3, to: 6 }, { s: 3, a: 2, b: 3, to: 9 }]);
    else if (tier === 'hard') S = pick([{ s: 3, a: 3, b: 4, to: 6 }, { s: 4, a: 2, b: 3, to: 6 }, { s: 2, a: 3, b: 5, to: 8 }, { s: 5, a: 1, b: 2, to: 15 }, { s: 4, a: 3, b: 8, to: 10 }]);
    else S = pick([{ s: 4, w: 1, a: 1, b: 2, to: 6 }, { s: 6, w: 1, a: 1, b: 3, to: 9 }, { s: 4, w: 2, a: 1, b: 4, to: 2 }, { s: 3, w: 1, a: 1, b: 2, to: 5 }, { s: 8, w: 1, a: 1, b: 4, to: 6 }]);
    var amt = amtOf(S), an2 = amt.n * S.to, ad2 = amt.d * S.s, r2 = reduceFrac(an2, ad2);
    var amtH = S.w ? mixedHTML(S.w, S.a, S.b, 'sm') : fracHTML(S.a, S.b, 'sm');
    var amtTxt = (S.w ? S.w + ' ' : '') + S.a + '/' + S.b;
    var q2 = '팬케이크 <b>' + S.s + '인분</b>을 만드는 데 우유 <b>' + amtH + '컵</b>이 필요해요. <b>' + S.to + '인분</b>을 만들려면 우유는 몇 컵 필요할까요?';
    var c2 = [
      { n: amt.n, d: amt.d, why: '인분 수가 ' + S.s + '인분에서 ' + S.to + '인분으로 바뀌었는데 양을 그대로 썼어요!', tip: '인분 수가 ' + fmtDec(S.to / S.s) + '배가 되면 우유도 ' + fmtDec(S.to / S.s) + '배!' },
      { n: amt.n * S.s, d: amt.d * S.to, why: '곱해야 할 배수를 거꾸로 나눴어요. ' + S.to + '인분은 ' + S.s + '인분의 ' + fmtDec(S.to / S.s) + '배예요!', tip: amtTxt + ' × ' + S.to + '/' + S.s },
      { n: amt.n * S.to, d: amt.d, why: '분수의 분모에도 ' + S.s + '를 곱해야 해요. 분자만 곱했어요!', tip: amtTxt + ' × ' + S.to + '/' + S.s + ' (분자·분모 모두 곱하기)' },
      { n: an2 + ad2, d: ad2, why: '배수만큼 더하기를 한 번 더 했어요. 곱셈으로 정확히 계산해요.', tip: amtTxt + ' × ' + S.to + '/' + S.s }
    ];
    var w2 = []; var used2 = {}; used2[fracTxtOf(r2.n, r2.d)] = 1;
    for (var j = 0; j < c2.length && w2.length < 3; j++) { var cj = c2[j], rj = reduceFrac(cj.n, cj.d); if (used2[fracTxtOf(rj.n, rj.d)]) continue; used2[fracTxtOf(rj.n, rj.d)] = 1; w2.push(fW(cj.n, cj.d, cj.why, cj.tip)); }
    var guard = 2; while (w2.length < 3) { var fg = reduceFrac(amt.n + guard, amt.d); guard++; if (!used2[fracTxtOf(fg.n, fg.d)]) { used2[fracTxtOf(fg.n, fg.d)] = 1; w2.push(fW(fg.n, fg.d, '계산을 다시 해 보세요.', amtTxt + ' × ' + S.to + '/' + S.s)); } }
    return fusionQ('scale', tier, { q: q2, ansH: fracHOf(r2.n, r2.d), ans: fracTxtOf(r2.n, r2.d), wrongs: w2.slice(0, 3), params: { tier: tier, kind: 'recipe', s: S.s, to: S.to, w: S.w || 0, a: S.a, b: S.b, an: amt.n, ad: amt.d, rn: r2.n, rd: r2.d }, origin: origin });
  }

  /* ---------- 12. 평균 + 수의 범위/역산 + 자료 총정리 ---------- */
  function famAvg(tier) {
    /* v5.11.1 — 평균과 가능성(5-2 6)만. 그래프(6-1 5)·어림(5-2 1)은 쓰이지 않음 */
    var origin = mkOrigin({ sem: '5-2', unit: 6 }, []);
    if (tier === 'easy') {
      var E = pick([{ vals: [3, 5, 2, 6] }, { vals: [2, 4, 6, 8] }, { vals: [1, 3, 4, 8] }, { vals: [5, 2, 4, 5] }, { vals: [3, 3, 6, 4, 9] }]);
      var sum = 0; E.vals.forEach(function (v) { sum += v; });
      var n = E.vals.length, ans = sum / n, mx = Math.max.apply(null, E.vals);
      var q = '어느 야구 선수가 ' + n + '경기에서 안타를 <b>' + E.vals.join(', ') + '</b>개 쳤어요. 한 경기당 <b>평균</b> 안타는 몇 개일까요?';
      var w = [
        nW(sum, '개', '전체 합만 구했어요. 평균 = 전체 합 ÷ 개수(' + n + ')예요!', sum + ' ÷ ' + n),
        nW(Math.round(sum / (n - 1) * 100) / 100, '개', '개수를 하나 덜 세었어요. 자료는 모두 ' + n + '개예요!', '평균 = 합 ' + sum + ' ÷ ' + n),
        nW(mx, '개', '가장 많이 친 경기의 안타 수예요. 평균은 모두 더해서 개수로 나눈 값이에요!', '(' + E.vals.join(' + ') + ') ÷ ' + n)
      ];
      return fusionQ('avg', tier, { q: q, ans: fmtNum(ans) + '개', wrongs: w, params: { tier: tier, kind: 'mean', vals: E.vals, n: n, sum: sum, ans: ans }, origin: origin });
    }
    if (tier === 'hard') {
      var H = pick([{ n: 5, avg: 6, vals: [3, 6, 4, 7], game: '5경기' }, { n: 4, avg: 10, vals: [8, 12, 9], game: '4경기' }, { n: 5, avg: 9, vals: [6, 9, 7, 10], game: '5경기' }, { n: 4, avg: 7, vals: [5, 9, 6], game: '4경기' }, { n: 5, avg: 12, vals: [10, 14, 11, 15], game: '5경기' }]);
      var sumV = 0; H.vals.forEach(function (v) { sumV += v; });
      var total = H.avg * H.n, missing = total - sumV;
      var q2 = '어느 야구 선수의 ' + H.game + ' 평균 안타가 <b>' + H.avg + '개</b>예요. 그중 ' + H.vals.length + '경기에서 <b>' + H.vals.join(', ') + '</b>개를 쳤다면, 나머지 한 경기에서는 몇 개를 쳤을까요?';
      var w2 = [
        nW(H.avg, '개', '평균을 그대로 썼어요. ' + H.n + '경기 전체 합을 먼저 구해서 이미 나온 값을 빼야 해요!', H.n + ' × ' + H.avg + ' = ' + total + '개'),
        nW(total, '개', H.n + '경기 <b>전체 합</b>이에요. 이미 나온 ' + H.vals.join(' + ') + ' = ' + sumV + '개를 빼요!', total + ' − ' + sumV),
        nW(Math.round(sumV / H.vals.length * 100) / 100, '개', '이미 나온 경기들의 평균이에요. 나머지 한 경기의 안타 수를 물어봤어요!', '전체 합 − 나온 경기 합')
      ];
      return fusionQ('avg', tier, { q: q2, ans: fmtNum(missing) + '개', wrongs: w2, params: { tier: tier, kind: 'missing', n: H.n, avg: H.avg, vals: H.vals, sumV: sumV, total: total, missing: missing }, origin: origin });
    }
    if (tier === 'deep') {
      var D = pick([{ n: 4, avg: 20, avg2: 22 }, { n: 3, avg: 10, avg2: 12 }, { n: 4, avg: 15, avg2: 17 }, { n: 5, avg: 8, avg2: 10 }, { n: 4, avg: 25, avg2: 28 }]);
      var oldSum = D.avg * D.n, newSum = D.avg2 * (D.n + 1), added = newSum - oldSum;
      var q3 = '평균이 <b>' + D.avg + '</b>인 수 ' + D.n + '개가 있어요. 여기에 어떤 수 하나를 더했더니 평균이 <b>' + D.avg2 + '</b>이 되었어요. 더한 수는 얼마일까요?';
      var w3 = [
        nW(D.avg2, '', '새로운 <b>평균</b>이에요. 구하는 것은 새로 더한 수 하나!', '새 전체 합 − 원래 전체 합'),
        nW(D.avg2 - D.avg, '', '두 평균의 <b>차이</b>예요. 더한 수는 (새 전체 합) − (원래 전체 합)으로 구해요!', D.avg2 + ' × ' + (D.n + 1) + ' − ' + D.avg + ' × ' + D.n),
        nW((D.avg2 - D.avg) * (D.n + 1), '', '평균 차이에 새 개수를 곱했어요. 더한 수는 (새 전체 합) − (원래 전체 합)으로 구해요!', '새 합 = ' + D.avg2 + ' × ' + (D.n + 1) + ' = ' + newSum + ' → ' + newSum + ' − ' + oldSum)
      ];
      return fusionQ('avg', tier, { q: q3, ans: fmtNum(added) + '', wrongs: w3, params: { tier: tier, kind: 'added', n: D.n, avg: D.avg, avg2: D.avg2, oldSum: oldSum, newSum: newSum, added: added }, origin: origin });
    }
    var St = pick([{ vals: [12000, 15000], what: '관중' }, { vals: [8000, 11000, 14000], what: '관중' }, { vals: [9500, 11500], what: '관중' }, { vals: [6000, 9000, 12000], what: '관중' }, { vals: [11000, 14000, 14000], what: '관중' }]);
    var sum4 = 0; St.vals.forEach(function (v) { sum4 += v; });
    var n4 = St.vals.length, ans4 = sum4 / n4, mx4 = Math.max.apply(null, St.vals);
    var q4 = '야구 경기가 있는 동안 ' + n4 + '일 동안 경기장에 온 관중은 각각 <b>' + St.vals.map(comma).join('명, ') + '명</b>이었어요. 하루 평균 관중은 몇 명일까요?';
    var w4 = [
      nW(sum4, '명', '전체 관중 수의 합이에요. 평균 = 합 ÷ 날짜 수(' + n4 + '일)예요!', comma(sum4) + ' ÷ ' + n4),
      nW(mx4, '명', '가장 많았던 날의 관중 수예요. 평균이 아니에요!', '평균 = 합 ÷ ' + n4),
      nW(Math.min.apply(null, St.vals), '명', '가장 적었던 날의 관중 수예요. 평균이 아니에요!', '평균 = 합 ÷ ' + n4)
    ];
    return fusionQ('avg', tier, { q: q4, ans: fmtNum(ans4) + '명', wrongs: w4, params: { tier: tier, kind: 'story', vals: St.vals, n: n4, sum: sum4, ans: ans4 }, origin: origin });
  }

  /* ---------- 48 복합 킬러 템플릿 등록 ---------- */
  var FUSION_FAMS = { discount: famDiscount, share: famShare, tank: famTank, graph: famGraph, gcdfrac: famGcdFrac, speed: famSpeed, surface: famSurface, prob: famProb, round: famRound, cube: famCube, scale: famScale, avg: famAvg };
  var FUSION_TIERS = ['easy', 'hard', 'deep', 'story'];
  var FUSION_TEMPLATES = [];
  (function () {
    var fams = Object.keys(FUSION_FAMS);
    for (var i = 0; i < fams.length; i++) {
      for (var k = 0; k < FUSION_TIERS.length; k++) {
        (function (fam, tier) {
          FUSION_TEMPLATES.push({ id: 'am_' + fam + '_' + tier, fam: fam, tier: tier, unit: 6, fn: function () { return FUSION_FAMS[fam](tier); } });
        })(fams[i], FUSION_TIERS[k]);
      }
    }
  })();
  function fusionById(id) {
    for (var i = 0; i < FUSION_TEMPLATES.length; i++) if (FUSION_TEMPLATES[i].id === id) {
      var q = null; try { q = FUSION_TEMPLATES[i].fn(); } catch (e) { q = null; }
      return validMixQ(q) ? q : null;
    }
    return null;
  }
  var _lastFusionSig = {};
  function genFusionTier(tier) {
    var fams = shuf(Object.keys(FUSION_FAMS));
    var last = _lastFusionSig[tier] || '';
    for (var i = 0; i < fams.length; i++) {
      var q = null; try { q = FUSION_FAMS[fams[i]](tier); } catch (e) { q = null; }
      if (!validMixQ(q)) continue;
      var sig = q.ansText + '|' + String(q.q).slice(0, 80);
      if (sig === last && i < fams.length - 1) continue;
      _lastFusionSig[tier] = sig;
      return q;
    }
    return null;
  }
  function genUnit6(tier) { return genFusionTier(tier === 'hard' ? 'hard' : tier === 'deep' ? 'deep' : tier === 'story' ? 'story' : 'easy'); }

  /* ============================================================
     6영역 복합 킬러 — EaglesEasy 쉬운 풀이 빌더 (kind: am_*)
     각 빌더: (q, m, ansText) → 풀이 HTML (이야기 → 그림 → 한 단계씩 → 왜?)
     ============================================================ */
  function fShow(n, d) { var r = reduceFrac(n, d); return r.d === 1 ? String(r.n) : fracHTML(r.n, r.d, 'sm'); }
  var SALL_EASY = {
    /* 1. 할인 + 소수 연산 + 거스름돈 */
    am_discount: function (q, m) {
      var p = m.params, tier = m.tier, fin = fmtNum(tier === 'deep' ? p.final : p.change) + '원';
      if (tier === 'deep') {
        var d1m = p.P * p.d1 / 100, d2m = p.after1 * p.d2 / 100;
        return ePack([
          ['첫 번째 할인 금액', '정가 ' + comma(p.P) + '원의 ' + p.d1 + '% = ' + comma(p.P) + ' × ' + p.d1 + '/100 = <b>' + comma(d1m) + '원</b>', eBarRow(comma(p.P) + '원', [{ w: p.d1, cls: 'on2', lab: p.d1 + '%' }, { w: 100 - p.d1, cls: 'on', lab: comma(p.after1) + '원' }])],
          ['첫 번째 할인 후 가격', comma(p.P) + ' − ' + comma(d1m) + ' = <b>' + comma(p.after1) + '원</b>'],
          ['두 번째 할인 금액', '이 가격의 ' + p.d2 + '% = ' + comma(p.after1) + ' × ' + p.d2 + '/100 = <b>' + comma(d2m) + '원</b>'],
          ['최종 판매가', comma(p.after1) + ' − ' + comma(d2m) + ' = <b>' + comma(p.final) + '원</b>']
        ], '', '할인은 <b>차례차례</b>! 첫 할인 후의 가격에서 다시 할인해요. ' + p.d1 + '%와 ' + p.d2 + '%를 합쳐 한 번에 빼면 안 돼요.', p.d1 + '%와 ' + p.d2 + '%를 합쳐 ' + (p.d1 + p.d2) + '%로 한 번에 빼면 안 돼요!', fin);
      }
      if (tier === 'hard') {
        return ePack([
          ['할인 전 모두 정가로 계산', '한 개 ' + comma(p.P) + '원 × ' + p.n + '개 = <b>' + comma(p.total) + '원</b>'],
          ['할인 금액', comma(p.total) + '원의 ' + p.d + '% = ' + comma(p.total) + ' × ' + p.d + '/100 = <b>' + comma(p.disc) + '원</b>', eBarRow(comma(p.total) + '원', [{ w: p.d, cls: 'on2', lab: p.d + '%' }, { w: 100 - p.d, cls: 'on', lab: comma(p.sale) + '원' }])],
          ['할인 후 판매가', comma(p.total) + ' − ' + comma(p.disc) + ' = <b>' + comma(p.sale) + '원</b>'],
          ['거스름돈', '낸 돈 ' + comma(p.pay) + ' − 판매가 ' + comma(p.sale) + ' = <b>' + comma(p.change) + '원</b>']
        ], '', '먼저 ' + p.n + '개 <b>전체 정가</b>를 구하고, 그 전체에서 ' + p.d + '%를 할인해요.', p.d + '%는 ' + comma(p.d) + '원이 아니라 전체의 ' + p.d + '/100만큼이에요!', fin);
      }
      return ePack([
        ['할인 금액 구하기', '정가 ' + comma(p.P) + '원의 ' + p.d + '% = ' + comma(p.P) + ' × ' + p.d + '/100 = <b>' + comma(p.disc) + '원</b>', eBarRow(comma(p.P) + '원', [{ w: p.d, cls: 'on2', lab: p.d + '%' }, { w: 100 - p.d, cls: 'on', lab: comma(p.sale) + '원' }])],
        ['할인 후 판매가', comma(p.P) + ' − ' + comma(p.disc) + ' = <b>' + comma(p.sale) + '원</b>'],
        ['거스름돈', '낸 돈 ' + comma(p.pay) + ' − 판매가 ' + comma(p.sale) + ' = <b>' + comma(p.change) + '원</b>']
      ], '', '할인율 ' + p.d + '%는 정가를 100칸으로 봤을 때 ' + p.d + '칸만큼 빼는 거예요. 그래서 정가 × ' + p.d + '/100이 할인 금액이에요.', p.d + '% 할인을 ' + comma(p.d) + '원 빼기로 착각하면 안 돼요!', fin);
    },

    /* 2. 비례배분 + 분수의 나눗셈 */
    am_share: function (q, m) {
      var p = m.params, c = p.c, d = p.d, sum = p.a + p.b, one = fmtNum(p.T / sum);
      var whoN = p.who === 'a' ? p.a : p.b, whoLab = p.whoLab || (p.who === 'a' ? '형' : '동생'), otherLab = p.otherLab || (p.who === 'a' ? '동생' : '형');
      var cupH = fracHTML(c, d, 'sm');
      var steps = [
        ['전체를 비의 합만큼 나누기', '비 ' + p.a + ' : ' + p.b + ' → 합은 ' + sum + '칸. 한 칸 = ' + p.T + ' L ÷ ' + sum + ' = <b>' + one + ' L</b>', eBarRow(p.T + ' L', [{ w: p.a, cls: p.who === 'a' ? 'on2' : 'on', lab: p.who === 'a' ? whoLab : p.a + '칸' }, { w: p.b, cls: p.who === 'b' ? 'on2' : 'on', lab: p.who === 'b' ? whoLab : p.b + '칸' }])],
        [whoLab + ' 몫 구하기', '한 칸 ' + one + ' L × ' + whoN + '칸 = <b>' + fmtNum(p.share) + ' L</b>']
      ];
      if (p.kept != null) {
        steps.push([p.keep + '분의 1만 남기기', fmtNum(p.share) + ' L ÷ ' + p.keep + ' = <b>' + fmtNum(p.kept) + ' L</b> 남았어요']);
        steps.push(['컵에 담기', fmtNum(p.kept) + ' L ÷ ' + c + '/' + d + ' L = ' + fmtNum(p.kept) + ' × ' + d + '/' + c + ' = <b>' + fmtNum(p.cups) + '컵</b>']);
      } else {
        steps.push(['컵에 담기', fmtNum(p.share) + ' L ÷ ' + cupH + ' L = ' + fmtNum(p.share) + ' × ' + d + '/' + c + ' = <b>' + fmtNum(p.cups) + '컵</b>']);
      }
      return ePack(steps, '', '분수로 나누는 것은 분자와 분모를 바꾼 <b>역수</b>를 곱하는 것과 같아요. ' + fmtNum(p.share) + ' ÷ ' + c + '/' + d + ' = ' + fmtNum(p.share) + ' × ' + d + '/' + c, '비례배분은 먼저 비의 합으로 나눠 <b>한 칸</b>을 구하고, 그다음 몫을 구해요. 컵으로 나눌 때 ÷ 분수는 × 역수!', fmtNum(p.cups) + '컵');
    },

    /* 3. 원주/원넓이 + 직육면체 부피 */
    am_tank: function (q, m) {
      var p = m.params;
      if (p.kind === 'trackP' || p.kind === 'trackLaps') {
        var steps = [
          ['트랙 모양 이해하기', '직사각형의 가로 두 변 + 양 끝 반원 2개예요. 반원 2개를 합치면 <b>원 1개</b>(지름 ' + p.h + ' m)!', '<span class="sam-chiprow"><span class="sam-chip on">직선 ' + p.w + ' m × 2</span><span class="sam-chip on2">원주 (지름 ' + p.h + ' m)</span></span>'],
          ['직선 부분', p.w + ' × 2 = <b>' + (2 * p.w) + ' m</b>'],
          ['원주 부분', '지름 × 3.14 = ' + p.h + ' × 3.14 = <b>' + fmtNum(fromHun(p.h * 314)) + ' m</b>'],
          ['한 바퀴', (2 * p.w) + ' + ' + fmtNum(fromHun(p.h * 314)) + ' = <b>' + fmtNum(p.per) + ' m</b>']
        ];
        if (p.kind === 'trackLaps') steps.push([p.laps + '바퀴', fmtNum(p.per) + ' × ' + p.laps + ' = <b>' + fmtNum(p.ans) + ' m</b>']);
        return ePack(steps, '', '반원 2개를 이어 붙이면 완전한 원 1개가 돼요. 그래서 원주는 지름 × 3.14!', '반원 2개는 원 <b>1개</b>예요. 원을 2개로 세지 않아요!', fmtNum(p.ans) + ' m');
      }
      if (p.kind === 'trackA') {
        return ePack([
          ['직사각형 넓이', p.w + ' × ' + p.h + ' = <b>' + fmtNum(p.rect) + ' m²</b>'],
          ['반원 2개 = 원 1개', '지름 ' + p.h + ' → 반지름 ' + p.r + ' m. 원의 넓이 = 반지름 × 반지름 × 3.14 = ' + p.r + ' × ' + p.r + ' × 3.14 = <b>' + fmtNum(p.circ) + ' m²</b>', eBarRow('넓이', [{ w: p.rect, cls: 'on', lab: '직사각형 ' + fmtNum(p.rect) }, { w: Math.round(p.circ), cls: 'on2', lab: '원 ' + fmtNum(p.circ) }])],
          ['전체 넓이', fmtNum(p.rect) + ' + ' + fmtNum(p.circ) + ' = <b>' + fmtNum(p.area) + ' m²</b>']
        ], '', '원의 넓이는 반지름 × 반지름 × 3.14예요. 지름이 주어지면 반을 나눠 반지름을 찾아요.', '지름을 그대로 곱하면 넓이가 4배로 커져요! 꼭 반지름으로 바꿔요.', fmtNum(p.area) + ' m²');
      }
      if (p.kind === 'tank') {
        return ePack([
          ['가득 찼을 때의 부피', '가로 × 세로 × 높이 = ' + p.a + ' × ' + p.b + ' × ' + p.c + ' = <b>' + fmtNum(p.full) + ' cm³</b>'],
          [p.f + '%만큼만 채우기', '백분율 ' + p.f + '% = ' + p.f + '/100 → ' + fmtNum(p.full) + ' × ' + p.f + '/100 = <b>' + fmtNum(p.water) + ' cm³</b>', eBarRow('물탱크', [{ w: p.f, cls: 'on', lab: p.f + '% 물' }, { w: 100 - p.f, cls: 'dim', lab: '빈 부분' }])]
        ], '', '직육면체 부피는 가로 × 세로 × 높이! 여기서 ' + p.f + '%만큼이 물이에요.', p.f + '%가 아니라 빈 부분(' + (100 - p.f) + '%)을 계산하지 않도록 조심해요!', fmtNum(p.water) + ' cm³');
      }
      return '';
    },

    /* 4. 그래프 비율 + 평균 + 백분율 비교 */
    am_graph: function (q, m) {
      var p = m.params;
      if (m.tier === 'easy') {
        var row = p.rows[p.ask];
        return ePack([
          ['기준량(전체) 확인', '전체 = <b>' + p.total + '명</b> (이것이 100%예요)'],
          ['비율 구하기', row[0] + ' ' + p.cnt + '명 ÷ 전체 ' + p.total + '명 = ' + fmtDec(p.cnt / p.total) + ''],
          ['백분율로 바꾸기', fmtDec(p.cnt / p.total) + ' × 100 = <b>' + fmtNum(p.pct) + '%</b>', '<div class="sam-eqrow"><span class="sam-eblab">' + p.total + '명</span>' + eGrid100(p.pct, 'on') + '</div>']
        ], '', '백분율 = (비교하는 양) ÷ (기준량) × 100이에요. 여기서 기준량은 <b>전체 ' + p.total + '명</b>!', '학생 수 ' + p.cnt + '명을 그대로 %로 쓰면 안 돼요. 전체로 나눠야 해요!', fmtNum(p.pct) + '%');
      }
      if (m.tier === 'hard') {
        return ePack([
          ['A팀 스트라이크율', p.aS + ' ÷ ' + p.aN + ' × 100 = <b>' + fmtNum(p.aP) + '%</b>'],
          ['B팀 스트라이크율', p.bS + ' ÷ ' + p.bN + ' × 100 = <b>' + fmtNum(p.bP) + '%</b>'],
          ['두 비율의 차', fmtNum(p.aP) + '% − ' + fmtNum(p.bP) + '% = <b>' + fmtNum(p.diff) + '%p</b>']
        ], '', '스트라이크율은 (스트라이크 ÷ 전체 투구 수) × 100이에요. 전체 투구 수가 다르면 <b>비율</b>로 비교해요.', '스트라이크 개수의 차가 아니라 <b>%</b>의 차를 구해요!', fmtNum(p.diff) + '%p');
      }
      if (m.tier === 'deep') {
        return ePack([
          ['5경기 전체 안타 수', '평균 ' + p.avg + '개 × 5경기 = <b>' + p.total + '개</b>'],
          ['□ 안의 안타 수', '전체 ' + p.total + '개 − 나온 값들의 합 = <b>' + p.blank + '개</b>', eBarRow('경기별', p.full.map(function (v) { return { w: Math.max(1, v), cls: v >= 3 ? 'on2' : 'on', lab: v + '개' }; }))],
          ['3개 이상 경기 비율', p.good + '경기 ÷ 5경기 × 100 = <b>' + fmtNum(p.goodPct) + '%</b>', '<div class="sam-eqrow"><span class="sam-eblab">5경기</span>' + eGrid100(p.goodPct, 'on') + '</div>']
        ], '', '평균 × 개수 = 전체 합! □를 먼저 찾고, 3개 이상인 경기의 수를 전체 5경기와 비교해요.', '경기 수(' + p.good + ')를 그대로 %로 쓰면 안 돼요. 전체 5경기로 나눠야 해요!', fmtNum(p.goodPct) + '%');
      }
      return ePack([
        ['나머지 백분율', '100% − ' + p.p1 + '% − ' + p.p2 + '% = <b>' + p.restPct + '%</b>', eBarRow('100%', [{ w: p.p1, cls: 'on', lab: p.p1 + '%' }, { w: p.p2, cls: 'on2', lab: p.p2 + '%' }, { w: p.restPct, cls: 'on3', lab: p.restPct + '%' }])],
        ['학생 수로 바꾸기', '전체 ' + p.total + '명 × ' + p.restPct + '/100 = <b>' + fmtNum(p.rest) + '명</b>']
      ], '', '전체를 100%로 보고, 남은 비율만큼 전체 학생 수를 곱해요.', p.restPct + '%는 학생 수가 아니라 비율이에요! 전체 ' + p.total + '명에 곱해야 해요.', fmtNum(p.rest) + '명');
    },

    /* 5. 약수·배수/최소공배수 + 기약분수 통분 추리 */
    am_gcdfrac: function (q, m) {
      var p = m.params;
      if (m.tier === 'easy' && p.mode === 'fill') {
        return ePack([
          ['같은 크기 분수 만들기', fracHTML(p.a, p.b, 'sm') + '의 분모 ' + p.b + '를 ' + p.D + '으로 바꾸려면 <b>× ' + p.k + '</b> (분모·분자를 같은 수로 곱해요)', eBarRow('전체', [{ w: p.a, cls: 'on', lab: p.a + '/' + p.b }, { w: p.b - p.a, cls: 'dim', lab: '' }])],
          ['분자도 × ' + p.k, p.a + ' × ' + p.k + ' = <b>' + p.N + '</b>'],
          ['확인', fracHTML(p.N, p.D, 'sm') + '을 ' + p.k + '로 약분하면 ' + fracHTML(p.a, p.b, 'sm') + '!']
        ], '', '크기가 같은 분수는 분모와 분자에 <b>같은 수</b>를 곱해서 만들어요.', '분자·분모에서 수를 빼거나 더하면 분수의 크기가 바뀌어요!', p.N);
      }
      if (m.tier === 'easy') {
        return ePack([
          ['공통분모 찾기', '두 분모 ' + p.d1 + '과 ' + p.d2 + '를 모두 나눌 수 있는 수(공배수) 중 <b>가장 작은 수</b>를 찾아요.'],
          [p.d1 + '의 배수', (function () { var a = []; for (var i = p.d1; i <= p.lcm; i += p.d1) a.push(i); return a.join(', ') + ' …'; })(), '<span class="sam-chiprow">' + (function () { var a = []; for (var i = p.d1; i <= p.lcm; i += p.d1) a.push('<span class="sam-chip' + (i === p.lcm ? ' on' : '') + '">' + i + '</span>'); return a.join(''); })() + '</span>'],
          [p.d2 + '의 배수', (function () { var a = []; for (var i = p.d2; i <= p.lcm; i += p.d2) a.push(i); return a.join(', ') + ' …'; })(), '<span class="sam-chiprow">' + (function () { var a = []; for (var i = p.d2; i <= p.lcm; i += p.d2) a.push('<span class="sam-chip' + (i === p.lcm ? ' on' : '') + '">' + i + '</span>'); return a.join(''); })() + '</span>'],
          ['가장 작은 공배수', '두 줄 모두에 있는 가장 작은 수 = <b>' + p.lcm + '</b>']
        ], '', '공통분모는 두 분모의 <b>최소공배수</b>로 정하면 가장 작고 계산하기 쉬워요.', '두 분모를 그냥 곱하면 공배수는 맞지만 가장 작은 수가 아니에요!', p.lcm);
      }
      if (m.tier === 'hard') {
        return ePack([
          ['최대공약수 구하기', p.n + '과 ' + p.d + '를 모두 나눌 수 있는 수 중 가장 큰 수 = <b>' + p.g + '</b>'],
          ['분자·분모를 ÷ ' + p.g, p.n + ' ÷ ' + p.g + ' = ' + p.rn + ', ' + p.d + ' ÷ ' + p.g + ' = ' + p.rd],
          ['기약분수', '<b>' + fracHTML(p.rn, p.rd, 'sm') + '</b> — 더 이상 약분되지 않아요!']
        ], '', '약분은 분자·분모를 최대공약수로 <b>나누는</b> 거예요. 한 번에 최대공약수로 나누면 끝!', '약분은 빼기가 아니라 나누기! 그리고 더 약분되지 않을 때까지 해요.', fShow(p.rn, p.rd));
      }
      if (m.tier === 'deep') {
        return ePack([
          ['공통분모 구하기', p.d1 + '과 ' + p.d2 + '의 최소공배수 = <b>' + p.L + '</b>'],
          ['통분하기', fracHTML(p.n1, p.d1, 'sm') + ' = ' + fracHTML(p.x1, p.L, 'sm') + ', ' + fracHTML(p.n2, p.d2, 'sm') + ' = ' + fracHTML(p.x2, p.L, 'sm')],
          ['분자 비교', p.x1 + (p.x1 > p.x2 ? ' > ' : ' < ') + p.x2 + ' → 더 큰 분수는 <b>' + fracHTML(p.bigN, p.bigD, 'sm') + '</b>']
        ], '', '분모가 다르면 <b>통분</b>해서 분모를 같게 만든 뒤 분자로 크기를 비교해요.', '분모가 크다고 분수가 큰 게 아니에요! 통분한 뒤 분자로 비교해요.', fShow(p.bigN, p.bigD));
      }
      return ePack([
        ['무엇의 배수인지 찾기', '조각 수를 같게 맞추려면 ' + p.a + '와 ' + p.b + ' <b>모두의 배수</b>(공배수)가 되어야 해요.'],
        [p.a + '의 배수 / ' + p.b + '의 배수', '공통인 수 중 가장 작은 수 = 최소공배수 <b>' + p.lcm + '</b>', '<span class="sam-chiprow">' + (function () { var a = []; for (var i = p.a; i <= p.lcm; i += p.a) a.push('<span class="sam-chip' + (i === p.lcm ? ' on' : '') + '">' + i + '</span>'); return a.join(''); })() + '</span>']
      ], '', '조각 크기를 같게 = 조각 수를 공배수로 맞추기! 가장 적은 수는 최소공배수예요.', p.gcd + '는 두 수를 나눌 수 있는 최대공약수예요. 조각 수를 맞추는 것은 공배수!', p.lcm + '조각');
    },

    /* 6. 속력/시간 + 단위 변환 + 비례식 */
    am_speed: function (q, m) {
      var p = m.params;
      if (m.tier === 'easy') {
        return ePack([
          ['거리 = 속력 × 시간', '1시간에 ' + p.v + ' km씩 ' + p.t + '시간 → ' + p.v + ' × ' + p.t + ' = <b>' + fmtNum(p.ans) + ' km</b>'],
          ['그림으로', '', eBarRow(String(p.t) + '시간', (function () { var a = []; for (var i = 0; i < p.t; i++) a.push({ w: 1, cls: 'on', lab: p.v + ' km' }); return a; })())]
        ], '', '시속 ' + p.v + ' km는 1시간에 ' + p.v + ' km를 가는 속력이에요. ' + p.t + '시간이면 ' + p.t + '배!', '속력과 시간을 더하지 말고 곱해요!', fmtNum(p.ans) + ' km');
      }
      if (m.tier === 'hard') {
        return ePack([
          ['거리(m) 구하기', '분속 ' + p.v + ' m × ' + p.t + '분 = <b>' + comma(p.meters) + ' m</b>'],
          ['m → km 바꾸기', '1 km = 1,000 m → ' + comma(p.meters) + ' ÷ 1,000 = <b>' + fmtNum(p.km) + ' km</b>']
        ], '', '먼저 (속력 × 시간)으로 m를 구하고, 1,000으로 나눠 km로 바꿔요.', '물어본 단위가 km인지 m인지 꼭 확인해요!', fmtNum(p.km) + ' km');
      }
      if (m.tier === 'deep') {
        return ePack([
          ['걸려야 하는 시간', '목표 시간은 <b>' + fmtNum(p.t2) + '시간</b>이에요. (원래 ' + p.t1 + '시간보다 짧아요)'],
          ['속력 = 거리 ÷ 시간', p.dist + ' ÷ ' + fmtNum(p.t2) + ' = <b>' + fmtNum(p.v2) + ' km</b>'],
          ['확인', '시속 ' + fmtNum(p.v2) + ' km × ' + fmtNum(p.t2) + '시간 = ' + p.dist + ' km!']
        ], '', '시간이 줄면 속력은 빨라져야 해요. 속력 = 거리 ÷ 걸린 시간!', '원래 속력을 그대로 쓰면 안 돼요. 목표 시간으로 다시 나눠요.', fmtNum(p.v2) + ' km');
      }
      return ePack([
        ['1시간에 가는 거리', p.d1 + ' ÷ ' + p.t1 + ' = <b>' + fmtNum(p.unit) + ' km</b>'],
        [p.t2 + '시간 동안 거리', fmtNum(p.unit) + ' × ' + p.t2 + ' = <b>' + fmtNum(p.ans) + ' km</b>', eBarRow(p.t2 + '시간', (function () { var a = []; for (var i = 0; i < p.t2; i++) a.push({ w: 1, cls: i === 0 ? 'on2' : 'on', lab: fmtNum(p.unit) + ' km' }); return a; })())]
      ], '', '비례식 ' + p.t1 + '시간 : ' + p.d1 + ' km = ' + p.t2 + '시간 : □ km → 1시간 거리를 먼저 구해요.', '거리와 시간을 곱하면 안 돼요! 1시간당 거리부터 구해요.', fmtNum(p.ans) + ' km');
    },

    /* 7. 겉넓이/전개도 + 비례식 */
    am_surface: function (q, m) {
      var p = m.params;
      if (p.kind === 'cube') {
        return ePack([
          ['한 면의 넓이', p.a + ' × ' + p.a + ' = <b>' + p.area1 + ' cm²</b>'],
          ['정육면체는 똑같은 면 6개', p.area1 + ' × 6 = <b>' + p.ans + ' cm²</b>', '<span class="sam-chiprow"><span class="sam-chip">면 1</span><span class="sam-chip">면 2</span><span class="sam-chip">면 3</span><span class="sam-chip">면 4</span><span class="sam-chip">면 5</span><span class="sam-chip">면 6</span></span>']
        ], '', '겉넓이 = 겉을 감싼 모든 면의 넓이의 합! 정육면체는 한 면의 넓이 × 6이에요.', '한 면의 넓이만 구하면 절반도 안 돼요. 면 6개를 모두 더해요!', fmtNum(p.ans) + ' cm²');
      }
      if (p.kind === 'box') {
        return ePack([
          ['서로 다른 세 면의 넓이', '가로×세로 ' + p.a + '×' + p.b + ' = ' + p.ab + ' / 가로×높이 ' + p.a + '×' + p.c + ' = ' + p.ac + ' / 세로×높이 ' + p.b + '×' + p.c + ' = ' + p.bc],
          ['세 면의 합', p.ab + ' + ' + p.ac + ' + ' + p.bc + ' = <b>' + p.half + ' cm²</b>'],
          ['마주 보는 면이 2개씩', p.half + ' × 2 = <b>' + p.ans + ' cm²</b>']
        ], '', '직육면체는 서로 다른 세 면이 2개씩 마주 보고 있어요. 그래서 세 면의 합 × 2!', '× 2를 빼먹으면 절반만 구한 거예요!', fmtNum(p.ans) + ' cm²');
      }
      if (p.kind === 'ratio') {
        return ePack([
          ['상자 1개에 드는 색종이', comma(p.t1) + ' ÷ ' + p.n1 + ' = <b>' + comma(p.per) + ' cm²</b>', '<span class="sam-cap">한 모서리 ' + p.a + ' cm → 한 상자 겉넓이 = ' + p.a + '×' + p.a + '×6 = ' + comma(p.per) + ' cm²</span>'],
          ['상자 ' + p.n2 + '개에 드는 색종이', comma(p.per) + ' × ' + p.n2 + ' = <b>' + fmtNum(p.ans) + ' cm²</b>']
        ], '', '상자 수와 색종이 양은 비례해요. 먼저 1개 양을 나눗셈으로 구한 뒤 곱해요.', '상자 수와 색종이 양을 둘 다 곱하면 안 돼요! 1개 양을 먼저 구해요.', fmtNum(p.ans) + ' cm²');
      }
      return ePack([
        ['상자 1개의 겉넓이', '한 모서리 ' + p.a + ' cm → ' + p.a + ' × ' + p.a + ' × 6 = <b>' + comma(p.per) + ' cm²</b>'],
        ['상자 ' + p.n + '개', comma(p.per) + ' × ' + p.n + ' = <b>' + fmtNum(p.ans) + ' cm²</b>']
      ], '', '정육면체 겉넓이는 한 면의 넓이 × 6. 상자가 ' + p.n + '개면 그만큼 곱해요.', '부피(한 모서리×한 모서리×한 모서리)와 겉넓이를 바꾸지 않도록 조심해요!', fmtNum(p.ans) + ' cm²');
    },

    /* 8. 확률/가능성 + 백분율 + 스트라이크(존 안)/볼(존 밖) */
    am_prob: function (q, m) {
      var p = m.params;
      if (p.kind === 'bag') {
        return ePack([
          ['전체 공의 수', '빨간 공 ' + p.r + ' + 파란 공 ' + p.b + ' = <b>' + p.tot + '개</b>'],
          ['파란 공이 나올 가능성', p.b + ' ÷ ' + p.tot + ' = ' + fmtDec(p.b / p.tot)],
          ['백분율로', fmtDec(p.b / p.tot) + ' × 100 = <b>' + fmtNum(p.pct) + '%</b>', '<div class="sam-eqrow"><span class="sam-eblab">' + p.tot + '개</span>' + eGrid100(p.pct, 'on') + '</div>']
        ], '', '가능성은 (어떤 일이 일어나는 경우) ÷ (모든 경우)예요. 전체 ' + p.tot + '개 중 파란 공 ' + p.b + '개!', '기준은 빨간 공이 아니라 <b>전체 공</b>이에요.', fmtNum(p.pct) + '%');
      }
      if (p.kind === 'strike') {
        return ePack([
          ['스트라이크율 구하기', '스트라이크(존 안) ' + p.s + '개 ÷ 전체 ' + p.n + '구 = ' + fmtDec(p.s / p.n)],
          ['백분율로', fmtDec(p.s / p.n) + ' × 100 = <b>' + fmtNum(p.pct) + '%</b>', '<div class="sam-eqrow"><span class="sam-eblab">' + p.n + '구</span>' + eGrid100(p.pct, 'on') + '</div>']
        ], '', '스트라이크율 = 스트라이크(존 안에 들어간 공) ÷ 전체 투구 수 × 100이에요.', '개수 ' + p.s + '개를 그대로 %로 쓰면 안 돼요. 전체 ' + p.n + '구로 나눠요!', fmtNum(p.pct) + '%');
      }
      if (p.kind === 'target') {
        return ePack([
          ['목표로 하는 전체 스트라이크 수', '더 던진 뒤 전체 ' + (p.n + p.add) + '구의 ' + p.p2 + '% = ' + (p.n + p.add) + ' × ' + p.p2 + '/100 = <b>' + fmtNum(p.needTotal) + '개</b>'],
          ['남은 몫 구하기', '목표 ' + fmtNum(p.needTotal) + '개 − 지금까지 ' + p.s + '개 = <b>' + fmtNum(p.need) + '개</b>']
        ], '', '먼저 "앞으로 전체 몇 구가 되고, 그중 몇 개가 스트라이크여야 하는지"를 구해요. 그다음 이미 던진 것을 빼요.', '지금까지 던진 스트라이크 수나 남은 공의 수를 그대로 답으로 쓰면 안 돼요!', fmtNum(p.need) + '개');
      }
      return ePack([
        [p.pct + '%를 분수로', p.pct + '% = ' + p.pct + '/100 = ' + fmtDec(p.pct / 100)],
        ['전체 ' + p.total + '명의 ' + p.pct + '%', p.total + ' × ' + p.pct + '/100 = <b>' + fmtNum(p.count) + '명</b>', '<div class="sam-eqrow"><span class="sam-eblab">' + p.total + '명</span>' + eGrid100(p.pct, 'on') + '</div>']
      ], '', '%는 "100칸 중 몇 칸"이라는 뜻이에요. 전체에 ' + p.pct + '/100을 곱하면 실제 수가 나와요.', p.pct + '%를 ' + p.pct + '명으로 착각하면 안 돼요!', fmtNum(p.count) + '명');
    },

    /* 9. 혼합계산 + 올림·버림·반올림 */
    am_round: function (q, m) {
      var p = m.params;
      var opWhy = p.op === '올림' ? '구하는 자리 아래에 수가 있으면 무조건 올려요(↑).' : p.op === '버림' ? '구하는 자리 아래를 무조건 버려요(↓).' : '바로 아래 자리 숫자가 5 이상이면 올리고(↑), 4 이하이면 버려요(↓).';
      if (p.kind === 'one') {
        return ePack([
          ['구하는 자리 찾기', '구하는 자리 = <b>' + roundPlaceName(p.place) + '</b>'],
          [p.op + ' 규칙', opWhy],
          ['결과', comma(p.n) + ' → ' + p.op + ' → <b>' + comma(p.ans) + '</b>']
        ], '', p.op + '은 ' + opWhy, '올림·버림·반올림을 서로 바꿔 쓰지 않도록 구하는 자리와 방법을 먼저 확인해요.', comma(p.ans));
      }
      if (p.kind === 'mix') {
        return ePack([
          ['먼저 식을 계산', p.expr + ' = <b>' + comma(p.val) + '</b>'],
          ['그 결과를 백의 자리까지 ' + p.op, '십의 자리 숫자를 보고 ' + p.op + ' → <b>' + comma(p.ans) + '</b>', '<span class="sam-chiprow"><span class="sam-chip">' + comma(p.val) + '</span><span class="sam-chip">→</span><span class="sam-chip on">' + comma(p.ans) + '</span></span>']
        ], '', '혼합계산을 먼저 정확히 끝낸 뒤, 그 결과를 어림해요.', '계산하기 전에 어림하거나 다른 자리(십·천의 자리)까지 어림하지 않도록 조심해요!', comma(p.ans));
      }
      if (p.kind === 'range') {
        var rule = p.op === '반올림' ? '기준 − 절반 이상 ~ 기준 + 절반 미만' : p.op === '올림' ? '기준 − 한 단위 초과 ~ 기준 이하' : '기준 이상 ~ 기준 + 한 단위 미만';
        return ePack([
          [p.op + '의 범위 규칙', '구하는 자리 한 단위 = ' + comma(p.p) + ' → ' + rule],
          ['숫자 넣기', '기준 ' + comma(p.T) + ', 한 단위 ' + comma(p.p) + ' → <b>' + p.ansTxt + '</b>']
        ], '', p.op + '한 결과가 ' + comma(p.T) + '이 되려면 원래 수가 어느 범위에 있어야 하는지 거꾸로 생각해요.', '범위의 끝(이상/초과, 이하/미만)을 헷갈리지 않게 꼭 구분해요!', p.ansTxt);
      }
      return ePack([
        ['먼저 합계 구하기', comma(p.a) + ' + ' + comma(p.b) + ' = <b>' + comma(p.sum) + '</b>'],
        ['백의 자리까지 ' + p.op, opWhy + ' → <b>' + comma(p.ans) + '</b>']
      ], '', '두 수를 정확히 더한 뒤, 합계를 백의 자리까지 ' + p.op + '해요.', '실제 합계를 그대로 쓰거나 다른 방법으로 어림하지 않도록 해요!', comma(p.ans));
    },

    /* 10. 쌓기나무 + 백분율 */
    am_cube: function (q, m) {
      var p = m.params;
      if (p.kind === 'total') {
        return ePack([
          ['표의 숫자를 모두 더하기', p.H[0][0] + ' + ' + p.H[0][1] + ' + ' + p.H[1][0] + ' + ' + p.H[1][1] + ' = <b>' + p.tot + '개</b>', eStackRow('앞줄', p.H[0]) + eStackRow('뒷줄', p.H[1])]
        ], '', '표의 숫자는 그 자리에 쌓은 쌓기나무의 높이예요. 모든 자리의 높이를 더하면 전체 개수!', '가장 높은 층을 네 자리 모두에 쌓았다고 생각하면 안 돼요. 자리마다 높이가 달라요.', p.tot + '개');
      }
      if (p.kind === 'front') {
        return ePack([
          ['왼쪽 세로줄 가장 높은 층', '앞줄 ' + p.H[0][0] + ', 뒷줄 ' + p.H[1][0] + ' → 더 높은 쪽 = <b>' + p.front[0] + '층</b>'],
          ['오른쪽 세로줄 가장 높은 층', '앞줄 ' + p.H[0][1] + ', 뒷줄 ' + p.H[1][1] + ' → 더 높은 쪽 = <b>' + p.front[1] + '층</b>'],
          ['앞에서 본 모양의 칸 수', p.front[0] + ' + ' + p.front[1] + ' = <b>' + p.ans + '칸</b>']
        ], '', '앞에서 보면 세로줄마다 가장 높은 층만 보여요. 그래서 앞·뒤 중 큰 수를 골라 더해요.', '쌓기나무 전체 개수를 세면 뒤에 가려진 것까지 세게 돼요!', p.ans + '칸');
      }
      if (p.kind === 'fill') {
        return ePack([
          ['3층으로 꽉 채웠을 때 전체', '3층 × 4자리 = <b>' + p.target + '개</b>'],
          ['지금 쌓여 있는 개수', '표의 숫자를 모두 더하면 <b>' + p.tot + '개</b>'],
          ['더 필요한 개수', p.target + ' − ' + p.tot + ' = <b>' + p.need + '개</b>']
        ], '', '"더 필요한 개수" = 꽉 채운 전체 개수 − 지금 있는 개수예요.', '3층 전체 개수(' + p.target + ')를 그대로 답으로 쓰면 안 돼요. 지금 있는 만큼 빼요!', p.need + '개');
      }
      return ePack([
        ['1층에만 있는 쌓기나무', '전체 ' + p.total + '개 − 2층 이상 ' + p.up + '개 = <b>' + p.only1 + '개</b>'],
        ['전체에 대한 백분율', p.only1 + ' ÷ ' + p.total + ' × 100 = <b>' + fmtNum(p.pct) + '%</b>', '<div class="sam-eqrow"><span class="sam-eblab">' + p.total + '개</span>' + eGrid100(p.pct, 'on') + '</div>']
      ], '', '먼저 1층에만 있는 개수를 구하고, 전체에 대한 비율로 바꿔요.', '2층 이상의 비율이나 개수를 그대로 %로 쓰지 않도록 조심해요!', fmtNum(p.pct) + '%');
    },

    /* 11. 비례식 + 분수 곱셈 */
    am_scale: function (q, m) {
      var p = m.params;
      if (p.kind === 'story') {
        return ePack([
          ['1장에 드는 색종이', fracHTML(p.per[0], p.per[1], 'sm') + '장'],
          [p.n + '장을 만들면 × ' + p.n, fracHTML(p.per[0], p.per[1], 'sm') + ' × ' + p.n + ' = ' + fracHTML(p.per[0] * p.n, p.per[1], 'sm') + ' = <b>' + fShow(p.rn, p.rd) + '장</b>', (function () { var a = []; for (var i = 0; i < p.n; i++) a.push({ w: 1, cls: i === 0 ? 'on2' : 'on', lab: fracTxtOf(p.per[0], p.per[1]) }); return eBarRow(p.n + '장', a); })()]
        ], '', '한 장에 드는 양이 ' + p.per[0] + '/' + p.per[1] + '장씩 ' + p.n + '번! 분자에 ' + p.n + '을 곱해요.', '한 장 양에서 멈추지 말고 ' + p.n + '을 곱해요!', fShow(p.rn, p.rd) + '장');
      }
      var amtTxt = fShow(p.an, p.ad), k = fmtDec(p.to / p.s);
      return ePack([
        ['인분이 몇 배인지', p.s + '인분 → ' + p.to + '인분 = <b>' + k + '배</b> (× ' + p.to + '/' + p.s + ')'],
        ['우유 양도 ' + k + '배', amtTxt + ' × ' + p.to + '/' + p.s + ' = ' + fracHTML(p.an * p.to, p.ad * p.s, 'sm') + ' = <b>' + fShow(p.rn, p.rd) + '컵</b>']
      ], '', '인분이 ' + k + '배가 되면 우유도 ' + k + '배! 분수끼리 곱할 때는 분자×분자, 분모×분모예요.', '인분이 늘었는데 양을 그대로 두거나 나누면 안 돼요!', fShow(p.rn, p.rd) + '컵');
    },

    /* 12. 평균 + 자료 총정리 */
    am_avg: function (q, m) {
      var p = m.params;
      if (p.kind === 'mean') {
        return ePack([
          ['모두 더하기', p.vals.join(' + ') + ' = <b>' + p.sum + '</b>', eBarRow('경기별', p.vals.map(function (v) { return { w: Math.max(1, v), cls: 'on', lab: v }; }))],
          ['개수로 나누기', p.sum + ' ÷ ' + p.n + ' = <b>' + fmtNum(p.ans) + '</b>']
        ], '', '평균 = (모두 더한 값) ÷ (자료의 개수)예요.', '합만 구하고 나누지 않거나, 개수를 잘못 세면 안 돼요!', fmtNum(p.ans) + '개');
      }
      if (p.kind === 'missing') {
        return ePack([
          ['전체 합 구하기', '평균 ' + p.avg + ' × ' + p.n + '경기 = <b>' + p.total + '개</b>'],
          ['이미 나온 경기 합', p.vals.join(' + ') + ' = <b>' + p.sumV + '개</b>'],
          ['나머지 한 경기', p.total + ' − ' + p.sumV + ' = <b>' + p.missing + '개</b>']
        ], '', '평균 × 개수 = 전체 합! 전체 합에서 이미 나온 값들을 빼면 빠진 값이 나와요.', '평균을 그대로 답으로 쓰면 안 돼요. 전체 합을 먼저 구해요!', p.missing + '개');
      }
      if (p.kind === 'added') {
        return ePack([
          ['원래 수 ' + p.n + '개의 합', p.avg + ' × ' + p.n + ' = <b>' + p.oldSum + '</b>'],
          ['수 하나를 더한 새 합', p.avg2 + ' × ' + (p.n + 1) + ' = <b>' + p.newSum + '</b>'],
          ['더한 수', p.newSum + ' − ' + p.oldSum + ' = <b>' + p.added + '</b>']
        ], '', '수를 하나 더하면 개수도 하나 늘어요! 새 전체 합 − 원래 전체 합 = 더한 수.', '개수가 ' + p.n + '개에서 ' + (p.n + 1) + '개로 늘어난 것을 잊지 않아요!', p.added);
      }
      return ePack([
        ['모두 더하기', p.vals.map(comma).join(' + ') + ' = <b>' + comma(p.sum) + '명</b>'],
        ['날짜 수로 나누기', comma(p.sum) + ' ÷ ' + p.n + ' = <b>' + fmtNum(p.ans) + '명</b>']
      ], '', '평균 = 전체 합 ÷ 날짜 수. 관중 수가 큰 수여도 방법은 같아요!', '가장 많은 날의 관중 수를 답으로 쓰면 안 돼요. 나눗셈까지 해요!', fmtNum(p.ans) + '명');
    }
  };

  /* ============================================================
     종합문제(all-mix) 개념 카드 — 18장 (6영역 × 3장)
     유형 판별 가이드 · 총정리 · 복합 문제 전략
     ============================================================ */
  function samSplit(l, r) { return '<div class="sam-split"><div class="sam-split-l">' + l + '</div><div class="sam-split-r">' + r + '</div></div>'; }
  function samStep(n, text) { return '<div class="sam-step"><span class="k">' + n + '</span>' + text + '</div>'; }
  function samBtnRow(id, st, max) {
    return '<div class="sam-btnrow">' +
      '<button type="button" class="sam-btn" data-sam-prev="' + id + '"' + (st === 0 ? ' disabled' : '') + '>◀ 이전</button>' +
      '<button type="button" class="sam-btn pri" data-sam-next="' + id + '"' + (st >= max ? ' disabled' : '') + '>다음 단계 ▶</button></div>';
  }
  function makeStepCard(def) {
    return {
      id: def.id,
      render: function (root) {
        if (SAM.sb[def.id] == null) SAM.sb[def.id] = 0;
        function paint() {
          var st = SAM.sb[def.id]; if (st >= def.steps.length) st = SAM.sb[def.id] = 0;
          var s = def.steps[st];
          var right = '<div class="sam-steps">' + s.body + '</div>' + (s.note || '') + samBtnRow(def.id, st, def.steps.length - 1);
          root.innerHTML = '<div class="cc-title"><span class="badge">' + def.badge + '</span> ' + def.title + '</div>' + samSplit(s.left, right);
          root.querySelectorAll('[data-sam-prev]').forEach(function (b) { b.addEventListener('click', function () { if (SAM.sb[def.id] > 0) { SAM.sb[def.id]--; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
          root.querySelectorAll('[data-sam-next]').forEach(function (b) { b.addEventListener('click', function () { if (SAM.sb[def.id] < def.steps.length - 1) { SAM.sb[def.id]++; try { SFX.swoosh(); } catch (e) {} paint(); } }); });
        }
        paint();
      }
    };
  }
  function vizBox(inner) { return '<div class="viz-box sam-viz">' + inner + '</div>'; }

  /* ---------- 1영역 : 수와 연산 믹스 ---------- */
  var CARD_Z1C1 = makeStepCard({
    id: 'z1-c1', badge: '종합 1영역 개념 ①', title: '문장 속 단서로 개념 찾기 — 판별 가이드',
    steps: [
      {
        left: vizBox('<div class="sam-chiprow"><span class="sam-chip on">( )가 있어요</span><span class="sam-chip on">남김없이 똑같이</span><span class="sam-chip on">가장 작은 공통</span><span class="sam-chip on">올림·버림·반올림</span><span class="sam-chip on">몇 % · 할인</span></div><div class="sam-cap">문장 속 단서 단어를 먼저 동그라미!</div>'),
        body: samStep('①', '식에 <b>( )</b>가 있거나 <b>+ − × ÷</b>가 섞여 있다 → <b>5-1 1단원 · 혼합 계산</b>') +
          samStep('②', '"<b>남김없이</b> 똑같이 나누면" → <b>5-1 2단원 · 최대공약수</b>') +
          samStep('③', '"<b>가장 작은</b> 공통" → <b>5-1 2단원 · 최소공배수</b>') +
          samStep('④', '"<b>올림·버림·반올림</b>" → <b>5-2 1단원 · 수의 범위와 어림</b>') +
          samStep('⑤', '"몇 <b>%</b> · <b>할인</b> · 몇 배" → <b>6-1 4단원 · 비와 비율</b>'),
        note: '<div class="sam-why">💡 단서 단어를 찾으면 어떤 개념으로 풀지 1초 만에 보여요!</div>'
      },
      {
        left: vizBox('<div class="sam-eqrow"><span class="sam-eblab">24, 18</span>' + eBar([{ w: 4, cls: 'on', lab: '6' }, { w: 3, cls: 'on2', lab: '6' }, { w: 3, cls: 'on', lab: '6' }]) + '</div><div class="sam-cap">최대공약수 6 → 24와 18을 6씩 똑같이 나눌 수 있어요</div>'),
        body: samStep('①', '"24와 18을 <b>남김없이 똑같이</b> 나누려면?" → 두 수를 모두 나눌 수 있는 가장 큰 수 = <b>최대공약수 6</b>') +
          samStep('②', '"두 케이크 조각 수를 <b>같게</b> 맞추려면?" → 두 수의 공배수 중 가장 작은 수 = <b>최소공배수</b>') +
          samStep('③', '"18800원을 <b>올림</b>해서 백 원까지?" → 수의 범위와 어림(5-2 1단원)'),
        note: '<div class="sam-warn">🚨 "나누면"이면 약수(최대공약수), "맞추면·같게"면 배수(최소공배수)!</div>'
      },
      {
        left: vizBox('<div class="sam-chiprow"><span class="sam-chip best">나누면 → 약수</span><span class="sam-chip on2">같게 → 배수</span><span class="sam-chip">어림 → 올·버·반</span></div><div class="sam-cap">단서 3종 세트만 기억해요</div>'),
        body: samStep('①', '<b>나누면 · 남김없이 · 똑같이</b> → 최대공약수') +
          samStep('②', '<b>같게 · 함께 · 가장 적게</b> → 최소공배수') +
          samStep('③', '<b>어림 · 올림 · 버림 · 반올림</b> → 구하는 자리 확인!') +
          samStep('④', '모르는 낱말은 <b>📖 단어 비밀해독집</b>에서 확인!'),
        note: '<div class="sam-key">✔ 문제를 읽고 밑줄만 그어도 어떤 단원 문제인지 절반은 푼 거예요!</div>'
      }
    ]
  });

  var CARD_Z1C2 = makeStepCard({
    id: 'z1-c2', badge: '종합 1영역 개념 ②', title: '혼합계산 순서 + 약수·배수 한눈에',
    steps: [
      {
        left: vizBox('<div class="sam-eq" style="font-size:17px">18 + 3 × 4</div><div class="sam-chiprow"><span class="sam-chip">① 괄호</span><span class="sam-chip on2">② × ÷</span><span class="sam-chip on">③ + −</span></div><div class="sam-eq" style="font-size:17px">18 + 12 = <b>30</b></div>'),
        body: samStep('①', '<b>괄호</b>가 있으면 괄호 안부터!') +
          samStep('②', '<b>곱셈·나눗셈</b>을 덧셈·뺄셈보다 먼저!') +
          samStep('③', '같은 순위는 <b>왼쪽부터 차례대로</b>!') +
          samStep('④', '18 + 3 × 4에서 18 + 3을 먼저 하면 21 × 4 = 84로 틀려요!'),
        note: '<div class="sam-warn">🚨 앞에서부터 그냥 계산하면 함정에 빠져요!</div>'
      },
      {
        left: vizBox('<div class="sam-eqrow"><span class="sam-eblab">12의 약수</span><span class="sam-chiprow"><span class="sam-chip on">1</span><span class="sam-chip on">2</span><span class="sam-chip on">3</span><span class="sam-chip on">4</span><span class="sam-chip on">6</span><span class="sam-chip on">12</span></span></div><div class="sam-eqrow"><span class="sam-eblab">12의 배수</span><span class="sam-chiprow"><span class="sam-chip on2">12</span><span class="sam-chip on2">24</span><span class="sam-chip on2">36</span><span class="sam-chip">…</span></span></div>'),
        body: samStep('①', '<b>약수</b>: 어떤 수를 나누어떨어지게 하는 수 (자기 자신보다 작거나 같아요)') +
          samStep('②', '<b>배수</b>: 어떤 수를 1배·2배·3배… 한 수 (자기 자신보다 크거나 같아요)') +
          samStep('③', '<b>공약수</b> 중 가장 큰 수 = <b>최대공약수</b> / <b>공배수</b> 중 가장 작은 수 = <b>최소공배수</b>'),
        note: '<div class="sam-why">💡 "약수는 최대, 배수는 최소" — 헷갈리기 쉬운 짝이에요!</div>'
      },
      {
        left: vizBox('<div class="sam-eq">24, 18</div><div class="sam-chiprow"><span class="sam-chip on">2 ) 24 18</span></div><div class="sam-chiprow"><span class="sam-chip on">3 ) 12 9</span></div><div class="sam-chiprow"><span class="sam-chip best">4 3 → 더 이상 못 나눠요</span></div><div class="sam-eq" style="font-size:16px">최대공약수 2×3=<b>6</b> · 최소공배수 6×4×3=<b>72</b></div>'),
        body: samStep('①', '두 수를 <b>공약수</b>로 계속 나눠요 (짧은 나눗셈)') +
          samStep('②', '나눈 수를 모두 곱하면 <b>최대공약수</b>') +
          samStep('③', '나눈 수 × 마지막 몫 두 개 = <b>최소공배수</b>'),
        note: '<div class="sam-key">✔ 한 번에 안 나눠져도 괜찮아요. 2로 나누고 3으로 나눠도 결과는 같아요!</div>'
      }
    ]
  });

  var CARD_Z1C3 = makeStepCard({
    id: 'z1-c3', badge: '종합 1영역 개념 ③', title: '올림·버림·반올림 한눈에',
    steps: [
      {
        left: vizBox('<div class="sam-chiprow"><span class="sam-chip on">올림 ↑</span><span class="sam-chip on2">버림 ↓</span><span class="sam-chip on3">반올림 5↑ 4↓</span></div><div class="sam-cap">구하는 자리 <b>바로 아래 자리</b>만 봐요!</div>'),
        body: samStep('①', '<b>올림</b>: 구하는 자리 아래에 수가 있으면 무조건 <b>올려요 ↑</b>') +
          samStep('②', '<b>버림</b>: 구하는 자리 아래를 무조건 <b>버려요 ↓</b>') +
          samStep('③', '<b>반올림</b>: 바로 아래 숫자가 <b>5 이상 ↑, 4 이하 ↓</b>'),
        note: '<div class="sam-warn">🚨 자리 이름을 먼저 확인! 백의 자리는 오른쪽에서 셋째 자리예요.</div>'
      },
      {
        left: vizBox('<div class="sam-eq" style="font-size:18px">3,428 → 백의 자리까지</div><table class="sam-tbl"><tr><th>방법</th><th>결과</th></tr><tr><td>올림</td><td>3,500</td></tr><tr><td>버림</td><td>3,400</td></tr><tr><td>반올림</td><td>3,400 (십의 자리 2)</td></tr></table>'),
        body: samStep('①', '백의 자리 숫자 = <b>4</b>, 바로 아래 십의 자리 숫자 = <b>2</b>') +
          samStep('②', '올림: 아래 수가 있으니 ↑ → <b>3,500</b>') +
          samStep('③', '버림: 아래를 버림 → <b>3,400</b>') +
          samStep('④', '반올림: 2는 4 이하 → ↓ → <b>3,400</b>'),
        note: '<div class="sam-why">💡 반올림 결과는 올림 또는 버림 결과와 같아져요. 그게 정상!</div>'
      },
      {
        left: vizBox('<div class="sam-eq" style="font-size:16px">반올림 → 3,700</div><div class="sam-eqrow"><span class="sam-eblab">범위</span>' + eBar([{ w: 35, cls: 'on', lab: '3,650~3,750' }, { w: 65, cls: 'dim', lab: '' }]) + '</div><div class="sam-cap">3,650 이상 3,750 미만</div>'),
        body: samStep('①', '<b>반올림</b>으로 3,700 → 3,650 이상 3,750 미만') +
          samStep('②', '<b>올림</b>으로 3,700 → 3,600 초과 3,700 이하') +
          samStep('③', '<b>버림</b>으로 3,700 → 3,700 이상 3,800 미만') +
          samStep('④', '한 단위 = 구하는 자리 값(백의 자리면 100)!'),
        note: '<div class="sam-key">✔ 기준 수에서 벗어날 수 있는 방향이 방법마다 달라요!</div>'
      }
    ]
  });

  /* ---------- 2영역 : 분수·소수 총결산 ---------- */
  var CARD_Z2C1 = makeStepCard({
    id: 'z2-c1', badge: '종합 2영역 개념 ①', title: '분수 곱셈 vs 분수 나눗셈 구분',
    steps: [
      {
        left: vizBox('<div class="sam-eq" style="font-size:17px">' + fracHTML(3, 4, 'sm') + ' <b>×</b> ' + fracHTML(2, 5, 'sm') + '</div><div class="sam-cap">분자×분자, 분모×분모!</div><div class="sam-eq" style="font-size:17px">' + fracHTML(3, 4, 'sm') + ' <b>÷</b> ' + fracHTML(2, 5, 'sm') + '</div><div class="sam-cap">나누는 분수를 뒤집어 <b>곱하기</b>!</div>'),
        body: samStep('①', '<b>곱셈</b>: 분자끼리, 분모끼리 곱해요') +
          samStep('②', '<b>나눗셈</b>: 나누는 분수의 분자·분모를 바꿔(역수) <b>곱해요</b>') +
          samStep('③', '곱하기 전에 <b>약분</b>하면 더 쉬워요!'),
        note: '<div class="sam-warn">🚨 ÷ 표시를 보고도 그냥 곱하면 안 돼요! ÷면 뒤집어서 곱해요.</div>'
      },
      {
        left: vizBox('<div class="sam-eq" style="font-size:16px">' + fracHTML(3, 4, 'sm') + ' × ' + fracHTML(2, 5, 'sm') + ' = ' + fracHTML(6, 20, 'sm') + ' = <b>' + fracHTML(3, 10, 'sm') + '</b></div><div class="sam-eq" style="font-size:16px">' + fracHTML(3, 4, 'sm') + ' ÷ ' + fracHTML(2, 5, 'sm') + ' = ' + fracHTML(3, 4, 'sm') + ' × ' + fracHTML(5, 2, 'sm') + ' = <b>' + fracHTML(15, 8, 'sm') + '</b></div>'),
        body: samStep('①', '곱셈: (3×2)/(4×5) = 6/20 → 약분 → <b>3/10</b>') +
          samStep('②', '나눗셈: 3/4 × 5/2 = 15/8 → <b>1 7/8</b> (또는 15/8)') +
          samStep('③', '나눗셈 결과는 곱셈보다 커질 수 있어요!'),
        note: '<div class="sam-why">💡 "÷ 2/5"는 "× 5/2"와 똑같아요. 2/5 조각이 몇 번 들어가는지 세는 거예요.</div>'
      },
      {
        left: vizBox('<div class="sam-chiprow"><span class="sam-chip on">대분수 → 가분수</span><span class="sam-chip on2">역수로 바꾸기</span><span class="sam-chip on3">약분·기약분수</span></div><div class="sam-cap">분수 연산 3단계 준비</div>'),
        body: samStep('①', '<b>대분수</b>는 가분수로 먼저 바꿔요 (자연수×분모+분자)') +
          samStep('②', '나눗셈이면 나누는 분수를 <b>역수</b>로 바꿔요') +
          samStep('③', '마지막에 <b>약분</b>해서 기약분수로! (1/1은 정수로)'),
        note: '<div class="sam-key">✔ 5-2 2단원(분수 곱셈) · 6-1 1단원 · 6-2 1단원(분수 나눗셈)에서 배운 것을 합친 거예요.</div>'
      }
    ]
  });

  var CARD_Z2C2 = makeStepCard({
    id: 'z2-c2', badge: '종합 2영역 개념 ②', title: '소수점 이동 한눈에 총정리',
    steps: [
      {
        left: vizBox('<div class="sam-eq" style="font-size:16px">0.35 <b>× 100</b> = 35</div><div class="sam-eqrow"><span class="sam-eblab">오른쪽</span>' + eBar([{ w: 100, cls: 'on', lab: '소수점 오른쪽으로 2칸 →' }]) + '</div><div class="sam-eq" style="font-size:16px">35 <b>÷ 100</b> = 0.35</div><div class="sam-eqrow"><span class="sam-eblab">왼쪽</span>' + eBar([{ w: 100, cls: 'on2', lab: '← 소수점 왼쪽으로 2칸' }]) + '</div>'),
        body: samStep('①', '소수 × 10·100·1000 → 소수점이 <b>오른쪽</b>으로 1·2·3칸') +
          samStep('②', '소수 ÷ 10·100·1000 → 소수점이 <b>왼쪽</b>으로 1·2·3칸') +
          samStep('③', '모자란 자리는 <b>0</b>을 채워요 (0.35 × 100 = 35)'),
        note: '<div class="sam-warn">🚨 0.35 × 100 = 3.5로 한 칸만 옮기지 않도록 조심!</div>'
      },
      {
        left: vizBox('<div class="sam-eq" style="font-size:16px">3.6 ÷ 1.2</div><div class="sam-chiprow"><span class="sam-chip on">×10 → 36 ÷ 12</span></div><div class="sam-eq" style="font-size:16px">= <b>3</b></div><div class="sam-cap">나누는 수(1.2)를 자연수로 만드는 만큼 두 수 모두 ×10!</div>'),
        body: samStep('①', '<b>나누는 수</b>를 자연수로 만들어요 (1.2 → 12)') +
          samStep('②', '나누어지는 수에도 <b>똑같이</b> × 10 (3.6 → 36)') +
          samStep('③', '36 ÷ 12 = 3 — 몫의 소수점은 옮긴 자리에 맞춰요'),
        note: '<div class="sam-why">💡 자릿수가 다르면 더 많이 옮긴 쪽에 맞춰 두 수를 같은 배로 키워요. (6-1 3단원 · 6-2 2단원)</div>'
      },
      {
        left: vizBox('<div class="sam-eq" style="font-size:16px">2.5 ÷ 0.6 = 4 ··· <b>0.1</b></div><table class="sam-tbl"><tr><th>검산</th><td>0.6 × 4 + 0.1 = 2.5</td></tr></table><div class="sam-cap">나머지의 소수점은 원래 나누어지는 수 자리에!</div>'),
        body: samStep('①', '나머지를 쓸 때 <b>원래 소수점 자리</b>로 돌려놓아요') +
          samStep('②', '검산: (나누는 수 × 몫) + 나머지 = 나누어지는 수') +
          samStep('③', '몫을 반올림할 때는 구하는 자리 <b>바로 아래 자리</b>만 봐요'),
        note: '<div class="sam-key">✔ 검산까지 하면 소수점 실수를 잡을 수 있어요!</div>'
      }
    ]
  });

  var CARD_Z2C3 = makeStepCard({
    id: 'z2-c3', badge: '종합 2영역 개념 ③', title: '분수 4종 연산 한눈에 (덧·뺄·곱·나눗셈)',
    steps: [
      {
        left: vizBox('<table class="sam-tbl"><tr><th>연산</th><th>먼저 할 일</th></tr><tr><td>덧셈</td><td class="hi">통분 → 분자끼리 더함</td></tr><tr><td>뺄셈</td><td class="hi">통분 → 분자끼리 뺌</td></tr><tr><td>곱셈</td><td class="top">분자×분자, 분모×분모</td></tr><tr><td>나눗셈</td><td class="top">역수로 바꿔 곱함</td></tr></table>'),
        body: samStep('①', '<b>덧셈·뺄셈</b>은 분모가 다르면 <b>통분</b>부터!') +
          samStep('②', '<b>곱셈·나눗셈</b>은 통분 없이 바로 계산해요') +
          samStep('③', '결과는 항상 <b>기약분수</b>로!'),
        note: '<div class="sam-warn">🚨 덧셈에서 분자·분자를, 분모·분모를 그냥 더하면 안 돼요!</div>'
      },
      {
        left: vizBox('<div class="sam-eq" style="font-size:16px">' + fracHTML(1, 2, 'sm') + ' + ' + fracHTML(1, 3, 'sm') + ' = ' + fracHTML(3, 6, 'sm') + ' + ' + fracHTML(2, 6, 'sm') + ' = <b>' + fracHTML(5, 6, 'sm') + '</b></div><div class="sam-eqrow"><span class="sam-eblab">통분</span>' + eBar([{ w: 3, cls: 'on' }, { w: 3, cls: 'dim' }, { w: 2, cls: 'on2' }, { w: 4, cls: 'dim' }]) + '</div>'),
        body: samStep('①', '분모 2와 3의 최소공배수 = <b>6</b>으로 통분') +
          samStep('②', '1/2 = 3/6, 1/3 = 2/6') +
          samStep('③', '3/6 + 2/6 = <b>5/6</b> — 분모는 그대로 두고 분자끼리!'),
        note: '<div class="sam-key">✔ 뺄셈은 통분 후 분자끼리 빼고, 분자가 모자라면 자연수에서 1을 빌려와요.</div>'
      },
      {
        left: vizBox('<div class="sam-eq" style="font-size:16px">' + fracHTML(3, 4, 'sm') + ' × ' + fracHTML(2, 5, 'sm') + ' = <b>' + fracHTML(3, 10, 'sm') + '</b></div><div class="sam-eq" style="font-size:16px">' + fracHTML(3, 4, 'sm') + ' ÷ ' + fracHTML(2, 5, 'sm') + ' = <b>' + fracHTML(15, 8, 'sm') + '</b></div>'),
        body: samStep('①', '곱셈: 6/20을 2로 약분 → <b>3/10</b>') +
          samStep('②', '나눗셈: 3/4 × 5/2 = 15/8 → 기약분수 확인!') +
          samStep('③', '1/1이 나오면 <b>정수</b>로 써요 (예: 6/6 = 1)'),
        note: '<div class="sam-why">💡 약분은 곱하기 전에 해도 되고, 곱한 뒤에 해도 결과는 같아요.</div>'
      }
    ]
  });

  /* ---------- 3영역 : 비·비율·비례식 믹스 ---------- */
  var CARD_Z3C1 = makeStepCard({
    id: 'z3-c1', badge: '종합 3영역 개념 ①', title: '비 vs 비율 vs 비례식 vs 비례배분 비교',
    steps: [
      {
        left: vizBox('<table class="sam-tbl"><tr><th>이름</th><th>뜻</th><th>예</th></tr><tr><td>비</td><td>두 수를 나눈 것</td><td>3 : 5</td></tr><tr><td>비율</td><td>비를 하나의 수로</td><td>3 ÷ 5 = 0.6</td></tr><tr><td>비례식</td><td>두 비가 같음</td><td>3 : 5 = 9 : 15</td></tr><tr><td>비례배분</td><td>비에 따라 나눔</td><td>40을 3 : 5로</td></tr></table>'),
        body: samStep('①', '<b>비</b>는 두 수를 기호(:)로 나타낸 것') +
          samStep('②', '<b>비율</b>은 비를 나눗셈으로 구한 하나의 수') +
          samStep('③', '<b>비례식</b>은 두 비가 같다는 등식') +
          samStep('④', '<b>비례배분</b>은 전체를 비의 수만큼 나눠 갖는 것'),
        note: '<div class="sam-why">💡 "비"는 모양, "비율"은 하나의 숫자, "비례식"은 등식, "비례배분"은 나누기!</div>'
      },
      {
        left: vizBox('<div class="sam-eq" style="font-size:16px">' + fracHTML(3, 5, 'sm') + ' = 0.6 = <b>60%</b></div><div class="sam-eqrow"><span class="sam-eblab">비율</span>' + eBar([{ w: 3, cls: 'on', lab: '전항 3' }, { w: 5, cls: 'dim', lab: '후항 5' }]) + '</div>'),
        body: samStep('①', '비율 = <b>전항 ÷ 후항</b> (3 ÷ 5 = 0.6)') +
          samStep('②', '비율에 <b>× 100</b>을 하면 백분율 (0.6 → 60%)') +
          samStep('③', '기준량(1이 되는 쪽)을 먼저 찾아요!'),
        note: '<div class="sam-warn">🚨 백분율은 반드시 <b>전체(기준량)</b>로 나눠요. 기준량을 바꾸면 틀려요!</div>'
      },
      {
        left: vizBox('<div class="sam-eq" style="font-size:16px">3 : 5 = 9 : 15</div><div class="sam-chiprow"><span class="sam-chip on">외항 3, 15</span><span class="sam-chip on2">내항 5, 9</span></div><div class="sam-eq" style="font-size:16px">3 × 15 = 5 × 9 = <b>45</b></div>'),
        body: samStep('①', '<b>비례식</b>: 두 비가 같다 → 3 : 5 = 9 : 15') +
          samStep('②', '<b>외항의 곱 = 내항의 곱</b>') +
          samStep('③', '<b>비례배분</b>: 전체 ÷ (비의 합)으로 한 칸을 구한 뒤 몫을 곱해요'),
        note: '<div class="sam-key">✔ 비례배분에서 형 몫 = 전체 × (앞 수 ÷ 비의 합)이에요. (6-2 4단원)</div>'
      }
    ]
  });

  var CARD_Z3C2 = makeStepCard({
    id: 'z3-c2', badge: '종합 3영역 개념 ②', title: '백분율·할인·스트라이크율 3단계',
    steps: [
      {
        left: vizBox('<div class="sam-cap">전체를 100칸으로 보면</div>' + eGrid100(20, 'on') + '<div class="sam-eq" style="font-size:16px">20칸 = <b>20%</b></div>'),
        body: samStep('①', '백분율 = <b>비교하는 양 ÷ 기준량 × 100</b>') +
          samStep('②', '기준량(전체)을 항상 100%로 놓아요') +
          samStep('③', '비율 0.2 → 20% 처럼 × 100만 하면 돼요'),
        note: '<div class="sam-why">💡 "전체 = 1 (= 100%)" 원칙! 크기가 다른 전체끼리는 비교할 수 없어요.</div>'
      },
      {
        left: vizBox('<div class="sam-eq" style="font-size:16px">정가 20,000원 · 25% 할인</div><div class="sam-eqrow"><span class="sam-eblab">정가</span>' + eBar([{ w: 25, cls: 'on2', lab: '할인 5,000' }, { w: 75, cls: 'on', lab: '판매가 15,000' }]) + '</div>'),
        body: samStep('①', '<b>할인 금액</b> = 정가 × 할인율 = 20,000 × 25/100 = 5,000원') +
          samStep('②', '<b>판매가</b> = 정가 − 할인 금액 = 20,000 − 5,000 = 15,000원') +
          samStep('③', '<b>거스름돈</b> = 낸 돈 − 판매가') +
          samStep('④', '할인이 두 번이면 <b>할인 후 가격</b>에서 다시 계산!'),
        note: '<div class="sam-warn">🚨 25% 할인은 25원 빼기가 아니에요. 정가의 25/100만큼이에요!</div>'
      },
      {
        left: vizBox('<div class="sam-eq" style="font-size:16px">스트라이크 30개 / 전체 50구</div>' + eGrid100(60, 'on') + '<div class="sam-eq" style="font-size:16px">스트라이크율 = <b>60%</b></div>'),
        body: samStep('①', '<b>스트라이크율</b> = 스트라이크(존 안) ÷ 전체 투구 수 × 100') +
          samStep('②', '볼(존 밖)은 기준이 아니라 나머지예요') +
          samStep('③', '전체 투구 수가 다른 두 투수는 <b>율(%)</b>로 비교해요!'),
        note: '<div class="sam-key">✔ 스트라이크율 60% → 100구 중 60개가 존 안에 들어간 비율!</div>'
      }
    ]
  });

  var CARD_Z3C3 = makeStepCard({
    id: 'z3-c3', badge: '종합 3영역 개념 ③', title: '비례식 푸는 법 — 외항의 곱 = 내항의 곱',
    steps: [
      {
        left: vizBox('<div class="sam-eq" style="font-size:17px">2 : 3 = <b>□</b> : 12</div><div class="sam-chiprow"><span class="sam-chip on">바깥쪽 외항 2, 12</span><span class="sam-chip on2">가운데 내항 3, □</span></div>'),
        body: samStep('①', '네 항을 일정한 순서로 놓고 <b>모르는 항</b>을 □로 표시해요') +
          samStep('②', '<b>외항의 곱 = 내항의 곱</b> → 2 × 12 = 3 × □') +
          samStep('③', '24 ÷ 3 = <b>8</b> → □ = 8'),
        note: '<div class="sam-why">💡 바깥쪽 두 항이 외항, 가운데 두 항이 내항! (6-2 4단원)</div>'
      },
      {
        left: vizBox('<div class="sam-eq" style="font-size:16px">3시간 : 240 km = 5시간 : □ km</div><div class="sam-eqrow"><span class="sam-eblab">검산</span>' + eBar([{ w: 3, cls: 'on', lab: '240 km' }, { w: 2, cls: 'on2', lab: '□ km' }]) + '</div>'),
        body: samStep('①', '두 양의 단위와 순서를 <b>같게</b> 맞춰서 써요') +
          samStep('②', '3 × □ = 240 × 5 = 1,200') +
          samStep('③', '□ = 1,200 ÷ 3 = <b>400 km</b>'),
        note: '<div class="sam-warn">🚨 시간과 거리의 순서를 바꿔 쓰면 비례식이 성립하지 않아요!</div>'
      },
      {
        left: vizBox('<div class="sam-eq" style="font-size:16px">비례배분: 40를 3 : 5로</div><div class="sam-eqrow"><span class="sam-eblab">40</span>' + eBar([{ w: 3, cls: 'on', lab: '15' }, { w: 5, cls: 'on2', lab: '25' }]) + '</div>'),
        body: samStep('①', '비의 합 = 3 + 5 = <b>8칸</b>') +
          samStep('②', '한 칸 = 40 ÷ 8 = <b>5</b>') +
          samStep('③', '3칸 = 15, 5칸 = 25 → 검산: 15 + 25 = 40 ✔'),
        note: '<div class="sam-key">✔ 비례배분 뒤에는 꼭 합이 전체와 같은지 검산해요!</div>'
      }
    ]
  });

  /* ---------- 4영역 : 평면·입체도형 믹스 ---------- */
  var CARD_Z4C1 = makeStepCard({
    id: 'z4-c1', badge: '종합 4영역 개념 ①', title: '둘레 vs 넓이 vs 겉넓이 vs 부피 4종 비교',
    steps: [
      {
        left: vizBox('<table class="sam-tbl"><tr><th>구분</th><th>재는 것</th><th>단위</th></tr><tr><td>둘레</td><td>가장자리 한 바퀴</td><td>cm</td></tr><tr><td>넓이</td><td>안쪽 칸 수</td><td>cm²</td></tr><tr><td>겉넓이</td><td>겉면 전체</td><td>cm²</td></tr><tr><td>부피</td><td>속을 채운 양</td><td>cm³</td></tr></table>'),
        body: samStep('①', '<b>둘레</b>: 가장자리를 한 바퀴 돈 길이 (길이 단위 cm)') +
          samStep('②', '<b>넓이</b>: 안쪽 1 cm² 칸의 수 (cm²)') +
          samStep('③', '<b>겉넓이</b>: 입체의 겉면 전체 (cm²)') +
          samStep('④', '<b>부피</b>: 속을 1 cm³로 채운 개수 (cm³)'),
        note: '<div class="sam-warn">🚨 단위가 cm·cm²·cm³로 다르면 바로 구분! 단위가 답을 알려 줘요.</div>'
      },
      {
        left: vizBox('<div class="sam-eq" style="font-size:16px">가로 4 · 세로 3 · 높이 2 cm</div><table class="sam-tbl"><tr><th>겉넓이</th><td>(4×3 + 4×2 + 3×2)×2 = <b>52 cm²</b></td></tr><tr><th>부피</th><td>4×3×2 = <b>24 cm³</b></td></tr><tr><th>둘레(밑면)</th><td>(4+3)×2 = <b>14 cm</b></td></tr></table>'),
        body: samStep('①', '겉넓이 = <b>서로 다른 세 면의 합 × 2</b>') +
          samStep('②', '부피 = <b>가로 × 세로 × 높이</b>') +
          samStep('③', '둘레는 길이의 합, 넓이는 칸의 수!'),
        note: '<div class="sam-why">💡 같은 도형이라도 무엇을 묻는지에 따라 식이 완전히 달라요.</div>'
      },
      {
        left: vizBox('<div class="sam-chiprow"><span class="sam-chip on">1 m = 100 cm</span><span class="sam-chip on2">1 m² = 10,000 cm²</span><span class="sam-chip on3">1 m³ = 1,000,000 cm³</span></div><div class="sam-cap">넓이는 100×100, 부피는 100×100×100!</div>'),
        body: samStep('①', '<b>길이</b>: 1 m = 100 cm, 1 km = 1,000 m') +
          samStep('②', '<b>넓이</b>: 1 m² = 100 × 100 = 10,000 cm²') +
          samStep('③', '<b>부피</b>: 1 m³ = 100 × 100 × 100 = 1,000,000 cm³'),
        note: '<div class="sam-key">✔ 단위를 바꿀 때는 몇 번 곱하는지(길이 1번, 넓이 2번, 부피 3번) 세어 봐요!</div>'
      }
    ]
  });

  var CARD_Z4C2 = makeStepCard({
    id: 'z4-c2', badge: '종합 4영역 개념 ②', title: '원주와 원의 넓이 한눈에',
    steps: [
      {
        left: vizBox('<div class="sam-eq" style="font-size:16px">원주 = 지름 × 3.14</div><div class="sam-eqrow"><span class="sam-eblab">지름 10</span>' + eBar([{ w: 100, cls: 'on', lab: '10 × 3.14 = 31.4 cm' }]) + '</div><div class="sam-cap">동그란 테두리를 한 바퀴 돈 길이!</div>'),
        body: samStep('①', '<b>원주</b> = 원을 한 바퀴 돈 길이 = <b>지름 × 원주율(3.14)</b>') +
          samStep('②', '지름 = 반지름 × 2') +
          samStep('③', '반원의 둘레 = 원주의 절반 + <b>지름</b>(곧은 선)'),
        note: '<div class="sam-warn">🚨 반원 둘레에 곧은 지름을 더하지 않으면 틀려요!</div>'
      },
      {
        left: vizBox('<div class="sam-eq" style="font-size:16px">원의 넓이 = 반지름 × 반지름 × 3.14</div><div class="sam-eq" style="font-size:16px">반지름 5 → 5 × 5 × 3.14 = <b>78.5 cm²</b></div><div class="sam-cap">원을 잘라 직사각형으로 바꾸면 가로=원주의 절반, 세로=반지름!</div>'),
        body: samStep('①', '<b>원의 넓이</b> = 반지름 × 반지름 × 3.14') +
          samStep('②', '지름이 주어지면 <b>÷ 2</b>로 반지름을 먼저!') +
          samStep('③', '원의 넓이는 1 cm² 칸이 몇 개 들어가는지의 수'),
        note: '<div class="sam-why">💡 지름 10 cm → 반지름 5 cm → 5 × 5 × 3.14 = 78.5 cm²</div>'
      },
      {
        left: vizBox('<table class="sam-tbl"><tr><th>지름 10 cm</th><th>값</th></tr><tr><td>반지름</td><td>5 cm</td></tr><tr><td>원주</td><td>31.4 cm</td></tr><tr><td>원의 넓이</td><td>78.5 cm²</td></tr></table>'),
        body: samStep('①', '<b>원주</b>는 <b>지름</b> × 3.14 (길이)') +
          samStep('②', '<b>원의 넓이</b>는 <b>반지름 × 반지름</b> × 3.14') +
          samStep('③', '같은 원인데도 지름을 쓰는지 반지름을 쓰는지 확인!'),
        note: '<div class="sam-key">✔ "원주 = 지름, 넓이 = 반지름×반지름"으로 외우면 안 헷갈려요!</div>'
      }
    ]
  });

  var CARD_Z4C3 = makeStepCard({
    id: 'z4-c3', badge: '종합 4영역 개념 ③', title: '입체도형 공식 총정리',
    steps: [
      {
        left: vizBox('<table class="sam-tbl"><tr><th>입체도형</th><th>부피</th></tr><tr><td>각기둥 · 원기둥</td><td>밑넓이 × 높이</td></tr><tr><td>각뿔 · 원뿔</td><td>밑넓이 × 높이 ÷ 3</td></tr></table><div class="sam-cap">밑면이 위아래로 똑같으면 기둥, 뾰족하게 모이면 뿔!</div>'),
        body: samStep('①', '<b>각기둥</b>: 밑면 2개, 옆면은 직사각형') +
          samStep('②', '<b>각뿔</b>: 밑면 1개, 꼭짓점 1개로 모여요') +
          samStep('③', '모서리·꼭짓점 수는 밑면 모양(삼각형·사각형…)에서 세어요'),
        note: '<div class="sam-why">💡 입체도형은 평면도(전개도)를 펼쳐 보면 모든 면을 하나하나 셀 수 있어요. (6-1 2단원)</div>'
      },
      {
        left: vizBox('<div class="sam-eq" style="font-size:16px">원기둥 겉넓이</div><table class="sam-tbl"><tr><th>밑면</th><td>원 2개 (위·아래)</td></tr><tr><th>옆면</th><td>원주 × 높이</td></tr></table><div class="sam-cap">옆면을 펴면 가로 = 원주, 세로 = 높이인 직사각형!</div>'),
        body: samStep('①', '<b>원기둥 겉넓이</b> = 밑면 2개 + 옆면') +
          samStep('②', '옆면 = 밑면의 <b>원주 × 높이</b>') +
          samStep('③', '원뿔의 옆면은 펴면 <b>부채꼴</b>, 모선은 높이보다 길어요'),
        note: '<div class="sam-warn">🚨 원기둥 옆면의 가로는 지름이 아니라 <b>원주</b>예요!</div>'
      },
      {
        left: vizBox('<div class="sam-chiprow"><span class="sam-chip on">원기둥 · 원뿔 · 구</span><span class="sam-chip on2">어느 방향에서 봐도?</span></div><table class="sam-tbl"><tr><th>도형</th><th>특징</th></tr><tr><td>원기둥</td><td>밑면 원 2개</td></tr><tr><td>원뿔</td><td>밑면 원 1개 + 꼭짓점</td></tr><tr><td>구</td><td>어디서 봐도 원!</td></tr></table>'),
        body: samStep('①', '<b>구</b>: 공 모양, 어느 방향에서 보아도 원 모양') +
          samStep('②', '<b>회전체</b>: 직사각형 → 원기둥, 직각삼각형 → 원뿔, 반원 → 구') +
          samStep('③', '위·앞·옆에서 본 모양을 그려 보며 확인해요'),
        note: '<div class="sam-key">✔ 6-2 6단원: 원기둥·원뿔·구의 구성 요소와 전개도를 떠올려 보세요!</div>'
      }
    ]
  });

  /* ---------- 5영역 : 규칙·자료·평균·가능성 믹스 ---------- */
  var CARD_Z5C1 = makeStepCard({
    id: 'z5-c1', badge: '종합 5영역 개념 ①', title: '규칙 찾기 vs 대응관계 vs 그래프 읽기',
    steps: [
      {
        left: vizBox('<table class="sam-tbl"><tr><th>□</th><td>1</td><td>2</td><td>3</td><td>4</td></tr><tr><th>△</th><td>5</td><td>8</td><td>11</td><td>14</td></tr></table><div class="sam-cap">□가 1씩 커지면 △는 3씩 커져요 → △ = □ × 3 + 2</div>'),
        body: samStep('①', '<b>규칙 찾기</b>: 수 사이가 더하기·곱하기로 어떻게 변하는지 봐요') +
          samStep('②', '<b>대응관계</b>: □ 하나에 △ 하나가 딱 맞는 짝! 식으로 나타내요') +
          samStep('③', '표로 만들어 규칙을 확인하면 쉬워요'),
        note: '<div class="sam-why">💡 △ = □ × 3 + 2 → □가 5이면 5 × 3 + 2 = 17!</div>'
      },
      {
        left: vizBox('<table class="sam-tbl"><tr><th>그래프</th><th>보여 주는 것</th></tr><tr><td>막대그래프</td><td>개수</td></tr><tr><td>꺾은선그래프</td><td>시간에 따른 변화</td></tr><tr><td>띠그래프 · 원그래프</td><td>전체에 대한 비율(%)</td></tr></table>'),
        body: samStep('①', '<b>막대</b> = 개수를 막대 길이로') +
          samStep('②', '<b>꺾은선</b> = 시간에 따른 늘고 줄어듦') +
          samStep('③', '<b>띠·원</b> = 전체를 100%로 맞춘 비율 (합이 100%)'),
        note: '<div class="sam-warn">🚨 전체가 다른 두 자료는 개수(막대)로 비교하면 안 돼요. 비율(%)로 비교해요!</div>'
      },
      {
        left: vizBox('<div class="sam-eqrow"><span class="sam-eblab">A팀 100구</span>' + eBar([{ w: 60, cls: 'on', lab: '스트라이크 60%' }, { w: 40, cls: 'dim', lab: '볼 40%' }]) + '</div><div class="sam-eqrow"><span class="sam-eblab">B팀 200구</span>' + eBar([{ w: 45, cls: 'on', lab: '스트라이크 45%' }, { w: 55, cls: 'dim', lab: '볼 55%' }]) + '</div>'),
        body: samStep('①', '스트라이크(존 안) 비율: A팀 60%, B팀 45%') +
          samStep('②', '개수는 B팀이 더 많아도 <b>비율</b>은 A팀이 높아요') +
          samStep('③', '전체=100%로 맞추면 공정하게 비교할 수 있어요!'),
        note: '<div class="sam-key">✔ 띠그래프의 합은 항상 100%! (6-1 5단원)</div>'
      }
    ]
  });

  var CARD_Z5C2 = makeStepCard({
    id: 'z5-c2', badge: '종합 5영역 개념 ②', title: '평균 구하기 3단계',
    steps: [
      {
        left: vizBox('<div class="sam-eqrow"><span class="sam-eblab">안타 수</span>' + eBar([{ w: 3, cls: 'on', lab: '3' }, { w: 5, cls: 'on', lab: '5' }, { w: 4, cls: 'on', lab: '4' }, { w: 8, cls: 'on', lab: '8' }]) + '</div><div class="sam-eq" style="font-size:16px">(3+5+4+8) ÷ 4 = 20 ÷ 4 = <b>5</b></div>'),
        body: samStep('①', '모두 더해요: 3 + 5 + 4 + 8 = <b>20</b>') +
          samStep('②', '개수로 나눠요: 20 ÷ 4 = <b>5</b>') +
          samStep('③', '평균 = 전체 합 ÷ 자료의 개수!'),
        note: '<div class="sam-warn">🚨 합에서 멈추면 안 돼요. 반드시 개수로 나눠요!</div>'
      },
      {
        left: vizBox('<div class="sam-eqrow"><span class="sam-eblab">자료</span>' + eBar([{ w: 2, cls: 'on', lab: '2' }, { w: 1, cls: 'on', lab: '0' }, { w: 2, cls: 'on', lab: '2' }]) + '</div><div class="sam-eq" style="font-size:16px">(2 + 0 + 2) ÷ <b>3</b> = 4/3</div>'),
        body: samStep('①', '<b>0</b>도 자료의 개수에 포함해요!') +
          samStep('②', '개수는 2개가 아니라 <b>3개</b>') +
          samStep('③', '평균 → 전체 합: <b>평균 × 개수 = 전체 합</b>'),
        note: '<div class="sam-why">💡 평균 × 개수로 전체 합을 되찾을 수 있어서, 빠진 값 찾기 문제도 풀려요!</div>'
      },
      {
        left: vizBox('<div class="sam-eq" style="font-size:16px">평균 6개 × 5경기 = <b>30개</b></div><div class="sam-chiprow"><span class="sam-chip on">30 − 나온 합 = □</span></div><div class="sam-cap">평균에서 빠진 값 찾기</div>'),
        body: samStep('①', '전체 합 = 평균 × 개수 = 6 × 5 = 30') +
          samStep('②', '나온 값들의 합을 구해요') +
          samStep('③', '전체 합 − 나온 합 = <b>빠진 값</b>'),
        note: '<div class="sam-key">✔ "수 하나를 더했더니 평균이 바뀌었다" → 개수가 하나 늘어난 것! (5-2 6단원)</div>'
      }
    ]
  });

  var CARD_Z5C3 = makeStepCard({
    id: 'z5-c3', badge: '종합 5영역 개념 ③', title: '가능성과 확률(백분율) 한눈에',
    steps: [
      {
        left: vizBox('<div class="sam-eq" style="font-size:16px">가능성 = 어떤 경우 ÷ 모든 경우</div><div class="sam-chiprow"><span class="sam-chip on2">빨간 공 3</span><span class="sam-chip on">파란 공 1</span><span class="sam-chip">전체 4개</span></div>'),
        body: samStep('①', '<b>가능성</b> = 어떤 일이 일어나는 경우 ÷ 모든 경우') +
          samStep('②', '파란 공 나올 가능성 = 1 ÷ 4 = <b>1/4</b>') +
          samStep('③', '백분율로 바꾸면 1/4 × 100 = <b>25%</b>'),
        note: '<div class="sam-why">💡 4가지 중 1가지 → 1/4 → 25%! 분수·비율·백분율은 같은 말이에요.</div>'
      },
      {
        left: vizBox('<div class="sam-cap">전체 4칸 중 1칸</div>' + eGrid100(25, 'on') + '<div class="sam-eq" style="font-size:16px">가능성 = <b>25%</b></div>'),
        body: samStep('①', '가능성을 백분율로 바꾸려면 <b>× 100</b>') +
          samStep('②', '가능성이 0이면 <b>불가능하다</b>, 1/2이면 <b>반반이다</b>, 1이면 <b>확실하다</b>') +
          samStep('③', '전체를 100칸으로 보고 몇 칸인지 세어 보세요!'),
        note: '<div class="sam-warn">🚨 가능성은 항상 0에서 1 사이(0%~100%)예요. 1을 넘을 수 없어요!</div>'
      },
      {
        left: vizBox('<div class="sam-eq" style="font-size:16px">스트라이크율 60% → 100구 중 60개</div>' + eGrid100(60, 'on') + '<div class="sam-cap">비율 60%를 개수로 바꾸면 전체 × 60/100</div>'),
        body: samStep('①', '백분율을 <b>수</b>로 바꾸기: 전체 × (백분율/100)') +
          samStep('②', '전체 25명의 40% = 25 × 40/100 = <b>10명</b>') +
          samStep('③', '개수 ÷ 전체 × 100 = 백분율 (반대 방향!)'),
        note: '<div class="sam-key">✔ "개수 → 백분율"은 ÷ 전체 × 100, "백분율 → 개수"는 전체 × /100!</div>'
      }
    ]
  });

  /* ---------- 6영역 : 복합 킬러 도전 ---------- */
  var CARD_Z6C1 = makeStepCard({
    id: 'z6-c1', badge: '종합 6영역 개념 ①', title: '복합 문제 푸는 3단계 전략',
    steps: [
      {
        left: vizBox('<div class="sam-chiprow"><span class="sam-chip on">① 조건 밑줄</span><span class="sam-chip on2">② 식 2개 쪼개기</span><span class="sam-chip on3">③ 단위·검산</span></div><div class="sam-cap">복합 킬러는 개념 2~3개가 붙어 있어요. 한꺼번에 풀지 말고 쪼개요!</div>'),
        body: samStep('①', '<b>조건 밑줄</b>: 주는 것 · 구하는 것 · 숨은 조건(할인율·비·%)을 표시해요') +
          samStep('②', '<b>식 2개 쪼개기</b>: 첫 번째 식 = 중간값, 두 번째 식 = 답') +
          samStep('③', '<b>단위·검산</b>: 물어본 단위와 같은지, 계산을 두 번 확인!'),
        note: '<div class="sam-why">💡 어려운 문제일수록 "먼저 구할 수 있는 것"부터 차례로!</div>'
      },
      {
        left: vizBox('<div class="sam-eq" style="font-size:15px">정가 20,000원 · 20% 할인 · 50,000원 냄</div><div class="sam-chiprow"><span class="sam-chip on">① 할인금액</span><span class="sam-chip on2">② 판매가</span><span class="sam-chip on3">③ 거스름돈</span></div><table class="sam-tbl"><tr><td>① 20,000 × 20/100 = 4,000원</td></tr><tr><td>② 20,000 − 4,000 = 16,000원</td></tr><tr><td>③ 50,000 − 16,000 = 34,000원</td></tr></table>'),
        body: samStep('①', '첫 번째 식: <b>중간값</b>을 구해요 (할인 금액, 판매가)') +
          samStep('②', '두 번째 식: 중간값으로 <b>최종 답</b>을 구해요 (거스름돈)') +
          samStep('③', '중간값을 메모해 두면 헷갈리지 않아요'),
        note: '<div class="sam-warn">🚨 한 번에 식 하나로 끼워 맞추려다 순서를 틀리기 쉬워요!</div>'
      },
      {
        left: vizBox('<table class="sam-tbl"><tr><th>검산</th><th>확인할 것</th></tr><tr><td>단위</td><td>답과 같은 단위인가?</td></tr><tr><td>크기</td><td>말이 되는 수인가?</td></tr><tr><td>반대</td><td>다른 방법으로도 같은 답?</td></tr></table>'),
        body: samStep('①', '답의 <b>단위</b>가 문제와 같은지 확인 (원·명·cm²·%…)') +
          samStep('②', '<b>크기 검산</b>: 판매가가 정가보다 클 수 없고, 확률은 100%를 넘지 않아요') +
          samStep('③', '<b>반대 계산</b>: (속력×시간=거리)로 다시 확인!'),
        note: '<div class="sam-key">✔ 검산은 시간을 아껴요. 실수 하나를 잡으면 보너스 문제를 맞힌 것과 같아요!</div>'
      }
    ]
  });

  var CARD_Z6C2 = makeStepCard({
    id: 'z6-c2', badge: '종합 6영역 개념 ②', title: '조건 → 식 번역 사전',
    steps: [
      {
        left: vizBox('<table class="sam-tbl"><tr><th>조건</th><th>식으로</th></tr><tr><td>20% 할인</td><td class="hi">정가 × 20/100 빼기</td></tr><tr><td>3 : 2로 나누기</td><td class="hi">전체 ÷ 5 × 3</td></tr><tr><td>거스름돈</td><td class="hi">낸 돈 − 판매가</td></tr></table>'),
        body: samStep('①', '<b>할인</b>: 할인 금액 = 정가 × 할인율 → 판매가 = 정가 − 할인 금액') +
          samStep('②', '<b>비례배분</b>: 한 칸 = 전체 ÷ (비의 합) → 몫 = 한 칸 × 내 수') +
          samStep('③', '<b>거스름돈</b> = 낸 돈 − 판매가'),
        note: '<div class="sam-why">💡 할인이 두 번이면 "할인 후 가격"에서 한 번 더! (6-1 4단원 · 6-2 4단원)</div>'
      },
      {
        left: vizBox('<table class="sam-tbl"><tr><th>조건</th><th>식으로</th></tr><tr><td>몇 %인가</td><td class="top">비교 ÷ 기준 × 100</td></tr><tr><td>몇 %p 차이</td><td class="top">두 %의 차(빼기)</td></tr><tr><td>전체의 몇 %</td><td class="top">전체 × % / 100</td></tr></table>'),
        body: samStep('①', '<b>백분율</b>: (비교하는 양) ÷ (기준량) × 100') +
          samStep('②', '<b>%p</b>: 두 백분율의 차이 (% − %)') +
          samStep('③', '<b>전체의 몇 %</b>: 전체 × 백분율/100'),
        note: '<div class="sam-warn">🚨 개수 차이와 %p 차이는 달라요! 전체가 다르면 꼭 비율로 비교해요.</div>'
      },
      {
        left: vizBox('<table class="sam-tbl"><tr><th>조건</th><th>식으로</th></tr><tr><td>속력·시간</td><td class="hi">거리 = 속력 × 시간</td></tr><tr><td>겉넓이</td><td class="hi">겉면 모두 더하기</td></tr><tr><td>부피</td><td class="top">가로 × 세로 × 높이</td></tr></table>'),
        body: samStep('①', '<b>속력</b> = 거리 ÷ 시간 → 시간이 다르면 거리 ÷ 시간!') +
          samStep('②', '<b>겉넓이</b>는 겉면을 모두 더하기 (직육면체는 세 면 × 2)') +
          samStep('③', '<b>부피</b>는 속까지 채운 양 (가로 × 세로 × 높이)'),
        note: '<div class="sam-key">✔ "겉"이 들어가면 겉넓이, "속·가득"이면 부피로 번역!</div>'
      }
    ]
  });

  var CARD_Z6C3 = makeStepCard({
    id: 'z6-c3', badge: '종합 6영역 개념 ③', title: '단위 변환·검산 체크리스트',
    steps: [
      {
        left: vizBox('<div class="sam-chiprow"><span class="sam-chip on">1 m = 100 cm</span><span class="sam-chip on2">1 km = 1,000 m</span><span class="sam-chip on3">1 L = 1,000 mL</span></div><div class="sam-cap">길이·들이 단위는 한 방향으로만 곱해요</div>'),
        body: samStep('①', '큰 단위 → 작은 단위: <b>× 100 · × 1,000</b>') +
          samStep('②', '작은 단위 → 큰 단위: <b>÷ 100 · ÷ 1,000</b>') +
          samStep('③', '문제에서 물어본 단위가 무엇인지 맨 마지막에 확인!'),
        note: '<div class="sam-warn">🚨 m로 구해 놓고 km로 묻는 문제에 그대로 쓰면 틀려요!</div>'
      },
      {
        left: vizBox('<table class="sam-tbl"><tr><th>단위</th><th>변환</th></tr><tr><td>1 m²</td><td>100 × 100 = 10,000 cm²</td></tr><tr><td>1 cm²</td><td>10 × 10 = 100 mm²</td></tr><tr><td>1 m³</td><td>100×100×100 = 1,000,000 cm³</td></tr></table>'),
        body: samStep('①', '<b>넓이</b>: 길이 변환을 <b>두 번</b> 곱해야 해요') +
          samStep('②', '<b>부피</b>: 길이 변환을 <b>세 번</b> 곱해야 해요') +
          samStep('③', '1 m²를 100 cm²로 착각하지 않도록 주의!'),
        note: '<div class="sam-why">💡 "길이는 1번, 넓이는 2번, 부피는 3번"만 기억해요!</div>'
      },
      {
        left: vizBox('<div class="sam-chiprow"><span class="sam-chip on">단위 같나?</span><span class="sam-chip on2">수가 말이 되나?</span><span class="sam-chip on3">반대로 계산되나?</span></div><div class="sam-cap">검산 3종 세트</div>'),
        body: samStep('①', '<b>단위</b>: 물어본 단위와 같은지 확인') +
          samStep('②', '<b>그럴듯한 크기</b>: 판매가 < 정가, 확률 ≤ 100%') +
          samStep('③', '<b>되돌리기</b>: 곱한 것은 나눠서, 나눈 것은 곱해서 원래 수로!'),
        note: '<div class="sam-key">✔ 복합 문제는 "①조건 → ②식 2개 → ③검산"만 지키면 무섭지 않아요!</div>'
      }
    ]
  });

  var CONCEPTS_ALL = {
    z1: [CARD_Z1C1, CARD_Z1C2, CARD_Z1C3],
    z2: [CARD_Z2C1, CARD_Z2C2, CARD_Z2C3],
    z3: [CARD_Z3C1, CARD_Z3C2, CARD_Z3C3],
    z4: [CARD_Z4C1, CARD_Z4C2, CARD_Z4C3],
    z5: [CARD_Z5C1, CARD_Z5C2, CARD_Z5C3],
    z6: [CARD_Z6C1, CARD_Z6C2, CARD_Z6C3]
  };

  /* ============================================================
     6영역 메타 · 용어(단어 비밀해독집 재사용) · 학기 등록
     ============================================================ */
  var UNITS_META = [
    { id: 'z1', num: 1, kicker: '1영역', title: '수와 연산 믹스', desc: '혼합계산·약수와 배수·최대공약수·최소공배수·수의 범위와 어림을 4학년 복습부터 5-2까지 모아서!', mech: '🔢 혼합 계산 · 약수·배수 · 어림', playable: true },
    { id: 'z2', num: 2, kicker: '2영역', title: '분수·소수 총결산', desc: '약분·통분·분수의 덧셈과 뺄셈부터 분수·소수의 곱셈과 나눗셈까지 5-1~6-2 총정리!', mech: '➗ 분수·소수 4종 연산', playable: true },
    { id: 'z3', num: 3, kicker: '3영역', title: '비·비율·비례식 믹스', desc: '비와 비율·백분율·할인·스트라이크율에서 비의 성질·비례식·비례배분까지!', mech: '⚖️ 비율 · 비례식 · 비례배분', playable: true },
    { id: 'z4', num: 4, kicker: '4영역', title: '평면·입체도형 믹스', desc: '다각형의 둘레·넓이, 합동과 대칭, 직육면체, 각기둥과 각뿔, 원주와 원의 넓이, 원기둥·원뿔·구까지!', mech: '📐 둘레·넓이·겉넓이·부피', playable: true },
    { id: 'z5', num: 5, kicker: '5영역', title: '규칙·자료·평균·가능성 믹스', desc: '규칙 찾기·대응관계·평균과 가능성·여러 가지 그래프(막대·띠·원)를 한 번에 총결산!', mech: '📊 규칙 · 평균 · 그래프 · 가능성', playable: true },
    { id: 'z6', num: 6, kicker: '★ 6영역', title: '초등 복합 킬러 도전', desc: '할인+거스름돈, 비례배분+분수 나눗셈, 원주+부피, 그래프+평균처럼 개념 2~3개가 합쳐진 복합 킬러!', mech: '🔥 복합 킬러 48종', playable: true }
  ];
  var UNIT_TITLES = { 1: '수와 연산 믹스', 2: '분수·소수 총결산', 3: '비·비율·비례식 믹스', 4: '평면·입체도형 믹스', 5: '규칙·자료·평균·가능성 믹스', 6: '★ 초등 복합 킬러 도전' };
  var CONCEPT_LABELS = {
    z1: '종합 1영역 · 수와 연산 믹스', z2: '종합 2영역 · 분수·소수 총결산', z3: '종합 3영역 · 비·비율·비례식 믹스',
    z4: '종합 4영역 · 평면·입체도형 믹스', z5: '종합 5영역 · 규칙·자료·평균·가능성 믹스', z6: '종합 6영역 · ★ 초등 복합 킬러 도전'
  };
  var GLOSSARY_TITLES = {
    1: '종합 1영역 · 수와 연산 믹스', 2: '종합 2영역 · 분수·소수 총결산', 3: '종합 3영역 · 비·비율·비례식',
    4: '종합 4영역 · 평면·입체도형', 5: '종합 5영역 · 규칙·자료·평균·가능성', 6: '종합 6영역 · 복합 킬러 핵심 용어'
  };

  /* ----- 단어 비밀해독집 — 다른 학기의 기존 용어를 그대로 재사용(경계 유지) ----- */
  var TERM_PLAN = [
    [1, ['혼합 계산', '최대공약수', '최소공배수', '올림', '버림', '반올림']],
    [2, ['약분', '통분', '기약분수', '역수', '분수의 나눗셈', '소수의 나눗셈', '소수점']],
    [3, ['비', '비율', '백분율', '비례식', '비례배분', '외항', '내항']],
    [4, ['둘레', '넓이', '겉넓이', '부피', '원주', '원주율', '원의 넓이', '전개도', '밑면']],
    [5, ['규칙', '대응 관계', '평균', '가능성', '띠그래프', '원그래프']],
    [6, ['비의 성질', '비례식의 성질', '원의 넓이', '겉넓이', '평균', '반올림']]
  ];
  var TERMS_ALL = (function () {
    var pool = {}, out = [];
    var S = window.EAGLES_SEMESTERS || {};
    Object.keys(S).forEach(function (id) {
      if (id === 'all-mix') return;
      (S[id].terms || []).forEach(function (t) { if (t && t.term && !pool[t.term]) pool[t.term] = t; });
    });
    TERM_PLAN.forEach(function (row) {
      var area = row[0];
      row[1].forEach(function (nm) {
        var t = pool[nm]; if (!t) return;
        out.push({ term: t.term, unit: area, label: t.label || t.term, easy: t.easy, hook: t.hook, hanja: t.hanja, ex: t.ex });
      });
    });
    return out;
  })();

  /* ----- 문제 생성기 디스패치 ----- */
  function gen(unit, tier, variant) {
    var u = Number(unit) || 1;
    if (u === 6) return genFusionTier(tier === 'deep' ? 'deep' : tier === 'story' ? 'story' : tier === 'hard' ? 'hard' : 'easy');
    if (tier === 'story') return genMix(u, 'story');
    if (tier === 'deep') return genMix(u, 'deep');
    if (tier === 'hard') return genMix(u, 'hard');
    return genMix(u, 'easy');
  }
  function deep(unit, variant) { var u = Number(unit) || 1; return u === 6 ? genFusionTier('deep') : genMix(u, 'deep'); }
  function story(unit) { var u = Number(unit) || 1; return u === 6 ? genFusionTier('story') : genMix(u, 'story'); }
  function genTemplate(id) {
    var s = String(id || '');
    if (s.indexOf('am_') === 0) return fusionById(s);
    return null;
  }

  /* ============================================================
     학기 메타 등록 — all-mix (6영역 OPEN)
     ============================================================ */
  window.EAGLES_SEMESTERS = window.EAGLES_SEMESTERS || {};
  window.EAGLES_SEMESTERS['all-mix'] = {
    id: 'all-mix', grade: 0, semester: 0, short: '종합문제', label: '초등 종합문제', status: 'open', badge: 'OPEN',
    badgeIcon: '🏆', badgeLabel: '전학년 총결산 · 6영역 OPEN',
    title: '초등 수학 종합문제 · 6영역', logoSub: '초등 수학 종합문제 · 6영역',
    desc: '수와 연산 · 분수·소수 · 비·비율·비례식 · 평면·입체도형 · 규칙·자료·평균·가능성 · 복합 킬러',
    longDesc: '수와 연산 · 분수·소수 · 비·비율·비례식 · 평면·입체도형 · 규칙·자료·평균·가능성 · 복합 킬러',
    soonNote: '',
    unitCount: 6, units: UNITS_META, stages: {},
    conceptLabels: CONCEPT_LABELS, derbyUnitTitles: UNIT_TITLES, glossaryUnitTitles: GLOSSARY_TITLES, glossaryChipSuffix: '영역',
    terms: TERMS_ALL, playerUnits: [],
    generators: { units: [1, 2, 3, 4, 5, 6], tiers: ['basic', 'appl', 'deep'] }
  };

  window.EAGLES_ALLMIX = {
    id: 'all-mix', unitCount: 6, unitsMeta: UNITS_META, concepts: CONCEPTS_ALL, terms: TERMS_ALL,
    labels: CONCEPT_LABELS, unitTitles: UNIT_TITLES, glossaryChipSuffix: '영역',
    gen: gen, deep: deep, story: story, genTemplate: genTemplate,
    templates: FUSION_TEMPLATES.map(function (t) { return { id: t.id, unit: 6, tier: t.tier, family: t.fam }; }),
    fusionTemplates: FUSION_TEMPLATES.map(function (t) { return { id: t.id, unit: 6, tier: t.tier, family: t.fam }; }),
    mixAreas: MIX_AREAS,
    pools: {}, storyDefs: {}, diag: {}, easy: SALL_EASY
  };
})();
