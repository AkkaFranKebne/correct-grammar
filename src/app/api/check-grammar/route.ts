import { NextRequest, NextResponse } from "next/server"; // used to handle incoming HTTP requests and send responses in a Next.js API route.
import { streamText, APICallError } from "ai";
import { openai } from "@ai-sdk/openai";

export const runtime = "edge";

export async function POST(req: NextRequest): Promise<Response> {
  try {
    // Parse the JSON body of the incoming request to extract the prompt field
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: "No text provided" }, { status: 400 });
    }

    // call Open AI API to correct the grammar and orthography in the provided text
    const result = await streamText({
      // gpt-3.5-turbo was shut down on 2026-10-23. gpt-6-luna is the cheapest
      // current model ($0.10 / $0.50 per 1M tokens). Phase 5 moves the id to config.
      model: openai("gpt-6-luna"),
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
        if ((APICallError.isInstance(error))) {
          console.log(`check-grammar stream error: ${error.responseBody}, statusCode ${error.statusCode}`)
          return 'Something went wrong, check later'
        }

        else if (error instanceof Error) {
          console.log(`check-grammar stream error: ${error.name}`)
          return 'Something went wrong, check later'
        }
          else {
            console.log(`check-grammar stream error: ${typeof error}`)
            return 'Something went wrong, check later'
        }
      },
    });
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json(
      { error: "An error occurred while processing your request" },
      { status: 500 }
    );
  }
}
