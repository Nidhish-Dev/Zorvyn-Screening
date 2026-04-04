#  Finance Data Processing and Access Control Backend API

Node.js + Express + MongoDB backend for role-based financial management with dashboard analytics.

## Tech Stack

- Node.js / Express
- MongoDB / Mongoose
- JWT authentication
- Joi validation

## Setup

1. Install dependencies:
   - `npm install`
2. Create `.env` file:
   - `MONGO_URI=<your_mongodb_connection_string>`
   - `JWT_SECRET=<your_secret>`
   - `PORT=3000` (optional)
3. Run:
   - `npm run dev`

Base URL: `http://localhost:<PORT>/api` (example: `http://localhost:3000/api`)

## Role Model

- `viewer`
  - Can access dashboard summary APIs
  - Cannot access records CRUD APIs
- `analyst`
  - Can access dashboard summary APIs
  - Can read records list
  - Cannot create/update/delete records
- `admin`
  - Full records CRUD
  - Full user management (create/list/update role/status)

## Core APIs

### 1) User and Role Management

- `POST /auth/register` - register a user (`name`, `email`, `password`, `role`)
- `POST /auth/login` - login and get JWT
- `POST /users` (admin) - create/manage users with role + status
- `GET /users` (admin) - list users with filters:
  - `page`, `limit`, `role`, `status`, `search`
- `PUT /users/:id` (admin) - update:
  - `role`, `status`

### 2) Financial Records Management

- `GET /records` (analyst/admin) - list with filters:
  - `page`, `limit`, `type`, `category`, `startDate`, `endDate`, `search`
- `POST /records` (admin) - create record
- `PUT /records/:id` (admin) - update record
- `DELETE /records/:id` (admin) - delete record

Record fields:
- `amount`
- `type` (`income` or `expense`)
- `category`
- `date`
- `description`

### 3) Dashboard Summary APIs

- `GET /dashboard/summary` (all authenticated users)
  - total income
  - total expenses
  - net balance
  - category-wise totals
  - recent activity
  - monthly trends
  - weekly trends

## Access Control Logic

Access is enforced at backend middleware level:
- `authMiddleware` validates JWT and injects `req.user`
- `roleMiddleware([...roles])` enforces endpoint permissions

Examples:
- Viewer blocked from record mutation/list APIs
- Analyst blocked from create/update/delete record APIs
- Admin allowed full records + users management

## Validation and Error Handling

- Joi request validation in auth, user, and record operations
- Centralized error handler with proper status codes
- Common responses:
  - `400` validation errors
  - `401` unauthenticated
  - `403` unauthorized role
  - `404` resource/route not found
  - `500` server errors

## Data Persistence

- MongoDB persistence via Mongoose models:
  - `User`
  - `FinancialRecord`

## Optional Enhancements Included

- JWT authentication
- Pagination on user and record listing APIs
- Search support (`search` query param)
- Health endpoint: `GET /health`

## Project Structure

- `models/` - Mongoose schemas
- `controllers/` - request handling + business rules
- `routes/` - API routes
- `middleware/` - auth, role enforcement, validation
- `services/` - dashboard aggregation logic
- `utils/` - shared utilities (`ApiError`)

