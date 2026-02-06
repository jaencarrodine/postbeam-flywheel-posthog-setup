# Postbeam PostHog Event Tracking

This repository contains the server-side event tracking implementation for Postbeam, a LinkedIn social selling platform. All events are tracked from the backend server using the PostHog Node SDK.

## About Postbeam

Postbeam helps B2B teams turn LinkedIn engagement into warm leads by:
- Training AI (Marv) on your voice to generate authentic LinkedIn posts
- Scheduling and publishing posts to LinkedIn
- Capturing engagement signals (likes, comments) as hot leads
- Filtering leads by ideal customer profile (ICP)
- Managing follow-ups and connections

## Event Tracking Overview

All events are tracked server-side from the Node.js backend. Events are automatically validated using Zod schemas and synced to both PostHog (for analytics) and Flywheel (for customer data management).

## Server-Side Events

### Authentication Events

#### `user_signed_up`

**When to track**: When a new user creates an account (fires ONCE per user)

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `email` (string, required) - User's email address
- `first_name` (string, optional) - User's first name
- `last_name` (string, optional) - User's last name

**Example**:
```typescript
eventTracker.user_signed_up({
  user_id: 'user_123',
  email: 'user@example.com',
  first_name: 'John',
  last_name: 'Doe'
});
```

**API Endpoint**: `POST /events/user-signed-up`

#### `user_logged_in`

**When to track**: When a user successfully logs in to the application

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `email` (string, required) - User's email address

**Example**:
```typescript
eventTracker.user_logged_in({
  user_id: 'user_123',
  email: 'user@example.com'
});
```

**API Endpoint**: `POST /events/user-logged-in`

### Onboarding Sequence Events

#### `user_submitted_profile_details_step`

**When to track**: When a user completes the profile details step during onboarding

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `linkedin_profile_url` (string, required) - User's LinkedIn profile URL
- `company_name` (string, required) - User's company name
- `company_website` (string, required) - User's company website URL
- `step_number` (number, optional) - Step number in the onboarding flow

**Example**:
```typescript
eventTracker.user_submitted_profile_details_step({
  user_id: 'user_123',
  linkedin_profile_url: 'https://linkedin.com/in/johndoe',
  company_name: 'Acme Corp',
  company_website: 'https://acme.com',
  step_number: 1
});
```

**API Endpoint**: `POST /events/user-submitted-profile-details-step`

#### `user_completed_marv_step`

**When to track**: When a user completes the Marv (AI assistant) training step during onboarding

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `step_number` (number, optional) - Step number in the onboarding flow

**Example**:
```typescript
eventTracker.user_completed_marv_step({
  user_id: 'user_123',
  step_number: 2
});
```

**API Endpoint**: `POST /events/user-completed-marv-step`

#### `user_completed_schedule_followups_step`

**When to track**: When a user completes the schedule followups step during onboarding

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `step_number` (number, optional) - Step number in the onboarding flow
- `followup_preferences_set` (boolean, optional) - Whether follow-up preferences were configured

**Example**:
```typescript
eventTracker.user_completed_schedule_followups_step({
  user_id: 'user_123',
  step_number: 3,
  followup_preferences_set: true
});
```

**API Endpoint**: `POST /events/user-completed-schedule-followups-step`

#### `user_completed_connect_linkedin_account_step`

**When to track**: When a user completes the LinkedIn account connection step during onboarding

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `step_number` (number, optional) - Step number in the onboarding flow
- `linkedin_account_connected` (boolean, optional) - Whether LinkedIn account was successfully connected

**Example**:
```typescript
eventTracker.user_completed_connect_linkedin_account_step({
  user_id: 'user_123',
  step_number: 4,
  linkedin_account_connected: true
});
```

**API Endpoint**: `POST /events/user-completed-connect-linkedin-account-step`

### Post Generation and Management Events

#### `user_clicked_generate_post`

**When to track**: When a user clicks the generate post button

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `source` (enum, optional) - Where they clicked from: `'marv'`, `'manual'`, `'template'`, or `'library'`

**Example**:
```typescript
eventTracker.user_clicked_generate_post({
  user_id: 'user_123',
  source: 'marv'
});
```

**API Endpoint**: `POST /events/user-clicked-generate-post`

#### `user_approved_post`

**When to track**: When a user approves a generated post

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `post_id` (string, optional) - Unique identifier for the post
- `post_length` (number, optional) - Character count of the post
- `has_image` (boolean, optional) - Whether the post includes an image
- `generation_method` (enum, optional) - How the post was generated: `'marv'`, `'manual'`, or `'template'`

**Example**:
```typescript
eventTracker.user_approved_post({
  user_id: 'user_123',
  post_id: 'post_456',
  post_length: 250,
  has_image: true,
  generation_method: 'marv'
});
```

**API Endpoint**: `POST /events/user-approved-post`

#### `user_denied_post`

**When to track**: When a user denies/rejects a generated post (signals usage)

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `post_id` (string, optional) - Unique identifier for the post
- `denial_reason` (string, optional) - Reason for denying the post
- `generation_method` (enum, optional) - How the post was generated: `'marv'`, `'manual'`, or `'template'`

**Example**:
```typescript
eventTracker.user_denied_post({
  user_id: 'user_123',
  post_id: 'post_456',
  denial_reason: 'Tone not right',
  generation_method: 'marv'
});
```

**API Endpoint**: `POST /events/user-denied-post`

#### `user_scheduled_post`

**When to track**: When a user schedules a post for future publication

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `post_id` (string, optional) - Unique identifier for the post
- `scheduled_date` (string, optional) - Scheduled date (ISO date string)
- `scheduled_time` (string, optional) - Scheduled time

**Example**:
```typescript
eventTracker.user_scheduled_post({
  user_id: 'user_123',
  post_id: 'post_456',
  scheduled_date: '2024-01-15',
  scheduled_time: '10:00'
});
```

**API Endpoint**: `POST /events/user-scheduled-post`

#### `user_post_published`

**When to track**: When a post is published and goes live on LinkedIn

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `post_id` (string, optional) - Unique identifier for the post
- `linkedin_post_url` (string, optional) - URL of the published LinkedIn post
- `published_at` (string, optional) - Publication timestamp (ISO date string)
- `post_length` (number, optional) - Character count of the post
- `has_image` (boolean, optional) - Whether the post includes an image

**Example**:
```typescript
eventTracker.user_post_published({
  user_id: 'user_123',
  post_id: 'post_456',
  linkedin_post_url: 'https://linkedin.com/posts/...',
  published_at: '2024-01-15T10:00:00Z',
  post_length: 250,
  has_image: true
});
```

**API Endpoint**: `POST /events/user-post-published`

### LinkedIn Integration Events

#### `user_added_linkedin_session_cookie`

**When to track**: When a user adds a LinkedIn session cookie for authentication

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `linkedin_account_id` (string, optional) - LinkedIn account identifier
- `cookie_added_at` (string, optional) - Timestamp when cookie was added (ISO date string)

**Example**:
```typescript
eventTracker.user_added_linkedin_session_cookie({
  user_id: 'user_123',
  linkedin_account_id: 'linkedin_789',
  cookie_added_at: '2024-01-15T10:00:00Z'
});
```

**API Endpoint**: `POST /events/user-added-linkedin-session-cookie`

#### `user_pasted_linkedin_post_snipe_url`

**When to track**: When a user pastes a LinkedIn post URL to snipe (capture engagement)

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `linkedin_post_url` (string, required) - URL of the LinkedIn post to snipe
- `snipe_type` (enum, optional) - Type of snipe: `'engagement'`, `'analytics'`, or `'lead_capture'`

**Example**:
```typescript
eventTracker.user_pasted_linkedin_post_snipe_url({
  user_id: 'user_123',
  linkedin_post_url: 'https://linkedin.com/posts/...',
  snipe_type: 'engagement'
});
```

**API Endpoint**: `POST /events/user-pasted-linkedin-post-snipe-url`

#### `user_linkedin_connection_created`

**When to track**: When a user creates a LinkedIn connection through the platform

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `connection_linkedin_id` (string, optional) - LinkedIn ID of the connection
- `connection_name` (string, optional) - Name of the connection
- `connection_title` (string, optional) - Job title of the connection
- `connection_company` (string, optional) - Company of the connection
- `source_post_id` (string, optional) - Post ID if connection came from post engagement

**Example**:
```typescript
eventTracker.user_linkedin_connection_created({
  user_id: 'user_123',
  connection_linkedin_id: 'linkedin_789',
  connection_name: 'John Doe',
  connection_title: 'CEO',
  connection_company: 'Acme Corp',
  source_post_id: 'post_456'
});
```

**API Endpoint**: `POST /events/user-linkedin-connection-created`

### User Activity Events

#### `user_opened_profile`

**When to track**: When a user opens their profile page

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `source` (enum, optional) - Where they navigated from: `'navigation'`, `'settings'`, or `'onboarding'`

**Example**:
```typescript
eventTracker.user_opened_profile({
  user_id: 'user_123',
  source: 'navigation'
});
```

**API Endpoint**: `POST /events/user-opened-profile`

#### `user_viewed_post`

**When to track**: When a user views a post (draft, scheduled, or published)

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `post_id` (string, optional) - Unique identifier for the post
- `post_type` (enum, optional) - Type of post: `'draft'`, `'scheduled'`, or `'published'`
- `view_duration_seconds` (number, optional) - How long the user viewed the post

**Example**:
```typescript
eventTracker.user_viewed_post({
  user_id: 'user_123',
  post_id: 'post_456',
  post_type: 'published',
  view_duration_seconds: 45
});
```

**API Endpoint**: `POST /events/user-viewed-post`

## Project Structure

```
postbeam-flywheel-posthog-setup/
└── node-js-posthog-example/     # Server-side event tracking (Node.js)
    └── src/
        ├── lib/posthog/
        │   ├── schemas.ts        # Server-side event schemas
        │   ├── EventTracker.ts  # Server-side event tracker
        │   └── client.ts        # PostHog client initialization
        ├── server.ts            # API endpoints for server-side events
        └── webhooks/            # Webhook handlers
            └── supabase-user-signup.ts  # Supabase user signup webhook
```

## Implementation Details

### Schema Validation

All events use Zod schemas for type-safe validation. This ensures:
- Type safety at compile time
- Runtime validation before sending events
- Consistency with Flywheel schema enforcement

### Environment Handling

Events are automatically suffixed with `_dev` in non-production environments:
- Server-side: Uses `NODE_ENV` environment variable
- Production: Event names are used as-is
- Development: Event names are suffixed with `_dev` (e.g., `user_signed_up_dev`)

### User Identification

When tracking events that include user information, the user is automatically identified in PostHog with their properties. These properties are also synced to Flywheel for customer data management.

## Getting Started

### Server-Side (Node.js)

1. Navigate to `node-js-posthog-example`
2. Install dependencies: `npm install` or `pnpm install`
3. Set up environment variables (see `.env.example`):
   ```
   PORT=3001
   NODE_ENV=development
   POSTHOG_API_KEY=your_posthog_api_key_here
   POSTHOG_HOST=https://app.posthog.com
   ```
4. Use the `EventTracker` class in your server code:

```typescript
import { EventTracker } from './lib/posthog/EventTracker';
import { getPostHogClient } from './lib/posthog/client';

const posthogClient = getPostHogClient();
const eventTracker = new EventTracker(posthogClient);

eventTracker.user_signed_up({ 
  user_id: '123', 
  email: 'user@example.com',
  first_name: 'John',
  last_name: 'Doe'
});
```

### Running the Server

**Development (with hot reload)**:
```bash
npm run dev
```

**Production**:
```bash
npm run build
npm start
```

### API Endpoints

All endpoints accept `POST` requests with JSON bodies. See individual event documentation above for request body formats.

**Health Check**:
```bash
GET /health
```

## Webhooks

### Supabase User Signup Webhook

Automatically track user sign-ups from Supabase database inserts.

**Endpoint**: `POST /webhooks/supabase/user-signup`

See `src/webhooks/README.md` for detailed webhook setup instructions.

## Notes

- **`user_signed_up`** should only fire ONCE per user when they first create their account
- All events are validated against their schemas before being sent to PostHog
- User identification happens automatically for events that include user information
- Events are synced to both PostHog (analytics) and Flywheel (customer data management)
- In development environments, all event names are automatically suffixed with `_dev` to prevent polluting production analytics
