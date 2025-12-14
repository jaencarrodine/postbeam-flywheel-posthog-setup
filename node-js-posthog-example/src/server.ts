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

// User signed up event endpoint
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

// User added custom domain event endpoint
app.post('/events/user-added-custom-domain', (req: Request, res: Response) => {
	try {
		const { user_id, domain } = req.body;
		eventTracker.user_added_custom_domain({ user_id, domain });
		res.json({ success: true, message: 'User added custom domain event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track user added custom domain event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

// User created link event endpoint
app.post('/events/user-created-link', (req: Request, res: Response) => {
	try {
		const { user_id, short_link, destination, content, actions } = req.body;
		eventTracker.user_created_link({ user_id, short_link, destination, content, actions });
		res.json({ success: true, message: 'User created link event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track user created link event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

// User new lead event endpoint (optional)
app.post('/events/user-new-lead', (req: Request, res: Response) => {
	try {
		const { user_id, email, phone, id } = req.body;
		eventTracker.user_new_lead({ user_id, email, phone, id });
		res.json({ success: true, message: 'User new lead event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track user new lead event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

// User new transaction event endpoint (optional)
app.post('/events/user-new-transaction', (req: Request, res: Response) => {
	try {
		const { user_id, lead, date, amount, content, payment_type } = req.body;
		eventTracker.user_new_transaction({ user_id, lead, date, amount, content, payment_type });
		res.json({ success: true, message: 'User new transaction event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track user new transaction event', 
			error: error instanceof Error ? error.message : 'Unknown error' 
		});
	}
});

// Integration connected event endpoint
app.post('/events/integration-connected', (req: Request, res: Response) => {
	try {
		const { user_id, integration_name } = req.body;
		eventTracker.integration_connected({ user_id, integration_name });
		res.json({ success: true, message: 'Integration connected event tracked' });
	} catch (error) {
		res.status(400).json({ 
			success: false, 
			message: 'Failed to track integration connected event', 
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
