// Initialize MongoDB with web scraper database
db = db.getSiblingDB('web_scraper');

// Create collections with indexes
db.createCollection('users');
db.users.createIndex({ email: 1 }, { unique: true });

db.createCollection('scraping_jobs');
db.scraping_jobs.createIndex({ userId: 1 });
db.scraping_jobs.createIndex({ status: 1 });
db.scraping_jobs.createIndex({ scheduledAt: 1 });

db.createCollection('scraping_results');
db.scraping_results.createIndex({ jobId: 1 });
db.scraping_results.createIndex({ createdAt: 1 });

db.createCollection('job_logs');
db.job_logs.createIndex({ jobId: 1 });
db.job_logs.createIndex({ createdAt: 1 });

print('Database initialized successfully');