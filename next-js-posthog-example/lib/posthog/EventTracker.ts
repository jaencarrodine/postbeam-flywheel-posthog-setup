import { z } from 'zod';
import posthog from 'posthog-js'

import {
	UserSignedInEvent,
	userSignedInEventSchema,
} from './schemas';

/**
 * EventTracker is a wrapper around PostHog that provides type-safe event tracking with schema validation.
 * 
 * This class integrates with both PostHog (for analytics) and Flywheel (for customer data management).
 * When users are identified in PostHog via the `identify` method, those properties are also automatically 
 * set in Flywheel, ensuring consistent user data across both platforms.
 * 
 * @example
 * const tracker = new EventTracker();
 * 
 * // Track a sign in event
 * tracker.user_signed_in({ user_id: '123', email: 'user@example.com' });
 */
export class EventTracker {

	private trackEvent<T extends Record<string, unknown>>(eventName: string, schema?: z.ZodSchema, data?: T) {
		try {
			if (schema && data) schema.parse(data);
			const finalEventName = process.env.NEXT_PUBLIC_ENV !== 'production' ? `${eventName}_dev` : eventName;
			posthog.capture(finalEventName, data);
		} catch (error) {
			console.error(`Event validation failed for ${eventName}:`, error);
		}
	}

	private identify(user_id: string, data: Record<string, unknown>) {
		posthog.identify(user_id, data);
	}

	/**
	 * Tracks a user sign-in event and identifies the user.
	 * 
	 * This method captures a 'user_signed_in' event and updates the user's identity 
	 * with their user_id and email in both PostHog and Flywheel.
	 * 
	 * @param data - Sign-in event data containing user_id and email
	 */
	user_signed_in(data: UserSignedInEvent) {
		this.trackEvent('user_signed_in', userSignedInEventSchema, data);
		this.identify(data.user_id, { user_id: data.user_id, email: data.email });
	}

	//To add new events, first add a schema to schemas.ts, then add the event to this file.
	//the schemas are usefull because flywheel also enforces schemas.
}
