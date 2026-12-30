# Canada EI Maternity & Parental Benefits Calculator 2026 (`ca-ei-parental`)

100% client-side, offline-capable calculator for **2026 Canada Federal Employment Insurance (EI) Maternity & Parental Benefits** (outside Québec), built on `calculator-kit v1.1.0` with exact BigInt integer-cent arithmetic.

## Key 2026 Statutory Rules Covered
- **2026 MIE**: `$68,900/yr` (`$1,325.00/wk` under `EIA §4`, `§14(1.1)(b)`), active window `2025-12-28` to `2026-12-26`.
- **Standard vs. Extended**: `55%` up to `$729/wk` (`15` mat + `35` / `40` shared parental) vs. `33%` up to `$437/wk` (`15` mat + `61` / `69` shared parental), whole-dollar `HALF_UP` rounding (`EIA §6(2)`).
- **2026 Full-Year Waiting-Period Waiver**: `0` unpaid waiting weeks by default (`EIR §77.996` & `§77.9992`), with optional `voluntary_1wk` opt-in for employer top-up plans (`EIA §13`, `§23(5)`).
- **Phase-Aware Employer Top-Up (`EIR §38`)**: Week-by-week maternity (`55%`) then parental (`55%` / `33%`) supplemental calculation capped at `100%` of normal weekly gross earnings.
- **Explicit Scope Guardrails**: Québec (`QC`, `EIR §76.09` QPIP/RQAP) and self-employed workers are cleanly retracted as `OUT_OF_SCOPE`; ESDC's `2026-12-13` 15-week Adoption & Surrogacy Benefit is explicitly disclosed as outside v1.0 scope.

## License
MIT License — see [LICENSE](LICENSE).
