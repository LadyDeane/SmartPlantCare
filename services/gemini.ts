import { GoogleGenAI, Type } from "@google/genai";
import { HealthStatus } from "../types";

// Always use the process.env.API_KEY directly for initialization.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getSystemPrompt = (lang: string) => `Identify this plant and check for diseases. 
Respond strictly in ${lang}.
Return JSON format.
If the plant is healthy, say "Healthy" in healthStatus.
Include care instructions and a treatment plan if diseased.
Available healthStatus: "Healthy", "Diseased", "Recovering", "Unknown".`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    commonName: { type: Type.STRING },
    species: { type: Type.STRING },
    healthStatus: { type: Type.STRING },
    confidence: { type: Type.NUMBER },
    diagnosis: { type: Type.STRING },
    treatmentPlan: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    },
    careGuide: {
      type: Type.OBJECT,
      properties: {
        watering: { type: Type.STRING },
        light: { type: Type.STRING },
        temperature: { type: Type.STRING },
        soil: { type: Type.STRING }
      },
      required: ["watering", "light", "temperature", "soil"]
    }
  },
  required: ["commonName", "species", "healthStatus", "confidence", "careGuide"]
};

/**
 * Identify plant species and health status from one or more images/frames.
 * @param visualParts Array of objects containing base64 data and mimeType
 * @param lang Preferred response language
 */
export const identifyPlantAndDiagnose = async (visualParts: {data: string, mimeType: string}[], lang: string) => {
  const model = 'gemini-3-flash-preview';
  
  const contents = {
    parts: [
      ...visualParts.map(part => ({
        inlineData: { data: part.data, mimeType: part.mimeType }
      })),
      { text: getSystemPrompt(lang) }
    ]
  };

  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA
    }
  });

  return JSON.parse(response.text || '{}');
};

export const identifyFromTextOnly = async (description: string, lang: string) => {
  const model = 'gemini-3-flash-preview';
  const response = await ai.models.generateContent({
    model,
    contents: `Based on this text description, identify the plant and provide health diagnosis if symptoms are mentioned: "${description}". Respond in ${lang}. Return JSON.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA
    }
  });
  return JSON.parse(response.text || '{}');
};

export const identifyFromAudio = async (base64Audio: string, lang: string) => {
  const model = 'gemini-3-flash-preview';
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { data: base64Audio, mimeType: "audio/webm" } },
        { text: `Listen to this description of a plant. Identify the plant and provide a diagnosis in JSON format. Respond in ${lang}.` }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA
    }
  });
  return JSON.parse(response.text || '{}');
};

export const getExpertAdvice = async (query: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: query,
    config: {
      tools: [{ googleSearch: {} }]
    }
  });
  return response.text;
};

export const getWeatherUpdate = async (lat: number, lng: number) => {
  const prompt = `Current weather for coordinates lat: ${lat}, lng: ${lng}. Please provide the current temperature in Celsius, humidity percentage, and a very brief weather condition. Format clearly.`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }]
    }
  });
  return response.text;
};
