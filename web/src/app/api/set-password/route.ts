import { NextRequest, NextResponse } from "next/server"; // used to handle incoming HTTP requests and send responses in a Next.js API route.
import prisma from "@/lib/prisma"; // Prisma client instance from the lib/prisma module. This is used to interact with the database
import bcrypt from "bcrypt"; // to hash the password

export async function POST(req: NextRequest): Promise<NextResponse> {
  // Parse the JSON body of the incoming request to extract the token and password fields.
  try {
    const { password, token } = await req.json();

    // req.json() can return any shape. Without these checks, a token sent as an
    // object ({ "not": "" }) would become a Prisma filter and match another user.
    // The token is what approve-access makes: 32 random bytes as 64 hex characters.
    if (typeof token !== "string" || !/^[0-9a-f]{64}$/.test(token)) {
      return NextResponse.json(
        { message: "Invalid or expired token" },
        { status: 400 }
      );
    }
    // Same rule as the form (8+), checked here too: the browser check is only a hint.
    // bcrypt ignores everything after 72 bytes, so longer passwords are refused.
    if (
      typeof password !== "string" ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return NextResponse.json(
        { message: "Password must be 8 to 72 characters" },
        { status: 400 }
      );
    }
    // Search the database for a user with the provided reset token and a reset token expiry date greater than the current date.
    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: { gt: new Date() },
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "Invalid or expired token" },
        { status: 400 }
      );
    }

    //Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);
    // Update the user record in the database with the hashed password
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null,
      },
    });

    return NextResponse.json({ message: "Password set successfully" });
  } catch (error) {
    // The error's name only: a Prisma error's message can contain the query's values.
    console.error("Error setting password:", error instanceof Error ? error.name : "unknown");
    return NextResponse.json(
      { message: "Error setting password" },
      { status: 500 }
    );
  }
}
