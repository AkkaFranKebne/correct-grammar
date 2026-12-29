import { NextRequest, NextResponse } from "next/server"; // used to handle incoming HTTP requests and send responses in a Next.js API route.
import prisma from "@/lib/prisma"; // Prisma client instance from the lib/prisma module. This is used to interact with the database
import { getUser } from "@/lib/auth";
import { sendEmail } from "@/lib/email";
import crypto from "node:crypto";
import { readEmail, errorName } from "@/lib/input";

export async function POST(req: NextRequest): Promise<NextResponse> {
  // Who is calling: signed out gets 401, signed in but not an admin gets 403.
  const user = await getUser();
  if (!user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  } else if (user.role !== "ADMIN") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  try {
    // Parse the request body to extract the email field
    const body = await req.json();
    const email = readEmail(body?.email);
    if (!email) {
      return NextResponse.json({ message: "Invalid email" }, { status: 400 });
    }

    // Generate a random reset token and set the expiry date to 24 hours from now
    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours from now

    const created = await prisma.user.create({
      data: {
        email,
        accessStatus: "APPROVED",
        resetToken,
        resetTokenExpiry,
      },
    });

    // construct the URL for the set-password page with the reset token
    const setPasswordUrl = `${process.env.NEXTAUTH_URL}/set-password?token=${resetToken}`;

    await sendEmail({
      to: email,
      subject: "Access Granted for Correct Grammar App - Set Your Password",
      text: `You have been granted access to the Correct Grammar App app. Please set your password by visiting in the next 24h: ${setPasswordUrl}`,
      html: `
        <p>You have been granted access to the Correct Grammar App app.</p>
        <p>Please set your password by clicking the link below in the next 24h:</p>
        <a href="${setPasswordUrl}">Set Your Password</a>
      `,
    });

    // Only what the admin list shows: the row also holds the live set-password token.
    return NextResponse.json({ id: created.id, email: created.email, role: created.role });
  } catch (error) {
    console.error("Error creating user:", errorName(error));
    return NextResponse.json(
      { message: "Error creating user" },
      { status: 500 }
    );
  }
}
