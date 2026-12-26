import SetPasswordForm from "@/components/SetPasswordForm";
import { Alert, AlertDescription } from "@/components/ui/alert";

// A Server Component: it reads the token from the URL on the server, so the
// page arrives ready (no "Loading..." flash, no useEffect).
export default async function SetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token } = await searchParams;
  const tokenString = Array.isArray(token) ? token[0] : token;

  if (!tokenString) {
    return (
      <main className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">Set Your Password</h1>
        <Alert variant="destructive">
          <AlertDescription>
            Invalid or missing token. Please use the link provided in your email.
          </AlertDescription>
        </Alert>
      </main>
    );
  }

  return (
    <main className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Set Your Password</h1>
      <SetPasswordForm token={tokenString} />
    </main>
  );
}
