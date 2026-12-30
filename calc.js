'use strict';

// Single-source-of-truth adapter delegating all Canada 2026 EI Maternity & Parental Benefits
// exact BigInt CAD-cent calculations to calculator-kit v1.1.0 + calc-descriptor.js.
const CaEiParentalCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const P = DESCRIPTOR.params.ca2026;

const LAW_META = Object.freeze({
  region: 'CA',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('isLawReviewDue requires a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'America/Toronto',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  const localDay = Number(`${parts.year}${parts.month}${parts.day}`);
  return localDay >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const MIE_ANNUAL_CENTS = Number(P.mieAnnualCents);         // 6890000 ($68,900.00)
const MWIE_WEEKLY_CENTS = Number(P.mwieWeeklyCents);       // 132500 ($1,325.00)
const MIN_INSURABLE_HOURS = Number(P.minHours);            // 600
const MAX_SALARY_CENTS = Number(P.maxSalaryCents);         // 100000000 ($1,000,000.00)
const MAX_INSURABLE_HOURS = 3000;
const MAX_MAT_WEEKS = 15;
const STD_SINGLE_MAX_WEEKS = 35;
const STD_SHARED_MAX_WEEKS = 40;
const EXT_SINGLE_MAX_WEEKS = 61;
const EXT_SHARED_MAX_WEEKS = 69;
const MAX_TOPUP_PERCENT = 100;
const MAX_TOPUP_WEEKS = 76;

const VALID_PROVINCES = Object.freeze([
  'ON', 'BC', 'AB', 'MB', 'SK', 'NS', 'NB', 'NL', 'PE', 'YT', 'NT', 'NU', 'QC'
]);
const VALID_EMPLOYMENT_TYPES = Object.freeze(['employee', 'self_employed']);
const VALID_PLAN_TYPES = Object.freeze(['standard', 'extended']);
const VALID_WAITING_MODES = Object.freeze(['waived_2026', 'voluntary_1wk']);
const VALID_SHARING_MODES = Object.freeze(['single', 'shared']);
const DEFAULT_EVAL_DATE = '2026-06-15';

const RUNTIME_STATE_ALLOWED_KEYS = Object.freeze([
  'province',
  'employmentType',
  'planType',
  'waitingPeriodMode',
  'sharingMode',
  'p1AnnualSalaryCents',
  'p1InsurableHours',
  'matWeeks',
  'p1ParWeeks',
  'p2AnnualSalaryCents',
  'p2InsurableHours',
  'p2ParWeeks',
  'topUpPercent',
  'topUpWeeks'
]);
const RUNTIME_STATE_KEY_SET = new Set(RUNTIME_STATE_ALLOWED_KEYS);

const RUNTIME_DRAFT_ALLOWED_KEYS = Object.freeze([
  'p1AnnualSalaryCad',
  'p1InsurableHours',
  'matWeeks',
  'p1ParWeeks',
  'p2AnnualSalaryCad',
  'p2InsurableHours',
  'p2ParWeeks',
  'topUpPercent',
  'topUpWeeks'
]);
const RUNTIME_DRAFT_KEY_SET = new Set(RUNTIME_DRAFT_ALLOWED_KEYS);

const COMPUTE_INPUT_ALLOWED_KEYS = Object.freeze([
  'province',
  'employmentType',
  'planType',
  'waitingPeriodMode',
  'sharingMode',
  'p1AnnualSalaryCad',
  'p1AnnualSalaryCents',
  'p1InsurableHours',
  'matWeeks',
  'p1ParWeeks',
  'p2AnnualSalaryCad',
  'p2AnnualSalaryCents',
  'p2InsurableHours',
  'p2ParWeeks',
  'topUpPercent',
  'topUpWeeks',
  'evaluationDate'
]);
const COMPUTE_INPUT_KEY_SET = new Set(COMPUTE_INPUT_ALLOWED_KEYS);

const OPTIONS_ALLOWED_KEYS = Object.freeze(['evaluationDate', 'now']);
const OPTIONS_KEY_SET = new Set(OPTIONS_ALLOWED_KEYS);

const HASH_ALLOWED_KEYS = Object.freeze([
  'pr', 'em', 'pl', 'wt', 'sh', 's1', 'h1', 'mw', 'p1', 's2', 'h2', 'p2', 'tp', 'tw'
]);
const HASH_KEY_SET = new Set(HASH_ALLOWED_KEYS);

const DEFAULT_STATE = Object.freeze({
  province: 'ON',
  employmentType: 'employee',
  planType: 'standard',
  waitingPeriodMode: 'waived_2026',
  sharingMode: 'single',
  p1AnnualSalaryCents: 7500000,
  p1InsurableHours: 1800,
  matWeeks: 15,
  p1ParWeeks: 35,
  p2AnnualSalaryCents: 5200000,
  p2InsurableHours: 1500,
  p2ParWeeks: 0,
  topUpPercent: 0,
  topUpWeeks: 0
});

const SCENARIO_PRESETS = Object.freeze({
  stdSingleMax2026: DEFAULT_STATE,
  extTopUp16wk: Object.freeze({
    province: 'ON',
    employmentType: 'employee',
    planType: 'extended',
    waitingPeriodMode: 'waived_2026',
    sharingMode: 'single',
    p1AnnualSalaryCents: 7800000,
    p1InsurableHours: 1950,
    matWeeks: 15,
    p1ParWeeks: 61,
    p2AnnualSalaryCents: 5200000,
    p2InsurableHours: 1500,
    p2ParWeeks: 0,
    topUpPercent: 95,
    topUpWeeks: 16
  }),
  sharedBonusStd: Object.freeze({
    province: 'AB',
    employmentType: 'employee',
    planType: 'standard',
    waitingPeriodMode: 'waived_2026',
    sharingMode: 'shared',
    p1AnnualSalaryCents: 7000000,
    p1InsurableHours: 1800,
    matWeeks: 15,
    p1ParWeeks: 35,
    p2AnnualSalaryCents: 5200000,
    p2InsurableHours: 1500,
    p2ParWeeks: 5,
    topUpPercent: 0,
    topUpWeeks: 0
  }),
  belowMieSingle: Object.freeze({
    province: 'BC',
    employmentType: 'employee',
    planType: 'standard',
    waitingPeriodMode: 'waived_2026',
    sharingMode: 'single',
    p1AnnualSalaryCents: 5200000,
    p1InsurableHours: 1200,
    matWeeks: 15,
    p1ParWeeks: 35,
    p2AnnualSalaryCents: 5200000,
    p2InsurableHours: 1500,
    p2ParWeeks: 0,
    topUpPercent: 0,
    topUpWeeks: 0
  })
});

function isFrenchLocale(lang) {
  return typeof lang === 'string' && lang.toLowerCase().startsWith('fr');
}

function fmtCadCents(cents, lang = 'en-CA') {
  const fr = isFrenchLocale(lang);
  return CK.formatMinorCurrencyBigInt(cents, {
    digits: 2,
    decimal: fr ? ',' : '.',
    group: fr ? '\u00a0' : ',',
    symbol: '$',
    symbolPosition: fr ? 'suffix' : 'prefix',
    space: fr ? '\u00a0' : '',
    signed: false
  });
}

function fmtSignedCadCents(cents, lang = 'en-CA') {
  const fr = isFrenchLocale(lang);
  return CK.formatMinorCurrencyBigInt(cents, {
    digits: 2,
    decimal: fr ? ',' : '.',
    group: fr ? '\u00a0' : ',',
    symbol: '$',
    symbolPosition: fr ? 'suffix' : 'prefix',
    space: fr ? '\u00a0' : '',
    signed: true
  });
}

function fmtCad(major, lang = 'en-CA') {
  const minor = CK.roundMajorNumberToMinorBigInt(major, 2, 'HALF_UP');
  return fmtCadCents(minor, lang);
}

function formatCentsForInput(cents) {
  return CK.formatMinorCurrencyBigInt(cents, {
    digits: 2,
    decimal: '.',
    group: '',
    symbol: '',
    signed: false
  });
}

function parseCadCentsStrict(raw, { min = 0, max = MAX_SALARY_CENTS } = {}) {
  if (raw === undefined || raw === null || typeof raw !== 'string') return { ok: false };
  const trimmed = raw.trim();
  const normalized = trimmed.includes(',') && !trimmed.includes('.') ? trimmed.replace(',', '.') : trimmed;
  const parsed = CK.parseStrictInputNumber(normalized, {
    digits: 2,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') return { ok: false };
  return { ok: true, value: Number(parsed.value) };
}

function parseIntStrict(raw, { min = 0, max = 3000 } = {}) {
  if (raw === undefined || raw === null) return { ok: false };
  const str = typeof raw === 'number' && Number.isSafeInteger(raw) ? String(raw) : raw;
  if (typeof str !== 'string') return { ok: false };
  const parsed = CK.parseStrictInputNumber(str, {
    digits: 0,
    decimal: '.',
    group: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') return { ok: false };
  return { ok: true, value: Number(parsed.value) };
}

function assertSafeIntInRange(val, min, max, label) {
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val < min || val > max) {
    throw new RangeError(`${label} must be a safe integer in [${min}, ${max}]`);
  }
  return val;
}

function normalizeStateRuntime(input = {}) {
  CK.assertPlainObjectKeys(input, RUNTIME_STATE_KEY_SET, {
    allowUndefinedValues: false,
    rejectAccessors: true,
    label: 'state'
  });
  const m = { ...DEFAULT_STATE, ...input };
  if (!VALID_PROVINCES.includes(m.province)) throw new RangeError(`Invalid province: ${m.province}`);
  if (!VALID_EMPLOYMENT_TYPES.includes(m.employmentType)) throw new RangeError(`Invalid employmentType: ${m.employmentType}`);
  if (!VALID_PLAN_TYPES.includes(m.planType)) throw new RangeError(`Invalid planType: ${m.planType}`);
  if (!VALID_WAITING_MODES.includes(m.waitingPeriodMode)) throw new RangeError(`Invalid waitingPeriodMode: ${m.waitingPeriodMode}`);
  if (!VALID_SHARING_MODES.includes(m.sharingMode)) throw new RangeError(`Invalid sharingMode: ${m.sharingMode}`);

  assertSafeIntInRange(m.p1AnnualSalaryCents, 0, MAX_SALARY_CENTS, 'p1AnnualSalaryCents');
  assertSafeIntInRange(m.p1InsurableHours, 0, MAX_INSURABLE_HOURS, 'p1InsurableHours');
  assertSafeIntInRange(m.matWeeks, 0, MAX_MAT_WEEKS, 'matWeeks');
  assertSafeIntInRange(m.p1ParWeeks, 0, EXT_SINGLE_MAX_WEEKS, 'p1ParWeeks');
  assertSafeIntInRange(m.p2AnnualSalaryCents, 0, MAX_SALARY_CENTS, 'p2AnnualSalaryCents');
  assertSafeIntInRange(m.p2InsurableHours, 0, MAX_INSURABLE_HOURS, 'p2InsurableHours');
  assertSafeIntInRange(m.p2ParWeeks, 0, EXT_SINGLE_MAX_WEEKS, 'p2ParWeeks');
  assertSafeIntInRange(m.topUpPercent, 0, MAX_TOPUP_PERCENT, 'topUpPercent');
  assertSafeIntInRange(m.topUpWeeks, 0, MAX_TOPUP_WEEKS, 'topUpWeeks');

  return Object.freeze({
    province: m.province,
    employmentType: m.employmentType,
    planType: m.planType,
    waitingPeriodMode: m.waitingPeriodMode,
    sharingMode: m.sharingMode,
    p1AnnualSalaryCents: m.p1AnnualSalaryCents,
    p1InsurableHours: m.p1InsurableHours,
    matWeeks: m.matWeeks,
    p1ParWeeks: m.p1ParWeeks,
    p2AnnualSalaryCents: m.p2AnnualSalaryCents,
    p2InsurableHours: m.p2InsurableHours,
    p2ParWeeks: m.p2ParWeeks,
    topUpPercent: m.topUpPercent,
    topUpWeeks: m.topUpWeeks
  });
}

function encodeScenarioHash(stateInput) {
  const s = normalizeStateRuntime(stateInput);
  const parts = [
    `pr=${encodeURIComponent(s.province)}`,
    `em=${encodeURIComponent(s.employmentType)}`,
    `pl=${encodeURIComponent(s.planType)}`,
    `wt=${encodeURIComponent(s.waitingPeriodMode)}`,
    `sh=${encodeURIComponent(s.sharingMode)}`,
    `s1=${encodeURIComponent(formatCentsForInput(s.p1AnnualSalaryCents))}`,
    `h1=${encodeURIComponent(String(s.p1InsurableHours))}`,
    `mw=${encodeURIComponent(String(s.matWeeks))}`,
    `p1=${encodeURIComponent(String(s.p1ParWeeks))}`,
    `s2=${encodeURIComponent(formatCentsForInput(s.p2AnnualSalaryCents))}`,
    `h2=${encodeURIComponent(String(s.p2InsurableHours))}`,
    `p2=${encodeURIComponent(String(s.p2ParWeeks))}`,
    `tp=${encodeURIComponent(String(s.topUpPercent))}`,
    `tw=${encodeURIComponent(String(s.topUpWeeks))}`
  ];
  return '#' + parts.join('&');
}

function parseScenarioHashStatus(rawHash) {
  const parsed = CK.parseStrictScenarioHash(rawHash, HASH_KEY_SET);
  if (parsed.status === 'empty') {
    return { status: 'empty', state: null, reason: null };
  }
  if (parsed.status !== 'valid') {
    return { status: 'invalid', state: null, reason: parsed.reason || 'invalid-hash' };
  }
  const p = parsed.params;
  const next = { ...DEFAULT_STATE };

  if (Object.prototype.hasOwnProperty.call(p, 'pr')) {
    if (!VALID_PROVINCES.includes(p.pr)) return { status: 'invalid', state: null, reason: 'invalid-province' };
    next.province = p.pr;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'em')) {
    if (!VALID_EMPLOYMENT_TYPES.includes(p.em)) return { status: 'invalid', state: null, reason: 'invalid-employment' };
    next.employmentType = p.em;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'pl')) {
    if (!VALID_PLAN_TYPES.includes(p.pl)) return { status: 'invalid', state: null, reason: 'invalid-plan' };
    next.planType = p.pl;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'wt')) {
    if (!VALID_WAITING_MODES.includes(p.wt)) return { status: 'invalid', state: null, reason: 'invalid-waiting-mode' };
    next.waitingPeriodMode = p.wt;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'sh')) {
    if (!VALID_SHARING_MODES.includes(p.sh)) return { status: 'invalid', state: null, reason: 'invalid-sharing-mode' };
    next.sharingMode = p.sh;
  }
  if (Object.prototype.hasOwnProperty.call(p, 's1')) {
    const r = parseCadCentsStrict(p.s1, { min: 0, max: MAX_SALARY_CENTS });
    if (!r.ok) return { status: 'invalid', state: null, reason: 'invalid-p1-salary' };
    next.p1AnnualSalaryCents = r.value;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'h1')) {
    const r = parseIntStrict(p.h1, { min: 0, max: MAX_INSURABLE_HOURS });
    if (!r.ok) return { status: 'invalid', state: null, reason: 'invalid-p1-hours' };
    next.p1InsurableHours = r.value;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'mw')) {
    const r = parseIntStrict(p.mw, { min: 0, max: MAX_MAT_WEEKS });
    if (!r.ok) return { status: 'invalid', state: null, reason: 'invalid-mat-weeks' };
    next.matWeeks = r.value;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'p1')) {
    const r = parseIntStrict(p.p1, { min: 0, max: EXT_SINGLE_MAX_WEEKS });
    if (!r.ok) return { status: 'invalid', state: null, reason: 'invalid-p1-par-weeks' };
    next.p1ParWeeks = r.value;
  }
  if (Object.prototype.hasOwnProperty.call(p, 's2')) {
    const r = parseCadCentsStrict(p.s2, { min: 0, max: MAX_SALARY_CENTS });
    if (!r.ok) return { status: 'invalid', state: null, reason: 'invalid-p2-salary' };
    next.p2AnnualSalaryCents = r.value;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'h2')) {
    const r = parseIntStrict(p.h2, { min: 0, max: MAX_INSURABLE_HOURS });
    if (!r.ok) return { status: 'invalid', state: null, reason: 'invalid-p2-hours' };
    next.p2InsurableHours = r.value;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'p2')) {
    const r = parseIntStrict(p.p2, { min: 0, max: EXT_SINGLE_MAX_WEEKS });
    if (!r.ok) return { status: 'invalid', state: null, reason: 'invalid-p2-par-weeks' };
    next.p2ParWeeks = r.value;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'tp')) {
    const r = parseIntStrict(p.tp, { min: 0, max: MAX_TOPUP_PERCENT });
    if (!r.ok) return { status: 'invalid', state: null, reason: 'invalid-topup-percent' };
    next.topUpPercent = r.value;
  }
  if (Object.prototype.hasOwnProperty.call(p, 'tw')) {
    const r = parseIntStrict(p.tw, { min: 0, max: MAX_TOPUP_WEEKS });
    if (!r.ok) return { status: 'invalid', state: null, reason: 'invalid-topup-weeks' };
    next.topUpWeeks = r.value;
  }

  return { status: 'valid', state: Object.freeze(next), reason: null };
}

function parseScenarioHash(rawHash) {
  const res = parseScenarioHashStatus(rawHash);
  return res.status === 'valid' ? res.state : null;
}

function makeFail(errorField, reason, { outOfScope = false } = {}) {
  return Object.freeze({
    ok: false,
    actionsAllowed: false,
    outOfScope,
    errorField,
    reason,
    snapshot: null
  });
}

function resolveMoneyField(rawInput, cadKey, centsKey, defaultCents, maxCents) {
  const hasCad = Object.prototype.hasOwnProperty.call(rawInput, cadKey);
  const hasCents = Object.prototype.hasOwnProperty.call(rawInput, centsKey);
  if (hasCad && hasCents) {
    return { ok: false, errorField: cadKey, reason: `conflicting-${cadKey}-fields` };
  }
  if (hasCents) {
    const v = rawInput[centsKey];
    if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < 0 || v > maxCents) {
      return { ok: false, errorField: centsKey, reason: `invalid-${centsKey}` };
    }
    return { ok: true, str: formatCentsForInput(v) };
  }
  if (hasCad) {
    if (typeof rawInput[cadKey] !== 'string') {
      return { ok: false, errorField: cadKey, reason: `invalid-${cadKey}-string` };
    }
    const r = parseCadCentsStrict(rawInput[cadKey], { min: 0, max: maxCents });
    if (!r.ok) return { ok: false, errorField: cadKey, reason: `invalid-${cadKey}` };
    return { ok: true, str: formatCentsForInput(r.value) };
  }
  return { ok: true, str: formatCentsForInput(defaultCents) };
}

function computeCaEiParental(rawInput = {}, options = {}) {
  try {
    CK.assertPlainObjectKeys(rawInput, COMPUTE_INPUT_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'input'
    });
    CK.assertPlainObjectKeys(options, OPTIONS_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'options'
    });
  } catch (err) {
    return makeFail('input', err.message);
  }

  const dateRes = CK.resolveEvaluationDateStrict(rawInput.evaluationDate, options.evaluationDate, DEFAULT_EVAL_DATE);
  if (!dateRes.ok) {
    return makeFail('evaluationDate', dateRes.reason);
  }
  const evalDate = dateRes.date;

  const province = Object.prototype.hasOwnProperty.call(rawInput, 'province')
    ? rawInput.province
    : DEFAULT_STATE.province;
  if (!VALID_PROVINCES.includes(province)) {
    return makeFail('province', 'invalid-province');
  }
  // P2-01: Québec residents are OUT_OF_SCOPE (EIR §76.09 -> QPIP/RQAP), NOT declared legally ineligible
  if (province === 'QC') {
    return makeFail('province', 'QUEBEC_QPIP_OUT_OF_SCOPE', { outOfScope: true });
  }

  const employmentType = Object.prototype.hasOwnProperty.call(rawInput, 'employmentType')
    ? rawInput.employmentType
    : DEFAULT_STATE.employmentType;
  if (!VALID_EMPLOYMENT_TYPES.includes(employmentType)) {
    return makeFail('employmentType', 'invalid-employment-type');
  }
  // P1-01: Self-employed workers are OUT_OF_SCOPE (separate voluntary EI regime, not 600-hour employee test)
  if (employmentType === 'self_employed') {
    return makeFail('employmentType', 'SELF_EMPLOYED_OUT_OF_SCOPE', { outOfScope: true });
  }

  const planType = Object.prototype.hasOwnProperty.call(rawInput, 'planType')
    ? rawInput.planType
    : DEFAULT_STATE.planType;
  if (!VALID_PLAN_TYPES.includes(planType)) {
    return makeFail('planType', 'invalid-plan-type');
  }

  const waitingPeriodMode = Object.prototype.hasOwnProperty.call(rawInput, 'waitingPeriodMode')
    ? rawInput.waitingPeriodMode
    : DEFAULT_STATE.waitingPeriodMode;
  if (!VALID_WAITING_MODES.includes(waitingPeriodMode)) {
    return makeFail('waitingPeriodMode', 'invalid-waiting-period-mode');
  }

  const sharingMode = Object.prototype.hasOwnProperty.call(rawInput, 'sharingMode')
    ? rawInput.sharingMode
    : DEFAULT_STATE.sharingMode;
  if (!VALID_SHARING_MODES.includes(sharingMode)) {
    return makeFail('sharingMode', 'invalid-sharing-mode');
  }

  const sal1Res = resolveMoneyField(rawInput, 'p1AnnualSalaryCad', 'p1AnnualSalaryCents', DEFAULT_STATE.p1AnnualSalaryCents, MAX_SALARY_CENTS);
  if (!sal1Res.ok) return makeFail(sal1Res.errorField, sal1Res.reason);

  const hrs1Res = Object.prototype.hasOwnProperty.call(rawInput, 'p1InsurableHours')
    ? parseIntStrict(rawInput.p1InsurableHours, { min: 0, max: MAX_INSURABLE_HOURS })
    : { ok: true, value: DEFAULT_STATE.p1InsurableHours };
  if (!hrs1Res.ok) return makeFail('p1InsurableHours', 'invalid-p1-insurable-hours');

  const matRes = Object.prototype.hasOwnProperty.call(rawInput, 'matWeeks')
    ? parseIntStrict(rawInput.matWeeks, { min: 0, max: MAX_MAT_WEEKS })
    : { ok: true, value: DEFAULT_STATE.matWeeks };
  if (!matRes.ok) return makeFail('matWeeks', 'invalid-mat-weeks');

  const p1ParRes = Object.prototype.hasOwnProperty.call(rawInput, 'p1ParWeeks')
    ? parseIntStrict(rawInput.p1ParWeeks, { min: 0, max: EXT_SINGLE_MAX_WEEKS })
    : { ok: true, value: DEFAULT_STATE.p1ParWeeks };
  if (!p1ParRes.ok) return makeFail('p1ParWeeks', 'invalid-p1-par-weeks');

  const sal2Res = resolveMoneyField(rawInput, 'p2AnnualSalaryCad', 'p2AnnualSalaryCents', DEFAULT_STATE.p2AnnualSalaryCents, MAX_SALARY_CENTS);
  if (!sal2Res.ok) return makeFail(sal2Res.errorField, sal2Res.reason);

  const hrs2Res = Object.prototype.hasOwnProperty.call(rawInput, 'p2InsurableHours')
    ? parseIntStrict(rawInput.p2InsurableHours, { min: 0, max: MAX_INSURABLE_HOURS })
    : { ok: true, value: DEFAULT_STATE.p2InsurableHours };
  if (!hrs2Res.ok) return makeFail('p2InsurableHours', 'invalid-p2-insurable-hours');

  const p2ParRes = Object.prototype.hasOwnProperty.call(rawInput, 'p2ParWeeks')
    ? parseIntStrict(rawInput.p2ParWeeks, { min: 0, max: EXT_SINGLE_MAX_WEEKS })
    : { ok: true, value: DEFAULT_STATE.p2ParWeeks };
  if (!p2ParRes.ok) return makeFail('p2ParWeeks', 'invalid-p2-par-weeks');

  const tuPctRes = Object.prototype.hasOwnProperty.call(rawInput, 'topUpPercent')
    ? parseIntStrict(rawInput.topUpPercent, { min: 0, max: MAX_TOPUP_PERCENT })
    : { ok: true, value: DEFAULT_STATE.topUpPercent };
  if (!tuPctRes.ok) return makeFail('topUpPercent', 'invalid-topup-percent');

  const tuWksRes = Object.prototype.hasOwnProperty.call(rawInput, 'topUpWeeks')
    ? parseIntStrict(rawInput.topUpWeeks, { min: 0, max: MAX_TOPUP_WEEKS })
    : { ok: true, value: DEFAULT_STATE.topUpWeeks };
  if (!tuWksRes.ok) return makeFail('topUpWeeks', 'invalid-topup-weeks');

  // Strict cross-field contradiction guards (R266 — NEVER silently clamp!)
  const singleCap = planType === 'extended' ? EXT_SINGLE_MAX_WEEKS : STD_SINGLE_MAX_WEEKS;
  const sharedCap = planType === 'extended' ? EXT_SHARED_MAX_WEEKS : STD_SHARED_MAX_WEEKS;
  if (p1ParRes.value > singleCap) {
    return makeFail('p1ParWeeks', planType === 'extended' ? 'p1-par-exceeds-61' : 'p1-par-exceeds-35');
  }
  if (sharingMode === 'single' && p2ParRes.value > 0) {
    return makeFail('p2ParWeeks', 'single-mode-p2-par-nonzero');
  }
  const effectiveP2Par = sharingMode === 'shared' ? p2ParRes.value : 0;
  if (sharingMode === 'shared') {
    if (p2ParRes.value > singleCap) {
      return makeFail('p2ParWeeks', planType === 'extended' ? 'p2-par-exceeds-61' : 'p2-par-exceeds-35');
    }
    if (p1ParRes.value + p2ParRes.value > sharedCap) {
      return makeFail('p2ParWeeks', planType === 'extended' ? 'shared-par-exceeds-69' : 'shared-par-exceeds-40');
    }
  }
  const p1TotalLeaveWeeks = matRes.value + p1ParRes.value;
  if (tuWksRes.value > p1TotalLeaveWeeks) {
    return makeFail('topUpWeeks', 'topup-weeks-exceed-p1-leave');
  }

  const engineInput = {
    province,
    employmentType,
    planType,
    waitingPeriodMode,
    sharingMode,
    p1AnnualSalaryCad: sal1Res.str,
    p1InsurableHours: String(hrs1Res.value),
    matWeeks: String(matRes.value),
    p1ParWeeks: String(p1ParRes.value),
    p2AnnualSalaryCad: sal2Res.str,
    p2InsurableHours: String(hrs2Res.value),
    p2ParWeeks: String(effectiveP2Par),
    topUpPercent: String(tuPctRes.value),
    topUpWeeks: String(tuWksRes.value)
  };

  const res = kitEngine.evaluate(engineInput, { evaluationDate: evalDate });
  if (!res.actionsAllowed || !res.snapshot) {
    return makeFail(res.errorField || 'input', res.reason || 'evaluation-failed');
  }

  const o = res.snapshot.outputs;
  const num = v => (typeof v === 'bigint' ? Number(v) : v);

  return Object.freeze({
    ok: true,
    actionsAllowed: true,
    outOfScope: false,
    errorField: null,
    reason: null,
    ruleSetId: res.snapshot.ruleSetId,
    evaluationDate: evalDate,
    snapshot: res.snapshot,
    p1Eligible: Boolean(o.p1Eligible),
    p2Eligible: Boolean(o.p2Eligible),
    p1HoursShortfall: num(o.p1HoursShortfall),
    p2HoursShortfall: num(o.p2HoursShortfall),
    p1NormalWeeklyCents: num(o.p1NormalWeeklyCents),
    p1InsurableWeeklyCents: num(o.p1InsurableWeeklyCents),
    p1WeeklyMatCents: num(o.p1WeeklyMatCents),
    p1WeeklyStdParCents: num(o.p1WeeklyStdParCents),
    p1WeeklyExtParCents: num(o.p1WeeklyExtParCents),
    p1WeeklyParCents: num(o.p1WeeklyParCents),
    p2WeeklyParCents: num(o.p2WeeklyParCents),
    effMatWeeks: num(o.effMatWeeks),
    effP1ParWeeks: num(o.effP1ParWeeks),
    effP2ParWeeks: num(o.effP2ParWeeks),
    matTotalCents: num(o.matTotalCents),
    p1ParTotalCents: num(o.p1ParTotalCents),
    p1TotalEiCents: num(o.p1TotalEiCents),
    p2ParTotalCents: num(o.p2ParTotalCents),
    totalEiCents: num(o.totalEiCents),
    totalPaidWeeks: num(o.totalPaidWeeks),
    waitingWeeks: num(o.waitingWeeks),
    p1CalendarWeeks: num(o.p1CalendarWeeks),
    bonusWeeksUnlocked: num(o.bonusWeeksUnlocked),
    targetWeeklyCents: num(o.targetWeeklyCents),
    topUpMatWeeks: num(o.topUpMatWeeks),
    topUpParWeeks: num(o.topUpParWeeks),
    weeklyTopUpMatCents: num(o.weeklyTopUpMatCents),
    weeklyTopUpParCents: num(o.weeklyTopUpParCents),
    totalTopUpCents: num(o.totalTopUpCents),
    combinedGrossCents: num(o.combinedGrossCents),
    benchStdTotalEiCents: num(o.benchStdTotalEiCents),
    benchExtTotalEiCents: num(o.benchExtTotalEiCents),
    extMinusStdBenchCents: num(o.extMinusStdBenchCents)
  });
}

function evaluateRuntimeWithDrafts(stateInput = {}, drafts = {}, options = {}) {
  try {
    CK.assertPlainObjectKeys(stateInput, RUNTIME_STATE_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'state'
    });
    CK.assertPlainObjectKeys(drafts, RUNTIME_DRAFT_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'drafts'
    });
    CK.assertPlainObjectKeys(options, OPTIONS_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'options'
    });
  } catch (err) {
    return makeFail('input', err.message);
  }

  let s;
  try {
    s = normalizeStateRuntime(stateInput);
  } catch (err) {
    return makeFail('state', err.message);
  }

  const input = {
    province: s.province,
    employmentType: s.employmentType,
    planType: s.planType,
    waitingPeriodMode: s.waitingPeriodMode,
    sharingMode: s.sharingMode
  };

  if (Object.prototype.hasOwnProperty.call(drafts, 'p1AnnualSalaryCad')) {
    input.p1AnnualSalaryCad = drafts.p1AnnualSalaryCad;
  } else {
    input.p1AnnualSalaryCents = s.p1AnnualSalaryCents;
  }
  input.p1InsurableHours = Object.prototype.hasOwnProperty.call(drafts, 'p1InsurableHours')
    ? drafts.p1InsurableHours : s.p1InsurableHours;
  input.matWeeks = Object.prototype.hasOwnProperty.call(drafts, 'matWeeks')
    ? drafts.matWeeks : s.matWeeks;
  input.p1ParWeeks = Object.prototype.hasOwnProperty.call(drafts, 'p1ParWeeks')
    ? drafts.p1ParWeeks : s.p1ParWeeks;

  if (s.sharingMode === 'shared') {
    if (Object.prototype.hasOwnProperty.call(drafts, 'p2AnnualSalaryCad')) {
      input.p2AnnualSalaryCad = drafts.p2AnnualSalaryCad;
    } else {
      input.p2AnnualSalaryCents = s.p2AnnualSalaryCents;
    }
    input.p2InsurableHours = Object.prototype.hasOwnProperty.call(drafts, 'p2InsurableHours')
      ? drafts.p2InsurableHours : s.p2InsurableHours;
    input.p2ParWeeks = Object.prototype.hasOwnProperty.call(drafts, 'p2ParWeeks')
      ? drafts.p2ParWeeks : s.p2ParWeeks;
  } else {
    input.p2AnnualSalaryCents = s.p2AnnualSalaryCents;
    input.p2InsurableHours = s.p2InsurableHours;
    input.p2ParWeeks = 0;
  }

  input.topUpPercent = Object.prototype.hasOwnProperty.call(drafts, 'topUpPercent')
    ? drafts.topUpPercent : s.topUpPercent;
  input.topUpWeeks = Object.prototype.hasOwnProperty.call(drafts, 'topUpWeeks')
    ? drafts.topUpWeeks : s.topUpWeeks;

  return computeCaEiParental(input, options);
}

return Object.freeze({
  LAW_META,
  isLawReviewDue,
  MIE_ANNUAL_CENTS,
  MWIE_WEEKLY_CENTS,
  MIN_INSURABLE_HOURS,
  MAX_SALARY_CENTS,
  MAX_INSURABLE_HOURS,
  MAX_MAT_WEEKS,
  STD_SINGLE_MAX_WEEKS,
  STD_SHARED_MAX_WEEKS,
  EXT_SINGLE_MAX_WEEKS,
  EXT_SHARED_MAX_WEEKS,
  MAX_TOPUP_PERCENT,
  MAX_TOPUP_WEEKS,
  VALID_PROVINCES,
  VALID_EMPLOYMENT_TYPES,
  VALID_PLAN_TYPES,
  VALID_WAITING_MODES,
  VALID_SHARING_MODES,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtCad,
  fmtCadCents,
  fmtSignedCadCents,
  formatCentsForInput,
  parseCadCentsStrict,
  parseIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  computeCaEiParental,
  evaluateRuntimeWithDrafts
});
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = CaEiParentalCalc;
}
