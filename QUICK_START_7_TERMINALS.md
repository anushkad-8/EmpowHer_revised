# ⚡ QUICK REFERENCE - Start All 7 Services

## Copy & Paste Commands

**Step 1: Kill Everything**
```powershell
taskkill /F /IM node.exe 2>$null; taskkill /F /IM python.exe 2>$null
```

Wait 2 seconds, then open 7 terminal tabs and run these (one per tab):

---

## 7 Terminal Commands (One per Terminal/Tab)

### Tab 1: Platform Backend (Port 5000)
```powershell
cd d:\Projects\EmpowHer\platform\backend && npm run dev
```

### Tab 2: Platform Frontend (Port 5174) 
```powershell
cd d:\Projects\EmpowHer\platform\frontend && npm run dev
```

### Tab 3: RampUp Backend (Port 3001)
```powershell
cd d:\Projects\EmpowHer\RampUp\backend && npm run dev
```

### Tab 4: RampUp Frontend (Port 5175)
```powershell
cd d:\Projects\EmpowHer\RampUp\frontend && npm run dev
```

### Tab 5: ChildCareSupport Backend (Port 5176)
```powershell
cd d:\Projects\EmpowHer\ChildCareSupport\backend && npm run dev
```

### Tab 6: ConsideredScheduling Frontend (Port 3000)
```powershell
cd d:\Projects\EmpowHer\ConsideredScheduling\frontend && npm run dev
```

### Tab 7: OutcomeEquity (Port 5002)
```powershell
cd d:\Projects\EmpowHer\OutcomeEquity && python app.py
```

---

## 🎯 Then Test

1. Open browser: `http://localhost:5174`
2. Login with test credentials
3. Click each feature card - they should open in new tabs at:
   - **Return-to-Work** → http://localhost:5175
   - **Child Care** → http://localhost:5176
   - **Considered Scheduling** → http://localhost:3000
   - **Outcome Equity** → http://localhost:5002

---

## ✅ Success = All 7 services running + Card clicks work

---

**That's it! Just open 7 terminals and paste the commands.** 🚀
