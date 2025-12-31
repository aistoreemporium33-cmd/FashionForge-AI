
import { GoogleGenAI } from "@google/genai";
import { GenerationConfig, Resolution, PresentationMode, BackgroundType, FabricConfig, DesignMode, BrandConfig, LogoTexture, AppLanguage, EnhancementOption, FashionLanguage } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getBackgroundDescription = (bg: BackgroundType) => {
  switch (bg) {
    case BackgroundType.STUDIO_WHITE: return "Clean, professional studio white background with soft shadow.";
    case BackgroundType.GRADIENT_FADE: return "Soft, modern color gradient background fading from neutral to the primary color.";
    case BackgroundType.ABSTRACT_GEOMETRIC: return "Minimalist abstract geometric shapes in background, architectural style, complementing the fashion.";
    case BackgroundType.OUTDOOR_SCENE: return "Natural outdoor setting with soft daylight, blurred background (bokeh), nature inspired.";
    case BackgroundType.URBAN_STREET: return "Modern city street background, urban fashion photography style, concrete textures.";
    case BackgroundType.LUXURY_INTERIOR: return "High-end luxury interior setting, elegant atmosphere, marble or wood textures.";
    case BackgroundType.FASHION_RUNWAY: return "Professional fashion runway setting with spotlights and blurred audience in background, catwalk atmosphere.";
    case BackgroundType.RED_CARPET: return "Glamorous red carpet event background with camera flashes and velvet ropes.";
    case BackgroundType.NEON_CITY: return "Futuristic cyberpunk city street at night with neon lights and rain reflections.";
    case BackgroundType.DESERT_LANDSCAPE: return "Surreal minimalist desert landscape with dunes and clear sky, high fashion editorial style.";
    default: return "Clean studio background.";
  }
};

export const translatePrompt = async (text: string, targetLang: AppLanguage | FashionLanguage = 'en', optimize: boolean = true): Promise<string> => {
  const model = 'gemini-3-flash-preview';
  
  // Normalize target language string
  let target = typeof targetLang === 'string' ? targetLang : (targetLang === 'en' ? 'English' : 'German');

  const instruction = optimize 
    ? `Act as a world-class Fashion Artisan and AI Prompt Engineer. Translate the following fashion text into clear, descriptive, and technical ${target}. Optimize the vocabulary for high-end fashion contexts (textiles, construction, silhouettes). If the target is English, ensure it is ready for high-fidelity AI image generation. Return ONLY the translated and optimized text.`
    : `Act as a professional Fashion Translator. Translate the following fashion description into natural, professional ${target}. Maintain precise technical terminology for textiles and garment construction. Return ONLY the translated text.`;

  const parts = [{ text: `${instruction}\n\nInput Text: "${text}"` }];

  try {
    const response = await ai.models.generateContent({ model, contents: { parts } });
    return response.text?.trim() || text;
  } catch (error) {
    console.error("Translation Error:", error);
    return text;
  }
};

export const generateFashionDesign = async (config: GenerationConfig): Promise<string> => {
  let model = 'gemini-2.5-flash-image';
  let imageConfig: any = undefined;

  if (config.resolution === Resolution.HIGH || config.resolution === Resolution.ULTRA) {
    model = 'gemini-3-pro-image-preview';
    imageConfig = { imageSize: config.resolution };
  }
  
  const stylesDescription = config.styles.length > 0 
    ? (config.styles.length > 1 ? `A creative fusion of ${config.styles.join(', ')} styles` : config.styles[0])
    : 'Eclectic high-fashion style';

  const backgroundPrompt = getBackgroundDescription(config.background);

  let qualityModifiers = "";
  if (config.resolution === Resolution.HIGH) {
    qualityModifiers = "High definition, 2k resolution, sharp details, professional photography.";
  } else if (config.resolution === Resolution.ULTRA) {
    qualityModifiers = "Masterpiece, 4k resolution, photorealistic, ultra-detailed texture, cinematic lighting, raytraced, macro photography details.";
  }

  const primaryColorInfo = `Primary: ${config.primaryColor}${config.primaryColorGradient ? ' (rendered as a sophisticated, multidimensional gradient fill)' : ' (flat solid fill)'}`;

  let textPrompt = "";

  if (config.designMode === DesignMode.PATTERN) {
    textPrompt = `
      Subject: Seamless Textile Pattern Design.
      Style/Aesthetic: ${stylesDescription}.
      Concept: ${config.prompt}
      Material Texture: ${config.material} (${config.materialFinish} finish).
      Color Palette: ${primaryColorInfo}, Secondary ${config.secondaryColor}, Accent ${config.accentColor}.
      Details: ${config.details}
      View: Top-down, flat lay, 100% flat texture for clothing.
      Quality: High resolution, photorealistic, intricate weave details.
      ${qualityModifiers}
    `;
  } else if (config.presentationMode === PresentationMode.MANNEQUIN_BASE) {
    textPrompt = `
      Subject: Professional 3D Fashion Mannequin.
      Type: Abstract, featureless, artistic dummy / croquis.
      Material: Smooth matte white plastic or polished wood.
      Pose: Standing neutral fashion pose.
      Clothing: NONE. This is a base form for design reference.
      Background: ${backgroundPrompt}
      Lighting: Soft, even studio lighting to highlight form and volume.
      Style: Minimalist, technical design resource, 3D render.
      Do NOT generate a realistic human. 
      Do NOT generate detailed facial features.
      The figure must be a blank, neutral doll.
      ${qualityModifiers}
    `;
  } else {
    textPrompt = `
      Subject: ${config.prompt}
      Fashion Style: ${stylesDescription}
      Material: ${config.material}
      Material Finish: ${config.materialFinish}
      Color Palette: ${primaryColorInfo}, Secondary ${config.secondaryColor}, Accent ${config.accentColor}
      Setting/Background: ${backgroundPrompt}
      Detailed Embellishments & Construction: ${config.details}
      Quality Level: ${qualityModifiers}
      Focus on fabric texture, lighting, and garment construction.
    `;
  }

  const parts: any[] = [];
  if (config.baseImage) {
    const [header, base64Data] = config.baseImage.split(',');
    const mimeType = header.split(':')[1].split(';')[0];
    parts.push({ inlineData: { mimeType, data: base64Data } });
    
    textPrompt = `
      Act as a professional fashion designer. 
      Use the provided image as a structural reference.
      Transform or Redesign the subject based on: ${textPrompt}
      Maintain composition but apply new styling.
    `;
  } else if (config.designMode === DesignMode.GARMENT && config.presentationMode === PresentationMode.LIVE_MODEL) {
    textPrompt = `Create a high-quality fashion design illustration.\n${textPrompt}`;
  }

  parts.push({ text: textPrompt });

  try {
    const response = await ai.models.generateContent({ model, contents: { parts }, config: { imageConfig } });
    const responseParts = response.candidates?.[0]?.content?.parts;
    if (responseParts) {
      for (const part of responseParts) {
        if (part.inlineData?.data) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image generated.");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const enhanceFashionDesign = async (currentImageUrl: string, enhancement: EnhancementOption): Promise<string> => {
  const model = 'gemini-3-pro-image-preview';
  const imageConfig = { imageSize: '2K' };
  
  const [header, base64Data] = currentImageUrl.split(',');
  const mimeType = header.split(':')[1].split(';')[0];

  const parts = [
    { inlineData: { mimeType, data: base64Data } },
    { text: `
      Act as a Haute Couture Artisan. 
      Refine the garment in the provided image by adding intricate detailing.
      Enhancement Request: ${enhancement.promptModifier}
      
      Instructions:
      - Preserve the overall shape, color, and composition of the original design.
      - Apply the requested embellishments with extreme precision and luxury craftsmanship.
      - Focus on close-up texture, realistic lighting on the new details, and high-quality finish.
      - Ensure the enhancement feels integrated into the fabric, not just floating on top.
      - Quality: Masterpiece level, photorealistic detail, professional fashion editorial style.
    `}
  ];

  try {
    const response = await ai.models.generateContent({ model, contents: { parts }, config: { imageConfig } });
    const responseParts = response.candidates?.[0]?.content?.parts;
    if (responseParts) {
      for (const part of responseParts) {
        if (part.inlineData?.data) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    throw new Error("Enhancement failed.");
  } catch (error) {
    console.error("Enhancement Error:", error);
    throw error;
  }
};

export const suggestColorPalette = async (prompt: string, styles: string[], baseImage?: string): Promise<{ primary: string, secondary: string, accent: string }> => {
  const model = 'gemini-3-flash-preview';
  const parts: any[] = [];
  const styleList = styles.join(', ') || 'High Fashion';
  const description = prompt || 'A sophisticated, modern fashion design';

  if (baseImage) {
      const [header, base64Data] = baseImage.split(',');
      const mimeType = header.split(':')[1].split(';')[0];
      parts.push({ inlineData: { mimeType, data: base64Data } });
      parts.push({ text: `Analyze this image. Extract Primary, Secondary, and Accent fashion colors that create a professional Haute Couture look. Context: "${description}", Style: ${styleList}.` });
  } else {
      parts.push({ text: `Act as a lead fashion stylist. Create a harmonious, professional three-color palette (Primary, Secondary, Accent hex codes) for: "${description}", Style Aesthetic: ${styleList}.` });
  }

  parts.push({ text: `Return ONLY a valid JSON object.
    Structure: { "primary": "#HEXCODE", "secondary": "#HEXCODE", "accent": "#HEXCODE" }
  `});

  try {
    const response = await ai.models.generateContent({ model, contents: { parts } });
    let text = response.text || "{}";
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const colors = JSON.parse(text);
    return {
      primary: colors.primary || '#1a1a1a',
      secondary: colors.secondary || '#d4af37',
      accent: colors.accent || '#e11d48'
    };
  } catch (error) {
    console.error("Palette Generation Error:", error);
    return { primary: '#1a1a1a', secondary: '#d4af37', accent: '#e11d48' }; 
  }
};

export const generateFabricPattern = async (config: FabricConfig): Promise<string> => {
  const model = 'gemini-2.5-flash-image';
  
  // Refined artisan prompt for high-fidelity fabric swatches
  const fullPrompt = `
    Role: Professional Textile Designer.
    Task: Create a seamless, high-fidelity textile pattern swatch for fashion design.
    
    TEXTILE SPECIFICATIONS:
    - Base Material: ${config.material} (Render with realistic tactile ${config.material} weave, fiber depth, and material-specific surface sheen).
    - Pattern Category: ${config.patternType}.
    - Theme/Concept: ${config.prompt}.
    - Visual Narrative: ${config.description}.
    - Intricate Details: ${config.details}.
    - Colorway: Primary ${config.primaryColor}, Secondary ${config.secondaryColor}.
    
    TECHNICAL REQUIREMENTS:
    - View: Perfectly flat, top-down perspective for seamless tiling.
    - Style: Commercial textile spec rendering, photorealistic depth, no human subjects.
    - Quality: Crisp weave details, accurate light interaction on fabric, high-contrast motifs.
  `;

  try {
    const response = await ai.models.generateContent({ model, contents: [{ text: fullPrompt }] });
    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData?.data) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No pattern generated.");
  } catch (error) {
    console.error("Fabric Generation Error:", error);
    throw error;
  }
}

export const generateBlueprint = async (prompt: string, referenceImageUrl?: string): Promise<string> => {
  const model = 'gemini-3-pro-image-preview';
  const imageConfig = { imageSize: '2K' };
  
  const parts: any[] = [];

  if (referenceImageUrl && referenceImageUrl.startsWith('data:')) {
    const [header, base64Data] = referenceImageUrl.split(',');
    const mimeType = header.split(':')[1].split(';')[0];
    
    parts.push({
      inlineData: {
        mimeType: mimeType,
        data: base64Data
      }
    });

    parts.push({ text: `
      Role: Technical Fashion Designer.
      Task: Generate a high-precision technical fashion flat (CAD sketch) based on the garment in the provided image.
      
      Requirements:
      1. STYLE: Professional industry-standard black and white line art (vector style).
      2. COLOR: Pure black lines (#000000) on a pure white background (#FFFFFF) ONLY.
      3. TEXTURE: ABSOLUTELY NO shading, NO greyscale, NO shadows, NO realistic fabric textures.
      4. COMPONENTS: Clearly show seam lines, darts, pockets, zippers, buttons, and topstitching.
      5. VIEW: Symmetrical Front View (flat lay).
      6. SUBJECT: Ghost mannequin effect. Garment ONLY. NO human body parts, skin, hair, or faces.
      
      The output must be a clean, high-contrast engineering sketch for a technical specification pack.
    `});
  } else {
    parts.push({ text: `
      Generate a professional black and white technical fashion flat CAD drawing for: ${prompt}.
      - Subject: Garment only, flat lay.
      - Style: Clean black lines on pure white background.
      - No shading, no model, no gradients.
      - Show all construction seams and stitching details.
    `});
  }

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: { parts: parts },
      config: { imageConfig }
    });

    const partsResponse = response.candidates?.[0]?.content?.parts;
    
    if (partsResponse) {
      for (const part of partsResponse) {
        if (part.inlineData && part.inlineData.data) {
           return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    
    throw new Error("No blueprint generated.");
  } catch (error) {
    console.error("Gemini API Error (Blueprint):", error);
    throw error;
  }
}

export const generateWireframe = async (prompt: string, referenceImageUrl?: string): Promise<string> => {
  const model = 'gemini-2.5-flash-image';
  const parts: any[] = [];
  if (referenceImageUrl?.startsWith('data:')) {
    const [header, base64Data] = referenceImageUrl.split(',');
    const mimeType = header.split(':')[1].split(';')[0];
    parts.push({ inlineData: { mimeType, data: base64Data } });
  }
  parts.push({ text: `Generate a futuristic 3D wireframe mesh visualization of the fashion design: "${prompt}". Neon Cyan grid lines, black background.`});
  try {
    const response = await ai.models.generateContent({ model, contents: { parts } });
    const partsResponse = response.candidates?.[0]?.content?.parts;
    if (partsResponse) {
      for (const part of partsResponse) {
        if (part.inlineData?.data) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No wireframe generated.");
  } catch (error) {
    throw error;
  }
}

export const generateBrandLogo = async (config: BrandConfig): Promise<string> => {
  const model = 'gemini-3-pro-image-preview'; 
  const imageConfig = { imageSize: '2K' };
  const prompt = `Design a professional Logo for a fashion brand. Name: "${config.name}", Tagline: "${config.tagline}", Style: ${config.style}, Texture: ${config.texture}, Icon: ${config.iconElement}. Colors: ${config.primaryColor}, ${config.secondaryColor}. White background. Luxurious vibe.`;
  try {
    const response = await ai.models.generateContent({ model, contents: { parts: [{ text: prompt }] }, config: { imageConfig } });
    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData?.data) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No logo generated.");
  } catch (error) {
    throw error;
  }
}
