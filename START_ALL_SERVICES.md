# 🚀 START ALL SERVICES - Complete Guide

## ⚠️ YOU NEED 7 TERMINALS TO RUN ALL SERVICES

The platform displays 4 feature cards, each requiring its own app running on different ports:

| # | Service | Frontend Port | Backend Port | Type |
|---|---------|---------------|--------------|------|
| 1 | **Platform** | 5174 | 5000 | Node.js |
| 2 | **Platform Backend** | - | 5000 | Node.js |
| 3 | **RampUp Frontend** | 5175 | - | Node.js |
| 4 | **RampUp Backend** | - | 3001 | Node.js |
| 5 | **ChildCareSupport** | 5176 | 5176 | Node.js |
| 6 | **ConsideredScheduling** | 3000 | 5001 | Node.js |
| 7 | **OutcomeEquity** | - | 5002 | Python/Flask |

---

## 🔥 QUICK START (7 Terminals)

Kill everything first:
```powershell
taskkill /F /IM node.exe 2>$null
taskkill /F /IM python.exe 2>$null
```

Then open 7 terminal tabs/windows and run these commands (one per terminal):

### Terminal 1: Platform Backend
```powershell
cd d:\Projects\EmpowHer\platform\backend
npm run dev
# Expected: Server listening on port 5000
```

### Terminal 2: Platform Frontend
```powershell
cd d:\Projects\EmpowHer\platform\frontend
npm run dev
# Expected: Local: http://localhost:5174
```

### Terminal 3: RampUp Backend
```powershell
cd d:\Projects\EmpowHer\RampUp\backend
npm run dev
# Expected: Server is running on port 3001
```

### Terminal 4: RampUp Frontend
```powershell
cd d:\Projects\EmpowHer\RampUp\frontend
npm run dev
# Expected: Local: http://localhost:5175
```

### Terminal 5: ChildCareSupport Backend
```powershell
cd d:\Projects\EmpowHer\ChildCareSupport\backend
npm run dev
# Expected: Server running on port 5176
```

### Terminal 6: ConsideredScheduling Frontend
```powershell
cd d:\Projects\EmpowHer\ConsideredScheduling\frontend
npm run dev
# Expected: Local: http://localhost:3000
```

### Terminal 7: OutcomeEquity (Python/Flask)
```powershell
cd d:\Projects\EmpowHer\OutcomeEquity
python app.py
# Expected: Running on http://127.0.0.1:5002
```

---

## 📋 Detailed Startup Instructions

### Step 1: Kill All Existing Processes
```powershell
taskkill /F /IM node.exe 2>$null
taskkill /F /IM python.exe 2>$null
```

**Wait 2 seconds for ports to free up**

### Step 2: Open Multiple Terminals
You can do this by:
- Right-clicking on terminal tab and selecting "New Terminal"
- Or opening multiple PowerShell windows

### Step 3: Start Services in Order

**TERMINAL 1 - Platform Backend:**
```powershell
cd d:\Projects\EmpowHer\platform\backend
npm run dev
```
Wait for: `Server listening on port 5000`

**TERMINAL 2 - Platform Frontend:**
```powershell
cd d:\Projects\EmpowHer\platform\frontend
npm run dev
```
Wait for: `Local: http://localhost:5174`

**TERMINAL 3 - RampUp Backend:**
```powershell
cd d:\Projects\EmpowHer\RampUp\backend
npm run dev
```
Wait for: `Server is running on port 3001`

**TERMINAL 4 - RampUp Frontend:**
```powershell
cd d:\Projects\EmpowHer\RampUp\frontend
npm run dev
```
Wait for: `Local: http://localhost:5175`

**TERMINAL 5 - ChildCareSupport Backend:**
```powershell
cd d:\Projects\EmpowHer\ChildCareSupport\backend
npm run dev
```
Wait for: `Server running on port 5176`

**TERMINAL 6 - ConsideredScheduling Frontend:**
```powershell
cd d:\Projects\EmpowHer\ConsideredScheduling\frontend
npm run dev
```
Wait for: `Local: http://localhost:3000`

**TERMINAL 7 - OutcomeEquity (Python):**
```powershell
cd d:\Projects\EmpowHer\OutcomeEquity
python app.py
```
Wait for: `Running on http://127.0.0.1:5002`

---

## ✅ Verification Checklist

After starting all services, verify:

- [ ] Terminal 1: Platform Backend running on 5000
- [ ] Terminal 2: Platform Frontend running on 5174
- [ ] Terminal 3: RampUp Backend running on 3001
- [ ] Terminal 4: RampUp Frontend running on 5175
- [ ] Terminal 5: ChildCareSupport running on 5176
- [ ] Terminal 6: ConsideredScheduling running on 3000
- [ ] Terminal 7: OutcomeEquity running on 5002

### Test Access:

Open your browser and try these URLs:
- `http://localhost:5174` - Platform (should show login)
- `http://localhost:5175` - RampUp
- `http://localhost:5176` - ChildCareSupport
- `http://localhost:3000` - ConsideredScheduling
- `http://localhost:5002` - OutcomeEquity

---

## 🎯 Test Feature Card Navigation

1. **Open Platform:** http://localhost:5174
2. **Login** with test credentials
3. **See Dashboard** with 4 feature cards
4. **Click each card:**
   - "Return-to-Work Support" → Opens RampUp (port 5175)
   - "Child Care Support" → Opens ChildCareSupport (port 5176)
   - "Considered Scheduling" → Opens ConsideredScheduling (port 3000)
   - "Outcome Equity Insights" → Opens OutcomeEquity (port 5002)

✅ **Each should open in a new tab/window**

---

## 🚨 If Something Doesn't Work

### Port Already in Use
```powershell
# Find what's using the port (replace XXXX with port number)
netstat -ano | findstr ":XXXX"

# Kill it
taskkill /PID <PID_NUMBER> /F

# Then restart that service
```

### Node Module Errors
```powershell
# In the problematic directory:
npm install --force
npm run dev
```

### Python/Flask Errors
```powershell
# Install dependencies
cd d:\Projects\EmpowHer\OutcomeEquity
pip install -r requirements.txt

# Run
python app.py
```

### Cards Still Not Navigating
1. Check that ALL 6 terminals show successful startup messages
2. Check browser console (F12) for any errors
3. Try clicking a card - it should open in a new tab
4. Check the URL in the new tab to see what port it's trying to reach

---

## 📝 Expected Console Output

### Platform Backend (5000)
```
✓ Database connected
Server listening on port 5000
```

### Platform Frontend (5174)
```
VITE v5.4.21 running at:
Local: http://localhost:5174/
```

### RampUp Backend (3001)
```
Server is running on port 3001
```

### RampUp Frontend (5175)
```
VITE v5.4.21 running at:
Local: http://localhost:5175/
```

### ChildCareSupport Backend (5176)
```
🚀 Server running on port 5176
📊 Database: In-Memory DB (or MongoDB)
```

### ConsideredScheduling Frontend (3000)
```
VITE v5.4.21 running at:
Local: http://localhost:3000/
```

### OutcomeEquity (5002)
```
Running on http://127.0.0.1:5002/
Press CTRL+C to quit
```

---

## 💡 Tips

1. **Use different terminal colors** - Each terminal can be a different color for easy identification
2. **Minimize terminals** - You can minimize terminal windows and bring them to front as needed
3. **Keep logs visible** - Leave terminals visible to spot any errors
4. **Don't close terminals** - Keep all 6 running while testing
5. **Check one at a time** - Start all services, then test each feature card one by one

---

## ⏱️ Startup Time

- **Platform Backend:** 2-3 seconds
- **Platform Frontend:** 5 seconds (may take longer first time)
- **RampUp Backend:** 2-3 seconds
- **RampUp Frontend:** 5 seconds
- **ChildCareSupport Backend:** 2-3 seconds
- **ConsideredScheduling Frontend:** 5 seconds
- **OutcomeEquity:** 2 seconds

**Total:** ~25-30 seconds to have everything running

---

## 🎯 Success Criteria

✅ All 6 services started successfully
✅ Can access Platform at http://localhost:5174
✅ Can login to Platform
✅ See Dashboard with 4 feature cards
✅ Each card click opens a new tab to the correct port
✅ All feature apps are accessible

---

## 📞 Quick Reference

**Kill Everything:**
```powershell
taskkill /F /IM node.exe 2>$null; taskkill /F /IM python.exe 2>$null
```

**Platform Backend:**
```powershell
cd d:\Projects\EmpowHer\platform\backend && npm run dev
```

**Platform Frontend:**
```powershell
cd d:\Projects\EmpowHer\platform\frontend && npm run dev
```

**RampUp Backend:**
```powershell
cd d:\Projects\EmpowHer\RampUp\backend && npm run dev
```

**RampUp Frontend:**
```powershell
cd d:\Projects\EmpowHer\RampUp\frontend && npm run dev
```

**ChildCareSupport Backend:**
```powershell
cd d:\Projects\EmpowHer\ChildCareSupport\backend && npm run dev
```

**ConsideredScheduling Frontend:**
```powershell
cd d:\Projects\EmpowHer\ConsideredScheduling\frontend && npm run dev
```

**OutcomeEquity:**
```powershell
cd d:\Projects\EmpowHer\OutcomeEquity && python app.py
```

---

## 🚀 Ready to Start All Services?

Follow the "Quick Start (7 Terminals)" section at the top of this document!

You need 7 terminal windows/tabs open simultaneously, each running one of the commands above.

---

**Everything is configured. Just start all the services and test!** ✅
