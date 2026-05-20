# StudyAI — AI-Powered Study Assistant

A full-stack web application that transforms study materials into AI-generated summaries, interactive quizzes, and a conversational study chatbot. Built with React, Node.js/Express, MongoDB, and the OpenAI API.

## Features

- **Document Upload** — Upload PDF, TXT, or Markdown files with drag-and-drop
- **AI Summaries** — Automatically generates structured markdown summaries with key concepts, definitions, and relationships
- **Quiz Generation** — Creates multiple-choice questions (3–20) that test understanding, with explanations for each answer
- **Study Chat** — Interactive chatbot that answers questions about your uploaded material
- **Dashboard** — Overview of documents, quiz scores, chat sessions, and study streak
- **Authentication** — JWT-based signup/login with bcrypt password hashing
- **Dark/Light Mode** — Full theme support with glassmorphism UI design
- **Demo Mode** — Runs without MongoDB or OpenAI for instant local testing

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion, React Router |
| Backend | Node.js, Express, Mongoose, JWT, Multer, Zod |
| AI | OpenAI GPT-4o (summaries, quizzes, chat) |
| Database | MongoDB |
| Icons | Lucide React |

## Quick Start (Demo Mode)

No MongoDB or OpenAI key required — demo mode serves realistic mock data.

```bash
# 1. Install dependencies
cd server && npm install
cd ../client && npm install

# 2. Start the backend (demo mode is on by default)
cd ../server
npm run dev

# 3. Start the frontend (in a separate terminal)
cd ../client
npm run dev
```

Open http://localhost:5173 and sign in with any email/password.

## Production Setup

```bash
# 1. Copy and configure environment variables
cd server
cp .env.example .env
# Edit .env with your real values:
#   MONGODB_URI=mongodb://localhost:27017/study-assistant
#   OPENAI_API_KEY=sk-...
#   JWT_SECRET=a-secure-random-string
#   DEMO_MODE=false

# 2. Start MongoDB (must be running)
mongod

# 3. Start the backend
npm run dev

# 4. Start the frontend (separate terminal)
cd ../client
npm run dev
```

## Project Structure

```
study-assistant/
├── client/                     # React Frontend
│   ├── src/
│   │   ├── components/         # Layout, reusable UI
│   │   ├── context/            # AuthContext, ThemeContext
│   │   ├── pages/              # Landing, Dashboard, Upload,
│   │   │                       # DocumentView, QuizView, ChatView
│   │   ├── services/           # Axios API client
│   │   ├── App.jsx             # Routes and protected routes
│   │   ├── main.jsx            # Entry point
│   │   └── index.css           # Tailwind + custom styles
│   ├── index.html
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/                     # Express Backend
│   ├── config/db.js            # MongoDB connection
│   ├── middleware/              # JWT auth, error handler
│   ├── models/                 # User, Document, Quiz, ChatSession
│   ├── routes/                 # auth, documents, quiz, chat, stats, demo
│   ├── services/               # OpenAI integration, demo data
│   └── server.js               # Entry point
└── .env.example
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Sign in |
| GET | /api/auth/me | Get current user |
| POST | /api/documents/upload | Upload a study document |
| GET | /api/documents | List user's documents |
| GET | /api/documents/:id | Get document with summary |
| DELETE | /api/documents/:id | Delete a document |
| POST | /api/quiz/generate | Generate quiz from document |
| GET | /api/quiz/:id | Get quiz questions |
| POST | /api/quiz/:id/submit | Submit quiz answers |
| POST | /api/chat/send | Send chat message |
| GET | /api/chat/sessions | List chat sessions |
| GET | /api/stats/dashboard | Get dashboard statistics |

## Database Schema

- **Users** — name, email, hashed password, study streak, total study minutes
- **Documents** — title, raw text, AI summary, key topics, word count, processing status
- **Quizzes** — questions (with options, correct answer, explanation), attempts history, best score
- **ChatSessions** — message history (role + content + timestamp), linked to document

## Future Enhancements

- **RAG with Vector Embeddings** — Store document chunks in a vector database for more accurate long-document Q&A
- **Spaced Repetition** — Schedule quiz reviews based on forgetting curves
- **Streaming Chat** — Real-time token streaming via WebSocket/SSE
- **Flashcard Generation** — AI-generated flashcard decks from study material
- **Collaborative Study** — Share documents and quizzes with classmates
- **Analytics Dashboard** — Charts showing study patterns, score trends, and topic mastery
- **Mobile App** — React Native companion app

## Testing

```bash
# Run frontend build check
cd client && npm run build

# (Future) Run tests
npm test
```

## License

MIT
