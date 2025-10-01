# CyberGuard Backend Setup Guide

## 🏗️ Architecture Overview

The backend is built with:
- **Node.js + Express** - RESTful API server
- **TypeScript** - Type-safe development
- **PostgreSQL** - Primary database with Drizzle ORM
- **Redis** - Caching layer (optional)
- **JWT** - Authentication
- **Real-time ML Analysis** - Anomaly detection and risk scoring

## 📋 Prerequisites

- Node.js 18+ (preferably with `pnpm`)
- PostgreSQL 14+
- Docker & Docker Compose (recommended)

## 🚀 Quick Start

### 1. Start Database Services

```bash
# From project root, start PostgreSQL and Redis
docker-compose up -d

# Verify services are running
docker-compose ps
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
pnpm install

# Copy environment file
cp env.example .env

# Edit .env file with your configuration
nano .env  # or use your preferred editor
```

### 3. Database Migration & Seeding

```bash
# Generate migration files
pnpm db:generate

# Run migrations
pnpm db:migrate

# Seed with admin user
pnpm tsx src/scripts/seedDatabase.ts
```

### 4. Start Development Server

```bash
# Start backend in development mode
pnpm dev
```

The API will be available at: `http://localhost:3001`

## 🔐 Default Credentials

After seeding, you can login with:

**Administrator:**
- Email: `admin@cyberguard.com`
- Password: `admin123`

**Security Analyst:**
- Email: `analyst@cyberguard.com`
- Password: `analyst123`

⚠️ **Important:** Change these passwords in production!

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/me` - Get current user profile
- `GET /api/auth/verify` - Verify JWT token

### Security Logs & Incidents
- `POST /api/security/logs/upload` - Upload CSV security logs
- `GET /api/security/logs` - Get security logs with filters
- `GET /api/security/incidents` - Get incident reports
- `GET /api/security/dashboard/stats` - Get dashboard statistics
- `GET /api/security/events/stream` - Real-time event stream (SSE)

## 🤖 ML/AI Features

### Implemented Algorithms

1. **Risk Score Calculation**
   - Multi-factor analysis (event type, data transfer, time, location)
   - Role-based multipliers
   - Baseline comparison

2. **Anomaly Detection**
   - Statistical analysis of user behavior
   - Behavioral baseline learning
   - Deviation detection

3. **Impossible Travel Detection**
   - Geolocation-based analysis
   - Speed calculation between locations
   - Time-zone aware

4. **Threat Intelligence Integration**
   - AbuseIPDB IP reputation checking
   - HaveIBeenPwned credential breach checking
   - CISA vulnerability database

5. **Auto-Incident Generation**
   - Automatic incident creation for high-risk events
   - AI-generated summaries
   - Containment action recommendations

## 🗄️ Database Schema

### Key Tables

- `users` - System users with RBAC
- `security_logs` - All security events
- `incident_reports` - Generated incidents
- `user_baselines` - ML behavioral baselines
- `threat_intel_cache` - Cached threat intelligence
- `audit_logs` - System audit trail

## 🔧 Configuration

### Environment Variables

```env
# Server
PORT=3001
NODE_ENV=development

# Database
DATABASE_URL=postgresql://user:password@host:5432/dbname

# Security
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

# External APIs (Optional but recommended)
ABUSEIPDB_API_KEY=your-key
HAVEIBEENPWNED_API_KEY=your-key
GOOGLE_MAPS_API_KEY=your-key

# CORS
CORS_ORIGIN=http://localhost:8080
```

### API Keys

1. **AbuseIPDB** - Get free key at https://www.abuseipdb.com/
   - 1,000 daily requests on free tier
   - Used for IP reputation checking

2. **HaveIBeenPwned** - Get key at https://haveibeenpwned.com/API/Key
   - Paid service ($3.50/month)
   - Used for credential breach checking

3. **Google Maps** - Get key at https://console.cloud.google.com/
   - Enable Maps JavaScript API
   - Used for geolocation visualization

## 🧪 Testing the API

### Using cURL

```bash
# Health check
curl http://localhost:3001/health

# Register user
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'

# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@cyberguard.com",
    "password": "admin123"
  }'

# Get dashboard stats (with auth token)
curl http://localhost:3001/api/security/dashboard/stats \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 📊 Database Commands

```bash
# Open Drizzle Studio (GUI for database)
pnpm db:studio

# Generate new migration after schema changes
pnpm db:generate

# Apply migrations
pnpm db:migrate

# Reset database (development only)
docker-compose down -v
docker-compose up -d
pnpm db:migrate
```

## 🐛 Troubleshooting

### Database Connection Issues
```bash
# Check if PostgreSQL is running
docker-compose ps

# Check logs
docker-compose logs postgres

# Restart services
docker-compose restart
```

### Port Already in Use
```bash
# Find process using port 3001
lsof -ti:3001 | xargs kill -9

# Or change PORT in .env file
```

### Migration Errors
```bash
# Drop all tables and re-migrate (CAUTION: Destroys data)
docker-compose down -v
docker-compose up -d
pnpm db:migrate
```

## 🚢 Production Deployment

### Docker Build

```bash
# Build production image
docker build -t cyberguard-api .

# Run container
docker run -p 3001:3001 --env-file .env cyberguard-api
```

### Environment Checklist

- [ ] Change all default passwords
- [ ] Set strong JWT_SECRET (32+ characters)
- [ ] Configure proper CORS_ORIGIN
- [ ] Set NODE_ENV=production
- [ ] Enable HTTPS/SSL
- [ ] Set up database backups
- [ ] Configure log aggregation
- [ ] Set up monitoring (Prometheus/Grafana)
- [ ] Configure rate limiting
- [ ] Set up API key rotation

## 📈 Performance Optimization

1. **Database Indexes** - Already configured on key columns
2. **Caching** - Redis integration for hot data
3. **Connection Pooling** - Configured with max 20 connections
4. **Batch Processing** - Bulk insert for log uploads
5. **Background Jobs** - User baseline updates run async

## 🔒 Security Best Practices

1. **Authentication** - JWT with expiry
2. **Authorization** - Role-based access control
3. **SQL Injection** - Protected via Drizzle ORM
4. **XSS** - Input sanitization
5. **CORS** - Configured origins only
6. **Rate Limiting** - TODO: Add express-rate-limit
7. **Audit Logging** - All actions logged
8. **Password Hashing** - bcryptjs with salt

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [Drizzle ORM](https://orm.drizzle.team/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [JWT Best Practices](https://auth0.com/blog/a-look-at-the-latest-draft-for-jwt-bcp/)

## 🆘 Support

For issues or questions:
1. Check this documentation
2. Review error logs: `docker-compose logs -f`
3. Check database connectivity
4. Verify environment variables

---

**Built with ❤️ for Healthcare Security**

