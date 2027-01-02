"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";
import SignInForm from "@/components/SignInForm";
import { Button } from "@/components/ui/button";
import AccessRequestForm from "@/components/AccessRequestForm";

interface SignInPanelProps {
  title: string;
}

const SignInPanel: React.FC<SignInPanelProps> = ({ title }) => {
  const [showAccessRequest, setShowAccessRequest] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);

  // The old buttons unmount when the view changes, so focus moves to the new
  // view's heading, and a screen reader says where the user now is.
  // Only after a button changed the view (it sets moveFocus), never on page load.
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    headingRef.current?.focus();
  }, [showAccessRequest]);

  const switchView = (toRequest: boolean) => {
    moveFocus.current = true;
    setShowAccessRequest(toRequest);
  };

  if (showAccessRequest) {
    return (
      <div className="container mx-auto p-4">
        <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold mb-4 outline-hidden">
          Request Access
        </h1>
        <AccessRequestForm />
        <Button
          variant="secondary"
          onClick={() => switchView(false)}
          className="mt-4"
        >
          Back to Sign In
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold mb-4 outline-hidden">
        {title}
      </h1>
      {/* "No account uses this email" is SignInForm's own error now: it clears on every
          submit. The view changes only when the user presses Request Access, never on a
          timer (a timer took the message away mid-sentence and dropped focus). */}
      <SignInForm />
      <div className="mt-4">
        {/*    <Button variant="outline" onClick={() => signIn("email")}>
          Sign In with Email Link
        </Button> */}
        <Button variant="secondary" onClick={() => switchView(true)}>
          Request Access
        </Button>
        <p className="mt-3 text-sm text-muted-foreground">
          Requested access? An admin reviews each request. Once approved,
          you&apos;ll get an email with a link to set your password.
        </p>
      </div>
    </div>
  );
};

export default SignInPanel;
