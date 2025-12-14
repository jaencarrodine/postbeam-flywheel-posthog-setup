import { z } from 'zod';

// Server-side event schemas

export const userSignedUpEventSchema = z.object({
	user_id: z.string(),
	email: z.string().email(),
	first_name: z.string(),
	last_name: z.string(),
});

export const userAddedCustomDomainEventSchema = z.object({
	user_id: z.string(),
	domain: z.string(),
});

export const userCreatedLinkEventSchema = z.object({
	user_id: z.string(),
	short_link: z.string(),
	destination: z.string(),
	content: z.string().optional(),
	actions: z.array(z.string()).optional(),
});

export const userNewLeadEventSchema = z.object({
	user_id: z.string(),
	email: z.string().email(),
	phone: z.string().optional(),
	id: z.string(),
});

export const userNewTransactionEventSchema = z.object({
	user_id: z.string(),
	lead: z.string(),
	date: z.string(),
	amount: z.number(),
	content: z.string().optional(),
	payment_type: z.string().optional(),
});

export const integrationConnectedEventSchema = z.object({
	user_id: z.string(),
	integration_name: z.enum([
		'framer',
		'typeform',
		'convertkit',
		'calendly',
		'iclosed',
		'stripe',
		'fanbasis',
		'whop',
		'teachable',
		'cloudflare',
	]),
});

// Type exports
export type UserSignedUpEvent = z.infer<typeof userSignedUpEventSchema>;
export type UserAddedCustomDomainEvent = z.infer<typeof userAddedCustomDomainEventSchema>;
export type UserCreatedLinkEvent = z.infer<typeof userCreatedLinkEventSchema>;
export type UserNewLeadEvent = z.infer<typeof userNewLeadEventSchema>;
export type UserNewTransactionEvent = z.infer<typeof userNewTransactionEventSchema>;
export type IntegrationConnectedEvent = z.infer<typeof integrationConnectedEventSchema>;
