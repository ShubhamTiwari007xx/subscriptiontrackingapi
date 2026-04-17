# Subdub

Subdub is an Express.js backend for tracking subscriptions, authenticating users, and scheduling renewal reminder emails.

## Features

- User sign up, sign in, and sign out
- Auth-protected subscription CRUD endpoints
- Upcoming renewal lookup for the next 7 days
- Scheduled reminder emails using Upstash Workflow and Nodemailer
- MongoDB persistence with Mongoose

## Stack

- Node.js
- Express
- MongoDB + Mongoose
- JWT auth
- Upstash Workflow / QStash
- Nodemailer

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Create your local env file from the example:

```bash
cp .env.example .env.development.local
```

On Windows PowerShell, you can use:

```powershell
Copy-Item .env.example .env.development.local
```

3. Fill in the required environment variables in `.env.development.local`.

4. Start the server:

```bash
npm run dev
```

The app starts on `http://localhost:5500` by default.

## Environment Variables

The app reads from `.env.<NODE_ENV>.local`. For local development that means `.env.development.local`.

Important variables:

- `DB_URL`
- `JWT_SECRET`
- `JWT_EXPIRES`
- `ARCJET_KEY`
- `ARCJET_ENV`
- `QSTASH_URL`
- `QSTASH_TOKEN`
- `QSTASH_CURRENT_SIGNING_KEY`
- `QSTASH_NEXT_SIGNING_KEY`
- `EMAIL_USER`
- `EMAIL_PASSWORD`

For Gmail delivery, `EMAIL_PASSWORD` should be an app password for the same account as `EMAIL_USER`.

## API Overview

### Auth

- `POST /api/auth/signup`
- `POST /api/auth/signin`
- `POST /api/auth/signout`

### Users

- `GET /api/users`
- `GET /api/users/:id`

### Subscriptions

- `GET /api/subscriptions`
- `POST /api/subscriptions`
- `GET /api/subscriptions/upcoming-renewals`
- `GET /api/subscriptions/users/:id`
- `GET /api/subscriptions/:id`
- `PUT /api/subscriptions/:id`
- `PUT /api/subscriptions/:id/cancel`
- `DELETE /api/subscriptions/:id`

### Workflow

- `POST /api/workflow/subscription/reminder`
- `GET /api/workflow`

## Notes

- Subscription endpoints require authentication.
- Reminder emails are scheduled when a subscription is created.
- In development, QStash and email credentials must be configured correctly for reminders to actually send.
