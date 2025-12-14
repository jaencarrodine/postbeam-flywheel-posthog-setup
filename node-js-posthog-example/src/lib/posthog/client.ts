import { PostHog } from 'posthog-node';

let posthogClient: PostHog | null = null;

export const getPostHogClient = (): PostHog => {
	if (!posthogClient) {
		const apiKey = process.env.POSTHOG_API_KEY;
		const host = process.env.POSTHOG_HOST || 'https://app.posthog.com';

		if (!apiKey) {
			throw new Error('POSTHOG_API_KEY environment variable is required');
		}

		posthogClient = new PostHog(apiKey, { host });
	}

	return posthogClient;
};

export const shutdownPostHog = async (): Promise<void> => {
	if (posthogClient) {
		await posthogClient.shutdown();
	}
};
