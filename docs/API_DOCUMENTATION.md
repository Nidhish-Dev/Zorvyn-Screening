# Zorvyn API Documentation

## Overview

Zorvyn is a financial record management API built with Express.js and MongoDB. It provides authentication, record management, dashboard analytics, and user administration capabilities.

**Base URL:** `http://localhost:5000/api`

**API Version:** 1.0.0

---

## Table of Contents

1. [Authentication Endpoints](#authentication-endpoints)
2. [Records Endpoints](#records-endpoints)
3. [Dashboard Endpoints](#dashboard-endpoints)
4. [Users Management Endpoints](#users-management-endpoints)
5. [Authentication & Authorization](#authentication--authorization)
6. [Error Handling](#error-handling)
7. [Response Formats](#response-formats)

---

## Authentication Endpoints

### Register User

**Endpoint:** `POST /api/auth/register`

**Description:** Register a new user account

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "role": "viewer"
}
```

**Request Parameters:**
| Field | Type | Required | Validation | Description |
|-------|------|----------|-----------|-------------|
| name | string | Yes | 2-60 characters, trimmed | User's full name |
| email | string | Yes | Valid email format | User's email address |
| password | string | Yes | Minimum 6 characters | User's password |
| role | string | No | 'viewer', 'analyst', 'admin' | Default: 'viewer' |

**Success Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "viewer"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
- `400 Bad Request` - Invalid input or user already exists
- `500 Internal Server Error` - Server error

**Example cURL:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securePassword123",
    "role": "viewer"
  }'
```

---

### Login User

**Endpoint:** `POST /api/auth/login`

**Description:** Authenticate user and receive JWT token

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Request Parameters:**
| Field | Type | Required | Validation | Description |
|-------|------|----------|-----------|-------------|
| email | string | Yes | Valid email format | User's email address |
| password | string | Yes | - | User's password |

**Success Response (200):**
```json
{
  "success": true,
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "viewer"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Responses:**
- `400 Bad Request` - Invalid input format
- `401 Unauthorized` - Invalid email or password
- `403 Forbidden` - User account is inactive

**Example cURL:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "securePassword123"
  }'
```

---

## Records Endpoints

> **Authentication Required:** All endpoints require JWT token in `Authorization` header

### Get All Records

**Endpoint:** `GET /api/records`

**Description:** Retrieve financial records with filtering, search, and pagination

**Required Roles:** analyst, admin

**Query Parameters:**
| Parameter | Type | Default | Range | Description |
|-----------|------|---------|-------|-------------|
| page | integer | 1 | ≥ 1 | Page number for pagination |
| limit | integer | 10 | 1-100 | Records per page |
| type | string | - | 'income', 'expense' | Filter by record type |
| category | string | - | - | Filter by category (case-insensitive) |
| startDate | date (ISO) | - | - | Filter records from this date |
| endDate | date (ISO) | - | - | Filter records until this date |
| search | string | - | - | Search in category and description |

**Success Response (200):**
```json
{
  "success": true,
  "records": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "userId": "507f1f77bcf86cd799439010",
      "amount": 5000,
      "type": "income",
      "category": "Salary",
      "date": "2026-04-01T00:00:00.000Z",
      "description": "Monthly salary",
      "createdAt": "2026-04-01T10:30:00.000Z",
      "updatedAt": "2026-04-01T10:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "totalPages": 5
  }
}
```

**Error Responses:**
- `400 Bad Request` - Invalid pagination parameters
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Insufficient permissions

**Example cURL:**
```bash
curl -X GET "http://localhost:5000/api/records?page=1&limit=10&type=income&startDate=2026-01-01" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

### Create Record

**Endpoint:** `POST /api/records`

**Description:** Create a new financial record

**Required Roles:** admin

**Request Body:**
```json
{
  "amount": 5000,
  "type": "income",
  "category": "Salary",
  "date": "2026-04-01",
  "description": "Monthly salary"
}
```

**Request Parameters:**
| Field | Type | Required | Validation | Description |
|-------|------|----------|-----------|-------------|
| amount | number | Yes | Positive number | Transaction amount |
| type | string | Yes | 'income', 'expense' | Type of transaction |
| category | string | Yes | 2-50 characters | Transaction category |
| date | date | Yes | Valid ISO date | Transaction date |
| description | string | No | Max 300 characters | Additional details |

**Success Response (201):**
```json
{
  "success": true,
  "record": {
    "_id": "507f1f77bcf86cd799439011",
    "userId": "507f1f77bcf86cd799439010",
    "amount": 5000,
    "type": "income",
    "category": "Salary",
    "date": "2026-04-01T00:00:00.000Z",
    "description": "Monthly salary",
    "createdAt": "2026-04-01T10:30:00.000Z",
    "updatedAt": "2026-04-01T10:30:00.000Z"
  }
}
```

**Error Responses:**
- `400 Bad Request` - Invalid input data
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Insufficient permissions

**Example cURL:**
```bash
curl -X POST http://localhost:5000/api/records \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 5000,
    "type": "income",
    "category": "Salary",
    "date": "2026-04-01",
    "description": "Monthly salary"
  }'
```

---

### Update Record

**Endpoint:** `PUT /api/records/:id`

**Description:** Update an existing financial record

**Required Roles:** admin

**URL Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | string | Record ID (MongoDB ObjectId) |

**Request Body:** (All fields optional, at least one required)
```json
{
  "amount": 5500,
  "type": "income",
  "category": "Salary",
  "date": "2026-04-02",
  "description": "Updated salary info"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "record": {
    "_id": "507f1f77bcf86cd799439011",
    "userId": "507f1f77bcf86cd799439010",
    "amount": 5500,
    "type": "income",
    "category": "Salary",
    "date": "2026-04-02T00:00:00.000Z",
    "description": "Updated salary info",
    "createdAt": "2026-04-01T10:30:00.000Z",
    "updatedAt": "2026-04-01T11:00:00.000Z"
  }
}
```

**Error Responses:**
- `400 Bad Request` - Invalid input data
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Record not found or doesn't belong to user

**Example cURL:**
```bash
curl -X PUT http://localhost:5000/api/records/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 5500,
    "description": "Updated salary"
  }'
```

---

### Delete Record

**Endpoint:** `DELETE /api/records/:id`

**Description:** Delete a financial record

**Required Roles:** admin

**URL Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | string | Record ID (MongoDB ObjectId) |

**Success Response (200):**
```json
{
  "success": true,
  "message": "Record deleted successfully"
}
```

**Error Responses:**
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Record not found or doesn't belong to user

**Example cURL:**
```bash
curl -X DELETE http://localhost:5000/api/records/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Dashboard Endpoints

> **Authentication Required:** All endpoints require JWT token in `Authorization` header

### Get Dashboard Summary

**Endpoint:** `GET /api/dashboard/summary`

**Description:** Get financial summary and analytics for the authenticated user

**Success Response (200):**
```json
{
  "success": true,
  "summary": {
    "totalIncome": 15000,
    "totalExpense": 8500,
    "netBalance": 6500,
    "recordCount": 45,
    "incomeCount": 20,
    "expenseCount": 25,
    "topCategories": [
      {
        "category": "Salary",
        "amount": 10000,
        "count": 2
      },
      {
        "category": "Groceries",
        "amount": 2500,
        "count": 10
      }
    ],
    "monthlyTrend": [
      {
        "month": "2026-01",
        "income": 5000,
        "expense": 2000
      },
      {
        "month": "2026-02",
        "income": 5000,
        "expense": 3500
      },
      {
        "month": "2026-03",
        "income": 5000,
        "expense": 3000
      }
    ]
  }
}
```

**Error Responses:**
- `401 Unauthorized` - Missing or invalid token

**Example cURL:**
```bash
curl -X GET http://localhost:5000/api/dashboard/summary \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Users Management Endpoints

> **Authentication Required:** All endpoints require JWT token in `Authorization` header
> **Required Role:** admin

### Create User

**Endpoint:** `POST /api/users`

**Description:** Create a new user (admin only)

**Request Body:**
```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "securePassword123",
  "role": "analyst",
  "status": "active"
}
```

**Request Parameters:**
| Field | Type | Required | Validation | Description |
|-------|------|----------|-----------|-------------|
| name | string | Yes | 2-60 characters | User's full name |
| email | string | Yes | Valid email format | User's email address |
| password | string | Yes | Minimum 6 characters | User's password |
| role | string | No | 'viewer', 'analyst', 'admin' | Default: 'viewer' |
| status | string | No | 'active', 'inactive' | Default: 'active' |

**Success Response (201):**
```json
{
  "success": true,
  "message": "User created successfully",
  "user": {
    "id": "507f1f77bcf86cd799439012",
    "name": "Jane Smith",
    "email": "jane@example.com",
    "role": "analyst",
    "status": "active"
  }
}
```

**Error Responses:**
- `400 Bad Request` - Invalid input or user already exists
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Insufficient permissions

**Example cURL:**
```bash
curl -X POST http://localhost:5000/api/users \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith",
    "email": "jane@example.com",
    "password": "securePassword123",
    "role": "analyst",
    "status": "active"
  }'
```

---

### Get All Users

**Endpoint:** `GET /api/users`

**Description:** Retrieve all users with filtering and pagination (admin only)

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | integer | 1 | Page number for pagination |
| limit | integer | 20 | Users per page (max 100) |
| role | string | - | Filter by role: 'viewer', 'analyst', 'admin' |
| status | string | - | Filter by status: 'active', 'inactive' |
| search | string | - | Search by name or email |

**Success Response (200):**
```json
{
  "success": true,
  "users": [
    {
      "_id": "507f1f77bcf86cd799439010",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "viewer",
      "status": "active",
      "createdAt": "2026-04-01T10:30:00.000Z"
    },
    {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Jane Smith",
      "email": "jane@example.com",
      "role": "analyst",
      "status": "active",
      "createdAt": "2026-04-02T10:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 5,
    "totalPages": 1
  }
}
```

**Error Responses:**
- `400 Bad Request` - Invalid pagination parameters
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Insufficient permissions

**Example cURL:**
```bash
curl -X GET "http://localhost:5000/api/users?page=1&limit=20&role=analyst" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

### Update User

**Endpoint:** `PUT /api/users/:id`

**Description:** Update user role and status (admin only)

**URL Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | string | User ID (MongoDB ObjectId) |

**Request Body:** (At least one field required)
```json
{
  "role": "analyst",
  "status": "inactive"
}
```

**Request Parameters:**
| Field | Type | Required | Validation | Description |
|-------|------|----------|-----------|-------------|
| role | string | No | 'viewer', 'analyst', 'admin' | User's role |
| status | string | No | 'active', 'inactive' | User's account status |

**Success Response (200):**
```json
{
  "success": true,
  "message": "User updated",
  "user": {
    "id": "507f1f77bcf86cd799439010",
    "role": "analyst",
    "status": "inactive"
  }
}
```

**Error Responses:**
- `400 Bad Request` - Invalid input data
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - User not found

**Example cURL:**
```bash
curl -X PUT http://localhost:5000/api/users/507f1f77bcf86cd799439010 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "role": "analyst",
    "status": "active"
  }'
```

---

## Authentication & Authorization

### JWT Token

- **Token Type:** Bearer Token
- **Format:** Include in the `Authorization` header as: `Authorization: Bearer <token>`
- **Expiry:** 7 days
- **Algorithm:** HS256

### Role-Based Access Control (RBAC)

| Role | Permissions |
|------|------------|
| **viewer** | Can view own records |
| **analyst** | Can view all records |
| **admin** | Can create, read, update, delete records; manage users |

### How to Use JWT Token

1. **Register** or **Login** to get a token
2. **Include token** in all subsequent requests:
   ```
   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

---

## Error Handling

### Standard Error Response Format

```json
{
  "success": false,
  "message": "Error description"
}
```

### HTTP Status Codes

| Status | Meaning |
|--------|---------|
| `200` | OK - Request succeeded |
| `201` | Created - Resource created successfully |
| `400` | Bad Request - Invalid input data |
| `401` | Unauthorized - Missing or invalid JWT token |
| `403` | Forbidden - Insufficient permissions |
| `404` | Not Found - Resource not found |
| `500` | Internal Server Error - Server-side error |

### Common Error Messages

| Code | Message | Solution |
|------|---------|----------|
| `400` | "Invalid email or password" | Check email format and password length |
| `400` | "User with this email already exists" | Use a different email address |
| `401` | "Invalid email or password" | Verify credentials |
| `403` | "Your account is inactive" | Contact admin to activate account |
| `404` | "Record not found or not yours" | Verify record ID exists |

---

## Response Formats

### Success Response
```json
{
  "success": true,
  "data": {},
  "message": "Optional message"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description"
}
```

### Paginated Response
```json
{
  "success": true,
  "records": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

---

## Rate Limiting & Best Practices

- Include proper `Content-Type: application/json` header for POST/PUT requests
- Always validate input on the client side before sending
- Store JWT tokens securely (not in localStorage for sensitive apps)
- Refresh or re-login if token expires
- Use HTTPS in production

---

## Support & Troubleshooting

**CORS Issues?**
- Frontend must be running on: `http://localhost:5500` or `http://127.0.0.1:5500`
- API is configured to accept requests from these origins

**JWT Token Expired?**
- Log in again to get a new token
- Token expires after 7 days

**Permission Denied?**
- Check your user role and endpoint requirements
- Verify token is valid and not corrupted

---

**Last Updated:** April 4, 2026
**API Version:** 1.0.0
