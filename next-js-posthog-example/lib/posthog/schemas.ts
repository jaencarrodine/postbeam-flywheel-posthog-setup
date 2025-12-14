import { z } from 'zod';

// Client-side event schemas
export const userSignedInEventSchema = z.object({
	user_id: z.string(),
	email: z.string().email(),
});

export type UserSignedInEvent = z.infer<typeof userSignedInEventSchema>;
