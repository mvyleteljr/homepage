# Personal Homepage Implementation Plan

## Overview
A calm, minimal, organic personal homepage that lives entirely on your laptop. Features floating boxes with notes, reminders, weather, a daily ritual prompt, and an integrated AI agent for actionable recommendations.

---

## Tech Stack

### Backend
- **Rust** with Axum (or Actix-web)
- **PostgreSQL** for structured data
- **SQLx** for type-safe database queries
- **reqwest** for Claude API calls and weather API

### Frontend
- **React** with TypeScript
- **Framer Motion** for subtle animations
- **localStorage** for ephemeral UI state (pinned boxes, etc.)
- **Fetch API** to communicate with Rust backend

### Data Storage
- Local PostgreSQL database for notes, reminders, rituals, conversation history
- Local files (optional) for any raw data dumps
- Everything stays on your machine

---

## Architecture

```
┌─────────────────────────────────────┐
│   React Frontend (localhost:3000)   │
│   - Floating boxes (notes, weather) │
│   - Ritual prompt box                │
│   - Agent chat + recommendations     │
└──────────────┬──────────────────────┘
               │ HTTP/REST
┌──────────────▼──────────────────────┐
│   Rust Backend (localhost:8080)     │
│   - Serve static frontend            │
│   - API endpoints for CRUD           │
│   - Claude API integration           │
│   - Weather API integration          │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│   PostgreSQL (local)                │
│   - notes, reminders, rituals       │
│   - agent conversation history      │
│   - agent context/knowledge         │
└─────────────────────────────────────┘
```

---

## Database Schema

```sql
-- Notes
CREATE TABLE notes (
    id SERIAL PRIMARY KEY,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reminders
CREATE TABLE reminders (
    id SERIAL PRIMARY KEY,
    content TEXT NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Rituals (rotating prompts)
CREATE TABLE rituals (
    id SERIAL PRIMARY KEY,
    prompt TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ritual responses (user entries)
CREATE TABLE ritual_responses (
    id SERIAL PRIMARY KEY,
    ritual_id INTEGER REFERENCES rituals(id),
    response TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Agent conversation history
CREATE TABLE agent_messages (
    id SERIAL PRIMARY KEY,
    role TEXT NOT NULL, -- 'user' or 'assistant'
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Agent context (things the agent should know about you)
CREATE TABLE agent_context (
    id SERIAL PRIMARY KEY,
    key TEXT NOT NULL UNIQUE,
    value TEXT NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## Backend API Endpoints

### Notes & Reminders
- `GET /api/notes` - Get all notes
- `POST /api/notes` - Create note
- `PATCH /api/notes/:id` - Update note
- `DELETE /api/notes/:id` - Delete note
- `GET /api/reminders` - Get all reminders
- `POST /api/reminders` - Create reminder
- `PATCH /api/reminders/:id` - Update/complete reminder
- `DELETE /api/reminders/:id` - Delete reminder

### Ritual
- `GET /api/rituals/current` - Get current ritual prompt
- `POST /api/rituals/response` - Save ritual response
- `POST /api/rituals/next` - Manually cycle to next ritual
- `POST /api/rituals` - Create new ritual prompt
- `PATCH /api/rituals/:id` - Edit ritual prompt

### Weather
- `GET /api/weather` - Get today's forecast + poetic interpretation
  - Fetches from OpenWeatherMap API
  - Generates poetic description using Claude API

### Agent
- `POST /api/agent/chat` - Send message to agent, get response
  - Loads conversation history from DB
  - Loads agent context (your data, notes, etc.)
  - Calls Claude API with full context
  - Saves message to history
- `GET /api/agent/recommendations` - Get current recommendations
  - Agent analyzes recent notes/activity
  - Returns 1-3 actionable suggestions

---

## Frontend Structure

### Components

```
src/
├── App.tsx                 # Main layout, device detection
├── components/
│   ├── FloatingBox.tsx     # Reusable container with subtle float animation
│   ├── NotesBox.tsx        # Display + inline edit notes
│   ├── RemindersBox.tsx    # Display + inline edit reminders
│   ├── WeatherBox.tsx      # Forecast + poetic text
│   ├── RitualBox.tsx       # Prompt + text entry + submit
│   ├── AgentChat.tsx       # Chat interface with agent
│   ├── AgentRecommendations.tsx  # Display agent suggestions
│   └── MobileMessage.tsx   # "Revisit from your laptop"
├── styles/
│   └── global.css          # Base styles, CSS variables
└── utils/
    └── api.ts              # API client functions
```

### localStorage Usage
- `pinnedBoxes`: Array of box IDs that shouldn't float
- Any other ephemeral UI state

---

## Styling Guidelines

### Color Palette (Earthy, Organic)
```css
:root {
  /* Backgrounds */
  --bg-primary: #f5f1e8;      /* Warm off-white */
  --bg-secondary: #e8e1d5;    /* Slightly darker warm beige */
  
  /* Boxes */
  --box-bg: #fffef9;          /* Very light warm white */
  --box-border: #d4c8b5;      /* Soft taupe border */
  
  /* Text */
  --text-primary: #3a3530;    /* Dark warm brown */
  --text-secondary: #6b635a;  /* Medium warm gray */
  --text-accent: #8b7355;     /* Muted terracotta */
  
  /* Shadows */
  --shadow-subtle: 0 2px 8px rgba(58, 53, 48, 0.06);
  --shadow-hover: 0 4px 12px rgba(58, 53, 48, 0.1);
}
```

### Typography
```css
@import url('https://fonts.googleapis.com/css2?family=Crimson+Pro:wght@300;400;500&display=swap');

body {
  font-family: 'Crimson Pro', serif;
  font-size: 16px;
  line-height: 1.6;
  color: var(--text-primary);
  background: var(--bg-primary);
}

h1, h2, h3 {
  font-weight: 400;
  letter-spacing: 0.01em;
}
```

### Box Styling
```css
.floating-box {
  background: var(--box-bg);
  border: 1px solid var(--box-border);
  border-radius: 12px;
  padding: 24px;
  box-shadow: var(--shadow-subtle);
  transition: box-shadow 0.3s ease;
}

.floating-box:hover {
  box-shadow: var(--shadow-hover);
}

/* Subtle float animation (unless pinned) */
.floating-box:not(.pinned) {
  animation: gentle-float 8s ease-in-out infinite;
}

@keyframes gentle-float {
  0%, 100% { transform: translate(0, 0) rotate(0deg); }
  25% { transform: translate(2px, -3px) rotate(0.3deg); }
  50% { transform: translate(-1px, 2px) rotate(-0.2deg); }
  75% { transform: translate(3px, 1px) rotate(0.4deg); }
}
```

### Layout
```css
.homepage-grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  grid-template-rows: repeat(8, 1fr);
  gap: 20px;
  padding: 40px;
  min-height: 100vh;
}

/* Asymmetric positioning */
.notes-box { grid-column: 1 / 5; grid-row: 1 / 3; }
.reminders-box { grid-column: 6 / 9; grid-row: 1 / 3; }
.weather-box { grid-column: 10 / 13; grid-row: 1 / 2; }
.ritual-box { grid-column: 2 / 6; grid-row: 3 / 6; }
.agent-chat { grid-column: 7 / 13; grid-row: 3 / 7; }
.agent-recommendations { grid-column: 1 / 4; grid-row: 6 / 8; }

/* Slight daily variation can be added via random offsets in JS */
```

### Inline Editing
```css
.editable-text {
  border: none;
  background: transparent;
  font-family: inherit;
  font-size: inherit;
  color: inherit;
  padding: 4px;
  border-radius: 4px;
  cursor: text;
}

.editable-text:hover {
  background: rgba(212, 200, 181, 0.2);
}

.editable-text:focus {
  outline: 2px solid var(--text-accent);
  outline-offset: 2px;
  background: var(--box-bg);
}
```

### Buttons & Interactions
```css
button {
  font-family: inherit;
  background: var(--text-accent);
  color: var(--bg-primary);
  border: none;
  border-radius: 8px;
  padding: 10px 20px;
  cursor: pointer;
  transition: all 0.2s ease;
}

button:hover {
  background: var(--text-primary);
  transform: translateY(-1px);
}

button:active {
  transform: translateY(0);
}
```

---

## Agent Integration Details

### Context Building
When `/api/agent/chat` is called, the backend should:
1. Load last N messages from `agent_messages` table
2. Load relevant context from `agent_context` table
3. Query recent notes and reminders
4. Build a system prompt like:

```
You are a personal agent integrated into the user's homepage. 
Your role is to provide actionable recommendations for things 
they should do or build today based on their recent notes and thinking.

Context about the user:
[agent_context entries]

Recent notes:
[last 10 notes]

Recent reminders:
[active reminders]

Conversation history:
[last 10 messages]

Respond conversationally and suggest 1-2 concrete actions they 
could take today. Focus on building, creating, or doing—not just perspectives.
```

4. Call Claude API (use `claude-sonnet-4-20250514` model)
5. Return response and save to DB

### Recommendations Generation
Separate endpoint that:
1. Analyzes recent notes/reminders
2. Sends to Claude with prompt: "Based on this user's recent thinking, suggest 1-3 concrete things they should do or build today"
3. Returns structured recommendations to display in recommendations box

---

## Device Detection & Mobile Handling

```typescript
// In App.tsx
const isMobile = () => {
  return window.innerWidth < 1024 || 
         /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
};

// Render logic
if (isMobile()) {
  return <MobileMessage />;
}

return <Homepage />;
```

---

## Development Phases

### Phase 1: Backend Foundation
1. Set up Rust project with Axum
2. Set up PostgreSQL database with schema
3. Implement CRUD endpoints for notes/reminders/rituals
4. Add weather API integration
5. Add basic Claude API integration for agent chat

### Phase 2: Frontend Foundation
1. Create React app with TypeScript
2. Implement FloatingBox component with animations
3. Build NotesBox, RemindersBox with inline editing
4. Build WeatherBox
5. Wire up API client

### Phase 3: Agent Integration
1. Build AgentChat component
2. Implement context loading in backend
3. Build recommendations system
4. Create AgentRecommendations component

### Phase 4: Polish
1. Implement ritual cycling and responses
2. Add pin/unpin functionality for boxes
3. Fine-tune animations and styling
4. Add daily asymmetric layout variations
5. Test localStorage and device detection

---

## Notes for Implementation

- **Error Handling**: All API calls should have proper error handling. Display user-friendly messages on frontend.
- **Loading States**: Show subtle loading indicators (maybe a gentle pulse animation) while fetching data.
- **Optimistic Updates**: For inline editing, update UI immediately and roll back if server request fails.
- **Weather Caching**: Cache weather data for ~30 minutes to avoid excessive API calls.
- **Agent Rate Limiting**: Consider rate limiting agent calls (both for cost and to encourage thoughtful interaction).
- **Backup Strategy**: Even though everything is local, consider a simple export function to backup your data.

---

## Getting Started

1. Clone/create Rust backend project
2. Set up PostgreSQL locally and run schema
3. Create React frontend with Vite or Create React App
4. Implement backend endpoints one by one
5. Build frontend components and wire to backend
6. Test locally at `http://localhost:3000`
7. Enjoy your personal digital garden 🌱