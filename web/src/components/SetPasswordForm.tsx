"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface SetPasswordFormProps {
  token: string;
}

export default function SetPasswordForm({ token }: SetPasswordFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Check if the password and confirmPassword values match
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      // An asynchronous fetch request to the /api/set-password endpoint
      const response = await fetch("/api/set-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, token }),
      });

      if (response.ok) {
        router.push("/auth/signin");
      } else {
        const data = await response.json();
        setError(data.message || "Error setting password");
      }
    } catch (error) {
      setError(`Error setting password: ${error}`);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label
          htmlFor="password"
          className="text-base"
        >
          New Password
        </Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
          className="mt-1"
          aria-describedby="password-description"
        />
      </div>
      <span id="password-description" className="sr-only">
        Enter a new password (minimum 8 characters)
      </span>
      <div>
        <Label
          htmlFor="confirmPassword"
          className="text-base"
        >
          Confirm Password
        </Label>
        <Input
          id="confirmPassword"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          minLength={8}
          className="mt-1"
          aria-describedby="confirm-password-description"
        />
      </div>
      <span id="confirm-password-description" className="sr-only">
        Confirm your new password
      </span>
      <Button
        type="submit"
        className="w-full"
      >
        Set Password
      </Button>
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </form>
  );
}
