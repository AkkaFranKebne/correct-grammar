import { NextRequest, NextResponse } from "next/server"; // used to handle incoming HTTP requests and send responses in a Next.js API route.
import prisma from "@/lib/prisma"; // Prisma client instance from the lib/prisma module. This is used to interact with the database
import { getUser } from "@/lib/auth";
import { sendEmail } from "@/lib/email";
import { errorName } from "@/lib/input";

export async function DELETE(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  // Await the params from the props to get the user ID
  const params = await props.params;
  // Who is calling: signed out gets 401, signed in but not an admin gets 403.
  const user = await getUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  } else if (user.role !== "ADMIN") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { id } = params;

  try {
    // Delete the user from the database with the provided ID
    const deleted = await prisma.user.delete({
      where: { id },
    });

    // Send an email to the deleted user notifying them of their revoked access
    await sendEmail({
      to: deleted.email,
      subject: "Access Revoked",
      text: "Your access to the Correct Grammar app has been revoked.",
      html: "<p>Your access to the Correct Grammar app has been revoked.</p>",
    });

    return NextResponse.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting user:", errorName(error));
    return NextResponse.json(
      { message: "Error deleting user" },
      { status: 500 }
    );
  }
}
