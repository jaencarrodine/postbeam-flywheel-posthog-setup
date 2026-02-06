import { z } from 'zod';

// Server-side event schemas

// Authentication events
export const userSignedUpEventSchema = z.object({
	user_id: z.string(),
	email: z.string().email(),
	first_name: z.string().optional(),
	last_name: z.string().optional(),
});

export const userLoggedInEventSchema = z.object({
	user_id: z.string(),
	email: z.string().email(),
});

// Onboarding sequence events
export const userSubmittedProfileDetailsStepEventSchema = z.object({
	user_id: z.string(),
	step_number: z.number().optional(),
	linkedin_profile_url: z.string().url(),
	company_name: z.string(),
	company_website: z.string().url(),
});

export const userCompletedMarvStepEventSchema = z.object({
	user_id: z.string(),
	step_number: z.number().optional(),
});

export const userCompletedScheduleFollowupsStepEventSchema = z.object({
	user_id: z.string(),
	step_number: z.number().optional(),
	followup_preferences_set: z.boolean().optional(),
});

export const userCompletedConnectLinkedinAccountStepEventSchema = z.object({
	user_id: z.string(),
	step_number: z.number().optional(),
	linkedin_account_connected: z.boolean().optional(),
});

// Post generation and management events
export const userClickedGeneratePostEventSchema = z.object({
	user_id: z.string(),
	source: z.enum(['marv', 'manual', 'template', 'library']).optional(), // Where they clicked from
});

export const userApprovedPostEventSchema = z.object({
	user_id: z.string(),
	post_id: z.string().optional(),
	post_length: z.number().optional(), // Character count
	has_image: z.boolean().optional(),
	generation_method: z.enum(['marv', 'manual', 'template']).optional(),
});

export const userDeniedPostEventSchema = z.object({
	user_id: z.string(),
	post_id: z.string().optional(),
	denial_reason: z.string().optional(), // Optional reason for denial
	generation_method: z.enum(['marv', 'manual', 'template']).optional(),
});

export const userScheduledPostEventSchema = z.object({
	user_id: z.string(),
	post_id: z.string().optional(),
	scheduled_date: z.string().optional(), // ISO date string
	scheduled_time: z.string().optional(), // Time string
});

export const userPostPublishedEventSchema = z.object({
	user_id: z.string(),
	post_id: z.string().optional(),
	linkedin_post_url: z.string().url().optional(),
	published_at: z.string().optional(), // ISO date string
	post_length: z.number().optional(),
	has_image: z.boolean().optional(),
});

// LinkedIn integration events
export const userAddedLinkedinSessionCookieEventSchema = z.object({
	user_id: z.string(),
	linkedin_account_id: z.string().optional(),
	cookie_added_at: z.string().optional(), // ISO date string
});

export const userPastedLinkedinPostSnipeUrlEventSchema = z.object({
	user_id: z.string(),
	linkedin_post_url: z.string().url(),
	snipe_type: z.enum(['engagement', 'analytics', 'lead_capture']).optional(),
});

export const userLinkedinConnectionCreatedEventSchema = z.object({
	user_id: z.string(),
	connection_linkedin_id: z.string().optional(),
	connection_name: z.string().optional(),
	connection_title: z.string().optional(),
	connection_company: z.string().optional(),
	source_post_id: z.string().optional(), // If connection came from a post engagement
});

// User activity events
export const userOpenedProfileEventSchema = z.object({
	user_id: z.string(),
	source: z.enum(['navigation', 'settings', 'onboarding']).optional(),
});

export const userViewedPostEventSchema = z.object({
	user_id: z.string(),
	post_id: z.string().optional(),
	post_type: z.enum(['draft', 'scheduled', 'published']).optional(),
	view_duration_seconds: z.number().optional(),
});

// Type exports
export type UserSignedUpEvent = z.infer<typeof userSignedUpEventSchema>;
export type UserLoggedInEvent = z.infer<typeof userLoggedInEventSchema>;
export type UserSubmittedProfileDetailsStepEvent = z.infer<typeof userSubmittedProfileDetailsStepEventSchema>;
export type UserCompletedMarvStepEvent = z.infer<typeof userCompletedMarvStepEventSchema>;
export type UserCompletedScheduleFollowupsStepEvent = z.infer<typeof userCompletedScheduleFollowupsStepEventSchema>;
export type UserCompletedConnectLinkedinAccountStepEvent = z.infer<typeof userCompletedConnectLinkedinAccountStepEventSchema>;
export type UserClickedGeneratePostEvent = z.infer<typeof userClickedGeneratePostEventSchema>;
export type UserApprovedPostEvent = z.infer<typeof userApprovedPostEventSchema>;
export type UserDeniedPostEvent = z.infer<typeof userDeniedPostEventSchema>;
export type UserScheduledPostEvent = z.infer<typeof userScheduledPostEventSchema>;
export type UserPostPublishedEvent = z.infer<typeof userPostPublishedEventSchema>;
export type UserAddedLinkedinSessionCookieEvent = z.infer<typeof userAddedLinkedinSessionCookieEventSchema>;
export type UserPastedLinkedinPostSnipeUrlEvent = z.infer<typeof userPastedLinkedinPostSnipeUrlEventSchema>;
export type UserLinkedinConnectionCreatedEvent = z.infer<typeof userLinkedinConnectionCreatedEventSchema>;
export type UserOpenedProfileEvent = z.infer<typeof userOpenedProfileEventSchema>;
export type UserViewedPostEvent = z.infer<typeof userViewedPostEventSchema>;
