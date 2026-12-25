import { NextRequest } from "next/server"; // used to handle incoming HTTP requests and send responses in a Next.js API route.
import { streamText, APICallError, RetryError } from "ai";
import { openai } from "@ai-sdk/openai";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/authOptions";

// Node runtime: getServerSession with these authOptions (Prisma, bcrypt) can't run on edge.

// Only OpenAI's error code goes to the log, not its whole response body:
// the body is third-party text and can repeat request values or part of the key.
function openAiErrorCode(responseBody: string | undefined): string {
  try {
    const parsed = JSON.parse(responseBody ?? "");
    return String(parsed?.error?.code ?? parsed?.error?.type ?? "no code");
  } catch {
    return "unreadable body";
  }
}

export async function POST(req: NextRequest): Promise<Response> {
  // A route handler is a public URL: check the session here, not only on the page.
  const session = await getServerSession(authOptions);
  const accessStatus = (session?.user as { accessStatus?: string } | undefined)?.accessStatus;
  if (!session || accessStatus !== "APPROVED") {
    return new Response("Please sign in again.", { status: 401 });
  }

  try {
    // Parse the JSON body of the incoming request to extract the prompt field
    const { prompt } = await req.json();

    if (!prompt) {
      return new Response("Please enter some text to check.", { status: 400 });
    }

    // Error responses are plain text: useCompletion shows the body as the message.
    // call Open AI API to correct the grammar and orthography in the provided text
    const result = await streamText({
      // gpt-3.5-turbo was shut down on 2026-10-23. gpt-6-luna is the cheapest
      // current model ($0.10 / $0.50 per 1M tokens). Phase 5 moves the id to config.
      model: openai("gpt-6-luna"),
      // AI SDK 4 sends temperature 0 by default, and reasoning models like
      // gpt-6-luna accept only 1 (OpenAI: 400 unsupported_value).
      temperature: 1,
      messages: [
        {
          role: "system",
          content:
            "You are a helpful assistant that corrects grammar and orthography. Provide the corrected text only, without any explanations.",
        },
        {
          role: "user",
          content: `Please correct the grammar and orthography in the following text, provide the corrected text only, without any explanations: "${prompt}"`,
        },
      ],
    });
    // Errors from OpenAI arrive inside the stream, after the 200 response has
    // started, so the catch below never sees them. getErrorMessage runs on the
    // server for each one: log it here, and return what the browser may see.
    return result.toDataStreamResponse({
      getErrorMessage: (error) => {
        // After retries the SDK wraps the API error in a RetryError: unwrap it.
        const cause = RetryError.isInstance(error) ? error.lastError : error;
        if (APICallError.isInstance(cause)) {
          console.error(`check-grammar stream error: status ${cause.statusCode}, code ${openAiErrorCode(cause.responseBody)}`);
        } else if (cause instanceof Error) {
          console.error(`check-grammar stream error: ${cause.name}`);
        } else {
          console.error(`check-grammar stream error: ${typeof cause}`);
        }
        return "Something went wrong, check later";
      },
    });
  } catch (error) {
    // Name only: a JSON parse error message can quote the request body (user text).
    console.error("check-grammar error:", error instanceof Error ? error.name : typeof error);
    return new Response("Something went wrong, check later", { status: 500 });
  }
}
