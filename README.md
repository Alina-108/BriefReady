# BriefReady — AI-Powered Project Discovery & Requirement Clarification Platform

**Tagline:** *From vague ideas to clear project briefs.*  
**Team:** Team ZAN (Zoya Alina Jalal, Zulekha Zeeshan, Nida Arfa)

BriefReady bridges the communication gap between clients and developers. Clients who have an idea (but no technical background) can answer guided questions in simple terms, while freelancers and developers can paste any vague client request and immediately see what is **Confirmed** (backed by exact wording), **Unclear**, and **Missing** — complete with priority clarification questions, an editable deliverables checklist, and Client/Developer views.

---

## Implemented Features

### 1. Requirement Analyser (`/analyse`) — Core Module
- Accepts any free-form client project request (10 to 8,000 characters) with frontend and backend Zod validation.
- Includes one-click sample requests across 4 project types (E-Commerce, Portfolio, Booking Platform, Very Vague Student App).
- Automatically opens Brief Studio in **Developer View** for immediate engineering audit.
- Uses the Google Gemini API (`@google/genai` Interactions API with structured JSON Schema output, `store: false` for privacy, `minimal`/`low` thinking latency, and automatic multi-model failover across `gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` → `gemini-3.6-flash` → `gemini-3.8-flash` → `gemini-4-hydrogen`) + Zod schema validation.
- Classifies requirements strictly into:
  - **What we understood about your project (Confirmed)** — strictly backed by verbatim evidence quotes.
  - **What needs clarification (Unclear)** — vague words like *modern*, *quickly*, *attractive*, *simple*, *suitable time* with possible interpretations offered strictly as suggestions.
  - **What we still need to know (Missing)** — context-aware missing decisions tailored to the detected project category.
- **Programmatic Backend Evidence Verification (`verificationService.js`)**:
  - Verifies every evidence quote against the original request (exact, whitespace/punctuation-normalized, and ordered fragment matching).
  - Automatically downgrades any unverified `Confirmed` item out of Confirmed into a flagged review item — never showing hallucinated items as Confirmed.
  - Deduplicates near-identical requirements/questions, detects potential contradictions (e.g., fast turnaround vs. complex scope, or "simple" vs. many interactive features), safeguards deliverables (`requested` vs `suggested`), and strictly sorts clarification questions `HIGH → MEDIUM → LOW`.

### 2. Guided Project Discovery (`/discover`)
- Step-by-step guided questionnaire in simple terms for non-technical clients (no overwhelming wall of fields).
- **Adaptive questioning**: Step 3 dynamically adapts questions to the selected project category (E-Commerce, Portfolio, Booking, Business Website, Internal Dashboard, Mobile/Web App, or Other).
- **"I'm not sure" helper**: Explains questions in simple terms, provides clickable everyday examples, and lets users skip undecided items.
- **Context-aware feature suggestions** (`POST /api/discovery/suggestions`): Tailored optional suggestions where users explicitly **Accept**, **Edit**, or **Reject** each feature (nothing becomes part of the project unless accepted).
- **Vague-word clarification**: Picking *Modern*, *Simple*, *Attractive*, *Professional*, or *User-friendly* immediately prompts the user to clarify what that word means to them.
- **Editable project description + Analyser handoff** (`POST /api/discovery/generate` → `POST /api/analyse`): Generates an editable project description, sends it through the exact same Requirement Analyser and evidence-verification pipeline, and opens Brief Studio in **Client View**.

### 3. Brief and Clarification Studio (`/studio`)
- Displays all structured brief sections: Project Title, Project Overview, Project Objective, Confirmed Requirements, Unclear Requirements, Missing Information, Priority-Based Clarification Questions, Editable Deliverables Checklist, Assumptions/Contradictions/Technical Notes, and Original Client Request.
- **Distinct Client View & Developer View** toggle on the same live brief:
  - **Client View**: Calm, jargon-free layout putting actionable questions near the top with friendly priority labels (*Decide first*, *Good to clarify*, *Small detail*), deliverables written in simple terms, and no intimidating technical diagnostics.
  - **Developer View**: Engineering audit layout featuring a live **Verification & Scope Diagnostics Strip**, `Verified (exact/normalized)` badges, verbatim evidence quote chips, developer/tech notes per item, contradictions with triggered phrases, Technical Considerations, and the Backend Evidence Verification Report.
- **Closed-Loop Inline Answering → Updated Brief**: Clients (or developers during a call) can answer items inline across **Clarification Questions**, **Unclear Requirements**, and **Missing Information** (typing freely or clicking example answer chips) and click **Create updated brief** to re-run the verified pipeline—promoting answered details into Confirmed Requirements and upgrading project clarity.
- **Full live editing & copy controls**: Edit title, overview, objective, requirements, questions, deliverables, checkboxes, add/remove items, and copy individual sections or the complete brief (always reflecting the user's latest live edits and answers).
- **Privacy-first MVP**: No login required, no database storage of confidential client requests, minimal non-sensitive logging, and `store: false` on Gemini calls.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js (Vite), Tailwind CSS, JavaScript, React Router, Lucide Icons |
| Backend | Node.js (ESM), Express.js, REST API, Helmet, CORS, Express Rate Limit |
| AI | Google Gemini API (`@google/genai` SDK, `gemini-3.5-flash-lite` primary with instant multi-model failover, structured JSON output) |
| Validation | Zod (incoming request & structured AI response validation) |
| Testing | Node.js built-in test runner (`node --test`) |

---

## Project Structure

```text
briefready/
├── package.json              # Root convenience scripts
├── render.yaml               # One-click Render deployment blueprint
├── README.md
├── backend/
│   ├── server.js             # Express app, security middleware, API & SPA static serving
│   ├── .env.example
│   ├── routes/               # analysisRoutes.js, discoveryRoutes.js
│   ├── controllers/          # analysisController.js, discoveryController.js
│   ├── services/             # geminiService.js, analyserService.js, verificationService.js, discoveryService.js
│   ├── schemas/              # analysisSchemas.js, discoverySchemas.js (Zod + JSON Schema)
│   ├── middleware/           # validateRequest.js, errorHandler.js
│   ├── utils/                # textNormalizer.js
│   └── tests/                # verification.test.js, api.test.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── App.jsx
        ├── context/          # BriefContext.jsx (in-memory session state)
        ├── services/         # api.js
        ├── data/             # glossary.js, exampleRequests.js, discoveryConfig.js
        ├── utils/            # briefFormatter.js
        ├── components/       # Navbar, Footer, Toast, LoadingProgress, ExplainTooltip, EditableText, studio/*
        └── pages/            # HomePage, AnalyserPage, DiscoveryPage, BriefStudioPage
```

---

## Local Setup & Running

### Prerequisites
- Node.js 20+
- A valid Google Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Configure backend environment
```bash
cp backend/.env.example backend/.env
```
Edit `backend/.env` and set your real `GEMINI_API_KEY`:
```env
GEMINI_API_KEY=your_real_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
PORT=5000
FRONTEND_URL=http://localhost:5173
```

### 3. Run in development
In Terminal 1 (Backend):
```bash
npm run dev:backend
```
In Terminal 2 (Frontend):
```bash
npm run dev:frontend
```
Open `http://localhost:5173`.

### 4. Run production build (single server)
```bash
npm run build
npm start
```
Open `http://localhost:5000` (Express automatically serves the built React app and `/api/*`).

### 5. Run automated backend tests
```bash
npm run test:backend
```

---

## Public Deployment Guide (Round 2)

### Option A: Single-Service Deployment on Render (Fastest)
1. Push the `briefready/` folder to a GitHub repository.
2. Go to [Render](https://render.com) → **New +** → **Blueprint** (uses `render.yaml`) or **Web Service**.
3. Build Command: `npm run install:all && npm run build`
4. Start Command: `npm start`
5. Add Environment Variable: `GEMINI_API_KEY` = your real Gemini API key (`GEMINI_MODEL=gemini-3.5-flash-lite` is set automatically by `render.yaml`).
6. Deploy and test the public URL in an incognito browser window!

### Option B: Separate Frontend (Vercel) + Backend (Render/Railway)
1. Deploy `backend/` on Render/Railway with `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.5-flash-lite`, and `FRONTEND_URL=https://your-vercel-app.vercel.app`.
2. Deploy `frontend/` on Vercel with `VITE_API_BASE_URL=https://your-backend.onrender.com`.

---

## Round 2 Submission Summary

### Changes & Enhancements Beyond Round 1 Proposal
- Implemented the full 3-module MVP exactly as proposed (Guided Project Discovery, Requirement Analyser, Brief and Clarification Studio) with no database or login, preserving client request privacy.
- Added **closed-loop inline answering**: users can answer Clarification Questions, Unclear Requirements, and Missing Information directly in Brief Studio (typing or clicking example chips) and click **Create updated brief** to re-run the verified pipeline and promote answers into Confirmed Requirements.
- Added **smart default views & distinct personas**: `/analyse` opens in **Developer View** (diagnostics strip, verbatim quotes, tech notes, verification report) while `/discover` opens in **Client View** (summary in simple terms, friendly priority labels, jargon-free deliverables), with one-click switching between both.
- Optimized AI latency and reliability using `gemini-3.5-flash-lite` (`thinking_level: minimal`), `store: false`, disabled slow SDK retries, and instant multi-model failover with cooldown tracking to handle API rate limits and demand spikes gracefully.

### Planned 3 Major Improvements for Round 3
1. **Persistent Shareable Review Links & Mutual Sign-Off (Supabase/PostgreSQL)** — Save briefs behind secure, expiring links so a developer can share a live brief with a real client, let the client answer questions asynchronously, and track mutual confirmation status.
2. **Multi-Source Requirement Ingestion (URL & Document Upload)** — Allow users to upload messy client PDFs/Word documents or paste reference website URLs so BriefReady extracts verified requirements and concrete visual references automatically.
3. **Branded PDF Proposal Export & Brief Version Diffing** — Export polished client-ready PDF briefs/checklists and display a side-by-side version diff showing how clarity, confirmed scope, and open risks evolved before vs. after clarification.

### Disclosure of AI Tools & Libraries (Rule 08)
- **Runtime AI:** Google Gemini API via the official `@google/genai` JavaScript SDK (used strictly for natural-language requirement extraction, feature suggestions, and description drafting, always validated by Zod and programmatic backend quote verification).
- **Frameworks & Open-Source Libraries:** React, Vite, Tailwind CSS, React Router, Lucide React, Express.js, Helmet, CORS, Express Rate Limit, Zod.
- **Development Assistance:** AI coding assistant tools were used to accelerate scaffolding, debugging, and optimization during the official hackathon build window.

