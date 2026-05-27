# LinkedAI — Agentic AI LinkedIn Post Generator

An AI-powered full-stack web application that automatically generates 
high-quality LinkedIn posts using a 4-agent pipeline and publishes 
them directly to LinkedIn.

## Features
- 4-Agent AI Pipeline (Research → Ideate → Write → Optimize)
- LinkedIn OAuth 2.0 Direct Publishing
- Post Scheduling with node-cron
- JWT Authentication
- Post History Dashboard

## Tech Stack
- **Frontend:** React 18 + TailwindCSS
- **Backend:** Node.js + Express.js
- **AI:** Groq API (Llama 3.3 70B) — Free
- **Database:** MongoDB
- **Auth:** JWT + bcrypt
- **LinkedIn:** OAuth 2.0 + UGC Posts API

## Setup

### Frontend 
'''bash
cd frontend
npm install
npm start

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Fill in your keys in .env
npm run dev

See backend/.env.example for required variables:
MONGODB_URI
JWT_SECRET
GROQ_API_KEY
LINKEDIN_CLIENT_ID
LINKEDIN_CLIENT_SECRET

