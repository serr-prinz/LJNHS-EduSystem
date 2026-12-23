# EduSystem Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a modern School Management System for Lopez Jaena National High School with liquid glass design, 4 color palettes, and all required features integrated with the EduGrade Portal database via Google Apps Script.

**Architecture:** Single-file HTML/CSS/vanilla JS application with Google Apps Script backend API for authentication, session management, and data retrieval. Uses HMAC-SHA256 signed session tokens with 8-hour TTL. Liquid glass styling via CSS custom properties and backdrop-filter effects.

**Tech Stack:** HTML5, CSS3 (custom properties, glassmorphism), vanilla JavaScript (ES6+), Google Apps Script (Web App backend), Google MailApp (email delivery), Microsoft Graph API (OneDrive integration), LocalStorage (persistence).

**Spec:** docs/EduSystem-Design.md

## Global Constraints

- Google Apps Script web apps only — no external servers or paid services beyond included MailApp
- Browser POSTs to Apps Script must use `Content-Type: text/plain;charset=utf-8` to avoid CORS preflight
- Single-file HTML/CSS/vanilla JS app pattern (no build tooling)
- Liquid glass design with 4 color palettes and light/dark/system theme support
- No demo/seed accounts — all data from live EduGrade Portal database
- Session tokens: HMAC-SHA256 signed with 8-hour TTL

## Review Focus

- Credential security: forgot-password only reveals credentials to verified account owner
- Palette/theme persistence: preferences saved to localStorage and restored correctly
- OneDrive upload: Main Admin can upload files via Files.ReadWrite permission
- Responsive design: layout adapts to mobile, tablet, and desktop viewports
- Session expiration: tokens refresh or redirect to login after 8 hours

---

## File Structure

- **Create:** `edusystem.html` — Main single-file application (HTML + CSS + JS)
- **Modify:** `LJNHSWebsiteAccounts.gs` — Add forgot_credentials action, update existing actions
- **Create:** `assets/ljnhs_logo.png` — Logo file to be referenced (if not existing)

## Interfaces

### edusystem.html consumes:

- `POST {action:"login", username, password, accountType}` → `{status, token, user, message}`
- `GET {action:"list_users"}` → `{users:[...]}` from EduGrade
- `POST {action:"forgot_credentials", identifier, contactPref}` → `{status, email, maskedPhone, message}`
- `GET {action:"dashboard_updates"}` → `{updates:[...]}`
- `GET {action:"recover_contacts"}` → `{contacts:...}`
- `GET {action:"directory"}` → `{students:[], teachers:[], classes:[]}`

### edusystem.html produces:

- Session token stored in localStorage (`edusystem_token`)
- Theme/palette preferences stored in localStorage (`edusystem_theme`, `edusystem_palette`)
- Dashboard metrics cached in localStorage for offline viewing

---

### Task 1: Backend - Add forgot_credentials Action

**Files:**
- Modify: `LJNHSWebsiteAccounts.gs`
- Test: Manual test via Apps Script URL

**Interfaces:**
- Consumes: POST from frontend with `{action:"forgot_credentials", identifier, contactPref}`
- Produces: Response to frontend with credential delivery status

- [ ] **Step 1: Read existing LJNHSWebsiteAccounts.gs to understand structure**

```javascript
// Read file to understand existing actions, constants, and sheet structure
```

- [ ] **Step 2: Implement forgot_credentials action in doProcessAction**

Add handler that: looks up account by identifier (username/email/phone), validates contact preference, sends email via MailApp or returns phone for SMS draft, implements rate limiting (1 per minute per identifier).

- [ ] **Step 3: Deploy updated Apps Script web app**

Update deployments → select latest project version → deploy → copy new web app URL.

- [ ] **Step 4: Test forgot credentials flow**

Test with known account identifier, verify email sent or SMS draft opens correctly.

---

### Task 2: Frontend - Core Structure and Glass Design

**Files:**
- Create: `edusystem.html`
- Test: Open in browser, verify glass styling

**Interfaces:**
- Consumes: Apps Script backend actions
- Produces: User interface for login and 8 dashboard views

- [ ] **Step 1: Create HTML skeleton with glass card layout**

```html
<!DOCTYPE html>
<html data-theme="system" data-palette="1">
<head>...</head>
<body>
  <div class="glass-bg-gradient"></div>
  <div class="glass-card login-card">...</div>
</body>
</html>
```

- [ ] **Step 2: Implement CSS custom properties and 4 palettes**

Define `--color-primary`, `--color-accent`, `--surface-bg`, etc. for 4 palette variations with `data-palette` attribute.

- [ ] **Step 3: Add liquid glass styling utilities**

Create `.glass-bg-gradient`, `.glass-card`, `.glass-surface` classes with `backdrop-filter: blur(12px)`, semi-transparent backgrounds, and subtle borders.

---

### Task 3: Login System Integration

**Files:**
- Modify: `edusystem.html`
- Test: Successful login with EduGrade credentials

**Interfaces:**
- Consumes: `/list_users`, `login` endpoints
- Produces: Signed session token in localStorage

- [ ] **Step 1: Implement account type dropdown**

Populate dropdown with: Student, Teacher/Adviser, Administrator, Main Administrator.

- [ ] **Step 2: Add POST login handler**

Send credentials to recovery API login endpoint with `Content-Type: text/plain;charset=utf-8`, handle session token response.

- [ ] **Step 3: Implement token storage and session validation**

Store token in localStorage, decode/verify token on page load, redirect to dashboard if valid.

- [ ] **Step 4: Add forgot credentials UI and flow**

Show modal with username/email/phone field, call backend forgot_credentials action, display success with email confirmation or open SMS draft.

---

### Task 4: Sidebar Navigation and 8 Dashboard Views

**Files:**
- Modify: `edusystem.html`
- Test: Navigate between all 8 sections

**Interfaces:**
- Consumes: `dashboard_updates`, `directory`, `list_users` endpoints
- Produces: Rendered data in 8 different view sections

- [ ] **Step 1: Build sidebar with 8 nav items**

Include: Dashboard, Students, Teachers, Classes, Term Grade Result, Reports & Forms, Profile, Settings.

- [ ] **Step 2: Implement Dashboard with metrics display**

Display enrollees, transferred-in/out, Balik-Aral, repeaters, retained, SARDOs, personnel summary with animated counters.

- [ ] **Step 3: Implement Students/Teachers/Class directory views**

Fetch and render directory data from EduGrade API, with sorting and filtering.

- [ ] **Step 4: Implement Term Grade Result link**

Embed link card to EduGrade Portal website (https://serr-prinz.github.io/EduGradePortal-Website/EduGradePortal.html).

- [ ] **Step 5: Implement Reports & Forms with OneDrive integration**

Main Admin upload forms, all users download forms via MSAL Graph API.

- [ ] **Step 6: Implement Profile view**

User can update recovery email, contact number, name, username. Main Admin can view all accounts table.

- [ ] **Step 7: Implement Settings with theme/palette picker**

Light/dark/system theme selector, 4 color palette options, persisted to localStorage.

---

### Task 5: Responsive Design and Mobile Support

**Files:**
- Modify: `edusystem.html`
- Test: Chrome DevTools mobile/tablet/desktop breakpoints

**Interfaces:**
- None specific

- [ ] **Step 1: Add mobile-first responsive CSS**

Use CSS Grid/Flexbox, media queries for 768px (tablet) and 1024px (desktop) breakpoints.

- [ ] **Step 2: Make sidebar collapsible on mobile**

Hamburger menu for small screens, drawer navigation pattern.

- [ ] **Step 3: Optimize glass effects for mobile**

Reduce blur intensity on low-end devices, use `will-change` for performance.

---

### Task 6: Polish and Verification

**Files:**
- Modify: `edusystem.html`
- Test: Full end-to-end user journey

**Interfaces:**
- None specific

- [ ] **Step 1: Add logout functionality and session expiry handling**

Clear token, redirect to login page. Show warning 30 minutes before token expires.

- [ ] **Step 2: Add error toasts and loading states**

Implement toast notification system for errors/successes, loading spinners for API calls.

- [ ] **Step 3: Verify all 4 color palettes work correctly**

Cycle through palettes 1-4, verify colors, glass effects, and theme compatibility.

- [ ] **Step 4: Test complete user journeys**

- Login as Student → View Dashboard → Logout
- Login as Teacher → View Grades → Logout
- Login as Administrator → Manage Forms → Logout
- Login as Main Admin → View All Accounts → Logout

- [ ] **Step 5: Add footer with copyright**

Add footer: "Copyright 2026. Wel Cliff A. Novero. All rights reserved."

---

### Task 7: Documentation and Final Review

**Files:**
- Create: `docs/EduSystem-Implementation.md` (optional)
- Test: Code review

**Interfaces:**
- None

- [ ] **Step 1: Document CSS palette system**

Comment palette variables and glass effect classes for maintainability.

- [ ] **Step 2: Final code review pass**

Review for accessibility (ARIA labels, color contrast), performance (lazy loading icons), and best practices.