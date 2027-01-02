"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function SignInForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Cleared on every submit, so a message never outlives the try it was about,
    // and the same message is announced again on a second try.
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      if (result.error === "User not found") {
        // The Request Access button below the form leads on from here.
        setError("No account uses this email. You can ask for access below.");
      } else {
        setError("Invalid email or password");
      }
    } else if (result?.ok) {
      router.push("/");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="email" className="text-base">
          Email
        </Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="mt-1"
          aria-describedby="email-description"
        />
        <span id="email-description" className="sr-only">
          Please provide a valid email address using the format name@place.com
        </span>
      </div>
      <div>
        <Label
          htmlFor="password"
          className="text-base"
        >
          Password
        </Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="mt-1"
          aria-describedby="password-description"
        />
        <span id="password-description" className="sr-only">
          Enter your password. The password must be at least 8 characters long.
        </span>
      </div>
      <Button
        type="submit"
        className="w-full"
      >
        Sign In
      </Button>
      {error && (
        <Alert variant="destructive">
          <AlertDescription id="signin-error">{error}</AlertDescription>
        </Alert>
      )}
    </form>
  );
}
