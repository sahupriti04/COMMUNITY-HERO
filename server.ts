import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON parsing
app.use(express.json());

// Initialize Gemini client lazily/gracefully
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set. Using fallback mock categorization.");
    }
    aiClient = new GoogleGenAI({ apiKey: apiKey || "MOCK_KEY" });
  }
  return aiClient;
}

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Real-time categorization and analysis using Gemini API
app.post("/api/categorize", async (req, res) => {
  const { description, title } = req.body;

  if (!description) {
    return res.status(400).json({ error: "Description is required" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    // Graceful fallback if no API key is set yet
    console.log("No GEMINI_API_KEY found, running mock fallback.");
    return res.json({
      category: predictCategoryMock(description, title),
      severity: "Medium",
      priority: "Medium",
      department: "Municipal Public Works",
      suggestion: "Please proceed with caution around the area while the city dispatch team reviews this report."
    });
  }

  try {
    const ai = getAiClient();
    const prompt = `Analyze the following hyperlocal civic issue reported by a resident:
Title: ${title || "Not provided"}
Description: ${description}

Classify the issue and return a structured JSON response with the following fields:
1. category: Must be exactly one of: "Roads & Streets", "Waste Management", "Utilities", "Public Lighting".
2. severity: The safety/infrastructure impact of the issue (e.g. "Low", "Medium", "High", "Critical").
3. priority: Action response priority (e.g. "Low", "Medium", "High", "Immediate").
4. department: The specific municipal department or division responsible for fixing it.
5. suggestion: A helpful, friendly safety tip or community action suggestion for the reporter.

Keep the suggestion constructive and specific to the issue.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: {
              type: Type.STRING,
              description: "Must be exactly one of: 'Roads & Streets', 'Waste Management', 'Utilities', 'Public Lighting'."
            },
            severity: {
              type: Type.STRING,
              description: "Safety/infrastructure impact: Low, Medium, High, or Critical."
            },
            priority: {
              type: Type.STRING,
              description: "Action response priority: Low, Medium, High, or Immediate."
            },
            department: {
              type: Type.STRING,
              description: "The municipal department or utility division responsible."
            },
            suggestion: {
              type: Type.STRING,
              description: "A friendly civic advice, safety tip, or dispatcher suggestion for the reporter."
            }
          },
          required: ["category", "severity", "priority", "department", "suggestion"]
        }
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Empty response from Gemini model");
    }

    const result = JSON.parse(responseText);
    res.json(result);
  } catch (error) {
    console.error("Gemini API error:", error);
    res.status(500).json({
      error: "Failed to categorize issue using Gemini API",
      details: error instanceof Error ? error.message : String(error),
      // Deliver a safe fallback so the client app doesn't break
      category: predictCategoryMock(description, title),
      severity: "Medium",
      priority: "Medium",
      department: "Municipal General Works",
      suggestion: "Gemini analysis is temporarily offline. We have routed your report using local rule matching."
    });
  }
});

// Helper for local mock fallback when key is absent or call fails
function predictCategoryMock(desc: string, title?: string): string {
  const text = `${title || ""} ${desc}`.toLowerCase();
  if (text.includes("road") || text.includes("pothole") || text.includes("street") || text.includes("pavement") || text.includes("asphalt")) {
    return "Roads & Streets";
  }
  if (text.includes("garbage") || text.includes("trash") || text.includes("waste") || text.includes("smell") || text.includes("litter")) {
    return "Waste Management";
  }
  if (text.includes("water") || text.includes("leak") || text.includes("pipe") || text.includes("drain") || text.includes("flood")) {
    return "Utilities";
  }
  if (text.includes("light") || text.includes("bulb") || text.includes("dark") || text.includes("lamp") || text.includes("flicker")) {
    return "Public Lighting";
  }
  return "Roads & Streets"; // Default
}

// Vite middleware for asset bundling/serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
