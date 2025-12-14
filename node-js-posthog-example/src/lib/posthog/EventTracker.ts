import { z } from 'zod';
import { PostHog } from 'posthog-node';

import {
	CompleteOnboardingStepEvent,
	SignInEvent,
	SignOutEvent,
	SignUpEvent,
	SubmitTellUsAboutYourselfEvent,
	UpdateUserProfileEvent,
	completeOnboardingStepEventSchema,
	signInEventSchema,
	signOutEventSchema,
	signUpEventSchema,
	submitTellUsAboutYourselfEventSchema,
	updateUserProfileEventSchema,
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
 * tracker.sign_up({ user_id: '123', email: 'user@example.com' });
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
	 * Tracks a user sign-in event and identifies the user.
	 * 
	 * This method captures a 'user_signed_in' event and updates the user's identity 
	 * with their user_id and email in both PostHog and Flywheel.
	 * 
	 * @param data - Sign-in event data containing user_id and email
	 * @example
	 * tracker.sign_in({ user_id: '123', email: 'user@example.com' });
	 */
	sign_in(data: SignInEvent) {
		this.trackEvent('user_signed_in', data.user_id, signInEventSchema, data);
		// **IMPORTANT**: When a user is identified in PostHog, the properties provided here will also be automatically set in Flywheel, ensuring user data consistency across both platforms.
		this.identify(data.user_id, { user_id: data.user_id, email: data.email });
	}

	/**
	 * Tracks a user sign-up event and identifies the user.
	 * 
	 * **IMPORTANT**: This event should only fire ONCE per user, when they first create their account.
	 * Do not call this method for subsequent sign-ins or profile updates.
	 * 
	 * This method captures a 'user_signed_up' event and sets the user's initial identity 
	 * with their user_id and email in both PostHog and Flywheel.
	 * 
	 * @param data - Sign-up event data containing user_id and email
	 * @example
	 * !! Only call this once per user !! implementing it on server side is recommended. 
	 * tracker.sign_up({ user_id: '123', email: 'newuser@example.com' });
	 */
	sign_up(data: SignUpEvent) {
		this.trackEvent('user_signed_up', data.user_id, signUpEventSchema, data);
		// **IMPORTANT**: When a user is identified in PostHog, the properties provided here will also be automatically set in Flywheel, ensuring user data consistency across both platforms.
		this.identify(data.user_id, { user_id: data.user_id, email: data.email });
	}

	/**
	 * Tracks a user sign-out event.
	 * 
	 * This method captures a 'user_signed_out' event without modifying the user's identity.
	 * 
	 * @param data - Sign-out event data containing user_id
	 * @example
	 * tracker.sign_out({ user_id: '123' });
	 */
	sign_out(data: SignOutEvent) {
		this.trackEvent('user_signed_out', data.user_id, signOutEventSchema, data);
	}

	/**
	 * Tracks a user profile update event and updates the user's identity.
	 * 
	 * This method first updates the user's identity with the new profile data in both 
	 * PostHog and Flywheel, then tracks a 'user_updated_profile' event.
	 * 
	 * @param data - User profile data including user_id and any updated properties
	 * @example
	 * tracker.update_user_profile({ 
	 *   user_id: '123', 
	 *   name: 'John Doe',
	 *   company: 'Acme Corp' 
	 * });
	 */
	update_user_profile(data: UpdateUserProfileEvent) {
		// **IMPORTANT**: When a user is identified in PostHog, the properties provided here will also be automatically set in Flywheel, ensuring user data consistency across both platforms.
		this.identify(data.user_id, data);
		this.trackEvent('user_updated_profile', data.user_id, updateUserProfileEventSchema, data);
	}

	/**
	 * Tracks when a user completes an onboarding step.
	 * 
	 * This method creates a dynamic event name based on the step name, allowing you to track 
	 * individual onboarding step completions (e.g., 'user_completed_onboarding_step_profile').
	 * 
	 * @param step_name - The name of the onboarding step (e.g., 'profile', 'preferences', 'verification')
	 * @param data - Onboarding step data including user_id
	 * @example
	 * tracker.complete_onboarding_step('profile', { user_id: '123' });
	 */
	complete_onboarding_step(step_name: string, data: CompleteOnboardingStepEvent) {
		this.trackEvent(`user_completed_onboarding_step_${step_name}`, data.user_id, completeOnboardingStepEventSchema, data);
	}

	/**
	 * Tracks when a user submits the "Tell us about yourself" form and updates their identity.
	 * 
	 * This method captures the submission event and updates the user's identity with their 
	 * usage_type and referral_source in both PostHog and Flywheel.
	 * 
	 * @param data - Form data including user_id, usage_type, and referral_source
	 * @example
	 * tracker.submit_tell_us_about_yourself({ 
	 *   user_id: '123', 
	 *   usage_type: 'business',
	 *   referral_source: 'google' 
	 * });
	 */
	submit_tell_us_about_yourself(data: SubmitTellUsAboutYourselfEvent) {
		this.trackEvent('user_submitted_tell_us_about_yourself', data.user_id, submitTellUsAboutYourselfEventSchema, data);
		this.identify(data.user_id, { usage_type: data.usage_type, referral_source: data.referral_source });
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

