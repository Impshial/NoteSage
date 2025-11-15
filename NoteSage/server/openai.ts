import OpenAI from "openai";

// Initialize the OpenAI client
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function generateAIResponse(prompt: string): Promise<string> {
  try {
    // Validate that API key is set
    if (!process.env.OPENAI_API_KEY) {
      throw new Error("OpenAI API key is not set");
    }

    // Make request to OpenAI
    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 500,
    });

    // Return the generated text
    return response.choices[0].message.content || "No response generated.";
  } catch (error: any) {
    console.error("Error calling OpenAI API:", error);
    throw new Error(`Failed to generate AI response: ${error.message || 'Unknown error'}`);
  }
}