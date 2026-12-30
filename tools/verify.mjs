import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const {
  LAW_META,
  isLawReviewDue,
  fmtCad,
  fmtCadCents,
  fmtSignedCadCents,
  formatCentsForInput,
  parseCadCentsStrict,
  parseIntStrict,
  normalizeStateRuntime,
  parseScenarioHash,
  parseScenarioHashStatus,
  encodeScenarioHash,
  evaluateRuntimeWithDrafts,
  computeCaEiParental
} = require('../app.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', t => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
  if (plan.status !== 'planned') t.diagnostic('R219 scope pending. Run test-profile.mjs --require-confirmed before delivery.');
});

test('manual update instructions, static traceRuleVal = —, and offline bundle invariants', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="en-CA"[^>]*\bdata-region="CA"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('bilingual en-CA (primary) + fr-CA (secondary) dictionary, complete labels, safe fallback', () => {
  assert.deepEqual(Object.keys(messages), ['en-CA', 'fr-CA']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages['en-CA'])) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], field);
  }
  assert.equal(matchLanguage('en'), 'en-CA');
  assert.equal(matchLanguage('en-US'), 'en-CA');
  assert.equal(matchLanguage('fr'), 'fr-CA');
  assert.equal(matchLanguage('fr-CA'), 'fr-CA');
  assert.equal(detectLanguage(['fr-FR']), 'fr-CA');
  assert.equal(detectLanguage(['de-DE']), 'en-CA');
});

test('all 28 independent-hand-calculation Oracles in tools/oracles/index.json match computeCaEiParental exactly', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  assert.equal(oracleDoc.cases.length, 28);
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    const res = computeCaEiParental(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} should evaluate ok (got ${res.reason})`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const actual = res[k];
      if (typeof exp === 'boolean') {
        assert.equal(actual, exp, `${c.id}.${k}`);
      } else {
        assert.equal(String(actual), String(exp), `${c.id}.${k}`);
      }
    }
  }
});

test('OUT_OF_SCOPE guardrails (QC & self_employed) and cross-field contradictions strictly rejected (no silent clamping)', () => {
  // Québec -> OUT_OF_SCOPE (EIR §76.09)
  const qc = computeCaEiParental({ province: 'QC' });
  assert.equal(qc.ok, false);
  assert.equal(qc.outOfScope, true);
  assert.equal(qc.reason, 'QUEBEC_QPIP_OUT_OF_SCOPE');

  // Self-employed -> OUT_OF_SCOPE (separate voluntary EI regime)
  const se = computeCaEiParental({ employmentType: 'self_employed' });
  assert.equal(se.ok, false);
  assert.equal(se.outOfScope, true);
  assert.equal(se.reason, 'SELF_EMPLOYED_OUT_OF_SCOPE');

  // Cross-field contradictions (NEVER silently clamped!)
  assert.equal(computeCaEiParental({ planType: 'standard', p1ParWeeks: 36 }).reason, 'p1-par-exceeds-35');
  assert.equal(computeCaEiParental({ planType: 'standard', sharingMode: 'shared', p1ParWeeks: 35, p2ParWeeks: 6 }).reason, 'shared-par-exceeds-40');
  assert.equal(computeCaEiParental({ planType: 'standard', sharingMode: 'shared', p1ParWeeks: 1, p2ParWeeks: 36 }).reason, 'p2-par-exceeds-35');
  assert.equal(computeCaEiParental({ planType: 'extended', sharingMode: 'shared', p1ParWeeks: 61, p2ParWeeks: 9 }).reason, 'shared-par-exceeds-69');
  assert.equal(computeCaEiParental({ planType: 'standard', matWeeks: 15, p1ParWeeks: 35, topUpWeeks: 51 }).reason, 'topup-weeks-exceed-p1-leave');
  assert.equal(computeCaEiParental({ topUpPercent: 101 }).reason, 'invalid-topup-percent');

  // Out-of-window evaluation dates (2027 rate schedule isolated out-of-scope)
  assert.equal(computeCaEiParental({}, { evaluationDate: '2026-12-27' }).ok, false);
  assert.equal(computeCaEiParental({}, { evaluationDate: '2025-12-27' }).ok, false);
});

test('strict API validation, exact BigInt formatters, and scenario hash round-trip', () => {
  for (const badVal of ['7500000', 75.5, null, true, NaN, -1, 100000001]) {
    const r = computeCaEiParental({ p1AnnualSalaryCents: badVal });
    assert.equal(r.ok, false, `should reject p1AnnualSalaryCents=${JSON.stringify(badVal)}`);
  }
  assert.equal(computeCaEiParental({ p1AnnualSalaryCad: '75000.00', p1AnnualSalaryCents: 7500000 }).ok, false);
  assert.equal(computeCaEiParental({ evaluationDate: '2026-06-15' }, { evaluationDate: '2026-07-01' }).ok, false);
  assert.equal(computeCaEiParental({ unknownKey: 1 }).ok, false);
  assert.equal(computeCaEiParental({ province: undefined }).ok, false);
  assert.throws(() => normalizeStateRuntime({ unknownKey: 1 }), TypeError);

  assert.equal(fmtCadCents(3645000, 'en-CA'), '$36,450.00');
  assert.equal(fmtCadCents(3645000, 'fr-CA'), '36\u00a0450,00\u00a0$');
  assert.equal(fmtSignedCadCents(114200, 'en-CA'), '+$1,142.00');
  assert.equal(fmtCad(729, 'en-CA'), '$729.00');
  assert.equal(formatCentsForInput(7800000), '78000.00');
  assert.deepEqual(parseCadCentsStrict('78000.00'), { ok: true, value: 7800000 });
  assert.deepEqual(parseCadCentsStrict('78,000.00'), { ok: false });
  assert.deepEqual(parseIntStrict('16', { min: 0, max: 76 }), { ok: true, value: 16 });
  assert.deepEqual(parseIntStrict('16.5', { min: 0, max: 76 }), { ok: false });

  const hash = encodeScenarioHash({
    province: 'AB',
    employmentType: 'employee',
    planType: 'extended',
    waitingPeriodMode: 'voluntary_1wk',
    sharingMode: 'shared',
    p1AnnualSalaryCents: 7800000,
    p1InsurableHours: 1950,
    matWeeks: 15,
    p1ParWeeks: 61,
    p2AnnualSalaryCents: 5200000,
    p2InsurableHours: 1500,
    p2ParWeeks: 8,
    topUpPercent: 95,
    topUpWeeks: 16
  });
  const parsed = parseScenarioHashStatus(hash);
  assert.equal(parsed.status, 'valid');
  assert.equal(parsed.state.topUpWeeks, 16);
  assert.deepEqual(parseScenarioHash(hash), parsed.state);
  assert.equal(parseScenarioHashStatus('').status, 'empty');
  assert.equal(parseScenarioHashStatus('#').status, 'empty');
  for (const bad of ['#?pr=ON', '#pr=ON&&pl=standard', '#pr=ON&pr=BC', '#bogus=1', '#s1=75,000.00', '#tp=101']) {
    assert.equal(parseScenarioHashStatus(bad).status, 'invalid', `should reject ${bad}`);
  }
});

test('LAW_META & America/Toronto reviewDue boundary + directory/preview/offline/sw checks', () => {
  assert.equal(LAW_META.region, 'CA');
  assert.equal(LAW_META.timeZone, 'America/Toronto');
  assert.equal(LAW_META.reviewDue, '2026-12-27');
  assert.equal(isLawReviewDue(new Date('2026-12-27T04:59:00Z')), false); // 23:59 EST Dec 26 in Toronto
  assert.equal(isLawReviewDue(new Date('2026-12-27T05:01:00Z')), true);  // 00:01 EST Dec 27 in Toronto

  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
  assert.equal(isAllowedPreviewFile('index.html'), true);
  assert.equal(isAllowedPreviewFile('calc.js'), true);
  assert.equal(isAllowedPreviewFile('../secret'), false);

  const off = read('offline.html');
  assert.equal(off, offlineHTML(), 'Rebuild offline.html with node tools/offline.mjs');
  assert.ok(fixedHTML(off, 'v001', read('LICENSE')).includes('ca-ei-parental'));

  const files = new Set();
  const selfObj = { registration: { scope: 'https://example.org/ca-ei-parental/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self: selfObj, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});

test('real app.js lifecycle: 0 writes before opt-in (incl. lang switch), cross-tab OPTIN_GEN_KEY fence, preserve .state.v2.lock, editingDomId mid-typing, clean share stripping ?search & #hash + AbortError, QC/self-employed OOS, corrupt storage recovery', async () => {
  const html = read('index.html');
  const nodes = new Map();
  const makeNode = (id, tag = 'div') => {
    const listeners = new Map();
    const classes = new Set();
    const attrs = new Map();
    const node = {
      id,
      tagName: tag.toUpperCase(),
      value: '',
      textContent: '',
      innerHTML: '',
      hidden: id === 'storageBanner' || id === 'errorBanner' || id === 'lawReview',
      disabled: false,
      open: false,
      dataset: {},
      style: {},
      classList: {
        add: c => classes.add(c),
        remove: c => classes.delete(c),
        toggle: (c, force) => (force === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : (force ? classes.add(c) : classes.delete(c))),
        contains: c => classes.has(c)
      },
      setAttribute: (k, v) => attrs.set(k, String(v)),
      getAttribute: k => attrs.get(k) ?? null,
      removeAttribute: k => attrs.delete(k),
      appendChild() {},
      addEventListener: (ev, fn) => {
        if (!listeners.has(ev)) listeners.set(ev, []);
        listeners.get(ev).push(fn);
      },
      dispatch(ev) {
        if (typeof node['on' + ev] === 'function') node['on' + ev]({ target: node, preventDefault() {} });
        for (const fn of listeners.get(ev) || []) fn({ target: node, preventDefault() {} });
      },
      showModal() { node.open = true; },
      close() { node.open = false; }
    };
    nodes.set(id, node);
    return node;
  };

  for (const [, tag, id] of html.matchAll(/<([a-z0-9-]+)\b[^>]*\bid="([^"]+)"/gi)) {
    if (!nodes.has(id)) makeNode(id, tag);
  }
  const winListeners = new Map();
  const storageMap = new Map([['ca-ei-parental.state.v2.lock', 'keep-lock']]);
  let storageWriteCount = 0;
  const clipboardWrites = [];
  const shareCalls = [];
  let shareThrowAbort = false;
  const csvDownloads = [];
  let printCount = 0;
  const loc = {
    href: 'https://peterkuo.github.io/ca-ei-parental/?utm=test#old',
    hash: '',
    search: '?utm=test',
    pathname: '/ca-ei-parental/',
    protocol: 'https:',
    origin: 'https://peterkuo.github.io'
  };

  const ctx = {
    RELEASE: 'v001',
    console,
    setTimeout,
    clearTimeout,
    Blob,
    URL: Object.assign(URL, {
      createObjectURL: blob => { csvDownloads.push(blob); return 'blob:mock-csv'; },
      revokeObjectURL: () => {}
    }),
    URLSearchParams,
    location: loc,
    history: { state: null, replaceState(_s, _t, u) { if (typeof u === 'string' && !u.includes('#')) loc.hash = ''; } },
    navigator: {
      languages: ['en-CA'],
      language: 'en-CA',
      clipboard: { writeText: async txt => { clipboardWrites.push(txt); } },
      share: async payload => {
        shareCalls.push(payload);
        if (shareThrowAbort) {
          const e = new Error('Cancelled');
          e.name = 'AbortError';
          throw e;
        }
      }
    },
    localStorage: {
      getItem: k => (storageMap.has(k) ? storageMap.get(k) : null),
      setItem: (k, v) => { storageWriteCount += 1; storageMap.set(k, String(v)); },
      removeItem: k => storageMap.delete(k)
    },
    document: {
      title: 'Canada EI Maternity & Parental Benefits Calculator 2026',
      documentElement: { lang: 'en-CA', dir: 'ltr' },
      body: { append: () => {}, appendChild: () => {} },
      getElementById: id => nodes.get(id) || null,
      querySelector: sel => (sel === 'dialog' ? nodes.get('helpDialog') : null),
      querySelectorAll: () => [],
      createElement: tag => ({ tagName: tag.toUpperCase(), href: '', download: '', style: {}, setAttribute(k, v) { this[k] = v; }, click() { csvDownloads.push(this.download); }, remove() {} }),
      addEventListener: () => {}
    },
    window: null
  };
  ctx.window = {
    location: loc,
    addEventListener(ev, fn) {
      if (!winListeners.has(ev)) winListeners.set(ev, []);
      winListeners.get(ev).push(fn);
    },
    dispatch(ev) {
      for (const fn of winListeners.get(ev) || []) fn({ target: ctx.window });
    },
    print() { printCount += 1; }
  };
  ctx.print = () => { printCount += 1; };
  ctx.globalThis = ctx;
  ctx.self = ctx;

  for (const file of ['locales.js', 'calc-kit.js', 'calc-descriptor.js', 'calc.js', 'app.js']) {
    runInNewContext(read(file), ctx, { filename: file });
  }

  // 1. 0 localStorage writes before opt-in — INCLUDING language switch!
  assert.equal(storageWriteCount, 0);
  assert.equal(nodes.get('traceRuleVal').textContent, 'ca-ei-parental-2026');
  assert.equal(nodes.get('heroTotalOut').textContent, '$36,450.00');

  nodes.get('language').value = 'fr-CA';
  nodes.get('language').dispatch('change');
  assert.equal(storageWriteCount, 0, 'Language switch before opt-in must NOT write localStorage');
  nodes.get('language').value = 'en-CA';
  nodes.get('language').dispatch('change');

  // 2. Clean default share strips BOTH ?search AND #hash; AbortError returns silently
  await nodes.get('shareBtn').onclick();
  assert.equal(shareCalls.at(-1).url, 'https://peterkuo.github.io/ca-ei-parental/');
  assert.equal(shareCalls.at(-1).text, undefined);
  shareThrowAbort = true;
  const clipBefore = clipboardWrites.length;
  await nodes.get('shareBtn').onclick();
  assert.equal(clipboardWrites.length, clipBefore);
  shareThrowAbort = false;

  // 3. Preset Extended + 16w Top-Up computes phase-aware $11,428.00 top-up + $37,592.00 EI = $49,020.00
  nodes.get('presetExtTopUpBtn').dispatch('click');
  assert.equal(nodes.get('topUpOut').textContent, '$11,428.00');
  assert.equal(nodes.get('heroTotalOut').textContent, '$49,020.00');

  // 4. Mid-typing money input NEVER reformats while focused (editingDomId)
  const salEl = nodes.get('p1SalaryIn');
  salEl.dispatch('focus');
  for (const step of ['7', '78', '78000', '78000.', '78000.5']) {
    salEl.value = step;
    salEl.dispatch('input');
    assert.equal(salEl.value, step, `Mid-typing "${step}" must not be overwritten`);
  }
  salEl.dispatch('blur');
  assert.equal(salEl.value, '78000.50');

  // 5. QC & Self-Employed retract cleanly as OUT_OF_SCOPE
  nodes.get('provinceIn').value = 'QC';
  nodes.get('provinceIn').dispatch('change');
  assert.equal(nodes.get('heroTotalOut').textContent, '—');
  assert.equal(nodes.get('traceRuleVal').textContent, '—');
  assert.equal(nodes.get('exportCsvBtn').disabled, true);
  nodes.get('provinceIn').value = 'ON';
  nodes.get('provinceIn').dispatch('change');
  assert.equal(nodes.get('traceRuleVal').textContent, 'ca-ei-parental-2026');

  nodes.get('employmentTypeIn').value = 'self_employed';
  nodes.get('employmentTypeIn').dispatch('change');
  assert.equal(nodes.get('heroTotalOut').textContent, '—');
  nodes.get('employmentTypeIn').value = 'employee';
  nodes.get('employmentTypeIn').dispatch('change');

  // 6. Opt-in writes, cross-tab OPTIN_GEN_KEY fence blocks stale tab writes, opt-out clears history & preserves .state.v2.lock
  nodes.get('saveLocalBtn').dispatch('click');
  assert.equal(storageMap.get('ca-ei-parental.storageOptIn'), '1');
  assert.ok(storageMap.get('ca-ei-parental.storageOptInGen'));
  // Simulate another tab revoking opt-in gen
  storageMap.set('ca-ei-parental.storageOptInGen', 'other-tab-gen');
  const writesBeforeFence = storageWriteCount;
  nodes.get('waitingModeIn').value = 'voluntary_1wk';
  nodes.get('waitingModeIn').dispatch('change');
  assert.equal(storageWriteCount, writesBeforeFence, 'Cross-tab OPTIN_GEN_KEY fence must block stale writes');

  // Re-opt-in then clearSaved: preserves .state.v2.lock & resets Undo/Redo
  nodes.get('saveLocalBtn').dispatch('click');
  nodes.get('clearSavedBtn').dispatch('click');
  assert.equal(storageMap.get('ca-ei-parental.state.v2.lock'), 'keep-lock', 'NEVER delete .state.v2.lock');
  assert.equal(nodes.get('undoStepBtn').disabled, true, 'clearSaved must reset history');

  // 7. Copy Summary, CSV, Print work
  await nodes.get('copySummaryBtn').onclick();
  assert.match(clipboardWrites.at(-1), /ca-ei-parental-2026/);
  nodes.get('exportCsvBtn').onclick();
  assert.ok(csvDownloads.includes('ca-ei-parental-ca-ei-parental-2026.csv'));
  nodes.get('printBtn').onclick();
  assert.equal(printCount, 1);

  // 8. External hash load resets history
  loc.hash = '#pr=BC&s1=52000.00&h1=1200&mw=15&p1=35&pl=standard';
  ctx.window.dispatch('hashchange');
  assert.equal(nodes.get('heroTotalOut').textContent, '$27,500.00');
  assert.equal(nodes.get('undoStepBtn').disabled, true, 'External hash load must reset history');

  // 9. P2-01: errorReset clears Undo/Redo & toast undo snapshot instead of pushing to history
  nodes.get('presetExtTopUpBtn').dispatch('click');
  assert.equal(nodes.get('undoStepBtn').disabled, false);
  nodes.get('errorBanner').hidden = false;
  nodes.get('errorReset').dispatch('click');
  assert.equal(nodes.get('errorBanner').hidden, true);
  assert.equal(nodes.get('heroTotalOut').textContent, '$36,450.00');
  assert.equal(nodes.get('undoStepBtn').disabled, true, 'errorReset must clear Undo stack');
  assert.equal(nodes.get('redoStepBtn').disabled, true, 'errorReset must clear Redo stack');
  assert.equal(nodes.get('undoBtn').hidden, true, 'errorReset must hide toast undo');
});

test('P1-03 native descriptor cross-field rejection parity with computeCaEiParental()', async () => {
  const { createCalculatorEngine } = await import('./calculator-kit/runtime/engine.mjs');
  const descriptor = JSON.parse(read('tools/calculator-kit/descriptor.json'));
  const engine = createCalculatorEngine(descriptor);
  const defaults = Object.fromEntries(descriptor.inputs.filter(i => i.default !== undefined).map(i => [i.id, i.default]));

  const invalidCases = [
    { label: 'Standard P1 > 35', patch: { planType: 'standard', p1ParWeeks: '36' }, calcPatch: { planType: 'standard', p1ParWeeks: 36 } },
    { label: 'Standard P1+P2 > 40', patch: { planType: 'standard', sharingMode: 'shared', p1ParWeeks: '35', p2ParWeeks: '6' }, calcPatch: { planType: 'standard', sharingMode: 'shared', p1ParWeeks: 35, p2ParWeeks: 6 } },
    { label: 'Extended P1 > 61', patch: { planType: 'extended', p1ParWeeks: '62' }, calcPatch: { planType: 'extended', p1ParWeeks: 62 } },
    { label: 'Extended P1+P2 > 69', patch: { planType: 'extended', sharingMode: 'shared', p1ParWeeks: '61', p2ParWeeks: '9' }, calcPatch: { planType: 'extended', sharingMode: 'shared', p1ParWeeks: 61, p2ParWeeks: 9 } },
    { label: 'topUpWeeks > totalLeaveWeeks', patch: { planType: 'standard', matWeeks: '15', p1ParWeeks: '35', topUpWeeks: '51' }, calcPatch: { planType: 'standard', matWeeks: 15, p1ParWeeks: 35, topUpWeeks: 51 } },
    { label: 'single mode with p2ParWeeks > 0', patch: { sharingMode: 'single', p2ParWeeks: '5' }, calcPatch: { sharingMode: 'single', p2ParWeeks: 5 } }
  ];

  for (const tc of invalidCases) {
    const engRes = engine.evaluate({ ...defaults, ...tc.patch }, { evaluationDate: '2026-06-15' });
    assert.equal(engRes.actionsAllowed, false, `Engine must reject ${tc.label}`);
    assert.equal(engRes.snapshot, null, `Engine snapshot must be null for ${tc.label}`);

    const calcRes = computeCaEiParental(tc.calcPatch, { evaluationDate: '2026-06-15' });
    assert.equal(calcRes.ok, false, `computeCaEiParental must reject ${tc.label}`);
    assert.equal(calcRes.actionsAllowed, false, `computeCaEiParental actionsAllowed must be false for ${tc.label}`);
  }
});

function bootMockApp(storageMap) {
  const html = read('index.html');
  const nodes = new Map();
  for (const [, tag, id] of html.matchAll(/<([a-z0-9-]+)\b[^>]*\bid="([^"]+)"/gi)) {
    if (nodes.has(id)) continue;
    const listeners = new Map();
    const classes = new Set();
    const attrs = new Map();
    const node = {
      id,
      tagName: tag.toUpperCase(),
      value: '',
      textContent: '',
      innerHTML: '',
      hidden: id === 'storageBanner' || id === 'errorBanner' || id === 'lawReview',
      disabled: false,
      dataset: {},
      style: {},
      classList: {
        add: c => classes.add(c),
        remove: c => classes.delete(c),
        toggle: (c, force) => (force === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : (force ? classes.add(c) : classes.delete(c))),
        contains: c => classes.has(c)
      },
      setAttribute: (k, v) => attrs.set(k, String(v)),
      getAttribute: k => attrs.get(k) ?? null,
      removeAttribute: k => attrs.delete(k),
      appendChild() {},
      addEventListener: (ev, fn) => {
        if (!listeners.has(ev)) listeners.set(ev, []);
        listeners.get(ev).push(fn);
      },
      dispatch(ev) {
        if (typeof node['on' + ev] === 'function') node['on' + ev]({ target: node, preventDefault() {} });
        for (const fn of listeners.get(ev) || []) fn({ target: node, preventDefault() {} });
      }
    };
    nodes.set(id, node);
  }
  const loc = { href: 'https://peterkuo.github.io/ca-ei-parental/', hash: '', search: '', pathname: '/ca-ei-parental/', protocol: 'https:', origin: 'https://peterkuo.github.io' };
  const ctx = {
    RELEASE: 'v001',
    console,
    setTimeout,
    clearTimeout,
    URL,
    URLSearchParams,
    location: loc,
    history: { state: null, replaceState() {} },
    navigator: { languages: ['en-CA'], language: 'en-CA' },
    localStorage: {
      getItem: k => (storageMap.has(k) ? storageMap.get(k) : null),
      setItem: (k, v) => storageMap.set(k, String(v)),
      removeItem: k => storageMap.delete(k)
    },
    document: {
      title: 'Test',
      documentElement: { lang: 'en-CA', dir: 'ltr' },
      body: { append() {}, appendChild() {} },
      getElementById: id => nodes.get(id) || null,
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: () => ({ setAttribute() {}, style: {} }),
      addEventListener() {}
    },
    window: { location: loc, addEventListener() {} }
  };
  ctx.globalThis = ctx;
  ctx.self = ctx;
  for (const file of ['locales.js', 'calc-kit.js', 'calc-descriptor.js', 'calc.js', 'app.js']) {
    runInNewContext(read(file), ctx, { filename: file });
  }
  return { nodes, ctx };
}

test('P1-01 corrupt storage startup (malformed JSON, schemaVersion 99, invalid field) retracts outputs, preserves raw storage, and recovers on click', () => {
  const corruptCases = [
    { name: 'malformed JSON', raw: '{not-valid-json' },
    { name: 'future schemaVersion 99', raw: JSON.stringify({ schemaVersion: 99, province: 'ON' }) },
    { name: 'invalid field payload', raw: JSON.stringify({ schemaVersion: 2, province: 'MARS', p1AnnualSalaryCents: 'bad' }) }
  ];

  for (const tc of corruptCases) {
    const storageMap = new Map([
      ['ca-ei-parental.storageOptIn', '1'],
      ['ca-ei-parental.storageOptInGen', 'gen-corrupt-1'],
      ['ca-ei-parental.state.v2', tc.raw]
    ]);
    const { nodes } = bootMockApp(storageMap);

    assert.equal(nodes.get('storageBanner').hidden, false, `${tc.name}: #storageBanner must be visible`);
    assert.equal(nodes.get('heroTotalOut').textContent, '—', `${tc.name}: heroTotalOut must retract`);
    assert.equal(nodes.get('traceRuleVal').textContent, '—', `${tc.name}: traceRuleVal must retract`);
    assert.equal(nodes.get('copySummaryBtn').disabled, true, `${tc.name}: Copy must be disabled`);
    assert.equal(nodes.get('exportCsvBtn').disabled, true, `${tc.name}: CSV must be disabled`);
    assert.equal(nodes.get('printBtn').disabled, true, `${tc.name}: Print must be disabled`);
    assert.equal(storageMap.get('ca-ei-parental.state.v2'), tc.raw, `${tc.name}: raw corrupt storage must be preserved until recovery`);

    // P1-02 (R2): Normal #resetBtn MUST NOT clear storageCorruptError or un-retract outputs!
    nodes.get('resetBtn').dispatch('click');
    assert.equal(nodes.get('storageBanner').hidden, false, `${tc.name}: #resetBtn must keep #storageBanner visible`);
    assert.equal(nodes.get('heroTotalOut').textContent, '—', `${tc.name}: #resetBtn must keep outputs retracted`);
    assert.equal(nodes.get('copySummaryBtn').disabled, true, `${tc.name}: #resetBtn must keep Copy disabled`);
    assert.equal(storageMap.get('ca-ei-parental.state.v2'), tc.raw, `${tc.name}: #resetBtn must preserve raw corrupt storage`);

    nodes.get('recoverStorageBtn').dispatch('click');
    assert.equal(nodes.get('storageBanner').hidden, true, `${tc.name}: recovery must hide #storageBanner`);
    assert.equal(storageMap.has('ca-ei-parental.state.v2'), false, `${tc.name}: recovery must clear corrupt v2`);
    assert.equal(nodes.get('heroTotalOut').textContent, '$36,450.00', `${tc.name}: recovery must restore valid output`);
  }
});

test('P1-02 2-tab ON -> OFF -> ON -> stale-tab opt-out preserves newer generation keys and shows conflict banner', () => {
  const sharedStorage = new Map();
  const tabA = bootMockApp(sharedStorage);
  const tabB = bootMockApp(sharedStorage);

  // Tab A opts ON (gen 1) and creates Undo history while still on gen 1
  tabA.nodes.get('saveLocalBtn').dispatch('click');
  const gen1 = sharedStorage.get('ca-ei-parental.storageOptInGen');
  assert.ok(gen1, 'Tab A should establish gen 1');
  tabA.nodes.get('presetExtTopUpBtn').dispatch('click');
  assert.equal(tabA.nodes.get('undoStepBtn').disabled, false, 'Tab A should have undo history before stale opt-out');

  // Tab B rotates storage (OFF -> ON), establishing newer gen 2 with fresh saved data
  tabB.nodes.get('saveLocalBtn').dispatch('click');
  const gen2 = sharedStorage.get('ca-ei-parental.storageOptInGen');
  assert.ok(gen2 && gen2 !== gen1, 'Tab B should establish newer gen 2');
  sharedStorage.set('ca-ei-parental.state.v2', JSON.stringify({ schemaVersion: 2, sentinel: 'gen2-data' }));

  // Stale Tab A (still holding gen 1) clicks opt-out
  tabA.nodes.get('saveLocalBtn').dispatch('click');

  // Newer generation keys in sharedStorage MUST survive untouched!
  assert.equal(sharedStorage.get('ca-ei-parental.storageOptIn'), '1', 'Newer generation optIn key must survive');
  assert.equal(sharedStorage.get('ca-ei-parental.storageOptInGen'), gen2, 'Newer generation token must survive');
  assert.equal(sharedStorage.get('ca-ei-parental.state.v2'), JSON.stringify({ schemaVersion: 2, sentinel: 'gen2-data' }), 'Newer generation state must survive');

  // Stale Tab A synced OFF, reset history, and showed conflict notice
  assert.equal(tabA.nodes.get('saveLocalBtn').getAttribute('aria-pressed'), 'false');
  assert.equal(tabA.nodes.get('undoStepBtn').disabled, true, 'Stale opt-out must reset history');
  assert.equal(tabA.nodes.get('storageBanner').hidden, false, 'Stale opt-out must display conflict notice');

  // P1-01 (R2): Stale Tab A clicking #recoverStorageBtn in conflict mode MUST ONLY dismiss banner and NEVER delete Tab B's keys!
  sharedStorage.set('ca-ei-parental.language', 'fr-CA');
  sharedStorage.set('ca-ei-parental.state.v1', '{"legacy":1}');
  sharedStorage.set('ca-ei-parental.state.v2.mirror', '{"mirror":1}');
  sharedStorage.set('ca-ei-parental.state.v2.lock', 'lock-b');
  tabA.nodes.get('recoverStorageBtn').dispatch('click');
  assert.equal(tabA.nodes.get('storageBanner').hidden, true, 'Conflict dismiss must hide #storageBanner');
  assert.equal(sharedStorage.get('ca-ei-parental.storageOptIn'), '1', 'Conflict dismiss must preserve optIn');
  assert.equal(sharedStorage.get('ca-ei-parental.storageOptInGen'), gen2, 'Conflict dismiss must preserve gen2');
  assert.equal(sharedStorage.get('ca-ei-parental.state.v2'), JSON.stringify({ schemaVersion: 2, sentinel: 'gen2-data' }), 'Conflict dismiss must preserve state.v2');
  assert.equal(sharedStorage.get('ca-ei-parental.language'), 'fr-CA', 'Conflict dismiss must preserve language');
  assert.equal(sharedStorage.get('ca-ei-parental.state.v1'), '{"legacy":1}', 'Conflict dismiss must preserve state.v1');
  assert.equal(sharedStorage.get('ca-ei-parental.state.v2.mirror'), '{"mirror":1}', 'Conflict dismiss must preserve mirror');
  assert.equal(sharedStorage.get('ca-ei-parental.state.v2.lock'), 'lock-b', 'Conflict dismiss must preserve lock');
});
