# EduFlix — web frontend

Public frontend for an education-center CRM: courses, students, and related admin screens.

**Product:** [eduflix.uz](https://eduflix.uz)  
**Demo:** https://edu-english-gules.vercel.app

This repo is the TypeScript / Vite client. Mobile and backend for EduFlix stay in other (mostly private) repos.

## Stack

- TypeScript, Vite
- Deployed on Vercel
- API via `/api` proxy (`VITE_API_URL`)

## Run

```bash
git clone https://github.com/Thedarik/edu_front.git
cd edu_front
npm install
cp .env.example .env.development
npm run dev
```

If you want Flutter code, open [upgrade](https://github.com/Thedarik/upgrade) or [word](https://github.com/Thedarik/word). Shipped mobile app: [Hazina](https://github.com/Thedarik/hazina).
