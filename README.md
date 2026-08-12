# FlyRank Widget Platform

A multi-tenant embeddable widget platform built as part of the FlyRank AI Internship Capstone.

The platform allows authenticated users to create and manage widgets, embed them into external websites, collect form submissions, enrich submissions with geographic information, and view submission analytics through a protected dashboard.

---

## Features

- User registration and authentication
- JWT-based authentication
- Multi-tenant architecture
- Tenant isolation
- Widget CRUD operations
- Public widget configuration
- Embeddable JavaScript widget
- Dynamic form rendering
- Submission collection
- Server-side validation
- Honeypot spam protection
- IP-based rate limiting
- Widget-based rate limiting
- Geo enrichment
- Geo provider fallback
- Webhook side effects
- Graceful failure for non-critical services
- Dashboard submissions
- Dashboard analytics
- Swagger / OpenAPI documentation

---

## Technologies

- Node.js
- Express.js
- SQLite
- JavaScript
- JWT
- Swagger / OpenAPI
- HTML
- CSS
- Fetch API

---

# Project Architecture

The application follows a layered architecture:

```text
Request
   |
   v
Routes
   |
   v
Controllers
   |
   v
Services
   |
   v
Repositories
   |
   v
SQLite Database
```

Supporting layers:

```text
Middleware
Validators
Utils
External Services
```

---

# Project Structure

```text
flyrank-capstone-widget-platform/
│
├── customer-site/
│
├── database/
│   ├── migrations/
│   │   └── 001_initial.sql
│   └── app.db
│
├── public/
│   └── widget.v1.js
│
├── src/
│   ├── config/
│   │
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── widget.controller.js
│   │   └── dashboard.controller.js
│   │
│   ├── middleware/
│   │   └── auth.middleware.js
│   │
│   ├── repositories/
│   │   ├── auth.repository.js
│   │   ├── widget.repository.js
│   │   └── dashboard.repository.js
│   │
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── widget.routes.js
│   │   └── dashboard.routes.js
│   │
│   ├── services/
│   │   ├── auth.service.js
│   │   ├── widget.service.js
│   │   ├── submission.service.js
│   │   ├── geo.service.js
│   │   ├── webhook.service.js
│   │   └── dashboard.service.js
│   │
│   ├── validators/
│   │   ├── auth.validator.js
│   │   ├── widget.validator.js
│   │   └── submission.validator.js
│   │
│   ├── utils/
│   │
│   ├── app.js
│   └── server.js
│
├── .env
├── .env.example
├── .gitignore
├── package.json
├── swagger.yaml
├── README.md
└── EVIDENCE.md
```

---

# Installation

## 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

## 2. Enter the project directory

```bash
cd flyrank-capstone-widget-platform
```

## 3. Install dependencies

```bash
npm install
```

---

# Environment Variables

Create a `.env` file in the project root.

Example:

```env
PORT=3000
JWT_SECRET=your_secret_key
WEBHOOK_URL=
```

Do not commit the real `.env` file to GitHub.

Use `.env.example` for sharing the required environment variable names.

---

# Running the Application

Start the server with:

```bash
node src/server.js
```

The server should run on:

```text
http://localhost:3000
```

---

# Health Check

The application provides a health endpoint:

```http
GET /health
```

Example response:

```json
{
  "status": "ok"
}
```

---

# Authentication

The API uses JWT authentication for protected resources.

## Register

```http
POST /auth/register
```

Example:

```json
{
  "email": "ahmed@gmail.com",
  "password": "123456"
}
```

---

## Login

```http
POST /auth/login
```

Example:

```json
{
  "email": "ahmed@gmail.com",
  "password": "123456"
}
```

The login endpoint returns a JWT token.

Protected requests use:

```http
Authorization: Bearer YOUR_TOKEN
```

---

# Multi-Tenancy

Each user belongs to a tenant.

Widgets and submissions are associated with the corresponding tenant.

Protected dashboard and widget operations use the authenticated user's tenant information rather than trusting a tenant ID supplied by the client.

This prevents users from directly requesting another tenant's data.

---

# Widget API

Authenticated users can manage their widgets.

## Create Widget

```http
POST /widgets
```

Example:

```json
{
  "type": "contact",
  "title": "Contact Us",
  "description": "Send us a message",
  "formFields": [
    {
      "name": "name",
      "type": "text",
      "required": true
    },
    {
      "name": "email",
      "type": "email",
      "required": true
    }
  ],
  "buttonText": "Send Now"
}
```

---

## Get Widgets

```http
GET /widgets
```

Returns widgets belonging to the authenticated tenant.

---

## Get Widget

```http
GET /widgets/:id
```

---

## Update Widget

```http
PATCH /widgets/:id
```

---

## Delete Widget

```http
DELETE /widgets/:id
```

---

# Public Widget Configuration

The public widget configuration can be retrieved without authentication:

```http
GET /widgets/:publicId/config
```

The response contains the configuration required by the embeddable widget.

---

# Embeddable Widget

The platform provides a JavaScript widget that can be embedded into another website.

The widget:

1. Reads the public widget ID.
2. Requests the widget configuration.
3. Dynamically creates the form.
4. Displays the configured fields.
5. Sends the submission to the API.
6. Displays the submission result.

Example:

```html
<script
  src="YOUR_WIDGET_SCRIPT_URL"
  data-widget-id="YOUR_PUBLIC_ID">
</script>
```

---

# Submission API

External websites submit widget data using:

```http
POST /submissions
```

Example:

```json
{
  "publicId": "YOUR_PUBLIC_ID",
  "data": {
    "name": "Ahmed",
    "email": "ahmed@example.com"
  }
}
```

A successful submission is stored in the database.

---

# Submission Processing

The submission pipeline is:

```text
POST /submissions
        |
        v
Rate Limiting
        |
        v
Widget Lookup
        |
        v
Validation
        |
        v
Honeypot Check
        |
        v
Geo Enrichment
        |
        v
Database Storage
        |
        v
Webhook
        |
        v
201 Created
```

---

# Validation

Submission data is validated against the widget's configured form fields.

Invalid data is rejected with an appropriate client error.

Required fields are checked before the submission is stored.

---

# Honeypot Spam Protection

The embeddable widget contains a hidden honeypot field.

Normal users do not interact with this field.

If the hidden field contains a value, the request is considered spam and is rejected.

Example:

```json
{
  "publicId": "YOUR_PUBLIC_ID",
  "data": {
    "name": "Ahmed",
    "email": "ahmed@example.com",
    "_hp": "bot"
  }
}
```

The request is rejected.

The honeypot value is not stored as normal submission data.

---

# Rate Limiting

The submission endpoint is protected against excessive requests.

Rate limiting helps prevent:

- Spam
- Request flooding
- Abuse
- Excessive submission traffic

When the configured limit is exceeded, the API returns:

```text
429 Too Many Requests
```

---

# Geo Enrichment

The platform attempts to enrich the submission IP address with:

- Country
- City

The architecture supports a primary Geo provider and a fallback provider.

The flow is:

```text
IP Address
    |
    v
Provider A
    |
    | failure
    v
Provider B
    |
    | failure
    v
country = null
city = null
```

Geo enrichment is non-critical.

If Geo enrichment fails, the submission can still be successfully stored.

---

# Webhook

After a successful submission, the application can send a webhook notification.

The webhook is configured using:

```env
WEBHOOK_URL=
```

The webhook payload contains the submission event and submission information.

Webhook failure does not invalidate an already stored submission.

The intended flow is:

```text
Submission
    |
    v
Database Save
    |
    v
Webhook
    |
    +---- Success
    |
    +---- Failure
             |
             v
       Submission remains successful
```

---

# Dashboard

Authenticated users can access dashboard information.

## Get Submissions

```http
GET /dashboard/submissions
```

The endpoint returns submissions belonging to the authenticated tenant.

---

## Dashboard Statistics

```http
GET /dashboard/stats
```

The statistics endpoint provides:

- Total submissions
- Submissions per widget
- Submissions over time
- Country breakdown
- City breakdown

Example structure:

```json
{
  "data": {
    "totalSubmissions": 10,
    "perWidget": [],
    "overTime": [],
    "countries": [],
    "cities": []
  }
}
```

---

# Swagger Documentation

Interactive API documentation is available at:

```text
http://localhost:3000/api-docs
```

The Swagger specification is stored in:

```text
swagger.yaml
```

Swagger documents the main API endpoints and authentication requirements.

---

# Database

The project uses SQLite for local development.

Database migration files are stored in:

```text
database/migrations/
```

The main database contains:

```text
tenants
users
widgets
submissions
```

Relationships are enforced using foreign keys.

---

# API Summary

## Authentication

```text
POST /auth/register
POST /auth/login
```

## Widgets

```text
POST   /widgets
GET    /widgets
GET    /widgets/:id
PATCH  /widgets/:id
DELETE /widgets/:id
```

## Public Widget

```text
GET /widgets/:publicId/config
```

## Submissions

```text
POST /submissions
```

## Dashboard

```text
GET /dashboard/submissions
GET /dashboard/stats
```

## Health

```text
GET /health
```

## Documentation

```text
GET /api-docs
```

---

# Error Handling

The API uses HTTP status codes to communicate request results.

Common responses include:

```text
200 OK
201 Created
400 Bad Request
401 Unauthorized
404 Not Found
413 Payload Too Large
429 Too Many Requests
500 Internal Server Error
```

---

# Testing

The API can be tested using Postman.

Important test cases include:

- Successful registration
- Successful login
- Invalid login
- Accessing protected routes without authentication
- Widget creation
- Widget retrieval
- Widget update
- Widget deletion
- Public widget configuration
- Successful submission
- Invalid submission
- Honeypot spam request
- Rate limit violation
- Geo provider failure
- Webhook failure
- Dashboard access
- Tenant isolation

---

# Customer Demo

The project includes a customer website used to demonstrate the embeddable widget.

The customer site loads the widget dynamically and allows users to submit form data.

---

# Security Notes

- JWT is used for authentication.
- Tenant information is derived from the authenticated user.
- `.env` should not be committed.
- Submission data is validated server-side.
- Rate limiting protects the submission endpoint.
- Honeypot protection helps detect automated spam.
- Secondary services such as Geo enrichment and Webhooks are isolated from the critical submission path.

---

# Capstone

This project was developed as part of the FlyRank AI Internship Capstone.

The implementation covers the widget platform, authentication, submissions, abuse protection, Geo enrichment, webhook side effects, dashboard functionality, analytics, and API documentation.