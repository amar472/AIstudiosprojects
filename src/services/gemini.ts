import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const getRecipeBreakdown = async (query: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Break down this recipe or cooking request into a structured format for a solo cook: "${query}". 
    Focus on single-serving portions and manageable steps.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          servings: { type: Type.NUMBER },
          prepTime: { type: Type.STRING },
          cookTime: { type: Type.STRING },
          ingredients: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                item: { type: Type.STRING },
                amount: { type: Type.STRING },
                unit: { type: Type.STRING }
              },
              required: ["item", "amount", "unit"]
            }
          },
          instructions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                step: { type: Type.NUMBER },
                text: { type: Type.STRING },
                timerMinutes: { type: Type.NUMBER }
              },
              required: ["step", "text"]
            }
          },
          tips: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["title", "ingredients", "instructions"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};
