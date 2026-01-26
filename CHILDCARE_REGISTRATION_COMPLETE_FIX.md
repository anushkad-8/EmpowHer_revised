# 🔧 Complete ChildCareSupport Registration Fix

## STEP 1: Kill All Running Services

```powershell
taskkill /F /IM node.exe 2>$null
```

Wait 3 seconds for ports to free up.

---

## STEP 2: Verify Configuration Files

### Check Backend .env (should be PORT=5180)
```powershell
cat d:\Projects\EmpowHer\ChildCareSupport\backend\.env | Select-String "PORT"
```

**Expected output:** `PORT=5180`

### Check Frontend vite.config.js (should have proxy to localhost:5180)
```powershell
cat d:\Projects\EmpowHer\ChildCareSupport\frontend\vite.config.js | Select-String "5180"
```

**Expected output:** Should show `http://localhost:5180`

---

## STEP 3: Start Backend (Terminal 1)

```powershell
cd d:\Projects\EmpowHer\ChildCareSupport\backend
npm run dev
```

**Wait for this output:**
```
🚀 Server running on port 5180
📊 Database: 📦 In-Memory DB
📍 Health Check: http://localhost:5180/health
📍 Test Endpoint: http://localhost:5180/api/test
📍 Status Endpoint: http://localhost:5180/api/status

⚠️  MongoDB connection failed: connect ECONNREFUSED ::1:27017
📦 Using in-memory database fallback for this session
💡 Data will NOT persist after restart
Current in-memory DB status: { initialized: true, users: 0, usingMongoDB: false }
```

✅ **If you see port 5180, you're good!** (NOT 5176)

---

## STEP 4: Test Backend is Working

Open a new terminal (keep backend running):

```powershell
curl http://localhost:5180/api/test
```

**Expected response:**
```json
{
  "status": "OK",
  "message": "Backend is reachable",
  "timestamp": "2026-01-26T...",
  "database": {
    "usingMongoDB": false,
    "inMemoryUsersCount": 0
  }
}
```

✅ If you see this, the backend is working!

---

## STEP 5: Start Frontend (Terminal 2)

In a **new terminal**:

```powershell
cd d:\Projects\EmpowHer\ChildCareSupport\frontend
npm run dev
```

**Wait for this output:**
```
VITE v... running at:
Local: http://localhost:5176/
```

✅ Frontend should be on **port 5176** (not 5180)

---

## STEP 6: Test the App

1. Open browser: `http://localhost:5176`
2. You should see login page (or sign up page)
3. Click on "Sign up" link

---

## STEP 7: Fill Registration Form

Fill with test data:
- **Full Name:** TestUser
- **Email:** test@example.com
- **Password:** password123
- **Organization:** TestOrg
- **Location:** Click "Use Current Location" or Search for a location
- Click **"Create Account"**

---

## STEP 8: Monitor Backend Terminal

When you click "Create Account", **watch the backend terminal** for logs:

You should see something like:

```
📝 Registration request received
Request body: {
  "name": "TestUser",
  "email": "test@example.com",
  ...
}
✅ All validations passed
🔐 Hashing password...
✅ Password hashed successfully
📦 Using in-memory database for user creation
Creating in-memory user with data: { name: 'TestUser', email: 'test@example.com' }
User object created: { id: '...', email: 'test@example.com' }
Current users in memory before push: 0
User pushed to array. Total users now: 1
🔑 Creating JWT token...
✅ JWT token created successfully
✅ Registration successful! Sending response...
```

---

## STEP 9: Check Browser Console

Press **F12** to open DevTools, go to **Console** tab:

You should see:
```javascript
Submitting registration data: {...}
```

Then after 1-2 seconds:
```javascript
✅ Registration successful! Redirecting to dashboard...
```

---

## IF IT STILL SHOWS 500 ERROR

Follow this troubleshooting:

### Check 1: Is backend on port 5180?
```powershell
netstat -ano | findstr ":5180"
```
Should show a process listening. If not, backend didn't start properly.

### Check 2: Do the configuration files have correct ports?
```powershell
# Backend .env should have PORT=5180
cat d:\Projects\EmpowHer\ChildCareSupport\backend\.env

# Frontend vite.config.js should have target: 'http://localhost:5180'
cat d:\Projects\EmpowHer\ChildCareSupport\frontend\vite.config.js
```

### Check 3: Clear Browser Cache
```powershell
# Or manually:
# Ctrl+Shift+Delete in browser
# Select "Cookies and other site data"
# Select "All time"
# Click "Clear data"
```

Then refresh: `Ctrl+F5`

### Check 4: Look at Network Tab in Browser DevTools
1. Open DevTools (F12)
2. Go to **Network** tab
3. Click "Create Account"
4. Look for request to `/api/auth/register`
5. Click on it
6. Check **Response** tab - what does it say?

---

## Full Port Setup (Correct Configuration)

| Service | Port | Status |
|---------|------|--------|
| ChildCareSupport Frontend | 5176 | ✅ Vite dev server |
| ChildCareSupport Backend | 5180 | ✅ Express server |
| Vite Proxy | /api → 5180 | ✅ Routes requests to backend |

---

## Common Issues & Solutions

### Issue: Still getting port 5176 in logs
**Solution:** You didn't restart the backend after changing .env
- Press Ctrl+C in backend terminal
- Run `npm run dev` again
- Should now show port 5180

### Issue: Vite proxy still pointing to 5176
**Solution:** Browser cached old config
- Clear browser cache (Ctrl+Shift+Delete)
- Hard refresh frontend (Ctrl+F5)
- Restart frontend (`npm run dev`)

### Issue: Backend crashes on registration
**Solution:** Check backend terminal for the exact error message
- Copy the full error message
- Check that `global.inMemoryDB` is initialized
- Verify bcryptjs is installed: `npm list bcryptjs`

### Issue: Network request shows 404
**Solution:** Vite proxy isn't working
- Check that frontend restarted after changing vite.config.js
- Try accessing http://localhost:5180/api/test directly
- If that works, issue is with frontend vite proxy

---

## SUCCESS CRITERIA

✅ Backend logs show "Server running on port 5180"
✅ Frontend loads at http://localhost:5176
✅ Can fill registration form without validation errors
✅ Backend terminal shows detailed logs when submitting
✅ See "Registration successful!" message
✅ Redirected to dashboard
✅ Can logout and login with new account

---

## NEXT: If Registration Works

1. Create a few test accounts:
   - user1@test.com / password123
   - user2@test.com / password123

2. Test login/logout flow

3. Test other features (if implemented)

---

**Follow these steps exactly and let me know what logs you see!** 🚀
