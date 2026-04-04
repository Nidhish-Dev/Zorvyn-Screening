# Zorvyn API - Quick Start Guide

## 📚 Documentation Files

This directory contains complete API documentation for the Zorvyn application.

### Files in this directory:

1. **API_DOCUMENTATION.md** - Complete API reference with all endpoints, request/response examples, and error codes
2. **swagger.json** - OpenAPI specification for interactive API testing
3. **QUICK_START.md** - This file

---

## 🚀 Getting Started

### 1. Start the API Server

```bash
npm start
# or for development with auto-reload
npm run dev
```

The API will be available at `http://localhost:5000/api`

### 2. View API Documentation

**Option A: Read the Markdown Documentation**
- Open `API_DOCUMENTATION.md` in any text editor
- Contains all endpoints, request/response examples, error codes

**Option B: Use Swagger UI (Interactive)**
Follow the setup instructions below to use the interactive Swagger UI.

---

## 🔧 Setting Up Swagger UI (Interactive API Testing)

### Option 1: Quick Setup with npx (Recommended)

```bash
# Install swagger-ui-express and cors (if not already installed)
npm install swagger-ui-express

# Run this command in your project root
npx swagger-ui-express --swagger-file=./docs/swagger.json --server http://localhost:5000
```

Then visit: **http://localhost:3456**

### Option 2: Add Swagger UI to Your Express Server

1. Install dependencies:
```bash
npm install swagger-ui-express
```

2. Add to `server.js`:
```javascript
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./docs/swagger.json');

// Add this after your route definitions
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
```

3. Restart the server and visit: **http://localhost:5000/api-docs**

### Option 3: Use Online Swagger Editor

1. Visit: https://editor.swagger.io
2. Click "File" > "Import URL"
3. Paste your local API URL (will need a server running with CORS)
4. Or copy-paste the contents of `swagger.json`

---

## 📋 API Endpoints Overview

### Authentication (No token required)
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token

### Records (Token required)
- `GET /api/records` - Get all records (analyst, admin)
- `POST /api/records` - Create record (admin only)
- `PUT /api/records/:id` - Update record (admin only)
- `DELETE /api/records/:id` - Delete record (admin only)

### Dashboard (Token required)
- `GET /api/dashboard/summary` - Get dashboard analytics

### Users (Token required, admin only)
- `POST /api/users` - Create user
- `GET /api/users` - Get all users
- `PUT /api/users/:id` - Update user

---

## 🔐 Getting Your API Token

### Using cURL:

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

You'll receive a response with a `token` field. Use this token in subsequent requests.

### Using the Token:

```bash
curl -X GET http://localhost:5000/api/records \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 💡 Example: Complete Workflow

### 1. Register a User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Smith",
    "email": "alice@example.com",
    "password": "SecurePass123",
    "role": "analyst"
  }'
```

**Save the token from the response**

### 2. Create a Financial Record
```bash
TOKEN="your_token_here"

curl -X POST http://localhost:5000/api/records \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 5000,
    "type": "income",
    "category": "Salary",
    "date": "2026-04-01",
    "description": "Monthly salary"
  }'
```

### 3. Fetch Records with Filters
```bash
curl -X GET "http://localhost:5000/api/records?type=income&page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN"
```

### 4. Get Dashboard Summary
```bash
curl -X GET http://localhost:5000/api/dashboard/summary \
  -H "Authorization: Bearer $TOKEN"
```

---

## 🛡️ User Roles & Permissions

| Feature | Viewer | Analyst | Admin |
|---------|--------|---------|-------|
| View own records | ✅ | - | - |
| View all records | - | ✅ | ✅ |
| Create records | - | - | ✅ |
| Update records | - | - | ✅ |
| Delete records | - | - | ✅ |
| View dashboard | ✅ | ✅ | ✅ |
| Create users | - | - | ✅ |
| Manage users | - | - | ✅ |

---

## 🆘 Need Help?

### Common Issues

**"CORS policy blocked my request"**
- Make sure the frontend is running on port 5500
- The API server is running on port 5000
- Both servers need to be running

**"Invalid token or unauthorized"**
- Make sure you're including the token in the `Authorization` header
- Token format should be: `Bearer eyJhbGciOiJIUzI1NiIs...`
- Token might have expired (7 days), login again to get a new one

**"Insufficient permissions"**
- Check your user role matches the endpoint requirements
- Admin endpoints require admin role
- Analyst endpoints require analyst or admin role

### Debugging Tips

1. **Check server logs** - Look at console output from your running server
2. **Validate JSON** - Use an online JSON validator for request bodies
3. **Use Swagger UI** - It will highlight validation errors in real-time
4. **Read API_DOCUMENTATION.md** - Contains detailed error explanations

---

## 📊 Testing with Postman

1. Import `swagger.json` into Postman
2. Select an endpoint
3. Click "Authorization" tab
4. Select "Bearer Token" type
5. Paste your JWT token
6. Send the request

---

## 🔄 API Response Format

All responses follow this format:

**Success:**
```json
{
  "success": true,
  "data": {},
  "message": "Optional message"
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error description"
}
```

---

## 📝 Pagination

Endpoints with pagination support these query parameters:
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10-20, max: 100)

Response includes:
```json
{
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

---

## 🌐 API Endpoints Reference Table

| Method | Endpoint | Authentication | Role Required | Description |
|--------|----------|----------------|---------------|-------------|
| POST | /auth/register | ❌ | - | Register user |
| POST | /auth/login | ❌ | - | Login user |
| GET | /records | ✅ | analyst, admin | Get records |
| POST | /records | ✅ | admin | Create record |
| PUT | /records/:id | ✅ | admin | Update record |
| DELETE | /records/:id | ✅ | admin | Delete record |
| GET | /dashboard/summary | ✅ | any | Get summary |
| POST | /users | ✅ | admin | Create user |
| GET | /users | ✅ | admin | Get users |
| PUT | /users/:id | ✅ | admin | Update user |

---

## 🚀 Next Steps

1. Read the full [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for detailed endpoint information
2. Set up Swagger UI for interactive testing
3. Test endpoints using cURL, Postman, or Swagger UI
4. Integrate the API into your frontend application

---

**Last Updated:** April 4, 2026
**API Version:** 1.0.0
