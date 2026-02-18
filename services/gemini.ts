
import { GoogleGenAI, Type } from "@google/genai";

export const geminiService = {
  analyzeWaste: async (imageUri?: string, description?: string) => {
    // API key must be obtained exclusively from process.env.API_KEY
    if (!process.env.API_KEY) {
      console.warn("API_KEY not found in environment.");
      return null;
    }
    
    try {
      // Create a fresh instance right before making the call
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Analyze the following waste information: ${description || 'N/A'}. 
      If an image is provided, identify the type of waste. 
      Classify it into one of these categories: Dry, Wet, Hazardous, Bulk.
      Provide a brief description of handling precautions.`;

      const parts: any[] = [{ text: prompt }];
      
      if (imageUri) {
        // Extract base64 part
        const base64Data = imageUri.split(',')[1];
        parts.push({
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Data
          }
        });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: { parts },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              classification: { type: Type.STRING, description: "One of: Dry, Wet, Hazardous, Bulk" },
              hazardLevel: { type: Type.STRING, description: "Low, Medium, or High" },
              description: { type: Type.STRING, description: "Brief analysis of the waste and handling advice" }
            },
            required: ["classification", "hazardLevel", "description"]
          }
        }
      });

      // Directly access .text property
      return JSON.parse(response.text || '{}');
    } catch (error) {
      console.error("Gemini Analysis Error:", error);
      return null;
    }
  }
};