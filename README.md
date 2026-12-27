# 🍱 WRC Canteen Manager

Single-device, offline-first PWA for running the WRC Hostel Canteen from the operator's side. Manage students, auto-mark daily meals, record extras/cancellations, track monthly bills and payments, and keep guest entries — all in one place with a Bikram Sambat (BS) calendar.

No backend, no accounts, no student app. All data stays in the browser's local storage on this device.

> **New to the app?** Read the plain-language operator guide: [Guide.md](Guide.md)

## Features

- **Students**: Name, Roll No, Veg/Non-Veg, start date, active/inactive.
- **Auto-marking from each student's start date** (never before):
  - Morning Food + Dinner every day. Missed days are filled automatically on next open (catch-up).
  - **Paneer** every Monday for all students.
  - **Masu** every Wednesday & Saturday for Non-Veg students only.
  - **Egg / Omelette** is never auto-marked — add it manually on any day.
- **Daily Register**: BS date navigation (no future dates), search, day summary (students, morning, dinner, paneer, masu, egg, total), per-student meal toggles, extra quantity steppers, Additional items (remark + price, multiple, removable), cancel/restore a day.
- **Cancellations**: single meal toggle, whole day (clears everything to Rs. 0), or date range for one student or all active students with whole / morning / dinner scope.
- **Students & Bills**: monthly BS bill view with Billed / Collected / Due totals, per-student status (Paid / Partial / Due), student detail with price breakdown, payment editor (amount + date), day-by-day history, "Edit day" jump to the Daily Register, and student edit/delete.
- **Guests**: separate guest entries with name, date, meals qty × guest rate (default Rs. 80, editable), remark, and Paid/Due toggle.
- **Settings**: editable rates (Morning 72, Dinner 72, Paneer 75, Masu 75, Egg 30, Guest 80), reset defaults, dark mode, JSON backup export/import, clear all data.
- **Price freezing**: rates are saved per day record; changing rates later does not change past bills.
- **Offline PWA**: installable, precached assets, dark mode, BS calendar.

## Default Rates (Rs.)

| Item | Default | Auto-marked |
| --- | ---: | --- |
| Morning Food | 72 | Daily |
| Dinner | 72 | Daily |
| Paneer | 75 | Monday (all students) |
| Masu | 75 | Wednesday & Saturday (Non-Veg only) |
| Egg / Omelette | 30 | Never (manual) |
| Guest Food | 80 | — |

All rates can be changed in Settings.

## Tech Stack

- React 18 + TypeScript + Vite
- Tailwind CSS
- Zustand (persisted to `localStorage` under `wrc_canteen_manager_v1`, schema v1)
- `vite-plugin-pwa` (auto-update service worker + manifest)
- `nepali-date-converter` for BS ↔ AD dates

> **Storage note**: data is stored in `localStorage` (roughly 5 MB cap per browser). That is plenty for several months of records, but export a JSON backup regularly from **Settings → Backup & Restore**. If multi-year data is needed later, move the records store to IndexedDB.

## Local Development

```bash
npm install
npm run dev        # start dev server
npm test           # run billing/date logic tests (tsx scripts/test-cases.ts)
npm run build      # type-check + production PWA build
npm run preview    # preview production build
```

## Backup Format

Exported JSON contains `app: "canteen-manager"`, `schemaVersion: 1`, rates, students, daily records, payments, guests and `lastActiveDate`. Importing replaces current data after confirmation; old student-app `v5` backups are intentionally not imported.

## License

MIT — see [LICENSE](LICENSE).
