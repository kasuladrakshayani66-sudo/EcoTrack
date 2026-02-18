
import { GoogleGenAI } from "@google/genai";
import { WasteRequest } from "../types";

export const chatbotService = {
  getReply: async (message: string, contextRequests: WasteRequest[]) => {
    // API key must be obtained exclusively from process.env.API_KEY
    if (!process.env.API_KEY) {
      return "I'm currently unable to access my intelligence systems. Please try again later! 🛠️";
    }

    try {
      // Create a fresh instance right before making the call
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const summary = contextRequests.map(r => `Request ID: ${r.id}, Status: ${r.status}, Type: ${r.wasteType}`).join('; ');
      
      const prompt = `You are the EcoTrack Smart Assistant. 
      User context: ${summary}
      User message: "${message}"
      
      Rules:
      1. If the user asks about status, use the context provided.
      2. If you don't know the answer, politely suggest they "Request a Human Agent".
      3. Keep answers concise and helpful.
      4. Use environmental emoji.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });

      // Directly access .text property
      return response.text || "I'm not sure how to respond to that. 🌿";
    } catch (error) {
      console.error("Chatbot Error:", error);
      return "I'm having trouble processing that right now. Would you like to speak to a human agent? 👤";
    }
  }
};