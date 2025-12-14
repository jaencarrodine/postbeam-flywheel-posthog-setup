"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EventTracker } from "@/lib/posthog/EventTracker";

const eventTracker = new EventTracker();

export default function Home() {
  const [userId, setUserId] = useState("user_123");
  const [email, setEmail] = useState("user@example.com");
  const [firstName, setFirstName] = useState("John");
  const [lastName, setLastName] = useState("Doe");
  const [jobTitle, setJobTitle] = useState("Software Engineer");
  const [stepNumber, setStepNumber] = useState(1);
  const [usageType, setUsageType] = useState<"business" | "personal">("business");
  const [referralSource, setReferralSource] = useState("google");
  const [provider, setProvider] = useState<"gmail" | "outlook">("gmail");

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 to-neutral-100 dark:from-neutral-950 dark:to-neutral-900">
      <div className="container mx-auto py-12 px-4">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold tracking-tight mb-4">PostHog Event Tracker Examples</h1>
          <p className="text-lg text-muted-foreground">
            Interactive examples of all EventTracker tracking functions
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Sign In */}
          <Card>
            <CardHeader>
              <CardTitle>Sign In Event</CardTitle>
              <CardDescription>Track user sign-in events</CardDescription>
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
                  eventTracker.sign_in({ user_id: userId, email });
                  alert("Sign-in event tracked!");
                }}
                className="w-full"
              >
                Track Sign In
              </Button>
            </CardContent>
          </Card>

          {/* Sign Up */}
          <Card>
            <CardHeader>
              <CardTitle>Sign Up Event</CardTitle>
              <CardDescription>Track new user registrations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="signup-user-id">User ID</Label>
                <Input
                  id="signup-user-id"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="user_123"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-email">Email</Label>
                <Input
                  id="signup-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@example.com"
                />
              </div>
              <Button
                onClick={() => {
                  eventTracker.sign_up({ user_id: userId, email });
                  alert("Sign-up event tracked!");
                }}
                className="w-full"
                variant="secondary"
              >
                Track Sign Up
              </Button>
            </CardContent>
          </Card>

          {/* Sign Out */}
          <Card>
            <CardHeader>
              <CardTitle>Sign Out Event</CardTitle>
              <CardDescription>Track user sign-out events</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="signout-user-id">User ID</Label>
                <Input
                  id="signout-user-id"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="user_123"
                />
              </div>
              <Button
                onClick={() => {
                  eventTracker.sign_out({ user_id: userId });
                  alert("Sign-out event tracked!");
                }}
                className="w-full"
                variant="destructive"
              >
                Track Sign Out
              </Button>
            </CardContent>
          </Card>

          {/* Update User Profile */}
          <Card>
            <CardHeader>
              <CardTitle>Update User Profile</CardTitle>
              <CardDescription>Track profile updates</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="profile-user-id">User ID</Label>
                <Input
                  id="profile-user-id"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="user_123"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-firstname">First Name</Label>
                <Input
                  id="profile-firstname"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="John"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-lastname">Last Name</Label>
                <Input
                  id="profile-lastname"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Doe"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-jobtitle">Job Title</Label>
                <Input
                  id="profile-jobtitle"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="Software Engineer"
                />
              </div>
              <Button
                onClick={() => {
                  eventTracker.update_user_profile({
                    user_id: userId,
                    first_name: firstName,
                    last_name: lastName,
                    job_title: jobTitle,
                  });
                  alert("Profile update event tracked!");
                }}
                className="w-full"
              >
                Track Profile Update
              </Button>
            </CardContent>
          </Card>

          {/* Complete Onboarding Step */}
          <Card>
            <CardHeader>
              <CardTitle>Complete Onboarding Step</CardTitle>
              <CardDescription>Track onboarding progress</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="onboarding-user-id">User ID</Label>
                <Input
                  id="onboarding-user-id"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="user_123"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="onboarding-step">Step Number</Label>
                <Input
                  id="onboarding-step"
                  type="number"
                  value={stepNumber}
                  onChange={(e) => setStepNumber(parseInt(e.target.value) || 1)}
                  placeholder="1"
                />
              </div>
              <Button
                onClick={() => {
                  eventTracker.complete_onboarding_step("setup_profile", {
                    user_id: userId,
                    step_name: "setup_profile",
                    step_number: stepNumber,
                  });
                  alert(`Onboarding step ${stepNumber} event tracked!`);
                }}
                className="w-full"
              >
                Track Onboarding Step
              </Button>
            </CardContent>
          </Card>

          {/* Submit Tell Us About Yourself */}
          <Card>
            <CardHeader>
              <CardTitle>Tell Us About Yourself</CardTitle>
              <CardDescription>Track user info submission</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="about-user-id">User ID</Label>
                <Input
                  id="about-user-id"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="user_123"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="about-usage">Usage Type</Label>
                <Select value={usageType} onValueChange={(value: "business" | "personal") => setUsageType(value)}>
                  <SelectTrigger id="about-usage">
                    <SelectValue placeholder="Select usage type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="business">Business</SelectItem>
                    <SelectItem value="personal">Personal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="about-referral">Referral Source</Label>
                <Input
                  id="about-referral"
                  value={referralSource}
                  onChange={(e) => setReferralSource(e.target.value)}
                  placeholder="google"
                />
              </div>
              <Button
                onClick={() => {
                  eventTracker.submit_tell_us_about_yourself({
                    user_id: userId,
                    usage_type: usageType,
                    referral_source: referralSource,
                  });
                  alert("Tell us about yourself event tracked!");
                }}
                className="w-full"
              >
                Track Submission
              </Button>
            </CardContent>
          </Card>

          {/* Click Email Connection Button */}
         
        </div>

        <div className="mt-12 p-6 bg-white dark:bg-neutral-800 rounded-lg border">
          <h2 className="text-2xl font-semibold mb-4">How to Use</h2>
          <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
            <li>Fill in the form fields for each event type</li>
            <li>Click the button to trigger the corresponding PostHog event</li>
            <li>Events are validated using Zod schemas before being sent</li>
            <li>Check your PostHog dashboard to see the tracked events</li>
            <li>Events in non-production environments are suffixed with <code className="px-1 py-0.5 bg-neutral-100 dark:bg-neutral-900 rounded">_dev</code></li>
          </ol>
        </div>
      </div>
    </div>
  );
}
