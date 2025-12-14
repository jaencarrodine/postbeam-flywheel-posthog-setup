# Node.js PostHog Example

A simple Express.js server with PostHog event tracking, featuring typed event schemas and a clean EventTracker API.

## Features

- Express.js server with TypeScript
- PostHog event tracking with validation using Zod
- Hot reloading with nodemon
- Type-safe event tracking
- Graceful shutdown handling

## Setup

1. Install dependencies:
```bash
npm install
# or
pnpm install
```

2. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

3. Add your PostHog API key to the `.env` file:
```
PORT=3001
NODE_ENV=development
POSTHOG_API_KEY=your_posthog_api_key_here
POSTHOG_HOST=https://app.posthog.com
```

## Running the Server

### Development (with hot reload)
```bash
npm run dev
```

### Production
```bash
npm run build
npm start
```

## API Endpoints

### Health Check
```bash
GET /health
```

### Sign In Event
```bash
POST /events/sign-in
Content-Type: application/json

{
  "user_id": "user123",
  "email": "user@example.com"
}
```

### Sign Up Event
```bash
POST /events/sign-up
Content-Type: application/json

{
  "user_id": "user123",
  "email": "user@example.com"
}
```

### Sign Out Event
```bash
POST /events/sign-out
Content-Type: application/json

{
  "user_id": "user123"
}
```

### Update Profile Event
```bash
POST /events/update-profile
Content-Type: application/json

{
  "user_id": "user123",
  "first_name": "John",
  "last_name": "Doe",
  "job_title": "Developer"
}
```

### Complete Onboarding Step Event
```bash
POST /events/complete-onboarding-step
Content-Type: application/json

{
  "user_id": "user123",
  "step_name": "profile_setup",
  "step_number": 1
}
```

### Submit Tell Us About Yourself Event
```bash
POST /events/submit-tell-us-about-yourself
Content-Type: application/json

{
  "user_id": "user123",
  "usage_type": "business",
  "referral_source": "google"
}
```

## Webhooks

### Supabase User Signup Webhook

Automatically track user sign-ups from Supabase database inserts.

```bash
POST /webhooks/supabase/user-signup
Content-Type: application/json
x-webhook-secret: your-webhook-secret

{
  "type": "INSERT",
  "table": "users",
  "schema": "public",
  "record": {
    "id": "user123",
    "email": "user@example.com"
  }
}
```

For detailed setup instructions, see the [Webhooks README](src/webhooks/README.md).

#### Quick Setup:

1. Add webhook secret to `.env`:
```env
SUPABASE_WEBHOOK_SECRET=your-secure-random-string
```

2. Configure in Supabase Dashboard:
   - Go to Database → Webhooks
   - Create new webhook for `public.users` table
   - Set event to `INSERT` only
   - URL: `https://your-domain.com/webhooks/supabase/user-signup`
   - Add header: `x-webhook-secret: your-secure-random-string`

3. For local testing, use [ngrok](https://ngrok.com/):
```bash
ngrok http 3001
# Use the ngrok URL in your Supabase webhook config
```

## Testing with cURL

```bash
# Health check
curl http://localhost:3001/health

# Track a sign in event
curl -X POST http://localhost:3001/events/sign-in \
  -H "Content-Type: application/json" \
  -d '{"user_id":"user123","email":"user@example.com"}'

# Track a sign up event
curl -X POST http://localhost:3001/events/sign-up \
  -H "Content-Type: application/json" \
  -d '{"user_id":"user123","email":"user@example.com"}'
```

## Project Structure

```
node-js-posthog-example/
├── src/
│   ├── lib/
│   │   └── posthog/
│   │       ├── EventTracker.ts  # Event tracking class
│   │       ├── schemas.ts       # Zod schemas for events
│   │       └── client.ts        # PostHog client singleton
│   ├── webhooks/
│   │   ├── supabase-user-signup.ts  # Supabase webhook handler
│   │   └── README.md                # Webhook setup guide
│   └── server.ts                # Express server
├── dist/                        # Compiled JavaScript
├── .env                         # Environment variables (not in git)
├── .env.example                 # Environment variables template
├── .gitignore
├── nodemon.json                 # Nodemon configuration
├── package.json
├── tsconfig.json                # TypeScript configuration
└── README.md
```

## Adding New Events

1. Add the event schema to `src/lib/posthog/schemas.ts`
2. Add the event method to `src/lib/posthog/EventTracker.ts`
3. Add the API endpoint to `src/server.ts`

## Environment Variables

- `PORT`: Server port (default: 3001)
- `NODE_ENV`: Environment (development/production)
- `POSTHOG_API_KEY`: Your PostHog API key (required)
- `POSTHOG_HOST`: PostHog host URL (default: https://app.posthog.com)
- `SUPABASE_WEBHOOK_SECRET`: Secret key for authenticating Supabase webhooks (optional, but recommended for production)
