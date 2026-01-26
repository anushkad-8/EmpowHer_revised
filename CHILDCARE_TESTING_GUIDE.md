# ChildCareSupport Registration Fix - Testing Guide

## 🎯 Quick Start (Copy-Paste Ready)

### Step 1: Kill all existing Node processes
```powershell
taskkill /F /IM node.exe 2>$null
```

### Step 2: Terminal 1 - Start Backend
```powershell
cd d:\Projects\EmpowHer\ChildCareSupport\backend
npm run dev
```

**Wait for this message:**
```
🚀 Server running on port 5176
📊 Database: In-Memory DB (or MongoDB if available)
```

### Step 3: Terminal 2 - Start Frontend  
```powershell
cd d:\Projects\EmpowHer\ChildCareSupport\frontend
npm run dev
```

**Wait for this message:**
```
Local: http://localhost:5176
```

### Step 4: Open Browser
Open: `http://localhost:5176`

---

## 🧪 Test Connection Before Registration

### Method 1: PowerShell
```powershell
Invoke-WebRequest -Uri "http://localhost:5176/api/test" | ConvertTo-Json
```

**Expected Response:**
```json
{
  "status": "OK",
  "message": "Backend is reachable",
  "timestamp": "2026-01-26T..."
}
```

### Method 2: Browser Console (F12)
```javascript
fetch('/api/test').then(r => r.json()).then(console.log)
```

---

## ✅ Registration Test Steps

1. **Click ChildCareSupport Card** from main platform
2. **Click "Sign up"** button
3. **Fill Form:**
   - Name: `Test User`
   - Email: `test@example.com`
   - Password: `password123`
   - Organization: `Test Daycare`
   - Location: Click map to select (any location)
4. **Click "Create Account"**
5. **Watch Browser Console (F12):**
   - Should see: `Submitting registration data: {...}`
   - Look for response with user data and token
6. **Should redirect to Dashboard**

---

## 🔍 Debugging Checklist

### ✓ Is Backend Running?
```powershell
curl http://localhost:5176/api/status
# Should show database info
```

### ✓ Is Frontend Serving?
```powershell
curl http://localhost:5176
# Should return HTML page
```

### ✓ Can Frontend Reach Backend?
```powershell
curl http://localhost:5176/api/test
# Should show connection OK
```

### ✓ Network Tab in Browser (F12)
1. Open DevTools: Press `F12`
2. Go to "Network" tab
3. Fill and submit registration form
4. Look for request:
   - **Name:** `register` or `/api/auth/register`
   - **Type:** `fetch`
   - **Status:** `201` (success) or `400` (validation error)
   - **Response:** Click to see error details

### ✓ Console Tab in Browser (F12)
1. Open DevTools: Press `F12`
2. Go to "Console" tab
3. Submit registration form
4. Should see:
   ```
   Submitting registration data: {name: "...", email: "...", ...}
   ```
5. Should see response or error details

---

## 🚨 Common Issues & Quick Fixes

### Issue: "Port 5176 already in use"
```powershell
# Kill all Node processes
taskkill /F /IM node.exe

# List what's using the port (optional)
netstat -ano | findstr ":5176"
```

### Issue: "Cannot find module" when starting
```powershell
# Reinstall dependencies
cd d:\Projects\EmpowHer\ChildCareSupport\frontend
npm install

cd d:\Projects\EmpowHer\ChildCareSupport\backend  
npm install
```

### Issue: "Network Error" in browser
1. Check backend is running: `curl http://localhost:5176/api/test`
2. Check frontend config: Verify vite.config.js has proxy
3. Restart both servers and clear browser cache (Ctrl+Shift+Delete)

### Issue: "CORS Error" in browser console
1. Clear browser cache: `Ctrl+Shift+Delete` → Clear All
2. Kill backend: `Ctrl+C` in backend terminal
3. Restart backend: `npm run dev`
4. Refresh browser: `Ctrl+F5` (hard refresh)

### Issue: "Validation failed" error
Check form fields:
- ✓ Name: Any non-empty value
- ✓ Email: Must be `user@domain.com` format
- ✓ Password: Must be 6+ characters
- ✓ Organization: Any non-empty value  
- ✓ Location: Must select from map

---

## 📊 Expected Behavior Flow

```
User fills form
    ↓
Clicks "Create Account"
    ↓
Frontend logs: "Submitting registration data: {...}"
    ↓
Frontend calls: POST /api/auth/register
    ↓
Vite proxy intercepts: Routes to http://localhost:5176/api/auth/register
    ↓
Backend receives request
    ↓
Backend logs: "[timestamp] POST /api/auth/register - Status: 201"
    ↓
Backend returns: {user: {...}, token: "..."}
    ↓
Frontend receives response
    ↓
Frontend logs: "Registration successful!"
    ↓
Frontend stores token
    ↓
Frontend redirects to Dashboard
    ↓
✅ User logged in!
```

---

## 🎓 What Was Fixed

| Issue | Solution |
|-------|----------|
| API requests failing | Added vite proxy configuration |
| Frontend can't find backend | Using relative URLs with proxy |
| CORS errors | Enhanced CORS headers in backend |
| Unclear error messages | Added detailed console logging |
| Couldn't debug issues | Added error response logging |

---

## 📝 Files Modified

- ✅ `ChildCareSupport/frontend/vite.config.js` - Added proxy
- ✅ `ChildCareSupport/frontend/.env` - Set API URL to `/api`
- ✅ `ChildCareSupport/frontend/src/context/AuthContext.jsx` - Using axios baseURL
- ✅ `ChildCareSupport/backend/server.js` - Enhanced CORS
- ✅ `ChildCareSupport/backend/middleware/errorHandler.js` - Better logging
- ✅ `ChildCareSupport/backend/.env` - Port 5176 confirmed

---

## 🎯 Success Criteria

- [x] Backend starts without errors on port 5176
- [x] Frontend starts without errors on port 5176
- [x] Browser can access http://localhost:5176
- [x] Test endpoint returns success: `curl http://localhost:5176/api/test`
- [ ] Registration form fills without validation errors
- [ ] Can submit registration form
- [ ] See success message in browser console
- [ ] User created in database
- [ ] Redirected to dashboard
- [ ] Can logout and login again
- [ ] Account persists

---

## 📞 Getting Help

If registration still fails:

1. **Check browser console (F12) for exact error**
2. **Check Network tab to see response**
3. **Check backend terminal for error logs**
4. **Use debugging endpoints:**
   - `curl http://localhost:5176/api/test` - Connection test
   - `curl http://localhost:5176/api/status` - Database info
   - `curl http://localhost:5176/health` - Health check

---

## 💡 Tips for Debugging

1. **Always check browser console (F12) first** - It shows detailed errors
2. **Look at Network tab** - Shows actual HTTP requests/responses
3. **Check backend terminal** - Shows server-side errors
4. **Use test endpoints** - Verify connectivity before testing full flow
5. **Clear cache** - Old configs can cause issues (Ctrl+Shift+Delete)
6. **Restart everything** - Sometimes simplest solution (kill node, restart)

---

**Ready to test! Follow the Quick Start section above.** ✅
