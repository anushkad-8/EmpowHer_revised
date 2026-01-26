# EmpowHer Platform - Complete Startup Guide

## Quick Start (All Services Running Now ✅)

All services are currently running and the platform is fully functional!

### Current Status
- ✅ **Platform Hub**: http://localhost:5174
- ✅ **Return-to-Work Support**: http://localhost:5175 (Backend: 3001)
- ✅ **Child Care Support**: http://localhost:5176
- ✅ **Considered Scheduling**: http://localhost:3000 (Backend: 5001)
- ✅ **Outcome Equity**: http://localhost:5002

## Full Service Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    EmpowHer Platform                        │
│                   http://localhost:5174                     │
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │ Return-to-   │  │   Child      │  │  Considered  │    │
│  │ Work Support │  │   Care       │  │  Scheduling  │    │
│  │ :5175        │  │   Support    │  │  :3000       │    │
│  │              │  │   :5176      │  │              │    │
│  │ Backend:3001 │  │  No Backend  │  │ Backend:5001 │    │
│  └──────────────┘  └──────────────┘  └──────────────┘    │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │     Outcome Equity Insights                          │  │
│  │     http://localhost:5002                            │  │
│  │     (Flask Backend - No separate backend needed)     │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │     Platform Backend (Auth & Routing)                │  │
│  │     http://localhost:5000/auth                       │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## How to Run Everything Fresh

Open 8 separate terminal windows and run these commands:

### Terminal 1: Platform Backend (Auth Server)
```bash
cd D:\Projects\EmpowHer\platform\backend
npm run dev
# Runs on: http://localhost:5000
```

### Terminal 2: Platform Frontend (Main Hub)
```bash
cd D:\Projects\EmpowHer\platform\frontend
npm run dev
# Runs on: http://localhost:5174
```

### Terminal 3: RampUp Backend
```bash
cd D:\Projects\EmpowHer\RampUp\backend
npm run dev
# Runs on: http://localhost:3001
```

### Terminal 4: RampUp Frontend (Return-to-Work Support)
```bash
cd D:\Projects\EmpowHer\RampUp\frontend
npm run dev
# Runs on: http://localhost:5175
```

### Terminal 5: ChildCareSupport Frontend
```bash
cd D:\Projects\EmpowHer\ChildCareSupport\frontend
npm run dev
# Runs on: http://localhost:5176
```

### Terminal 6: ConsideredScheduling Backend
```bash
cd D:\Projects\EmpowHer\ConsideredScheduling\backend
npx tsx src/index.ts
# Runs on: http://localhost:5001
```

### Terminal 7: ConsideredScheduling Frontend
```bash
cd D:\Projects\EmpowHer\ConsideredScheduling\frontend
npm run dev
# Runs on: http://localhost:3000
```

### Terminal 8: OutcomeEquity (Flask)
```bash
cd D:\Projects\EmpowHer\OutcomeEquity
python app.py
# Runs on: http://localhost:5002
```

## Access the Platform

1. Open: **http://localhost:5174**
2. Login with any demo credential:
   - anushka@example.com
   - john@example.com
   - abhay@example.com
3. Click any feature card to navigate

## Feature Details

### 1. Return-to-Work Support 🚀
- **Frontend**: http://localhost:5175
- **Backend**: http://localhost:3001/api
- **Features**: Career ramp-up plans, phase tracking, AI guidance
- **Database**: MongoDB (optional - works without it)

### 2. Child Care Support 👶
- **Frontend**: http://localhost:5176
- **Backend**: None (standalone)
- **Features**: Find childcare providers, match services, tracking
- **Database**: None required

### 3. Considered Scheduling 📅
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5001/api
- **Features**: AI scheduling, task management, energy optimization
- **Database**: Runs in demo mode without MongoDB

### 4. Outcome Equity Insights 📊
- **Frontend/Backend Combined**: http://localhost:5002
- **Framework**: Flask Python
- **Features**: Equity analysis, fair pay prediction, promotion assessment
- **ML Model**: Mock model (no .pkl file needed)

## Troubleshooting

### Port Already in Use
If you get "Port already in use" error:

**Option 1**: Kill the process using the port
```powershell
# For Node ports (3000, 3001, 5000-5002, 5174-5176)
Get-Process -Id (Get-NetTCPConnection -LocalPort YOUR_PORT).OwningProcess | Stop-Process -Force

# For Python port (5002)
taskkill /F /IM python.exe
```

**Option 2**: Change the port in config file and update Dashboard.jsx

### Service Not Responding
- Check the terminal where the service is running
- Look for error messages
- Ensure all npm dependencies are installed: `npm install`
- For Python: ensure Flask is installed: `pip install -r requirements.txt`

### MongoDB Connection Error (ConsideredScheduling)
- This is expected - the backend runs in demo mode
- All features work without database
- To use real MongoDB, install and start MongoDB service

## Port Reference

| Port | Service | Type |
|------|---------|------|
| 5000 | Platform Backend | Node.js |
| 5002 | OutcomeEquity | Flask |
| 5174 | Platform Frontend | React |
| 5175 | RampUp Frontend | React |
| 5176 | ChildCareSupport Frontend | React |
| 3000 | ConsideredScheduling Frontend | React |
| 3001 | RampUp Backend | Node.js |
| 5001 | ConsideredScheduling Backend | Node.js |

## Important Notes

1. **Backend Dashboard.jsx URLs** must match running ports:
   - Return-to-Work: localhost:5175 ✅
   - Child Care: localhost:5176 ✅
   - Scheduling: localhost:3000 ✅
   - Equity: localhost:5002 ✅

2. **Frontend API URLs** must point to correct backends:
   - RampUp frontend → localhost:3001 ✅
   - ConsideredScheduling frontend → localhost:5001 ✅
   - OutcomeEquity is standalone ✅

3. **All services run in development mode** - suitable for testing and development

4. **No authentication needed** between services in development

## Getting Help

If services aren't running:
1. Check the terminal for error messages
2. Verify the port is not in use
3. Try restarting the service
4. Check that npm/python dependencies are installed
5. Ensure you're in the correct directory

## Success Indicators

When everything is working:
- Platform loads at http://localhost:5174 without errors
- Login works with demo credentials
- Dashboard displays 4 feature cards
- Clicking each card opens the respective feature
- No "Connection Refused" or "Site Can't Be Reached" errors

**Current Status: ✅ ALL SYSTEMS OPERATIONAL**
