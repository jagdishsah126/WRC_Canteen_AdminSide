# Journal

## 2026-12-27 — Rebuild as offline single-device Canteen Manager

| Date | Step | File | Purpose | Added | Removed |
| --- | --- | --- | --- | ---: | ---: |
| 2026-12-27 | Rebuild canteen-manager | `src/types/canteen.ts` | Replace student-app types with students, day records, payments, guests, rates and backup payload | 50 | 111 |
| 2026-12-27 | Rebuild canteen-manager | `src/utils/billing.ts` | Auto-mark rules, day cost, cancellation, month aggregation and payment status helpers | 164 | 188 |
| 2026-12-27 | Rebuild canteen-manager | `src/utils/nepaliDate.ts` | Weekday/BS month helpers; iterate BS month days safely | 21 | 5 |
| 2026-12-27 | Rebuild canteen-manager | `src/store/canteenStore.ts` | New schema v1 offline store with students, catch-up, records, payments, guests, backup and rates | 486 | 932 |
| 2026-12-27 | Rebuild canteen-manager | `src/App.tsx` | Four-tab operator shell with catch-up lifecycle, theme and edit-day jump | 45 | 179 |
| 2026-12-27 | Rebuild canteen-manager | `src/components/DateHeader.tsx` | BS date navigator with today shortcut and future-day lock | 13 | 48 |
| 2026-12-27 | Rebuild canteen-manager | `src/components/Navigation.tsx` | Bottom nav for Daily, Bills, Guests and Settings tabs | 27 | 55 |
| 2026-12-27 | Rebuild canteen-manager | `src/components/QuantityControl.tsx` | Compact extra quantity stepper with live cost | 34 | 112 |
| 2026-12-27 | Rebuild canteen-manager | `src/components/StudentModal.tsx` | Add/edit student form with type, start date and active flag | 203 | 0 |
| 2026-12-27 | Rebuild canteen-manager | `src/components/AdditionalModal.tsx` | Per-day additional items (remark + price) editor | 157 | 0 |
| 2026-12-27 | Rebuild canteen-manager | `src/components/RangeCancelModal.tsx` | Single/range meal cancellation for one or all active students | 247 | 0 |
| 2026-12-27 | Rebuild canteen-manager | `src/pages/DailyRegister.tsx` | Daily register with summary, search, meal chips, extras, additional, skip/restore | 495 | 0 |
| 2026-12-27 | Rebuild canteen-manager | `src/pages/StudentsBills.tsx` | BS monthly bills, totals, search, student detail, payments and day history | 794 | 0 |
| 2026-12-27 | Rebuild canteen-manager | `src/pages/Guests.tsx` | Guest entry form, totals, paid toggle, edit and delete | 403 | 0 |
| 2026-12-27 | Rebuild canteen-manager | `src/pages/Settings.tsx` | Rate editor, dark mode, JSON backup export/import and clear data | 228 | 1268 |
| 2026-12-27 | Rebuild canteen-manager | `scripts/test-cases.ts` | Tests for auto-mark weekdays, costs, cancels, aggregation, payments and BS dates | 184 | 189 |
| 2026-12-27 | Rebuild canteen-manager | `package.json` | Add `npm test` script | 2 | 1 |
| 2026-12-27 | Rebuild canteen-manager | `vite.config.ts` | Update PWA manifest name/description and existing assets | 4 | 4 |
| 2026-12-27 | Rebuild canteen-manager | `index.html` | Update app title and Apple title | 2 | 2 |
| 2026-12-27 | Rebuild canteen-manager | `README.md` | Document the rebuilt canteen-manager app and usage | 43 | 290 |
| 2026-12-27 | Rebuild canteen-manager | `Plan.md` | Remove obsolete student-app architecture document | 0 | 300 |
| 2026-12-27 | Rebuild canteen-manager | `public/guide.html` | Remove obsolete in-app guide | 0 | 300 |
| 2026-12-27 | Rebuild canteen-manager | `public/support.html` | Remove obsolete support page | 0 | 168 |
| 2026-12-27 | Rebuild canteen-manager | `src/pages/Home.tsx` | Remove old student daily page | 0 | 607 |
| 2026-12-27 | Rebuild canteen-manager | `src/pages/MonthlySummary.tsx` | Remove old student monthly analytics page | 0 | 625 |
| 2026-12-27 | Rebuild canteen-manager | `src/components/BreakfastSelector.tsx` | Remove breakfast feature | 0 | 34 |
| 2026-12-27 | Rebuild canteen-manager | `src/components/DailyTotalBar.tsx` | Remove old footer total bar | 0 | 64 |
| 2026-12-27 | Rebuild canteen-manager | `src/components/GuideModal.tsx` | Remove onboarding guide modal | 0 | 188 |
| 2026-12-27 | Rebuild canteen-manager | `src/components/MealToggle.tsx` | Remove old meal toggle card | 0 | 101 |
| 2026-12-27 | Rebuild canteen-manager | `src/components/MultiChoiceMealSelector.tsx` | Remove custom-options selector | 0 | 226 |
| 2026-12-27 | Rebuild canteen-manager | `src/components/SupportModal.tsx` | Remove support modal | 0 | 126 |
| 2026-12-27 | Rebuild canteen-manager | `src/utils/analytics.ts` | Remove badges and food analytics | 0 | 177 |
| 2026-12-27 | Rebuild canteen-manager | `src/utils/notifications.ts` | Remove browser reminders | 0 | 55 |

### Verification

- `npx tsc` — passed.
- `npm test` — 12 passed, 0 failed.
- `npm run build` — production build + PWA service worker generated.
- Headless browser smoke test (Brave/Playwright) — passed: student add/backfill, auto-mark rules, extras, additional, range cancel/restore, bills, payments, edit-day jump, guests, rate save, export/import backup, reload persistence, search, offline reload and PWA service worker.

## 2026-12-27 — Cleanup and operator guide

| Date | Step | File | Purpose | Added | Removed |
| --- | --- | --- | --- | ---: | ---: |
| 2026-12-27 | Cleanup and guide | `.gitignore` | Ignore local `.vercel` project link folder | 3 | 0 |
| 2026-12-27 | Cleanup and guide | `package.json` | Remove unused `@vercel/analytics` dependency | 0 | 1 |
| 2026-12-27 | Cleanup and guide | `package-lock.json` | Remove lockfile entries for `@vercel/analytics` | 0 | 43 |
| 2026-12-27 | Cleanup and guide | `Guide.md` | Add plain-language full operator tutorial for canteen owner | 260 | 0 |
| 2026-12-27 | Cleanup and guide | `README.md` | Link to `Guide.md` from project overview | 2 | 0 |

### Verification

- `npx tsc` — passed.
- `npm test` — 12 passed, 0 failed.
- `npm run build` — production build + PWA service worker generated.

## 2026-12-27 — Disable Paneer and Masu auto-marking

| Date | Step | File | Purpose | Added | Removed |
| --- | --- | --- | --- | ---: | ---: |
| 2026-12-27 | Disable Paneer/Masu auto-mark | `src/utils/billing.ts` | Auto-mark only Morning + Dinner; Paneer, Masu and Egg default to quantity 0 | 3 | 10 |
| 2026-12-27 | Disable Paneer/Masu auto-mark | `src/components/StudentModal.tsx` | Update auto-mark explanation to manual Paneer/Masu/Egg | 2 | 2 |
| 2026-12-27 | Disable Paneer/Masu auto-mark | `src/pages/DailyRegister.tsx` | Update summary hint to show Paneer, Masu and Egg as manual | 1 | 1 |
| 2026-12-27 | Disable Paneer/Masu auto-mark | `src/pages/Settings.tsx` | Update rate hints for Paneer and Masu to manual | 2 | 2 |
| 2026-12-27 | Disable Paneer/Masu auto-mark | `scripts/test-cases.ts` | Assert Paneer/Masu never auto-marked; add them explicitly in cost/aggregate tests | 26 | 8 |
| 2026-12-27 | Disable Paneer/Masu auto-mark | `README.md` | Update auto-mark rules and default rate table | 5 | 6 |
| 2026-12-27 | Disable Paneer/Masu auto-mark | `Guide.md` | Update owner guide for manual Paneer/Masu/Egg entry | 10 | 6 |

### Verification

- `npx tsc` — passed.
- `npm test` — 12 passed, 0 failed.
- `npm run build` — production build + PWA service worker generated.
- Headless browser check — Monday/Wednesday records have Paneer/Masu at 0 automatically; manual +/- adds Rs. 75 each and updates daily/monthly totals.
