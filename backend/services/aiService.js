import { GoogleGenAI } from "@google/genai";

export const generateAIResponse = async (
  message,
  history = []
) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("Gemini API key is missing");
    }

    const ai = new GoogleGenAI({
      apiKey: apiKey,
    });

    const model =
      process.env.GEMINI_MODEL || "gemini-2.5-flash";

    const contents = history.map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [
        {
          text: item.content,
        },
      ],
    }));

    contents.push({
      role: "user",
      parts: [
        {
          text: message,
        },
      ],
    });

    console.log("Sending request to Gemini...");
    console.log("Gemini Model:", model);

    const response = await ai.models.generateContent({
      model: model,
      contents: contents,
      config: {
        temperature: 0.7,
        maxOutputTokens: 2048,
        systemInstruction:
          "You are a helpful AI assistant. Provide clear and accurate answers.",
      },
    });

    const aiText = response.text;

    if (!aiText?.trim()) {
      throw new Error("Empty response received from Gemini");
    }

    console.log("Gemini response received successfully");

    return aiText;

  } catch (error) {
    console.error("========== GEMINI ERROR ==========");
    console.error("Message:", error.message);
    console.error("Status:", error.status);
    console.error("Code:", error.code);
    console.error("==================================");

    throw error;
  }
};