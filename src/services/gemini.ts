import { GoogleGenAI } from "@google/genai";

export async function generateFashionImage(params: {
  garmentBase64: string;
  modelBase64: string;
  backgroundBase64: string | null;
  backgroundDescription?: string;
  description: string;
  aspectRatio: '9:16' | '16:9';
}) {
  const apiKey = process.env.GEMINI_API_KEY;
  const ai = new GoogleGenAI({ apiKey });
  
  const backgroundInfo = params.backgroundBase64 
    ? "3. Background Image: The environment where the shoot takes place (provided as image)."
    : `3. Background Description: ${params.backgroundDescription || 'A professional high-end fashion studio background'}. Generate a perfect cinematic, realistic background based on this description.`;

  const prompt = `
    You are an advanced AI fashion photography system. 
    TASK: Generate a cinematic, ultra-realistic fashion photograph where the model is professionally posing while naturally wearing the provided garment. 
    
    CRITICAL REQUIREMENT: The model's face must be an EXACT, PIXEL-PERFECT match to the "Model Image" provided. Zero deviation in facial structure, features, or identity is allowed.
    
    INPUTS PROVIDED:
    1. Garment Image: The specific clothing item the model must be dressed in.
    2. Model Image: The person who must be wearing the clothing (100% absolute facial identity preservation is mandatory).
    ${backgroundInfo}
    4. Description: ${params.description}
    
    REQUIREMENTS:
    - FACIAL IDENTITY LOCK: Maintain 100% absolute fidelity to the model's face. The facial features, bone structure, eyes, nose, mouth, and overall likeness must be identical to the "Model Image". Do not beautify, alter, or smooth the face. The generated face must be indistinguishable from the input model's face.
    - PHYSICAL INTERACTION: The model must be realistically dressed in the garment. The fabric must conform to the model's body shape, shoulders, and limbs. It should not look like an overlay; it must look like the model is physically inside the clothing.
    - DYNAMIC POSING: The model should be in a professional fashion editorial pose that feels natural and highlights the garment's fit. The pose must cause realistic tension, stretching, and bunching in the fabric (e.g., creases at the elbows, draping over the shoulders).
    - ANATOMICAL INTEGRITY: Ensure perfect human anatomy. Absolutely NO extra limbs, NO distorted fingers, NO extra fingers, and NO unnatural joint bending. The model's body proportions must be realistic and consistent with the "Model Image".
    - ARTIFACT PREVENTION: The final image must be free of any AI artifacts, digital noise, or "uncanny valley" effects. No blurred patches, no floating pixels, and no distorted fabric patterns.
    - CAMERA & OPTICS: Simulate a high-end DSLR photoshoot (e.g., shot on 85mm f/1.8 prime lens at f/2.0). Apply natural depth of field with creamy bokeh to the background. Ensure razor-sharp focus on the model's eyes and garment textures.
    - LIGHTING & AMBIENT: Achieve perfect lighting consistency. The model and the garment must be illuminated by the same light sources as the background. The garment must cast realistic shadows onto the model's skin and the environment.
    - SKIN TEXTURE: Use subsurface scattering for realistic skin tones. Preserve natural skin pores, fine lines, and textures. The face must remain sharp and recognizable as the exact person in the input.
    - INTEGRATION & GROUNDING: Ground the model in the environment with accurate contact shadows and soft ambient shadows.
    - GARMENT REALISM: Render fabric with high-fidelity textures (weave, sheen, weight). Ensure natural draping, realistic folds, and physical interaction with the model's pose.
    - NO BORDERS: The generated image must be 100% full-bleed. Absolutely NO white borders, NO black borders, NO frames, and NO padding around the image. The visual content must touch all four edges of the image file perfectly.
    - COMPOSITION: Professional fashion editorial framing optimized for ${params.aspectRatio}. Ensure the subject is well-composed within the full-bleed frame without any artificial margins.
    
    OUTPUT: A single, ultra-high-resolution, photorealistic fashion campaign image that looks like a raw, unedited DSLR photograph. Absolutely no AI-generated appearance.
  `;

  const parts: any[] = [
    { text: prompt },
    { inlineData: { mimeType: 'image/png', data: params.garmentBase64.split(',')[1] } },
    { inlineData: { mimeType: 'image/png', data: params.modelBase64.split(',')[1] } },
  ];

  if (params.backgroundBase64) {
    parts.push({ inlineData: { mimeType: 'image/png', data: params.backgroundBase64.split(',')[1] } });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-image-preview',
    contents: {
      parts: parts,
    },
    config: {
      imageConfig: {
        aspectRatio: params.aspectRatio,
        imageSize: "2K"
      }
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  
  throw new Error("No image was generated by the model.");
}
