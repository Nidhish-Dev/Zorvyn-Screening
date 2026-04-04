# 📚 Zorvyn API Documentation

Welcome to the Zorvyn API documentation! This folder contains comprehensive documentation for the Zorvyn Financial Record Management API.

## 📁 Files in This Directory

### 1. **QUICK_START.md** 🚀
**Start here!** A beginner-friendly guide to get you up and running with the API.

Contains:
- Getting started instructions
- How to set up Swagger UI
- Complete workflow examples
- Common issues and solutions
- Quick reference tables

**Best for:** New developers, quick setup, testing examples

---

### 2. **API_DOCUMENTATION.md** 📖
Complete technical reference for all API endpoints.

Contains:
- Detailed endpoint descriptions
- Request/response formats with examples
- Query parameters and headers
- Error codes and status codes
- Authentication & authorization details
- Role-based access control (RBAC)
- cURL examples for each endpoint
- Rate limiting and best practices

**Best for:** Development, integration, detailed reference

---

### 3. **swagger.json** 🔄
OpenAPI 3.0 specification file for interactive API documentation.

Contains:
- Machine-readable API specification
- Complete schema definitions
- All endpoints with request/response schemas

**How to use:**
- Import into **Swagger UI** for interactive testing
- Import into **Postman** for collection management
- View online at https://editor.swagger.io
- Use with `swagger-ui-express` for live documentation server

**Best for:** Interactive testing, integration with tools, auto-generated clients

---

## 🎯 Quick Navigation

### I want to... | Start with...
---|---
Get started quickly | [QUICK_START.md](QUICK_START.md)
Learn about an endpoint | [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
Test endpoints interactively | [swagger.json](swagger.json) + Swagger UI
Understand authentication | [API_DOCUMENTATION.md#authentication--authorization](API_DOCUMENTATION.md#authentication--authorization)
See code examples | [QUICK_START.md#-example-complete-workflow](QUICK_START.md#-example-complete-workflow)
Know error codes | [API_DOCUMENTATION.md#error-handling](API_DOCUMENTATION.md#error-handling)
Use with Postman | [QUICK_START.md#-testing-with-postman](QUICK_START.md#-testing-with-postman)

---

## 🔗 API Overview

The Zorvyn API provides:

### Authentication
- User registration with role assignment
- JWT-based authentication
- Token expiry and refresh

### Records Management
- CRUD operations for financial records
- Filtering by type, category, and date range
- Full-text search capability
- Pagination support

### Dashboard Analytics
- Financial summary (income, expenses, balance)
- Category analysis
- Monthly trends
- Record statistics

### User Management
- Create and manage users
- Role-based access control (viewer, analyst, admin)
- User status management
- User search and filtering

---

## 🚀 Getting Started in 3 Steps

### 1. Start the Server
```bash
npm start
```

### 2. Register & Login
```bash
# Get your JWT token
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "your@email.com", "password": "password"}'
```

### 3. Make API Calls
```bash
# Use your token in requests
curl -X GET http://localhost:5000/api/records \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🔐 Authentication

All endpoints except `/auth/register` and `/auth/login` require:
- JWT token in the `Authorization` header
- Format: `Authorization: Bearer <token>`
- Token expires after 7 days

---

## 📊 Endpoints at a Glance

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Get JWT token

### Records (Authenticated)
- `GET /api/records` - List records
- `POST /api/records` - Create record (admin)
- `PUT /api/records/:id` - Update record (admin)
- `DELETE /api/records/:id` - Delete record (admin)

### Dashboard (Authenticated)
- `GET /api/dashboard/summary` - Get analytics

### Users (Admin Only)
- `GET /api/users` - List users
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user

---

## 🛡️ Role-Based Access Control

| Endpoint | Viewer | Analyst | Admin |
|----------|--------|---------|-------|
| GET `/records` | Own only | All | All |
| POST `/records` | ❌ | ❌ | ✅ |
| PUT `/records/:id` | ❌ | ❌ | ✅ |
| DELETE `/records/:id` | ❌ | ❌ | ✅ |
| GET `/dashboard/summary` | ✅ | ✅ | ✅ |
| `/users/*` | ❌ | ❌ | ✅ |

---

## 🛠️ Tools & Testing

### API Testing Tools
- **Postman** - Import `swagger.json` for ready-made collections
- **Swagger UI** - Interactive documentation with try-it-out feature
- **cURL** - Command-line testing (examples in documentation)
- **VS Code REST Client** - Test directly from the editor

### Setup Swagger UI
```bash
npm install swagger-ui-express
```

Then add to server.js:
```javascript
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./docs/swagger.json');

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
```

Visit: `http://localhost:5000/api-docs`

---

## 📋 Response Formats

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

### Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Server Error

---

## 🔍 Common Scenarios

### Scenario 1: Register and Create a Record
1. **Register**: `POST /auth/register`
2. **Login**: `POST /auth/login` (get token)
3. **Create Record**: `POST /records` with token

**Note:** User needs admin role to create records

### Scenario 2: Analytics Dashboard
1. **Login**: `POST /auth/login` (any role)
2. **Get Summary**: `GET /dashboard/summary` with token

### Scenario 3: Manage Users (Admin)
1. **Login**: `POST /auth/login` (admin role)
2. **Create User**: `POST /users` with token
3. **Update User**: `PUT /users/:id` with token

---

## 🐛 Troubleshooting

### "CORS Blocked" Error
- Frontend must be on `http://127.0.0.1:5500` or `http://localhost:5500`
- API must be running on `http://localhost:5000`
- See server.js for CORS configuration

### "Unauthorized" Error
- Check token is valid and not expired
- Verify token format: `Bearer eyJhbGc...`
- Re-login to get a fresh token

### "Insufficient Permissions"
- Verify your user role matches endpoint requirements
- Admin endpoints → admin role
- Analyst endpoints → analyst or admin role

### "Record Not Found"
- Verify the record ID is correct
- Records are user-scoped (you can only access your own)

---

## 📚 Additional Resources

- **MongoDB Docs**: https://docs.mongodb.com
- **Express.js Docs**: https://expressjs.com
- **JWT Info**: https://jwt.io
- **OpenAPI Spec**: https://spec.openapis.org/

---

## 💬 Support

For issues or questions:
1. Check [QUICK_START.md](QUICK_START.md) troubleshooting section
2. Review [API_DOCUMENTATION.md](API_DOCUMENTATION.md) error codes
3. Check server console logs for detailed error messages
4. Verify request format matches documentation examples

---

## 📝 Documentation Info

- **Created**: April 4, 2026
- **API Version**: 1.0.0
- **Last Updated**: April 4, 2026
- **Status**: Complete and ready for production

---

Happy coding! 🚀
