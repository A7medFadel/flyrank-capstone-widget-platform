# FlyRank Capstone - Evidence

This document provides evidence for the main implemented requirements of the FlyRank Widget Platform.

---

# 1. Authentication

## Register

Endpoint:

```http
POST /auth/register
```

Expected successful result:

```text
201 Created
```

Evidence to capture:

- Postman request
- Successful response
- Created user

---

## Login

Endpoint:

```http
POST /auth/login
```

Expected successful result:

```text
200 OK
```

The response contains a JWT token.

Evidence to capture:

- Login request
- Login response
- Returned JWT

---

# 2. Protected Routes

Protected endpoints require:

```http
Authorization: Bearer <JWT>
```

Test:

```http
GET /dashboard/submissions
```

without a token.

Expected:

```text
401 Unauthorized
```

Evidence:

- Screenshot of request without token
- Screenshot showing 401 response

---

# 3. Tenant Isolation

The application uses the authenticated user's tenant.

A tenant should only be able to access its own:

- Widgets
- Submissions
- Dashboard data

Test scenario:

```text
Tenant A
   |
   +-- Widget A
   +-- Submission A

Tenant B
   |
   +-- Widget B
   +-- Submission B
```

Tenant A must not be able to access Tenant B's protected resources.

Evidence:

- Tenant A login
- Tenant B login
- Requests showing tenant-specific data
- Cross-tenant access rejection

---

# 4. Widget CRUD

The following endpoints are implemented:

```text
POST   /widgets
GET    /widgets
GET    /widgets/:id
PATCH  /widgets/:id
DELETE /widgets/:id
```

## Create Widget

Expected:

```text
201 Created
```

Evidence:

- Request body
- Successful response
- Returned widget information

---

## Get Widgets

Expected:

```text
200 OK
```

Evidence:

- GET request
- Widget list response

---

## Get Widget

Expected:

```text
200 OK
```

Evidence:

- GET `/widgets/:id`
- Widget response

---

## Update Widget

Expected:

```text
200 OK
```

Evidence:

- PATCH request
- Updated widget response

---

## Delete Widget

Expected:

```text
200 OK
```

Evidence:

- DELETE request
- Successful deletion response

---

# 5. Public Widget Configuration

Endpoint:

```http
GET /widgets/:publicId/config
```

This endpoint is public and does not require JWT authentication.

Evidence:

- Request without Authorization
- Successful configuration response

---

# 6. Embeddable Widget

The project includes an embeddable JavaScript widget.

The widget:

```text
Loads configuration
       |
       v
Creates form
       |
       v
Displays fields
       |
       v
Accepts user input
       |
       v
POST /submissions
```

Evidence:

- Customer website screenshot
- Rendered widget screenshot
- Form fields screenshot
- Successful submission screenshot

---

# 7. Dynamic Form Rendering

The widget reads the form configuration returned by the API.

Example fields:

```text
name
email
message
```

The widget dynamically creates the corresponding inputs.

Evidence:

- Widget configuration response
- Customer website showing dynamically generated fields

---

# 8. Submission API

Endpoint:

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

Expected successful response:

```text
201 Created
```

Evidence:

- Postman request
- Successful response
- Customer website success message

---

# 9. Submission Persistence

Successful submissions are stored in the `submissions` table.

Database fields include:

```text
id
tenant_id
widget_id
data
ip_address
country
city
created_at
```

Evidence:

- Database inspection
- Submission row after successful request

---

# 10. Validation

Submission data is validated against the widget configuration.

Invalid or incomplete data should be rejected.

Example:

```json
{
  "publicId": "YOUR_PUBLIC_ID",
  "data": {}
}
```

Expected:

```text
400 Bad Request
```

Evidence:

- Invalid request
- 400 response

---

# 11. Honeypot Spam Protection

The embeddable widget contains a hidden `_hp` field.

Normal users leave the field empty.

A request containing a value in `_hp` is considered spam.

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

Expected:

```text
400 Bad Request
```

Expected error:

```json
{
  "error": "Spam detected"
}
```

Evidence:

- Postman spam request
- Rejection response

---

# 12. Rate Limiting

The submission endpoint is protected by rate limiting.

The test should send repeated requests until the configured limit is exceeded.

Expected:

```text
429 Too Many Requests
```

Evidence:

- Repeated requests
- 429 response

---

# 13. Geo Enrichment

The submission processing attempts to enrich the request IP.

Expected information:

```text
Country
City
```

Architecture:

```text
IP
 |
 v
Geo Provider A
 |
 | failure
 v
Geo Provider B
 |
 | failure
 v
null values
```

Evidence:

- Successful Geo response when available
- Stored country/city values
- Logs showing fallback behavior when Provider A fails

---

# 14. Geo Failure Does Not Break Submission

Geo enrichment is a non-critical operation.

If both Geo providers fail:

```text
Geo A  ❌
Geo B  ❌
   |
   v
Submission continues
   |
   v
Database Save
   |
   v
201 Created
```

Evidence:

- Simulated Geo failure
- Successful submission response
- Submission stored in database

---

# 15. Webhook

After a successful submission, the application can send a webhook.

Environment variable:

```env
WEBHOOK_URL=
```

Evidence:

- Successful submission
- Webhook request received by destination

---

# 16. Webhook Failure Does Not Break Submission

Webhook is a non-critical side effect.

Test:

```text
WEBHOOK_URL=http://localhost:9999/fake
```

Then submit a valid widget form.

Expected:

```text
Webhook fails
     |
     v
Submission remains successful
     |
     v
201 Created
```

Evidence:

- Webhook failure in terminal
- 201 response from `/submissions`
- Submission exists in database

---

# 17. Dashboard Submissions

Endpoint:

```http
GET /dashboard/submissions
```

Authentication:

```http
Authorization: Bearer <JWT>
```

Expected:

```text
200 OK
```

The response contains submissions belonging to the authenticated tenant.

Evidence:

- Authenticated request
- Submission list response

---

# 18. Dashboard Analytics

Endpoint:

```http
GET /dashboard/stats
```

Expected response includes:

```text
totalSubmissions
perWidget
overTime
countries
cities
```

Example:

```json
{
  "data": {
    "totalSubmissions": 5,
    "perWidget": [],
    "overTime": [],
    "countries": [],
    "cities": []
  }
}
```

Evidence:

- Postman request
- Analytics response

---

# 19. Swagger Documentation

Swagger UI:

```text
http://localhost:3000/api-docs
```

Swagger specification:

```text
swagger.yaml
```

Evidence:

- Swagger UI screenshot
- List of documented endpoints
- Authorization section

---

# 20. Error Handling

Important API error responses should be tested.

| Scenario | Expected |
|---|---|
| Missing authentication | 401 |
| Invalid/expired JWT | 401 |
| Widget not found | 404 |
| Invalid submission | 400 |
| Spam detected | 400 |
| Payload too large | 413 |
| Rate limit exceeded | 429 |
| Unexpected server error | 500 |

Evidence should contain screenshots of the important error responses.

---

# 21. Customer Website

The customer website demonstrates the actual widget integration.

Expected flow:

```text
Customer Website
       |
       v
Widget JavaScript
       |
       v
GET /widgets/:publicId/config
       |
       v
Render Form
       |
       v
User submits
       |
       v
POST /submissions
```

Evidence:

- Customer website screenshot
- Rendered widget
- Successful submission
- Success message

---

# 22. Database Structure

The database contains the main entities:

```text
tenants
users
widgets
submissions
```

Relationships:

```text
Tenant
  |
  +---- Users
  |
  +---- Widgets
  |
  +---- Submissions
          |
          +---- Widget
```

Evidence:

- Database schema
- Migration file
- Database records

---

# 23. Final Test Checklist

Before final submission, verify:

- [ ] Register works
- [ ] Login works
- [ ] JWT is returned
- [ ] Protected endpoints require JWT
- [ ] Widget creation works
- [ ] Widget listing works
- [ ] Widget retrieval works
- [ ] Widget update works
- [ ] Widget deletion works
- [ ] Public widget configuration works
- [ ] Customer website loads widget
- [ ] Dynamic fields work
- [ ] Submission works
- [ ] Submission is stored
- [ ] Validation works
- [ ] Honeypot works
- [ ] Rate limiting works
- [ ] Geo enrichment works
- [ ] Geo fallback works
- [ ] Geo failure does not break submission
- [ ] Webhook works
- [ ] Webhook failure does not break submission
- [ ] Dashboard submissions work
- [ ] Dashboard analytics work
- [ ] Tenant isolation works
- [ ] Swagger works
- [ ] README is complete
- [ ] Evidence screenshots are collected

---

# 24. Final Submission Evidence

The final submission should include evidence for the major implemented features.

Recommended screenshots:

1. Login success
2. JWT authentication
3. Widget creation
4. Widget update
5. Public widget configuration
6. Customer website with embedded widget
7. Successful submission
8. Database submission record
9. Honeypot rejection
10. Rate limit 429
11. Geo enrichment
12. Webhook success
13. Webhook failure with successful submission
14. Dashboard submissions
15. Dashboard analytics
16. Swagger UI
17. Tenant isolation
18. Error handling

---

# 25. Project Status

Current implementation includes:

- Authentication
- Multi-tenancy
- Widget management
- Embeddable widget
- Submission processing
- Validation
- Spam protection
- Rate limiting
- Geo enrichment
- Webhook side effects
- Dashboard
- Analytics
- Swagger documentation

Final verification and deployment should be completed before submission.