import { requireAdmin } from "@/lib/auth";
import AdminPanel from "@/components/AdminPanel";
import prisma from "../../lib/prisma";

export default async function AdminPage() {
  // Signed out → sign-in; signed in but not an admin → home (lib/auth.ts).
  await requireAdmin();

  // Only what AdminPanel shows: its props are sent to the browser, and a full
  // row would also send the password hash and any live set-password token.
  const users = await prisma.user.findMany({
    select: { id: true, email: true, role: true },
  });

  return <AdminPanel initialUsers={users} />;
}
