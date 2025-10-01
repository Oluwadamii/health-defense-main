# 🚀 CyberGuard AI - Super Simple Setup (SQLite)

## ✨ No Docker, No PostgreSQL Required!

Your backend now uses **SQLite** - a single file database that's automatically created. No complex setup needed!

---

## 📋 Prerequisites

Just need:
- **Node.js 18+** 
- **pnpm** (`npm install -g pnpm`)

That's it! 🎉

---

## 🏃 Quick Setup (3 Steps)

### Step 1: Backend Setup

```bash
# Navigate to backend
cd /Users/7thgroup/Downloads/health-defense-main/backend

# Install dependencies
pnpm install

# Run migrations (creates SQLite database automatically)
pnpm db:generate
pnpm db:migrate

# Seed with admin user
pnpm seed

# Start backend
pnpm dev
```

**Backend running at:** `http://localhost:3001` ✅

### Step 2: Frontend Setup

Open a **new terminal**:

```bash
# Navigate to project root
cd /Users/7thgroup/Downloads/health-defense-main

# Install dependencies (if not already)
pnpm install

# Start frontend
pnpm dev
```

**Frontend running at:** `http://localhost:8080` ✅

### Step 3: Login & Use

Open browser: `http://localhost:8080`

**Default Login:**
- Email: `admin@cyberguard.com`
- Password: `admin123`

---

## 📁 Where is the Database?

The SQLite database is automatically created at:
```
/Users/7thgroup/Downloads/health-defense-main/backend/data/cyberguard.db
```

**It's just a single file!** You can:
- ✅ Back it up by copying the file
- ✅ Reset it by deleting the file
- ✅ Move it anywhere
- ✅ Open it with [DB Browser for SQLite](https://sqlitebrowser.org/)

---

## 🔧 Common Commands

```bash
# Backend commands (from backend/ directory)
pnpm dev              # Start development server
pnpm db:generate      # Generate migrations
pnpm db:migrate       # Run migrations
pnpm seed             # Seed admin user
pnpm db:studio        # Open database GUI

# Reset database
rm -rf data/          # Delete database
pnpm db:migrate       # Recreate
pnpm seed             # Reseed

# Frontend commands (from root directory)
pnpm dev              # Start dev server
pnpm build            # Build for production
```

---

## ✨ What You Get

- ✅ Full backend API with authentication
- ✅ Real ML/AI threat detection
- ✅ SQLite database (no Docker needed!)
- ✅ All data persists between restarts
- ✅ Beautiful React dashboard
- ✅ Real-time threat monitoring
- ✅ Auto-incident generation

---

## 🎯 Upload Test Data

Create a file `test_logs.csv`:

```csv
Event_ID,Timestamp,User_ID,User_Role,Device_ID,IP_Address,Location,Event_Type,Accessed_Resource,Action,Status,Data_Transferred_MB,Risk_Score
EVT001,2025-10-01T14:32:00Z,U123,Nurse,DEV789,192.168.1.100,Chicago IL,Login,EMR_System,Access,Success,0,25
EVT002,2025-10-01T14:35:00Z,U123,Nurse,DEV789,45.129.32.11,Moscow Russia,Data_Export,Patient_Records,Download,Blocked,450,95
EVT003,2025-10-01T15:00:00Z,U456,Physician,DEV456,192.168.1.50,New York NY,Data_Access,EHR_System,Read,Success,5,30
```

Then drag and drop it into the dashboard!

---

## 🔍 View Your Database

Want to see what's inside?

**Option 1: Drizzle Studio (Built-in)**
```bash
cd backend
pnpm db:studio
```
Opens a web GUI at `https://local.drizzle.studio`

**Option 2: DB Browser for SQLite**
1. Download from https://sqlitebrowser.org/
2. Open `backend/data/cyberguard.db`
3. Browse tables visually

---

## 🆘 Troubleshooting

### "Port 3001 already in use"
```bash
lsof -ti:3001 | xargs kill -9
```

### "Cannot find module 'better-sqlite3'"
```bash
cd backend
pnpm install
```

### "Database locked"
- Close Drizzle Studio
- Make sure only one backend instance is running

### Reset Everything
```bash
# From backend directory
rm -rf data/
rm -rf node_modules/
pnpm install
pnpm db:migrate
pnpm seed
pnpm dev
```

---

## 🚀 Production Deployment

SQLite works great for:
- ✅ Small to medium deployments
- ✅ Single server setups
- ✅ Testing/staging environments
- ✅ Up to ~100k requests/day

For larger scale:
- Consider PostgreSQL for horizontal scaling
- Use connection pooling
- Set up read replicas

---

## 📊 Advantages of SQLite

| Feature | Benefit |
|---------|---------|
| **Zero Config** | No server to install or manage |
| **Single File** | Easy backup and portability |
| **Fast** | Direct file access, no network |
| **Reliable** | Used by iOS, Android, browsers |
| **Lightweight** | ~600KB library |
| **ACID** | Full transaction support |

---

## 🎉 You're Done!

No Docker. No PostgreSQL installation. No complex setup.

Just:
1. `pnpm install`
2. `pnpm db:migrate`
3. `pnpm dev`

**Happy threat hunting! 🛡️**

---

## 📚 More Info

- **Backend Setup**: See `BACKEND_SETUP.md` for advanced configuration
- **API Docs**: Visit `http://localhost:8080/api-docs` when running
- **ML Details**: Check `IMPLEMENTATION_SUMMARY.md`

---

**Questions?** Everything "just works" now with SQLite! 🎊

