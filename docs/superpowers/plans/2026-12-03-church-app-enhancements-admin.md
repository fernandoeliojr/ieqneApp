# Church App Enhancements & Admin Panel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement 5 user-requested enhancements (event search, visual calendar, WhatsApp quick share, attendance/presence counter, favorite event notifications) and an Admin Web Panel to manage church events, content, and settings.

**Architecture:** 
- Mobile App (Expo Router, React Native): Add search bar and monthly visual calendar component to Agenda tab, WhatsApp share button on event cards, attendance state toggle ("Vou ir"), and local notification simulation/triggers for favorite events.
- Admin Panel (`admin/` folder or separate web app): React + Vite + Tailwind dashboard with Supabase backend connection for CRUD operations on events and viewing attendance stats.

**Tech Stack:** React Native, Expo, TypeScript, Lucide Icons, Supabase, React + Vite (for Admin panel).

**Spec:** User prompt requesting 5 improvements + admin panel + test plan.

## Global Constraints
- Light mode design (dark mode was removed per previous user request).
- Portuguese language for all UI texts and error messages.
- Clean floating tab bar layout (`bottom: 25`, `borderRadius: 15`).

## Review Focus
1. Event search input matching title, location, or date correctly.
2. Visual calendar rendering days of the month with event indicator dots.
3. WhatsApp share generating correct pre-filled message URL (`whatsapp://send?text=...` or `https://wa.me/?text=...`).
4. Attendance counter incrementing/decrementing reliably for authenticated users.
5. Favorite reminders triggering properly.
6. Admin panel securely authenticating and updating events.

---

### Task 1: Event Search in Agenda Tab
**Files:**
- Modify: `src/app/(tabs)/agenda.tsx`

- [ ] **Step 1: Add search state and search input component to Agenda screen**
- [ ] **Step 2: Filter `eventosAtualizados` by query string matching title or location**
- [ ] **Step 3: Test search filtering and verify behavior**
- [ ] **Step 4: Commit changes**

### Task 2: Visual Calendar View in Agenda Tab
**Files:**
- Modify: `src/app/(tabs)/agenda.tsx`

- [ ] **Step 1: Implement mini monthly calendar grid component above event list**
- [ ] **Step 2: Highlight days with events using indicator dots**
- [ ] **Step 3: Clicking a calendar day filters or scrolls to events on that date**
- [ ] **Step 4: Commit changes**

### Task 3: WhatsApp Quick Share Button
**Files:**
- Modify: `src/app/(tabs)/agenda.tsx`
- Modify: `src/context/EventsContext.tsx` (if needed for helper)

- [ ] **Step 1: Add Share/WhatsApp icon button to each event card**
- [ ] **Step 2: Implement `Linking.openURL` with encoded WhatsApp message (`Olá! Confira este evento...`)**
- [ ] **Step 3: Commit changes**

### Task 4: Attendance / Presence Counter ("Vou ir")
**Files:**
- Modify: `src/context/EventsContext.tsx`
- Modify: `src/app/(tabs)/agenda.tsx`

- [ ] **Step 1: Add `attendeeCount` and `userAttending` state/methods in `EventsContext`**
- [ ] **Step 2: Add "Vou ir" toggle button on event cards for authenticated users**
- [ ] **Step 3: Commit changes**

### Task 5: Favorite Event Local Reminders / Notifications
**Files:**
- Modify: `src/context/EventsContext.tsx`
- Modify: `src/app/(tabs)/agenda.tsx`

- [ ] **Step 1: Add notification simulation/trigger when marking an event as favorite**
- [ ] **Step 2: Show confirmation banner or alert ("Lembrete ativado para o evento...")**
- [ ] **Step 3: Commit changes**

### Task 6: Admin Web Panel (`admin/`)
**Files:**
- Create: `admin/index.html`
- Create: `admin/src/App.tsx`
- Create: `admin/package.json`

- [ ] **Step 1: Scrape/create Vite + React admin dashboard template**
- [ ] **Step 2: Implement Supabase connection and Event CRUD table**
- [ ] **Step 3: Commit changes**

### Task 7: Comprehensive Test Plan Document
**Files:**
- Create: `docs/superpowers/plans/2026-12-03-test-plan.md`

- [ ] **Step 1: Write step-by-step test instructions for user testing**
- [ ] **Step 2: Commit changes**
