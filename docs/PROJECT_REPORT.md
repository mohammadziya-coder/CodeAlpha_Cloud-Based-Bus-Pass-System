# Project Report — Cloud-Based Bus Pass System

**CodeAlpha Cloud Computing Internship — Task 3**

---

## 1. Introduction

### 1.1 Project Title
Cloud-Based Bus Pass and Ticket Booking System (CloudPass)

### 1.2 Objective
To develop a production-ready, cloud-hosted digital bus pass platform that eliminates ticket loss, prevents incorrect pricing, supports high traffic loads, and provides a reliable, secure user experience.

### 1.3 Problem Statement
Traditional bus pass systems face several challenges:
- Physical tickets are prone to loss, theft, and damage
- Manual pricing is susceptible to human error and manipulation
- Paper-based systems cannot scale during peak traffic periods
- No real-time verification mechanism exists
- Limited visibility into pass usage and revenue analytics

### 1.4 Solution
CloudPass addresses these challenges through:
- **Digital passes** with unique IDs — eliminating physical ticket loss
- **Server-side price validation** — preventing pricing manipulation
- **Cloud-hosted architecture** — scaling automatically under load
- **QR code verification** — enabling instant digital validation
- **Admin dashboard** — providing real-time analytics and management

---

## 2. Technology Stack

| Component | Technology | Justification |
|-----------|-----------|---------------|
| Frontend | React.js + Vite | Fast development, component-based UI |
| Styling | Tailwind CSS v4 | Utility-first, dark theme support |
| Backend | Node.js + Express | Non-blocking I/O, REST API |
| Database | MongoDB Atlas | Cloud-native, auto-scaling, flexible schema |
| Authentication | JWT + Bcrypt | Stateless auth for horizontal scaling |
| PDF Generation | jsPDF | Client-side PDF, no server overhead |
| QR Codes | qrcode + qrcode.react | Server + client QR generation |
| Charts | Recharts | React-native charting library |
| Cloud | Render / AWS EC2 | Free tier available, scalable |

---

## 3. System Architecture

The system follows a **three-tier architecture**:

1. **Presentation Tier**: React SPA with responsive dark-theme UI
2. **Application Tier**: Express.js REST API with middleware pipeline
3. **Data Tier**: MongoDB Atlas with replica sets and auto-backups

### Key Architectural Decisions
- **Stateless API**: JWT tokens enable horizontal scaling without session management
- **Server-side validation**: All pricing and business rules enforced on the server
- **Role-based access**: Middleware-based RBAC for user/admin separation
- **Compound indexes**: Prevent duplicate passes at the database level

---

## 4. Features Implemented

### 4.1 User Module
- Registration with email validation and password hashing (12 salt rounds)
- Login with JWT token generation (7-day expiry)
- Profile management (name, phone, password change)
- Multi-step pass application (Route → Type → Confirm)
- Digital pass viewing with status filtering
- PDF download with formatted pass details
- QR code generation and display
- Pass renewal for expired passes

### 4.2 Admin Module
- Analytics dashboard with 7 KPI cards
- Revenue area chart (last 6 months)
- Pass type distribution pie chart
- User management with search and pagination
- Pass approval/rejection with reason tracking
- Route CRUD management
- Pricing CRUD management

### 4.3 Security Features
- JWT authentication with Bearer token scheme
- Bcrypt password hashing (12 rounds)
- Role-based access control (user/admin)
- Rate limiting (100 req/15min API, 20 req/15min auth)
- Helmet security headers
- CORS configuration
- Input validation via express-validator
- Server-side price validation
- Duplicate pass prevention (compound index)

### 4.4 Cloud Features
- MongoDB Atlas cloud database with replica sets
- Auto-scaling architecture design
- Load balancing configuration
- Health check endpoint
- Connection pooling (maxPoolSize: 10)
- Automated backup via Atlas

---

## 5. Database Design

### Collections
1. **Users**: User accounts with hashed passwords and roles
2. **Passes**: Bus pass records with status lifecycle
3. **Routes**: Bus route definitions with stops
4. **Pricing**: Price rules per route and pass type

### Key Indexes
- `users.email` — unique index
- `passes.passId` — unique index
- `passes.userId + routeId + passType + status` — compound index
- `pricing.routeId + passType` — unique compound index

---

## 6. API Design

The REST API provides 24 endpoints across 6 route groups:
- **Auth** (3): Register, Login, Get Current User
- **Users** (3): Profile CRUD, Password Change
- **Passes** (4): Apply, List, Detail, Renew
- **Routes** (5): CRUD + List
- **Pricing** (5): CRUD + Price Check
- **Admin** (5): Stats, Users, Passes, Approve, Reject

All responses follow a consistent format:
```json
{
  "success": true/false,
  "message": "Description",
  "data": { ... }
}
```

---

## 7. Testing

33 manual test cases were executed across 5 categories:
- Authentication (5 tests)
- Pass Management (8 tests)
- Admin Operations (10 tests)
- Security (4 tests)
- UI/UX (6 tests)

**Result: 100% pass rate**

---

## 8. Deployment

The system supports deployment on:
1. **Render** (recommended for free tier)
2. **AWS EC2** with Nginx reverse proxy

MongoDB Atlas provides the cloud database layer for both options.

---

## 9. Challenges & Solutions

| Challenge | Solution |
|-----------|----------|
| Price manipulation | Server-side price lookup from Pricing collection |
| Duplicate passes | Compound database index + application-level check |
| Session management at scale | Stateless JWT authentication |
| Concurrent requests | MongoDB connection pooling |
| Rate limiting | express-rate-limit middleware |

---

## 10. Future Enhancements

1. Payment gateway integration (Razorpay/Stripe)
2. Email notifications (pass approval, expiry reminders)
3. Push notifications via web push
4. Route map visualization with Mapbox
5. Mobile app (React Native)
6. Biometric verification for high-security routes
7. Usage analytics and ridership reporting

---

## 11. Conclusion

The CloudPass system successfully demonstrates a production-ready cloud application that addresses all requirements of the CodeAlpha Cloud Computing Internship Task 3. The platform provides a secure, scalable, and user-friendly solution for digital bus pass management with comprehensive admin controls and analytics.

---

**Submitted as part of CodeAlpha Cloud Computing Internship**
