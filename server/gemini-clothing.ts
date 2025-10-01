import * as fs from "fs";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ClothingDetection {
  name: string;
  category: string;
  dominantColors: string[];
  season: string;
  occasions: string[];
  confidence: number;
}

export interface GeminiClothingResponse {
  detections: ClothingDetection[];
  description: string;
}

export async function detectClothingWithGemini(imagePath: string): Promise<GeminiClothingResponse> {
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  
  if (!GEMINI_API_KEY) {
    console.warn('Gemini API key not found - skipping AI detection');
    return { detections: [], description: '' };
  }

  try {
    if (!fs.existsSync(imagePath)) {
      throw new Error('Image file not found');
    }

    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');
    
    const mimeType = getMimeType(imagePath);

    const systemPrompt = `You are a fashion expert AI that analyzes clothing items in images. 
Analyze the image and identify all clothing items visible.

For each item, provide:
- name: A descriptive name (e.g., "Navy Blue Blazer", "White T-Shirt")
- category: One of: tops, bottoms, dresses, outerwear, shoes, accessories
- dominantColors: Array of 1-3 main colors (e.g., ["navy", "blue"], ["black"], ["white", "gray"])
- season: One of: spring, summer, fall, winter, all
- occasions: Array of suitable occasions from: casual, business, formal, athletic, evening
- confidence: Your confidence level from 0 to 1

Return a JSON response with this structure:
{
  "detections": [
    {
      "name": "string",
      "category": "string",
      "dominantColors": ["string"],
      "season": "string",
      "occasions": ["string"],
      "confidence": number
    }
  ],
  "description": "Brief overall description of the clothing items"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            detections: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  category: { type: "string" },
                  dominantColors: {
                    type: "array",
                    items: { type: "string" }
                  },
                  season: { type: "string" },
                  occasions: {
                    type: "array",
                    items: { type: "string" }
                  },
                  confidence: { type: "number" }
                },
                required: ["name", "category", "dominantColors", "season", "occasions", "confidence"]
              }
            },
            description: { type: "string" }
          },
          required: ["detections", "description"]
        }
      },
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                data: base64Image,
                mimeType: mimeType,
              },
            },
            {
              text: "Analyze this clothing image and identify all clothing items with their details."
            }
          ]
        }
      ],
    });

    let rawJson = response.text;
    if (process.env.NODE_ENV === 'development') {
      console.log('Gemini response:', rawJson);
    }

    if (rawJson) {
      // Remove code fences if present
      rawJson = rawJson.replace(/^```(?:json)?\s*\n?/i, '').replace(/\n?```\s*$/i, '').trim();
      
      const data: GeminiClothingResponse = JSON.parse(rawJson);
      return data;
    } else {
      throw new Error("Empty response from Gemini");
    }
  } catch (error) {
    console.warn('Error detecting clothing with Gemini - proceeding without AI detection:', error);
    return { detections: [], description: '' };
  }
}

function getMimeType(filePath: string): string {
  const ext = filePath.toLowerCase().split('.').pop();
  const mimeTypes: { [key: string]: string } = {
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'png': 'image/png',
    'gif': 'image/gif',
    'webp': 'image/webp',
    'bmp': 'image/bmp',
    'tiff': 'image/tiff',
    'tif': 'image/tiff',
    'avif': 'image/avif',
    'heic': 'image/heic',
  };
  return mimeTypes[ext || ''] || 'image/jpeg';
}
