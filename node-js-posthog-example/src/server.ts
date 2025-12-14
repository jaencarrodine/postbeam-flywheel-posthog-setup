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

// Sign in event endpoint
app.post('/events/sign-in', (req: Request, res: Response) => {
	try {
		const { user_id, email } = req.body;
		eventTracker.sign_in({ user_id, email });
		res.json({ success: true, message: 'Sign in event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track sign in event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

// Sign up event endpoint
app.post('/events/sign-up', (req: Request, res: Response) => {
	try {
		const { user_id, email } = req.body;
		eventTracker.sign_up({ user_id, email });
		res.json({ success: true, message: 'Sign up event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track sign up event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

// Sign out event endpoint
app.post('/events/sign-out', (req: Request, res: Response) => {
	try {
		const { user_id } = req.body;
		eventTracker.sign_out({ user_id });
		res.json({ success: true, message: 'Sign out event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track sign out event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

// Update user profile event endpoint
app.post('/events/update-profile', (req: Request, res: Response) => {
	try {
		const { user_id, first_name, last_name, job_title } = req.body;
		eventTracker.update_user_profile({ user_id, first_name, last_name, job_title });
		res.json({ success: true, message: 'Update profile event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track update profile event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

// Complete onboarding step event endpoint
app.post('/events/complete-onboarding-step', (req: Request, res: Response) => {
	try {
		const { user_id, step_name, step_number } = req.body;
		eventTracker.complete_onboarding_step(step_name, { user_id, step_name, step_number });
		res.json({ success: true, message: 'Complete onboarding step event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track complete onboarding step event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

// Submit tell us about yourself event endpoint
app.post('/events/submit-tell-us-about-yourself', (req: Request, res: Response) => {
	try {
		const { user_id, usage_type, referral_source } = req.body;
		eventTracker.submit_tell_us_about_yourself({ user_id, usage_type, referral_source });
		res.json({ success: true, message: 'Submit tell us about yourself event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track submit tell us about yourself event', 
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
