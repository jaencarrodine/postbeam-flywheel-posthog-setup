# Webhooks

This directory contains webhook handlers for integrating with external services.

## Supabase User Signup Webhook

The `supabase-user-signup.ts` file handles database webhooks from Supabase when new users are created.

### Quick Setup Guide

#### 1. Configure Environment Variables

Add to your `.env` file:

```env
SUPABASE_WEBHOOK_SECRET=your-secure-random-string-here
```

Generate a secure secret:
```bash
# Using OpenSSL
openssl rand -base64 32

# Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

#### 2. Set Up Supabase Database Webhook

1. **Go to Supabase Dashboard:**
   - Navigate to your project at https://app.supabase.com
   - Select your project

2. **Access Database Webhooks:**
   - Click "Database" in the left sidebar
   - Click on the "Webhooks" tab
   - Click "Create a new hook" or "Enable Webhooks"

3. **Configure the Webhook:**
   
   | Field | Value |
   |-------|-------|
   | **Name** | `user_signup_webhook` |
   | **Table** | `public.users` (adjust to your table name) |
   | **Events** | ☑️ INSERT (uncheck UPDATE and DELETE) |
   | **Type** | HTTP Request |
   | **Method** | POST |
   | **URL** | `https://your-domain.com/webhooks/supabase/user-signup` |

4. **Add HTTP Headers:**
   - Click "Add header"
   - **Key:** `x-webhook-secret`
   - **Value:** Your `SUPABASE_WEBHOOK_SECRET` from step 1

5. **Save the webhook**

#### 3. Deploy Your Server

Make sure your server is publicly accessible:

- **Production:** Deploy to a hosting service (Railway, Render, Heroku, etc.)
- **Development:** Use [ngrok](https://ngrok.com/) for local testing:
  ```bash
  # Install ngrok
  npm install -g ngrok
  
  # Start your server
  npm run dev
  
  # In another terminal, expose your local server
  ngrok http 3001
  
  # Use the ngrok URL in your Supabase webhook config
  # Example: https://abc123.ngrok.io/webhooks/supabase/user-signup
  ```

### Testing the Webhook

#### Manual Test via Supabase SQL Editor

Run this in your Supabase SQL Editor:

```sql
INSERT INTO users (id, email, created_at)
VALUES (
  gen_random_uuid(),
  'test@example.com',
  NOW()
);
```

#### Check Webhook Logs

1. **In Supabase:**
   - Go to Database → Webhooks
   - Click on your webhook
   - View the "Logs" tab to see delivery status

2. **In Your Server:**
   - Check your server console logs
   - Look for: `Processing sign-up for user: [user_id] ([email])`

3. **In PostHog:**
   - Go to your PostHog dashboard
   - Navigate to "Activity" or "Live Events"
   - Look for `user_signed_up` (or `user_signed_up_dev` in development)

### Webhook Payload Example

When a user is created, Supabase sends this payload:

```json
{
  "type": "INSERT",
  "table": "users",
  "schema": "public",
  "record": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "email": "user@example.com",
    "created_at": "2024-12-14T10:30:00Z"
  },
  "old_record": null
}
```

### Troubleshooting

#### Webhook Returns 401 Unauthorized

- **Issue:** Webhook secret mismatch
- **Solution:** Verify that:
  1. `SUPABASE_WEBHOOK_SECRET` is set in your `.env` file
  2. The same value is set in the `x-webhook-secret` header in Supabase
  3. You've restarted your server after adding the environment variable

#### Webhook Not Firing

- **Issue:** Webhook not triggering on user creation
- **Solution:** Check that:
  1. The webhook is enabled in Supabase
  2. The table name matches exactly (including schema: `public.users`)
  3. Only `INSERT` event is checked
  4. Your server URL is publicly accessible

#### Duplicate Events in PostHog

- **Issue:** Multiple `user_signed_up` events for the same user
- **Solution:** 
  - This can happen if Supabase retries the webhook
  - Consider adding deduplication logic in your application
  - PostHog handles some deduplication automatically

#### Can't Access Server Locally

- **Issue:** Supabase can't reach your local development server
- **Solution:** Use ngrok or a similar tunneling service:
  ```bash
  ngrok http 3001
  ```
  Then update your Supabase webhook URL to use the ngrok URL

### Security Best Practices

1. **Always use webhook secrets** in production
2. **Use HTTPS** for your webhook endpoints
3. **Validate payload structure** before processing
4. **Log webhook attempts** for debugging and monitoring
5. **Rate limit** webhook endpoints to prevent abuse
6. **Monitor webhook failures** and set up alerts

### Adding More Webhooks

To add more webhooks, follow this pattern:

1. Create a new file in this directory (e.g., `supabase-user-update.ts`)
2. Export a handler function that takes `eventTracker` as a parameter
3. Register the route in `server.ts`:
   ```typescript
   import { handleSupabaseUserUpdate } from './webhooks/supabase-user-update';
   app.post('/webhooks/supabase/user-update', handleSupabaseUserUpdate(eventTracker));
   ```

### Resources

- [Supabase Webhooks Documentation](https://supabase.com/docs/guides/database/webhooks)
- [PostHog Node.js SDK](https://posthog.com/docs/libraries/node)
- [Express.js Routing](https://expressjs.com/en/guide/routing.html)
