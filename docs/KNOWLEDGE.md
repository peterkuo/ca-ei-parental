# KNOWLEDGE — `ca-ei-parental`

## 🎯 願景、憲法與真人原話
- 「真人比評審團更貴。減少真人的介入」— 新 App 出廠前先在 AI 內部完成硬防線全綠與獨立雙核驗收。
- Truth-First Constitution (R274 r3)：先完成 `docs/LAW-SPEC.md` 並通過獨立 R0 雙核，再實作 `descriptor.json`、`calc.js`、`app.js` 與 28 筆獨立手算 Oracle。

## 💡 給人看的技術真相與決策依據
- **2026 全年等待期豁免**：聯邦臨時經濟措施（`EIR §77.996` `2025-03-30..2026-10-10` 與 `EIR §77.9992` `2026-10-11..2027-10-09`）涵蓋整個 2026 年，預設 `waitingWeeks = 0`，僅在雇主補薪計畫需要等待期時提供 `voluntary_1wk` 切換。
- **分階段雇主補薪（EIR §38）**：延長方案下產假（55%、上限 $729）與延長育嬰假（33%、上限 $437）每週 EI 不同，必須逐階段計算（例：16 週 95% Top-Up = 15×$696 + 1×$988 = `$11,428`），不可乘以單一固定週額。
- **明確範圍隔離**：魁北克（`QC`，`EIR §76.09` 屬 QPIP/RQAP）與自僱者（獨立自願 EI 制度）回傳 `OUT_OF_SCOPE` 並撤回衍生數值，而非誤判為「不符資格」。

## ⭐ 核心決策與踩坑解法
- `createStrictStateSchema` 的 enum 欄位必須使用 `options: [...]`。
- `privacy.storage: "optIn"`：未勾選前零 `localStorage` 寫入（含切換語言），搭配 `OPTIN_GEN_KEY` 跨分頁世代鎖且永不刪除 `.state.v2.lock`。

## 📥 近期收件區
- `2026-12-30`: 完成 Codex R0 全部 8 項修繕並通過 `check-law-spec.mjs --require-r0-verified`，建置完成 `calculator-kit v1.1.0` 完整應用。
