import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";

export async function POST() {
  try {
    const prompt =
            "Create a list of three open-ended and engaging questions formatted as a single string. Each question should be separated by '||'. These questions are for an anonymous social messaging platform, like Qooh.me, and should be suitable for a diverse audience. Avoid personal or sensitive topics, focusing instead on universal themes that encourage friendly interaction. Ensure the questions are intriguing, foster curiosity, and contribute to a positive and welcoming conversational environment.";
    const result = await generateText({
      model: openai("gpt-4o-mini"),
      prompt,
    });

    return Response.json({
      suggestions: result.text.split("||"),
    });

  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Failed to generate suggestions" },
      { status: 500 }
    );
  }
}
