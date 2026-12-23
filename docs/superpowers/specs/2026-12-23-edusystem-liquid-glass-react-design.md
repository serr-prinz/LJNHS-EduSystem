# EduSystem — Liquid Glass React Rebuild — Design Document

**Project:** School Management System for Lopez Jaena National High School (LJNHS), rebuilt in React with the Liquid Glass UI kit
**Date:** 2026-12-23
**Status:** Draft — awaiting user approval
**Supersedes the build target of** `docs/EduSystem-Design.md` (2026-12-21), whose backend, flows, and security rules remain in force. The 2026-12-21 doc's chosen approach produced the existing vanilla `edusystem.html`; this doc re-targets the same system onto React + liquid glass. One design decision is reopened here (see "Reopened decision: auth on the login screen").

## Intent and Why

The user fell for the authentic Liquid Glass UI kit (real WebGL2 refraction, droplet animations, glass components) in a prior session and wants the LJNHS EduSystem rebuilt with that exact design — not an approximation. The system's logic already exists and works: live Apps Script authentication, role-gated navigation, dashboard metrics, directories, profiles, settings with 4 palettes + light/dark. This rebuild ports that logic into a React 19 + Tailwind v4 app using the kit's components byte-for-byte, and adds one new behavior the user explicitly asked for: a click sound on interactions (Web Audio API).

Success looks like: a showcase-quality glass app that a visitor would not guess was built by AI, connected to the same live backend, behaving exactly like the existing EduSystem — plus sounds.

## Goals

- Login with Username, Password, Account Type (Student, Teacher or Adviser, Administrator, Main Administrator) — all accounts fetched live from the databases; no demo/seed accounts.
- Liquid glass design via the real kit: GlassButton, GlassActionButton, GlassCard, GlassTabs (sidebar travel), GlassSelect (Account Type), GlassInput/GlassSearch, GlassDialog, GlassToaster, GlassBadge, GlassAccordion, sweepPage on sign-in. Never re-implement or edit kit files; customize only via props/className/`--glass-tint`.
- Click sound: a subtle glass-tap sound plays on button/tabs/nav interactions, via the Web Audio API (synthesized or bundled audio file — builder's call). A Settings toggle turns sounds on/off, persisted in localStorage.
- Sidebar: school logo, school name, "School Website" subheading; nav items Dashboard, Students, Teachers, Classes, Term Grade Result, Reports & Forms, School Materials, Profile, Settings; footer "Copyright 2026. Wel Cliff A. Novero. All rights reserved."
- Dashboard: enrollees, transferred-in, transferred-out, Balik-Aral, repeaters, retained, SARDOs (updatable daily by admins, with history); personnel summary (teachers M/F, non-teaching M/F, staff M/F); grade-level summary 7–12.
- Students directory (grade 7–12 → section → student), Teachers directory (grade level → adviser-first, A–Z), Classes (grade → sections → adviser).
- Term Grade Result: link card out to the EduGrade Portal website.
- Reports & Forms: Main Admin uploads; everyone else downloads — backed by the existing Google Drive actions in the Apps Script backend (`drive_files` / `upload_drive_file` / `download_drive_file`).
- School Materials: file listing visible to all roles (backend `school_material_files`).
- Profile: user updates recovery email and contact number; name and username display read-only. Main Administrator can view all accounts.
- Settings: theme light/dark/system; the four existing palettes; sounds toggle.
- All security rules from the 2026-12-21 doc stay in force (below).

## Non-Goals

- Creating or editing accounts in EduSystem (accounts live in the EduGrade Portal; this app only syncs/reads).
- Any backend changes beyond none — the existing Apps Script deployment is final unless the reopened decision below forces a change.
- Changing the backend's endpoints, auth model, or data sheets.
- Touching `ljnhswebsite.html` (the public school website stays untouched).
- Deploying the React app to a public URL as part of this task (how the built app is hosted is a follow-up; locally it runs via dev server / built static files).

## Anti-Goals (would make this a failure)

- Demo/seed accounts visible at login — everything must come from the live databases.
- Plaintext credentials displayed to arbitrary users (forgot-password reveals only to the account owner's registered recovery contact, server-side).
- An approximation masquerading as the real design: CSS-blur lookalike instead of the kit.
- A login flow that feels slow (must be quick and responsive).

## Constraints

- **Liquid Glass kit rules** (from its AGENTS.md, hard rules): kit components install via `npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/<item>.json` into `components/liquid-glass/` and are shipped verbatim — never re-implement, never edit; customize only via props, `className`, or the `--glass-tint` CSS variable. React 19, Tailwind CSS v4, `@/` import alias, `@ui-sdk/core` + `@ui-sdk/react` pinned to exact versions. Build with Vite (kit's documented toolchain).
- **Google Apps Script browser POSTs** must use `Content-Type: text/plain;charset=utf-8` to avoid CORS preflight (proven pattern in the existing site).
- **Session tokens** are HMAC-SHA256 signed, 8-hour TTL, parsed client-side via the existing `parseTokenClaims` logic (to be ported).
- **No git repo exists yet** in the project folder. The build creates a new Vite app inside `D:\DELL\PRINCE\Desktop\LJNHS EduSystem\` as a subfolder (e.g. `edusystem-react/`), leaving the existing vanilla app untouched.
- Node/pnpm toolchain must be installed/verified as a first build step.

## Endpoints (existing, live — carried over unchanged)

1. **EduGrade Portal accounts DB** (read-only accounts source):
   `https://script.google.com/macros/s/AKfycbwCB9C6zbxiCnmzY6XUGUF5ujY-n8oS4HJ0f4Hx8GL_UvjLllYCrH3fkQ7tjmCTM3ro/exec`
   - GET `?action=list_users` → `{status:"success", users:[{userId, password, role, name, sex, subject, gradeLevel, sectionName, updatedAt}]}`
   - Roles: "Student" (49), "Subject Teacher & Adviser" (15), "Subject Teacher" (6), "Administrator" (2).
2. **LJNHS Website Accounts API (recovery DB)** — backend used as-is:
   `https://script.google.com/macros/s/AKfycbyHonmhUU4pj6_zFAH-HNtNtY_gu8tKEuSIgLzHV7QOfBqlyGu4zXihdIqnFooMsp0b/exec`
   - Actions (full list, from `LJNHSWebsiteAccounts.gs` — the deployed truth): `login`, `profile`, `save_profile`, `directory`, `recovery_contacts`, `dashboard_updates`, `save_dashboard_update`, `health`, plus `drive_files`, `upload_drive_file` (Main-Admin-only, base64 via backend), `download_drive_file` (Google Drive folder `REPORTS_FOLDER_ID`), `school_material_files`, and `forgot_credentials`.
   - `login` verifies server-side, records the sign-in, returns the signed session token.
   - **Ground truth rule:** the `.gs` in this folder is the deployed backend; where the old vanilla client and the `.gs` disagree, the `.gs` wins and the React port follows the `.gs`. Build-time verification against the live endpoints (with a real login) is a first implementation step.

## Resolutions from the builder review (decided 2026-12-23)

1. **Reports & Forms uses Google Drive via the existing backend, not OneDrive/MSAL.** The MSAL mention was stale (carried from `ljnhswebsite.html`, which is not in this project and can't be inspected; no Azure app registration exists). The backend already implements `drive_files` / `upload_drive_file` / `download_drive_file`. The file table + upload UI (never actually shipped in the vanilla app — its markup is absent from the HTML) **is in scope** for this rebuild: Main Admin uploads, all other roles list and download.
2. **Dashboard personnel metrics are 10 flat scalars** — `enrollee, teachers, transferredIn, transferredOut, balikAral, repeaters, retained, sardos, nonTeaching, staff` — matching `DASHBOARD_METRIC_KEYS` in the backend. The 2026-12-21 doc's "teachers M/F, non-teaching M/F, staff M/F" split is **dropped**: no male/female breakdown exists in the backend and backend changes are out of scope.
3. **Dashboard save/history contract follows the `.gs`:** `save_dashboard_update` takes `changes` as an **object keyed by metric** (`{metric: newValue}`) and rejects arrays; `dashboard_updates` returns each update's `changes` as a parsed object. The vanilla client sends/reads an array — that's a bug in the vanilla app; the React port implements the object contract and renders history from it.
4. **Profile: only recovery email and contact number are editable.** `save_profile` accepts only `email` and `phone`; name and username render as read-only (matching both backend and existing app).
5. **School Materials is visible to all roles, including students** — matching the existing app's `applyRoleRestrictions`, which hides only Students, Teachers, Classes, and Reports & Forms from students.

## Approaches Considered

- **A. React + real Liquid Glass kit (CHOSEN).** New Vite + React 19 app in the project folder; kit components installed via the registry; EduSystem logic (apiPost, login flow, role restrictions, palettes, theme persistence) ported into React components with glass styling and a Web Audio click-sound layer. Trades off: adds Node/Vite toolchain and a full UI rewrite (backend calls carry over as-is). Wins: the authentic design — real refraction, droplet animations, sweep transitions — the user explicitly fell for.
- **B. Restyle the vanilla single-file app with CSS.** Zero toolchain, but only approximates the look (no real WebGL refraction, no kit components). Rejected: the user picked A knowing the toolchain trade-off.
- **C. Hybrid — extract the kit's visual constants into CSS in the vanilla app.** Closer than B, still an approximation. Rejected for the same reason.

## Reopened decision: auth on the login screen

The 2026-12-21 design (and current vanilla app) fetches the account list only for the forgot-password flow; login itself goes through the recovery API's server-side `login` action. One open question arose during rebuild planning: the Account Type dropdown (Student / Teacher or Adviser / Administrator / Main Administrator) is checked against the token's role *after* login. **Proposal: keep exactly that behavior** — the dropdown is a UX hint, validation happens server-side, no account enumeration before authentication. No backend change needed. (Flagged here so the user sees it was reconsidered, not silently changed.)

## The Parts Already Decided

- **App location:** `D:\DELL\PRINCE\Desktop\LJNHS EduSystem\edusystem-react\` — new Vite + React 19 + Tailwind v4 project; existing vanilla `edusystem.html` stays untouched and working.
- **Kit installation:** the listed components installed from the liquid glass registry; kit files in `components/liquid-glass/` never edited.
- **Ported logic:** `apiPost` (text/plain POST pattern), login → token → `enterApp` flow, `parseTokenClaims`, role model (`isStudent`, `isAdminLevel`, `isMainAdmin`), role-gated nav (students see Dashboard, School Materials, Term Grade Result, Profile, Settings; Students/Teachers/Classes/Reports & Forms hidden — per the existing app's `applyRoleRestrictions`), palette/theme persistence (localStorage keys `edusystem_*`), METRIC_DEFS (10 scalars), dashboard update + history flow (object-shaped `changes`, per the `.gs`), profile save flow (email + phone only), Drive-backed Reports & Forms.
- **Design system:** the kit drives component visuals; the four palettes map onto kit theming via `--glass-tint` and Tailwind v4 CSS variables, with palette 1 (Oath Cream/Espresso/Terracota/Mocha Mousse) as default, 2–4 as given. Light/dark/system as `data-theme` on `<html>`.
- **Sound design:** Web Audio API; a short synthesized glass-tap (no external audio files to keep the bundle light) on primary interactive elements (buttons, tabs, nav items, slide-to-confirm); Settings toggle persisted; respects browser autoplay rules (sounds only after first user interaction).
- **Login flow:** POST `login` to the recovery API; Account Type validated against token role; sweepPage transition on successful sign-in.
- **Views:** login → sidebar shell with the 9 sections; Term Grade Result as a link card to https://serr-prinz.github.io/EduGradePortal-Website/EduGradePortal.html; Reports & Forms as a glass file table with upload for Main Admin (Drive-backed); Main Administrator's Profile view switches to the all-accounts table.

## What's Left to the Builder

- Exact glass values, animation timings, and per-palette `--glass-tint` assignments within the four given palettes.
- The synthesized click-sound's exact waveform/character (target: subtle, glassy, <150ms).
- Responsive/mobile layout details.
- Session-expiry handling UX (8h TTL) and error toasts styling.
- MSAL integration details for Reports & Forms uploads — **removed**: Reports & Forms is Google Drive via the existing backend (see Resolutions #1).
- Whether dashboard daily updates are restricted to Administrator + Main Administrator (recommended: yes, per the existing backend's rule).
- Logout behavior and token refresh handling.
- Dev-server port and `launch.json` entry for the new app (existing `ljnhs-site` config serves the folder; a new config points at Vite's dev server).

## Calls Made During Review (flag for the user while reading)

These were settled without asking because both the backend and the existing app already answer them; they're listed in "Resolutions from the builder review" above:

- Reports & Forms is **Google Drive via the existing backend** — the OneDrive/MSAL mention in the older doc was stale. The upload/file-table UI that never shipped in the vanilla app **will be built** in the React app.
- Dashboard personnel metrics are the **10 flat scalars** the backend stores; the male/female split in the older doc's goal list doesn't exist in the data and is dropped.
- The dashboard **save/history contract follows the `.gs`** (object-shaped `changes`); the vanilla client's array shape was a bug and is not ported.
- Profile keeps **name/username read-only**; only email and phone are editable.
- **School Materials stays visible to students** (matches the existing app's role gating).
