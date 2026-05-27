# 🤖 LinkedAI — AI LinkedIn Post Generator



![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react)




![Node.js](https://img.shields.io/badge/Node.js-20-339933?style=flat&logo=nodedotjs)




![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb)




![Groq](https://img.shields.io/badge/Groq-Llama_3.3-F55036?style=flat)



AI-powered LinkedIn post generator using a 4-agent pipeline with direct publishing and scheduling.

## Features
- 4 AI Agents — Research → Ideate → Write → Optimize
- LinkedIn OAuth 2.0 — publish directly to your profile
- Post Scheduling — auto-publishes via node-cron
- JWT Authentication — secure user accounts
- Post History — track all drafts, scheduled and published posts

## Tech Stack
**Frontend:** React 18 + TailwindCSS  
**Backend:** Node.js + Express  
**AI:** Groq API (Llama 3.3 70B) — Free  
**Database:** MongoDB  

## Setup

```bash
# Backend
cd backend && npm install
cp .env.example .env   # fill in your keys
npm run dev

# Frontend
cd frontend && npm install
npm start

**## Environment Variables**
MONGODB_URI=mongodb://127.0.0.1:27017/linkedin_ai
JWT_SECRET=your_secret_here
GROQ_API_KEY=gsk_your_key_here
LINKEDIN_CLIENT_ID=your_client_id
LINKEDIN_CLIENT_SECRET=your_secret
LINKEDIN_REDIRECT_URI=http://localhost:5000/api/linkedin/callback
FRONTEND_URL=http://localhost:3000
