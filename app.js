'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof CaEiParentalCalc !== 'undefined' ? CaEiParentalCalc : null);
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);

if (!calcMod || !CK) {
  throw new Error('CaEiParentalCalc (calc.js) and CalculatorKit (calc-kit.js) must be loaded before app.js');
}

const {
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
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);
  const APP_ID = 'ca-ei-parental';
  const OPTIN_KEY = `${APP_ID}.storageOptIn`;
  const OPTIN_GEN_KEY = `${APP_ID}.storageOptInGen`;
  const LANG_KEY = `${APP_ID}.language`;

  // R266 guardrail: EVERY derived output node (including #traceRuleVal) retracts to '—' on any invalid/OOS state.
  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroTotalOut', 'heroSubOut',
    'barStdVal', 'barExtVal', 'barEiVal', 'barTopUpVal',
    'matOut', 'matSub',
    'parOut', 'parSub',
    'topUpOut', 'topUpSub',
    'durationOut', 'durationSub',
    'weeklyRatesOut', 'stdVsExtOut', 'topUpPhaseOut', 'eligDetailOut',
    'traceRuleVal'
  ]);

  const BAR_FILL_IDS = Object.freeze(['barStdFill', 'barExtFill', 'barEiFill', 'barTopUpFill']);

  function safeStorageNormalize(raw) {
    const obj = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const validInt = (v, min, max, fb) =>
      typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max ? v : fb;
    return {
      province: VALID_PROVINCES.includes(obj.province) ? obj.province : DEFAULT_STATE.province,
      employmentType: VALID_EMPLOYMENT_TYPES.includes(obj.employmentType) ? obj.employmentType : DEFAULT_STATE.employmentType,
      planType: VALID_PLAN_TYPES.includes(obj.planType) ? obj.planType : DEFAULT_STATE.planType,
      waitingPeriodMode: VALID_WAITING_MODES.includes(obj.waitingPeriodMode) ? obj.waitingPeriodMode : DEFAULT_STATE.waitingPeriodMode,
      sharingMode: VALID_SHARING_MODES.includes(obj.sharingMode) ? obj.sharingMode : DEFAULT_STATE.sharingMode,
      p1AnnualSalaryCents: validInt(obj.p1AnnualSalaryCents, 0, MAX_SALARY_CENTS, DEFAULT_STATE.p1AnnualSalaryCents),
      p1InsurableHours: validInt(obj.p1InsurableHours, 0, MAX_INSURABLE_HOURS, DEFAULT_STATE.p1InsurableHours),
      matWeeks: validInt(obj.matWeeks, 0, MAX_MAT_WEEKS, DEFAULT_STATE.matWeeks),
      p1ParWeeks: validInt(obj.p1ParWeeks, 0, EXT_SINGLE_MAX_WEEKS, DEFAULT_STATE.p1ParWeeks),
      p2AnnualSalaryCents: validInt(obj.p2AnnualSalaryCents, 0, MAX_SALARY_CENTS, DEFAULT_STATE.p2AnnualSalaryCents),
      p2InsurableHours: validInt(obj.p2InsurableHours, 0, MAX_INSURABLE_HOURS, DEFAULT_STATE.p2InsurableHours),
      p2ParWeeks: validInt(obj.p2ParWeeks, 0, EXT_SINGLE_MAX_WEEKS, DEFAULT_STATE.p2ParWeeks),
      topUpPercent: validInt(obj.topUpPercent, 0, MAX_TOPUP_PERCENT, DEFAULT_STATE.topUpPercent),
      topUpWeeks: validInt(obj.topUpWeeks, 0, MAX_TOPUP_WEEKS, DEFAULT_STATE.topUpWeeks)
    };
  }

  // v1.1.0 Guardrail: createStrictStateSchema enum fields MUST use `options: [...]` (NOT `values`).
  const stateSchema = CK.createStrictStateSchema({
    province: { type: 'enum', options: [...VALID_PROVINCES], default: DEFAULT_STATE.province },
    employmentType: { type: 'enum', options: [...VALID_EMPLOYMENT_TYPES], default: DEFAULT_STATE.employmentType },
    planType: { type: 'enum', options: [...VALID_PLAN_TYPES], default: DEFAULT_STATE.planType },
    waitingPeriodMode: { type: 'enum', options: [...VALID_WAITING_MODES], default: DEFAULT_STATE.waitingPeriodMode },
    sharingMode: { type: 'enum', options: [...VALID_SHARING_MODES], default: DEFAULT_STATE.sharingMode },
    p1AnnualSalaryCents: { type: 'int', min: 0, max: MAX_SALARY_CENTS, default: DEFAULT_STATE.p1AnnualSalaryCents, v2String: true },
    p1InsurableHours: { type: 'int', min: 0, max: MAX_INSURABLE_HOURS, default: DEFAULT_STATE.p1InsurableHours },
    matWeeks: { type: 'int', min: 0, max: MAX_MAT_WEEKS, default: DEFAULT_STATE.matWeeks },
    p1ParWeeks: { type: 'int', min: 0, max: EXT_SINGLE_MAX_WEEKS, default: DEFAULT_STATE.p1ParWeeks },
    p2AnnualSalaryCents: { type: 'int', min: 0, max: MAX_SALARY_CENTS, default: DEFAULT_STATE.p2AnnualSalaryCents, v2String: true },
    p2InsurableHours: { type: 'int', min: 0, max: MAX_INSURABLE_HOURS, default: DEFAULT_STATE.p2InsurableHours },
    p2ParWeeks: { type: 'int', min: 0, max: EXT_SINGLE_MAX_WEEKS, default: DEFAULT_STATE.p2ParWeeks },
    topUpPercent: { type: 'int', min: 0, max: MAX_TOPUP_PERCENT, default: DEFAULT_STATE.topUpPercent },
    topUpWeeks: { type: 'int', min: 0, max: MAX_TOPUP_WEEKS, default: DEFAULT_STATE.topUpWeeks }
  }, {
    normalizeState: safeStorageNormalize
  });

  // Strict opt-in storage with per-generation fence + cross-tab OPTIN_GEN_KEY fence.
  // NEVER write localStorage before opt-in; NEVER delete `.state.v2.lock`.
  let storageOptIn = false;
  let optInGenToken = null;
  let storageGeneration = 0;
  let storageCorruptError = false;
  let storageBannerMode = 'none'; // 'none' | 'corrupt' | 'conflict'

  const baseAdapter = CK.createBrowserStorageAdapter();
  function verifyCrossTabOptInFence() {
    if (!storageOptIn) return false;
    try {
      const liveOpt = localStorage.getItem(OPTIN_KEY);
      const liveGen = localStorage.getItem(OPTIN_GEN_KEY);
      if (liveOpt !== '1' || liveGen !== optInGenToken) {
        storageOptIn = false;
        optInGenToken = null;
        storageGeneration += 1;
        storageCtrl = createStorageCtrl(storageGeneration);
        if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  function createStorageCtrl(ctrlGen) {
    const gatedAdapter = {
      get(key) {
        return storageOptIn && ctrlGen === storageGeneration ? baseAdapter.get(key) : null;
      },
      set(key, val) {
        if (!storageOptIn || ctrlGen !== storageGeneration) return false;
        if (!verifyCrossTabOptInFence()) return false;
        return baseAdapter.set(key, val);
      },
      remove(key) {
        if (ctrlGen !== storageGeneration) return false;
        return baseAdapter.remove(key);
      }
    };
    return CK.createRevisionSafeStorage({
      appId: APP_ID,
      defaultState: stateSchema.defaultV2,
      validateV2: stateSchema.isValidV2,
      transformV1ToV2: stateSchema.transformV1ToV2,
      projectV2ToV1: stateSchema.projectV2ToV1,
      adapter: gatedAdapter
    });
  }

  let storageCtrl = createStorageCtrl(storageGeneration);

  function clearAppStoragePreserveLock() {
    // NEVER delete `${APP_ID}.state.v2.lock`!
    try {
      for (const k of [
        OPTIN_KEY,
        OPTIN_GEN_KEY,
        LANG_KEY,
        `${APP_ID}.state.v1`,
        `${APP_ID}.state.v2`,
        `${APP_ID}.state.v2.mirror`
      ]) {
        localStorage.removeItem(k);
      }
    } catch { /* ignore */ }
  }

  let shareIncludeScenario = false;
  let langPref = 'auto';
  let activeLang = 'en-CA';
  let state = { ...DEFAULT_STATE };
  let drafts = {};
  let editingDomId = null;
  let activeHashError = null;
  let lastValidResult = null;
  let toastUndoSnapshot = null;
  let toastTimer = null;

  function loadInitialStorageAndLang() {
    const urlLang = typeof matchLanguage === 'function'
      ? matchLanguage(new URLSearchParams(location.search).get('lang'))
      : null;

    try {
      if (localStorage.getItem(OPTIN_KEY) === '1') {
        storageOptIn = true;
        optInGenToken = localStorage.getItem(OPTIN_GEN_KEY);
        const savedLang = localStorage.getItem(LANG_KEY);
        if (savedLang === 'en-CA' || savedLang === 'fr-CA' || savedLang === 'auto') {
          langPref = savedLang;
        }
        const loaded = storageCtrl.load();
        if (loaded.needsRecovery === true || loaded.status === 'corrupted' || loaded.status === 'newer-schema') {
          storageCorruptError = true;
          storageBannerMode = 'corrupt';
          if (el('storageBanner')) el('storageBanner').hidden = false;
        } else if (loaded.state) {
          state = stateSchema.v2ToRuntime(loaded.state);
        }
      }
    } catch {
      storageCorruptError = true;
      storageBannerMode = 'corrupt';
      if (el('storageBanner')) el('storageBanner').hidden = false;
    }

    if (urlLang) {
      langPref = urlLang;
      activeLang = urlLang;
    } else if (langPref === 'auto') {
      activeLang = typeof detectLanguage === 'function'
        ? detectLanguage(navigator.languages || [navigator.language || 'en-CA'], 'en-CA')
        : 'en-CA';
    } else {
      activeLang = langPref;
    }

    const initHash = parseScenarioHashStatus(location.hash);
    if (initHash.status === 'invalid') {
      activeHashError = initHash.reason || 'invalid-hash';
    } else if (initHash.status === 'valid' && initHash.state) {
      state = { ...initHash.state };
    }
  }

  loadInitialStorageAndLang();

  const historyStack = CK.createHistoryStack({ limit: 50, initial: state });

  function t(key) {
    const dict = (typeof messages !== 'undefined' && (messages[activeLang] || messages['en-CA'])) || {};
    return dict[key] ?? (typeof messages !== 'undefined' && messages['en-CA']?.[key]) ?? key;
  }

  function resetHistory(seedState = state) {
    historyStack.clear(seedState);
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    syncUndoButtons();
  }

  function syncUndoButtons() {
    if (el('undoStepBtn')) el('undoStepBtn').disabled = !historyStack.canUndo();
    if (el('redoStepBtn')) el('redoStepBtn').disabled = !historyStack.canRedo();
  }

  function persistIfOptIn() {
    if (!storageOptIn || storageCorruptError) return;
    if (!verifyCrossTabOptInFence()) return;
    const gen = storageGeneration;
    const ctrl = storageCtrl;
    const v2 = stateSchema.runtimeToV2(state);
    return ctrl.saveAsync(v2).then(res => {
      if (gen !== storageGeneration || !storageOptIn) return;
      if (res && !res.saved && res.conflict) {
        storageBannerMode = 'conflict';
        if (el('storageBanner')) el('storageBanner').hidden = false;
      }
    });
  }

  function applyLanguage() {
    document.documentElement.lang = activeLang;
    document.documentElement.dir = 'ltr';
    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.dataset.text;
      if (key && messages[activeLang] && messages[activeLang][key]) {
        node.textContent = messages[activeLang][key];
      }
    }
    const langSel = el('language');
    if (langSel && typeof document.createElement === 'function') {
      langSel.innerHTML = '';
      const opts = [
        ['auto', t('auto')],
        ['en-CA', messages['en-CA'].name],
        ['fr-CA', messages['fr-CA'].name]
      ];
      for (const [val, label] of opts) {
        const o = document.createElement('option');
        o.value = val;
        o.textContent = label;
        if (val === langPref) o.selected = true;
        if (typeof langSel.appendChild === 'function') langSel.appendChild(o);
      }
      langSel.value = langPref;
    }
    const fb = el('feedback');
    if (fb) {
      const ver = typeof RELEASE === 'string' ? RELEASE : '';
      const params = new URLSearchParams({ app: APP_ID, v: ver, lang: activeLang });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }
    const moreApps = el('moreApps');
    if (moreApps) moreApps.setAttribute('aria-label', t('moreAppsAria'));
    if (el('version') && typeof RELEASE === 'string') el('version').textContent = RELEASE;
    if (el('activeVersion') && typeof RELEASE === 'string') el('activeVersion').textContent = RELEASE;
  }

  function showToast(msg, { withUndo = false } = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const uBtn = el('undoBtn');
    if (!toast || !txt) return;
    txt.textContent = String(msg ?? '');
    if (uBtn) uBtn.hidden = !withUndo;
    if (typeof toast.showPopover === 'function') {
      try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, 2800);
  }

  function clearHashErrorOnUserAction() {
    if (activeHashError) {
      activeHashError = null;
      if (typeof history !== 'undefined' && typeof history.replaceState === 'function' && location.hash) {
        try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
      }
    }
  }

  const PRESET_BTN_MAP = [
    ['stdSingleMax2026', 'presetStdMaxBtn'],
    ['extTopUp16wk', 'presetExtTopUpBtn'],
    ['sharedBonusStd', 'presetSharedBtn'],
    ['belowMieSingle', 'presetBelowMieBtn']
  ];

  function statesMatch(a, b) {
    return a.province === b.province &&
      a.employmentType === b.employmentType &&
      a.planType === b.planType &&
      a.waitingPeriodMode === b.waitingPeriodMode &&
      a.sharingMode === b.sharingMode &&
      a.p1AnnualSalaryCents === b.p1AnnualSalaryCents &&
      a.p1InsurableHours === b.p1InsurableHours &&
      a.matWeeks === b.matWeeks &&
      a.p1ParWeeks === b.p1ParWeeks &&
      a.p2AnnualSalaryCents === b.p2AnnualSalaryCents &&
      a.p2InsurableHours === b.p2InsurableHours &&
      a.p2ParWeeks === b.p2ParWeeks &&
      a.topUpPercent === b.topUpPercent &&
      a.topUpWeeks === b.topUpWeeks;
  }

  function syncControlsFromState() {
    if (el('provinceIn')) el('provinceIn').value = state.province;
    if (el('employmentTypeIn')) el('employmentTypeIn').value = state.employmentType;
    if (el('planTypeIn')) el('planTypeIn').value = state.planType;
    if (el('waitingModeIn')) el('waitingModeIn').value = state.waitingPeriodMode;
    if (el('sharingModeIn')) el('sharingModeIn').value = state.sharingMode;

    const isShared = state.sharingMode === 'shared';
    if (el('p2SalaryRow')) el('p2SalaryRow').hidden = !isShared;
    if (el('p2HoursRow')) el('p2HoursRow').hidden = !isShared;
    if (el('p2ParWeeksRow')) el('p2ParWeeksRow').hidden = !isShared;

    const syncNum = (domId, draftKey, valStr) => {
      const inp = el(domId);
      if (!inp) return;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = valStr;
      }
      inp.classList.toggle('is-invalid', Object.prototype.hasOwnProperty.call(drafts, draftKey));
    };

    syncNum('p1SalaryIn', 'p1AnnualSalaryCad', formatCentsForInput(state.p1AnnualSalaryCents));
    syncNum('p1HoursIn', 'p1InsurableHours', String(state.p1InsurableHours));
    syncNum('matWeeksIn', 'matWeeks', String(state.matWeeks));
    syncNum('p1ParWeeksIn', 'p1ParWeeks', String(state.p1ParWeeks));
    syncNum('p2SalaryIn', 'p2AnnualSalaryCad', formatCentsForInput(state.p2AnnualSalaryCents));
    syncNum('p2HoursIn', 'p2InsurableHours', String(state.p2InsurableHours));
    syncNum('p2ParWeeksIn', 'p2ParWeeks', String(state.p2ParWeeks));
    syncNum('topUpPctIn', 'topUpPercent', String(state.topUpPercent));
    syncNum('topUpWeeksIn', 'topUpWeeks', String(state.topUpWeeks));

    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
    if (el('shareIncludeScenarioBtn')) el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');

    const hasDraft = Object.keys(drafts).length > 0;
    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.classList.toggle('is-active', !activeHashError && !hasDraft && statesMatch(state, SCENARIO_PRESETS[presetKey]));
    }
  }

  function setRetracted(message, { isOutOfScope = false } = {}) {
    lastValidResult = null;
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = isOutOfScope ? t('statusOutOfScope') : t('statusInvalid');
      pill.dataset.status = isOutOfScope ? 'warn' : 'error';
    }
    for (const id of BAR_FILL_IDS) {
      const bar = el(id);
      if (bar) bar.style.width = '0%';
    }
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = message;
      msgEl.hidden = false;
    }
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = true;
    }
  }

  function errorMessageForReason(reason) {
    if (reason === 'QUEBEC_QPIP_OUT_OF_SCOPE') return t('errQcOutOfScope');
    if (reason === 'SELF_EMPLOYED_OUT_OF_SCOPE') return t('errSelfEmployedOutOfScope');
    if (reason === 'p1-par-exceeds-35') return t('errP1Par35');
    if (reason === 'p1-par-exceeds-61') return t('errP1Par61');
    if (reason === 'p2-par-exceeds-35') return t('errP2Par35');
    if (reason === 'p2-par-exceeds-61') return t('errP2Par61');
    if (reason === 'shared-par-exceeds-40') return t('errShared40');
    if (reason === 'shared-par-exceeds-69') return t('errShared69');
    if (reason === 'topup-weeks-exceed-p1-leave') return t('errTopUpExceedsLeave');
    if (reason === 'invalid-topup-percent') return t('errTopUpPct');
    return t('errInvalidInput');
  }

  function renderView() {
    syncControlsFromState();

    if (storageCorruptError) {
      setRetracted(t('errCorruptStorage'));
      return { ok: false, actionsAllowed: false, snapshot: null };
    }

    if (activeHashError) {
      setRetracted(t('errInvalidHash'));
      return { ok: false, actionsAllowed: false, snapshot: null };
    }

    const res = evaluateRuntimeWithDrafts(state, drafts);
    if (!res.ok) {
      setRetracted(errorMessageForReason(res.reason), { isOutOfScope: Boolean(res.outOfScope) });
      return { ok: false, actionsAllowed: false, snapshot: null };
    }

    lastValidResult = res;
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = '';
      msgEl.hidden = true;
    }
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = false;
    }

    const isFr = activeLang === 'fr-CA';
    const fmt = c => fmtCadCents(c, activeLang);
    const fmtS = c => fmtSignedCadCents(c, activeLang);
    const wkUnit = isFr ? 'sem.' : 'wks';

    if (el('traceRuleVal')) el('traceRuleVal').textContent = res.snapshot.ruleSetId;

    const pill = el('statusPill');
    const heroOut = el('heroTotalOut');
    if (!res.p1Eligible && !res.p2Eligible) {
      pill.textContent = t('statusIneligible');
      pill.dataset.status = 'warn';
      heroOut.dataset.tone = 'warn';
    } else {
      pill.textContent = t('statusEligible');
      pill.dataset.status = 'ok';
      heroOut.dataset.tone = 'ok';
    }

    heroOut.textContent = fmt(res.combinedGrossCents);
    el('heroSubOut').textContent = isFr
      ? `AE totale ${fmt(res.totalEiCents)} + Supplément ${fmt(res.totalTopUpCents)} (${res.totalPaidWeeks} ${wkUnit} payées)`
      : `Total EI ${fmt(res.totalEiCents)} + Top-Up ${fmt(res.totalTopUpCents)} (${res.totalPaidWeeks} paid ${wkUnit})`;

    const maxBar = Math.max(
      res.benchStdTotalEiCents,
      res.benchExtTotalEiCents,
      res.totalEiCents,
      res.totalTopUpCents,
      100
    );
    const pct = v => `${Math.min(100, Math.max(0, (v / maxBar) * 100)).toFixed(1)}%`;
    el('barStdVal').textContent = fmt(res.benchStdTotalEiCents);
    el('barExtVal').textContent = fmt(res.benchExtTotalEiCents);
    el('barEiVal').textContent = fmt(res.totalEiCents);
    el('barTopUpVal').textContent = fmt(res.totalTopUpCents);
    el('barStdFill').style.width = pct(res.benchStdTotalEiCents);
    el('barExtFill').style.width = pct(res.benchExtTotalEiCents);
    el('barEiFill').style.width = pct(res.totalEiCents);
    el('barTopUpFill').style.width = pct(res.totalTopUpCents);

    el('matOut').textContent = fmt(res.matTotalCents);
    el('matSub').textContent = isFr
      ? `${res.effMatWeeks} ${wkUnit} × ${fmt(res.p1WeeklyMatCents)}/sem.`
      : `${res.effMatWeeks} ${wkUnit} × ${fmt(res.p1WeeklyMatCents)}/wk`;

    const parTotal = res.p1ParTotalCents + res.p2ParTotalCents;
    el('parOut').textContent = fmt(parTotal);
    el('parSub').textContent = state.sharingMode === 'shared'
      ? (isFr
        ? `P1 ${res.effP1ParWeeks}s (${fmt(res.p1ParTotalCents)}) + P2 ${res.effP2ParWeeks}s (${fmt(res.p2ParTotalCents)}) · +${res.bonusWeeksUnlocked} bonus`
        : `P1 ${res.effP1ParWeeks}w (${fmt(res.p1ParTotalCents)}) + P2 ${res.effP2ParWeeks}w (${fmt(res.p2ParTotalCents)}) · +${res.bonusWeeksUnlocked} bonus`)
      : (isFr
        ? `${res.effP1ParWeeks} ${wkUnit} × ${fmt(res.p1WeeklyParCents)}/sem.`
        : `${res.effP1ParWeeks} ${wkUnit} × ${fmt(res.p1WeeklyParCents)}/wk`);

    el('topUpOut').textContent = fmt(res.totalTopUpCents);
    el('topUpSub').textContent = res.totalTopUpCents > 0
      ? (isFr
        ? `Cible ${state.topUpPercent}% (${fmt(res.targetWeeklyCents)}/sem.) · ${res.topUpMatWeeks}s mat + ${res.topUpParWeeks}s par`
        : `Target ${state.topUpPercent}% (${fmt(res.targetWeeklyCents)}/wk) · ${res.topUpMatWeeks}w mat + ${res.topUpParWeeks}w par`)
      : (isFr ? 'Aucun supplément employeur configuré' : 'No employer top-up configured');

    el('durationOut').textContent = isFr
      ? `${res.p1CalendarWeeks} ${wkUnit} (P1) · ${res.waitingWeeks} carence`
      : `${res.p1CalendarWeeks} ${wkUnit} (P1) · ${res.waitingWeeks} wait`;
    el('durationSub').textContent = state.waitingPeriodMode === 'waived_2026'
      ? (isFr ? 'Carence levée 2026 (RAE §77.996/§77.9992)' : '2026 waiting waived (EIR §77.996/§77.9992)')
      : (isFr ? '1 sem. volontaire (LAE §13 · P2 0 sem. §23(5))' : 'Voluntary 1w (EIA §13 · P2 0w §23(5))');

    el('weeklyRatesOut').textContent = isFr
      ? `Mat ${fmt(res.p1WeeklyMatCents)} · Std ${fmt(res.p1WeeklyStdParCents)} · Prol. ${fmt(res.p1WeeklyExtParCents)}`
      : `Mat ${fmt(res.p1WeeklyMatCents)} · Std ${fmt(res.p1WeeklyStdParCents)} · Ext ${fmt(res.p1WeeklyExtParCents)}`;

    el('stdVsExtOut').textContent = isFr
      ? `Prol. − Std : ${fmtS(res.extMinusStdBenchCents)}`
      : `Ext − Std: ${fmtS(res.extMinusStdBenchCents)}`;

    el('topUpPhaseOut').textContent = res.totalTopUpCents > 0
      ? `${res.topUpMatWeeks}w×${fmt(res.weeklyTopUpMatCents)} + ${res.topUpParWeeks}w×${fmt(res.weeklyTopUpParCents)}`
      : fmt(0);

    el('eligDetailOut').textContent = !res.p1Eligible
      ? (isFr ? `P1 : manque ${res.p1HoursShortfall} h (< 600 h)` : `P1: short ${res.p1HoursShortfall} hrs (< 600h)`)
      : (state.sharingMode === 'shared' && !res.p2Eligible
        ? (isFr ? `P1 OK · P2 manque ${res.p2HoursShortfall} h` : `P1 OK · P2 short ${res.p2HoursShortfall} hrs`)
        : (isFr ? `P1 ${state.p1InsurableHours} h OK · carence ${res.waitingWeeks} sem.` : `P1 ${state.p1InsurableHours}h OK · ${res.waitingWeeks}w wait`));

    return { ok: true, actionsAllowed: true, snapshot: res.snapshot };
  }

  function buildSummaryText() {
    if (!lastValidResult) return '';
    const r = lastValidResult;
    const fmt = c => fmtCadCents(c, activeLang);
    const fmtS = c => fmtSignedCadCents(c, activeLang);
    return [
      `${t('appTitle')} (${r.snapshot.ruleSetId})`,
      `${t('kpiMatLabel')}: ${fmt(r.matTotalCents)} (${r.effMatWeeks}w × ${fmt(r.p1WeeklyMatCents)})`,
      `${t('kpiParLabel')}: ${fmt(r.p1ParTotalCents + r.p2ParTotalCents)} (P1 ${r.effP1ParWeeks}w, P2 ${r.effP2ParWeeks}w, +${r.bonusWeeksUnlocked} bonus)`,
      `${t('kpiTopUpLabel')}: ${fmt(r.totalTopUpCents)} (${r.topUpMatWeeks}w mat + ${r.topUpParWeeks}w par)`,
      `${t('heroLabel')}: ${fmt(r.combinedGrossCents)} (EI ${fmt(r.totalEiCents)})`,
      `${t('rowStdVsExt')}: Std ${fmt(r.benchStdTotalEiCents)} vs Ext ${fmt(r.benchExtTotalEiCents)} (${fmtS(r.extMinusStdBenchCents)})`
    ].join('\n');
  }

  // v1.1.0 Guardrail: Clean default Share URL strips BOTH u.search = '' AND u.hash = ''!
  function buildCleanUrl() {
    if (!/^https?:$/.test(location.protocol)) return '';
    try {
      const u = new URL(location.href);
      u.search = '';
      u.hash = '';
      return u.toString();
    } catch {
      return `${location.origin}${location.pathname}`;
    }
  }

  async function copyTextSafe(text, successMsg) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return true;
      } catch { /* fallback below */ }
    }
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
      area.remove();
      showToast(ok ? successMsg : t('shareFailed'));
      return ok;
    } catch {
      showToast(t('shareFailed'));
      return false;
    }
  }

  function buildCsvRows(r) {
    return [
      [{ kind: 'text', value: 'Metric' }, { kind: 'text', value: 'Value' }, { kind: 'text', value: 'Unit' }],
      [{ kind: 'text', value: 'Rule Set' }, { kind: 'text', value: r.snapshot.ruleSetId }, { kind: 'text', value: 'code' }],
      [{ kind: 'text', value: 'Province' }, { kind: 'text', value: state.province }, { kind: 'text', value: 'code' }],
      [{ kind: 'text', value: 'Plan Type' }, { kind: 'text', value: state.planType }, { kind: 'text', value: 'option' }],
      [{ kind: 'text', value: 'Waiting Period Weeks' }, { kind: 'validated-number', minor: BigInt(r.waitingWeeks), digits: 0 }, { kind: 'text', value: 'weeks' }],
      [{ kind: 'text', value: 'P1 Weekly Maternity EI (55%)' }, { kind: 'validated-number', minor: BigInt(r.p1WeeklyMatCents), digits: 2 }, { kind: 'text', value: 'CAD/wk' }],
      [{ kind: 'text', value: 'P1 Weekly Parental EI' }, { kind: 'validated-number', minor: BigInt(r.p1WeeklyParCents), digits: 2 }, { kind: 'text', value: 'CAD/wk' }],
      [{ kind: 'text', value: 'Maternity EI Total' }, { kind: 'validated-number', minor: BigInt(r.matTotalCents), digits: 2 }, { kind: 'text', value: 'CAD' }],
      [{ kind: 'text', value: 'P1 Parental EI Total' }, { kind: 'validated-number', minor: BigInt(r.p1ParTotalCents), digits: 2 }, { kind: 'text', value: 'CAD' }],
      [{ kind: 'text', value: 'P2 Parental EI Total' }, { kind: 'validated-number', minor: BigInt(r.p2ParTotalCents), digits: 2 }, { kind: 'text', value: 'CAD' }],
      [{ kind: 'text', value: 'Total EI Benefits (Gross)' }, { kind: 'validated-number', minor: BigInt(r.totalEiCents), digits: 2 }, { kind: 'text', value: 'CAD' }],
      [{ kind: 'text', value: 'Employer Top-Up Total (EIR s.38)' }, { kind: 'validated-number', minor: BigInt(r.totalTopUpCents), digits: 2 }, { kind: 'text', value: 'CAD' }],
      [{ kind: 'text', value: 'Combined Gross (EI + Top-Up)' }, { kind: 'validated-number', minor: BigInt(r.combinedGrossCents), digits: 2 }, { kind: 'text', value: 'CAD' }],
      [{ kind: 'text', value: 'Standard Benchmark Total EI' }, { kind: 'validated-number', minor: BigInt(r.benchStdTotalEiCents), digits: 2 }, { kind: 'text', value: 'CAD' }],
      [{ kind: 'text', value: 'Extended Benchmark Total EI' }, { kind: 'validated-number', minor: BigInt(r.benchExtTotalEiCents), digits: 2 }, { kind: 'text', value: 'CAD' }]
    ];
  }

  function csvFilename(r) {
    return `${APP_ID}-${r.snapshot.ruleSetId}.csv`;
  }

  function exportCsv() {
    if (!lastValidResult) return;
    const r = lastValidResult;
    const csvText = CK.serializeCsvWithBom(buildCsvRows(r));
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = csvFilename(r);
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('csvDownloaded'));
  }

  function commitStatePatch(patch) {
    clearHashErrorOnUserAction();
    state = { ...state, ...patch };
    historyStack.push(state, 'edit');
    syncUndoButtons();
    persistIfOptIn();
    renderView();
  }

  function wireNumericInput(domId, draftKey, stateKey, parseFn, formatFn) {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => {
      editingDomId = domId;
    });
    inp.addEventListener('input', e => {
      editingDomId = domId;
      clearHashErrorOnUserAction();
      const raw = e.target.value;
      const parsed = parseFn(raw);
      if (!parsed.ok) {
        drafts[draftKey] = raw;
      } else {
        delete drafts[draftKey];
        if (state[stateKey] !== parsed.value) {
          state = { ...state, [stateKey]: parsed.value };
          historyStack.push(state, 'edit');
          syncUndoButtons();
          persistIfOptIn();
        }
      }
      renderView();
    });
    inp.addEventListener('blur', () => {
      if (editingDomId === domId) editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatFn(state[stateKey]);
      }
    });
  }

  function wireEvents() {
    el('provinceIn')?.addEventListener('change', e => commitStatePatch({ province: e.target.value }));
    el('employmentTypeIn')?.addEventListener('change', e => commitStatePatch({ employmentType: e.target.value }));
    el('planTypeIn')?.addEventListener('change', e => commitStatePatch({ planType: e.target.value }));
    el('waitingModeIn')?.addEventListener('change', e => commitStatePatch({ waitingPeriodMode: e.target.value }));
    el('sharingModeIn')?.addEventListener('change', e => {
      const nextMode = e.target.value;
      if (nextMode === 'single') {
        delete drafts.p2ParWeeks;
        commitStatePatch({ sharingMode: 'single', p2ParWeeks: 0 });
      } else {
        commitStatePatch({ sharingMode: nextMode });
      }
    });

    wireNumericInput('p1SalaryIn', 'p1AnnualSalaryCad', 'p1AnnualSalaryCents',
      raw => parseCadCentsStrict(raw, { min: 0, max: MAX_SALARY_CENTS }), formatCentsForInput);
    wireNumericInput('p1HoursIn', 'p1InsurableHours', 'p1InsurableHours',
      raw => parseIntStrict(raw, { min: 0, max: MAX_INSURABLE_HOURS }), v => String(v));
    wireNumericInput('matWeeksIn', 'matWeeks', 'matWeeks',
      raw => parseIntStrict(raw, { min: 0, max: MAX_MAT_WEEKS }), v => String(v));
    wireNumericInput('p1ParWeeksIn', 'p1ParWeeks', 'p1ParWeeks',
      raw => parseIntStrict(raw, { min: 0, max: EXT_SINGLE_MAX_WEEKS }), v => String(v));
    wireNumericInput('p2SalaryIn', 'p2AnnualSalaryCad', 'p2AnnualSalaryCents',
      raw => parseCadCentsStrict(raw, { min: 0, max: MAX_SALARY_CENTS }), formatCentsForInput);
    wireNumericInput('p2HoursIn', 'p2InsurableHours', 'p2InsurableHours',
      raw => parseIntStrict(raw, { min: 0, max: MAX_INSURABLE_HOURS }), v => String(v));
    wireNumericInput('p2ParWeeksIn', 'p2ParWeeks', 'p2ParWeeks',
      raw => parseIntStrict(raw, { min: 0, max: EXT_SINGLE_MAX_WEEKS }), v => String(v));
    wireNumericInput('topUpPctIn', 'topUpPercent', 'topUpPercent',
      raw => parseIntStrict(raw, { min: 0, max: MAX_TOPUP_PERCENT }), v => String(v));
    wireNumericInput('topUpWeeksIn', 'topUpWeeks', 'topUpWeeks',
      raw => parseIntStrict(raw, { min: 0, max: MAX_TOPUP_WEEKS }), v => String(v));

    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.addEventListener('click', () => {
        editingDomId = null;
        clearHashErrorOnUserAction();
        drafts = {};
        state = { ...SCENARIO_PRESETS[presetKey] };
        historyStack.push(state, 'preset');
        syncUndoButtons();
        persistIfOptIn();
        renderView();
      });
    }

    el('undoStepBtn')?.addEventListener('click', () => {
      const prev = historyStack.undo();
      if (!prev) return;
      editingDomId = null;
      state = { ...prev };
      drafts = {};
      clearHashErrorOnUserAction();
      syncUndoButtons();
      persistIfOptIn();
      renderView();
    });

    el('redoStepBtn')?.addEventListener('click', () => {
      const next = historyStack.redo();
      if (!next) return;
      editingDomId = null;
      state = { ...next };
      drafts = {};
      clearHashErrorOnUserAction();
      syncUndoButtons();
      persistIfOptIn();
      renderView();
    });

    el('saveLocalBtn')?.addEventListener('click', () => {
      if (!storageOptIn) {
        storageOptIn = true;
        storageGeneration += 1;
        storageCtrl = createStorageCtrl(storageGeneration);
        el('saveLocalBtn').setAttribute('aria-pressed', 'true');
        optInGenToken = `g-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
        try {
          localStorage.setItem(OPTIN_KEY, '1');
          localStorage.setItem(OPTIN_GEN_KEY, optInGenToken);
          localStorage.setItem(LANG_KEY, langPref);
        } catch {}
        persistIfOptIn();
      } else {
        // P1-02: Generation-fenced opt-out — NEVER delete a newer tab's generation keys!
        let liveGen = null;
        try { liveGen = localStorage.getItem(OPTIN_GEN_KEY); } catch {}
        const sameGen = liveGen === null || liveGen === optInGenToken;
        storageOptIn = false;
        optInGenToken = null;
        storageGeneration += 1;
        storageCtrl = createStorageCtrl(storageGeneration);
        el('saveLocalBtn').setAttribute('aria-pressed', 'false');
        if (sameGen) {
          clearAppStoragePreserveLock();
        } else {
          storageBannerMode = 'conflict';
          if (el('storageBanner')) el('storageBanner').hidden = false;
        }
        resetHistory(state);
      }
    });

    el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
      shareIncludeScenario = !shareIncludeScenario;
      el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
    });

    if (el('shareBtn')) {
      el('shareBtn').onclick = async () => {
        if (!lastValidResult) return;
        const base = buildCleanUrl();
        const url = shareIncludeScenario && base ? `${base}${encodeScenarioHash(state)}` : base;
        const title = document.title;
        const payload = shareIncludeScenario
          ? (url ? { title, text: buildSummaryText(), url } : { title, text: buildSummaryText() })
          : (url ? { title, url } : { title });
        if (typeof navigator.share === 'function') {
          try {
            await navigator.share(payload);
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        const fallback = shareIncludeScenario
          ? (url ? `${buildSummaryText()}\n${url}` : buildSummaryText())
          : (url || title);
        await copyTextSafe(fallback, t('shareCopied'));
      };
    }

    if (el('share')) {
      el('share').onclick = async () => {
        const cleanUrl = buildCleanUrl();
        const title = document.title;
        if (typeof navigator.share === 'function') {
          try {
            await navigator.share(cleanUrl ? { title, url: cleanUrl } : { title });
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        await copyTextSafe(cleanUrl || title, t('shareCopied'));
      };
    }

    if (el('copySummaryBtn')) {
      el('copySummaryBtn').onclick = () => copyTextSafe(buildSummaryText(), t('copied'));
    }
    if (el('exportCsvBtn')) {
      el('exportCsvBtn').onclick = () => exportCsv();
    }
    if (el('printBtn')) {
      el('printBtn').onclick = () => window.print();
    }

    // P1-02: Normal #resetBtn MUST NOT clear storageCorruptError or hide #storageBanner!
    const doReset = () => {
      editingDomId = null;
      toastUndoSnapshot = { ...state };
      drafts = {};
      clearHashErrorOnUserAction();
      state = { ...DEFAULT_STATE };
      historyStack.push(state, 'reset');
      syncUndoButtons();
      persistIfOptIn();
      renderView();
      showToast(t('toastReset'), { withUndo: true });
    };
    el('resetBtn')?.addEventListener('click', doReset);
    // P2-01: errorReset performs clean recovery clearing Undo/Redo & toast undo snapshot
    el('errorReset')?.addEventListener('click', () => {
      editingDomId = null;
      if (el('errorBanner')) el('errorBanner').hidden = true;
      drafts = {};
      clearHashErrorOnUserAction();
      state = { ...DEFAULT_STATE };
      resetHistory(state);
      persistIfOptIn();
      renderView();
    });

    el('undoBtn')?.addEventListener('click', () => {
      if (!toastUndoSnapshot) return;
      editingDomId = null;
      state = { ...toastUndoSnapshot };
      toastUndoSnapshot = null;
      drafts = {};
      historyStack.push(state, 'undo-reset');
      syncUndoButtons();
      persistIfOptIn();
      renderView();
    });

    const clearSaved = () => {
      editingDomId = null;
      storageOptIn = false;
      optInGenToken = null;
      storageGeneration += 1;
      storageCtrl = createStorageCtrl(storageGeneration);
      storageCorruptError = false;
      storageBannerMode = 'none';
      clearAppStoragePreserveLock();
      if (el('storageBanner')) el('storageBanner').hidden = true;
      drafts = {};
      clearHashErrorOnUserAction();
      state = { ...DEFAULT_STATE };
      resetHistory(state);
      renderView();
      showToast(t('toastSavedClear'));
    };
    el('clearSavedBtn')?.addEventListener('click', clearSaved);
    // P1-01: Separate conflict dismissal (NEVER deletes localStorage) from corrupt recovery!
    el('recoverStorageBtn')?.addEventListener('click', () => {
      if (storageBannerMode === 'conflict') {
        storageBannerMode = 'none';
        storageOptIn = false;
        optInGenToken = null;
        if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
        if (el('storageBanner')) el('storageBanner').hidden = true;
        renderView();
        return;
      }
      clearSaved();
    });

    el('help')?.addEventListener('click', () => {
      const dlg = el('helpDialog');
      if (dlg && typeof dlg.showModal === 'function') dlg.showModal();
    });

    el('language')?.addEventListener('change', e => {
      const val = e.target.value;
      langPref = (val === 'en-CA' || val === 'fr-CA') ? val : 'auto';
      activeLang = langPref === 'auto'
        ? detectLanguage(navigator.languages || [navigator.language || 'en-CA'], 'en-CA')
        : langPref;
      // Strict opt-in: 0 localStorage writes on language switch before opt-in!
      if (storageOptIn && verifyCrossTabOptInFence()) {
        try { localStorage.setItem(LANG_KEY, langPref); } catch {}
      }
      applyLanguage();
      renderView();
    });

    const grid = document.querySelector('.workbench-grid');
    for (const btn of document.querySelectorAll('.tab-btn')) {
      btn.addEventListener('click', () => {
        if (grid) grid.dataset.activeTab = btn.dataset.tab;
        for (const b of document.querySelectorAll('.tab-btn')) {
          b.classList.toggle('is-active', b === btn);
        }
      });
    }

    window.addEventListener('hashchange', () => {
      const status = parseScenarioHashStatus(location.hash);
      if (status.status === 'empty') {
        activeHashError = null;
        renderView();
      } else if (status.status === 'invalid') {
        activeHashError = status.reason || 'invalid-hash';
        renderView();
      } else if (status.status === 'valid' && status.state) {
        activeHashError = null;
        editingDomId = null;
        drafts = {};
        state = { ...status.state };
        resetHistory(state);
        renderView();
      }
    });
  }

  applyLanguage();
  if (el('lawReview')) {
    try { el('lawReview').hidden = !isLawReviewDue(new Date()); } catch {}
  }
  wireEvents();
  syncUndoButtons();
  renderView();
}

if (isNodeCjs) {
  module.exports = calcMod;
}
})();
