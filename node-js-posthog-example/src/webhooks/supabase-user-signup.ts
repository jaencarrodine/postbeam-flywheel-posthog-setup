import { Request, Response } from 'express';
import { EventTracker } from '../lib/posthog/EventTracker';

/**
 * Supabase Database Webhook Configuration Guide
 * ============================================
 * 
 * This endpoint is designed to receive webhooks from Supabase when a new user is inserted into the users table.
 * 
 * ## Setting up the Supabase Database Webhook:
 * 
 * 1. **Navigate to Database Webhooks:**
 *    - Go to your Supabase project dashboard
 *    - Click on "Database" in the left sidebar
 *    - Select the "Webhooks" tab
 * 
 * 2. **Create a New Webhook:**
 *    - Click "Create a new hook" or "Enable Webhooks"
 *    - Choose "Database Webhook"
 * 
 * 3. **Configure Webhook Settings:**
 *    - **Name:** `user_signup_webhook` (or any descriptive name)
 *    - **Table:** `public.users` (or your users table name)
 *    - **Events:** Check only `INSERT`
 *    - **Type:** `HTTP Request`
 *    - **Method:** `POST`
 *    - **URL:** `https://your-domain.com/webhooks/supabase/user-signup`
 *    - **HTTP Headers:** (optional but recommended)
 *      - Add `x-webhook-secret: your-secret-key` for authentication
 * 
 * 4. **Environment Variables:**
 *    Add to your .env file:
 *    ```
 *    SUPABASE_WEBHOOK_SECRET=your-secret-key-here
 *    ```
 * 
 * ## Webhook Payload Structure:
 * 
 * Supabase sends the following payload structure:
 * ```json
 * {
 *   "type": "INSERT",
 *   "table": "users",
 *   "schema": "public",
 *   "record": {
 *     "id": "user-uuid",
 *     "email": "user@example.com",
 *     "first_name": "John",
 *     "last_name": "Doe",
 *     "created_at": "2024-01-01T00:00:00Z",
 *     ...other user fields
 *   },
 *   "old_record": null
 * }
 * ```
 * 
 * **Required fields in record:** id, email, first_name, last_name
 * 
 * ## Testing the Webhook:
 * 
 * You can test the webhook by inserting a new user in your Supabase database:
 * ```sql
 * INSERT INTO users (id, email) VALUES ('test-user-id', 'test@example.com');
 * ```
 * 
 * ## Notes:
 * - This endpoint should be called automatically by Supabase, not by your client application
 * - Ensure your server is publicly accessible or use a service like ngrok for local testing
 * - The webhook will fire for EVERY user insert, so ensure idempotency in your tracking logic
 * - PostHog's sign_up event should only fire once per user
 */

/**
 * Type definition for Supabase webhook payload
 */
type SupabaseWebhookPayload = {
	type: 'INSERT' | 'UPDATE' | 'DELETE';
	table: string;
	schema: string;
	record: {
		id: string;
		email: string;
		created_at?: string;
		[key: string]: any;
	};
	old_record: any;
};

/**
 * Validates the webhook secret to ensure the request is from Supabase
 */
const validateWebhookSecret = (req: Request): boolean => {
	const webhookSecret = process.env.SUPABASE_WEBHOOK_SECRET;
	
	// If no secret is configured, skip validation (not recommended for production)
	if (!webhookSecret) {
		console.warn('SUPABASE_WEBHOOK_SECRET is not configured. Skipping webhook authentication.');
		return true;
	}
	
	const receivedSecret = req.headers['x-webhook-secret'];
	return receivedSecret === webhookSecret;
};

/**
 * Handles Supabase database webhook for user sign-ups
 * 
 * This endpoint listens for INSERT events on the users table from Supabase
 * and automatically tracks the sign-up event in PostHog/Flywheel.
 * 
 * @param eventTracker - EventTracker instance for tracking events
 * @returns Express route handler
 */
export const handleSupabaseUserSignup = (eventTracker: EventTracker) => {
	return async (req: Request, res: Response) => {
		try {
			// Validate webhook secret
			if (!validateWebhookSecret(req)) {
				console.error('Invalid webhook secret');
				return res.status(401).json({ 
					success: false, 
					message: 'Unauthorized: Invalid webhook secret' 
				});
			}

			const payload: SupabaseWebhookPayload = req.body;

			// Validate payload structure
			if (payload.type !== 'INSERT') {
				return res.status(400).json({ 
					success: false, 
					message: 'Invalid webhook type. Expected INSERT event.' 
				});
			}

			// Validate required fields
			if (!payload.record || !payload.record.id || !payload.record.email) {
				return res.status(400).json({ 
					success: false, 
					message: 'Invalid payload: Missing required fields (id, email)' 
				});
			}

			const { id: user_id, email, first_name, last_name } = payload.record;

			// Validate required fields for sign-up event
			if (!first_name || !last_name) {
				return res.status(400).json({ 
					success: false, 
					message: 'Invalid payload: Missing required fields (first_name, last_name)' 
				});
			}

			// Track the sign-up event
			console.log(`Processing sign-up for user: ${user_id} (${email})`);
			eventTracker.user_signed_up({ 
				user_id, 
				email, 
				first_name, 
				last_name 
			});

			// Return success response
			res.status(200).json({ 
				success: true, 
				message: 'User sign-up event tracked successfully',
				user_id,
			});

		} catch (error) {
			console.error('Error processing Supabase webhook:', error);
			res.status(500).json({ 
				success: false, 
				message: 'Failed to process webhook', 
				error: error instanceof Error ? error.message : 'Unknown error' 
			});
		}
	};
};
