# Web Scraping Platform - Setup Guide

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB
- Redis
- Git

### 1. Environment Setup

#### Backend Setup
```bash
cd backend
npm install
```

#### Frontend Setup
```bash
cd frontend
npm install
```

### 2. Database Setup

#### Option 1: Using Docker (Recommended)
```bash
# From project root
docker compose up -d
```

#### Option 2: Manual Installation
- Install MongoDB (default: localhost:27017)
- Install Redis (default: localhost:6379)
- Create MongoDB database: `web_scraper`

### 3. Environment Configuration

#### Backend Environment
Copy `backend/.env.example` to `backend/.env`:

```bash
cp backend/.env.example backend/.env
```

Update the following values in `backend/.env`:
```env
# Database
MONGODB_URI=mongodb://admin:password@localhost:27017/web_scraper?authSource=admin

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT (Change in production!)
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

# Playwright
PLAYWRIGHT_HEADLESS=true
```

### 4. Start Development Servers

#### Start Backend (Port 3001)
```bash
cd backend
npm run start:dev
```

#### Start Frontend (Port 8000)
```bash
cd frontend
npm run dev
```

### 5. Access the Application

- Frontend: http://localhost:8000
- Backend API: http://localhost:3001

## 📋 Available Features

### ✅ User Authentication
- User registration and login
- JWT-based authentication
- Role-based access control (Admin, User, Viewer)

### ✅ Scraping Jobs Management
- Create scraping jobs with custom selectors
- Support for text, href, src, and data attribute extraction
- Pagination handling
- Job scheduling (once, hourly, daily, weekly, monthly)
- Real-time job monitoring
- Error handling and retry logic

### ✅ Data Export
- CSV export
- JSON export
- Direct download

### ✅ Admin Panel
- User management
- System statistics
- Job monitoring

### ✅ Visual Interface
- Modern responsive UI with Ant Design
- Real-time job status updates
- Interactive dashboard
- Easy-to-use scraper builder

## 🔧 Configuration Options

### Backend Configuration (.env)
- `PORT`: Backend server port (default: 3001)
- `MONGODB_URI`: MongoDB connection string
- `REDIS_HOST`: Redis server host
- `REDIS_PORT`: Redis server port
- `JWT_SECRET`: Secret key for JWT tokens
- `JWT_EXPIRES_IN`: JWT token expiration time
- `PLAYWRIGHT_HEADLESS`: Run Playwright in headless mode

### Frontend Configuration (.umirc.ts)
- API proxy configuration
- Route definitions
- Theme customization
- Layout configuration

## 🛠 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile

### Jobs
- `GET /api/scraping/jobs` - Get user jobs
- `POST /api/scraping/jobs` - Create new job
- `GET /api/scraping/jobs/:id` - Get job details
- `PUT /api/scraping/jobs/:id` - Update job
- `DELETE /api/scraping/jobs/:id` - Delete job
- `POST /api/scraping/jobs/:id/cancel` - Cancel running job
- `POST /api/scraping/jobs/:id/rerun` - Rerun failed job
- `GET /api/scraping/jobs/:id/results` - Get job results
- `GET /api/scraping/jobs/stats` - Get jobs statistics

## 📊 Database Schema

### Users Collection
```javascript
{
  email: String (unique),
  password: String (hashed),
  name: String,
  role: String ('admin' | 'user' | 'viewer'),
  isActive: Boolean,
  jobQuota: Number,
  jobCount: Number,
  lastLoginAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Scraping Jobs Collection
```javascript
{
  name: String,
  url: String,
  selectors: Array of Objects,
  status: String ('pending' | 'running' | 'completed' | 'failed' | 'cancelled'),
  schedule: String ('once' | 'hourly' | 'daily' | 'weekly' | 'monthly'),
  scheduledAt: Date,
  startedAt: Date,
  completedAt: Date,
  maxRetries: Number,
  retryCount: Number,
  errorMessage: String,
  handlePagination: Boolean,
  paginationSelector: String,
  maxPages: Number,
  pageLoadTimeout: Number,
  jobTimeout: Number,
  userId: ObjectId,
  resultCount: Number,
  metadata: Object,
  createdAt: Date,
  updatedAt: Date
}
```

### Scraping Results Collection
```javascript
{
  jobId: ObjectId,
  data: Object,
  url: String,
  pageTitle: String,
  scrapedAt: Date,
  metadata: Object,
  createdAt: Date,
  updatedAt: Date
}
```

## 🐛 Troubleshooting

### Common Issues

#### 1. MongoDB Connection Failed
- Ensure MongoDB is running on the configured host/port
- Check authentication credentials in connection string
- Verify database exists

#### 2. Redis Connection Failed
- Ensure Redis server is running
- Check Redis host and port configuration
- Verify Redis server is accessible

#### 3. Playwright Browser Not Found
- Run `npx playwright install chromium` in the backend directory
- Check system permissions for browser installation

#### 4. Frontend Build Errors
- Clear node_modules and reinstall dependencies
- Check Node.js version compatibility (18+)
- Verify environment variables are set correctly

#### 5. CORS Issues
- Check CORS configuration in backend main.ts
- Verify frontend URL is allowed in CORS origins

## 🚀 Deployment

### Production Environment Variables
- Set `NODE_ENV=production`
- Use a strong JWT secret
- Configure proper database connections
- Set up SSL/TLS for HTTPS
- Configure reverse proxy (nginx/Apache)

### Docker Deployment
```bash
# Build and run with Docker
docker-compose -f docker-compose.prod.yml up -d
```

## 📝 Development Notes

### Code Structure
```
web-scraping-app/
├── backend/
│   ├── src/
│   │   ├── auth/           # Authentication module
│   │   ├── users/          # User management
│   │   ├── scraping/       # Scraping jobs and results
│   │   ├── config/         # Configuration service
│   │   ├── database/       # Database connection
│   │   └── main.ts         # Application entry point
│   ├── .env                # Environment variables
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/          # React components
│   │   ├── components/     # Reusable components
│   │   ├── services/       # API services
│   │   ├── layouts/        # Layout components
│   │   └── app.tsx         # App configuration
│   ├── .umirc.ts           # UmiJS configuration
│   └── package.json
├── docker-compose.yml      # Development containers
└── README.md
```

### Adding New Features
1. Backend: Create new modules in `src/`
2. Frontend: Add pages in `src/pages/`
3. API: Add endpoints to existing controllers
4. Database: Update schemas as needed

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.