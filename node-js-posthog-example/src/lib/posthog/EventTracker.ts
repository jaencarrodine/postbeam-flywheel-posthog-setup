import { z } from 'zod';
import { PostHog } from 'posthog-node';

import {
	UserSignedUpEvent,
	UserAddedCustomDomainEvent,
	UserCreatedLinkEvent,
	UserNewLeadEvent,
	UserNewTransactionEvent,
	IntegrationConnectedEvent,
	userSignedUpEventSchema,
	userAddedCustomDomainEventSchema,
	userCreatedLinkEventSchema,
	userNewLeadEventSchema,
	userNewTransactionEventSchema,
	integrationConnectedEventSchema,
} from './schemas';

/**
 * EventTracker is a wrapper around PostHog that provides type-safe event tracking with schema validation.
 * 
 * This class integrates with both PostHog (for analytics) and Flywheel (for customer data management).
 * When users are identified in PostHog via the `identify` method, those properties are also automatically 
 * set in Flywheel, ensuring consistent user data across both platforms.
 * 
 * @example
 * const posthog = new PostHog('your-api-key');
 * const tracker = new EventTracker(posthog);
 * 
 * // Track a sign up event
 * tracker.user_signed_up({ user_id: '123', email: 'user@example.com', first_name: 'John', last_name: 'Doe' });
 */
export class EventTracker {
	private posthog: PostHog;

	/**
	 * Creates a new EventTracker instance.
	 * 
	 * @param posthog - PostHog client instance for capturing events and identifying users
	 */
	constructor(posthog: PostHog) {
		this.posthog = posthog;
	}

	/**
	 * Internal method to track events to PostHog with optional schema validation.
	 * Automatically appends '_dev' suffix to event names in non-production environments.
	 * 
	 * @param eventName - The name of the event to track
	 * @param distinctId - Unique identifier for the user
	 * @param schema - Optional Zod schema for validating event data
	 * @param data - Event properties to send with the event
	 * @throws {Error} If schema validation fails
	 * @private
	 */
	private trackEvent<T extends Record<string, any>>(
		eventName: string, 
		distinctId: string,
		schema?: z.ZodSchema, 
		data?: T
	) {
		try {
			if (schema && data) schema.parse(data);
			const finalEventName = process.env.NODE_ENV !== 'production' ? `${eventName}_dev` : eventName;
			this.posthog.capture({
				distinctId,
				event: finalEventName,
				properties: data,
			});
		} catch (error) {
			console.error(`Event validation failed for ${eventName}:`, error);
			throw error;
		}
	}

	/**
	 * Internal method to identify a user in PostHog with associated properties.
	 * 
	 * **Important**: When a user is identified in PostHog, the properties provided here 
	 * will also be automatically set in Flywheel, ensuring user data consistency across both platforms.
	 * 
	 * @param user_id - Unique identifier for the user
	 * @param data - User properties to associate with this user (e.g., email, name, usage_type)
	 * @private
	 */
	private identify(user_id: string, data: Record<string, any>) {
		this.posthog.identify({
			distinctId: user_id,
			properties: data,
		});
	}

	/**
	 * Tracks a user sign-up event and identifies the user.
	 * 
	 * **IMPORTANT**: This event should only fire ONCE per user, when they first create their account.
	 * Do not call this method for subsequent sign-ins or profile updates.
	 * 
	 * This method captures a 'user_signed_up' event and sets the user's initial identity 
	 * with their user_id, email, first_name, and last_name in both PostHog and Flywheel.
	 * 
	 * @param data - Sign-up event data containing user_id, email, first_name, and last_name
	 * @example
	 * tracker.user_signed_up({ 
	 *   user_id: '123', 
	 *   email: 'newuser@example.com',
	 *   first_name: 'John',
	 *   last_name: 'Doe'
	 * });
	 */
	user_signed_up(data: UserSignedUpEvent) {
		this.trackEvent('user_signed_up', data.user_id, userSignedUpEventSchema, data);
		// **IMPORTANT**: When a user is identified in PostHog, the properties provided here will also be automatically set in Flywheel, ensuring user data consistency across both platforms.
		this.identify(data.user_id, { 
			user_id: data.user_id, 
			email: data.email,
			first_name: data.first_name,
			last_name: data.last_name,
		});
	}

	/**
	 * Tracks when a user adds a custom domain.
	 * 
	 * @param data - Event data containing user_id and domain
	 * @example
	 * tracker.user_added_custom_domain({ user_id: '123', domain: 'example.com' });
	 */
	user_added_custom_domain(data: UserAddedCustomDomainEvent) {
		this.trackEvent('user_added_custom_domain', data.user_id, userAddedCustomDomainEventSchema, data);
	}

	/**
	 * Tracks when a user creates a new link.
	 * 
	 * @param data - Event data containing user_id, short_link, destination, and optional content and actions
	 * @example
	 * tracker.user_created_link({ 
	 *   user_id: '123', 
	 *   short_link: 'abc123',
	 *   destination: 'https://example.com',
	 *   content: 'My link',
	 *   actions: ['click', 'share']
	 * });
	 */
	user_created_link(data: UserCreatedLinkEvent) {
		this.trackEvent('user_created_link', data.user_id, userCreatedLinkEventSchema, data);
	}

	/**
	 * Tracks when a new lead is created (optional event).
	 * 
	 * @param data - Event data containing user_id, email, id, and optional phone
	 * @example
	 * tracker.user_new_lead({ 
	 *   user_id: '123', 
	 *   email: 'lead@example.com',
	 *   id: 'lead_456',
	 *   phone: '+1234567890'
	 * });
	 */
	user_new_lead(data: UserNewLeadEvent) {
		this.trackEvent('user_new_lead', data.user_id, userNewLeadEventSchema, data);
	}

	/**
	 * Tracks when a new transaction occurs (optional event).
	 * 
	 * @param data - Event data containing user_id, lead, date, amount, and optional content and payment_type
	 * @example
	 * tracker.user_new_transaction({ 
	 *   user_id: '123', 
	 *   lead: 'lead_456',
	 *   date: '2024-01-15',
	 *   amount: 99.99,
	 *   content: 'Product purchase',
	 *   payment_type: 'credit_card'
	 * });
	 */
	user_new_transaction(data: UserNewTransactionEvent) {
		this.trackEvent('user_new_transaction', data.user_id, userNewTransactionEventSchema, data);
	}

	/**
	 * Tracks when a user connects an integration.
	 * 
	 * Creates an event with the format: {integration_name}_integration_connected
	 * 
	 * @param data - Event data containing user_id and integration_name
	 * @example
	 * tracker.integration_connected({ user_id: '123', integration_name: 'stripe' });
	 * // This will create an event: 'stripe_integration_connected'
	 */
	integration_connected(data: IntegrationConnectedEvent) {
		const eventName = `${data.integration_name}_integration_connected`;
		this.trackEvent(eventName, data.user_id, integrationConnectedEventSchema, data);
	}

	/**
	 * To add new events:
	 * 1. First add a schema to schemas.ts
	 * 2. Then add the event method to this file
	 * 
	 * Note: The schemas are useful because Flywheel also enforces schemas,
	 * ensuring data consistency across both PostHog and Flywheel.
	 */
}
