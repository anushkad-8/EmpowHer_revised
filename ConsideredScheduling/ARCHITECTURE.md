# System Architecture

## Overview

The AI-Based Flexible Scheduling system is built as a full-stack application with clear separation between frontend, backend, and AI layers.

## Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS
- **Calendar**: FullCalendar
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Build Tool**: Vite

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL
- **Cache**: Redis (optional)
- **Authentication**: JWT

### AI Layer
- **Provider**: OpenAI GPT-4 (configurable: Gemini, Claude)
- **Approach**: Prompt-based reasoning
- **No ML Training**: All logic is prompt-driven

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React)                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│  │ Dashboard│  │ Calendar │  │ Settings │              │
│  └──────────┘  └──────────┘  └──────────┘              │
│         │            │              │                    │
│         └────────────┴──────────────┘                   │
│                    │                                     │
│              ┌─────▼─────┐                              │
│              │ API Client │                              │
│              └─────┬─────┘                              │
└────────────────────┼────────────────────────────────────┘
                     │ HTTP/REST
┌────────────────────▼────────────────────────────────────┐
│              Backend (Express)                           │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐       │
│  │ Auth Routes│  │ Task Routes │  │ AI Routes  │       │
│  └────────────┘  └────────────┘  └────────────┘       │
│         │              │              │                │
│         └──────────────┴──────────────┘                │
│                    │                                     │
│         ┌──────────▼──────────┐                         │
│         │  Business Logic     │                         │
│         │  - Schedule Mgmt    │                         │
│         │  - Constraint Mgmt  │                         │
│         └──────────┬──────────┘                         │
│                    │                                     │
│         ┌──────────▼──────────┐                         │
│         │   AI Optimizer      │                         │
│         │   - Prompt Builder   │                         │
│         │   - Response Parser  │                         │
│         └──────────┬──────────┘                         │
│                    │                                     │
│         ┌──────────▼──────────┐                         │
│         │   AI Client         │                         │
│         │   (OpenAI/Gemini)   │                         │
│         └─────────────────────┘                         │
│                    │                                     │
└────────────────────┼────────────────────────────────────┘
                     │
         ┌───────────┴───────────┐
         │                       │
┌────────▼────────┐    ┌─────────▼─────────┐
│   PostgreSQL    │    │      Redis        │
│   (Primary DB)  │    │   (Cache/Optional)│
└─────────────────┘    └───────────────────┘
```

## Data Models

### User
```typescript
{
  id: UUID
  email: string
  name: string
  role: 'employee' | 'manager' | 'hr_admin'
  passwordHash: string
}
```

### Task
```typescript
{
  id: UUID
  userId: UUID
  title: string
  priority: 'critical' | 'high' | 'medium' | 'low'
  type: 'deep_work' | 'meeting' | 'async' | 'admin' | 'creative'
  estimatedDuration: number (minutes)
  deadline?: Date
  isFlexible: boolean
  dependencies: UUID[]
}
```

### Schedule
```typescript
{
  id: UUID
  userId: UUID
  weekStart: Date
  weekEnd: Date
  status: 'draft' | 'optimized' | 'approved' | 'active'
  slots: ScheduleSlot[]
  aiOptimizedAt?: Date
  aiOptimizationReason?: string
}
```

### Constraint
```typescript
{
  id: UUID
  userId: UUID
  type: 'caregiving' | 'personal' | 'medical' | 'other'
  startTime: Date
  endTime: Date
  description?: string
  isRecurring: boolean
}
```

### EnergyPreference
```typescript
{
  id: UUID
  userId: UUID
  dayOfWeek: number (0-6)
  timeSlot: string (e.g., "09:00-12:00")
  preferredEnergyLevel: 'high' | 'medium' | 'low' | 'variable'
  label?: string
}
```

## API Design

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Sign in
- `GET /api/auth/me` - Get current user

### Schedules
- `GET /api/schedules` - List user schedules
- `GET /api/schedules/:id` - Get schedule details
- `POST /api/schedules` - Create schedule
- `PATCH /api/schedules/:id/status` - Update status
- `GET /api/schedules/team/availability` - Team availability (manager)

### Tasks
- `GET /api/tasks` - List tasks
- `GET /api/tasks/:id` - Get task
- `POST /api/tasks` - Create task
- `PATCH /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### Constraints
- `GET /api/constraints` - List constraints
- `POST /api/constraints` - Create constraint
- `PATCH /api/constraints/:id` - Update constraint
- `DELETE /api/constraints/:id` - Delete constraint

### Energy Preferences
- `GET /api/energy-preferences` - List preferences
- `POST /api/energy-preferences` - Create preference
- `DELETE /api/energy-preferences/:id` - Delete preference

### AI Optimization
- `POST /api/ai/optimize` - Request optimization
- `POST /api/ai/apply-suggestion` - Apply suggestion
- `GET /api/ai/suggestions/:scheduleId` - Get suggestions

## AI Optimization Flow

```
1. User clicks "Optimize My Week"
   ↓
2. Frontend sends POST /api/ai/optimize
   ↓
3. Backend collects:
   - User tasks
   - Constraints
   - Energy preferences
   ↓
4. AI Optimizer builds context
   ↓
5. Selects prompt template:
   - Weekly Optimization (default)
   - Bio-Silent Mode (if constraints detected)
   - Caregiving Shock (if sudden constraints)
   ↓
6. Calls AI API with prompt
   ↓
7. Parses JSON response
   ↓
8. Saves suggestion to database
   ↓
9. Returns to frontend
   ↓
10. User reviews in overlay
   ↓
11. User accepts/edits/rejects
   ↓
12. If accepted: Apply to schedule
```

## Security Architecture

### Authentication Flow
1. User registers/logs in
2. Backend validates credentials
3. JWT token generated
4. Token stored in localStorage (frontend)
5. Token sent in Authorization header
6. Middleware validates on each request

### Data Protection
- Passwords hashed with bcrypt (10 rounds)
- JWT tokens expire after 7 days
- SQL injection prevention (parameterized queries)
- CORS configured for frontend origin
- Environment variables for secrets

### Privacy Protection
- No medical data stored
- Energy preferences are abstract only
- Constraints don't expose personal reasons
- Team sees only availability
- All AI reasoning is outcome-focused

## Scalability Considerations

### Database
- Indexed queries (user_id, time ranges)
- Connection pooling
- Prepared statements

### Caching
- Redis for AI state (optional)
- Can cache schedule calculations
- Can cache team availability

### API
- Stateless design
- Horizontal scaling possible
- Rate limiting ready (not implemented)

### Frontend
- Code splitting (Vite)
- Lazy loading ready
- Optimized bundle size

## Deployment Architecture

### Development
- Frontend: Vite dev server (port 3000)
- Backend: tsx watch (port 5000)
- Database: Local PostgreSQL
- Redis: Optional

### Production
- Frontend: Static build (nginx/CDN)
- Backend: Node.js process (PM2/systemd)
- Database: Managed PostgreSQL
- Redis: Managed Redis (optional)
- Load Balancer: For multiple backend instances

## Monitoring & Logging

### Recommended Additions
- Error tracking (Sentry)
- Performance monitoring (New Relic)
- Log aggregation (ELK stack)
- Health check endpoints
- Metrics collection (Prometheus)

## Future Enhancements

1. **Real-time Updates**: WebSocket for live schedule changes
2. **Calendar Integration**: Google Calendar, Outlook sync
3. **Team Collaboration**: Shared schedules, team optimization
4. **Analytics**: Schedule effectiveness metrics
5. **Mobile App**: React Native version
6. **Advanced AI**: Fine-tuned models for specific industries
