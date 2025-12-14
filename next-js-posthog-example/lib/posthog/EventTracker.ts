import { z } from 'zod';
import posthog from 'posthog-js'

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
 * const tracker = new EventTracker();
 * 
 * // Track a sign up event
 * tracker.sign_up({ user_id: '123', email: 'user@example.com' });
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

	sign_in(data: SignInEvent) {
		this.trackEvent('user_signed_in', signInEventSchema, data);
		this.identify(data.user_id, { user_id: data.user_id, email: data.email });
	}

	sign_up(data: SignUpEvent) {
		this.trackEvent('user_signed_up', signUpEventSchema, data);
		this.identify(data.user_id, { user_id: data.user_id, email: data.email });
	}

	sign_out(data: SignOutEvent) {
		this.trackEvent('user_signed_out', signOutEventSchema, data);
	}

	update_user_profile(data: UpdateUserProfileEvent) {
		this.identify(data.user_id, data);
		this.trackEvent('user_updated_profile', updateUserProfileEventSchema, data);
	}

	complete_onboarding_step(step_name: string, data: CompleteOnboardingStepEvent) {
		this.trackEvent(`user_completed_onboarding_step_${step_name}`, completeOnboardingStepEventSchema, data);
	}

	submit_tell_us_about_yourself(data: SubmitTellUsAboutYourselfEvent) {
		this.trackEvent('user_submitted_tell_us_about_yourself', submitTellUsAboutYourselfEventSchema, data);
		this.identify(data.user_id, { usage_type: data.usage_type, referral_source: data.referral_source });
	}

	

	//To add new events, first add a schema to schemas.ts, then add the event to this file.
	//the schemas are usefull because flywheel also enforces schemas.
}
