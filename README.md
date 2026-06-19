# CloudPass — Cloud-Based Bus Pass System

> 🚌 A production-ready, cloud-hosted digital bus pass and ticket booking platform built for the **CodeAlpha Cloud Computing Internship**.

![CloudPass](https://img.shields.io/badge/CloudPass-Bus_Pass_System-blue?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Node.js-18+-green?style=flat-square&logo=node.js)
![React](https://img.shields.io/badge/React-18-blue?style=flat-square&logo=react)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green?style=flat-square&logo=mongodb)
![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)

## 🎯 Project Objective

Develop an online bus pass and ticket booking platform hosted on the cloud that:
- ✅ Eliminates ticket loss and theft
- ✅ Prevents incorrect pricing through server-side validation
- ✅ Supports high traffic loads with auto-scaling architecture
- ✅ Provides a reliable and fault-tolerant user experience

---

## 🏗️ System Architecture

```
┌──────────────────────────────────────────────────────┐
│                   Cloud Infrastructure                │
│  ┌────────────┐   ┌──────────────┐   ┌────────────┐ │
│  │   Render    │   │  MongoDB     │   │  CDN       │ │
│  │   / EC2     │   │  Atlas       │   │  (Static)  │ │
│  └─────┬──────┘   └──────┬───────┘   └────────────┘ │
│        │                  │                           │
│  ┌─────▼──────────────────▼───────┐                  │
│  │     Express.js API Server      │                  │
│  │  ┌──────┐ ┌────┐ ┌──────────┐  │                 │
│  │  │ Auth │ │RBAC│ │Validation│  │                  │
│  │  └──────┘ └────┘ └──────────┘  │                  │
│  └────────────────┬───────────────┘                  │
│                   │                                   │
│  ┌────────────────▼───────────────┐                  │
│  │     React SPA Frontend         │                  │
│  │  Dashboard • Passes • Admin    │                  │
│  └────────────────────────────────┘                  │
└──────────────────────────────────────────────────────┘
```

---

## ✨ Features

### 👤 User Module
- User Registration & Login with JWT
- Profile Management & Password Change
- Apply for Bus Pass (Monthly / Student / General)
- View and filter personal passes
- Download Digital Pass as PDF
- QR Code verification
- Pass renewal for expired passes

### 🔧 Admin Module
- Analytics Dashboard with Charts
- User Management with Search
- Pass Approval / Rejection with Reasons
- Route Management (CRUD)
- Pricing Management (CRUD)
- Revenue Statistics & Reports

### ☁️ Cloud Features
- Auto-scaling architecture design
- Load balancing ready
- MongoDB Atlas cloud database
- Automated backup strategy
- High availability design

### 🔐 Security
- JWT Authentication
- Bcrypt Password Hashing (12 rounds)
- Role-Based Access Control (RBAC)
- Server-side Price Validation
- Rate Limiting (DDoS protection)
- Input Validation (express-validator)
- Helmet Security Headers
- Duplicate Pass Prevention

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS v4 |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Auth | JWT, Bcrypt |
| Charts | Recharts |
| PDF | jsPDF |
| QR Code | qrcode (server) + qrcode.react (client) |
| Cloud | Render / AWS EC2 |

---

## 📁 Project Structure

```
├── client/                  # React Frontend (Vite)
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── context/         # Auth context
│   │   ├── pages/           # Route-level pages
│   │   ├── services/        # API service layer
│   │   ├── App.jsx          # Router setup
│   │   └── index.css        # Global styles
│   └── package.json
│
├── server/                  # Node.js Backend
│   ├── config/              # DB connection
│   ├── controllers/         # Business logic
│   ├── middleware/           # Auth, Admin, Validation
│   ├── models/              # Mongoose schemas
│   ├── routes/              # API routes
│   ├── seed/                # Demo data
│   ├── utils/               # Helpers
│   └── server.js            # Entry point
│
├── docs/                    # Documentation
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/CodeAlpha_CloudBusPassSystem.git
cd CodeAlpha_CloudBusPassSystem
```

### 2. Setup Backend

```bash
cd server
npm install

# Create .env file from template
cp ../.env.example .env
# Edit .env with your MongoDB URI and JWT secret

# Seed demo data
npm run seed

# Start development server
npm run dev
```

### 3. Setup Frontend

```bash
cd client
npm install
npm run dev
```

### 4. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/api/health

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@buspass.cloud | admin123 |
| User | rahul@example.com | user123 |
| User | priya@example.com | user123 |

---

## 📡 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register user | Public |
| POST | `/api/auth/login` | Login | Public |
| GET | `/api/auth/me` | Get current user | Token |
| GET | `/api/users/profile` | Get profile | Token |
| PUT | `/api/users/profile` | Update profile | Token |
| PUT | `/api/users/change-password` | Change password | Token |
| POST | `/api/passes/apply` | Apply for pass | Token |
| GET | `/api/passes/my-passes` | Get user passes | Token |
| POST | `/api/passes/:id/renew` | Renew pass | Token |
| GET | `/api/routes` | Get all routes | Public |
| GET | `/api/pricing` | Get all pricing | Public |
| GET | `/api/pricing/check` | Check price | Public |
| GET | `/api/admin/stats` | Dashboard stats | Admin |
| GET | `/api/admin/users` | All users | Admin |
| GET | `/api/admin/passes` | All passes | Admin |
| PUT | `/api/admin/passes/:id/approve` | Approve pass | Admin |
| PUT | `/api/admin/passes/:id/reject` | Reject pass | Admin |
| POST | `/api/routes` | Create route | Admin |
| PUT | `/api/routes/:id` | Update route | Admin |
| DELETE | `/api/routes/:id` | Delete route | Admin |
| POST | `/api/pricing` | Create pricing | Admin |
| PUT | `/api/pricing/:id` | Update pricing | Admin |
| DELETE | `/api/pricing/:id` | Delete pricing | Admin |

---

## 🌐 Deployment

See the full [Deployment Guide](docs/DEPLOYMENT_GUIDE.md) for step-by-step instructions.

**Quick Deploy to Render:**
1. Push code to GitHub
2. Create a new Web Service on Render
3. Set environment variables
4. Deploy!

---

## 📄 Documentation

- [API Documentation](docs/API_DOCUMENTATION.md)
- [Architecture Guide](docs/ARCHITECTURE.md)
- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md)
- [Testing Documentation](docs/TESTING_DOCUMENTATION.md)
- [Project Report](docs/PROJECT_REPORT.md)

---

## 📝 License

This project is built for the **CodeAlpha Cloud Computing Internship** program.

---

## 👨‍💻 Author

Built with ❤️ for CodeAlpha Internship.
