# LAW-SPEC — `ca-ei-parental` (`Canada (excl. Québec)` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `ca-ei-parental`
- **Primary Model / Region**: `M05` · `CA` (`timeZone`: `America/Toronto`)
- **Active Law Window**: `2025-12-28` to `2026-12-26` (`reviewDue`: `2026-12-27`)
- **R0 Status**: `R0-VERIFIED`
- **Rule pin**:
  - `ca-ei-2026-mie-68900`: 2026 Maximum Yearly Insurable Earnings (`$68,900/yr`, weekly insurable cap `$1,325.00/wk` under `EIA §4` & `EIA §14(1.1)(b)`) for EI benefit periods beginning Sunday `2025-12-28` through Saturday `2026-12-26` (2026 statutory EI rate year; MIE effective `2026-01-01`).
  - `ca-ei-2026-mat-55`: EI Maternity Benefits (`EIA §22`, `EIA §12(3)(a)`), up to `15` paid weeks for the birth parent at `55%` of average weekly insurable earnings (`EIA §14(1)`), rounded to the nearest whole dollar `HALF_UP` (`EIA §6(2)`), capped at `$729/wk`.
  - `ca-ei-2026-par-std-55`: EI Standard Parental Benefits (`EIA §23`, `EIA §12(3)(b)(i)` & `§12(4)(b)(i)`), up to `35` paid weeks for 1 parent or `40` paid weeks shared between 2 parents (max `35` weeks per parent, `+5` bonus sharing weeks), at `55%` (`EIA §14(1)`), capped at `$729/wk`, within `52` weeks of birth/placement.
  - `ca-ei-2026-par-ext-33`: EI Extended Parental Benefits (`EIA §23`, `EIA §12(3)(b)(ii)` & `§12(4)(b)(ii)`), up to `61` paid weeks for 1 parent or `69` paid weeks shared between 2 parents (max `61` weeks per parent, `+8` bonus sharing weeks), at `33%` (`EIA §14(1)`), capped at `$437/wk`, within `78` weeks of birth/placement.
  - `ca-ei-2026-wait-waived`: Statutory default is a `1`-week unpaid waiting period (`EIA §13`, deferred for a sharing second parent under `EIA §23(5)`), **waived across all of 2026** by temporary economic measures under **EIR §77.996** (`2025-03-30` to `2026-10-10`) and **EIR §77.9992** (`2026-10-11` to `2027-10-09`). Default `waitingWeeks = 0` (`waitingPeriodMode = 'waived_2026'`), with an explicit opt-in `voluntary_1wk` toggle (`waitingWeeks = 1`) solely for claimants who elect to keep the waiting period because their employer top-up plan requires it.
  - `ca-ei-2026-elig-600h`: Scoped to regular insurable employees (`EIA §7`, `EIA §8` qualifying period — shorter of `52` weeks or since the start of the last benefit period, `EIR §93` `600` insurable hours, plus `>40%` weekly interruption-of-earnings drop prerequisite). Self-employed claimants are cleanly retracted as `OUT_OF_SCOPE` (governed by the separate voluntary EI Special Benefits for Self-Employed People regime, not the 600-hour employee test).
  - `ca-ei-2026-qc-oos`: Québec residents (`QC`) are returned as `OUT_OF_SCOPE` (`EIR §76.09`, governed by the Québec Parental Insurance Plan — QPIP / RQAP) rather than marked legally ineligible.
  - `ca-ei-2026-topup-phase`: Optional user-editable employer top-up under `EIR §38` (combined EI + employer top-up up to `100%` of normal weekly gross earnings without EI clawback), computed **phase-by-phase** across maternity weeks (`55%` EI) and parental weeks (`55%` Standard or `33%` Extended).
  - `ca-ei-2026-adopt-oos`: ESDC's new `15`-week Adoption & Surrogacy Benefit effective `2026-12-13` is explicitly disclosed as outside v1.0 maternity + parental scope so adoptive and surrogacy families do not underestimate entitlement.
  - Offline snapshot pinned to 2026 federal EI maternity/parental statutory rules only; refuses out-of-window claims (`>= 2026-12-27` or `< 2025-12-28`), Québec QPIP claims, and self-employed claims.
- **Review**: Independently audited and verified (`R0-VERIFIED`) against primary Canadian federal statute (*Employment Insurance Act* & *Regulations*) and Service Canada / ESDC 2026 official schedules. Employer top-up terms and steady-salary weekly averaging (`annual / 52`) are explicitly disclosed as user-editable policy / estimation proxies rather than statutory guarantees.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Department of Justice Canada — *Employment Insurance Act* (S.C. 1996, c. 23), ss. 4, 6(2), 7, 8, 12, 13, 14(1), 14(1.1)(b), 22, 23(1.2), 23(5) | `2025-12-28` – `2026-12-26` | `in-force` | `https://laws-lois.justice.gc.ca/eng/acts/E-5.6/` |
| S2 | Department of Justice Canada — *Employment Insurance Regulations* (SOR/96-332), ss. 38, 76.09, 77.996, 77.9992, 93 | `2025-12-28` – `2026-12-26` | `in-force` | `https://laws-lois.justice.gc.ca/eng/regulations/SOR-96-332/` |
| S3 | Service Canada / ESDC — *EI maternity and parental benefits: Overview & What these benefits offer* (incl. 15-week adoption/surrogacy benefit effective `2026-12-13`) | `2025-12-28` – `2026-12-26` | `in-force` | `https://www.canada.ca/en/services/benefits/ei/ei-maternity-parental.html` |
| S4 | Service Canada / ESDC — *2026 Maximum Insurable Earnings & EI Premium Rate* (2026 MIE `$68,900`, weekly cap `$1,325.00`, `$729/wk` Standard, `$437/wk` Extended; temporary waiting-period waiver) | `2025-12-28` – `2026-12-26` | `in-force` | `https://www.canada.ca/en/employment-social-development/programs/ei/ei-list/ei-employers/premium-reduction-program/2026-maximum-insurable-earnings.html` |
| S5 | Service Canada / ESDC — *EI maternity and parental benefits: Employer top-up payments* (unregistered maternity/parental top-up exemption up to 100% of normal weekly earnings under `EIR §38`, distinct from registered 95% SUB plans under `EIR §37`) | `2025-12-28` – `2026-12-26` | `in-force` | `https://www.canada.ca/en/employment-social-development/programs/ei/ei-list/ei-roe/ei-employers-maternity-parental-benefits.html` |
| S6 | Retraite Québec / Gouvernement du Québec — *Québec Parental Insurance Plan (QPIP / RQAP)* (out-of-scope provincial regime for QC residents under `EIR §76.09`) | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.rqap.gouv.qc.ca/en` |
| S7 | Service Canada / ESDC — *2027 Maximum Insurable Earnings & EI Benefit Rate Schedule* (2027 MIE `$70,800`, `$749/wk` Standard / `$449/wk` Extended for claims starting on or after `2026-12-27`) | `2026-12-27` – | `in-force` (`2026-12-27+`; isolated out-of-scope for 2026 ruleset) | `https://www.canada.ca/en/employment-social-development/programs/ei/ei-list/ei-employers/premium-reduction-program/2027-maximum-insurable-earnings.html` |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds (2026 Federal EI — Excluding Québec)

| Parameter | 2026 Statutory Value | Legal Reference |
|---|---|---|
| Maximum Yearly Insurable Earnings (MIE) | `$68,900` CAD/year | `EIA §4` · S4 |
| Maximum Weekly Insurable Earnings (MWIE = MIE / 52) | `$1,325.00` CAD/week (exact) | `EIA §14(1.1)(b)` · S4 |
| Maternity Benefit Rate | `55%` of average weekly insurable earnings | `EIA §14(1), §22` · S4 |
| Maternity Maximum Weekly Benefit | `$729` CAD/week (`round($1,325.00 × 0.55)`) | `EIA §14(1), §6(2)` · S4 |
| Maternity Maximum Paid Weeks | `15` weeks (birth parent only; non-shareable) | `EIA §12(3)(a), §22` · S3 |
| Standard Parental Benefit Rate | `55%` of average weekly insurable earnings | `EIA §14(1), §23` · S4 |
| Standard Parental Maximum Weekly Benefit | `$729` CAD/week (`round($1,325.00 × 0.55)`) | `EIA §14(1), §6(2)` · S4 |
| Standard Parental Weeks (Single / Shared / Max per Parent / Bonus) | `35` / `40` / `35` / `+5` bonus sharing weeks | `EIA §12(3)(b)(i), §12(4)(b)(i), §23` · S3 |
| Standard Parental Benefit Window | Within `52` weeks (12 months) of birth or adoption placement | `EIA §23(2)` · S3 |
| Extended Parental Benefit Rate | `33%` of average weekly insurable earnings | `EIA §14(1), §23` · S4 |
| Extended Parental Maximum Weekly Benefit | `$437` CAD/week (`round($1,325.00 × 0.33)`) | `EIA §14(1), §6(2)` · S4 |
| Extended Parental Weeks (Single / Shared / Max per Parent / Bonus) | `61` / `69` / `61` / `+8` bonus sharing weeks | `EIA §12(3)(b)(ii), §12(4)(b)(ii), §23` · S3 |
| Extended Parental Benefit Window | Within `78` weeks (18 months) of birth or adoption placement | `EIA §23(2), §23(3.21)` · S3 |
| Waiting Period (2026 Full-Year Temporary Waiver) | `0` unpaid weeks by default across ALL of 2026 (`EIR §77.996` `2025-03-30..2026-10-10` & `EIR §77.9992` `2026-10-11..2027-10-09`); optional `1` unpaid week (`EIA §13`, deferred for 2nd sharing parent under `EIA §23(5)`) only if claimant opts in for an employer top-up plan | `EIA §13, §23(5)`, `EIR §77.996, §77.9992` · S1, S2 |
| Minimum Qualifying Insurable Hours (Regular Employees) | `600` insurable hours in the `EIA §8` qualifying period (shorter of 52 weeks or since last claim), plus `>40%` weekly interruption-of-earnings drop | `EIA §7, §8`, `EIR §93` · S1, S2, S3 |
| Employer Top-Up Clawback-Free Ceiling (Maternity/Parental) | Combined EI + employer top-up `<= 100%` of normal weekly gross earnings (no Service Canada registration required; must not reduce accumulated sick/vacation/severance credits). *(Distinct from registered 95% SUB plans for layoff/illness/training under `EIR §37`.)* | `EIR §38` · S2, S5 |
| Tax Treatment | All EI benefits and employer top-up payments are **taxable income** (federal & provincial income tax withheld at source; amounts shown are gross pre-tax). | *Income Tax Act* · S4 |

### 3.2 Formula, Calculation Order & Statutory Rounding

1. **Jurisdiction, Employment Status & Eligibility Gate**:
   - If `province === 'QC'`: **Retract as `OUT_OF_SCOPE`** (`QUEBEC_QPIP_OUT_OF_SCOPE`, citing `EIR §76.09`); direct user to QPIP (`rqap.gouv.qc.ca`) without declaring Québec residents legally ineligible.
   - If `employmentType === 'self_employed'`: **Retract as `OUT_OF_SCOPE`** (`SELF_EMPLOYED_OUT_OF_SCOPE`); self-employed workers are governed by the separate voluntary EI Special Benefits for Self-Employed People regime (12-month prior registration & annual earnings threshold), not the 600-hour regular employee test.
   - For each claiming regular employee parent, if `insurableHours < 600`: parent is **ineligible** (`EI = $0`, `shortfall = 600 - insurableHours`). Regular-employee claims also require an interruption of earnings (`>40%` drop in normal weekly earnings) within the `EIA §8` qualifying period (shorter of 52 weeks or since the last claim).
2. **Normal Weekly Gross & Insurable Weekly Earnings**:
   - `normalWeeklyGrossCents = roundHalfUp(annualGrossSalaryCents / 52)`
   - `insurableWeeklyCents = min(normalWeeklyGrossCents, 132500)` (`$68,900 / 52 = $1,325.00/wk` exact under `EIA §14(1.1)(b)`)
3. **Statutory Weekly EI Benefit Rate (Whole-Dollar `HALF_UP` Rounding under `EIA §6(2)`)**:
   - Under `EIA §14(1)` and `EIA §6(2)`, weekly benefit rates are rounded to the **nearest whole dollar** (`$0.50` rounds up):
   - `weeklyMatDollars = roundHalfUp(insurableWeeklyCents * 55 / 10000)` (max `$729`)
   - `weeklyStdParDollars = roundHalfUp(insurableWeeklyCents * 55 / 10000)` (max `$729`)
   - `weeklyExtParDollars = roundHalfUp(insurableWeeklyCents * 33 / 10000)` (max `$437`)
4. **Weeks Allocation, Sharing Constraints & Waiting Period**:
   - **Maternity**: `0 <= matWeeks <= 15` (birth parent only).
   - **Standard Parental**: `0 <= parent1ParWeeks <= 35`, `0 <= parent2ParWeeks <= 35`, `parent1ParWeeks + parent2ParWeeks <= 40`. When 2 eligible parents share and total `> 35`, up to `5` bonus weeks are unlocked.
   - **Extended Parental**: `0 <= parent1ParWeeks <= 61`, `0 <= parent2ParWeeks <= 61`, `parent1ParWeeks + parent2ParWeeks <= 69`. When 2 eligible parents share and total `> 61`, up to `8` bonus weeks are unlocked.
   - **No Silent Clamping**: Cross-field contradictions (e.g., `parent1ParWeeks + parent2ParWeeks > 40` on Standard or `> 69` on Extended, `topUpWeeks > totalP1LeaveWeeks`, or `topUpPercent > 100`) MUST be rejected cleanly with retracted derived outputs.
   - **Shared Choice Lock**: Both parents sharing parental benefits for the same child **must choose the same option** (Standard or Extended); once the first parental benefit payment is issued, the choice is **irrevocable** (`EIA §23(1.2)`).
   - **Waiting Period (2026 Waiver)**: `waitingPeriodMode === 'waived_2026'` (default) → `waitingWeeks = 0` (`EIR §77.996` & `EIR §77.9992`). If user opts into `waitingPeriodMode === 'voluntary_1wk'` (for employer top-up compatibility) → `waitingWeeks = 1` for Parent 1 and `0` for Parent 2 (`EIA §13`, `EIA §23(5)`).
5. **Gross EI Totals**:
   - `matTotal = matWeeks * weeklyMat`
   - `parent1ParTotal = parent1ParWeeks * weeklyPar1`
   - `parent2ParTotal = parent2ParWeeks * weeklyPar2`
   - `totalEI = matTotal + parent1ParTotal + parent2ParTotal`
   - `totalPaidWeeks = matWeeks + parent1ParWeeks + parent2ParWeeks`
   - `p1CalendarWeeks = waitingWeeks + matWeeks + parent1ParWeeks` (Single birth parent full leave: `50` weeks Standard / `76` weeks Extended with 2026 waiver; `51` / `77` weeks if voluntary 1-week waiting period opted in).
6. **Phase-Aware Employer Top-Up (User-Editable Policy Proxy under `EIR §38`)**:
   - User configures Parent 1 `topUpPercent` (`0%`–`100%` of `normalWeeklyGross`; `>100%` rejected or capped at `100%` under `EIR §38` clawback-free ceiling) and `topUpWeeks` (`0` to `matWeeks + parent1ParWeeks`).
   - Top-up is calculated **phase-by-phase** (first across paid Maternity weeks, then remaining top-up weeks across Parent 1's paid Parental weeks):
     - `targetWeeklyCents = roundHalfUp(normalWeeklyGrossCents * topUpPercent / 100)` (capped at `normalWeeklyGrossCents` under `EIR §38`)
     - `topUpMatWeeks = min(topUpWeeks, matWeeks)`
     - `topUpParWeeks = min(max(0, topUpWeeks - matWeeks), parent1ParWeeks)`
     - `weeklyTopUpMatCents = max(0, targetWeeklyCents - weeklyMatCents)`
     - `weeklyTopUpParCents = max(0, targetWeeklyCents - weeklyPar1Cents)`
     - `totalTopUpCents = topUpMatWeeks * weeklyTopUpMatCents + topUpParWeeks * weeklyTopUpParCents`
     - `combinedGrossCents = totalEICents + totalTopUpCents`
   - *Example*: `$1,500/wk` normal wage, `95%` target (`$1,425/wk`), `16` top-up weeks on Extended Parental (`15` mat + `61` ext): `15 × ($1,425 - $729) + 1 × ($1,425 - $437) = $10,440 + $988 = $11,428`.
7. **Statutory Rules vs Estimation Proxies**:
   - **Hard Law**: MIE `$68,900`, weekly insurable cap `$1,325.00` (`EIA §14(1.1)(b)`), weekly benefit caps `$729` / `$437` (`EIA §14(1)`, `EIA §6(2)`), rates `55%` / `33%`, week limits `15` / `35` / `40` / `61` / `69`, 2026 full-year waiting-period waiver (`EIR §77.996` & `§77.9992`), `600`-hour regular-employee threshold (`EIA §7, §8`, `EIR §93`), irrevocable election (`EIA §23(1.2)`), Québec QPIP scope exclusion (`EIR §76.09`), `EIR §38` 100% top-up exemption.
   - **Estimation Proxies (Clearly Disclosed in UI)**:
     - Steady annual salary divided by `52` is used to estimate `AWIE`; Service Canada actually averages the claimant's `14`–`22` highest-earning ("best") weeks in the `EIA §8` qualifying period based on the regional unemployment rate.
     - Amounts are **gross pre-tax**; actual take-home depends on federal/provincial tax brackets and withholding.
     - EI Family Supplement (low-income families receiving CCB, net family income `<= $25,921`, up to `80%` rate) and Working While on Claim (`50¢` clawback per `$1` earned up to `90%` of weekly insurable earnings) are outside the core Standard vs Extended comparison.
     - Employer top-up is entirely employer-policy-driven (not mandated by EI).

### 3.3 Eligibility, Exceptions & Exclusions

- **Québec Residents (`QC`)**: `OUT_OF_SCOPE` (`EIR §76.09`). Governed by Québec Parental Insurance Plan (QPIP / RQAP, `rqap.gouv.qc.ca`), which has no waiting period and uses a `$2,000` minimum insurable earnings threshold instead of 600 hours.
- **Self-Employed Workers**: `OUT_OF_SCOPE`. Governed by the separate voluntary EI Special Benefits for Self-Employed People program (requires registering at least `12` months prior to claiming and meeting annual self-employed earnings thresholds), not the 600-hour regular employee test.
- **Adoption & Surrogacy 15-Week Benefit (Effective `2026-12-13`)**: ESDC's new `15`-week adoption and surrogacy benefit taking effect `2026-12-13` is outside v1.0 maternity + parental scope; adoptive and surrogacy families should consult Service Canada directly so they do not underestimate entitlement.
- **Irrevocable Choice (`EIA §23(1.2)`)**: Once the first parental benefit payment is issued, neither parent can switch between Standard (`55%`) and Extended (`33%`).
- **Insufficient Hours (`< 600` hours)**: Regular-employee claimant does not qualify for EI maternity or parental benefits.

---

## 4. Independent Ground-Truth Spot Checks（8 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

1. **Case 1 (At/Above 2026 MIE — Single Birth Parent, 2026 Waived Waiting Period: Standard 15+35 vs Extended 15+61)**: `province=ON, employment=employee, salary=$75,000/yr, hours=1800, waitingPeriodMode=waived_2026, topUp=0` → `AWIE = min($75,000/52, $68,900/52) = $1,325.00/wk`; `waitingWeeks = 0` (`EIR §77.996 / §77.9992`); Maternity `round($1,325 × 0.55) = $729/wk × 15 = $10,935`; Standard Parental `$729/wk × 35 = $25,515` → Standard Total = **`$36,450`** (`50` paid wks / **`50` continuous calendar wks**); Extended Parental `round($1,325 × 0.33) = $437/wk × 61 = $26,657` → Extended Total = **`$37,592`** (`76` paid wks / **`76` continuous calendar wks**); Extended vs Standard diff = **`+$1,142` total (`-$292/wk` parental rate)**.
2. **Case 2 (Below 2026 MIE — `$52,000/yr` Single Birth Parent, Waived Waiting Period)**: `province=BC, employment=employee, salary=$52,000/yr, hours=1200, waitingPeriodMode=waived_2026, topUp=0` → `AWIE = $52,000/52 = $1,000.00/wk`; `waitingWeeks = 0`; Maternity `$550/wk × 15 = $8,250`; Standard Parental `$550/wk × 35 = $19,250` → Standard Total = **`$27,500`** (`50` wks); Extended Parental `$330/wk × 61 = $20,130` → Extended Total = **`$28,380`** (`76` wks); Extended vs Standard diff = **`+$880` total (`-$220/wk` parental rate)**.
3. **Case 3 (Two-Parent Shared — 40w Standard vs 69w Extended with Bonus Weeks, Waived Waiting Period)**: `province=AB, employment=employee, P1(birth)=$70,000/yr (1800h), P2=$52,000/yr (1500h), waitingPeriodMode=waived_2026, topUp=0` → `waitingWeeks = 0` for both parents; Standard (`15` mat + `35` P1 par + `5` P2 bonus par = `55` paid wks): P1 `15×$729 + 35×$729 = $36,450`, P2 `5×$550 = $2,750` → Household Standard = **`$39,200`** (`+$2,750` from 5 bonus weeks); Extended (`15` mat + `61` P1 par + `8` P2 bonus par = `84` paid wks): P1 `15×$729 + 61×$437 = $37,592`, P2 `8×$330 = $2,640` → Household Extended = **`$40,232`** (`+$2,640` from 8 bonus weeks); Household Extended vs Standard diff = **`+$1,032`**.
4. **Case 4 (With Employer Top-Up — 15 Maternity Weeks on Standard under `EIR §38`)**: `province=ON, employment=employee, salary=$78,000/yr ($1,500.00/wk normal gross), hours=1950, 1 birth parent, Standard 15+35, waitingPeriodMode=waived_2026, Employer Top-Up = 95% of normal weekly gross for 15 weeks` → EI Maternity `15×$729 = $10,935`; Target weekly `$1,500 × 0.95 = $1,425.00/wk` (`<= $1,500` 100% `EIR §38` cap); Weekly top-up `$1,425.00 - $729.00 = $696.00/wk × 15 wks` = **`$10,440.00`**; EI Standard Parental `35×$729 = $25,515` → Total EI = **`$36,450`**, Total Employer Top-Up = **`$10,440`**, Combined Gross = **`$46,890`** (all taxable).
5. **Case 5 (Cross-Phase Employer Top-Up — 16 Weeks Across Maternity + Extended Parental under `EIR §38`)**: `province=ON, employment=employee, salary=$78,000/yr ($1,500.00/wk normal gross), hours=1950, 1 birth parent, Extended 15+61, waitingPeriodMode=waived_2026, Employer Top-Up = 95% ($1,425.00/wk) for 16 weeks` → First `15` maternity weeks: `15 × ($1,425 - $729) = 15 × $696 = $10,440.00`; `16th` week (1st Extended Parental week at `$437/wk`): `1 × ($1,425 - $437) = $988.00` → Total Employer Top-Up = **`$11,428.00`** (NOT flat `16 × $696 = $11,136`); Total EI = **`$37,592`**, Combined Gross = **`$49,020.00`**.
6. **Case 6 (Voluntary 1-Week Waiting Period Opt-In for Employer Top-Up Compatibility)**: `province=ON, employment=employee, salary=$75,000/yr, hours=1800, 1 birth parent, Standard 15+35, waitingPeriodMode=voluntary_1wk, topUp=0` → `waitingWeeks = 1` (`EIA §13`); paid EI weeks unchanged (`50` paid wks = **`$36,450`**), continuous calendar duration = **`51` weeks** (`1` unpaid waiting wk + `15` mat + `35` par); if shared with Parent 2, Parent 2 waiting weeks = `0` (`EIA §23(5)`).
7. **Case 7 (Québec `OUT_OF_SCOPE` under `EIR §76.09` & `<600` Hours Ineligibility Gate)**: `(7a) province=QC, employment=employee, salary=$65,000/yr, hours=1500` → **`OUT_OF_SCOPE`** (`reason=QUEBEC_QPIP_OUT_OF_SCOPE`, derived federal EI retracted, redirect to QPIP `rqap.gouv.qc.ca`); `(7b) province=ON, employment=employee, salary=$52,000/yr, hours=550` → **INELIGIBLE** (`eligible=false`, `reason=INSUFFICIENT_INSURABLE_HOURS`, shortfall = `50` hrs, Federal EI = **`$0`**).
8. **Case 8 (Self-Employed `OUT_OF_SCOPE` Guardrail)**: `province=ON, employment=self_employed, salary=$65,000/yr, hours=1500` → **`OUT_OF_SCOPE`** (`reason=SELF_EMPLOYED_OUT_OF_SCOPE`, derived federal employee EI retracted; disclose separate voluntary EI Special Benefits for Self-Employed People regime).

---

## 5. Uncertainties & Open Questions
- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 baseline for Canada 2026 EI Maternity & Parental Benefits (MIE `$68,900`, `$729/wk` Standard 55%, `$437/wk` Extended 33%, shared bonus weeks 5/8, 600h eligibility, QC QPIP exclusion, EIR §38 top-up) | `verified-enacted-in-force` | S1, S2, S3, S4, S5, S6 | Drafted `docs/LAW-SPEC.md` (`DRAFT`); sent to Codex R0 dual-verification |
| `2026-12-30` | Applied Codex R0 findings: full-year 2026 waiting-period waiver (`EIR §77.996` & `§77.9992`, default `0` wks + `voluntary_1wk` opt-in), removed erroneous `EIR §39.1`, phase-aware top-up formula (`$11,428` 16-wk Extended), regular-employee `EIA §8` scope + self-employed `OUT_OF_SCOPE`, Québec `OUT_OF_SCOPE` (`EIR §76.09`), `2026-12-13` 15-wk adoption/surrogacy scope note, exact `EIA §14(1)` / `§14(1.1)(b)` / `§6(2)` / `§23(5)` citations, updated S4/S5/S7 | `verified-enacted-in-force` | S1, S2, S3, S4, S5, S6, S7 | Updated `docs/LAW-SPEC.md` and marked `R0-VERIFIED` |
| `2026-12-30` | 2027 EI benefit rate increase (`$749/wk` Standard / `$449/wk` Extended effective `2026-12-27`, MIE `$70,800`) | `verified-enacted-in-force` | S7 | Recorded in Section 2 as `in-force (isolated out-of-scope for 2026 ruleset)`; NOT applied to 2026 active rule set |

> Allowed classifications: `verified-enacted-in-force`（更新規格→Oracle→程式）｜`enacted-future-scheduled`（建未來版本規則集，不動現行）｜`draft-or-announcement`（僅追蹤，不改現行）｜`misread-or-false-alarm`（記誤判原因，維持原程式）｜`implementation-bug`（依已確認規格修程式）｜`insufficient-evidence`（暫緩變更，交叉查核）。
