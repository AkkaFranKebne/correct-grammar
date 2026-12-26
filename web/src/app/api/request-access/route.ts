import { NextRequest, NextResponse } from "next/server"; // used to handle incoming HTTP requests and send responses in a Next.js API route.
import prisma from "@/lib/prisma"; // Prisma client instance from the lib/prisma module. This is used to interact with the database
import { sendEmail } from "@/lib/email"; // to send emails
import { readEmail, readName, escapeHtml, errorName } from "@/lib/input";

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    //Parse the JSON body of the incoming request to extract the email and name fields
    // Who gets access requests: a setting, kept out of the (public) code.
    const adminEmail = process.env.ADMIN_EMAIL;
    if (!adminEmail) {
      // Checked before saving, so no request is stored that nobody is told about.
      console.error("request-access: ADMIN_EMAIL is not set");
      return NextResponse.json(
        { message: "Error submitting access request" },
        { status: 500 }
      );
    }

    const body = await req.json();
    // Anyone on the internet can call this route: check both fields before use.
    const email = readEmail(body?.email);
    const name = readName(body?.name);
    if (!email || !name) {
      return NextResponse.json(
        { message: "Please enter your name and a valid email" },
        { status: 400 }
      );
    }

    // Use the Prisma client to create a new user record in the database with the provided email and name, and sets the accessStatus to "PENDING".
    const user = await prisma.user.create({
      data: { email, name, accessStatus: "PENDING" },
    });

    // Send an email notification to the admin with the user's name and email, along with a link to approve the access request.
    await sendEmail({
      to: adminEmail,
      subject: "New Access Request from Correct Grammar App",
      text: `${name} (${email}) has requested access to the Correct Grammar app.`,
      html: `
        <p>${escapeHtml(name)} (${escapeHtml(email)}) has requested access to the Correct Grammar app.</p>
        <a href="${process.env.NEXTAUTH_URL}/api/approve-access?userId=${user.id}">Approve Access</a>
      `,
    });

    return NextResponse.json({
      message: "Access request submitted successfully",
    });
  } catch (error) {
    console.error("Error creating user:", errorName(error));
    return NextResponse.json(
      { message: "Error submitting access request" },
      { status: 500 }
    );
  }
}
