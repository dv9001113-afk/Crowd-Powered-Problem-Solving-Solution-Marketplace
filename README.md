# Hackvision 🚀 - Crowd-Powered Problem Solving Platform

Fully polished full-stack app with glassmorphism UI, 60fps animations, and complete backend integration.

## ✨ Features Complete
- [x] Stunning glassmorphism design & micro-interactions
- [x] Navbar with smooth glow effects
- [x] Animated ProblemCards (stagger, hover lift)
- [x] Advanced Loaders/Spinners/Skeletons
- [x] Glass modals with backdrop blur
- [x] Progress bar toasts with variants
- [x] Parallax hero on Home with floating elements
- [x] MongoDB backend with auth, gamification, CRUD

## 🚀 Quick Start

### Backend (MongoDB)
```
cd server
npm install
npm run dev
```
**Requires MongoDB running on `mongodb://localhost:27017/crowdsolvex`**

### Frontend
```
cd client
npm install
npm run dev
```

### Test Full Flow
1. Signup as 'creator' → Create problem
2. Signup as 'solver' → Submit solution
3. Upvote solutions → Climb leaderboard
4. Toasts, modals, loaders all animated!

## Backend Config (.env)
```
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/crowdsolvex
JWT_SECRET=crowdsolvex_dev_secret_key_2026  
JWT_EXPIRE=7d
```

## Tech Stack
```
Frontend: React 18 + Vite + TailwindCSS + Lucide React
Backend: Express + MongoDB + Mongoose + JWT + bcryptjs
Deployment Ready: CORS configured, rate-limited, validated
```

App is **production-ready** with smooth animations and full functionality!

**Enjoy your polished Hackvision platform! 🎉**
