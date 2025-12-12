import { GoogleGenAI, Type } from "@google/genai";
import { Card } from "../types";

const createClient = (providedKey?: string) => {
  // Prioritize the key provided by the user, fallback to env if available (dev mode)
  const apiKey = providedKey || '';
  
  if (!apiKey) {
    throw new Error("API Key is missing. Please provide a valid Google Gemini API Key.");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateFlashcards = async (
  topic: string,
  sideLabels: string[],
  count: number = 5,
  userApiKey?: string
): Promise<string[][]> => {
  const ai = createClient(userApiKey);

  // Dynamically build the prompt description based on user defined sides
  const sidesDescription = sideLabels.map((label, index) => `Index ${index}: ${label}`).join(", ");

  const prompt = `
    Generate ${count} flashcards about "${topic}".
    
    The flashcards must have exactly ${sideLabels.length} sides (content fields) per card.
    The content for each side should correspond to these labels:
    ${sidesDescription}
    
    Ensure the content is educational, accurate, and concise.
  `;

  // Define the schema strictly
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        description: "A list of flashcards",
        items: {
          type: Type.OBJECT,
          properties: {
            sides: {
              type: Type.ARRAY,
              description: `An array of exactly ${sideLabels.length} strings representing the card sides in order.`,
              items: {
                type: Type.STRING
              }
            }
          },
          required: ["sides"]
        }
      }
    }
  });

  const jsonStr = response.text;
  if (!jsonStr) {
    throw new Error("No response received from AI");
  }

  try {
    const data = JSON.parse(jsonStr) as { sides: string[] }[];
    return data.map(item => item.sides);
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Failed to parse generated content");
  }
};