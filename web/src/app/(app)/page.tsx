import { requireUser } from "@/lib/auth";
import GrammarChecker from "@/components/GrammarChecker";

// The check page. Only approved users have a session (authOptions), and
// requireUser() sends everyone else to sign-in.
export default async function Home() {
  await requireUser();
  return (
    <>
      {/* One page heading for screen readers; the two panels are h2s under it. */}
      <h1 className="sr-only">Check your text</h1>
      <GrammarChecker />
    </>
  );
}
