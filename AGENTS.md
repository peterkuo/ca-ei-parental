# AGENTS — `ca-ei-parental`

- Single-purpose offline-first web app for **Canada 2026 EI Maternity & Parental Benefits** (`en-CA` primary + `fr-CA` secondary).
- Law specification: [docs/LAW-SPEC.md](docs/LAW-SPEC.md) (`R0-VERIFIED`).
- Architecture: `calculator-kit v1.1.0` (`tools/calculator-kit/descriptor.json` == `calc-descriptor.js`, pure BigInt `calc.js`, opt-in storage `app.js`).
- Before editing: acquire lock via `webapp-kit/tools/lock.mjs`. After editing: run `verify-calc-app.mjs ca-ei-parental --smoke --require-law-spec` and `stability-lint.mjs . --strict`.
