# API Documentation — CloudPass Bus Pass System

## Base URL
```
Development: http://localhost:5000/api
Production: https://your-app.onrender.com/api
```

## Authentication
All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

---

## Auth Endpoints

### POST `/auth/register`
Register a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+91 9876543210"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": {
      "id": "60f7a...",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+91 9876543210",
      "role": "user",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    "token": "eyJhbGci..."
  }
}
```

### POST `/auth/login`
Login with email and password.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "token": "eyJhbGci..."
  }
}
```

### GET `/auth/me`
Get current authenticated user. **Requires: Token**

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": { ... }
  }
}
```

---

## User Endpoints

### GET `/users/profile`
Get user profile. **Requires: Token**

### PUT `/users/profile`
Update user profile. **Requires: Token**

**Request Body:**
```json
{
  "name": "Updated Name",
  "phone": "+91 9999999999"
}
```

### PUT `/users/change-password`
Change password. **Requires: Token**

**Request Body:**
```json
{
  "currentPassword": "oldpass123",
  "newPassword": "newpass456"
}
```

---

## Pass Endpoints

### POST `/passes/apply`
Apply for a new bus pass. **Requires: Token**

**Request Body:**
```json
{
  "routeId": "60f7a...",
  "passType": "monthly"
}
```

**Notes:**
- Price is validated server-side (cannot be manipulated)
- Duplicate active/pending passes for same route+type are prevented
- Pass types: `monthly`, `student`, `general`

### GET `/passes/my-passes`
Get all passes for the logged-in user. **Requires: Token**

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| status | string | Filter by status (active/pending/expired/rejected) |
| page | number | Page number (default: 1) |
| limit | number | Items per page (default: 10) |

### GET `/passes/:id`
Get a specific pass by ID. **Requires: Token**

### POST `/passes/:id/renew`
Renew an expired pass. **Requires: Token**

---

## Route Endpoints

### GET `/routes`
Get all bus routes. **Public**

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| active | boolean | Filter by active status |

### GET `/routes/:id`
Get a single route. **Public**

### POST `/routes`
Create a new route. **Requires: Admin**

**Request Body:**
```json
{
  "routeNumber": "R-106",
  "origin": "Point A",
  "destination": "Point B",
  "stops": ["Stop 1", "Stop 2"],
  "distance": 20.5
}
```

### PUT `/routes/:id`
Update a route. **Requires: Admin**

### DELETE `/routes/:id`
Delete a route. **Requires: Admin**

---

## Pricing Endpoints

### GET `/pricing`
Get all pricing rules. **Public**

### GET `/pricing/check`
Check price for a specific route and pass type. **Public**

**Query Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| routeId | string | Yes | Route ObjectId |
| passType | string | Yes | monthly/student/general |

### POST `/pricing`
Create a pricing rule. **Requires: Admin**

**Request Body:**
```json
{
  "routeId": "60f7a...",
  "passType": "monthly",
  "price": 750,
  "validityDays": 30
}
```

### PUT `/pricing/:id`
Update a pricing rule. **Requires: Admin**

### DELETE `/pricing/:id`
Delete a pricing rule. **Requires: Admin**

---

## Admin Endpoints

### GET `/admin/stats`
Get dashboard statistics. **Requires: Admin**

**Response includes:**
- Total users, passes, revenue
- Active/pending/expired/rejected pass counts
- Monthly revenue data (last 6 months)
- Pass type distribution
- Recent pass activity

### GET `/admin/users`
Get all users with pagination. **Requires: Admin**

**Query Parameters:** `page`, `limit`, `search`

### GET `/admin/passes`
Get all passes with filtering. **Requires: Admin**

**Query Parameters:** `status`, `passType`, `page`, `limit`

### PUT `/admin/passes/:id/approve`
Approve a pending pass request. **Requires: Admin**

**Effects:**
- Sets status to `active`
- Generates QR code
- Sets start and expiry dates
- Records approving admin

### PUT `/admin/passes/:id/reject`
Reject a pending pass request. **Requires: Admin**

**Request Body:**
```json
{
  "reason": "Incomplete documentation"
}
```

---

## Error Responses

All errors follow this format:
```json
{
  "success": false,
  "message": "Error description",
  "errors": [...]
}
```

### HTTP Status Codes
| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request / Validation Error |
| 401 | Unauthorized |
| 403 | Forbidden (insufficient role) |
| 404 | Not Found |
| 429 | Rate Limited |
| 500 | Server Error |
