"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EventTracker } from "@/lib/posthog/EventTracker";

const eventTracker = new EventTracker();

export default function Home() {
  const [userId, setUserId] = useState("user_123");
  const [email, setEmail] = useState("user@example.com");

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 to-neutral-100 dark:from-neutral-950 dark:to-neutral-900">
      <div className="container mx-auto py-12 px-4">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold tracking-tight mb-4">PostHog Event Tracker Examples</h1>
          <p className="text-lg text-muted-foreground">
            Interactive examples of client-side EventTracker tracking functions
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-4xl mx-auto">
          {/* User Signed In */}
          <Card>
            <CardHeader>
              <CardTitle>User Signed In Event</CardTitle>
              <CardDescription>Track user sign-in events (client-side)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="signin-user-id">User ID</Label>
                <Input
                  id="signin-user-id"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="user_123"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signin-email">Email</Label>
                <Input
                  id="signin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@example.com"
                />
              </div>
              <Button
                onClick={() => {
                  eventTracker.user_signed_in({ user_id: userId, email });
                  alert("User signed in event tracked!");
                }}
                className="w-full"
              >
                Track User Signed In
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="mt-12 p-6 bg-white dark:bg-neutral-800 rounded-lg border max-w-4xl mx-auto">
          <h2 className="text-2xl font-semibold mb-4">How to Use</h2>
          <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
            <li>Fill in the form fields for the event type</li>
            <li>Click the button to trigger the corresponding PostHog event</li>
            <li>Events are validated using Zod schemas before being sent</li>
            <li>Check your PostHog dashboard to see the tracked events</li>
            <li>Events in non-production environments are suffixed with <code className="px-1 py-0.5 bg-neutral-100 dark:bg-neutral-900 rounded">_dev</code></li>
          </ol>
          <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
            <p className="text-sm text-blue-900 dark:text-blue-100">
              <strong>Note:</strong> This example only shows client-side events. Server-side events (user_signed_up, user_added_custom_domain, user_created_link, etc.) should be tracked from your backend server.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
