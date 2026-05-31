# 📋 CrowdMgmt — Complete User Manual

> **Real-Time Crowd Management System** | M.Tech Final Year Project  
> Version 1.0 · All roles covered · A–Z guide

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Getting Started — URLs & Login](#2-getting-started--urls--login)
3. [Admin Panel — Complete Guide](#3-admin-panel--complete-guide)
4. [Event Manager Panel](#4-event-manager-panel)
5. [Registration Manager Panel](#5-registration-manager-panel)
6. [Food Manager Panel](#6-food-manager-panel)
7. [Volunteer Panel & QR Scanning](#7-volunteer-panel--qr-scanning)
8. [Participant Journey](#8-participant-journey)
9. [Crowd Monitoring & Live Dashboard](#9-crowd-monitoring--live-dashboard)
10. [Reports & Data](#10-reports--data)
11. [Test Credentials](#11-test-credentials)
12. [Common Issues & FAQ](#12-common-issues--faq)

---

## 1. System Overview

CrowdMgmt is a **multi-fest, multi-role** college fest management platform.

| Feature | Description |
|---------|-------------|
| **Multi-Fest** | Run Ignite 2026, TechFest 2026, etc. simultaneously |
| **Role-Based Access** | 6 distinct roles — each sees a completely different dashboard |
| **QR-Based Entry** | Every approved participant gets a unique QR pass |
| **Live Crowd Monitoring** | Real-time entry/exit counts per zone via QR scans |
| **Food Management** | Food packages, stalls, meal sessions, redemptions |
| **Volunteer Workflow** | Application → Approval → Zone Assignment → Scanning |
| **Registration Approval** | RM verifies UTR payments manually before generating QR |

### Role Hierarchy

```
ADMIN
  └─ Creates fests, manages zones, assigns managers
       ├─ EVENT MANAGER       → Sub-events, volunteers, attendance
       ├─ REGISTRATION MGR    → Approve/reject participant registrations
       └─ FOOD MANAGER        → Food packages, stalls, meal sessions
                                    └─ VOLUNTEER   → Scans QR codes at entry/exit
                                    └─ PARTICIPANT → Registers, pays, gets QR pass
```

---

## 2. Getting Started — URLs & Login

### Application URLs

| Service | URL |
|---------|-----|
| **Frontend** | `http://localhost:3000` or `http://localhost:3001` |
| **Backend API** | `http://localhost:5000/api` |
| **Landing Page** | `http://localhost:3000/` |
| **Login** | `http://localhost:3000/login` |
| **Participant Register** | `http://localhost:3000/register` |

### How Login Works

1. Go to `http://localhost:3000/login`
2. Enter email + password
3. System detects your role and **auto-redirects** you:
   - Admin → `/admin/dashboard`
   - Event Manager → `/em/dashboard`
   - Registration Manager → `/rm/dashboard`
   - Food Manager → `/fm/dashboard`
   - Volunteer → `/volunteer/dashboard`
   - Participant → `/participant/fests`

> ⚠️ Each role has a completely different UI. You cannot access another role's pages.

---

## 3. Admin Panel — Complete Guide

**Login:** `admin@crowdmgmt.com` / `Admin@123`

---

### 3.1 Dashboard

| Stat Card | What it Shows |
|-----------|--------------|
| Total Fests | All fests in the system |
| Total Participants | All registered PARTICIPANT accounts |
| Total Volunteers | All volunteer profiles |
| Pending Registrations | Awaiting RM approval |
| Approved Registrations | QR passes generated |

The **Fests Summary Table** shows each fest with participant and volunteer counts.

---

### 3.2 Creating a Fest

**Sidebar → Fests → "+ Create Fest"**

| Field | Example | Notes |
|-------|---------|-------|
| Fest Name | `Ignite 2026` | Shown publicly |
| Slug | `ignite-2026` | Auto-generated; used in URLs |
| Description | `Annual cultural fest` | Landing page |
| Department | `MCA Department` | Optional |
| Start Date | `2026-08-15` | |
| End Date | `2026-08-17` | |
| Status | `PUBLISHED` | Must be PUBLISHED/ONGOING for participants |

After creation, a **"Fest Created!"** screen shows all important links:
- Participant registration: `http://localhost:3000/register/ignite-2026`
- Volunteer application: `http://localhost:3000/volunteer/ignite-2026`
- Login page

**Fest Statuses:**

| Status | Visible to Participants | Registrations Open |
|--------|------------------------|--------------------|
| DRAFT | No | No |
| PUBLISHED | Yes | Yes |
| ONGOING | Yes | Yes |
| COMPLETED | No | No |
| CANCELLED | No | No |

---

### 3.3 Managing Zones

**Sidebar → Zones → "+ Create Zone"**

Zones are physical locations (Auditorium, Food Court, etc.) defined once and reused across fests.

| Field | Example |
|-------|---------|
| Zone Name | `Auditorium` |
| Capacity | `500` |

**Assign Zone to a Fest:**  
Fests → (select fest) → Zones tab → "+ Assign Zone" → toggle **"Is Shared"** if the zone serves multiple fests.

> 💡 Zones must be assigned to a fest before volunteers can be assigned to them.

---

### 3.4 Assigning Managers

**Sidebar → Managers**

Each fest needs 3 managers:

| Role | Responsibility |
|------|---------------|
| Event Manager | Creates sub-events, manages volunteers |
| Registration Manager | Approves/rejects participant registrations |
| Food Manager | Manages food packages, stalls, meal sessions |

**Assign a new manager:**
1. Find the fest → find the role card
2. Click **"Create & Assign"**
3. Enter: Name, Email, Role, Phone (optional)
4. Submit → account created + assigned
5. **Credentials card** shows auto-generated password — copy it! Share with the manager.

**Replace a manager:**
- Click orange **"Replace"** → fill new details → new manager assigned, old one removed from this fest (account not deleted)

**Remove a manager:**
- Click red **"Remove"** → confirm → unassigned (account preserved)

> ⚠️ The password is shown only once. If missed, remove and re-create the manager.

**Fest Links (in each fest card):**  
Click **"Fest Links"** to expand and copy: participant URL, volunteer URL, login URL.

---

## 4. Event Manager Panel

**Login:** `em.ignite@college.edu` / `Manager@123`  
**Sidebar:** Dashboard · Sub-Events · Volunteers · Attendance

---

### 4.1 Dashboard

- Total sub-events, approved registrations, approved/pending volunteer counts
- Sub-events table: date, venue, status, registration count

---

### 4.2 Creating Sub-Events

**Sidebar → Sub-Events → "+ Create Sub-Event"**

| Field | Example | Notes |
|-------|---------|-------|
| Title | `Technical Quiz` | |
| Description | `MCQ-based quiz` | Optional |
| Venue | `Seminar Hall A` | |
| Date | `2026-08-16` | Within fest dates |
| Start Time | `10:00` | HH:MM |
| End Time | `13:00` | HH:MM |
| Fee | `150` | ₹; participants pay this |
| Max Participants | `100` | Optional cap |

Sub-events appear immediately for participants during registration.

Sub-event actions: **Edit** or **Cancel** (removes from registration form).

---

### 4.3 Managing Volunteers

**Sidebar → Volunteers**

1. View pending volunteers with domain and university ID
2. Click ✅ **Approve** to activate | ❌ **Reject** to decline
3. On approved volunteers → **"Assign Zone"**:
   - Select zone (must be assigned to this fest by Admin)
   - Select scan type: `ENTRY` / `EXIT` / `ATTENDANCE` / `FOOD`

> 💡 Only assigned volunteers can use the Scanner page.

---

### 4.4 Attendance

**Sidebar → Attendance**

Full scan log: participant name, zone, timestamp, scan type, volunteer who scanned.

---

## 5. Registration Manager Panel

**Login:** `rm.ignite@college.edu` / `Manager@123`  
**Sidebar:** Dashboard · Registrations

---

### 5.1 RM Dashboard

| Stat | Shows |
|------|-------|
| Pending | Awaiting approval |
| Approved | QR generated |
| Rejected | Declined registrations |
| Today's Registrations | Submitted today |

Quick action buttons on dashboard: approve/reject without leaving the page.

---

### 5.2 Registrations Page

**Sidebar → Registrations**

Filter tabs: **ALL / PENDING / APPROVED / REJECTED**  
The fest name badge at the top confirms which fest you're managing.

Each row shows: Participant, Events, Food Package, Amount, UTR, Date, Status

**To approve:**
1. Click ✅ green button on a PENDING row
2. Confirm dialog: participant name, UTR, amount
3. Click **"Approve"** → QR code is generated

**To reject:**
1. Click ❌ red button
2. Confirm → marked REJECTED

**To view QR (approved only):**
1. Click **"QR"** button
2. Modal shows scannable QR + participant info + fest name
3. Can download as PNG

> ⚠️ Verify the UTR number manually with your bank/UPI app before approving.

---

## 6. Food Manager Panel

**Login:** `fm.ignite@college.edu` / `Manager@123`  
**Sidebar:** Dashboard · Food Packages · Stalls · Meal Sessions

---

### 6.1 FM Dashboard

| Stat | Shows |
|------|-------|
| Redemptions Today | Total meals redeemed today |
| Active Session | Currently running meal session |
| By Session | Per-session redemption count |
| Stall Activity | Per-stall redemption count |

---

### 6.2 Food Packages

**Sidebar → Food Packages → "+ Add Package"**

| Field | Example | Notes |
|-------|---------|-------|
| Name | `Full Day Pass` | Shown to participants |
| Price | `200` | Added to their total |
| Description | `Breakfast, lunch & dinner` | Help text |

Packages appear immediately in the registration form for participants.  
Delete only works if no participant has selected the package.

---

### 6.3 Food Stalls

**Sidebar → Stalls → "+ Create Stall"**

| Field | Example | Notes |
|-------|---------|-------|
| Stall Name | `Main Counter` | |
| Zone | `Food Court` | Must be assigned to this fest by Admin |

---

### 6.4 Meal Sessions

**Sidebar → Meal Sessions → "+ Create Session"**

| Field | Example |
|-------|---------|
| Session Name | `Lunch` |
| Stall | `Main Counter` |
| Date | `2026-08-15` |
| Start Time | `12:30` |
| End Time | `14:00` |

When a volunteer scans with scan type `FOOD`, it records a redemption against the active meal session.

---

## 7. Volunteer Panel & QR Scanning

**Login:** `sam@volunteer.edu` / `Vol@1234`  
**Sidebar:** Dashboard · Scanner

> ⚠️ A volunteer must be APPROVED and have a zone+scanType assignment to use the Scanner.

---

### 7.1 Volunteer Dashboard

- Fest name, zone assignment, scan type
- Personal scan statistics

---

### 7.2 Using the QR Scanner

**Sidebar → Scanner**

Shows assignment details at top: Zone, Scan Type.

**Option A — Camera Scan:**
1. Click **"Start Camera"**
2. Hold QR code in front of camera
3. Auto-detects and processes
4. ✅ Green = success | ❌ Red = error

**Option B — Manual Entry:**
1. Type or paste the QR string (e.g., `QR-17-1-g3fey76j`)
2. Click **"Scan"**

**Scan Results:**

| Result | Meaning |
|--------|---------|
| ✅ Entry Recorded | Participant entered zone |
| ✅ Exit Recorded | Exit logged |
| ✅ Attendance Marked | Sub-event attendance recorded |
| ❌ Invalid QR | Code doesn't exist |
| ❌ Not Approved | Registration still PENDING |
| ❌ Wrong Fest | QR from a different fest |

**Test QR codes:**
```
Aditya Kumar: QR-17-1-g3fey76j  (Ignite 2026)
Meera Joshi:  QR-18-2-k61wslnz  (Ignite 2026)
Karan Shah:   QR-21-5-t21ya6ch  (TechFest 2026)
```

---

## 8. Participant Journey

**Account → Browse → Register → Pay → QR → Entry**

---

### 8.1 Create Account

`http://localhost:3000/register` → Fill: Name, Email, Phone, Password → Create Account → auto-login.

---

### 8.2 Browse Fests

`http://localhost:3000/` → All PUBLISHED/ONGOING fests → Click **"Register"** on any fest.

---

### 8.3 Registration (3 Steps)

**Step 1 — Sub-Events**
- Check the events you want (fees shown per event)
- Running total updates live
- Click **"Continue to Food Package →"**

**Step 2 — Food Package**
- Choose a food package or skip
- Click **"Continue to Payment →"**

**Step 3 — Payment**
- See order summary + total
- Pay via UPI (QR or UPI ID shown)
- Enter the **UTR / reference number** from your UPI app
- Check confirmation checkbox
- Click **"Submit Registration"**

---

### 8.4 My Registrations

**My Registrations** (top nav after login)

| Status | What you see |
|--------|-------------|
| PENDING | "Awaiting approval from Registration Manager" |
| APPROVED | **"View QR Pass"** button → scannable QR modal |
| REJECTED | "This registration was rejected" |

Click **"View QR Pass"** → QR modal:
- Scannable QR code generated from your unique code
- Shows events, food package, amount
- Download as PNG

---

## 9. Crowd Monitoring & Live Dashboard

---

### 9.1 How it Works

Every ENTRY scan → count goes up.  
Every EXIT scan → count goes down.

```
Current Count = ENTRY scans today − EXIT scans today
Percentage    = Current Count / Zone Capacity × 100
```

**Alert Levels:**

| Level | Threshold | Badge |
|-------|-----------|-------|
| 🟢 GREEN | Below 80% | Safe |
| 🟡 YELLOW | 80–94% | Getting full |
| 🔴 RED | 95%+ | Critical |

---

### 9.2 Viewing the Crowd Monitor

Admin Dashboard → Live Crowd Monitor section  
Shows each zone: name, capacity, current count, % bar, alert badge.  
Auto-refreshes every **30 seconds**.

---

## 10. Reports & Data

### Registration Report (RM)

RM → Registrations page:
- Filter by status (tabs)
- All participant details, UTR, amount, events, date
- Tab counts show totals

### Admin Dashboard Summary

Cross-fest: total participants, pending vs approved, per-fest table.

### Food Manager Report

FM → Dashboard: redemptions by session today, stall activity today.

### Attendance Log (EM)

EM → Attendance: full QR scan history — participant, zone, time, volunteer, type.

---

## 11. Test Credentials

### Admin
```
admin@crowdmgmt.com     /  Admin@123
```

### Ignite 2026 — Managers (all: Manager@123)
```
Event Manager:        em.ignite@college.edu
Registration Manager: rm.ignite@college.edu
Food Manager:         fm.ignite@college.edu
```

### TechFest 2026 — Managers (all: Manager@123)
```
Event Manager:        em.techfest@college.edu
Registration Manager: rm.techfest@college.edu
Food Manager:         fm.techfest@college.edu
```

### Participants — all password: Test@123
```
aditya@student.edu  — Ignite APPROVED  — Cultural Night + Quiz + Full Day Food
meera@student.edu   — Ignite APPROVED  — Paper Presentation + Hackathon + Lunch
ravi@student.edu    — Ignite PENDING   — Cultural Night + Paper Presentation
divya@student.edu   — Ignite PENDING   — All 4 sub-events + Full Day Food
karan@student.edu   — TechFest APPROVED — Code Sprint + Web Dev + Full Meals
pooja@student.edu   — TechFest PENDING  — Ideathon (free)
```

### Volunteers — all password: Vol@1234
```
sam@volunteer.edu   — Ignite  APPROVED — Main Gate   — ENTRY scan
nisha@volunteer.edu — Ignite  APPROVED — Food Court  — ATTENDANCE
dev@volunteer.edu   — Ignite  PENDING  — (unassigned)
tara@volunteer.edu  — TechFest APPROVED — Main Gate  — ENTRY scan
```

### QR Codes (approved, for scanner testing)
```
Aditya Kumar:  QR-17-1-g3fey76j   (Ignite 2026)
Meera Joshi:   QR-18-2-k61wslnz   (Ignite 2026)
Karan Shah:    QR-21-5-t21ya6ch   (TechFest 2026)
```

---

## 12. Common Issues & FAQ

### RM sees 0 registrations
The RM is assigned to a different fest. Check the fest name badge at top of Registrations page. Admin → Manager Assignments → Replace if wrong.

### Participant sees "No QR code available"
Fixed in current version — make sure `registration.qrCode` is being returned (check DevTools → Network → registrations/:id/qr).

### Amount shows as "01001500" concatenated
Fixed in current version — all Decimal fields use `parseFloat()`.

### Volunteer can't access Scanner
1. EM must Approve the volunteer first
2. EM must Assign a Zone + Scan Type

### Food Manager Stalls page empty
Admin must assign zones to the fest before FM can create stalls in those zones.

### "You are not the Registration Manager for this fest"
Each RM is tied to one fest. Log in with the RM for that specific fest.

### Reset all data
```bash
cd server
node prisma/seed.js
```
Clears everything and re-creates all test accounts.

### Run the system
```bash
# Terminal 1
cd server && npm run dev    # → http://localhost:5000

# Terminal 2
cd client && npm run dev    # → http://localhost:3000
```

---

## Appendix — Seeded Test Data

### Fests
| Fest | Slug | Status | Dates |
|------|------|--------|-------|
| Ignite 2026 | `ignite-2026` | PUBLISHED | Aug 15–17, 2026 |
| TechFest 2026 | `techfest-2026` | PUBLISHED | Sep 10–12, 2026 |

### Sub-Events
| Fest | Event | Fee | Venue |
|------|-------|-----|-------|
| Ignite 2026 | Cultural Night | ₹100 | Auditorium |
| Ignite 2026 | Technical Quiz | ₹150 | Seminar Hall A |
| Ignite 2026 | Paper Presentation | ₹200 | Seminar Hall B |
| Ignite 2026 | Hackathon | ₹250 | Computer Lab |
| TechFest 2026 | Code Sprint | ₹100 | Computer Lab |
| TechFest 2026 | Web Dev Challenge | ₹150 | Computer Lab |
| TechFest 2026 | Ideathon | Free | Seminar Hall A |

### Food Packages
| Fest | Package | Price |
|------|---------|-------|
| Ignite 2026 | Full Day Pass | ₹200 |
| Ignite 2026 | Lunch Only | ₹80 |
| Ignite 2026 | Snacks Pack | ₹50 |
| TechFest 2026 | Full Day Meals | ₹180 |
| TechFest 2026 | Lunch Pack | ₹70 |

### Campus Zones
| Zone | Capacity |
|------|----------|
| Auditorium | 500 |
| Seminar Hall A | 150 |
| Seminar Hall B | 100 |
| Food Court | 300 |
| Main Gate | 1000 |
| Computer Lab | 60 |

---

*End of manual. For code-level docs see `server/src/routes/` and `server/src/controllers/`.*
