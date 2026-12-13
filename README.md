# LeadFlow CRM · Ravnex Technologies

React 18 + Vite + Tailwind CSS lead-generation CRM. White UI, collapsible sidebar, 10 working pages on mock data.

## Run
```bash
npm install
npm run dev        # http://localhost:5173
npm run build
```
Demo login: any email + a 4+ character password.

## Structure
- `src/components/{layout,common,dashboard,leads,pipeline,sheets}` – one component per `.jsx` file
- `src/pages` – Dashboard, Leads, LeadGeneration, Pipeline, SheetSync, Analytics, FollowUps, Team, Reports, Settings, Login
- `src/services` – `leadService.js` and `sheetService.js` are mock-backed; swap each function body for an `api` (axios) call when the backend is ready
- `src/context`, `src/hooks`, `src/routes`, `src/utils`, `src/data`

## Google Sheet analysis (works now)
Sheet Sync → **Upload CSV** (Google Sheets → File → Download → CSV). It maps columns automatically, shows duplicates, missing phone/email, source/status split and trend, then **Import to CRM** adds only new leads.
Live Google sync needs the Phase 2 backend (Express + Google Sheets API).

## Next phase
Node/Express + MongoDB (JWT auth, `/api/leads`, `/api/leads/capture`, `/api/sheets/*`), then connect `VITE_API_URL`.
