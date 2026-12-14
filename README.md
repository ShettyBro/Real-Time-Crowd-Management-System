<div align="center">

<img src="https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/scan-qr-code.svg" width="80" height="80" alt="CrowdMgmt Logo" />

# 🎪 CrowdMgmt
### Real-Time Crowd Management System

**A full-stack web application for managing college fests and events — QR-based entry/exit scanning, live crowd monitoring, volunteer coordination, food redemption, and role-based dashboards.**

[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-4.19-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![Prisma](https://img.shields.io/badge/Prisma-5.14-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://prisma.io)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://neon.tech)
[![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io)

[Live Demo](https://real-time-crowd-management-system-nwrpswav0.vercel.app/) · [User Manual](./USER_MANUAL.md)

</div>

---

## Screenshots

| | |
|---|---|
| ![Crowd Management Screenshot 1](docs/screenshots/1.png) | ![Crowd Management Screenshot 2](docs/screenshots/2.png) |
| ![Crowd Management Screenshot 3](docs/screenshots/3.png) | ![Crowd Management Screenshot 4](docs/screenshots/4.png) |
| ![Crowd Management Screenshot 5](docs/screenshots/5.png) | ![Crowd Management Screenshot 6](docs/screenshots/6.png) |

![Crowd Management Screenshot 7](docs/screenshots/7.png)

---

## ✨ Features

<table>
<tr>
<td width="50%">

### 🎛️ Admin Panel
- Create & manage college fests
- Define campus zones with capacity limits
- Assign Event / Registration / Food managers
- Monitor **live crowd** per zone with alert levels
- Full CRUD for all data

### 🗂️ Event Manager
- Create sub-events with schedules & fees
- Approve / reject volunteer applications
- Assign volunteers to zones & scan types
- View real-time attendance per sub-event

</td>
<td width="50%">

### 📋 Registration Manager
- View all registrations with status filters
- Search by name, email, or UTR number
- Approve / reject payments with one click

### 🍽️ Food Manager
- Create food packages, stalls & meal sessions
- View full redemption history with search

### 📱 Volunteer (Mobile-First)
- QR scanner for Entry / Exit / Attendance / Food
- Restricted to assigned zone & scan type only
- Scan history with timestamps

### 🎟️ Participant
- Register for any published fest
- Select sub-events + food package
- Pay via UPI → submit UTR → get QR pass
- Download attendance certificates

</td>
</tr>
</table>

---

## 🏗️ Architecture

```
betech/
├── client/                        # React 18 + Vite frontend
│   └── src/
│       ├── pages/
│       │   ├── admin/             # Dashboard, Fests, Zones, Managers, LiveCrowd
│       │   ├── event-manager/     # Dashboard, SubEvents, Volunteers, Attendance
│       │   ├── registration-manager/  # Dashboard, Registrations
│       │   ├── food-manager/      # Dashboard, Packages, Stalls, Sessions, Redemptions
│       │   ├── volunteer/         # Dashboard, Scanner, History
│       │   ├── participant/       # Dashboard, Fests, Register, MyRegistrations
│       │   ├── auth/              # LoginPage, RegisterPage, VolunteerLoginPage
│       │   └── public/            # Landing, VolunteerApply, ParticipantRegister
│       ├── layouts/               # AdminLayout, ManagerLayout, VolunteerLayout, ParticipantLayout
│       ├── components/            # ProtectedRoute, QRDisplay, QRScanner
│       ├── context/               # AuthContext (JWT + role routing)
│       ├── services/              # api.js (Axios with 401 interceptor)
│       └── routes/                # AppRoutes.jsx
│
└── server/                        # Node.js + Express backend
    └── src/
        ├── controllers/           # auth, fest, zone, volunteer, scan, food, dashboard, cert
        ├── routes/                # auth, fests, zones, volunteers, scan, food, dashboard, certs
        ├── middleware/            # auth.js (JWT verify), role.js (allowRoles)
        ├── config/                # db.js (Prisma client)
        └── index.js               # Express app entry
    └── prisma/
        ├── schema.prisma          # Full data model
        └── seed.js                # Default admin + demo data
```

---

## 🛠️ Tech Stack

| Layer | Technology | Version |
|---|---|---|
| **Frontend** | React + Vite | 18.3 / 5.3 |
| **Routing** | React Router DOM | v6 |
| **Data Fetching** | TanStack Query | v5 |
| **HTTP Client** | Axios | 1.7 |
| **QR Scanning** | html5-qrcode | 2.3 |
| **QR Generation** | qrcode | 1.5 |
| **Icons** | Lucide React | 0.395 |
| **Toast Alerts** | react-hot-toast | 2.6 |
| **Backend** | Node.js + Express | 18+ / 4.19 |
| **ORM** | Prisma | 5.14 |
| **Database** | PostgreSQL (Neon) | — |
| **Auth** | JWT (bcryptjs) | RS256 |
| **Validation** | express-validator | 7.1 |
| **PDF Certs** | jsPDF | 2.5 |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+
- **npm** 9+
- **PostgreSQL** database (local or [Neon.tech](https://neon.tech) cloud)

---

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/your-username/betech.git
cd betech
```

---

### 2️⃣ Configure the Backend

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

```env
# Server
PORT=5000
NODE_ENV=development

# Database (PostgreSQL / Neon connection string)
DATABASE_URL="postgresql://user:password@localhost:5432/crowdmgmt?schema=public"

# Auth
JWT_SECRET=your_super_secret_jwt_key_here_min_32_chars
JWT_EXPIRES_IN=7d

# CORS
FRONTEND_URL=http://localhost:5173
```

---

### 3️⃣ Configure the Frontend

```bash
cd client
cp .env.example .env   # or create manually
```

Edit `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

### 4️⃣ Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

---

### 5️⃣ Apply Database Schema & Seed

```bash
cd server

# Push schema to database
npx prisma migrate dev --name init

# Seed default admin + demo data
npm run db:seed
```

---

### 6️⃣ Run the Application

Open **two terminals:**

```bash
# Terminal 1 — Backend (port 5000)
cd server
npm run dev
```

```bash
# Terminal 2 — Frontend (port 5173)
cd client
npm run dev
```

Open → **[http://localhost:5173](http://localhost:5173)**

---

## 🔑 Default Login Credentials

> After running `npm run db:seed`

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@crowdmgmt.com` | `Admin@123` |
| **Event Manager** | `em@ignite.com` | `Manager@123` |
| **Registration Manager** | `rm@ignite.com` | `Manager@123` |
| **Food Manager** | `fm@ignite.com` | `Manager@123` |
| **Participant** | `participant@test.com` | `Test@123` |

---

## 🌐 Login Portals

| Role | URL | Notes |
|---|---|---|
| Admin, Managers, Participants | `/login` | Universal login — routes by role |
| **Volunteers** | `/volunteer-login` | Dedicated portal for scan staff |
| New Participant | `/register` | Self-registration |
| Volunteer Apply | `/volunteer/:slug` | Shared link from Event Manager |

---

## 👥 Role Workflows

<details>
<summary><strong>🎟️ Participant Flow</strong></summary>

1. Register at `/register` with name, email, phone & password
2. Browse published fests at `/participant/fests`
3. Select a fest → choose sub-events + food package
4. Pay via UPI QR → submit UTR number
5. Registration Manager approves → QR pass generated
6. Show QR at gate for entry scan
7. Download attendance certificate after the event

</details>

<details>
<summary><strong>🛡️ Admin Flow</strong></summary>

1. Login at `/login`
2. Create campus **Zones** (Main Gate, Auditorium, Canteen, etc.)
3. Create **Fests** → assign zones → publish
4. Assign **Event / Registration / Food Managers** per fest
5. Monitor **Live Crowd** — zone occupancy with RED/YELLOW/GREEN alerts
6. Manage all data with full CRUD

</details>

<details>
<summary><strong>📋 Event Manager Flow</strong></summary>

1. Login at `/login` → assigned to a fest automatically
2. Create **Sub-Events** (workshops, performances, etc.)
3. Review volunteer applications → Approve / Reject
4. **Assign** approved volunteers to zones + scan types
5. View attendance tracking per sub-event

</details>

<details>
<summary><strong>📝 Registration Manager Flow</strong></summary>

1. Login at `/login` → sees only their fest's registrations
2. Filter by PENDING / APPROVED / REJECTED
3. Search by participant name, email, or UTR number
4. Approve / reject payments — QR pass auto-activates on approval

</details>

<details>
<summary><strong>🍽️ Food Manager Flow</strong></summary>

1. Login at `/login`
2. Create **Food Packages** (e.g., "Full Day Meal - ₹150")
3. Create **Stalls** in specific zones
4. Create **Meal Sessions** (Breakfast, Lunch, Dinner with time slots)
5. View full **Redemption History** — who ate what and when

</details>

<details>
<summary><strong>📱 Volunteer Flow</strong></summary>

1. Apply via `/volunteer/:slug` (link from Event Manager)
2. Wait for approval → login at `/volunteer-login`
3. Dashboard shows assigned zone + scan type
4. Open **QR Scanner** — scans only for assigned zone/type
5. Scan types: `ENTRY` | `EXIT` | `ATTENDANCE` | `FOOD`
6. View **Scan History** with full logs

</details>

---

## 📡 API Overview

```
POST   /api/auth/register              → Participant registration
POST   /api/auth/volunteer-register    → Volunteer application
POST   /api/auth/login                 → Login (all roles, email-based)
GET    /api/auth/me                    → Current user profile

GET    /api/fests                      → All fests (admin)
POST   /api/fests                      → Create fest (admin)
GET    /api/fests/:slug/public         → Public fest info

GET    /api/volunteers/my-assignment   → Volunteer's zone & scan type
GET    /api/volunteers/scan-history    → Volunteer's scan logs
POST   /api/volunteers/:id/assign      → Assign zone (event manager)
DELETE /api/volunteers/:id             → Remove volunteer (event manager)

POST   /api/scan                       → Process a QR scan
GET    /api/scan/assignment            → Detailed assignment with status

GET    /api/dashboard/admin            → Admin overview stats
GET    /api/dashboard/crowd/:festId    → Live zone occupancy data
GET    /api/dashboard/event-manager    → EM dashboard
GET    /api/dashboard/food-manager     → FM dashboard with active session

GET    /api/food/redemptions/fest/:id  → All redemptions (food manager)
GET    /api/certificates/my           → My attendance certificates
```

---

## 🗄️ Database Schema (Key Models)

```
User ──────────────────── role: ADMIN | EVENT_MANAGER | REGISTRATION_MANAGER
                                     | FOOD_MANAGER | VOLUNTEER | PARTICIPANT
│
├── Fest ─────────────── FestZone ── Zone (capacity)
│    ├── SubEvent
│    ├── FestManager (role assignment)
│    ├── Registration ── Payment (UTR)
│    │                └── FoodRedemption
│    └── Volunteer ───── VolunteerAssignment (festZoneId + scanType)
│
└── ScanLog ─────────── (participantId, festZoneId, scanType, scannedById)
```

---

## 🔐 Security

- **JWT** tokens stored in `localStorage`, validated on every API request
- **Role-based middleware** (`allowRoles`) on every protected route
- **Volunteer scan restriction** — backend validates assigned `festZoneId` + `scanType` before accepting any scan
- **Bcrypt** password hashing (10 salt rounds)
- **CORS** restricted to configured frontend URL

---

## 📂 Useful Scripts

```bash
# Server
npm run dev          # Start with nodemon (hot-reload)
npm run db:migrate   # Run Prisma migrations
npm run db:seed      # Seed demo data
npm run db:studio    # Open Prisma Studio (DB GUI)
npm run db:reset     # Reset DB and re-seed

# Client
npm run dev          # Start Vite dev server
npm run build        # Production build
npm run preview      # Preview production build
```

---

## License

Copyright (c) 2026 Sudeep J Shivashettar. **All Rights Reserved.**  
This repository is proprietary and not open source. No permission is granted to copy, modify, distribute, or use any part of this code without explicit written authorization.

</div>
