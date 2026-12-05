"use client";

/**
 * @file tutor-profile-form.tsx
 * @module frontend/components/auth
 *
 * The /auth/complete-profile form for a signed-in user whose email matches an
 * active tutor. They confirm their first and last name, prefilled from the
 * tutor record, and land on Tutoring. Scholars use complete-profile-form.tsx.
 */
import { cn } from "@/lib/utils";
import { createTutorProfileAction } from "@/lib/server/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function TutorProfileForm({
  firstName: initialFirstName,
  lastName: initialLastName,
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div"> & { firstName: string; lastName: string }) {
  const [firstName, setFirstName] = useState(initialFirstName);
  const [lastName, setLastName] = useState(initialLastName);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const result = await createTutorProfileAction({ first_name: firstName, last_name: lastName });
    if ("error" in result) {
      setError(result.error);
      setIsLoading(false);
      return;
    }

    router.refresh();
    router.push("/dashboard/tutoring");
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Confirm your name</CardTitle>
          <CardDescription>
            You are signed up as a CSS Atlas tutor. Check your name to finish setting up your account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col gap-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="tutor-first-name">First name</Label>
                  <Input
                    id="tutor-first-name"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="tutor-last-name">Last name</Label>
                  <Input
                    id="tutor-last-name"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Saving..." : "Continue to tutoring"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
