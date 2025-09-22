import { GoogleGenAI, Type, Modality } from "@google/genai";
import { ProductAnalysis, CampaignDetails, AdCreative, PosterDetails, GeneratedImage } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const productAnalysisSchema = {
    type: Type.OBJECT,
    properties: {
        productType: { type: Type.STRING },
        materials: { type: Type.ARRAY, items: { type: Type.STRING } },
        colors: { type: Type.ARRAY, items: { type: Type.STRING } },
        keyFeatures: { type: Type.ARRAY, items: { type: Type.STRING } },
        uniqueness: { type: Type.STRING },
        useCases: { type: Type.ARRAY, items: { type: Type.STRING } },
        problemsSolved: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
    required: ['productType', 'materials', 'colors', 'keyFeatures', 'uniqueness', 'useCases', 'problemsSolved']
};

const adCreativeSchema = {
    type: Type.OBJECT,
    properties: {
        adCopy: {
            type: Type.OBJECT,
            properties: {
                headlines: { type: Type.ARRAY, items: { type: Type.STRING } },
                tagline: { type: Type.STRING },
                benefits: { type: Type.ARRAY, items: { type: Type.STRING } },
                offer: { type: Type.STRING },
                ctas: { type: Type.ARRAY, items: { type: Type.STRING } },
                trustElements: {
                    type: Type.OBJECT,
                    properties: {
                        shipping: { type: Type.STRING },
                        returns: { type: Type.STRING },
                        guarantee: { type: Type.STRING },
                    },
                    required: ['shipping', 'returns', 'guarantee'],
                },
            },
            required: ['headlines', 'tagline', 'benefits', 'offer', 'ctas', 'trustElements'],
        },
        visualDesign: {
            type: Type.OBJECT,
            properties: {
                background: { type: Type.STRING },
                colorPalette: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            hex: { type: Type.STRING },
                            name: { type: Type.STRING },
                            usage: { type: Type.STRING },
                        },
                        required: ['hex', 'name', 'usage'],
                    },
                },
                wireframe: { type: Type.STRING },
            },
            required: ['background', 'colorPalette', 'wireframe'],
        },
        socialMedia: {
            type: Type.OBJECT,
            properties: {
                post: { type: Type.STRING },
                story: { type: Type.STRING },
            },
            required: ['post', 'story'],
        },
        abTests: {
            type: Type.OBJECT,
            properties: {
                versionA: {
                    type: Type.OBJECT,
                    properties: {
                        headline: { type: Type.STRING },
                        backgroundColorHex: { type: Type.STRING },
                    },
                    required: ['headline', 'backgroundColorHex'],
                },
                versionB: {
                    type: Type.OBJECT,
                    properties: {
                        headline: { type: Type.STRING },
                        backgroundColorHex: { type: Type.STRING },
                    },
                     required: ['headline', 'backgroundColorHex'],
                },
            },
            required: ['versionA', 'versionB'],
        },
        photoAngles: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
    required: ['adCopy', 'visualDesign', 'socialMedia', 'abTests', 'photoAngles'],
};


export const analyzeProductImage = async (imageBase64: string): Promise<ProductAnalysis> => {
    const prompt = `As an expert product analyst, meticulously examine this image. Your analysis should be structured in JSON format.
Identify the following attributes:
1.  productType: What is the primary category of this product? (e.g., 'Wristwatch', 'Sneaker', 'Coffee Mug')
2.  materials: List the observable materials. (e.g., ['Stainless Steel', 'Leather', 'Ceramic'])
3.  colors: Describe the main colors present on the product. (e.g., ['Silver', 'Black', 'White'])
4.  keyFeatures: List 3-5 standout physical features. (e.g., ['Chronograph Dials', 'Woven Strap', 'Minimalist Face'])
5.  uniqueness: What makes this product potentially unique or special? (e.g., 'Vintage-inspired design', 'Unusual color combination', 'Ergonomic shape')
6.  useCases: Suggest plausible use cases. (e.g., ['Formal events', 'Everyday wear', 'Gift for a graduate'])
7.  problemsSolved: What problems might this product solve for a user? (e.g., ['Provides accurate timekeeping', 'Enhances personal style', 'Offers a durable beverage container'])

Provide your response as a single, valid JSON object only. Do not include any explanatory text before or after the JSON.`;
    
    const imagePart = {
        inlineData: {
            data: imageBase64,
            mimeType: 'image/jpeg',
        },
    };
    const textPart = { text: prompt };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, textPart] },
        config: {
            responseMimeType: "application/json",
            responseSchema: productAnalysisSchema
        }
    });

    try {
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as ProductAnalysis;
    } catch (e) {
        console.error("Failed to parse JSON from Gemini:", response.text);
        throw new Error("Could not understand the product from the image.");
    }
};

export const generateAdCreative = async (productAnalysis: ProductAnalysis, campaignDetails: CampaignDetails): Promise<AdCreative> => {
    const prompt = `You are an expert advertising strategist and copywriter. Based on the provided product analysis and campaign strategy, generate a complete advertising creative package.

**Product Analysis:**
${JSON.stringify(productAnalysis, null, 2)}

**Campaign Strategy:**
Goal: ${campaignDetails.goal}
Target Audience: ${campaignDetails.audience}
Brand Tone: ${campaignDetails.tone}
Main Platform: ${campaignDetails.platform}
Preferred/Forbidden Colors: ${campaignDetails.colors || 'None specified'}
Language: ${campaignDetails.language}
Constraints: ${campaignDetails.constraints}

**Your Task:** Generate the following deliverables in a single, valid JSON object that adheres to the provided schema.

1.  **adCopy**:
    -   headlines: An array of 3 unique, compelling headlines (max 7 words each).
    -   tagline: One supporting tagline (max 12 words).
    -   benefits: An array of 5 strong, benefit-oriented bullet points.
    -   offer: A template string for the offer/price/discount, like "Now just [PRICE]! (Was [OLD_PRICE]) - [XX]% OFF".
    -   ctas: An array of 3 clear, action-oriented call-to-action phrases.
    -   trustElements: An object with short template strings for shipping, returns, and guarantee.

2.  **visualDesign**:
    -   background: A creative idea for the product photo's background (texture, environment, lighting).
    -   colorPalette: An array of 3-4 color objects, each with hex, name, and usage (e.g., 'Primary CTA', 'Background', 'Accent').
    -   wireframe: A descriptive wireframe for a landing page hero section or poster. e.g., "[Top] small logo left — discount badge right..."

3.  **socialMedia**:
    -   post: A short text for a social media post (e.g., Instagram/Facebook).
    -   story: A hook for a 15-second story/reel.

4.  **abTests**:
    -   versionA: An object with a headline and backgroundColorHex.
    -   versionB: An object with a different headline and backgroundColorHex from Version A.

5.  **photoAngles**:
    -   An array of 3 creative photo angle suggestions (describe camera angle, lighting, props).

Adhere strictly to the brand tone and campaign constraints. Ensure all customer-facing text is free of technical jargon.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: adCreativeSchema,
            temperature: 0.8
        }
    });

    try {
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as AdCreative;
    } catch (e) {
        console.error("Failed to parse JSON from Gemini:", response.text);
        throw new Error("Could not generate ad creative content.");
    }
};

export const generatePosterImage = async (imageBase64: string, details: PosterDetails): Promise<GeneratedImage> => {
    const prompt = `You are a professional graphic designer creating a promotional poster.
Use the provided image of the product as the central focus. The product should be the hero. Do not alter the product itself, but you can add natural shadows and lighting effects to make it stand out against the background.
Create a clean, modern, and visually appealing background that complements the product's colors and style. The background should not be distracting.
Incorporate the following text elements onto the poster. Use a clean, legible, and modern sans-serif font. Ensure the text is well-balanced, high-contrast, and easy to read.

- Main Headline (prominently displayed): "${details.headline}"
- Tagline (smaller, below headline): "${details.tagline}"
- Benefits (as 3-5 clear bullet points):
${details.benefits}
- Call to Action (as a button-like element or clear text): "${details.cta}"

The final output must be a single, high-quality promotional image. Do not output any text, only the final poster image.`;

    const imagePart = {
        inlineData: {
            data: imageBase64,
            mimeType: 'image/jpeg',
        },
    };
    const textPart = { text: prompt };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: { parts: [imagePart, textPart] },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });

    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData?.data && part.inlineData?.mimeType) {
            return {
                base64: part.inlineData.data,
                mimeType: part.inlineData.mimeType,
            };
        }
    }

    console.error("Gemini response did not contain a valid image part:", response);
    throw new Error("The AI failed to generate a poster image.");
};

export const generatePhotoshootImage = async (imageBase64: string, analysis: ProductAnalysis): Promise<GeneratedImage> => {
    const prompt = `You are an expert product photographer and creative director. Your task is to take the provided product image, professionally cut the product out from its original background, and place it into a new, photorealistic scene that you will imagine.

**Product Analysis for Context:**
- Product Type: ${analysis.productType}
- Key Features: ${analysis.keyFeatures.join(', ')}
- Potential Use Cases: ${analysis.useCases.join(', ')}

**Instructions:**
1.  **Isolate the Product:** Perfectly isolate the main product from its current background.
2.  **Imagine a Scene:** Based on the product analysis, imagine and create a beautiful, high-end, and contextually appropriate background scene. For example, if it's a watch, a luxury setting might be suitable. If it's a water bottle, an active or outdoor setting might work. The scene should be photorealistic and make the product look highly desirable.
3.  **Integrate the Product:** Place the isolated product into the new scene you've imagined.
4.  **Add Realism:** Apply realistic lighting, shadows, and reflections to make the product look like it was originally photographed in this new environment. The lighting on the product must match the lighting of the new scene.
5.  **Final Image:** The output should be a single, high-quality, square (1:1 aspect ratio) image. Do not add any text, watermarks, or other graphic elements. The final output must be only the image.`;

    const imagePart = {
        inlineData: {
            data: imageBase64,
            mimeType: 'image/jpeg',
        },
    };
    const textPart = { text: prompt };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: { parts: [imagePart, textPart] },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });

    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData?.data && part.inlineData?.mimeType) {
            return {
                base64: part.inlineData.data,
                mimeType: part.inlineData.mimeType,
            };
        }
    }

    console.error("Gemini response did not contain a valid image part for photoshoot:", response);
    throw new Error("The AI failed to generate a photoshoot image.");
};