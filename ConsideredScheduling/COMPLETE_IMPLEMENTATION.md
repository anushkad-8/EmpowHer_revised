# AI-Based Flexible Scheduling & Wellbeing-Aware Calendar

## ✨ Feature Overview

An intelligent scheduling system that helps women professionals manage work schedules while respecting:
- **Fluctuating energy levels** - Schedule based on personal energy, not just time
- **Caregiving responsibilities** - Handle sudden constraints gracefully
- **Personal privacy** - No medical data required or stored

### Three Core Ideas

1. **🧠 Energy-Aware Workload Planning**
   - Schedule critical tasks during high-energy windows
   - Defer routine tasks to low-energy times
   - Energy is a preference, not health data

2. **🤐 Bio-Silent Mode**
   - Silently limit meetings on difficult days
   - Team sees only "Limited availability"
   - No personal reason exposed

3. **🎯 Caregiving Shock Absorber**
   - AI reorders tasks when constraints arise
   - Preserves deadlines where possible
   - Outcome-focused messaging

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB Atlas account
- Google Gemini API key (free tier available)

### Setup

```bash
# Install dependencies
npm install

# Configure environment
# Edit backend/.env with your credentials:
# - MONGODB_URL
# - GEMINI_API_KEY
# - JWT_SECRET

# Start development servers
npm run dev
```

Frontend: http://localhost:3000  
Backend: http://localhost:5000

---

## 📋 Creating Tasks

### Via UI (Easiest)
1. Click **"Tasks"** in navigation
2. Click **"Add Task"** button
3. Fill in:
   - **Title** (required)
   - **Description** (optional)
   - **Priority**: Low → Critical
   - **Type**: Deep Work, Meeting, Async, Admin, Creative
   - **Duration**: Hours needed
   - **Deadline**: (optional)
   - **Flexible**: Can it be rescheduled?
4. Click **"Create Task"**

### Via Demo Data (Populate Sample Tasks)

```bash
cd backend
tsx src/db/seedDemo.ts
```

This creates:
- **8 sample tasks** (IT professional scenario)
- **3 energy preferences**
- **1 caregiving constraint**
- **Demo user**: demo@example.com

---

## 📅 Using the Features

### 1. Energy Preferences (Settings Page)
Tell the AI about your energy patterns:
- **Day of Week**: Mon-Sun
- **Time Slot**: Morning, Afternoon, Evening
- **Preferred Energy**: High, Medium, Low

**Example**: "I'm most alert 9-11 AM, medium energy 1-3 PM, tired after 4 PM"

### 2. Constraints (Settings Page)
Add recurring or one-time blocks:
- **Type**: Caregiving, Personal, Medical, Meeting
- **Time**: When you're unavailable
- **Recurring**: Daily/Weekly/None

### 3. AI Optimization (Dashboard → "Optimize My Week")
Once you have tasks + energy prefs:
1. Click **"Optimize My Week"**
2. AI analyzes and suggests schedule
3. Review changes in modal
4. **Accept** → Applied to calendar
5. **Edit** → Adjust manually
6. **Reject** → Discard suggestions

---

## 🗂️ Project Structure

```
TIAA/Feature3/
├── backend/
│   ├── src/
│   │   ├── db/
│   │   │   ├── init.ts           # MongoDB setup
│   │   │   ├── mongodb.ts        # Connection
│   │   │   └── seedDemo.ts       # ⭐ Demo data
│   │   ├── routes/
│   │   │   ├── task.routes.ts    # Task CRUD
│   │   │   ├── schedule.routes.ts
│   │   │   ├── ai.routes.ts
│   │   │   └── ...
│   │   ├── services/
│   │   │   └── ai/
│   │   │       ├── aiClient.ts   # Gemini API
│   │   │       └── optimizer.ts  # Scheduling logic
│   │   └── index.ts              # Express server
│   ├── .env                       # Config
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Tasks.tsx         # ⭐ New page
│   │   │   ├── CalendarView.tsx
│   │   │   └── Settings.tsx
│   │   ├── components/
│   │   │   ├── AISuggestionsOverlay.tsx
│   │   │   └── Layout.tsx
│   │   ├── services/
│   │   │   └── api.ts            # Axios client
│   │   └── App.tsx               # Router
│   ├── .env
│   └── package.json
│
└── shared/
    └── types/
        └── index.ts              # TypeScript types
```

---

## 🔌 API Endpoints

### Tasks
```
POST   /api/tasks                 # Create task
GET    /api/tasks                 # List user's tasks
GET    /api/tasks/:id             # Get task details
PATCH  /api/tasks/:id             # Update task
DELETE /api/tasks/:id             # Delete task
```

### AI Optimization
```
POST   /api/ai/optimize           # Generate optimization
POST   /api/ai/apply-suggestion   # Save optimization
GET    /api/ai/suggestions        # Get saved suggestions
```

### Energy Preferences
```
POST   /api/energy                # Create preference
GET    /api/energy                # List preferences
PATCH  /api/energy/:id            # Update
DELETE /api/energy/:id            # Delete
```

### Constraints
```
POST   /api/constraints           # Create constraint
GET    /api/constraints           # List constraints
PATCH  /api/constraints/:id       # Update
DELETE /api/constraints/:id       # Delete
```

---

## 📊 Data Models

### Task
```typescript
{
  id: string;
  userId: string;                    // User reference
  title: string;                     // "Review Q1 roadmap"
  description?: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  type: 'deep_work' | 'meeting' | 'async' | 'admin' | 'creative';
  estimatedDuration: number;         // Hours
  deadline?: Date;
  isFlexible: boolean;              // Can be rescheduled?
  dependencies?: string[];          // Task IDs
  createdAt: Date;
  updatedAt: Date;
}
```

### Energy Preference
```typescript
{
  id: string;
  userId: string;
  dayOfWeek: 0-6;                   // Mon-Sun
  timeSlot: 'morning' | 'afternoon' | 'evening';
  preferredEnergyLevel: 'high' | 'medium' | 'low';
  createdAt: Date;
}
```

### Constraint
```typescript
{
  id: string;
  userId: string;
  type: 'caregiving' | 'personal' | 'medical' | 'meeting';
  title: string;
  startTime: Date;
  endTime: Date;
  isRecurring: boolean;
  recurringDays?: number[];         // 0-6 for weekly
  createdAt: Date;
}
```

---

## 🤖 AI Optimization Logic

The system uses Gemini API to:

1. **Parse** user tasks, energy levels, constraints
2. **Score** each task for suitability to time blocks
3. **Reorder** tasks to maximize energy alignment
4. **Create** buffer/recovery time
5. **Generate** human-readable reasoning

### Sample Output
```json
{
  "reasoning": "High-priority tasks moved to morning (9-11 AM) when you're most alert. Async work deferred to afternoon.",
  "changes": [
    {
      "action": "schedule",
      "taskId": "task-123",
      "newTime": "2025-01-23T09:00:00Z",
      "reasoning": "Critical task scheduled during high-energy window"
    }
  ],
  "confidence": 0.85
}
```

---

## 🔐 Privacy & Data

### What's NOT Stored
- Medical conditions
- Personal health data
- Biometric information
- Caregiving relationship details
- Detailed constraint reasons

### What IS Stored (Minimal)
- Task title & deadline
- Energy preference labels (high/medium/low)
- Constraint type (not reason)
- Availability windows (not why)

### Team Visibility
- Team calendar shows: "Available" / "Limited availability"
- No personal data exposed
- Only task names visible (optional)

---

## 🧪 Demo Scenario: IT Professional

```bash
# Seed demo data
tsx backend/src/db/seedDemo.ts

# Login with
Email: demo@example.com
Password: (setup during signup)
```

### Tasks Created
1. ✅ Review Q1 Product Roadmap (Critical, Deep Work, 3h)
2. 👥 Team Standup (High, Meeting, 30m)
3. 👀 Code Review (High, Deep Work, 2h)
4. 💬 Respond to Slack (Medium, Async, 1h)
5. 📝 Update Documentation (Medium, Admin, 1.5h)
6. 🎨 Design Brainstorm (Medium, Creative, 1.5h)
7. 🐛 Fix Critical Bug (Critical, Deep Work, 2.5h)
8. 📧 Email Management (Low, Admin, 45m)

### Energy Pattern
- **Morning (9-11 AM)**: High energy
- **Afternoon (1-3 PM)**: Medium energy
- **Evening (4-6 PM)**: Low energy

### Constraint
- Pickup from school at 3 PM daily (Mon-Fri)

### AI Optimization
- Deep work + critical tasks → 9-11 AM
- Code review + brainstorm → 1-3 PM
- Async + email → 4-6 PM (flexible)
- Respects 3 PM constraint

---

## ⚙️ Configuration

### backend/.env
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your-secret-key-here

MONGODB_URL=mongodb+srv://user:pass@cluster.mongodb.net/db?retryWrites=true&w=majority
DB_NAME=ai_scheduling

GEMINI_API_KEY=your-key-here
GEMINI_MODEL=gemini-2.5-flash
DEFAULT_AI_PROVIDER=gemini
```

### frontend/.env
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🔧 Common Issues

### Tasks Not Appearing
1. Check if you added any tasks (Tasks page)
2. Refresh page (Cmd/Ctrl + Shift + R)
3. Check browser console for errors

### AI Optimization Fails
1. Verify Gemini API key is valid
2. Check API is enabled in Google Cloud
3. Ensure you have tasks + energy preferences set
4. Check backend logs for errors

### Can't Create Tasks
1. Verify you're logged in
2. Check JWT token in localStorage
3. Verify backend is running (port 5000)
4. Check CORS settings if cross-origin

---

## 📚 Next Steps

### Phase 2 Features (Future)
- 📱 Calendar drag-and-drop
- 🔄 Team calendar sync (Google Calendar, Outlook)
- 📊 Analytics & insights
- 🔔 Smart notifications
- 🌍 Multi-language support

### Building For Production
1. Use PostgreSQL instead of MongoDB
2. Add authentication refresh tokens
3. Implement rate limiting
4. Setup error tracking (Sentry)
5. Add observability (logs, metrics)

---

## 🤝 Contributing

### To Add New Features
1. Create task on Tasks page
2. Write backend route
3. Add frontend component
4. Test with demo data
5. Document in README

### Code Style
- TypeScript strict mode enabled
- Tailwind CSS for styling
- Component-based architecture
- Async/await patterns

---

## 📝 License

MIT - Feel free to use and modify

---

## 🙋 Support

For issues:
1. Check error message
2. Review backend logs
3. Test with demo data
4. Verify .env configuration
5. Check browser console

**Built for the 2025 Hackathon** 🎉
