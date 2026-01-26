# EmpowHer Platform - Complete Setup Guide

## Overview
The EmpowHer platform consists of a centralized platform with 4 integrated features. Each feature runs on its own port.

## Port Configuration

| Application | Port | Technology | Location |
|---|---|---|---|
| **Platform (Central Hub)** | 5174 | React + Vite | `platform/frontend` |
| **Return-to-Work Support** | 5175 | React + Vite | `RampUp/frontend` |
| **Child Care Support** | 5176 | React + Vite | `ChildCareSupport/frontend` |
| **Considered Scheduling** | 3000 | React + Vite | `ConsideredScheduling/frontend` |
| **Outcome Equity Insights** | 5000 | Flask | `OutcomeEquity` |
| **Platform Backend** | 5000 | Node.js + Express | `platform/backend` |

**Note:** Outcome Equity (Flask) and Platform Backend both use port 5000. Start only one at a time, or modify the port in one of them.

## How to Run Everything

### Option 1: Run All Services (One Terminal Per Service)

Open multiple terminals and run these commands:

**Terminal 1 - Platform Backend:**
```bash
cd d:\Projects\EmpowHer\platform\backend
npm run dev
```

**Terminal 2 - Platform Frontend:**
```bash
cd d:\Projects\EmpowHer\platform\frontend
npm run dev
```

**Terminal 3 - RampUp (Return-to-Work Support):**
```bash
cd d:\Projects\EmpowHer\RampUp\frontend
npm run dev
```

**Terminal 4 - ChildCareSupport:**
```bash
cd d:\Projects\EmpowHer\ChildCareSupport\frontend
npm run dev
```

**Terminal 5 - ConsideredScheduling:**
```bash
cd d:\Projects\EmpowHer\ConsideredScheduling\frontend
npm run dev
```

**Terminal 6 - OutcomeEquity (Optional - Flask):**
```bash
cd d:\Projects\EmpowHer\OutcomeEquity
python app.py
```

### Option 2: Run Only Platform (Without Individual Features)

If you only want to test the platform login/dashboard without the actual features:

```bash
# Terminal 1
cd d:\Projects\EmpowHer\platform\backend
npm run dev

# Terminal 2
cd d:\Projects\EmpowHer\platform\frontend
npm run dev
```

Then open: `http://localhost:5174`

## Access Points

- **Platform Hub:** http://localhost:5174
- **RampUp:** http://localhost:5175
- **ChildCareSupport:** http://localhost:5176
- **ConsideredScheduling:** http://localhost:3000
- **OutcomeEquity:** http://localhost:5000

## Login Credentials

Use any of these to login:
- **anushka@example.com** - Employee
- **john@example.com** - Manager
- **abhay@example.com** - Employee

All passwords: Any (not required in demo mode)

## Feature Navigation Flow

1. Open http://localhost:5174
2. Login with any demo credential
3. You'll see the Dashboard with 4 feature cards
4. Click any card to open that feature in a new tab
5. Each feature opens on its respective port

## Troubleshooting

**Port Already in Use:**
If a port is already in use, you can change the port in the respective vite.config.js file:
```javascript
server: {
  port: 5177, // Change to desired port
}
```

**Feature Not Loading:**
Make sure all required services are running. Check the terminal where the service should be running to see if there are any errors.

**Backend Connection Error:**
Ensure the Platform Backend (port 5000) is running and CORS is enabled (which it is in the current setup).

## Architecture

```
EmpowHer Platform
├── Central Hub (Platform)
│   ├── Frontend: Port 5174
│   └── Backend: Port 5000
├── Feature 1: Return-to-Work Support (Port 5175)
├── Feature 2: Child Care Support (Port 5176)
├── Feature 3: Considered Scheduling (Port 3000)
└── Feature 4: Outcome Equity Insights (Port 5000 - Flask)
```

Each feature is independently deployable and can be accessed directly via its own URL without going through the platform hub.
