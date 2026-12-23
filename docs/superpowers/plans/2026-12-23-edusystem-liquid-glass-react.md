# EduSystem Liquid Glass React Rebuild — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the LJNHS EduSystem as a Vite + React 19 + Tailwind v4 app in `edusystem-react/`, using the real Liquid Glass UI kit, connected to the same live Apps Script backends, with a synthesized glass-tap click sound.

**Architecture:** Single Vite SPA: a `lib/` layer ports the vanilla app's exact API/session/role logic (`apiPost`, `parseTokenClaims`, role model, METRIC_DEFS), a `sound.ts` Web Audio module provides the click layer, and React components render the login screen, sidebar shell, and nine views with kit components. No backend changes; the `.gs` files are deployed truth.

**Tech Stack:** React 19, Tailwind CSS v4, Vite, `@ui-sdk/core` + `@ui-sdk/react` (pinned exact), Liquid Glass kit components via shadcn registry, Web Audio API.

**Spec:** `docs/superpowers/specs/2026-12-23-edusystem-liquid-glass-react-design.md`

## Global Constraints

- Every POST to Apps Script uses `Content-Type: text/plain;charset=utf-8` — never `application/json` (CORS preflight).
- Kit files under `edusystem-react/src/components/liquid-glass/` are never edited or re-implemented; customization only via props, `className`, or `--glass-tint`.
- `@ui-sdk/core` and `@ui-sdk/react` pinned to exact versions (no `^`/`~`).
- `@/` import alias pointing at `src/`.
- No backend changes; no changes to `edusystem.html` or `ljnhswebsite.html`.
- API base: `https://script.google.com/macros/s/AKfycbyHonmhUU4pj6_zFAH-HNtNtY_gu8tKEuSIgLzHV7QOfBqlyGu4zXihdIqnFooMsp0b/exec`.
- localStorage keys: `edusystem_token`, `edusystem_user`, `edusystem_theme` (values `light|dark|system`), `edusystem_palette` (values `1|2|3|4`), `edusystem_sounds` (values `"on"|"off"`).
- Session tokens: HMAC-SHA256, 8-hour TTL; expiry checked client-side via ported `parseTokenClaims`.
- `save_dashboard_update` sends `changes` as an object keyed by metric (`{ metric: newValue }`); `dashboard_updates` returns each update's `changes` as a parsed object. Arrays rejected.
- METRIC_DEFS: 10 flat scalars — `enrollee`/"Enrollees", `transferredIn`/"Transferred In", `transferredOut`/"Transferred Out", `balikAral`/"Balik-Aral", `repeaters`/"Repeaters", `retained`/"Retained", `sardos`/"SARDOs" (group `enrolment`); `teachers`/"Teachers", `nonTeaching`/"Non-Teaching", `staff`/"Staff" (group `personnel`).
- Role gating: students see Dashboard, Term Grade Result, School Materials, Profile, Settings; Students/Teachers/Classes/Reports & Forms hidden. School Materials visible to all roles.
- Profile: only email + phone editable; name/username read-only.
- Sidebar footer text exactly: "Copyright 2026. Wel Cliff A. Novero. All rights reserved."
- Term Grade Result links to `https://serr-prinz.github.io/EduGradePortal-Website/EduGradePortal.html`.
- No demo accounts; login only via the backend's server-side `login` action.
- Palettes (default 1): 1 Oath Cream, 2 Scholar Slate, 3 Academic Violet, 4 Lagoon Green; theme as `data-theme` on `<html>`.
- Reports & Forms: Main Admin uploads via `upload_drive_file`; all roles list (`drive_files`) and download (`download_drive_file`).

## Review Focus

1. **Mid-session token expiry (8h TTL):** a user who leaves the tab open overnight then clicks must land back on the login screen with an expiry toast — not a silent failed request. *Test: Task 4 (session store rejects expired tokens on boot and after 401).*
2. **POST Content-Type regression:** any fetch accidentally sent as `application/json` triggers a CORS preflight that Apps Script fails — the app appears broken against a live backend. *Test: Task 3 asserts the exact header on the mocked fetch.*
3. **Object-vs-array `changes` contract:** sending the vanilla app's array shape gets the save rejected by the backend; rendering history as if `changes` were an array crashes on the object the backend returns. *Test: Task 8 sends object form; Task 8 renders history from object entries.*
4. **Autoplay-gated sounds:** sounds must never attempt playback before the first user gesture (console warnings / blocked AudioContext). *Test: Task 11 asserts the AudioContext is created lazily on first click, not at module load.*
5. **Student role gating:** a student with a hand-edited `edusystem_user` in localStorage must still be blocked from Students/Teachers/Classes/Reports & Forms views and redirected to Dashboard. *Test: Task 7 Step 3 verifies the nav filter and the showView redirect with a real student login.*

---

### Task 1: Repo init and Vite scaffold

**Files:**
- Create: `.gitignore`
- Create: `edusystem-react/` (via `npm create vite`)
- Create: `.claude/launch.json` (new entry `edusystem-react`)

**Interfaces:**
- Consumes: nothing.
- Produces: a running Vite dev server on port 5173 serving `edusystem-react/`; a git repo with the vanilla files committed untouched; the scaffold other tasks build in.

- [ ] **Step 1: `git init` in `D:\DELL\PRINCE\Desktop\LJNHS EduSystem`, create `.gitignore`** (node_modules, dist, .claude/settings.local.json) and commit the existing vanilla files as the initial commit.

- [ ] **Step 2: Scaffold** `npm create vite@latest edusystem-react -- --template react` inside the project folder; `npm install` inside it.

- [ ] **Step 3: Verify toolchain** — `node --version` (need ≥ 20), `npm --version`. Record versions in the commit message body.

- [ ] **Step 4: Add `.claude/launch.json` entry** `edusystem-react` → `runtimeExecutable: "npm"`, `runtimeArgs: ["run","dev","--prefix","edusystem-react"]`, `port: 5173`.

- [ ] **Step 5: Verify in browser** — open the preview; default Vite page renders. Commit.

### Task 2: Configure Tailwind v4, `@/` alias, pinned deps

**Files:**
- Modify: `edusystem-react/vite.config.js`, `edusystem-react/package.json`, `edusystem-react/src/index.css`
- Create: `edusystem-react/jsconfig.json` (if the kit's setup needs the alias recognized by the editor)

**Interfaces:**
- Consumes: Task 1 scaffold.
- Produces: `@/` import alias working; Tailwind v4 (`@import "tailwindcss"` in index.css, `@tailwindcss/vite` plugin in vite.config); `@ui-sdk/core` and `@ui-sdk/react` at exact pinned versions in package.json.

- [ ] **Step 1: Install** `tailwindcss @tailwindcss/vite`, then `@ui-sdk/core @ui-sdk/react` with exact versions per the kit's AGENTS.md install instructions; add the Vite plugin and the `@` → `./src` alias to `vite.config.js`.

- [ ] **Step 2: Verify** — a test import `@/App` resolves in the browser; Tailwind classes apply. Commit.

### Task 3: API layer — `apiPost` with pinned contract

**Files:**
- Create: `edusystem-react/src/lib/api.js`
- Test: `edusystem-react/src/lib/api.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces: `async function apiPost(payload)` — POSTs `JSON.stringify(payload)` to API_URL with header `{"Content-Type": "text/plain;charset=utf-8"}`; returns parsed JSON; on HTTP 401 or a `data.message` matching `/session (token )?(expired|invalid)/i` calls the registered session-expiry handler and throws `"Your session has expired. Please sign in again."`; on non-ok response throws the server `message` or a generic error. `function onSessionExpired(fn)` registers the handler (set once by the session store in Task 4).

- [ ] **Step 1: Write the failing test** — mock `fetch`; assert (a) URL, method, exact header value, stringified body; (b) happy path returns JSON; (c) 401 → expiry handler called + the exact expiry message thrown; (d) message-match path behaves the same.

- [ ] **Step 2: Run** `npx vitest run src/lib/api.test.js` — expect FAIL (module missing). Install vitest first if not present.

- [ ] **Step 3: Implement** `apiPost` and `onSessionExpired` per the signature above.

- [ ] **Step 4: Run** again — PASS. Commit.

### Task 4: Session store — token, claims, roles, expiry

**Files:**
- Create: `edusystem-react/src/lib/session.js`
- Test: `edusystem-react/src/lib/session.test.js`

**Interfaces:**
- Consumes: `apiPost`, `onSessionExpired` (Task 3).
- Produces:
  - `parseTokenClaims(token)` — port of the vanilla logic verbatim (split ".", base64url→standard swap, `decodeURIComponent(escape(json))`, JSON.parse, null on error).
  - `sessionValid(claims)` — claims non-null with future `expiresAt * 1000`.
  - `login({ username, password, role })` → POSTs `{ action: "login", username, password, role }`; on `status === "success"` stores `edusystem_token` + JSON `edusystem_user` and returns the user; else throws `"Sign-in failed. Check your username, password, and account type."`.
  - `restoreSession()` — reads localStorage; returns `{ token, user }` only if both parse and `sessionValid(parseTokenClaims(token))`; otherwise clears both keys and returns null.
  - `signOut()` — clears both keys.
  - `roleOf(user)` → `{ isStudent, isAdminLevel, isMainAdmin, roleLabel }` — ports the vanilla helpers verbatim (`isMainAdmin` = `user.isMainAdmin`; `isAdminLevel` = `role === "admin" || isMainAdmin`; student check normalizes `role || roleLabel` via lowercase + strip `[\s_-]+`).

- [ ] **Step 1: Write the failing tests** — parseTokenClaims against a hand-built token with known claims (including a UTF-8 name) returns the claims and null on garbage; sessionValid false for past expiry; login success stores keys and returns user, failure throws the exact message; restoreSession with a valid stored token returns it, with an expired token clears storage and returns null; roleOf matches all four vanilla behaviors (student via roleLabel "Student", admin level, main admin).

- [ ] **Step 2: Run** — FAIL. **Step 3: Implement.** **Step 4: Run** — PASS. **Step 5: Commit.**

### Task 5: Kit components install + palette/theme foundation

**Files:**
- Create: `edusystem-react/src/components/liquid-glass/*` (registry installs, never edited)
- Create: `edusystem-react/src/lib/theme.js` — `applyPalette(n)`, `applyTheme(mode)`; defines the four palettes' CSS variables (ported verbatim from `edusystem.html` CSS, mapped onto kit theming with per-palette `--glass-tint`), sets `data-theme` on `<html>`.
- Test: `edusystem-react/src/lib/theme.test.js`

**Interfaces:**
- Consumes: Task 2 toolchain.
- Produces: kit components GlassButton, GlassActionButton, GlassCard, GlassTabs, GlassSelect, GlassInput, GlassSearch, GlassDialog, GlassToaster, GlassBadge, GlassAccordion, GlassSlideToConfirm, `sweepPage` importable from `@/components/liquid-glass/...`; `applyPalette`/`applyTheme` idempotent and persisted.

- [ ] **Step 1: Install the kit items** via `npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/<item>.json` for each component above. Verify no kit file was modified after install (git status clean relative to install).

- [ ] **Step 2: Write the failing theme test** — applyPalette("3") writes palette-3 variables and persists `edusystem_palette=3`; applyTheme("dark") sets `data-theme="dark"` on `document.documentElement` and persists; "system" resolves via matchMedia.

- [ ] **Step 3: Run** — FAIL. **Step 4: Implement** `theme.js` (port the exact palette token values from `edusystem.html` lines 33–378). **Step 5: Run** — PASS. **Step 6: Commit.**

### Task 6: Sound layer — Web Audio glass tap

**Files:**
- Create: `edusystem-react/src/lib/sound.js`
- Test: `edusystem-react/src/lib/sound.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces: `playGlassTap()` — lazily creates the AudioContext on first call (never at module load), synthesizes a short glassy tap (<150ms, subtle: e.g. two detuned sine partials with fast exponential decay; exact waveform is the builder's call within these bounds), no-op if muted; `setSoundsEnabled(bool)` / `soundsEnabled()` persisting `edusystem_sounds` (`"on"` default).

- [ ] **Step 1: Write the failing test** — with AudioContext mocked: before any interaction, no context exists (module load creates nothing); after `playGlassTap()` a context is created, started, and `edusystem_sounds` defaults to `"on"`; after `setSoundsEnabled(false)` a call creates no new context and plays nothing.

- [ ] **Step 2: Run** — FAIL. **Step 3: Implement.** **Step 4: Run** — PASS. **Step 5: Commit.**

### Task 7: App shell — auth screen + sidebar + routing + role gating

**Files:**
- Create: `edusystem-react/src/App.jsx`, `src/components/AuthScreen.jsx`, `src/components/Sidebar.jsx`, `src/components/Shell.jsx`
- Modify: `src/index.css` (auth radial-gradient, glass card region, mobile drawer ≤768px)

**Interfaces:**
- Consumes: Tasks 3–6 (`login`, `restoreSession`, `signOut`, `roleOf`, kit components, `sweepPage`, `playGlassTap`, theme).
- Produces: App state machine — boot (restoreSession) → auth → app. `AuthScreen` with Username (GlassInput), Password (GlassInput + 👁/🙈 toggle), Account Type (GlassSelect with the five options/values `student|teacher|admin|main_admin`), submit via GlassButton → `login()` → `sweepPage()` → Shell; forgot-credentials flow (`forgot_credentials` action, SMS draft handoff `window.location.href = "sms:" + phone + "?body=" + encodeURIComponent(smsBody)` when `sent === "sms"`). `Shell` with 9-item sidebar (logo, school name, "School Website" subheading, footer text per constraints), active view state, `showView` semantics: students redirected from restricted views to dashboard; nav filtered by `roleOf`. Sign-out GlassButton → `signOut()` → auth screen.

- [ ] **Step 1: Implement AuthScreen** — no demo hints; error message via inline text + GlassToaster toast.
- [ ] **Step 2: Implement Sidebar + Shell gating** — nav list = 9 items in the vanilla order; `NAV_STUDENT_HIDDEN = ["students","teachers","classes","reports-forms"]`.
- [ ] **Step 3: Verify in browser** — login with a real student account lands on Dashboard with 5 nav items; a teacher/adviser account sees 8 (all but nothing hidden — verify against `applyRoleRestrictions`: teachers see all 9); main admin sees 9 + recovery card later. Sounds tap on nav clicks. Commit.

### Task 8: Dashboard view — metrics, edit, grade summary, history

**Files:**
- Create: `src/components/DashboardView.jsx`, `src/lib/metrics.js`
- Test: `src/lib/metrics.test.js`

**Interfaces:**
- Consumes: `apiPost`, session, `roleOf`, kit (GlassCard, GlassInput number, GlassButton, GlassBadge).
- Produces: `METRIC_DEFS` (exact 10 entries per Global Constraints) in `metrics.js`; DashboardView loads `{ action: "dashboard_updates", token }`; renders metric cards grouped Enrolment / Personnel (`Number(v || 0).toLocaleString()`); for `isAdminLevel` an Edit Metrics card where edited values get a `has-change` highlight vs baseline and Save POSTs `{ action: "save_dashboard_update", token, metrics: newValues, changes }` with **`changes` = object keyed by metric** (values clamped `Math.max(0, Number(v) || 0)`); Grade Level Summary table from `directory.dashboard.sections` with the vanilla dedupe/merge logic (dedupe key `grade.toLowerCase()|sectionName.toLowerCase()`, union `adviserNames`, `Math.max` counts); Recent Updates list from the last 8 updates reversed, each line rendered **from the object contract**: `Object.entries(u.changes)` → `` `${labelFor(metric)}: ${from} → ${to}` `` with `u.updatedAt` / `u.updatedBy`.

- [ ] **Step 1: Failing test in metrics.test.js** — `buildChanges(newValues, baseline)` returns an object keyed by metric with only changed keys; `labelFor("sardos")` → "SARDOs"; `summarizeSections(sections)` dedupes two same-name rows from different payloads into one with merged advisers and max counts.
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement** metrics.js. **Step 4: Run** — PASS.
- [ ] **Step 5: Implement DashboardView** with the contract above; render `u.changes` defensively: if an update's `changes` is an object use `Object.entries`, if a legacy array render `c.metric/c.from/c.to`.
- [ ] **Step 6: Verify in browser** with a real admin login — cards show live values; edit → save → history line appears. Commit.

### Task 9: Directories — Students, Teachers, Classes + dashboard sections source

**Files:**
- Create: `src/components/StudentsView.jsx`, `src/components/TeachersView.jsx`, `src/components/ClassesView.jsx`
- Modify: `DashboardView` to consume the shared directory load

**Interfaces:**
- Consumes: `apiPost` `{ action: "directory", token }`; `roleOf`; GlassSearch, GlassInput, GlassAccordion (student sections), GlassBadge.
- Produces: one shared `loadDirectory()` in Shell (loaded once, cached, refreshed on dashboard save); `gradeLabel(g)` (prefix "Grade " unless /^grade/i); `gradeOrder(g)` (numeric extraction via `replace(/[^0-9.]/g,"")`, non-numeric → 99) exported from `src/lib/directory.js`.
  - Students: grade filter (sorted numerically) + search over `[name, username, sectionName]`; sort gradeOrder → sectionName → name; group grade→section; within section sort by sex (male/female/other) then name (numeric, sensitivity "base"); collapsible GlassAccordion per section; empty state "No students match your search."
  - Teachers: search over `[name, username, subject, role, sectionName]`; sort gradeOrder → Adviser-category first → name; columns Name/Username/Category (GlassBadge warn if Adviser)/Role/Subject/Grade/Section with "—" fallbacks.
  - Classes: sections grouped by gradeLevel sorted numerically; per-grade GlassCard table Section/Adviser(s) (`adviserNames.join(", ")`)/Total/Male/Female.

- [ ] **Step 1: Implement** the three views + `directory.js` helpers (ports of `renderStudents`/`renderTeachers`/`renderClasses`).
- [ ] **Step 2: Verify in browser** — grade filter, search, accordions expand/collapse, adviser-first sort. Commit.

### Task 10: Profile + recovery contacts

**Files:**
- Create: `src/components/ProfileView.jsx`

**Interfaces:**
- Consumes: `apiPost`; `roleOf`.
- Produces: My Account card (Name/Username/Account Type read-only; email GlassInput placeholder `name@example.com`; phone GlassInput placeholder `+63 9XX XXX XXXX`); Save → `{ action: "save_profile", token, email, phone }` (trimmed) → "Profile saved." inline + toast. On view load: `{ action: "profile", token }` populates fields (errors non-blocking). Main admin additionally gets the All Account Recovery Contacts table: `{ action: "recovery_contacts", token }` → search over `[username, name, email, phone, category]`, columns Category (GlassBadge)/Username/Name/Recovery Email/Contact Number with "—" fallbacks.

- [ ] **Step 1: Implement.** **Step 2: Verify in browser** — save round-trips a real email/phone; main admin sees contacts table. Commit.

### Task 11: Settings — theme, palettes, sounds

**Files:**
- Create: `src/components/SettingsView.jsx`

**Interfaces:**
- Consumes: `applyPalette`, `applyTheme` (Task 5); `setSoundsEnabled` (Task 6).
- Produces: Theme selector (Light/Dark/System) and palette picker with swatches (Oath Cream `#c0502a`, Scholar Slate `#465c59`, Academic Violet `#9e58ff`, Lagoon Green `#2b7a5b`); Sounds on/off toggle persisted. All persist via the Task 5/6 functions (keys per Global Constraints).

- [ ] **Step 1: Implement.** **Step 2: Verify in browser** — switch all four palettes + three themes live; toggle sounds and confirm a nav click is silent. Commit.

### Task 12: Term Grade Result, School Materials, Reports & Forms

**Files:**
- Create: `src/components/TermGradeView.jsx`, `src/components/SchoolMaterialsView.jsx`, `src/components/ReportsFormsView.jsx`, `src/lib/drive.js`
- Test: `src/lib/drive.test.js`

**Interfaces:**
- Consumes: `apiPost`; `roleOf`; kit table/badge/button/dialog.
- Produces:
  - TermGrade: GlassCard link to the EduGrade Portal URL (Global Constraints).
  - SchoolMaterials: `{ action: "school_material_files", token }`; requires `status === "success"` + array; sort by `gradeNumber(name)` (regex `/(?:grade|g)?\s*(\d+)/i`, no match → 999) then name; rows link `file.webUrl` with type/`formatDriveDate(file.lastModifiedDateTime)`; on `/unknown account action/i` error → embedded iframe fallback `https://drive.google.com/embeddedfolderview?id=1BniJpLugmhWJ1mF0wk6eGl50i34E31FT#list` (height 520).
  - drive.js: `formatDriveDate(v)` (toLocaleString or "—"), `formatDriveSize(v)` (B/KB/MB or "—"), `downloadDriveFile(file)` (POST `{action:"download_drive_file", token, fileId}` → atob base64Data → Blob with `data.file.mimeType || "application/octet-stream"` → temp anchor → revokeObjectURL after 10s), `uploadDriveFile(token, file)` (FileReader → base64 after the comma → POST `{action:"upload_drive_file", token, fileName, mimeType, base64Data}`).
  - ReportsForms: `{ action: "drive_files", token }` with a request-id guard against races; glass file table (Name/Type/Size/Modified/Actions); download button per row for everyone; Upload button (GlassDialog with file picker) visible only to Main Admin; success toasts "Upload complete."

- [ ] **Step 1: Failing drive.test.js** — formatDriveDate/Size edge cases ("—", bytes→KB→MB); downloadDriveFile decodes base64 and triggers an anchor click with the right blob type (mock URL methods); uploadDriveFile sends the base64 suffix after the comma.
- [ ] **Step 2: Run** — FAIL. **Step 3: Implement** drive.js. **Step 4: Run** — PASS.
- [ ] **Step 5: Implement the three views.** **Step 6: Verify in browser** — student sees School Materials but not Reports & Forms; main admin uploads a small file and downloads it back. Commit.

### Task 13: Polish, expiry UX, mobile, final verification

**Files:**
- Modify: `src/App.jsx`, `src/index.css`, shell components as needed

**Interfaces:**
- Consumes: everything above.
- Produces: the finished app.

- [ ] **Step 1: Expiry UX** — wire `onSessionExpired` → `signOut()` + auth screen + "Your session has expired. Please sign in again." toast; boot path: token present but invalid → clean sign-out (vanilla `init()` semantics).
- [ ] **Step 2: Mobile drawer** ≤768px (mask + slide-in sidebar, matching the vanilla drawer behavior).
- [ ] **Step 3: Full manual pass in the browser** — every view, all roles reachable (student, teacher, administrator, main admin), light/dark, all palettes, sounds, expiry (short-circuit by editing a stored token's expiry claim), no console errors.
- [ ] **Step 4: Run full test suite** `npx vitest run` — all PASS.
- [ ] **Step 5: Final commit.**
