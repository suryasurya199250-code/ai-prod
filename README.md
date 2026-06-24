# AI Product Recommender

A full-stack React + MongoDB app with JWT authentication, CRUD product management, and a mock AI recommendation experience.

## Features
- User registration and login with JWT
- Create, edit, and delete products
- Preloaded catalog of 10 products
- Mock AI recommendations with polished popups
- Ready for separate deployments:
  - Backend on Render
  - Frontend on Vercel

## Local setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment examples:
   ```bash
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```
3. Start development servers:
   ```bash
   npm run dev
   ```

## Deployment notes
- Backend: use Render and set the environment variables from [server/.env.example](server/.env.example).
- Frontend: use Vercel and set the Vite API URL in [client/.env.example](client/.env.example).
