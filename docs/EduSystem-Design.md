# EduSystem — Design Document

**Project:** School Management System for Lopez Jaena National High School (LJNHS)
**Date:** 2026-12-21
**Status:** Draft — awaiting user approval

## Intent and Why

LJNHS needs a single, polished web app where students, teachers, administrators, and the main administrator sign in and manage school data: enrollment counts, people directories, classes, term grades, downloadable forms, personal profiles, and app appearance. Accounts already exist in the school's EduGrade Portal database — nothing is created here; the system syncs and authenticates against that data. The user (Wel Cliff A. Novero) wants a modern "liquid glass" visual style with animation and the school's four brand palettes, as a showcase-quality system that is also genuinely usable.

## Goals

- Login with Username, Password, Account Type (Student, Teacher or Adviser, Administrator, Main Administrator) — all accounts fetched live from the EduGrade Portal database.
- "Forgot username or password" that actually delivers credentials to the user's recovery email (via Gmail from the Apps Script backend) or opens an SMS draft to their contact number.
- Successful sign-ins recorded to the recovery database for recovery/audit.
- Dashboard: enrollees, transferred-in, transferred-out, Balik-Aral, repeaters, retained, SARDOs (updatable daily, with history of previous updates); personnel summary (teachers M/F, non-teaching M/F, staff M/F); summary of grade levels 7–12 (sections, male, female, total per grade).
- Sidebar: school logo, school name, "School Website" subheading; nav items Dashboard, Students, Teachers, Classes, Term Grade Result, Reports & Forms, Profile, Settings; footer "Copyright 2026. Wel Cliff A. Novero. All rights reserved."
- Students: directory by grade 7–12 → section → student, synced from EduGrade Portal.
- Teachers: directory sorted by Grade Level → Category (Adviser first, then Teacher) → Full Name (A–Z) → Role/Subject.
- Classes: grade level, sections per grade, adviser per section.
- Term Grade Result: link out to the EduGrade Portal website (https://serr-prinz.github.io/EduGradePortal-Website/EduGradePortal.html).
- Reports & Forms: Main Admin uploads files; all other users download them.
- Profile: user updates recovery email, contact number, name, username. Main Administrator can view all accounts (Account Type, Username, Password, Name, Recovery Email, Recovery Contact Number).
- Settings: theme light/dark/system; four selectable color palettes.
- Liquid glass design, motion/animation, professional UI/UX.

## Non-Goals

- Creating or editing accounts in EduSystem (accounts are managed in the EduGrade Portal; this app only syncs/reads them).
- Sending SMS automatically (no SMS gateway budget/provider; contact-number delivery opens a pre-filled SMS on the user's device instead).
- Replacing or modifying the existing `ljnhswebsite.html` (it stays untouched as the public school website).
- Hosted backend beyond the existing Apps Script deployments.

## Anti-Goals (would make this a failure)

- Demo/seed accounts visible at login — the user explicitly said none; everything must come from the live databases.
- Plaintext credentials displayed to arbitrary users (forgot-password must only reveal to the account owner's registered recovery contact).
- A login flow that feels slow (must be quick and responsive).

## Constraints

- Google Apps Script web apps only — no external server, no paid services (except nothing new; MailApp is free and included).
- Browser-based POSTs to Apps Script must use `Content-Type: text/plain;charset=utf-8` to avoid CORS preflight (proven pattern in the existing site).
- Apps Script GET `?action=list_users` on the EduGrade endpoint returns all 72 accounts including plaintext passwords; login verification should go through the recovery API's `login` action (which does server-side verification) rather than trusting client-side matching.
- Not a git repository; deliverables are plain files in `D:\DELL\PRINCE\Desktop\LJNHS Website\`.
- Single-file HTML/CSS/vanilla JS app pattern (matches the existing project and the user's setup — no build tooling).

## Endpoints (existing, live)

1. **EduGrade Portal accounts DB** (read-only source of accounts):
   `https://script.google.com/macros/s/AKfycbwCB9C6zbxiCnmzY6XUGUF5ujY-n8oS4HJ0f4Hx8GL_UvjLllYCrH3fkQ7tjmCTM3ro/exec`
   - GET `?action=list_users` → `{status:"success", users:[{userId, password, role, name, sex, subject, gradeLevel, sectionName, updatedAt}]}`
   - Roles observed: "Student" (49), "Subject Teacher & Adviser" (15), "Subject Teacher" (6), "Administrator" (2).

2. **LJNHS Website Accounts API (recovery DB)** — backend to extend, already deployed from `LJNHSWebsiteAccounts.gs`:
   `https://script.google.com/macros/s/AKfycbyHonmhUU4pj6_zFAH-HNtNtY_gu8tKEuSIgLzHV7QOfBqlyGu4zXihdIqnFooMsp0b/exec`
   - Existing actions: `login`, `profile`, `save_profile`, `directory`, `recovery_contacts`, `dashboard_updates`, `save_dashboard_update`, `health` (GET).
   - `login` verifies against EduGrade server-side, records the sign-in to the recovery sheet, and returns a signed session token (HMAC-SHA256, 8-hour TTL).
   - A third URL inside the .gs verifies the Main Administrator (`EDU_GRADE_MAIN_ADMIN_URL`).

## Approaches Considered

- **A. Fresh EduSystem app + one backend addition (CHOSEN).** New `edusystem.html` built to this spec with the four palettes and liquid glass styling; `LJNHSWebsiteAccounts.gs` gains one new action (`forgot_credentials`) that looks up the user, sends username+password to their recovery email via MailApp, and returns the masked contact number so the client can offer an SMS draft. Trades off: the user must redeploy the Apps Script once. Wins: clean implementation exactly to spec, no legacy baggage, secure credential delivery.
- **B. Restyle the existing ljnhswebsite.html.** Less work, but drags in the OneDrive forms integration, old structure, and old branding decisions; the file is already 95KB of mixed concerns. Rejected.
- **C. Fresh app, client-only recovery.** No backend change, but the forgot-password lookup would happen client-side against an endpoint that exposes all passwords — anyone could query anyone's credentials. Rejected on security.

## The Parts Already Decided

- **File:** `edusystem.html` in the project folder, single file (HTML + CSS + vanilla JS), matching the existing project's no-build setup. Logo: existing `ljnhs_logo.png` referenced as an image (file kept alongside).
- **Backend change:** add `forgot_credentials` action to `LJNHSWebsiteAccounts.gs`:
  - Input: `{action:"forgot_credentials", identifier, contactPref}` where identifier is a username or recovery email/phone, contactPref is "email" or "sms".
  - Looks up the account across synced account sheets + profiles; for "email", sends username + password to the recovery email with MailApp; for "sms", returns the phone number so the client opens an `sms:` link with a pre-filled message. Rate-limit lookups (e.g., one per minute per identifier) to blunt enumeration.
  - User must redeploy the Apps Script web app once after the change (I'll give exact steps).
- **Login flow:** POST `login` to the recovery API (server-side verification + recovery record + session token in one call — quick, one round trip). Account Type is validated against the token's role; role mapping: EduGrade "Subject Teacher"/"Subject Teacher & Adviser" → Teacher or Adviser; "Administrator" → Administrator; main admin verified via the main-admin endpoint.
- **Data strategy:** dashboard metrics and history come from the recovery API (`dashboard_updates` / `save_dashboard_update` — already built, saves previous updates with author and timestamp). Student/teacher/class directories come from `directory` / EduGrade `list_users`. Reports & Forms reuses the existing OneDrive MSAL pattern already proven in `ljnhswebsite.html` (Main Admin uploads to the OneDrive folder; others list/download) — no new backend storage.
- **Design system:** CSS custom properties for all colors; four palettes as `[data-palette="1..4"]` on `<html>`, theme (light/dark/system) as `data-theme`; glass surfaces = translucent backgrounds + backdrop-filter blur + subtle borders + shadows; animations = view transitions, staggered card entrances, hover lifts, animated counters on the dashboard. Preference persisted in localStorage.
- **Views:** login (glass card, gradient backdrop) then sidebar shell with the 8 sections. Term Grade Result is an embedded link card opening the EduGrade Portal site. Profile view switches to an all-accounts table for Main Administrator.

## What's Left to the Builder

- Exact glass styling values, animation timings, and palette assignments within the four given palettes (palette 1 = Oath Cream set, palettes 2–4 as given color lists; accent/primary roles mapped sensibly per palette, documented in code comments).
- OneDrive Reports & Forms supports both downloads and uploads (Main Admin uploads, all users download). Upload flow uses MSAL `Files.ReadWrite` scope and Graph API `/me/drive/items/{id}/content` endpoint.
- Whether dashboard daily updates are restricted to Administrator + Main Administrator (recommended: yes, per the existing backend's rule).
- Logout behavior, session-expiry handling (token TTL 8h), and error toasts.
- Responsive/mobile layout details.
- The `forgot_credentials` Apps Script implementation details (sheet lookups, MailApp subject/body wording).
