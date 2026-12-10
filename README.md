# Mainmark — Leads & Jobs Tracker

A simple, single-page web app for Angel Marsh at Mainmark (New Zealand) to
track leads and jobs — a lightweight alternative to Salesforce for day-to-day
Teretek ground-engineering work.

## How to open it

No build step, no server, no backend required.

- **Locally:** open `index.html` in any modern browser (double-click it, or
  serve the folder with any static server, e.g. `python3 -m http.server`).
- **Published:** the files are plain static HTML/CSS/JS, so they can be
  published as-is from a GitHub repository (for example via GitHub Pages).

## Features

- **Dashboard:** pipeline value (open leads, excl. GST), open leads, jobs
  scheduled in the next 7 days, overdue follow-ups.
- **Leads tab:** name, phone, email, address/suburb, job type
  (Teretek re-level, Ground improvement, Re-support / lift, Other), source
  (Phone, Email, Website, Referral, Repeat), status (New, Contacted,
  Site visit booked, Quoted, Won, Lost), quote value in NZ$, next follow-up
  date, notes. Add / edit / delete, filter by status, search by name or
  suburb, sort by follow-up date, quote value, name, or newest.
- **Jobs tab:** scheduled date, crew, status (Booked, In progress,
  Complete, On hold), job value, notes. Add / edit / delete, filter by
  status. A **Won** lead can be converted to a job with one click
  (“Convert to job”).
- **Data:** stored only in the browser via `localStorage`
  (key `mainmark-lead-tracker-v1`). Nothing is sent anywhere.
  - **Export JSON** — download a backup.
  - **Import JSON** — restore a backup (replaces current data, after confirmation).
  - **Reset sample data** — removes the fictional sample records only;
    records you add yourself are kept.

## Sample data

The app ships with 6 fictional sample leads and 2 sample jobs, clearly
labelled “Sample”. No real customer data is included, and addresses are
generic suburbs only (Dunedin, Christchurch, Hamilton). One sample is a
fictional Dunedin re-level lead. Delete them with “Reset sample data”
once real records are in.

## Files

- `index.html` — single entry point, loads `styles.css` and `app.js`
- `styles.css` — Mainmark-style teal / dark-blue, mobile-friendly
- `app.js` — vanilla JavaScript, no CDN dependencies, works offline
- `README.md` — this file
