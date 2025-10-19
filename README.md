# Web Scraping Application

A multi-user web scraping platform with UmiJS frontend and NestJS backend.

## 🏗️ Project Structure

```
web-scraping-app/
├── frontend/          # UmiJS React application
├── backend/           # NestJS API server
├── docker-compose.yml # Development environment
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- MongoDB & Redis (or use docker-compose)

### Development Setup

1. Clone and navigate to the project:
```bash
cd web-scraping-app
```

2. Start development environment:
```bash
docker-compose up -d
```

3. Install dependencies:
```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

4. Run development servers:
```bash
# Backend (port 3001)
cd backend && npm run start:dev

# Frontend (port 8000)
cd frontend && npm run dev
```

## 📚 Documentation

See `/docs` for detailed API documentation and deployment guides.

## 🛠️ Tech Stack

- **Frontend**: UmiJS, React, Ant Design, TailwindCSS
- **Backend**: NestJS, TypeScript, Playwright
- **Database**: MongoDB, Redis
- **Queue**: BullMQ
- **Auth**: JWT