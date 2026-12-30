'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ca-ei-parental",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "CA",
    "jurisdiction": "CA-Federal-Excl-QC",
    "taxYear": 2026,
    "effectiveFrom": "2025-12-28",
    "effectiveTo": "2026-12-26",
    "reviewDue": "2026-12-27",
    "authority": "Service Canada / ESDC — Employment Insurance Act (S.C. 1996, c. 23, ss. 4, 6(2), 7, 8, 12, 13, 14(1), 14(1.1)(b), 22, 23) & Employment Insurance Regulations (SOR/96-332, ss. 38, 76.09, 77.996, 77.9992, 93)",
    "officialUrl": "https://www.canada.ca/en/services/benefits/ei/ei-maternity-parental.html",
    "checkedAt": "2026-12-30",
    "timeZone": "America/Toronto",
    "sources": [
      "Department of Justice Canada — Employment Insurance Act (S.C. 1996, c. 23), ss. 4, 6(2) (nearest-dollar HALF_UP), 7, 8 (qualifying period), 12, 13, 14(1) (55%/33% rates), 14(1.1)(b) (weekly insurable cap), 22 (maternity), 23(1.2) (irrevocable choice), 23(5) (second-parent waiting deferral).",
      "Department of Justice Canada — Employment Insurance Regulations (SOR/96-332), s. 38 (maternity/parental employer top-up up to 100% of normal weekly gross), s. 76.09 (Québec QPIP scope), ss. 77.996 & 77.9992 (full-year 2026 waiting-period waiver), s. 93 (600 insurable hours).",
      "Service Canada / ESDC — 2026 Maximum Insurable Earnings ($68,900/yr, $1,325.00/wk; $729/wk Standard 55%, $437/wk Extended 33%).",
      "Service Canada / ESDC — EI maternity and parental benefits: Employer top-up payments (EIR s. 38 distinct from registered 95% SUB plans under EIR s. 37)."
    ],
    "exclusions": [
      "Québec residents (QC) are OUT_OF_SCOPE (EIR s. 76.09); governed by the Québec Parental Insurance Plan (QPIP / RQAP) at rqap.gouv.qc.ca.",
      "Self-employed workers are OUT_OF_SCOPE; governed by the separate voluntary EI Special Benefits for Self-Employed People regime rather than the 600-hour regular-employee test.",
      "ESDC's 15-week Adoption & Surrogacy Benefit effective 2026-12-13 is outside v1.0 maternity + parental scope; adoptive/surrogacy families should verify additional entitlement with Service Canada.",
      "2027 EI rate schedule ($749/wk Standard, $449/wk Extended, MIE $70,800 effective 2026-12-27) is isolated out-of-scope for the 2026 ruleset."
    ],
    "assumptions": [
      "All monetary values are computed in exact integer CAD cents using BigInt with statutory nearest-dollar HALF_UP weekly EI benefit rounding (EIA s. 6(2)).",
      "Steady annual salary divided by 52 is an estimation proxy for Average Weekly Insurable Earnings; Service Canada averages 14–22 best weeks in the EIA s. 8 qualifying period.",
      "All EI benefits and employer top-up payments are gross pre-tax taxable income; EI Family Supplement and Working While on Claim are outside the core Standard vs Extended comparison."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "ca-ei-parental-2026",
      "from": "2025-12-28",
      "toExclusive": "2026-12-27",
      "paramsRef": "ca2026"
    }
  ],
  "format": {
    "currency": "CAD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "province",
      "type": "enum",
      "options": [
        "ON",
        "BC",
        "AB",
        "MB",
        "SK",
        "NS",
        "NB",
        "NL",
        "PE",
        "YT",
        "NT",
        "NU"
      ],
      "default": "ON",
      "privacy": "public",
      "required": true
    },
    {
      "id": "employmentType",
      "type": "enum",
      "options": [
        "employee"
      ],
      "default": "employee",
      "privacy": "public",
      "required": true
    },
    {
      "id": "planType",
      "type": "enum",
      "options": [
        "standard",
        "extended"
      ],
      "default": "standard",
      "privacy": "public",
      "required": true
    },
    {
      "id": "waitingPeriodMode",
      "type": "enum",
      "options": [
        "waived_2026",
        "voluntary_1wk"
      ],
      "default": "waived_2026",
      "privacy": "public",
      "required": true
    },
    {
      "id": "sharingMode",
      "type": "enum",
      "options": [
        "single",
        "shared"
      ],
      "default": "single",
      "privacy": "public",
      "required": true
    },
    {
      "id": "p1AnnualSalaryCad",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "75000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "p1InsurableHours",
      "type": "integer",
      "min": "0",
      "max": "3000",
      "default": "1800",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "matWeeks",
      "type": "integer",
      "min": "0",
      "max": "15",
      "default": "15",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "p1ParWeeks",
      "type": "integer",
      "min": "0",
      "max": "61",
      "default": "35",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "p2AnnualSalaryCad",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "52000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "p2InsurableHours",
      "type": "integer",
      "min": "0",
      "max": "3000",
      "default": "1500",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "p2ParWeeks",
      "type": "integer",
      "min": "0",
      "max": "61",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "topUpPercent",
      "type": "integer",
      "min": "0",
      "max": "100",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "topUpWeeks",
      "type": "integer",
      "min": "0",
      "max": "76",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "stdSingleMax2026",
      "kind": "official",
      "values": {
        "province": "ON",
        "employmentType": "employee",
        "planType": "standard",
        "waitingPeriodMode": "waived_2026",
        "sharingMode": "single",
        "p1AnnualSalaryCad": "75000.00",
        "p1InsurableHours": "1800",
        "matWeeks": "15",
        "p1ParWeeks": "35",
        "p2AnnualSalaryCad": "52000.00",
        "p2InsurableHours": "1500",
        "p2ParWeeks": "0",
        "topUpPercent": "0",
        "topUpWeeks": "0"
      }
    },
    {
      "id": "extTopUp16wk",
      "kind": "official",
      "values": {
        "province": "ON",
        "employmentType": "employee",
        "planType": "extended",
        "waitingPeriodMode": "waived_2026",
        "sharingMode": "single",
        "p1AnnualSalaryCad": "78000.00",
        "p1InsurableHours": "1950",
        "matWeeks": "15",
        "p1ParWeeks": "61",
        "p2AnnualSalaryCad": "52000.00",
        "p2InsurableHours": "1500",
        "p2ParWeeks": "0",
        "topUpPercent": "95",
        "topUpWeeks": "16"
      }
    },
    {
      "id": "sharedBonusStd",
      "kind": "official",
      "values": {
        "province": "AB",
        "employmentType": "employee",
        "planType": "standard",
        "waitingPeriodMode": "waived_2026",
        "sharingMode": "shared",
        "p1AnnualSalaryCad": "70000.00",
        "p1InsurableHours": "1800",
        "matWeeks": "15",
        "p1ParWeeks": "35",
        "p2AnnualSalaryCad": "52000.00",
        "p2InsurableHours": "1500",
        "p2ParWeeks": "5",
        "topUpPercent": "0",
        "topUpWeeks": "0"
      }
    },
    {
      "id": "belowMieSingle",
      "kind": "official",
      "values": {
        "province": "BC",
        "employmentType": "employee",
        "planType": "standard",
        "waitingPeriodMode": "waived_2026",
        "sharingMode": "single",
        "p1AnnualSalaryCad": "52000.00",
        "p1InsurableHours": "1200",
        "matWeeks": "15",
        "p1ParWeeks": "35",
        "p2AnnualSalaryCad": "52000.00",
        "p2InsurableHours": "1500",
        "p2ParWeeks": "0",
        "topUpPercent": "0",
        "topUpWeeks": "0"
      }
    }
  ],
  "params": {
    "ca2026": {
      "mieAnnualCents": "6890000",
      "mwieWeeklyCents": "132500",
      "minHours": "600",
      "matRatePct": "55",
      "stdRatePct": "55",
      "extRatePct": "33",
      "maxMatWeeks": "15",
      "stdSingleMaxWeeks": "35",
      "stdSharedMaxWeeks": "40",
      "extSingleMaxWeeks": "61",
      "extSharedMaxWeeks": "69",
      "maxSalaryCents": "100000000"
    }
  },
  "nodes": [
    {
      "id": "isExtended",
      "op": "logic.eq",
      "args": [
        "$in.planType",
        "extended"
      ]
    },
    {
      "id": "isShared",
      "op": "logic.eq",
      "args": [
        "$in.sharingMode",
        "shared"
      ]
    },
    {
      "id": "isVoluntaryWait",
      "op": "logic.eq",
      "args": [
        "$in.waitingPeriodMode",
        "voluntary_1wk"
      ]
    },
    {
      "id": "p1Eligible",
      "op": "logic.gte",
      "args": [
        "$in.p1InsurableHours",
        "$p.minHours"
      ]
    },
    {
      "id": "p2EligibleHours",
      "op": "logic.gte",
      "args": [
        "$in.p2InsurableHours",
        "$p.minHours"
      ]
    },
    {
      "id": "p2Eligible",
      "op": "logic.and",
      "args": [
        "$n.isShared",
        "$n.p2EligibleHours"
      ]
    },
    {
      "id": "anyEligible",
      "op": "logic.or",
      "args": [
        "$n.p1Eligible",
        "$n.p2Eligible"
      ]
    },
    {
      "id": "p1HoursShortfallRaw",
      "op": "math.sub",
      "args": [
        "$p.minHours",
        "$in.p1InsurableHours"
      ]
    },
    {
      "id": "p1HoursShortfall",
      "op": "math.max",
      "args": [
        "0",
        "$n.p1HoursShortfallRaw"
      ]
    },
    {
      "id": "p2HoursShortfallRaw",
      "op": "math.sub",
      "args": [
        "$p.minHours",
        "$in.p2InsurableHours"
      ]
    },
    {
      "id": "p2HoursShortfallPos",
      "op": "math.max",
      "args": [
        "0",
        "$n.p2HoursShortfallRaw"
      ]
    },
    {
      "id": "p2HoursShortfall",
      "op": "logic.if",
      "args": [
        "$n.isShared",
        "$n.p2HoursShortfallPos",
        "0"
      ]
    },
    {
      "id": "p1NormalWeeklyCents",
      "op": "math.divRound",
      "args": [
        "$in.p1AnnualSalaryCad",
        "52"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "p1InsurableWeeklyCents",
      "op": "math.min",
      "args": [
        "$n.p1NormalWeeklyCents",
        "$p.mwieWeeklyCents"
      ]
    },
    {
      "id": "p1WeeklyMatDollars",
      "op": "math.mulDivRound",
      "args": [
        "$n.p1InsurableWeeklyCents",
        "$p.matRatePct",
        "10000"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "p1WeeklyMatCentsRaw",
      "op": "math.mul",
      "args": [
        "$n.p1WeeklyMatDollars",
        "100"
      ]
    },
    {
      "id": "p1WeeklyMatCents",
      "op": "logic.if",
      "args": [
        "$n.p1Eligible",
        "$n.p1WeeklyMatCentsRaw",
        "0"
      ]
    },
    {
      "id": "p1WeeklyStdParDollars",
      "op": "math.mulDivRound",
      "args": [
        "$n.p1InsurableWeeklyCents",
        "$p.stdRatePct",
        "10000"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "p1WeeklyStdParCentsRaw",
      "op": "math.mul",
      "args": [
        "$n.p1WeeklyStdParDollars",
        "100"
      ]
    },
    {
      "id": "p1WeeklyStdParCents",
      "op": "logic.if",
      "args": [
        "$n.p1Eligible",
        "$n.p1WeeklyStdParCentsRaw",
        "0"
      ]
    },
    {
      "id": "p1WeeklyExtParDollars",
      "op": "math.mulDivRound",
      "args": [
        "$n.p1InsurableWeeklyCents",
        "$p.extRatePct",
        "10000"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "p1WeeklyExtParCentsRaw",
      "op": "math.mul",
      "args": [
        "$n.p1WeeklyExtParDollars",
        "100"
      ]
    },
    {
      "id": "p1WeeklyExtParCents",
      "op": "logic.if",
      "args": [
        "$n.p1Eligible",
        "$n.p1WeeklyExtParCentsRaw",
        "0"
      ]
    },
    {
      "id": "p1WeeklyParCents",
      "op": "logic.if",
      "args": [
        "$n.isExtended",
        "$n.p1WeeklyExtParCents",
        "$n.p1WeeklyStdParCents"
      ]
    },
    {
      "id": "p2NormalWeeklyCents",
      "op": "math.divRound",
      "args": [
        "$in.p2AnnualSalaryCad",
        "52"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "p2InsurableWeeklyCents",
      "op": "math.min",
      "args": [
        "$n.p2NormalWeeklyCents",
        "$p.mwieWeeklyCents"
      ]
    },
    {
      "id": "p2WeeklyStdParDollars",
      "op": "math.mulDivRound",
      "args": [
        "$n.p2InsurableWeeklyCents",
        "$p.stdRatePct",
        "10000"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "p2WeeklyStdParCentsRaw",
      "op": "math.mul",
      "args": [
        "$n.p2WeeklyStdParDollars",
        "100"
      ]
    },
    {
      "id": "p2WeeklyStdParCents",
      "op": "logic.if",
      "args": [
        "$n.p2Eligible",
        "$n.p2WeeklyStdParCentsRaw",
        "0"
      ]
    },
    {
      "id": "p2WeeklyExtParDollars",
      "op": "math.mulDivRound",
      "args": [
        "$n.p2InsurableWeeklyCents",
        "$p.extRatePct",
        "10000"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "p2WeeklyExtParCentsRaw",
      "op": "math.mul",
      "args": [
        "$n.p2WeeklyExtParDollars",
        "100"
      ]
    },
    {
      "id": "p2WeeklyExtParCents",
      "op": "logic.if",
      "args": [
        "$n.p2Eligible",
        "$n.p2WeeklyExtParCentsRaw",
        "0"
      ]
    },
    {
      "id": "p2WeeklyParCents",
      "op": "logic.if",
      "args": [
        "$n.isExtended",
        "$n.p2WeeklyExtParCents",
        "$n.p2WeeklyStdParCents"
      ]
    },
    {
      "id": "singleParCap",
      "op": "logic.if",
      "args": [
        "$n.isExtended",
        "$p.extSingleMaxWeeks",
        "$p.stdSingleMaxWeeks"
      ]
    },
    {
      "id": "sharedParCap",
      "op": "logic.if",
      "args": [
        "$n.isExtended",
        "$p.extSharedMaxWeeks",
        "$p.stdSharedMaxWeeks"
      ]
    },
    {
      "id": "p1ParWeeksValid",
      "op": "round.clamp",
      "args": [
        "$in.p1ParWeeks"
      ],
      "hardMin": "0",
      "hardMax": "$n.singleParCap"
    },
    {
      "id": "p2ParMaxAllowed",
      "op": "logic.if",
      "args": [
        "$n.isShared",
        "$n.singleParCap",
        "0"
      ]
    },
    {
      "id": "p2ParWeeksValid",
      "op": "round.clamp",
      "args": [
        "$in.p2ParWeeks"
      ],
      "hardMin": "0",
      "hardMax": "$n.p2ParMaxAllowed"
    },
    {
      "id": "totalParWeeksInput",
      "op": "math.add",
      "args": [
        "$n.p1ParWeeksValid",
        "$n.p2ParWeeksValid"
      ]
    },
    {
      "id": "totalParCapAllowed",
      "op": "logic.if",
      "args": [
        "$n.isShared",
        "$n.sharedParCap",
        "$n.singleParCap"
      ]
    },
    {
      "id": "totalParWeeksValid",
      "op": "round.clamp",
      "args": [
        "$n.totalParWeeksInput"
      ],
      "hardMin": "0",
      "hardMax": "$n.totalParCapAllowed"
    },
    {
      "id": "p1TotalLeaveWeeksInput",
      "op": "math.add",
      "args": [
        "$in.matWeeks",
        "$n.p1ParWeeksValid"
      ]
    },
    {
      "id": "topUpWeeksValid",
      "op": "round.clamp",
      "args": [
        "$in.topUpWeeks"
      ],
      "hardMin": "0",
      "hardMax": "$n.p1TotalLeaveWeeksInput"
    },
    {
      "id": "effMatWeeks",
      "op": "logic.if",
      "args": [
        "$n.p1Eligible",
        "$in.matWeeks",
        "0"
      ]
    },
    {
      "id": "effP1ParWeeks",
      "op": "logic.if",
      "args": [
        "$n.p1Eligible",
        "$n.p1ParWeeksValid",
        "0"
      ]
    },
    {
      "id": "effP2ParWeeks",
      "op": "logic.if",
      "args": [
        "$n.p2Eligible",
        "$n.p2ParWeeksValid",
        "0"
      ]
    },
    {
      "id": "matTotalCents",
      "op": "math.mul",
      "args": [
        "$n.effMatWeeks",
        "$n.p1WeeklyMatCents"
      ]
    },
    {
      "id": "p1ParTotalCents",
      "op": "math.mul",
      "args": [
        "$n.effP1ParWeeks",
        "$n.p1WeeklyParCents"
      ]
    },
    {
      "id": "p1TotalEiCents",
      "op": "math.add",
      "args": [
        "$n.matTotalCents",
        "$n.p1ParTotalCents"
      ]
    },
    {
      "id": "p2ParTotalCents",
      "op": "math.mul",
      "args": [
        "$n.effP2ParWeeks",
        "$n.p2WeeklyParCents"
      ]
    },
    {
      "id": "totalEiCents",
      "op": "math.add",
      "args": [
        "$n.p1TotalEiCents",
        "$n.p2ParTotalCents"
      ]
    },
    {
      "id": "p1PaidWeeks",
      "op": "math.add",
      "args": [
        "$n.effMatWeeks",
        "$n.effP1ParWeeks"
      ]
    },
    {
      "id": "totalPaidWeeks",
      "op": "math.add",
      "args": [
        "$n.p1PaidWeeks",
        "$n.effP2ParWeeks"
      ]
    },
    {
      "id": "hasAnyPaidWeeks",
      "op": "logic.gt",
      "args": [
        "$n.totalPaidWeeks",
        "0"
      ]
    },
    {
      "id": "waitFlagAny",
      "op": "logic.and",
      "args": [
        "$n.isVoluntaryWait",
        "$n.hasAnyPaidWeeks"
      ]
    },
    {
      "id": "waitingWeeks",
      "op": "logic.if",
      "args": [
        "$n.waitFlagAny",
        "1",
        "0"
      ]
    },
    {
      "id": "hasP1PaidWeeks",
      "op": "logic.gt",
      "args": [
        "$n.p1PaidWeeks",
        "0"
      ]
    },
    {
      "id": "waitFlagP1",
      "op": "logic.and",
      "args": [
        "$n.isVoluntaryWait",
        "$n.hasP1PaidWeeks"
      ]
    },
    {
      "id": "p1WaitingWeeks",
      "op": "logic.if",
      "args": [
        "$n.waitFlagP1",
        "1",
        "0"
      ]
    },
    {
      "id": "p1CalendarWeeks",
      "op": "math.add",
      "args": [
        "$n.p1WaitingWeeks",
        "$n.p1PaidWeeks"
      ]
    },
    {
      "id": "combinedParWeeks",
      "op": "math.add",
      "args": [
        "$n.effP1ParWeeks",
        "$n.effP2ParWeeks"
      ]
    },
    {
      "id": "bonusWeeksRaw",
      "op": "math.sub",
      "args": [
        "$n.combinedParWeeks",
        "$n.singleParCap"
      ]
    },
    {
      "id": "bonusWeeksPos",
      "op": "math.max",
      "args": [
        "0",
        "$n.bonusWeeksRaw"
      ]
    },
    {
      "id": "bonusWeeksUnlocked",
      "op": "logic.if",
      "args": [
        "$n.isShared",
        "$n.bonusWeeksPos",
        "0"
      ]
    },
    {
      "id": "targetWeeklyCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.p1NormalWeeklyCents",
        "$in.topUpPercent",
        "100"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "topUpMatWeeksRaw",
      "op": "math.min",
      "args": [
        "$n.topUpWeeksValid",
        "$n.effMatWeeks"
      ]
    },
    {
      "id": "topUpMatWeeks",
      "op": "logic.if",
      "args": [
        "$n.p1Eligible",
        "$n.topUpMatWeeksRaw",
        "0"
      ]
    },
    {
      "id": "topUpRemSub",
      "op": "math.sub",
      "args": [
        "$n.topUpWeeksValid",
        "$n.effMatWeeks"
      ]
    },
    {
      "id": "topUpRemAfterMat",
      "op": "math.max",
      "args": [
        "0",
        "$n.topUpRemSub"
      ]
    },
    {
      "id": "topUpParWeeksRaw",
      "op": "math.min",
      "args": [
        "$n.topUpRemAfterMat",
        "$n.effP1ParWeeks"
      ]
    },
    {
      "id": "topUpParWeeks",
      "op": "logic.if",
      "args": [
        "$n.p1Eligible",
        "$n.topUpParWeeksRaw",
        "0"
      ]
    },
    {
      "id": "weeklyTopUpMatDiff",
      "op": "math.sub",
      "args": [
        "$n.targetWeeklyCents",
        "$n.p1WeeklyMatCents"
      ]
    },
    {
      "id": "weeklyTopUpMatPos",
      "op": "math.max",
      "args": [
        "0",
        "$n.weeklyTopUpMatDiff"
      ]
    },
    {
      "id": "weeklyTopUpMatCents",
      "op": "logic.if",
      "args": [
        "$n.p1Eligible",
        "$n.weeklyTopUpMatPos",
        "0"
      ]
    },
    {
      "id": "weeklyTopUpParDiff",
      "op": "math.sub",
      "args": [
        "$n.targetWeeklyCents",
        "$n.p1WeeklyParCents"
      ]
    },
    {
      "id": "weeklyTopUpParPos",
      "op": "math.max",
      "args": [
        "0",
        "$n.weeklyTopUpParDiff"
      ]
    },
    {
      "id": "weeklyTopUpParCents",
      "op": "logic.if",
      "args": [
        "$n.p1Eligible",
        "$n.weeklyTopUpParPos",
        "0"
      ]
    },
    {
      "id": "totalTopUpMatCents",
      "op": "math.mul",
      "args": [
        "$n.topUpMatWeeks",
        "$n.weeklyTopUpMatCents"
      ]
    },
    {
      "id": "totalTopUpParCents",
      "op": "math.mul",
      "args": [
        "$n.topUpParWeeks",
        "$n.weeklyTopUpParCents"
      ]
    },
    {
      "id": "totalTopUpCents",
      "op": "math.add",
      "args": [
        "$n.totalTopUpMatCents",
        "$n.totalTopUpParCents"
      ]
    },
    {
      "id": "combinedGrossCents",
      "op": "math.add",
      "args": [
        "$n.totalEiCents",
        "$n.totalTopUpCents"
      ]
    },
    {
      "id": "benchStdP1ParWeeks",
      "op": "logic.if",
      "args": [
        "$n.p1Eligible",
        "$p.stdSingleMaxWeeks",
        "0"
      ]
    },
    {
      "id": "benchStdP1ParCents",
      "op": "math.mul",
      "args": [
        "$n.benchStdP1ParWeeks",
        "$n.p1WeeklyStdParCents"
      ]
    },
    {
      "id": "benchStdP1TotalCents",
      "op": "math.add",
      "args": [
        "$n.matTotalCents",
        "$n.benchStdP1ParCents"
      ]
    },
    {
      "id": "benchStdP2BonusWeeks",
      "op": "logic.if",
      "args": [
        "$n.p2Eligible",
        "5",
        "0"
      ]
    },
    {
      "id": "benchStdP2Cents",
      "op": "math.mul",
      "args": [
        "$n.benchStdP2BonusWeeks",
        "$n.p2WeeklyStdParCents"
      ]
    },
    {
      "id": "benchStdTotalEiCents",
      "op": "math.add",
      "args": [
        "$n.benchStdP1TotalCents",
        "$n.benchStdP2Cents"
      ]
    },
    {
      "id": "benchExtP1ParWeeks",
      "op": "logic.if",
      "args": [
        "$n.p1Eligible",
        "$p.extSingleMaxWeeks",
        "0"
      ]
    },
    {
      "id": "benchExtP1ParCents",
      "op": "math.mul",
      "args": [
        "$n.benchExtP1ParWeeks",
        "$n.p1WeeklyExtParCents"
      ]
    },
    {
      "id": "benchExtP1TotalCents",
      "op": "math.add",
      "args": [
        "$n.matTotalCents",
        "$n.benchExtP1ParCents"
      ]
    },
    {
      "id": "benchExtP2BonusWeeks",
      "op": "logic.if",
      "args": [
        "$n.p2Eligible",
        "8",
        "0"
      ]
    },
    {
      "id": "benchExtP2Cents",
      "op": "math.mul",
      "args": [
        "$n.benchExtP2BonusWeeks",
        "$n.p2WeeklyExtParCents"
      ]
    },
    {
      "id": "benchExtTotalEiCents",
      "op": "math.add",
      "args": [
        "$n.benchExtP1TotalCents",
        "$n.benchExtP2Cents"
      ]
    },
    {
      "id": "extMinusStdBenchCents",
      "op": "math.sub",
      "args": [
        "$n.benchExtTotalEiCents",
        "$n.benchStdTotalEiCents"
      ]
    }
  ],
  "outputs": [
    {
      "id": "p1Eligible",
      "ref": "$n.p1Eligible",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "p2Eligible",
      "ref": "$n.p2Eligible",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "p1HoursShortfall",
      "ref": "$n.p1HoursShortfall",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "p2HoursShortfall",
      "ref": "$n.p2HoursShortfall",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "p1NormalWeeklyCents",
      "ref": "$n.p1NormalWeeklyCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p1InsurableWeeklyCents",
      "ref": "$n.p1InsurableWeeklyCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p1WeeklyMatCents",
      "ref": "$n.p1WeeklyMatCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p1WeeklyStdParCents",
      "ref": "$n.p1WeeklyStdParCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p1WeeklyExtParCents",
      "ref": "$n.p1WeeklyExtParCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p1WeeklyParCents",
      "ref": "$n.p1WeeklyParCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p2WeeklyParCents",
      "ref": "$n.p2WeeklyParCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "effMatWeeks",
      "ref": "$n.effMatWeeks",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "effP1ParWeeks",
      "ref": "$n.effP1ParWeeks",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "effP2ParWeeks",
      "ref": "$n.effP2ParWeeks",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "matTotalCents",
      "ref": "$n.matTotalCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p1ParTotalCents",
      "ref": "$n.p1ParTotalCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p1TotalEiCents",
      "ref": "$n.p1TotalEiCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p2ParTotalCents",
      "ref": "$n.p2ParTotalCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalEiCents",
      "ref": "$n.totalEiCents",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "totalPaidWeeks",
      "ref": "$n.totalPaidWeeks",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "waitingWeeks",
      "ref": "$n.waitingWeeks",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "p1CalendarWeeks",
      "ref": "$n.p1CalendarWeeks",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "bonusWeeksUnlocked",
      "ref": "$n.bonusWeeksUnlocked",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "targetWeeklyCents",
      "ref": "$n.targetWeeklyCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "topUpMatWeeks",
      "ref": "$n.topUpMatWeeks",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "topUpParWeeks",
      "ref": "$n.topUpParWeeks",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "weeklyTopUpMatCents",
      "ref": "$n.weeklyTopUpMatCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "weeklyTopUpParCents",
      "ref": "$n.weeklyTopUpParCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalTopUpCents",
      "ref": "$n.totalTopUpCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "combinedGrossCents",
      "ref": "$n.combinedGrossCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "benchStdTotalEiCents",
      "ref": "$n.benchStdTotalEiCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "benchExtTotalEiCents",
      "ref": "$n.benchExtTotalEiCents",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "p2ParWeeksValid",
      "ref": "$n.p2ParWeeksValid",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "totalParWeeksValid",
      "ref": "$n.totalParWeeksValid",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "extMinusStdBenchCents",
      "ref": "$n.extMinusStdBenchCents",
      "type": "money",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "combinedGrossCents",
          "matTotalCents",
          "totalEiCents",
          "totalTopUpCents"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "CA-EI-PAR-001",
      "CA-EI-PAR-002",
      "CA-EI-PAR-003",
      "CA-EI-PAR-004",
      "CA-EI-PAR-005",
      "CA-EI-PAR-006",
      "CA-EI-PAR-007",
      "CA-EI-PAR-008",
      "CA-EI-PAR-009",
      "CA-EI-PAR-010",
      "CA-EI-PAR-011",
      "CA-EI-PAR-012",
      "CA-EI-PAR-013",
      "CA-EI-PAR-014",
      "CA-EI-PAR-015",
      "CA-EI-PAR-016",
      "CA-EI-PAR-017",
      "CA-EI-PAR-018",
      "CA-EI-PAR-019",
      "CA-EI-PAR-020",
      "CA-EI-PAR-021",
      "CA-EI-PAR-022",
      "CA-EI-PAR-023",
      "CA-EI-PAR-024",
      "CA-EI-PAR-025",
      "CA-EI-PAR-026",
      "CA-EI-PAR-027",
      "CA-EI-PAR-028"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
