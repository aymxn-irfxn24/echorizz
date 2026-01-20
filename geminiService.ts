
import { GoogleGenAI, Type } from "@google/genai";
import { getSystemPrompt } from "../constants";
import { GeminiResponse, ToneType } from "../types";

export const explainText = async (inputText: string, tone: ToneType): Promise<GeminiResponse> => {
  try {
    // Initializing Gemini AI directly on the client side for this environment.
    // The API key is obtained from the environment variable process.env.API_KEY.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Using gemini-3-flash-preview as it is the recommended model for basic text tasks
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: inputText,
      config: {
        systemInstruction: getSystemPrompt(tone),
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            explanation: {
              type: Type.STRING,
              description: "A clear, simple explanation under 120 words.",
            },
            example: {
              type: Type.STRING,
              description: "A practical everyday example.",
            },
          },
          required: ["explanation", "example"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("The AI returned an empty response.");
    }

    try {
      return JSON.parse(text.trim()) as GeminiResponse;
    } catch (parseError) {
      console.error("Failed to parse JSON response:", text);
      throw new Error("The AI produced an invalid response format. Please try again.");
    }
  } catch (error: any) {
    console.error("Clarity Service Error:", error);
    // Handle specific API errors if necessary
    if (error.message?.includes("API_KEY")) {
      throw new Error("API configuration error. Please ensure your API key is valid.");
    }
    throw new Error(error.message || "Failed to communicate with the clarity engine.");
  }
};
