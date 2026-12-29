import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import GrammarChecker from "@/components/GrammarChecker";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import prisma from "@/lib/prisma";

/*
Server Component in Next.js App Router.
Server Components can directly access the database because they run on the server.
This approach is more efficient as it eliminates the need for an additional API call.
It's secure because the database call never reaches the client-side code.

For server components (like pages or layouts in the App Router), use direct database access when possible.
*/

export default async function Home() {
  // getUser, not requireUser: this page shows its own message to users who
  // aren't approved yet, so it only needs to know who is signed in.
  const user = await getUser();
  if (!user) {
    redirect("/auth/signin");
  }

  // if the user's access status is not "APPROVED" returns a message indicating that access is pending.

  if (user.accessStatus !== "APPROVED") {
    return (
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">Access Pending</h1>
        <p>
          Your access request is being reviewed. We will notify you once it is
          approved.
        </p>
      </div>
    );
  }

  // Queries the database to find the user by their ID and selects the password field
  const row = await prisma.user.findUnique({
    where: { id: user.id },
    select: { password: true },
  });

  // returns a form for the user to set their password if the user's password is not set
  if (!row?.password) {
    return (
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">Set Your Password</h1>
        <Alert>
          <AlertDescription>
            {
              "You need to set your password using the link sent to your email. If"
            }
            {"you haven't received the email or the link has expired, please"}
            {"request access again."}
          </AlertDescription>
        </Alert>
        <div className="mt-4">
          <Button asChild>
            <Link href="/auth/signin">Request Access</Link>
          </Button>
        </div>
      </div>
    );
  }

  // returns the GrammarChecker component if the user's password is set
  return <GrammarChecker />;
}
