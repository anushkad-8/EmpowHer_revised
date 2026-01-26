# 📊 EmpowHer Platform - Complete Service Architecture

## 🏗️ System Overview

The EmpowHer platform consists of:
1. **Central Hub (Platform)** - Authentication & Navigation
2. **4 Feature Apps** - Independent applications

---

## 📍 Complete Port Map

```
┌─────────────────────────────────────────────────────────────┐
│                    EmpowHer Platform Hub                     │
│                                                               │
│  Frontend: http://localhost:5174                             │
│  Backend: http://localhost:5000                              │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │          Dashboard with 4 Feature Cards              │   │
│  │                                                       │   │
│  │ ┌─────────────────┐  ┌──────────────────┐           │   │
│  │ │  Return-to-     │  │   Child Care     │           │   │
│  │ │  Work Support   │  │    Support       │           │   │
│  │ │  (RampUp)       │  │                  │           │   │
│  │ │  Port: 5175     │  │  Port: 5176      │           │   │
│  │ └─────────────────┘  └──────────────────┘           │   │
│  │                                                       │   │
│  │ ┌─────────────────┐  ┌──────────────────┐           │   │
│  │ │  Considered     │  │   Outcome        │           │   │
│  │ │  Scheduling     │  │   Equity         │           │   │
│  │ │                 │  │                  │           │   │
│  │ │  Port: 3000     │  │  Port: 5002      │           │   │
│  │ └─────────────────┘  └──────────────────┘           │   │
│  │                                                       │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔧 All 7 Services

| # | Service | Type | Frontend | Backend | Status |
|---|---------|------|----------|---------|--------|
| 1️⃣ | **Platform Backend** | Node.js/Express | - | 5000 | Core Auth API |
| 2️⃣ | **Platform Frontend** | React/Vite | 5174 | - | Hub UI |
| 3️⃣ | **RampUp Backend** | Node.js/Express | - | 3001 | Feature API |
| 4️⃣ | **RampUp Frontend** | React/Vite | 5175 | - | Feature UI |
| 5️⃣ | **ChildCareSupport** | Node.js/Express | 5176 | 5176 | Feature (both) |
| 6️⃣ | **ConsideredScheduling** | React/Vite | 3000 | - | Feature UI |
| 7️⃣ | **OutcomeEquity** | Python/Flask | - | 5002 | Feature API |

---

## 🚀 Quick Start Command

Kill everything first:
```bash
taskkill /F /IM node.exe 2>$null; taskkill /F /IM python.exe 2>$null
```

Then open 7 terminals and run these (one per terminal):

```bash
# Terminal 1 - Platform Backend
cd d:\Projects\EmpowHer\platform\backend && npm run dev

# Terminal 2 - Platform Frontend  
cd d:\Projects\EmpowHer\platform\frontend && npm run dev

# Terminal 3 - RampUp Backend
cd d:\Projects\EmpowHer\RampUp\backend && npm run dev

# Terminal 4 - RampUp Frontend
cd d:\Projects\EmpowHer\RampUp\frontend && npm run dev

# Terminal 5 - ChildCareSupport
cd d:\Projects\EmpowHer\ChildCareSupport\backend && npm run dev

# Terminal 6 - ConsideredScheduling Frontend
cd d:\Projects\EmpowHer\ConsideredScheduling\frontend && npm run dev

# Terminal 7 - OutcomeEquity
cd d:\Projects\EmpowHer\OutcomeEquity && python app.py
```

---

## 🎯 Feature Card Navigation Map

```
Platform Dashboard (localhost:5174)
    │
    ├─→ [Click] Return-to-Work Support
    │   └─→ Opens RampUp (localhost:5175) in new tab
    │       └─→ RampUp Backend (localhost:3001) for API
    │
    ├─→ [Click] Child Care Support
    │   └─→ Opens ChildCareSupport (localhost:5176) in new tab
    │       └─→ Same port serves both frontend & backend
    │
    ├─→ [Click] Considered Scheduling
    │   └─→ Opens ConsideredScheduling (localhost:3000) in new tab
    │       └─→ No backend needed (frontend-only or uses different auth)
    │
    └─→ [Click] Outcome Equity Insights
        └─→ Opens OutcomeEquity (localhost:5002) in new tab
            └─→ Python/Flask backend
```

---

## 📊 Service Dependencies

```
User Login
    ↓
Platform Backend (5000)
    ↓
Validates credentials
    ↓
Returns JWT token
    ↓
Platform Frontend (5174) 
    ↓
Shows Dashboard with cards
    ↓
User clicks a card
    ↓
Opens feature in new tab (on different port)
    │
    ├─ Feature uses its own authentication
    ├─ Or feature has no authentication
    └─ Or feature validates the token
```

---

## ✅ Verification Steps

After starting all 7 services:

### 1. Check All Ports Open
```bash
# Should all return data without error
curl http://localhost:5000/health      # Platform Backend
curl http://localhost:5174             # Platform Frontend
curl http://localhost:3001             # RampUp Backend
curl http://localhost:5175             # RampUp Frontend
curl http://localhost:5176             # ChildCareSupport
curl http://localhost:3000             # ConsideredScheduling
curl http://localhost:5002             # OutcomeEquity
```

### 2. Login to Platform
1. Go to http://localhost:5174
2. See login page
3. Login with test account

### 3. See Dashboard
1. After login, see 4 feature cards
2. Cards have icons and descriptions
3. Cards have click handler

### 4. Test Each Card
1. Click "Return-to-Work Support"
   - Should open new tab: http://localhost:5175
   - RampUp should load
   - Should show auto-login or dashboard

2. Click "Child Care Support"
   - Should open new tab: http://localhost:5176
   - ChildCareSupport should load
   - Should show sign up or login

3. Click "Considered Scheduling"
   - Should open new tab: http://localhost:3000
   - ConsideredScheduling should load
   - Should show dashboard (auto-login)

4. Click "Outcome Equity Insights"
   - Should open new tab: http://localhost:5002
   - OutcomeEquity should load
   - Should show data/insights interface

---

## 🎓 Technical Architecture

### Frontend Stack
- React 18+
- Vite (build tool)
- Tailwind CSS (styling)
- React Router (navigation)
- Axios (API calls)

### Backend Stack
- Node.js / Express (for most services)
- Python / Flask (for OutcomeEquity)
- JWT (authentication)
- Bcrypt (password hashing)
- MongoDB (optional, with in-memory fallback)
- CORS (cross-origin support)

### Communication
- RESTful API calls
- JWT tokens
- Cross-origin (different ports)
- CORS configured on all backends

---

## 📝 Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| Cards don't navigate | Other apps not running | Start all 7 services |
| Port already in use | Previous service still running | `taskkill /F /IM node.exe` |
| Service won't start | Missing dependencies | `npm install` or `pip install -r requirements.txt` |
| Can't login | Platform backend not running | Start Platform backend on 5000 |
| Feature app shows error | Feature backend/frontend not running | Start specific feature services |
| CORS error | CORS headers missing | Check server.js has cors() middleware |

---

## 🎯 Success Criteria

✅ All 7 services start without errors
✅ Can access Platform at localhost:5174
✅ Can login to Platform
✅ See Dashboard with 4 feature cards
✅ Each card click opens correct feature in new tab
✅ Each feature app loads and responds
✅ Features may show authentication screens (expected)
✅ Can interact with each feature

---

## 💾 Startup Script

You can also use the provided batch/shell scripts:

```bash
# All-in-one startup (if configured)
npm run start-all

# Or use the documented script
node start-all.js
```

(Check repository root for available startup scripts)

---

## 📊 Expected Startup Time

| Service | Time |
|---------|------|
| Platform Backend | 2-3 sec |
| Platform Frontend | 5 sec |
| RampUp Backend | 2-3 sec |
| RampUp Frontend | 5 sec |
| ChildCareSupport | 2-3 sec |
| ConsideredScheduling | 5 sec |
| OutcomeEquity | 2 sec |
| **Total** | **~25-30 sec** |

---

## 🔍 Debug Checklist

- [ ] All 7 services show successful startup messages
- [ ] No error messages in any terminal
- [ ] Can access http://localhost:5174
- [ ] Successful login
- [ ] Dashboard loads with 4 cards visible
- [ ] Click on first card → new tab opens at 5175
- [ ] Click on second card → new tab opens at 5176
- [ ] Click on third card → new tab opens at 3000
- [ ] Click on fourth card → new tab opens at 5002
- [ ] Each feature app loads (may show login/setup)

---

## ✨ You're All Set!

Just open 7 terminals and follow the commands above. Your full EmpowHer platform will be running! 🚀

---

**For detailed instructions, see START_ALL_SERVICES.md or QUICK_START_7_TERMINALS.md**
