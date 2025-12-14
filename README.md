# PostHog Event Tracking Plan

This repository contains example implementations for tracking events to PostHog, organized by client-side (Next.js) and server-side (Node.js) tracking.

## Event Tracking Overview

Events are split into two categories based on where they should be tracked:

- **Client-side events**: Tracked from the browser using PostHog JS SDK
- **Server-side events**: Tracked from the backend server using PostHog Node SDK

## Client-Side Events

These events should be tracked from the client application (browser) using the Next.js example implementation.

### `user_signed_in`

**Location**: Client-side (Next.js)  
**When to track**: When a user successfully signs in to the application

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `email` (string, required) - User's email address

**Example**:
```typescript
eventTracker.user_signed_in({
  user_id: 'user_123',
  email: 'user@example.com'
});
```

## Server-Side Events

These events should be tracked from the backend server using the Node.js example implementation.

### `user_signed_up`

**Location**: Server-side (Node.js)  
**When to track**: When a new user creates an account (fires ONCE per user)

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `email` (string, required) - User's email address
- `first_name` (string, required) - User's first name
- `last_name` (string, required) - User's last name

**Example**:
```typescript
eventTracker.user_signed_up({
  user_id: 'user_123',
  email: 'user@example.com',
  first_name: 'John',
  last_name: 'Doe'
});
```

### `user_added_custom_domain`

**Location**: Server-side (Node.js)  
**When to track**: When a user adds a custom domain to their account

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `domain` (string, required) - The custom domain added

**Example**:
```typescript
eventTracker.user_added_custom_domain({
  user_id: 'user_123',
  domain: 'example.com'
});
```

### `user_created_link`

**Location**: Server-side (Node.js)  
**When to track**: When a user creates a new short link

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `short_link` (string, required) - The short link identifier
- `destination` (string, required) - The destination URL
- `content` (string, optional) - Additional content metadata
- `actions` (string[], optional) - Array of actions associated with the link

**Example**:
```typescript
eventTracker.user_created_link({
  user_id: 'user_123',
  short_link: 'abc123',
  destination: 'https://example.com',
  content: 'My link description',
  actions: ['click', 'share']
});
```

### `user_new_lead` (Optional)

**Location**: Server-side (Node.js)  
**When to track**: When a new lead is created (optional event)

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `email` (string, required) - Lead's email address
- `id` (string, required) - Unique identifier for the lead
- `phone` (string, optional) - Lead's phone number

**Example**:
```typescript
eventTracker.user_new_lead({
  user_id: 'user_123',
  email: 'lead@example.com',
  id: 'lead_456',
  phone: '+1234567890'
});
```

### `user_new_transaction` (Optional)

**Location**: Server-side (Node.js)  
**When to track**: When a new transaction occurs (optional event)

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `lead` (string, required) - Identifier for the associated lead
- `date` (string, required) - Transaction date
- `amount` (number, required) - Transaction amount
- `content` (string, optional) - Transaction description/content
- `payment_type` (string, optional) - Type of payment method

**Example**:
```typescript
eventTracker.user_new_transaction({
  user_id: 'user_123',
  lead: 'lead_456',
  date: '2024-01-15',
  amount: 99.99,
  content: 'Product purchase',
  payment_type: 'credit_card'
});
```

### `{integration_name}_integration_connected`

**Location**: Server-side (Node.js)  
**When to track**: When a user connects an integration

**Supported Integrations**:
- `framer`
- `typeform`
- `convertkit`
- `calendly`
- `iclosed`
- `stripe`
- `fanbasis`
- `whop`
- `teachable`
- `cloudflare`

**Properties**:
- `user_id` (string, required) - Unique identifier for the user
- `integration_name` (enum, required) - One of the supported integration names

**Event Name Format**: `{integration_name}_integration_connected`

**Example**:
```typescript
// This creates an event: 'stripe_integration_connected'
eventTracker.integration_connected({
  user_id: 'user_123',
  integration_name: 'stripe'
});

// This creates an event: 'framer_integration_connected'
eventTracker.integration_connected({
  user_id: 'user_123',
  integration_name: 'framer'
});
```

## Project Structure

```
trakyo-flywheel-posthog-setup/
├── next-js-posthog-example/     # Client-side event tracking (Next.js)
│   ├── lib/posthog/
│   │   ├── schemas.ts           # Client-side event schemas
│   │   └── EventTracker.ts      # Client-side event tracker
│   └── app/
│       └── page.tsx             # Example usage
│
└── node-js-posthog-example/     # Server-side event tracking (Node.js)
    └── src/
        ├── lib/posthog/
        │   ├── schemas.ts        # Server-side event schemas
        │   └── EventTracker.ts  # Server-side event tracker
        ├── server.ts            # API endpoints for server-side events
        └── webhooks/            # Webhook handlers
```

## Implementation Details

### Schema Validation

All events use Zod schemas for type-safe validation. This ensures:
- Type safety at compile time
- Runtime validation before sending events
- Consistency with Flywheel schema enforcement

### Environment Handling

Events are automatically suffixed with `_dev` in non-production environments:
- Client-side: Uses `NEXT_PUBLIC_ENV` environment variable
- Server-side: Uses `NODE_ENV` environment variable

### User Identification

When tracking events that include user information, the user is automatically identified in PostHog with their properties. These properties are also synced to Flywheel for customer data management.

## Getting Started

### Client-Side (Next.js)

1. Navigate to `next-js-posthog-example`
2. Install dependencies: `pnpm install`
3. Set up environment variables (see `.env.example`)
4. Use the `EventTracker` class in your components:

```typescript
import { EventTracker } from '@/lib/posthog/EventTracker';

const eventTracker = new EventTracker();
eventTracker.user_signed_in({ user_id: '123', email: 'user@example.com' });
```

### Server-Side (Node.js)

1. Navigate to `node-js-posthog-example`
2. Install dependencies: `pnpm install`
3. Set up environment variables (see `env.example`)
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

## Notes

- **`user_signed_up`** should only fire ONCE per user when they first create their account
- **Optional events** (`user_new_lead`, `user_new_transaction`) can be tracked based on your business needs
- **Integration events** dynamically create event names based on the integration name (e.g., `stripe_integration_connected`)
- All events are validated against their schemas before being sent to PostHog
- User identification happens automatically for events that include user information

