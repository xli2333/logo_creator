import { GoogleGenAI } from "@google/genai";

// We use the specific model requested: nanobanana pro -> gemini-3-pro-image-preview
const MODEL_NAME = 'gemini-3-pro-image-preview';

/**
 * Ensures the API key is selected or available in environment.
 */
export const checkApiKey = async (): Promise<boolean> => {
  // If the API key is provided via environment variables (e.g. Vercel), we are ready.
  if (import.meta.env.VITE_GEMINI_API_KEY) {
    return true;
  }

  // Fallback for AI Studio / IDX environments
  if (window.aistudio && window.aistudio.hasSelectedApiKey) {
    return await window.aistudio.hasSelectedApiKey();
  }
  return false;
};

export const promptForKeySelection = async (): Promise<void> => {
  if (window.aistudio && window.aistudio.openSelectKey) {
    await window.aistudio.openSelectKey();
  } else {
    // If no environment variable and no AI Studio context, show a helpful message
    alert("API Key not configured. Please set VITE_GEMINI_API_KEY in your environment.");
  }
};

/**
 * Generates a logo from scratch using text only.
 */
export const generateLogoFromScratch = async (prompt: string): Promise<string> => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your VITE_GEMINI_API_KEY environment variable.");
  }

  // Create instance right before call to ensure key is fresh
  const ai = new GoogleGenAI({ apiKey });
  
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: "1K", // Standard high quality
        },
      },
    });

    return extractImageFromResponse(response);
  } catch (error) {
    console.error("Generation error:", error);
    throw error;
  }
};

/**
 * Modifies an existing logo.
 * If modifying based on an existing image, we pass the image as inline data.
 */
export const adjustExistingLogo = async (base64Image: string, prompt: string): Promise<string> => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your VITE_GEMINI_API_KEY environment variable.");
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: 'image/png', // Assuming internal storage is PNG compatible
              data: base64Image,
            },
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: "1K",
        },
      },
    });

    return extractImageFromResponse(response);
  } catch (error) {
    console.error("Adjustment error:", error);
    throw error;
  }
};

/**
 * Helper to parse the response and extract base64 data.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const extractImageFromResponse = (response: any): string => {
  const candidates = response.candidates;
  if (!candidates || candidates.length === 0) {
    throw new Error("No candidates returned from Gemini.");
  }

  const parts = candidates[0].content.parts;
  for (const part of parts) {
    if (part.inlineData) {
      return part.inlineData.data;
    }
  }

  throw new Error("No image data found in response.");
};