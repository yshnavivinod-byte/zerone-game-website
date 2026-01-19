
import { GoogleGenAI, Type } from "@google/genai";

// Always initialize the client with an object containing the apiKey from process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateClueSuggestion = async (theme: string) => {
  try {
    // Using gemini-3-flash-preview for basic creative text generation tasks
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a creative campus scavenger hunt clue for the theme: ${theme}.`,
      config: {
        responseMimeType: "application/json",
        // Using responseSchema for reliable JSON output parsing
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: {
              type: Type.STRING,
              description: 'The creative riddle or clue text for the scavenger hunt.',
            },
            locationHint: {
              type: Type.STRING,
              description: 'A small hint about where this location might be on campus.',
            },
          },
          required: ["text", "locationHint"],
        }
      }
    });
    // Access the .text property directly (not as a method)
    const resultText = response.text;
    return resultText ? JSON.parse(resultText) : null;
  } catch (error) {
    console.error("Gemini Error:", error);
    return null;
  }
};

export const analyzeSubmission = async (imageUrl: string, clueText: string) => {
  try {
    // Prepare image and text parts for multimodal generation
    const imagePart = {
      inlineData: {
        mimeType: 'image/jpeg',
        data: imageUrl.split(',')[1],
      },
    };
    const textPart = {
      text: `Analyze if this image proves the team found the location described by this clue: "${clueText}".`
    };
    
    // gemini-3-flash-preview is suitable for multimodal analysis tasks
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: [imagePart, textPart] },
      config: { 
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            match: {
              type: Type.BOOLEAN,
              description: 'True if the image clearly matches the clue location.',
            },
            confidence: {
              type: Type.NUMBER,
              description: 'Confidence level from 0 to 100.',
            },
            feedback: {
              type: Type.STRING,
              description: 'Detailed reasoning behind the match or mismatch.',
            },
          },
          required: ["match", "confidence", "feedback"],
        }
      }
    });
    // Access result using the .text property
    const resultText = response.text;
    return resultText ? JSON.parse(resultText) : null;
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    return null;
  }
};
