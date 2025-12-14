import { z } from 'zod';

// Define event schemas
export const signInEventSchema = z.object({
	user_id: z.string(),
	email: z.string().email(),
});

export const signUpEventSchema = z.object({
	user_id: z.string(),
	email: z.string().email(),
});

export const signOutEventSchema = z.object({
	user_id: z.string(),
});

export const updateUserProfileEventSchema = z.object({
	user_id: z.string(),
	first_name: z.string(),
	last_name: z.string(),
	job_title: z.string(),
});

export const completeOnboardingStepEventSchema = z.object({
	user_id: z.string(),
	step_name: z.string(),
	step_number: z.number(),
});

export const submitTellUsAboutYourselfEventSchema = z.object({
	user_id: z.string(),
	usage_type: z.enum(['business', 'personal']),
	referral_source: z.string(),
});



export type SignInEvent = z.infer<typeof signInEventSchema>;
export type SignUpEvent = z.infer<typeof signUpEventSchema>;
export type SignOutEvent = z.infer<typeof signOutEventSchema>;

export type UpdateUserProfileEvent = z.infer<typeof updateUserProfileEventSchema>;
export type CompleteOnboardingStepEvent = z.infer<typeof completeOnboardingStepEventSchema>;
export type SubmitTellUsAboutYourselfEvent = z.infer<typeof submitTellUsAboutYourselfEventSchema>;
