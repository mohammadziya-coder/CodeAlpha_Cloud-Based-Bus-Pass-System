# Deployment Guide — CloudPass Bus Pass System

## Prerequisites
- Node.js 18+ installed
- MongoDB Atlas account
- GitHub account
- Render account (free tier) OR AWS account

---

## 1. MongoDB Atlas Setup

### Create Cluster
1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. Create a free M0 cluster
3. Choose a region close to your deployment

### Configure Access
1. **Database Access**: Create a user with read/write permissions
2. **Network Access**: Add `0.0.0.0/0` to allow connections from anywhere (for cloud deployment)
3. **Get Connection String**: Click "Connect" → "Connect your application" → Copy URI

### Connection String Format
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/buspass?retryWrites=true&w=majority
```

---

## 2. Deploy to Render (Recommended — Free)

### Step 1: Prepare Repository
```bash
# Ensure your code is pushed to GitHub
git init
git add .
git commit -m "Initial commit: CloudPass Bus Pass System"
git remote add origin https://github.com/yourusername/CodeAlpha_CloudBusPassSystem.git
git push -u origin main
```

### Step 2: Deploy Backend
1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click **New** → **Web Service**
3. Connect your GitHub repository
4. Configure:
   - **Name**: `cloudpass-api`
   - **Root Directory**: `server`
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free
5. Add **Environment Variables**:
   - `MONGO_URI` = your MongoDB Atlas connection string
   - `JWT_SECRET` = a secure random string (32+ chars)
   - `JWT_EXPIRE` = `7d`
   - `NODE_ENV` = `production`
   - `CLIENT_URL` = your frontend URL (add after frontend deploy)
6. Click **Create Web Service**

### Step 3: Deploy Frontend
1. Click **New** → **Static Site**
2. Connect same GitHub repository
3. Configure:
   - **Name**: `cloudpass-app`
   - **Root Directory**: `client`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
4. Add **Environment Variable**:
   - `VITE_API_URL` = your backend Render URL (e.g., `https://cloudpass-api.onrender.com/api`)
5. Add **Rewrite Rule**: `/* → /index.html` (for SPA routing)
6. Click **Create Static Site**

### Step 4: Update CORS
Go back to your backend service and update `CLIENT_URL` environment variable with the frontend URL.

### Step 5: Seed Database
```bash
# Run locally with production MONGO_URI
MONGO_URI="your_atlas_uri" node server/seed/seedData.js
```

---

## 3. Deploy to AWS EC2 (Alternative)

### Step 1: Launch EC2 Instance
1. Go to AWS Console → EC2 → Launch Instance
2. Choose **Amazon Linux 2023** or **Ubuntu 22.04**
3. Select **t2.micro** (free tier)
4. Configure Security Group:
   - SSH (22) — Your IP
   - HTTP (80) — Anywhere
   - HTTPS (443) — Anywhere
   - Custom TCP (5000) — Anywhere

### Step 2: Connect and Setup
```bash
# SSH into instance
ssh -i your-key.pem ec2-user@your-ec2-ip

# Install Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs git

# Clone repository
git clone https://github.com/yourusername/CodeAlpha_CloudBusPassSystem.git
cd CodeAlpha_CloudBusPassSystem

# Setup Backend
cd server
npm install --production
cp ../.env.example .env
nano .env  # Edit with your values

# Build Frontend
cd ../client
npm install
npm run build

# Install PM2 for process management
sudo npm install -g pm2

# Start backend with PM2
cd ../server
pm2 start server.js --name cloudpass-api
pm2 startup
pm2 save
```

### Step 3: Setup Nginx (Reverse Proxy)
```bash
sudo yum install -y nginx  # Amazon Linux
# OR
sudo apt install -y nginx  # Ubuntu

sudo nano /etc/nginx/conf.d/cloudpass.conf
```

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    root /home/ec2-user/CodeAlpha_CloudBusPassSystem/client/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # API Proxy
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo systemctl restart nginx
sudo systemctl enable nginx
```

---

## 4. Auto-Scaling Architecture (Production)

### AWS Auto Scaling Group
```
Internet → ALB (Application Load Balancer)
               ├── EC2 Instance 1 (Node.js)
               ├── EC2 Instance 2 (Node.js)
               └── EC2 Instance N (auto-scaled)
                        │
                   MongoDB Atlas
                   (Auto-scaling cluster)
```

### Key Configuration
- **Min instances**: 2
- **Max instances**: 10
- **Scale up**: CPU > 70% for 5 minutes
- **Scale down**: CPU < 30% for 10 minutes
- **Health check**: `/api/health`

---

## 5. Backup & Recovery

### MongoDB Atlas Backups
- **Automatic**: Atlas provides continuous backups
- **Snapshot**: Daily snapshots retained for 7 days (free tier)
- **Point-in-time**: Available on M10+ clusters

### Application Backups
```bash
# Export database
mongodump --uri="your_atlas_uri" --out=./backup/$(date +%Y%m%d)

# Import database
mongorestore --uri="your_atlas_uri" ./backup/20260101
```

---

## 6. Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Server port (default: 5000) |
| `NODE_ENV` | Yes | `development` or `production` |
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret key for JWT signing |
| `JWT_EXPIRE` | No | Token expiry (default: 7d) |
| `CLIENT_URL` | Yes | Frontend URL for CORS |

---

## 7. Monitoring & Health

### Health Check Endpoint
```bash
curl https://your-app.onrender.com/api/health
```

### Response
```json
{
  "success": true,
  "message": "Cloud Bus Pass System API is running",
  "timestamp": "2026-01-01T00:00:00.000Z",
  "environment": "production",
  "version": "1.0.0"
}
```
