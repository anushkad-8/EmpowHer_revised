# TIAA Ramp-Up Journey - Architecture Documentation

## System Overview

This is a **phase-based, state-driven journey system** for supporting women professionals through career transitions. The system is **NOT** a static form or checklist—it's a living, adaptive, AI-powered journey.

## Core Architecture Principles

1. **Phase-Based State Management**: Employee exists in ONE phase at a time
2. **Multi-Screen Flow**: Not a single scroll page—guided journey with navigation
3. **Real-Time Updates**: State changes propagate immediately
4. **AI-Powered Personalization**: Plans adapt based on user signals
5. **Enterprise-Grade Design**: Sober, professional, calm visual language

## Phase System

### Phases
- `PRE_LEAVE`: Preparing for leave with smooth transition
- `ON_LEAVE`: Employee is on leave
- `RETURN`: Welcome back and initial orientation
- `RAMP_UP`: Gradual workload scaling
- `STABILIZED`: Employee has found their rhythm

### Phase Transitions
- Phases transition based on user actions and time
- Each phase has specific screens/steps
- UI, AI, and backend behavior change based on phase

## Frontend Architecture

### Components Structure
```
src/
├── constants/
│   └── phases.js          # Phase definitions
├── components/
│   ├── journey/
│   │   ├── JourneyMap.jsx      # Progress visualization
│   │   ├── PhaseScreen.jsx    # Phase-specific screens
│   │   └── ScreenNavigator.jsx # Screen navigation
│   └── rampup/            # Feature components
├── hooks/
│   ├── usePhase.js        # Phase state management
│   └── useRampUpPlan.js   # Plan data management
├── services/
│   ├── phaseApi.js        # Phase API calls
│   ├── aiService.js       # AI service calls
│   └── rampUpApi.js       # Plan API calls
└── pages/
    └── RampUpJourney.jsx  # Main journey page
```

### State Management Flow
1. `usePhase` hook manages current phase and screen
2. `useRampUpPlan` hook manages plan data
3. Phase changes trigger AI plan generation
4. Real-time polling keeps state synchronized

## Backend Architecture

### API Endpoints

#### Phase Management
- `GET /api/phase/:userId` - Get current phase
- `PUT /api/phase/:userId` - Update phase
- `GET /api/phase/:userId/history` - Get phase history

#### Plan Management
- `GET /api/rampup/plan/:userId` - Get plan
- `POST /api/rampup/plan` - Create plan
- `PUT /api/rampup/plan/:userId` - Update plan

#### AI Services
- `POST /api/ai/generate-ramp-down` - Generate pre-leave plan
- `POST /api/ai/generate-ramp-up` - Generate ramp-up plan
- `POST /api/ai/generate-team-summary` - Generate team summary
- `POST /api/ai/generate-expectations` - Generate expectation suggestions
- `POST /api/ai/adapt-plan` - Adapt existing plan

### Database Schema

#### EmployeePhase Collection
```javascript
{
  userId: String (unique, indexed),
  phase: String (enum),
  currentScreen: Number,
  phaseHistory: Array,
  metadata: Object,
  lastUpdated: Date
}
```

#### RampUpPlan Collection
```javascript
{
  userId: String (unique, indexed),
  phase: String,
  preLeavePlan: Object,
  postReturnPlan: Object,
  readinessData: Object,
  feeling: String,
  aiGenerated: Boolean,
  aiGenerationContext: Object
}
```

## AI Integration

### AI Service Architecture
- **Prompt-Driven**: Uses structured prompts for plan generation
- **Context-Aware**: Adapts based on user role, projects, feeling, leave duration
- **Schema-Compliant**: Returns data matching frontend schema exactly

### AI Generation Triggers
1. Phase transition to `PRE_LEAVE` → Generate ramp-down plan
2. Phase transition to `RETURN` → Generate ramp-up plan
3. User feeling change → Adapt existing plan
4. User signals → Adjust expectations

## Real-Time Updates

### Implementation
- **Polling**: Frontend polls phase endpoint every 5 seconds
- **Future**: Can be upgraded to WebSocket for true real-time

### Update Flow
1. User action triggers phase/plan update
2. Backend saves to MongoDB
3. Frontend polling detects change
4. UI updates immediately

## Data Contract

### Critical Rule
**Frontend schema is the SOURCE OF TRUTH**

Backend must:
- Return EXACTLY the same shape
- Never add extra fields
- Never rename keys
- Never infer metrics

## Enterprise Design System

### Color Palette
- Primary: Sober purple tones (#5d52ff)
- Background: Calm gray (#f8f9fa)
- Text: Professional grays
- No bright colors, no urgency indicators

### Typography
- System fonts for professional feel
- Clear hierarchy
- Generous line-height for readability

### Interactions
- Smooth transitions (300ms)
- No jarring animations
- Calm, supportive micro-interactions

## Development Setup

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend
```bash
cd backend
npm install
# Set MONGODB_URI in .env
npm start
```

### Environment Variables
```env
# Backend
PORT=3001
MONGODB_URI=mongodb://localhost:27017/tiaa

# Frontend
VITE_API_BASE_URL=http://localhost:3001/api
```

## Testing the System

1. **Phase Transitions**: Navigate through phases using JourneyMap
2. **Screen Navigation**: Use Back/Continue buttons
3. **AI Generation**: Trigger plan generation by changing phase
4. **Real-Time Updates**: Open in multiple tabs to see sync
5. **Data Persistence**: Save and reload to verify persistence

## Future Enhancements

1. **WebSocket Integration**: True real-time updates
2. **Actual AI API**: Connect to OpenAI/Claude/Gemini
3. **Manager View**: Separate view for managers
4. **Analytics**: Track journey completion (non-evaluative)
5. **Notifications**: Gentle reminders (opt-in)
