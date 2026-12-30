import { requireUser } from "@/lib/auth";
import GrammarChecker from "@/components/GrammarChecker";

// The check page. Only approved users have a session (authOptions), and
// requireUser() sends everyone else to sign-in.
export default async function Home() {
  await requireUser();
  return <GrammarChecker />;
}
