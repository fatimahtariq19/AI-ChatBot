import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

async function testGemini() {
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

    console.log("Testing Gemini API...");
    console.log("Model:", model);

    const response = await ai.models.generateContent({
      model: model,
      contents: "Hello! What is DevOps?",
    });

    console.log("Gemini API is working successfully!");
    console.log("Response:", response.text);

  } catch (error) {
    console.error("Gemini API Test Failed");
    console.error("Message:", error.message);
    console.error("Status:", error.status);
    console.error("Code:", error.code);
  }
}

testGemini();