# 🍱 WRC Canteen Manager — Complete Guide

A simple guide for the canteen owner / operator. No technical knowledge needed.

**App link:** https://wrc-canteen-admin.vercel.app

---

## 1. What this app does

This app keeps the canteen's daily meal record and monthly bills on **one phone or computer**.

- Add students once (Name, Roll No, Veg or Non-Veg, Start Date).
- **Morning Food and Dinner** are marked automatically every day for active students.
- **Paneer, Masu and Egg** are never automatic — add them by hand when a student takes them.
- You only need to make changes when something is different — like a student skipping a meal, taking Paneer/Masu/Egg, or being on leave.
- Monthly bills, payments, guest meals and backup are all inside the app.

> **Very important:** The app is **offline and single-device**. Data is saved only inside the browser on the device where you use it. Use the same phone/browser every day, and **export a backup regularly**.

---

## 2. First-time setup

### Step 1 — Open the app and install it

1. Open https://wrc-canteen-admin.vercel.app on the phone or computer you will use daily.
2. Install it like an app so it opens full screen:
   - **Android (Chrome/Brave):** tap the **three dots ⋮** → **Install app** or **Add to Home Screen**.
   - **iPhone (Safari):** tap the **Share** button → **Add to Home Screen** → **Add**.
   - **Computer (Chrome/Edge/Brave):** click the **Install** icon on the right side of the address bar (or menu → Install).
3. Open it once while internet is available. After that it works **without internet**.

### Step 2 — Check meal prices

Go to **Settings** and check the rates:

| Item | Default price |
| --- | ---: |
| Morning Food | Rs. 72 |
| Dinner | Rs. 72 |
| Paneer | Rs. 75 |
| Masu | Rs. 75 |
| Egg / Omelette | Rs. 30 |
| Guest Food | Rs. 80 |

If any price is different, change it and tap **Save Rates**.

**Good to know:** Changing a rate affects only **new/future day records**. Days that were already recorded keep their old price, so past bills do not change by accident.

---

## 3. Add students

1. Tap **Bills** at the bottom.
2. Tap **Add Student** (top-right).
3. Fill:
   - **Name** — student's full name.
   - **Roll No** — roll number (must be unique).
   - **Food Type** — **Veg** or **Non-Veg**.
   - **Start Date** — the date from which the student starts eating. Meals are **never** auto-marked before this date.
4. Tap **Add Student**.

### What gets marked automatically (from the Start Date)

- **Morning Food + Dinner** — automatically marked every day for every active student.
- **Paneer** — **never automatic**. Tap **+** on Paneer when a student takes it.
- **Masu** — **never automatic**. Tap **+** on Masu when a student takes it.
- **Egg / Omelette** — **never automatic**. Tap **+** on Egg when a student takes it.

If you add a student with an older Start Date, the app automatically fills the missed days from that date up to today.

---

## 4. Daily use — the Daily tab

Open the **Daily** tab. At the top you will see the date in **Bikram Sambat (BS)** and the English date below it.

- Use the **left/right arrows** to change the day.
- You cannot go to a future date.
- If you are viewing an old date, a **Today** button appears to jump back.

### Day Summary

The summary card shows today's totals: **Students, Morning, Dinner, Paneer, Masu, Egg** and **Total Rs.** It always shows the full day total, even if you search for a student below.

### Search

Use the search box (**Search students by name or roll no**) to find a student quickly.

### Each student's card

- **Total Rs.** at the top-right is that student's total for the day.
- **Morning / Dinner** — tap the button to skip or restore that meal.
  - When skipped it shows **Skipped** and the price is removed.
  - Tap again to mark it eaten again.
- **Paneer / Masu / Egg** — use **+** and **−** to change quantity. Each **+** adds one piece at its price.
- **Additional** — for anything else (extra rice, curd, snack, etc.).
  - Tap **Additional** → type **Remark** and **Price** → tap **Add Item**.
  - You can add multiple items. Tap the **trash icon** to remove one.
- **Cancel Day** — marks the whole day absent for that student: Morning, Dinner, extras and Additional are all cleared, total becomes **Rs. 0**.
  - When a day is fully skipped, the button changes to **Restore Day**. Tap it to bring back the normal automatic meals for that day.
- **Range** — cancel meals for one student across many dates (for leave/vacation). See below.

### Cancel Range (leave, vacation, long absence)

1. Tap **Cancel Range** at the top of the Daily tab, or **Range** on a student's card.
2. Choose **Student**:
   - **All active students** — for a holiday when everyone is absent.
   - Or one specific student.
3. Choose **From Date** and **To Date**.
4. Choose what to cancel:
   - **Whole Day** — clears Morning, Dinner, extras and Additional.
   - **Morning Only** — clears only Morning Food.
   - **Dinner Only** — clears only Dinner.
5. Tap **Apply Cancel**.

Only active students who had already started on those dates are affected. Future dates cannot be cancelled.

---

## 5. Monthly bills and payments — Bills tab

Open the **Bills** tab.

### Month view

- Use the arrows around the BS month name to move between months. You cannot go beyond the current month.
- Top cards show:
  - **Billed** — total amount charged to all students this month.
  - **Collected** — total payments received.
  - **Due** — total still to collect.
- Use the search box to find a student by name or roll no.
- Each student row shows the month total and a status badge:
  - **Paid** — full amount paid.
  - **Partial** — some amount paid, some still due.
  - **Due** — nothing paid yet.
  - **No Bill** — total is Rs. 0 (for example, full month leave).

### Student bill detail

Tap a student's row to open their bill. You will see:

- **Monthly Bill** — total amount and status.
- **Payment**:
  - Enter **Amount Paid (Rs.)** and **Paid Date**, then tap **Save Payment**.
  - Or tap **Full Paid** to record the full bill amount as paid today.
  - Tap **Clear Payment** to remove the payment and mark it Due again.
  - The status changes automatically to **Paid**, **Partial** or **Due**.
- **Bill Breakdown** — morning days, dinner days, paneer, masu, egg and Additional totals.
- **Daily Records** — every day's entry for that month.
  - In each day tap **Edit day** to jump straight to that date in the Daily tab, with the student highlighted. Fix anything there and come back to Bills.

### Edit or remove a student

- In the student's bill detail, tap the **pencil** icon to edit Name, Roll No, Food Type, Start Date, or to turn **Active** on/off.
- **Inactive** students do not get new daily records and do not appear in the Daily list, but their old bills stay available.
- Tap the **trash** icon to delete a student permanently (this also deletes all their daily records and payments). Use with care.

**Tip for a student who left the canteen:** untick **Active** instead of deleting, so old bills remain for your records.

---

## 6. Guests — Guests tab

Use **Guests** for visitors, relatives or anyone who is not a student.

### Add a guest entry

1. Open **Guests**.
2. Fill:
   - **Guest Name**
   - **Date**
   - **Meals (qty)** — how many meals
   - **Rate per Meal (Rs.)** — filled from Settings (default **Rs. 80**); you can change it for this entry
   - **Remark (optional)** — e.g. "Relative visit"
   - Tick **Paid** if they paid now
3. Check the **Total** preview (meals × rate), then tap **Add Guest**.

### Guest entries

- Top cards show **Total, Collected, Due** for all guests.
- Each guest card shows the amount and a **Paid / Due** button — tap it to switch.
- Tap the **pencil** to edit an entry, or the **trash** to delete it.

---

## 7. Settings

### Meal Rates

Edit any rate and tap **Save Rates**. Tap **Reset Default Rates** to return to the default prices above. Old day records keep their original prices.

### Dark Mode

Tap the **Dark Mode** switch to change the app's look (useful at night).

### Backup & Restore

**Please export a backup at least once a week, and before clearing browser data or changing phones.**

- **Export Backup** — downloads a file like `canteen-backup-2026-12-27.json`. Keep it safe (send it to yourself on WhatsApp/email or save to Google Drive).
- **Import Backup** — select a backup file and confirm **Restore**. This **replaces all current data** with the backup.
- **Clear All Data** — deletes all students, daily records, payments and guests. Meal rates are kept. **This cannot be undone.**

### If you change your phone or browser

1. On the old phone, go to **Settings → Export Backup** and save the file.
2. On the new phone, open the app, go to **Settings → Import Backup**, choose the file, and confirm.

---

## 8. Quick answers to common questions

**A student skipped Morning Food today. What do I do?**
Open **Daily**, find the student, tap their **Morning** button. It becomes Skipped and Rs. 72 is removed. Tap again to undo.

**A student took Paneer, Masu or eggs.**
On their Daily card, tap **+** on **Paneer**, **Masu** or **Egg** as needed. Each **+** adds one piece at that item's price. Tap **−** to remove by mistake.

**A student took 2 eggs.**
On their Daily card, tap **+** on **Egg** twice. Each egg adds Rs. 30.

**A student was on leave for 10 days.**
Open **Daily** → **Range** (or **Cancel Range**) → choose that student, select the dates, choose **Whole Day**, and tap **Apply Cancel**.

**The whole canteen was closed for 2 days.**
Tap **Cancel Range**, choose **All active students**, select the dates, choose **Whole Day**, and apply.

**I made a mistake on a past day.**
Go to **Bills**, open the student, find that day under **Daily Records**, and tap **Edit day**. Fix it in the Daily tab. Or simply go back with the arrows on the Daily tab.

**A student paid half the bill.**
Open their bill in **Bills**, type the paid amount in **Amount Paid**, enter the date, and tap **Save Payment**. Status becomes **Partial** automatically.

**A new student joined today.**
Add them in **Bills → Add Student** with today's date as **Start Date**. Today's Morning and Dinner are auto-marked. Add Paneer, Masu or Egg by hand on their Daily card if they take them.

**Do I need internet to use it?**
No. After installing and opening it once, it works offline. Internet is only needed for installing or updating the app.

**Can two people use it on two phones with the same data?**
No. It is a single-device offline app. Data stays on one device/browser. Use backup export/import to move data.

**I cleared my browser data / changed phone and did not export a backup.**
The data cannot be recovered. Please export backups regularly.

**Do old records change when I change prices?**
No. Prices are saved with each day's record. Only new days use the new rates.

**Is data from the old canteen app imported?**
No. This is a fresh app; add students again in the new app.

---

## 9. Everyday checklist (print or remember)

1. **Morning:** Open **Daily** tab → add Egg or Additional only if needed.
2. **Afternoon/Evening:** Check if anyone skipped a meal or took extras → adjust on their card.
3. **Student on leave:** Use **Range** to cancel their meals.
4. **Guest came:** Add entry in **Guests** tab.
5. **Payment received:** Open **Bills** → student → enter amount and **Save Payment**.
6. **End of week:** **Settings → Export Backup** and save the file safely.
7. **Month end:** Open **Bills**, review **Billed / Collected / Due** and collect dues.
