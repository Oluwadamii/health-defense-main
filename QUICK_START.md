# 🚀 CyberGuard AI - Quick Start Guide

Get the healthcare breach prevention platform running in 5 minutes!

## Prerequisites

- **Node.js** 18+ installed
- **pnpm** installed (`npm install -g pnpm`)
- **Docker Desktop** installed and running

## Step 1: Start Database Services (30 seconds)

```bash
# From project root directory
cd /Users/7thgroup/Downloads/health-defense-main

# Start PostgreSQL and Redis
docker-compose up -d

# Verify services are running
docker-compose ps
```

You should see:
- ✅ cyberguard-postgres (healthy)
- ✅ cyberguard-redis (healthy)

## Step 2: Setup Backend (2 minutes)

```bash
# Navigate to backend
cd backend

# Install dependencies
pnpm install

# Create environment file
cp env.example .env

# Generate and run database migrations
pnpm db:generate
pnpm db:migrate

# Seed database with admin user
pnpm seed

# Start backend server
pnpm dev
```

**Backend is now running at:** `http://localhost:3001` 🎉

You'll see:
```
✅ Database connection successful
🛡️  CyberGuard Healthcare Security API
🚀 Server running on port 3001
```

## Step 3: Setup Frontend (1 minute)

Open a **new terminal**:

```bash
# Navigate to frontend
cd /Users/7thgroup/Downloads/health-defense-main

# Install dependencies (if not already installed)
pnpm install

# Start development server
pnpm dev
```

**Frontend is now running at:** `http://localhost:8080` 🎉

## Step 4: Login & Test

1. Open browser: `http://localhost:8080`

2. **Option A: Register New User**
   - Click "Register" (if login page is added)
   - Or use API directly:
   ```bash
   curl -X POST http://localhost:3001/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@example.com",
       "password": "password123",
       "name": "Test User"
     }'
   ```

3. **Option B: Use Seeded Admin**
   - Email: `admin@cyberguard.com`
   - Password: `admin123`
   
   Get token via API:
   ```bash
   curl -X POST http://localhost:3001/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "admin@cyberguard.com",
       "password": "admin123"
     }'
   ```

4. **Upload Test Data**
   - Create a CSV file with security logs (see schema below)
   - Drag and drop onto the upload zone
   - Watch ML analysis happen in real-time! 🤖

## Sample CSV Data

Create `test_logs.csv`:

```csv
Event_ID,Timestamp,User_ID,User_Role,Device_ID,IP_Address,Location,Event_Type,Accessed_Resource,Action,Status,Data_Transferred_MB,Risk_Score
EVT001,2025-10-01T14:32:00Z,U123,Nurse,DEV789,192.168.1.100,Chicago IL,Login,EMR_System,Access,Success,0,25
EVT002,2025-10-01T14:35:00Z,U123,Nurse,DEV789,45.129.32.11,Moscow Russia,Data_Export,Patient_Records,Download,Blocked,450,95
EVT003,2025-10-01T15:00:00Z,U456,Physician,DEV456,192.168.1.50,New York NY,Data_Access,EHR_System,Read,Success,5,30
EVT004,2025-10-01T15:15:00Z,U789,Administrator,DEV321,10.0.0.5,Chicago IL,User_Management,Admin_Panel,Modify,Success,0,40
EVT005,2025-10-01T16:00:00Z,U123,Nurse,DEV789,185.220.101.34,Berlin DE,Login,EMR_System,Access,Success,0,75
```

## Verify Everything Works

### Test Backend API
```bash
# Health check
curl http://localhost:3001/health

# Dashboard stats (with auth token)
TOKEN="your-jwt-token-from-login"
curl http://localhost:3001/api/security/dashboard/stats \
  -H "Authorization: Bearer $TOKEN"
```

### Test Frontend
- Navigate to dashboard
- Upload CSV file
- See real-time ML analysis
- View generated incidents
- Check threat map
- Explore AI insights

## 🎓 What You Have Now

✅ **Full Backend API** with authentication  
✅ **PostgreSQL Database** with all schemas  
✅ **Real ML/AI Analysis** for threat detection  
✅ **Real-time Event Streaming** via SSE  
✅ **Threat Intelligence** integration ready  
✅ **Beautiful Dashboard** with live data  
✅ **Incident Management** with AI summaries  
✅ **Geographic Threat Map** (add Google Maps API key)  

## 🔧 Common Issues

### "Port 3001 already in use"
```bash
# Kill process on port 3001
lsof -ti:3001 | xargs kill -9
# Or change PORT in backend/.env
```

### "Database connection failed"
```bash
# Restart Docker services
docker-compose restart
# Check logs
docker-compose logs postgres
```

### "pnpm: command not found"
```bash
# Install pnpm globally
npm install -g pnpm
```

### Frontend can't connect to backend
- Verify backend is running on port 3001
- Check CORS settings in `backend/.env`
- Ensure `VITE_API_BASE_URL` in frontend `.env` (if needed)

## 📁 Project Structure

```
health-defense-main/
├── backend/                    # Node.js API server
│   ├── src/
│   │   ├── api/routes/        # API endpoints
│   │   ├── database/          # Schema & migrations
│   │   ├── middleware/        # Auth middleware
│   │   ├── services/          # Business logic & ML
│   │   └── app.ts             # Main server
│   ├── .env                   # Configuration
│   └── package.json
├── frontend/                   # React dashboard
│   ├── src/
│   │   ├── components/        # UI components
│   │   ├── pages/             # Page views
│   │   └── services/          # API client
│   └── package.json
├── docker-compose.yml         # Database services
├── BACKEND_SETUP.md          # Detailed setup guide
└── IMPLEMENTATION_SUMMARY.md  # Technical details
```

## 📚 Next Steps

1. **Customize**: Modify ML thresholds in `backend/src/services/mlService.ts`
2. **Add API Keys**: Configure external threat intelligence in `backend/.env`
3. **Deploy**: Follow `BACKEND_SETUP.md` for production deployment
4. **Extend**: Add custom detection rules or integrations

## 🆘 Need Help?

1. Check `BACKEND_SETUP.md` for detailed documentation
2. Review `IMPLEMENTATION_SUMMARY.md` for technical details
3. Check Docker logs: `docker-compose logs -f`
4. Verify services: `docker-compose ps`

## 🎉 You're Ready!

Your healthcare breach prevention platform is now:
- ✅ Running locally
- ✅ Processing security logs with ML
- ✅ Detecting threats in real-time
- ✅ Generating AI-powered insights
- ✅ Ready for testing and development

**Happy threat hunting! 🛡️**

