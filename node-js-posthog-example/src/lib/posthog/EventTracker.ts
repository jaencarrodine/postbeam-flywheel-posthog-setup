import { z } from 'zod';
import { PostHog } from 'posthog-node';

import {
	UserSignedUpEvent,
	UserLoggedInEvent,
	UserSubmittedProfileDetailsStepEvent,
	UserCompletedMarvStepEvent,
	UserCompletedScheduleFollowupsStepEvent,
	UserCompletedConnectLinkedinAccountStepEvent,
	UserClickedGeneratePostEvent,
	UserApprovedPostEvent,
	UserDeniedPostEvent,
	UserScheduledPostEvent,
	UserPostPublishedEvent,
	UserAddedLinkedinSessionCookieEvent,
	UserPastedLinkedinPostSnipeUrlEvent,
	UserLinkedinConnectionCreatedEvent,
	UserOpenedProfileEvent,
	UserViewedPostEvent,
	userSignedUpEventSchema,
	userLoggedInEventSchema,
	userSubmittedProfileDetailsStepEventSchema,
	userCompletedMarvStepEventSchema,
	userCompletedScheduleFollowupsStepEventSchema,
	userCompletedConnectLinkedinAccountStepEventSchema,
	userClickedGeneratePostEventSchema,
	userApprovedPostEventSchema,
	userDeniedPostEventSchema,
	userScheduledPostEventSchema,
	userPostPublishedEventSchema,
	userAddedLinkedinSessionCookieEventSchema,
	userPastedLinkedinPostSnipeUrlEventSchema,
	userLinkedinConnectionCreatedEventSchema,
	userOpenedProfileEventSchema,
	userViewedPostEventSchema,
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
	 * with their user_id, email, and optionally first_name and last_name in both PostHog and Flywheel.
	 * 
	 * @param data - Sign-up event data containing user_id, email, and optionally first_name and last_name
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
		const identifyData: Record<string, any> = { 
			user_id: data.user_id, 
			email: data.email,
		};
		if (data.first_name) identifyData.first_name = data.first_name;
		if (data.last_name) identifyData.last_name = data.last_name;
		this.identify(data.user_id, identifyData);
	}

	/**
	 * Tracks a user login event and identifies the user.
	 * 
	 * This method captures a 'user_logged_in' event and updates the user's identity 
	 * with their user_id and email in both PostHog and Flywheel.
	 * 
	 * @param data - Login event data containing user_id and email
	 * @example
	 * tracker.user_logged_in({ user_id: '123', email: 'user@example.com' });
	 */
	user_logged_in(data: UserLoggedInEvent) {
		this.trackEvent('user_logged_in', data.user_id, userLoggedInEventSchema, data);
		this.identify(data.user_id, { 
			user_id: data.user_id, 
			email: data.email,
		});
	}

	/**
	 * Tracks when a user submits their profile details during onboarding.
	 * 
	 * @param data - Event data containing user_id and optional step_number and profile_completeness
	 * @example
	 * tracker.user_submitted_profile_details_step({ 
	 *   user_id: '123', 
	 *   step_number: 1,
	 *   linkedin_profile_url: 'https://linkedin.com/in/john-doe',
	 *   company_name: 'Acme Corp',
	 *   company_website: 'https://acme.com'
	 * });
	 */
	user_submitted_profile_details_step(data: UserSubmittedProfileDetailsStepEvent) {
		this.trackEvent('user_submitted_profile_details_step', data.user_id, userSubmittedProfileDetailsStepEventSchema, data);
		this.identify(data.user_id, { 
			user_id: data.user_id, 
			linkedin_profile_url: data.linkedin_profile_url,
			company_name: data.company_name,
			company_website: data.company_website,
		});
	}

	/**
	 * Tracks when a user completes the Marv (AI assistant) training step during onboarding.
	 * 
	 * @param data - Event data containing user_id and optional step_number and training_samples_provided
	 * @example
	 * tracker.user_completed_marv_step({ 
	 *   user_id: '123', 
	 *   step_number: 2,
	 * });
	 */
	user_completed_marv_step(data: UserCompletedMarvStepEvent) {
		this.trackEvent('user_completed_marv_step', data.user_id, userCompletedMarvStepEventSchema, data);
	}

	/**
	 * Tracks when a user completes the schedule followups step during onboarding.
	 * 
	 * @param data - Event data containing user_id and optional step_number and followup_preferences_set
	 * @example
	 * tracker.user_completed_schedule_followups_step({ 
	 *   user_id: '123', 
	 *   step_number: 3,
	 *   followup_preferences_set: true
	 * });
	 */
	user_completed_schedule_followups_step(data: UserCompletedScheduleFollowupsStepEvent) {
		this.trackEvent('user_completed_schedule_followups_step', data.user_id, userCompletedScheduleFollowupsStepEventSchema, data);
	}

	/**
	 * Tracks when a user completes the LinkedIn account connection step during onboarding.
	 * 
	 * @param data - Event data containing user_id and optional step_number and linkedin_account_connected
	 * @example
	 * tracker.user_completed_connect_linkedin_account_step({ 
	 *   user_id: '123', 
	 *   step_number: 4,
	 *   linkedin_account_connected: true
	 * });
	 */
	user_completed_connect_linkedin_account_step(data: UserCompletedConnectLinkedinAccountStepEvent) {
		this.trackEvent('user_completed_connect_linkedin_account_step', data.user_id, userCompletedConnectLinkedinAccountStepEventSchema, data);
	}

	/**
	 * Tracks when a user clicks the generate post button.
	 * 
	 * @param data - Event data containing user_id and optional source
	 * @example
	 * tracker.user_clicked_generate_post({ 
	 *   user_id: '123', 
	 *   source: 'marv'
	 * });
	 */
	user_clicked_generate_post(data: UserClickedGeneratePostEvent) {
		this.trackEvent('user_clicked_generate_post', data.user_id, userClickedGeneratePostEventSchema, data);
	}

	/**
	 * Tracks when a user approves a generated post.
	 * 
	 * @param data - Event data containing user_id and optional post metadata
	 * @example
	 * tracker.user_approved_post({ 
	 *   user_id: '123', 
	 *   post_id: 'post_456',
	 *   post_length: 250,
	 *   has_image: true,
	 *   generation_method: 'marv'
	 * });
	 */
	user_approved_post(data: UserApprovedPostEvent) {
		this.trackEvent('user_approved_post', data.user_id, userApprovedPostEventSchema, data);
	}

	/**
	 * Tracks when a user denies/rejects a generated post.
	 * 
	 * @param data - Event data containing user_id and optional post_id and denial_reason
	 * @example
	 * tracker.user_denied_post({ 
	 *   user_id: '123', 
	 *   post_id: 'post_456',
	 *   denial_reason: 'Tone not right',
	 *   generation_method: 'marv'
	 * });
	 */
	user_denied_post(data: UserDeniedPostEvent) {
		this.trackEvent('user_denied_post', data.user_id, userDeniedPostEventSchema, data);
	}

	/**
	 * Tracks when a user schedules a post for future publication.
	 * 
	 * @param data - Event data containing user_id and optional scheduling details
	 * @example
	 * tracker.user_scheduled_post({ 
	 *   user_id: '123', 
	 *   post_id: 'post_456',
	 *   scheduled_date: '2024-01-15',
	 *   scheduled_time: '10:00'
	 * });
	 */
	user_scheduled_post(data: UserScheduledPostEvent) {
		this.trackEvent('user_scheduled_post', data.user_id, userScheduledPostEventSchema, data);
	}

	/**
	 * Tracks when a post is published and goes live on LinkedIn.
	 * 
	 * @param data - Event data containing user_id and optional post metadata
	 * @example
	 * tracker.user_post_published({ 
	 *   user_id: '123', 
	 *   post_id: 'post_456',
	 *   linkedin_post_url: 'https://linkedin.com/posts/...',
	 *   published_at: '2024-01-15T10:00:00Z',
	 *   post_length: 250,
	 *   has_image: true
	 * });
	 */
	user_post_published(data: UserPostPublishedEvent) {
		this.trackEvent('user_post_published', data.user_id, userPostPublishedEventSchema, data);
	}

	/**
	 * Tracks when a user adds a LinkedIn session cookie for authentication.
	 * 
	 * @param data - Event data containing user_id and optional linkedin_account_id
	 * @example
	 * tracker.user_added_linkedin_session_cookie({ 
	 *   user_id: '123', 
	 *   linkedin_account_id: 'linkedin_789',
	 *   cookie_added_at: '2024-01-15T10:00:00Z'
	 * });
	 */
	user_added_linkedin_session_cookie(data: UserAddedLinkedinSessionCookieEvent) {
		this.trackEvent('user_added_linkedin_session_cookie', data.user_id, userAddedLinkedinSessionCookieEventSchema, data);
	}

	/**
	 * Tracks when a user pastes a LinkedIn post URL to snipe (capture engagement).
	 * 
	 * @param data - Event data containing user_id, linkedin_post_url and optional snipe_type
	 * @example
	 * tracker.user_pasted_linkedin_post_snipe_url({ 
	 *   user_id: '123', 
	 *   linkedin_post_url: 'https://linkedin.com/posts/...',
	 *   snipe_type: 'engagement'
	 * });
	 */
	user_pasted_linkedin_post_snipe_url(data: UserPastedLinkedinPostSnipeUrlEvent) {
		this.trackEvent('user_pasted_linkedin_post_snipe_url', data.user_id, userPastedLinkedinPostSnipeUrlEventSchema, data);
	}

	/**
	 * Tracks when a user creates a LinkedIn connection through the platform.
	 * 
	 * @param data - Event data containing user_id and optional connection details
	 * @example
	 * tracker.user_linkedin_connection_created({ 
	 *   user_id: '123', 
	 *   connection_linkedin_id: 'linkedin_789',
	 *   connection_name: 'John Doe',
	 *   connection_title: 'CEO',
	 *   connection_company: 'Acme Corp',
	 *   source_post_id: 'post_456'
	 * });
	 */
	user_linkedin_connection_created(data: UserLinkedinConnectionCreatedEvent) {
		this.trackEvent('user_linkedin_connection_created', data.user_id, userLinkedinConnectionCreatedEventSchema, data);
	}

	/**
	 * Tracks when a user opens their profile page.
	 * 
	 * @param data - Event data containing user_id and optional source
	 * @example
	 * tracker.user_opened_profile({ 
	 *   user_id: '123', 
	 *   source: 'navigation'
	 * });
	 */
	user_opened_profile(data: UserOpenedProfileEvent) {
		this.trackEvent('user_opened_profile', data.user_id, userOpenedProfileEventSchema, data);
	}

	/**
	 * Tracks when a user views a post (draft, scheduled, or published).
	 * 
	 * @param data - Event data containing user_id and optional post details
	 * @example
	 * tracker.user_viewed_post({ 
	 *   user_id: '123', 
	 *   post_id: 'post_456',
	 *   post_type: 'published',
	 *   view_duration_seconds: 45
	 * });
	 */
	user_viewed_post(data: UserViewedPostEvent) {
		this.trackEvent('user_viewed_post', data.user_id, userViewedPostEventSchema, data);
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
