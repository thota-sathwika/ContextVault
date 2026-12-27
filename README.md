# ContextVault

### AI-Powered Agent Memory Intelligence Platform

**Giving AI agents the ability to remember, retrieve, and use information across interactions.**

ContextVault is an AI-powered memory intelligence platform designed to help AI agents maintain continuity across conversations by storing, retrieving, and reusing relevant information.

Traditional AI interactions often treat every question as an independent request. ContextVault explores a different approach: building a persistent memory layer that allows an AI agent to access previously stored information and use it as context when generating responses.

Built with **React, FastAPI, MongoDB Atlas, Google Gemini, and Sentry**, ContextVault combines memory management, intelligent retrieval, AI-powered response generation, and backend observability in one platform.

---

## Table of Contents

1. [Overview](#1-overview)
2. [Problem Statement](#2-problem-statement)
3. [Proposed Solution](#3-proposed-solution)
4. [Key Features](#4-key-features)
5. [How It Works](#5-how-it-works)
6. [System Architecture](#6-system-architecture)
7. [Technology Stack](#7-technology-stack)
8. [Project Structure](#8-project-structure)
9. [Memory Retrieval Approach](#9-memory-retrieval-approach)
10. [AI Agent Integration](#10-ai-agent-integration)
11. [Database Integration](#11-database-integration)
12. [API Reference](#12-api-reference)
13. [Observability with Sentry](#13-observability-with-sentry)
14. [Installation and Setup](#14-installation-and-setup)
15. [Deployment](#15-deployment)
16. [Security Considerations](#16-security-considerations)
17. [Challenges and Technical Learnings](#17-challenges-and-technical-learnings)
18. [Future Enhancements](#18-future-enhancements)
19. [Project Goal](#19-project-goal)
20. [Author](#20-author)
21. [Project Links](#21-project-links)

---

## 1. Overview

ContextVault is an experimental AI agent memory system that connects stored user information with an AI-powered response-generation pipeline.

It provides an interactive dashboard where users can:

- Store personal information, preferences, technical knowledge, and project details.
- View and manage previously stored memories.
- Search for relevant memories using a custom retrieval algorithm.
- Interact with an AI agent through an Agent Playground.
- Generate responses using retrieved memory context.
- Ask general questions even when no relevant memories are available.
- Monitor backend execution and AI operations through Sentry instrumentation.

The platform demonstrates how persistent memory can improve the continuity and contextual relevance of AI-powered applications.

## 2. Problem Statement

Most conventional chatbot interactions are temporary. When a new conversation begins, previously discussed information may not automatically be available to the AI system.

This creates several problems:

- Users repeatedly provide the same background information.
- AI agents may lack context about previous projects or preferences.
- Conversations can become disconnected.
- Important information becomes difficult to reuse.
- Developers have limited visibility into memory retrieval and AI execution.

**The central problem:** How can an AI agent access relevant information from previous interactions and use it to produce more context-aware responses?

## 3. Proposed Solution

ContextVault introduces a persistent memory layer between the user interface and the AI response-generation system.

Instead of directly sending every question to an AI model, the application first retrieves relevant stored memories.

The retrieved information is then provided to Google Gemini as contextual input.

The workflow allows the AI agent to:

1. Receive a user's question.
2. Search the stored memory collection.
3. Rank potentially relevant memories.
4. Construct contextual input.
5. Generate an AI response.
6. Return the answer along with retrieval and token-usage information.

When no useful memory is found, the agent can still answer general knowledge questions.

## 4. Key Features

### Memory Management

A persistent memory management system backed by MongoDB Atlas.

- Create new memories.
- View stored memories.
- Retrieve existing memory records.
- Delete memories when they are no longer needed.
- Maintain information across separate interactions.

### Intelligent Memory Retrieval

ContextVault implements a custom retrieval mechanism that identifies potentially relevant memories.

It uses:

- Keyword matching.
- Synonym-based matching.
- Intent-based scoring.
- Relevance ranking.
- Top-K memory retrieval.

The retrieval system selects relevant information before passing it to the AI model.

### AI Agent Playground

An interactive environment for communicating with the ContextVault AI agent.

Users can ask questions such as:

- What are my development preferences?
- Which projects have I built?
- What technologies have I used?
- Explain my ContextVault architecture.
- What information do you remember about my projects?

The agent retrieves relevant memory context and uses Google Gemini to generate responses.

### Context-Aware Answer Generation

The application combines retrieved memories with the user's current question.

This allows Gemini to generate responses grounded in the available stored information.

The system also supports general questions that do not require personal memory retrieval.

### Performance and Execution Monitoring

ContextVault integrates Sentry instrumentation into the backend.

It monitors important operations such as:

- Agent execution.
- Memory fetching.
- Memory ranking.
- Gemini response generation.
- AI token usage.
- Generation duration.

### Cloud Database Integration

MongoDB Atlas provides persistent cloud storage for memory records.

This allows the application to retrieve stored information across different sessions without relying on temporary frontend state.

---

## 5. How It Works

The application follows a memory retrieval and AI response-generation pipeline.

### Processing Workflow

**Step 1 - User Input**

The user submits a question through the React frontend.

**Step 2 - API Request**

The frontend sends the question to the FastAPI backend.

**Step 3 - Memory Retrieval**

The backend searches the MongoDB memory collection and ranks relevant records.

**Step 4 - Context Construction**

The retrieved memories are prepared as contextual information for the AI agent.

**Step 5 - Gemini Processing**

Google Gemini receives the question and relevant memory context and generates a response.

**Step 6 - Response Delivery**

The backend returns the generated answer and associated execution information to the frontend.

**Step 7 - Observability**

Sentry instrumentation captures supported execution and performance information.

### Workflow Diagram

```text
                  USER
                    |
                    v
           React + Vite Frontend
                    |
                    v
              FastAPI Backend
                    |
                    v
          Memory Retrieval Engine
                    |
                    v
              MongoDB Atlas
                    |
                    v
           Retrieved Memories
                    |
                    v
          Context Construction
                    |
                    v
              Google Gemini
                    |
                    v
           Generated Response
                    |
                    v
             React Dashboard

       Sentry monitors backend execution
             and AI operation spans
```

---

## 6. System Architecture

ContextVault follows a modular frontend-backend architecture.

### Frontend Layer - React + Vite

Responsible for:

- Rendering the dashboard.
- Managing user interactions.
- Displaying stored memories.
- Sending API requests.
- Presenting AI-generated responses.
- Showing retrieval and execution information.

### Backend Layer - Python + FastAPI

Responsible for:

- Exposing REST API endpoints.
- Managing memory operations.
- Connecting to MongoDB Atlas.
- Retrieving and ranking memories.
- Integrating with Google Gemini.
- Instrumenting backend operations.

### Database Layer - MongoDB Atlas

Responsible for:

- Persisting memory records.
- Retrieving stored information.
- Supporting memory management operations.

### AI Layer - Google Gemini

Responsible for:

- Processing user questions.
- Using retrieved memory context.
- Generating natural-language responses.
- Answering general questions when personal context is unavailable.

### Observability Layer - Sentry

Responsible for:

- Backend error monitoring.
- Execution tracing.
- AI operation instrumentation.
- Performance and token-usage visibility through configured spans.

---

## 7. Technology Stack

| Technology | Role |
|---|---|
| React | Frontend development |
| Vite | Frontend build and development |
| JavaScript | Frontend application logic |
| CSS | Dashboard styling |
| Python | Backend programming |
| FastAPI | REST API framework |
| MongoDB Atlas | Persistent memory database |
| PyMongo | MongoDB connectivity |
| Google Gemini | AI response generation |
| Google Gen AI SDK | Gemini API integration |
| Sentry SDK | Backend monitoring and tracing |
| Python Dotenv | Environment variable management |
| Git and GitHub | Version control and source hosting |
| Render | Backend hosting |
| Vercel | Planned frontend hosting |

---

## 8. Project Structure

ContextVault is organized into two main parts: a React frontend and a Python FastAPI backend.

```text
ContextVault/
│
├── backend/                         # Backend application
│   ├── app/
│   │   ├── agent/
│   │   │   └── gemini_agent.py       # Gemini AI integration and response generation
│   │   │
│   │   ├── api/
│   │   │   └── memories.py           # REST APIs for creating, retrieving,
│   │   │                            # asking questions and deleting memories
│   │   │
│   │   ├── database/
│   │   │   └── mongodb.py             # MongoDB Atlas connection
│   │   │
│   │   └── main.py                    # FastAPI application entry point,
│   │                                  # API routes and Sentry initialization
│   │
│   ├── requirements.txt              # Python dependencies
│   └── .env                          # Environment variables and API credentials
│
├── frontend/                         # React frontend application
│   ├── public/                       # Static assets
│   ├── src/
│   │   ├── App.jsx                   # Main dashboard and application interface
│   │   └── ...                       # Supporting components and styles
│   │
│   ├── package.json                  # Frontend dependencies and scripts
│   └── index.html                    # Main HTML entry point
│
├── .gitignore                        # Files excluded from Git
└── README.md                         # Project documentation
```

### Key Directory Responsibilities

| Directory / File | Description |
|---|---|
| `backend/app/agent/` | Integrates Google Gemini to generate context-aware AI responses. |
| `backend/app/api/` | Implements memory management and retrieval endpoints. |
| `backend/app/database/` | Handles MongoDB Atlas connectivity and database operations. |
| `backend/app/main.py` | Initializes FastAPI, middleware, routes and Sentry monitoring. |
| `frontend/src/` | Contains the React interface and dashboard functionality. |
| `backend/requirements.txt` | Lists the Python packages required by the backend. |
| `frontend/package.json` | Defines frontend dependencies and development scripts. |

### Application Architecture

- **Frontend:** React and Vite provide the user interface.
- **Backend:** FastAPI processes requests and coordinates memory operations.
- **Database:** MongoDB Atlas stores persistent memories.
- **AI Engine:** Google Gemini generates responses using retrieved memory context.
- **Monitoring:** Sentry tracks backend errors, traces and AI operations.

## 9. Memory Retrieval Approach

ContextVault currently uses a custom keyword-based memory retrieval algorithm.

The retrieval process considers different signals to identify potentially relevant memories.

### Retrieval Signals

**Keyword Matching**

Compares words and terms from the user's question with stored memory content.

**Synonym Matching**

Uses predefined synonym relationships to improve matching when users phrase similar questions differently.

**Intent-Based Scoring**

Uses question intent and related terms to improve retrieval relevance.

**Relevance Ranking**

Assigns scores to candidate memories and ranks them before selecting the top results.

**Top-K Retrieval**

Returns a limited set of high-ranking memory records for contextual processing.

### Important Implementation Detail

The current implementation uses custom keyword, synonym, and intent-based scoring.

It does not currently use vector embeddings, a vector database, or a dedicated semantic search engine.

This is an area planned for future development.

---

## 10. AI Agent Integration

ContextVault integrates Google Gemini through the Google Gen AI SDK.

The agent receives:

- The user's current question.
- Relevant retrieved memories.
- Instructions for generating a contextual response.

The model generates an answer based on the supplied information.

### Supported Question Types

**Memory-Based Questions**

Example:

"What are my development preferences?"

The system retrieves matching stored memories and uses them as context.

**General Knowledge Questions**

Example:

"Why is the sky blue?"

When no relevant personal memories are required, Gemini can generate an answer using its general knowledge.

This prevents the application from depending on personal memory for every question.

---

## 11. Database Integration

ContextVault uses MongoDB Atlas as its cloud database.

The backend connects to Atlas using PyMongo and the configured MongoDB connection string.

Memory operations include:

- Creating memory records.
- Listing stored memories.
- Retrieving relevant memories.
- Deleting memory records.

The database acts as the persistent storage layer, while the retrieval engine determines which stored information is relevant to a question.

---

## 12. API Reference

The FastAPI backend exposes REST endpoints for application functionality.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Backend root endpoint |
| GET | `/api/health` | Backend health check |
| GET | `/api/db-health` | MongoDB connectivity check |
| POST | `/api/memories/` | Create a memory |
| GET | `/api/memories/` | List stored memories |
| POST | `/api/memories/retrieve` | Retrieve relevant memories |
| POST | `/api/memories/ask` | Ask the AI agent |
| DELETE | `/api/memories/{memory_id}` | Delete a memory |

Interactive API documentation is provided through FastAPI's Swagger interface at `/docs`.

---

## 13. Observability with Sentry

Sentry is integrated into the FastAPI backend to provide visibility into important application operations.

### Instrumented Operations

- Agent invocation.
- Memory fetching.
- Memory ranking.
- Gemini response generation.

### AI Monitoring Information

The custom Gemini span records supported metadata, including:

- Model name.
- AI operation name.
- Number of memories supplied as context.
- Input token count.
- Output token count.
- Total token count.
- Generation duration.

### Privacy Considerations

The Sentry configuration disables collection of sensitive request information and GenAI inputs and outputs.

The goal is to monitor application execution without unnecessarily collecting private user content.

**Note:** Backend instrumentation is configured. A live Sentry trace dashboard has not yet been connected to the frontend.

---

## 14. Installation and Setup

Follow these instructions to run ContextVault locally.

### Prerequisites

Install the following:

- Python 3.13 or a compatible Python version.
- Node.js and npm.
- MongoDB Atlas account.
- Google Gemini API key.
- Sentry account and DSN (optional).

### Step 1 - Clone the Repository

```bash
git clone https://github.com/thota-sathwika/ContextVault.git

cd ContextVault
```

### Step 2 - Set Up the Backend

```powershell
cd backend

python -m venv .venv

.\.venv\Scripts\Activate.ps1

pip install -r requirements.txt
```

### Step 3 - Configure Environment Variables

Create a `.env` file inside the `backend` directory.

```env
GEMINI_API_KEY=your_gemini_api_key
MONGODB_URI=your_mongodb_connection_string
SENTRY_DSN=your_sentry_dsn
SENTRY_ENVIRONMENT=development
```

Replace the placeholder values with your actual credentials.

Never commit your `.env` file to GitHub.

### Step 4 - Start the Backend

From the project root, run:

```powershell
.\backend\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --reload --host 127.0.0.1 --port 8004
```

Backend:

```text
http://127.0.0.1:8004
```

API documentation:

```text
http://127.0.0.1:8004/docs
```

### Step 5 - Set Up the Frontend

Open a new terminal:

```powershell
cd frontend

npm install

npm run dev
```

Frontend:

```text
http://localhost:5173
```

Ensure the frontend API base URL points to the backend running on port `8004`.

---

## 15. Deployment

### Backend - Render

The FastAPI backend is hosted on Render.

Configuration:

| Setting | Value |
|---|---|
| Runtime | Python 3 |
| Root Directory | `backend` |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |

Required environment variables:

- `GEMINI_API_KEY`
- `MONGODB_URI`
- `SENTRY_DSN`
- `SENTRY_ENVIRONMENT`

The backend root endpoint has been verified. Database connectivity and the remaining API endpoints should also be tested after deployment.

### Frontend - Vercel

The React + Vite frontend is planned for deployment through Vercel.

The production frontend should use the deployed backend URL through the `VITE_API_BASE_URL` environment variable.

Example:

```env
VITE_API_BASE_URL=https://your-render-backend-url
```

Do not expose Gemini or MongoDB credentials in frontend environment variables.

---

## 16. Security Considerations

ContextVault uses environment variables for sensitive configuration.

Security practices include:

- Keeping API keys outside source code.
- Excluding `.env` from Git tracking.
- Using environment variables for production configuration.
- Restricting database-user permissions.
- Avoiding unnecessary collection of private user content in monitoring.
- Configuring CORS to allow only trusted frontend origins in production.

For production MongoDB access, consider restricting the Atlas IP access list to known outbound IP ranges when available.

---

## 17. Challenges and Technical Learnings

Building ContextVault provided practical experience in several areas of software engineering.

**AI Integration**

Learned how to integrate a generative AI model into a backend application and pass retrieved information as contextual input.

**Persistent Memory**

Explored how a database-backed memory system can maintain information across separate interactions.

**Retrieval Engineering**

Implemented a custom retrieval and ranking mechanism using keywords, synonyms, and intent-based scoring.

**Backend Development**

Worked with FastAPI to create REST endpoints and connect different application components.

**Database Connectivity**

Integrated MongoDB Atlas for cloud-based persistent storage.

**Observability**

Implemented Sentry instrumentation to monitor backend execution and AI operations.

**Full-Stack Integration**

Connected a React frontend with a Python backend, database, and external AI service.

---

## 18. Future Enhancements

ContextVault can be extended with additional memory intelligence capabilities.

Planned improvements include:

- **Semantic Memory Search:** Introduce vector embeddings and semantic retrieval.
- **Memory Categorization:** Organize memories into projects, preferences, skills, and personal knowledge.
- **Improved Ranking:** Combine keyword-based and semantic retrieval.
- **Conversation History:** Maintain structured conversational context.
- **Memory Summarization:** Generate compact summaries from larger memory collections.
- **User Authentication:** Support separate memory spaces for multiple users.
- **Memory Analytics:** Visualize memory usage, retrieval frequency, and relevance.
- **Live Sentry Dashboard:** Connect actual Sentry trace data to the frontend.
- **Advanced Agent Capabilities:** Explore multi-step reasoning and tool-using AI agents.

---

## 19. Project Goal

ContextVault explores an important direction in AI application development: **persistent memory for intelligent agents**.

By combining database-backed memory, custom retrieval, and generative AI, the project demonstrates how AI systems can move beyond isolated question-and-answer interactions toward more continuous and context-aware experiences.

The long-term vision is to create a reusable memory infrastructure that helps AI agents retain useful information and apply it when needed.

---

## 20. Author

**Thota Sathwika**

Computer Science and Engineering Student

Interested in Artificial Intelligence, Machine Learning, Full-Stack Development, and building practical software solutions.

---

## Project Links

- **🚀 Live Application:** [ContextVault Dashboard](https://contextvault-agent-memory-lvowza61f-thota-sathwika.vercel.app/)
- **💻 Frontend Source Code:** [GitHub – ContextVault](https://github.com/thota-sathwika/ContextVault/tree/main/frontend)
- **⚙️ Backend Source Code:** [GitHub – Backend](https://github.com/thota-sathwika/ContextVault/tree/main/backend)
- **🔗 Backend API:** [ContextVault Backend](https://contextvault-backend-zhqa.onrender.com)
- **📖 API Documentation:** [Swagger UI](https://contextvault-backend-zhqa.onrender.com/docs)
- **✅ Backend Health Check:** [Check Backend Status](https://contextvault-backend-zhqa.onrender.com/api/health)
- **🗄️ Database Health Check:** [Check MongoDB Connection](https://contextvault-backend-zhqa.onrender.com/api/db-health)
- **📂 GitHub Repository:** [ContextVault Source Code](https://github.com/thota-sathwika/ContextVault)

### Technologies Used

- **Frontend Hosting:** [Vercel](https://vercel.com/)
- **Backend Hosting:** [Render](https://render.com/)
- **Database:** [MongoDB Atlas](https://cloud.mongodb.com/)
- **AI Integration:** [Google AI Studio](https://aistudio.google.com/)
- **Monitoring and Observability:** [Sentry](https://sentry.io/)

**If you find ContextVault interesting, consider giving this repository a star!**