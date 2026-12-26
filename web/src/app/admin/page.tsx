import { getServerSession } from "next-auth/next";
import { authOptions } from "../api/auth/[...nextauth]/authOptions";
import { redirect } from "next/navigation";
import AdminPanel from "@/components/AdminPanel";
import prisma from "../../lib/prisma";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);

  if (!session || (session?.user as { role?: string })?.role !== "ADMIN") {
    redirect("/");
  }

  // Only what AdminPanel shows: its props are sent to the browser, and a full
  // row would also send the password hash and any live set-password token.
  const users = await prisma.user.findMany({
    select: { id: true, email: true, role: true },
  });

  return <AdminPanel initialUsers={users} />;
}
