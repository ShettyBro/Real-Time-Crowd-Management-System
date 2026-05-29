# BeTech Fest — Real-Time Crowd Management System

A full-stack, fully local real-time crowd management system for youth festivals and college fests.

## Tech Stack
| Layer | Tech |
|---|---|
| Frontend | React 18 + Vite (port 3000) |
| Backend | Node.js + Express (port 3001) |
| Database | PostgreSQL |
| Real-time | Socket.io |
| QR Scanning | html5-qrcode |
| Auth | JWT (role-based) |

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+
- PostgreSQL (running locally)
- npm

---

### Step 1 — Create PostgreSQL Database
```sql
CREATE DATABASE crowdmgmt;
```

---

### Step 2 — Configure Environment

**Backend** — copy `backend/.env.example` to `backend/.env` and fill in:
```env
PORT=3001
FRONTEND_URL=http://localhost:3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=crowdmgmt
DB_USER=postgres
DB_PASSWORD=your_postgres_password
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
QR_POOL_SIZE=1000
```

**Frontend** — create `frontend/.env`:
```env
VITE_API_URL=http://localhost:3001
```

---

### Step 3 — Install Dependencies
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

---

### Step 4 — Apply Database Schema
```bash
cd backend
node db/migrate.js
```

---

### Step 5 — Seed Database (Admin + Events + Zones)
```bash
node db/seed.js
```

Default credentials after seeding:
| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `Admin@1234` |
| Food Manager | `foodmgr` | `Food@1234` |

---

### Step 6 — Generate QR Code Pool (1000 codes)
```bash
node db/generate-qr-pool.js
```

---

### Step 7 — Run the Application

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# → http://localhost:3001
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# → http://localhost:3000
```

---

## 🌐 Portals & Routes

| Portal | URL | Login |
|---|---|---|
| Landing | / | — |
| Participant Register | /register | — |
| Participant Login | /login | email + password |
| Participant Dashboard | /dashboard | — |
| Admin | /admin-login | admin / Admin@1234 |
| Reg Manager | /reg-login | created by admin |
| Food Manager | /food-login | foodmgr / Food@1234 |
| Volunteer Register | /volunteer-register | — |
| Volunteer Login | /volunteer-login | after admin approval |

---

## 📋 Role Workflows

### Participant Flow
1. Register at `/register`
2. Select events + food option at dashboard
3. View UPI QR → pay → enter UTR number
4. Wait for Reg Manager to verify
5. Receive QR code → show at gate

### Admin Flow
1. Login at `/admin-login`
2. Create Reg Managers and Food Managers
3. Approve volunteer applications (QR auto-assigned)
4. Monitor live crowd in real-time
5. Manage events and zones

### Reg Manager Flow
1. Login at `/reg-login`
2. View pending payments → verify with UTR (QR auto-assigned)
3. Use gate scanner to check participant details

### Food Manager Flow
1. Login at `/food-login`
2. Manage food stalls
3. Use food scanner to mark meal redemptions (prevents double-redeem)

### Volunteer Flow
1. Register at `/volunteer-register` → wait for admin approval
2. Login at `/volunteer-login`
3. Use mobile scanner for Entry/Exit/Event/Food scans
4. Each scan updates admin dashboard in real-time via Socket.io

---

## 🏗️ Project Structure
```
betech/
├── backend/
│   ├── api/index.js         ← Express + Socket.io server
│   ├── routes/              ← auth, admin, user, reg, food, volunteer, zones, scan
│   ├── middleware/          ← auth.js, roleGuard.js
│   ├── db/                  ← pool.js, schema.sql, migrate.js, seed.js, generate-qr-pool.js
│   ├── sockets/             ← crowdSocket.js
│   ├── utils/               ← jwt.js, qr.js, qrimage.js
│   ├── .env                 ← your config
│   └── package.json
└── frontend/
    ├── src/
    │   ├── pages/           ← user/, admin/, reg/, food/, volunteer/, auth/
    │   ├── components/      ← DashboardLayout, QRScanner, QRDisplay
    │   ├── context/         ← AuthContext, SocketContext
    │   └── utils/           ← api.js
    ├── .env
    └── vite.config.js
```
