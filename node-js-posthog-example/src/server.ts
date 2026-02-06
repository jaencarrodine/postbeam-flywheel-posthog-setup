import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import { EventTracker } from './lib/posthog/EventTracker';
import { getPostHogClient, shutdownPostHog } from './lib/posthog/client';
import { handleSupabaseUserSignup } from './webhooks/supabase-user-signup';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(express.json());

// Initialize PostHog client and EventTracker
const posthogClient = getPostHogClient();
const eventTracker = new EventTracker(posthogClient);

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
	res.json({ status: 'ok', message: 'Server is running' });
});

// Authentication events
app.post('/events/user-signed-up', (req: Request, res: Response) => {
	try {
		const { user_id, email, first_name, last_name } = req.body;
		eventTracker.user_signed_up({ user_id, email, first_name, last_name });
		res.json({ success: true, message: 'User signed up event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track user signed up event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

app.post('/events/user-logged-in', (req: Request, res: Response) => {
	try {
		const { user_id, email } = req.body;
		eventTracker.user_logged_in({ user_id, email });
		res.json({ success: true, message: 'User logged in event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track user logged in event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

// Onboarding sequence events
app.post('/events/user-submitted-profile-details-step', (req: Request, res: Response) => {
	try {
		const { user_id, step_number, linkedin_profile_url, company_name, company_website } = req.body;
		eventTracker.user_submitted_profile_details_step({ user_id, step_number, linkedin_profile_url, company_name, company_website });
		res.json({ success: true, message: 'User submitted profile details step event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track user submitted profile details step event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

app.post('/events/user-completed-marv-step', (req: Request, res: Response) => {
	try {
		const { user_id, step_number } = req.body;
		eventTracker.user_completed_marv_step({ user_id, step_number });
		res.json({ success: true, message: 'User completed Marv step event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track user completed Marv step event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

app.post('/events/user-completed-schedule-followups-step', (req: Request, res: Response) => {
	try {
		const { user_id, step_number, followup_preferences_set } = req.body;
		eventTracker.user_completed_schedule_followups_step({ user_id, step_number, followup_preferences_set });
		res.json({ success: true, message: 'User completed schedule followups step event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track user completed schedule followups step event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

app.post('/events/user-completed-connect-linkedin-account-step', (req: Request, res: Response) => {
	try {
		const { user_id, step_number, linkedin_account_connected } = req.body;
		eventTracker.user_completed_connect_linkedin_account_step({ user_id, step_number, linkedin_account_connected });
		res.json({ success: true, message: 'User completed connect LinkedIn account step event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track user completed connect LinkedIn account step event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

// Post generation and management events
app.post('/events/user-clicked-generate-post', (req: Request, res: Response) => {
	try {
		const { user_id, source } = req.body;
		eventTracker.user_clicked_generate_post({ user_id, source });
		res.json({ success: true, message: 'User clicked generate post event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track user clicked generate post event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

app.post('/events/user-approved-post', (req: Request, res: Response) => {
	try {
		const { user_id, post_id, post_length, has_image, generation_method } = req.body;
		eventTracker.user_approved_post({ user_id, post_id, post_length, has_image, generation_method });
		res.json({ success: true, message: 'User approved post event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track user approved post event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

app.post('/events/user-denied-post', (req: Request, res: Response) => {
	try {
		const { user_id, post_id, denial_reason, generation_method } = req.body;
		eventTracker.user_denied_post({ user_id, post_id, denial_reason, generation_method });
		res.json({ success: true, message: 'User denied post event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track user denied post event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

app.post('/events/user-scheduled-post', (req: Request, res: Response) => {
	try {
		const { user_id, post_id, scheduled_date, scheduled_time } = req.body;
		eventTracker.user_scheduled_post({ user_id, post_id, scheduled_date, scheduled_time });
		res.json({ success: true, message: 'User scheduled post event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track user scheduled post event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

app.post('/events/user-post-published', (req: Request, res: Response) => {
	try {
		const { user_id, post_id, linkedin_post_url, published_at, post_length, has_image } = req.body;
		eventTracker.user_post_published({ user_id, post_id, linkedin_post_url, published_at, post_length, has_image });
		res.json({ success: true, message: 'User post published event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track user post published event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

// LinkedIn integration events
app.post('/events/user-added-linkedin-session-cookie', (req: Request, res: Response) => {
	try {
		const { user_id, linkedin_account_id, cookie_added_at } = req.body;
		eventTracker.user_added_linkedin_session_cookie({ user_id, linkedin_account_id, cookie_added_at });
		res.json({ success: true, message: 'User added LinkedIn session cookie event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track user added LinkedIn session cookie event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

app.post('/events/user-pasted-linkedin-post-snipe-url', (req: Request, res: Response) => {
	try {
		const { user_id, linkedin_post_url, snipe_type } = req.body;
		eventTracker.user_pasted_linkedin_post_snipe_url({ user_id, linkedin_post_url, snipe_type });
		res.json({ success: true, message: 'User pasted LinkedIn post snipe URL event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track user pasted LinkedIn post snipe URL event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

app.post('/events/user-linkedin-connection-created', (req: Request, res: Response) => {
	try {
		const { user_id, connection_linkedin_id, connection_name, connection_title, connection_company, source_post_id } = req.body;
		eventTracker.user_linkedin_connection_created({ user_id, connection_linkedin_id, connection_name, connection_title, connection_company, source_post_id });
		res.json({ success: true, message: 'User LinkedIn connection created event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track user LinkedIn connection created event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

// User activity events
app.post('/events/user-opened-profile', (req: Request, res: Response) => {
	try {
		const { user_id, source } = req.body;
		eventTracker.user_opened_profile({ user_id, source });
		res.json({ success: true, message: 'User opened profile event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track user opened profile event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

app.post('/events/user-viewed-post', (req: Request, res: Response) => {
	try {
		const { user_id, post_id, post_type, view_duration_seconds } = req.body;
		eventTracker.user_viewed_post({ user_id, post_id, post_type, view_duration_seconds });
		res.json({ success: true, message: 'User viewed post event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track user viewed post event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

// Supabase webhook for user sign-ups
app.post('/webhooks/supabase/user-signup', handleSupabaseUserSignup(eventTracker));

// Start server
const server = app.listen(PORT, () => {
	console.log(`Server is running on http://localhost:${PORT}`);
	console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
	console.log('SIGTERM signal received: closing HTTP server');
	server.close(async () => {
		console.log('HTTP server closed');
		await shutdownPostHog();
		process.exit(0);
	});
});

process.on('SIGINT', async () => {
	console.log('SIGINT signal received: closing HTTP server');
	server.close(async () => {
		console.log('HTTP server closed');
		await shutdownPostHog();
		process.exit(0);
	});
});
