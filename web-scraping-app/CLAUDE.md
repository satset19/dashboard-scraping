# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a multi-user web scraping platform with a React/UmiJS frontend and NestJS backend. The application allows users to create, manage, and schedule web scraping jobs with configurable selectors and export capabilities.

## Architecture

### Frontend (UmiJS/React)
- **Framework**: UmiJS 4.x with React 18
- **UI Library**: Ant Design 5.x with TailwindCSS
- **State Management**: Built-in UmiJS model plugin
- **HTTP Client**: Axios with request interceptor
- **Location**: `frontend/` directory

### Backend (NestJS)
- **Framework**: NestJS with TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Queue System**: Bull with Redis for job processing
- **Authentication**: JWT-based with bcrypt password hashing
- **Scraping Engine**: Playwright for browser automation
- **Location**: `backend/` directory

### Module Structure
```
backend/src/
├── auth/           # JWT authentication & Passport strategy
├── users/          # User management & roles
├── scraping/       # Core scraping logic & job processing
├── database/       # MongoDB connection setup
├── queue/          # Bull queue configuration
└── config/         # Environment configuration
```

## Development Commands

### Environment Setup
```bash
# Start development databases
docker-compose up -d

# Backend setup
cd backend
npm install

# Frontend setup
cd frontend
npm install
```

### Development Servers
```bash
# Backend (port 3001)
cd backend && npm run start:dev

# Frontend (port 8000)
cd frontend && npm run dev
```

### Build & Test Commands
```bash
# Backend
npm run build           # Build for production
npm run start:prod      # Run production build
npm run lint            # ESLint with auto-fix
npm run test            # Run unit tests
npm run test:e2e        # Run end-to-end tests
npm run test:cov        # Run tests with coverage

# Frontend
npm run build           # Build for production
npm run format          # Prettier formatting
```

### Database Management
```bash
# MongoDB accessible at localhost:27017
# Redis accessible at localhost:6379
# Redis UI at http://localhost:8081 (Redis Commander)
```

## Key Configuration Files

- `backend/.env` - Environment variables (copy from .env.example)
- `frontend/.umirc.ts` - UmiJS configuration with routes and plugins
- `docker-compose.yml` - Development database services
- `backend/src/main.ts` - NestJS application bootstrap with CORS settings

## Authentication Flow

1. JWT-based authentication with role-based access control
2. Roles: Admin, User, Viewer
3. Token extraction from Authorization header
4. Protected routes use JWT guards

## Scraping System

- Jobs are processed asynchronously using Bull queues
- Playwright handles browser automation and content extraction
- Support for pagination, scheduling, and retry logic
- Results stored in MongoDB with export capabilities (CSV/JSON)

## API Structure

- Authentication endpoints: `/api/auth/*`
- User management: `/api/users/*`
- Scraping jobs: `/api/scraping/jobs/*`
- Real-time job status updates via polling

## Development Notes

- Backend runs on port 3001, frontend on port 8000
- CORS configured for localhost:8000 and localhost:3000
- MongoDB database: `web_scraper` with authentication
- All DTOs use class-validator for input validation
- Global validation pipe enabled with transformation
- Playwright browsers run in headless mode by default