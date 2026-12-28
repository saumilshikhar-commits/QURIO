# QURIO

### Every link has a purpose.

A full-stack URL shortener built with React, TypeScript, Node.js, Express and MongoDB. Create custom short links, manage URLs, track engagement and explore click analytics through a clean, responsive dashboard.

\<p align="center">
&#x20; \<a href="[https://qurio-omega.vercel.app/](https://qurio-omega.vercel.app/)">Live Application\</a> ·
&#x20; \<a href="[https://qurio-backend-ymhc.onrender.com/](https://qurio-backend-ymhc.onrender.com/)">API Health\</a>
\</p>

---

## Overview

QURIO is a full-stack URL management application that transforms long URLs into short, shareable links while providing authenticated URL management and engagement analytics.

It combines a responsive React frontend with a REST API, MongoDB persistence, authentication, and click-tracking capabilities.

## Features

- **URL Shortening** — Generate unique short URLs from long destination URLs.
- **Custom Aliases** — Create personalised short codes with duplicate validation.
- **User Authentication** — Register, log in, and securely manage individual accounts.
- **Session Management** — Short-lived access tokens and rotating refresh tokens using HTTP-only cookies.
- **URL Expiration** — Set expiration dates for short links.
- **Dashboard** — View URL totals, click counts, popular links and recently created links.
- **Analytics** — Explore individual URL performance and daily click activity.
- **URL Management** — Search, paginate, inspect and delete your shortened URLs.
- **QR Codes** — Generate QR codes for shortened links.
- **Responsive Interface** — Light and dark themes with a responsive user experience.
- **Security Controls** — Input validation, rate limiting, security headers and protected API routes.

## Tech Stack

| Layer          | Technologies                                         |
| -------------- | ---------------------------------------------------- |
| Frontend       | React 19, TypeScript, Vite                           |
| Styling        | Tailwind CSS 4                                       |
| Routing        | React Router                                         |
| HTTP Client    | Axios                                                |
| Charts         | Recharts                                             |
| Icons          | Lucide React                                         |
| QR Codes       | qrcode                                               |
| Backend        | Node.js, Express 5                                   |
| Database       | MongoDB Atlas, Mongoose                              |
| Authentication | JWT, bcrypt, HTTP-only cookies                       |
| Security       | Helmet, CORS, express-rate-limit, input sanitisation |
| Testing        | Node.js Test Runner, Supertest                       |
| Deployment     | Vercel, Render                                       |

## Architecture

```mermaid
flowchart TD
    A[User / Browser] --> B[React + TypeScript Frontend]
    B --> C[Axios API Client]
    C --> D[Express REST API]
    D --> E[Authentication Middleware]
    E --> F[Controllers]
    F --> G[Mongoose Models]
    G --> H[(MongoDB Atlas)]

    A --> I[Short URL]
    I --> D
    D --> J[Redirect Handler]
    J --> H
    J --> K[Original Destination URL]
```

## Project Structure

```text
QURIO/
├── BACKEND/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── server.js
│   ├── tests/
│   ├── app.js
│   ├── package.json
│   └── .env.example
│
├── FRONTEND/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── features/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   └── main.tsx
│   ├── package.json
│   └── .env.example
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account or a MongoDB instance

### 1. Clone the repository

```bash
git clone https://github.com/saumilshikhar-commits/QURIO.git
cd QURIO
```

### 2. Configure the backend

```bash
cd BACKEND
npm install
```

Create a `.env` file using `.env.example` as a template.

Configure:

```env
PORT=5001
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string

BASE_URL=http://localhost:5001

FRONTEND_URLS=http://localhost:5173

ACCESS_TOKEN_SECRET=your_secure_random_secret
ACCESS_TOKEN_EXPIRES_IN=15m
```

Use a strong randomly generated secret and never commit your `.env` file.

Start the backend:

```bash
npm run dev
```

The backend runs on `http://localhost:5001`.

### 3. Configure the frontend

Open another terminal:

```bash
cd FRONTEND
npm install
```

Create a `.env` file using `.env.example` as a template.

```env
VITE_API_URL=http://localhost:5001/api
VITE_SHORT_URL_BASE=http://localhost:5001
```

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

## API Documentation

Base URL:

```text
http://localhost:5001
```

### Authentication

| Method | Endpoint             | Description          |
| ------ | -------------------- | -------------------- |
| POST   | `/api/auth/register` | Register a new user  |
| POST   | `/api/auth/login`    | Authenticate a user  |
| POST   | `/api/auth/refresh`  | Refresh access token |
| GET    | `/api/auth/me`       | Get current user     |
| POST   | `/api/auth/logout`   | Log out current user |

### URL Management

| Method | Endpoint                           | Description                   |
| ------ | ---------------------------------- | ----------------------------- |
| POST   | `/api/urls/create`                 | Create a short URL            |
| GET    | `/api/urls/my-urls`                | Retrieve user's URLs          |
| GET    | `/api/urls/dashboard`              | Retrieve dashboard statistics |
| GET    | `/api/urls/urls/:shortCode`        | Retrieve URL analytics        |
| GET    | `/api/urls/urls/:shortCode/clicks` | Retrieve click analytics      |
| DELETE | `/api/urls/urls/:shortCode`        | Delete a short URL            |

### Public Redirect

| Method | Endpoint      | Description                  |
| ------ | ------------- | ---------------------------- |
| GET    | `/:shortCode` | Redirect to the original URL |

Protected URL-management endpoints require a valid Bearer access token.

### Example: Create a Short URL

**Request**

```http
POST /api/urls/create
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json
```

```json
{
  "url": "https://example.com/very/long/url",
  "customCode": "my-link",
  "expiresAt": "2027-12-31T23:59:59.000Z"
}
```

`customCode` and `expiresAt` are optional.

**Response**

```json
{
  "success": true,
  "message": "Short URL created successfully",
  "data": {
    "originalUrl": "https://example.com/very/long/url",
    "shortCode": "my-link",
    "shortUrl": "http://localhost:5001/my-link",
    "clicks": 0
  }
}
```

## Testing

Run backend tests:

```bash
cd BACKEND
npm test
```

Build the frontend:

```bash
cd FRONTEND
npm run build
```

Run frontend lint checks:

```bash
npm run lint
```

## Deployment

| Component   | Platform      |
| ----------- | ------------- |
| Frontend    | Vercel        |
| Backend API | Render        |
| Database    | MongoDB Atlas |

**Live application:** [https://qurio-omega.vercel.app/](https://qurio-omega.vercel.app/)

**Backend API:** [https://qurio-backend-ymhc.onrender.com/](https://qurio-backend-ymhc.onrender.com/)

Configure production environment variables through the deployment platforms. Do not store production credentials in the repository.

## Security

QURIO incorporates several security measures:

- Password hashing with bcrypt.
- JWT-based authentication.
- HTTP-only refresh-token cookies.
- Refresh-token rotation and revocation.
- Protected user-specific API operations.
- Rate limiting on API and authentication routes.
- Helmet security headers.
- CORS origin restrictions.
- Request payload size limits.
- Input validation and sanitisation.
- Environment-based configuration.

## Future Improvements

- Custom domains for shortened URLs.
- More detailed geographic and device analytics.
- Exportable analytics reports.
- Advanced link management and filtering.
- Automated CI/CD checks.

## Author

**Saumil Shikhar**

GitHub: [@saumilshikhar-commits](https://github.com/saumilshikhar-commits)

---

\<p align="center">   Built with care. Every link has a purpose. \</p>
