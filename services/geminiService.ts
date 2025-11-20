import { GoogleGenAI } from "@google/genai";
import { ViewType, GeneratedImage } from "../types";

// Initialize GenAI client
// API Key is guaranteed to be in process.env.API_KEY per instructions
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const BASE_ENHANCEMENT = "professional studio rendering, perfect proportions, realistic materials and textures, cinematic composition, photorealistic, 8K, architectural photography --v 6 --q 2 --stylize 750";

// Helper to clean and enhance the prompt based on rules
const enhancePrompt = (userPrompt: string, style: string, viewType: ViewType): string => {
  let enhanced = `Highly detailed architectural visualization of ${userPrompt}, designed in ${style} style.`;

  // Specific view additions
  if (viewType === ViewType.EXTERIOR) {
    enhanced += " Exterior perspective view at golden hour, wide angle, atmospheric haze, dramatic lighting.";
    // Keyword specific enhancements
    if (userPrompt.toLowerCase().includes("house") || userPrompt.toLowerCase().includes("villa")) {
      enhanced += " Surrounded by lush landscaped gardens, integrated pool, blending with nature.";
    }
  } else if (viewType === ViewType.INTERIOR) {
    enhanced += " Interior view of the main key space, double height ceilings where appropriate, perfect interior design, warm lighting, detailed furniture layout.";
  } else if (viewType === ViewType.PLAN) {
    enhanced = `Clean high-contrast black-and-white architectural floor plan diagram of ${userPrompt}. Top-down orthographic view, technical drawing, clear wall thicknesses, furniture layout indication, precise lines, blueprint style.`;
  }

  // General keyword enhancements (apply to exterior/interior mostly)
  if (viewType !== ViewType.PLAN) {
    if (userPrompt.toLowerCase().includes("small") || userPrompt.toLowerCase().includes("tiny")) {
      enhanced += " Optimized for compact living, clever space-saving architectural solutions.";
    }
    if (userPrompt.toLowerCase().includes("sustainable") || userPrompt.toLowerCase().includes("eco")) {
      enhanced += " Features visible sustainable elements, solar panels, green roof, cross-ventilation systems, rammed earth and timber details.";
    }
    if (userPrompt.toLowerCase().includes("luxury")) {
      enhanced += " Premium materials, marble, teak wood, infinity edges, sophisticated detailing.";
    }
    if (style.includes("Brutalism") || userPrompt.toLowerCase().includes("brutal")) {
      enhanced += " Exposed raw concrete texture, dramatic cantilevers, monumental scale, Le Corbusier influence.";
    }
  }

  // Negative prompt logic is implicit in the model request usually, but we append positive constraints here
  if (viewType !== ViewType.PLAN) {
    enhanced += ` ${BASE_ENHANCEMENT}`;
  }
  
  return enhanced;
};

export const generateArchitecturalProject = async (
  prompt: string, 
  style: string
): Promise<GeneratedImage[]> => {
  
  const exteriorPrompt = enhancePrompt(prompt, style, ViewType.EXTERIOR);
  const interiorPrompt = enhancePrompt(prompt, style, ViewType.INTERIOR);
  const planPrompt = enhancePrompt(prompt, style, ViewType.PLAN);

  // Use Imagen 3 (imagen-4.0-generate-001) for high quality
  const modelName = 'imagen-4.0-generate-001';

  try {
    // Parallel execution for efficiency
    const [exteriorRes, interiorRes, planRes] = await Promise.all([
      ai.models.generateImages({
        model: modelName,
        prompt: exteriorPrompt,
        config: {
          numberOfImages: 1,
          aspectRatio: '4:3', // Closest approximation to 3:2 allowed by API
          outputMimeType: 'image/jpeg',
        },
      }),
      ai.models.generateImages({
        model: modelName,
        prompt: interiorPrompt,
        config: {
          numberOfImages: 1,
          aspectRatio: '16:9', // Cinematic for interiors
          outputMimeType: 'image/jpeg',
        },
      }),
      ai.models.generateImages({
        model: modelName,
        prompt: planPrompt,
        config: {
          numberOfImages: 1,
          aspectRatio: '1:1', // Square for plans
          outputMimeType: 'image/jpeg',
        },
      })
    ]);

    const images: GeneratedImage[] = [];

    if (exteriorRes.generatedImages?.[0]?.image?.imageBytes) {
      images.push({
        id: crypto.randomUUID(),
        type: ViewType.EXTERIOR,
        url: `data:image/jpeg;base64,${exteriorRes.generatedImages[0].image.imageBytes}`,
        prompt: exteriorPrompt,
        aspectRatio: '4:3'
      });
    }

    if (interiorRes.generatedImages?.[0]?.image?.imageBytes) {
      images.push({
        id: crypto.randomUUID(),
        type: ViewType.INTERIOR,
        url: `data:image/jpeg;base64,${interiorRes.generatedImages[0].image.imageBytes}`,
        prompt: interiorPrompt,
        aspectRatio: '16:9'
      });
    }

    if (planRes.generatedImages?.[0]?.image?.imageBytes) {
      images.push({
        id: crypto.randomUUID(),
        type: ViewType.PLAN,
        url: `data:image/jpeg;base64,${planRes.generatedImages[0].image.imageBytes}`,
        prompt: planPrompt,
        aspectRatio: '1:1'
      });
    }

    return images;

  } catch (error) {
    console.error("ArchGenius Generation Error:", error);
    throw new Error("Failed to generate architectural visualization. Please try again.");
  }
};