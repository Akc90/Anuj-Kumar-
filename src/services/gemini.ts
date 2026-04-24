import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export async function summarizeNote(content: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Summarize the following note in a concise way (2-3 bullet points):\n\n${content}`,
      config: {
        systemInstruction: "You are a helpful AI assistant that summarizes personal notes. Keep it concise.",
      },
    });
    return response.text || "No summary available.";
  } catch (error) {
    console.error("Gemini Summarization Error:", error);
    return "Error generating summary.";
  }
}

export async function askAIAboutNotes(notes: string, question: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Based on these notes:\n\n${notes}\n\nQuestion: ${question}`,
      config: {
        systemInstruction: "You are a 'Second Brain' AI. Answer questions based ONLY on the provided notes context. If the answer isn't in the notes, say you don't know.",
      },
    });
    return response.text || "I couldn't find an answer in your notes.";
  } catch (error) {
    console.error("Gemini Q&A Error:", error);
    return "Error querying AI.";
  }
}

export async function autoTagNote(content: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze this note and provide 3-5 relevant tags as a comma-separated list:\n\n${content}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });
    const result = JSON.parse(response.text || '{"tags": []}');
    return result.tags as string[];
  } catch (error) {
    console.error("Gemini Auto-tagging Error:", error);
    return [];
  }
}
