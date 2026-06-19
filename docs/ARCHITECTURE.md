# Architecture Guide — CloudPass Bus Pass System

## System Architecture Overview

The CloudPass system follows a **three-tier architecture** deployed on cloud infrastructure for maximum scalability, reliability, and performance.

```
┌─────────────────────────────────────────────────────────────┐
│                    PRESENTATION TIER                         │
│  ┌───────────────────────────────────────────────────────┐  │
│  │              React SPA + Tailwind CSS                  │  │
│  │  ┌──────────┐ ┌──────────┐ ┌────────────┐            │  │
│  │  │   Auth   │ │   User   │ │   Admin    │            │  │
│  │  │  Pages   │ │Dashboard │ │ Dashboard  │            │  │
│  │  └──────────┘ └──────────┘ └────────────┘            │  │
│  │        Axios API Client + JWT Interceptor              │  │
│  └───────────────────────────────────────────────────────┘  │
│                           │                                  │
│                     HTTPS / REST                             │
│                           │                                  │
│                    APPLICATION TIER                           │
│  ┌───────────────────────────────────────────────────────┐  │
│  │             Express.js REST API Server                 │  │
│  │  ┌────────┐ ┌──────┐ ┌──────────┐ ┌──────────────┐   │  │
│  │  │ Helmet │ │ CORS │ │Rate Limit│ │   Morgan     │   │  │
│  │  └────────┘ └──────┘ └──────────┘ └──────────────┘   │  │
│  │  ┌────────────────────────────────────────────────┐   │  │
│  │  │              Middleware Layer                    │   │  │
│  │  │  JWT Auth → Role Check → Input Validation       │   │  │
│  │  └────────────────────────────────────────────────┘   │  │
│  │  ┌────────────────────────────────────────────────┐   │  │
│  │  │              Controller Layer                   │   │  │
│  │  │  Auth │ User │ Pass │ Route │ Pricing │ Admin   │   │  │
│  │  └────────────────────────────────────────────────┘   │  │
│  └───────────────────────────────────────────────────────┘  │
│                           │                                  │
│                     Mongoose ODM                             │
│                           │                                  │
│                      DATA TIER                               │
│  ┌───────────────────────────────────────────────────────┐  │
│  │               MongoDB Atlas Cluster                    │  │
│  │  ┌──────┐ ┌──────┐ ┌────────┐ ┌─────────┐           │  │
│  │  │Users │ │Passes│ │ Routes │ │ Pricing │           │  │
│  │  └──────┘ └──────┘ └────────┘ └─────────┘           │  │
│  │            Replica Set │ Auto Backups                  │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## Database Schema

### Entity Relationship Diagram

```
┌──────────────┐      ┌──────────────┐
│    Users     │      │    Routes    │
│──────────────│      │──────────────│
│ _id          │      │ _id          │
│ name         │      │ routeNumber  │
│ email        │◄──┐  │ origin       │
│ password     │   │  │ destination  │
│ phone        │   │  │ stops[]      │
│ role         │   │  │ distance     │
│ createdAt    │   │  │ isActive     │
└──────────────┘   │  └──────┬───────┘
       │           │         │
       │           │         │
       ▼           │         ▼
┌──────────────┐   │  ┌──────────────┐
│    Passes    │   │  │   Pricing    │
│──────────────│   │  │──────────────│
│ _id          │   │  │ _id          │
│ passId       │   │  │ routeId ─────┤──► Routes
│ userId ──────┤───┘  │ passType     │
│ routeId ─────┤──►   │ price        │
│ passType     │      │ validityDays │
│ status       │      │ isActive     │
│ price        │      └──────────────┘
│ startDate    │
│ expiryDate   │
│ qrCode       │
│ approvedBy ──┤───► Users (admin)
└──────────────┘
```

---

## Security Architecture

### Authentication Flow
```
1. Client → POST /auth/login (email, password)
2. Server → Validate credentials → bcrypt.compare()
3. Server → Generate JWT (userId, role) → Return token
4. Client → Store token in localStorage
5. Client → Attach "Bearer <token>" to all requests
6. Server → auth middleware → jwt.verify() → req.user
7. Server → admin middleware → req.user.role === 'admin'
```

### Security Layers
| Layer | Protection |
|-------|-----------|
| Network | Helmet (HTTP headers), CORS |
| Rate Limiting | 100 req/15min (API), 20 req/15min (Auth) |
| Authentication | JWT with configurable expiry |
| Authorization | Role-Based Access Control (RBAC) |
| Data | Input validation, Mongoose schema validation |
| Business | Server-side price validation, duplicate prevention |
| Password | Bcrypt with 12 salt rounds |

---

## Scalability Design

### Horizontal Scaling
- Stateless API server (JWT — no server-side sessions)
- MongoDB Atlas auto-scaling cluster
- Load balancer distributes traffic across instances

### Performance Optimizations
- Database indexing on frequently queried fields
- Connection pooling (maxPoolSize: 10)
- Parallel database queries in admin dashboard
- Client-side route-based code splitting potential

### High Availability
- MongoDB Atlas replica set (3 nodes)
- Health check endpoint for load balancer
- Automatic failover on database
- Rate limiting prevents DoS attacks
