import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import crypto from "node:crypto";

/*
  Fills a database with what it needs to be used. Two parts:
  1. The admin user, real: the first account, so someone can approve others.
     From ADMIN_EMAIL and ADMIN_PASSWORD. Re-runs only keep it an approved ADMIN.
  2. Sample checks, for development and testing only: History needs data
     before phase 5 saves real checks. Marked promptVersion "seed"; a re-run
     replaces them and never touches a real check.

  Runs only on your machine, against Neon dev: npx prisma db seed
  (prisma migrate reset also runs it). Never against production (Neon main):
  the build doesn't run it, and no local env file points at main (AGENTS.md).
  Previews copy dev's data, so they get the samples too.
*/

// Next.js and the Prisma CLI load .env themselves; this plain script has to.
// Strict on purpose: the seed only runs locally.
process.loadEnvFile(".env");
const prisma = new PrismaClient();

async function main() {
  try {
    // Lower-case like every stored email: sign-in looks emails up exactly.
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      throw new Error(
        "ADMIN_EMAIL and ADMIN_PASSWORD must be set in environment variables"
      );
    }

    const existingAdmin = await prisma.user.findUnique({
      where: { email: adminEmail },
    });

    if (existingAdmin) {
      console.log("Admin user already exists. Updating if necessary.");

      // Update admin user if needed (e.g., to add new fields)
      await prisma.user.update({
        where: { email: adminEmail },
        data: {
          role: "ADMIN",
          accessStatus: "APPROVED",
        },
      });
    } else {
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      const resetToken = crypto.randomBytes(32).toString("hex");
      const resetTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours from now

      const adminUser = await prisma.user.create({
        data: {
          email: adminEmail,
          name: "Admin User",
          role: "ADMIN",
          accessStatus: "APPROVED",
          password: hashedPassword,
          resetToken: resetToken,
          resetTokenExpiry: resetTokenExpiry,
        },
      });

      // The id only: the row holds the password hash and any reset token.
      console.log("Admin user created:", adminUser.id);
    }

    await seedChecks(adminEmail);

    console.log("Seeding completed successfully.");
  } catch (error) {
    console.error("Error seeding database:", error);
  } finally {
    await prisma.$disconnect();
  }
}

// Part 2: sample History for the admin (development and testing only, see the top).
const SEED = "seed";

type SeedCheck = {
  language: string;
  daysAgo: number;
  inputText: string;
  correctedText: string;
  corrections: { kind: string; original: string; fixed: string; reason: string }[];
};

const sampleChecks: SeedCheck[] = [
  {
    language: "en-GB",
    daysAgo: 0,
    inputText: "Hi Anna, thank you for you're email. I will send the report tomorow.",
    correctedText: "Hi Anna, thank you for your email. I will send the report tomorrow.",
    corrections: [
      { kind: "grammar", original: "you're", fixed: "your", reason: "\"Your\" shows belonging; \"you're\" means \"you are\"." },
      { kind: "spelling", original: "tomorow", fixed: "tomorrow", reason: "\"Tomorrow\" has a double r." },
    ],
  },
  {
    language: "en-GB",
    daysAgo: 2,
    inputText: "The team have finished the project and are very pleased with the results.",
    correctedText: "The team have finished the project and are very pleased with the results.",
    corrections: [],
  },
  {
    language: "en-US",
    daysAgo: 3,
    inputText: "Its a good idea however we need more time.",
    correctedText: "It's a good idea; however, we need more time.",
    corrections: [
      { kind: "grammar", original: "Its", fixed: "It's", reason: "\"It's\" is short for \"it is\"." },
      { kind: "punctuation", original: "idea however", fixed: "idea; however,", reason: "\"However\" joining two sentences needs a semicolon before it and a comma after." },
    ],
  },
  {
    language: "sv",
    daysAgo: 5,
    inputText: "Jag har inte tid idag, men jag kan komma imorgon istället.",
    correctedText: "Jag har inte tid i dag, men jag kan komma i morgon i stället.",
    corrections: [
      { kind: "spelling", original: "idag", fixed: "i dag", reason: "Språkrådet rekommenderar \"i dag\" i två ord." },
      { kind: "spelling", original: "imorgon", fixed: "i morgon", reason: "Språkrådet rekommenderar \"i morgon\" i två ord." },
      { kind: "spelling", original: "istället", fixed: "i stället", reason: "Språkrådet rekommenderar \"i stället\" i två ord." },
    ],
  },
  {
    language: "pl",
    daysAgo: 8,
    inputText: "Wogóle nie wiem, gdzie jest moja książka.",
    correctedText: "W ogóle nie wiem, gdzie jest moja książka.",
    corrections: [
      { kind: "spelling", original: "Wogóle", fixed: "W ogóle", reason: "\"W ogóle\" pisze się osobno." },
    ],
  },
];

// The same normalising the phase 5 repeat lookup will use (design doc, section 5).
function inputHash(text: string, language: string, promptVersion: string): string {
  const normalised = text.normalize("NFC").trim().replace(/\s+/g, " ");
  return crypto.createHash("sha256").update(`${normalised}\n${language}\n${promptVersion}`).digest("hex");
}

async function seedChecks(adminEmail: string) {
  const admin = await prisma.user.findUniqueOrThrow({ where: { email: adminEmail }, select: { id: true } });

  // Corrections go too: they cascade with their check. Both markers must match:
  // a real check has a real model name and a prompt version like "check.v1".
  const removed = await prisma.check.deleteMany({ where: { userId: admin.id, model: SEED, promptVersion: SEED } });

  for (const sample of sampleChecks) {
    await prisma.check.create({
      data: {
        userId: admin.id,
        language: sample.language,
        inputText: sample.inputText,
        correctedText: sample.correctedText,
        model: SEED,
        promptVersion: SEED,
        inputTokens: 0,
        outputTokens: 0,
        costMicroUsd: 0, // not a real AI call: today's spend stays 0
        inputHash: inputHash(sample.inputText, sample.language, SEED),
        createdAt: new Date(Date.now() - sample.daysAgo * 24 * 60 * 60 * 1000),
        corrections: {
          create: sample.corrections.map((c, position) => ({ ...c, position })), // userId comes from the check
        },
      },
    });
  }
  console.log(`Sample checks: ${removed.count} removed, ${sampleChecks.length} created.`);
}

main().catch((error) => {
  console.error("Unhandled error during seeding:", error);
  process.exit(1);
});
