# VendorBridge 🚀

A full-stack procurement management system built with **Next.js** (frontend) and **Express.js** (backend).

---

## Prerequisites

Make sure these are installed on your computer before starting:

- **Node.js** v18 or higher → [Download here](https://nodejs.org/)
- **Git** → [Download here](https://git-scm.com/)

To check if you have them, open a terminal and run:
```bash
node -v
npm -v
git --version
```

---

## Step-by-Step Setup (Copy-Paste These Commands)

### Step 1: Clone the Repository
```bash
git clone https://github.com/priyamsinhrajput/Oddo-X-KSV-Hackathon-Team-Floralogic.git
cd Oddo-X-KSV-Hackathon-Team-Floralogic
```

---

### Step 2: Setup Backend (Terminal 1)

> ⚠️ **IMPORTANT:** You MUST create the `.env` file BEFORE running `npm install`. Otherwise Prisma will crash.

**On Windows (Command Prompt):**
```cmd
cd backend
copy .env.example .env
npm install
npm run dev
```

**On Windows (PowerShell):**
```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run dev
```

**On Mac / Linux:**
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

✅ You should see: `Server is running on port 5000`

**Keep this terminal running. Do NOT close it.**

---

### Step 3: Setup Frontend (Terminal 2)

Open a **new/second terminal window**, then:

```bash
cd Oddo-X-KSV-Hackathon-Team-Floralogic/frontend
npm install
npm run dev
```

✅ You should see: `Ready on http://localhost:3000`

---

### Step 4: Open the App 🎉

Open your browser and go to: **http://localhost:3000**

**Login with:**
| Field    | Value                  |
|----------|------------------------|
| Email    | `admin@enterprise.com` |
| Password | `password`             |

---

## Troubleshooting

### ❌ `npm install` fails in the backend
**Cause:** The `.env` file is missing. Prisma needs `DATABASE_URL` during install.
**Fix:** Make sure you ran `copy .env.example .env` (Windows) or `cp .env.example .env` (Mac/Linux) BEFORE `npm install`.

### ❌ `npm: cannot be loaded because running scripts is disabled`
**Cause:** PowerShell execution policy is blocking npm.
**Fix:** Use **Command Prompt (cmd)** instead of PowerShell, OR run this in PowerShell as Administrator:
```powershell
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### ❌ Frontend shows "Failed to fetch" errors
**Cause:** The backend server is not running.
**Fix:** Make sure Terminal 1 is running `npm run dev` in the `backend` folder and shows `Server is running on port 5000`.

### ❌ Page shows blank / 404
**Cause:** You may be on the wrong URL.
**Fix:** Go to `http://localhost:3000` (not 5000). Port 3000 is the frontend, port 5000 is the backend API.

---

## Project Structure
```
├── backend/           # Express.js API server (port 5000)
│   ├── src/
│   │   ├── server.ts          # Main entry point
│   │   ├── routes/            # API route handlers
│   │   └── middleware/        # Auth & role middleware
│   ├── prisma/                # Database schema
│   ├── .env.example           # ← Copy this to .env
│   └── package.json
│
├── frontend/          # Next.js app (port 3000)
│   ├── src/
│   │   ├── app/               # Pages (App Router)
│   │   ├── components/        # Shared components
│   │   ├── hooks/             # Custom React hooks
│   │   └── lib/               # API client & utilities
│   └── package.json
│
└── docker-compose.yml # PostgreSQL database (optional)
```

---

## Tech Stack
- **Frontend:** Next.js 16, React 19, TailwindCSS 4, TanStack Query, Axios
- **Backend:** Express.js 5, TypeScript, Prisma ORM
- **Database:** PostgreSQL 15 (via Docker, optional — app uses mock data by default)
