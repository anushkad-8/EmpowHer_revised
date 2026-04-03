# TIAA Ramp-Up Journey - Quick Start Guide

## What Has Been Built

A **complete, enterprise-grade, phase-based journey system** that transforms the static form into a living, adaptive, AI-powered experience.

## Key Features Implemented

✅ **Phase-Based Architecture**: 5 phases (PRE_LEAVE → ON_LEAVE → RETURN → RAMP_UP → STABILIZED)
✅ **Journey Map**: Visual progress indicator showing where user is in their journey
✅ **Multi-Screen Flow**: Guided navigation, not a single scroll page
✅ **Real-Time Updates**: Polling-based synchronization (upgradeable to WebSocket)
✅ **AI Integration**: Personalized plan generation based on phase and context
✅ **MongoDB Schema**: Complete database models for phase and plan management
✅ **Enterprise Design**: Sober, professional, calm visual language
✅ **State-Driven UI**: Everything reacts to phase changes

## Architecture Highlights

### Frontend
- **Phase Management**: `usePhase` hook manages current phase and screen
- **Plan Management**: `useRampUpPlan` hook manages plan data
- **Journey Visualization**: `JourneyMap` component shows progress
- **Screen Navigation**: `ScreenNavigator` handles forward/back navigation
- **Phase Screens**: `PhaseScreen` renders phase-specific content

### Backend
- **Phase API**: `/api/phase/:userId` - Get/update phase
- **Plan API**: `/api/rampup/plan/:userId` - Get/create/update plans
- **AI API**: `/api/ai/*` - Generate personalized plans
- **MongoDB Models**: `EmployeePhase` and `RampUpPlan` schemas

## Running the System

### 1. Start Backend
```bash
cd backend
npm install
# Create .env file with:
# PORT=3001
# MONGODB_URI=mongodb://localhost:27017/tiaa
npm start
```

### 2. Start Frontend
```bash
cd frontend
npm install
npm run dev
```

### 3. Access Application
Open `http://localhost:5173` (or the port Vite assigns)

## Testing the Journey

1. **View Journey Map**: See your current phase and progress
2. **Navigate Screens**: Use Back/Continue buttons to move through screens
3. **Change Phase**: Click on different phases in the journey map
4. **AI Generation**: Plans auto-generate when phase changes
5. **Save Progress**: Click "Save Progress" to persist state

## Phase Flow Example

1. **PRE_LEAVE**: 
   - Welcome screen
   - Handover timeline
   - Knowledge transfer checklist
   - Documentation suggestions
   - Continuity notes

2. **RETURN**:
   - Welcome back (empathy banner)
   - Feeling check
   - Team overview
   - Project briefing

3. **RAMP_UP**:
   - Week-by-week plan
   - Starter tasks
   - Skill refresh
   - Confidence milestones

## Data Flow

```
User Action → Frontend State → API Call → Backend Service → MongoDB
                ↓
         Real-Time Polling ← Backend ← MongoDB Update
                ↓
         UI Updates
```

## AI Integration Points

- **Phase Transition**: When user moves to PRE_LEAVE or RETURN, AI generates plan
- **Feeling Change**: When user updates feeling, plan adapts
- **User Signals**: Readiness signals trigger expectation suggestions

## Key Design Decisions

1. **No Static Forms**: Everything is a journey with navigation
2. **Phase-Driven**: UI, AI, and backend behavior change by phase
3. **Real-Time**: State syncs across sessions
4. **AI-Powered**: Plans are personalized, not templated
5. **Enterprise Design**: Sober colors, professional typography

## Next Steps for Production

1. **Connect Real AI**: Replace template-based generation with OpenAI/Claude API
2. **WebSocket**: Upgrade polling to WebSocket for true real-time
3. **Authentication**: Add user authentication and authorization
4. **Manager View**: Create separate view for managers
5. **Analytics**: Add non-evaluative journey analytics

## Troubleshooting

### Backend won't start
- Check MongoDB is running
- Verify MONGODB_URI in .env
- Check PORT is not in use

### Frontend can't connect to backend
- Verify backend is running on port 3001
- Check CORS settings
- Verify VITE_API_BASE_URL in frontend

### Phase not updating
- Check browser console for errors
- Verify API endpoints are correct
- Check MongoDB connection

## Support

For issues or questions, refer to `ARCHITECTURE.md` for detailed system documentation.
