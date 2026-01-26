# AI-Based Flexible Scheduling & Wellbeing-Aware Calendar

A privacy-preserving scheduling system that helps women professionals manage work schedules while accounting for energy levels, caregiving responsibilities, and personal constraints—without requiring medical disclosure or exposing personal reasons.

## 🎯 Core Features

1. **Energy-Aware Workload Planning** - Schedule tasks based on energy suitability, not just time availability
2. **Bio-Silent Mode** - Automatically limit meetings and suggest async participation on difficult days
3. **Caregiving Shock Absorber** - AI reorders tasks and redistributes workload when sudden constraints occur

## 🏗️ Architecture

```
├── backend/          # Node.js + Express API server
├── frontend/         # React + TypeScript + Tailwind UI
├── ai/               # AI prompt templates and logic
└── shared/           # Shared TypeScript types
```

## 🚀 Quick Start

1. Install dependencies:
```bash
npm run install:all
```

2. Set up environment variables:
- Copy `backend/.env.example` to `backend/.env`
- Copy `frontend/.env.example` to `frontend/.env`
- Add your AI API keys (OpenAI, Gemini, or Claude)

3. Start development servers:
```bash
npm run dev
```

4. Access the application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 🔒 Privacy & Ethics

- No medical data is stored
- Energy preferences are abstract labels only
- All AI suggestions are advisory, never enforced
- User maintains full control over all decisions
- Team sees only availability, never personal reasons

## 👥 User Roles

- **Employee**: Full access to scheduling and optimization
- **Manager/Team Lead**: Visibility-only access to team availability
- **HR/Admin**: Administrative access (not implemented in this feature)

## 📋 Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, FullCalendar
- **Backend**: Node.js, Express, PostgreSQL, Redis
- **AI**: OpenAI/Gemini/Claude API (prompt-based)
- **Auth**: JWT

## 🎬 Demo Scenarios

Includes sample data for:
- IT Professional scenario
- Education (Teacher) scenario
