import { GoogleGenAI, Type } from "@google/genai";
import { Stock } from "../types";

// Helper to generate a random color for stocks
const getRandomColor = () => {
  // Kite inspired palette + standard stock colors
  const colors = ['#4184f3', '#ff5722', '#27ae60', '#f1c40f', '#9b59b6', '#00bcd4', '#e91e63'];
  return colors[Math.floor(Math.random() * colors.length)];
};

export const generatePortfolio = async (description: string): Promise<Stock[]> => {
  if (!process.env.API_KEY) {
    console.error("API Key missing");
    return [];
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const systemInstruction = `You are a financial data simulation engine for a trading platform. 
  Generate a list of fictional or real stocks based on the user's portfolio description.
  Assign realistic values ($5,000 - $100,000), volatility indices (0.5 - 3.0), daily % changes, and SECTORS (e.g. Technology, Finance, Auto, Pharma).
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Create a portfolio based on this description: "${description}". Generate between 6 and 12 stocks across different sectors.`,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              ticker: { type: Type.STRING, description: "Stock Ticker Symbol (e.g. INFY)" },
              name: { type: Type.STRING, description: "Company Name" },
              sector: { type: Type.STRING, description: "Industry Sector (e.g. Technology)" },
              value: { type: Type.NUMBER, description: "Current Dollar Value held in portfolio" },
              volatility: { type: Type.NUMBER, description: "Volatility factor (0.5 to 3.0)" },
              change: { type: Type.NUMBER, description: "Percentage change today (e.g. 1.5)" },
            },
            required: ["ticker", "name", "sector", "value", "volatility", "change"]
          }
        }
      }
    });

    const jsonStr = response.text;
    if (!jsonStr) return [];

    const data = JSON.parse(jsonStr) as Omit<Stock, 'color'>[];
    
    // Enrich with local UI data (colors)
    return data.map(stock => ({
      ...stock,
      color: getRandomColor()
    }));

  } catch (error) {
    console.error("Failed to generate portfolio:", error);
    // Return a fallback mock if generation fails
    return [
      { ticker: 'ERR', name: 'Error Loading', sector: 'System', value: 5000, volatility: 1, change: 0, color: '#ef4444' }
    ];
  }
};