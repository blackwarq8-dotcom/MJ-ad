export enum AppStep {
    Upload = 'Upload',
    ModeSelect = 'ModeSelect',
    Strategy = 'Strategy',
    Poster = 'Poster',
    Results = 'Results',
}

export interface ImageFile {
    name: string;
    preview: string;
    base64: string;
}

export interface ProductAnalysis {
    productType: string;
    materials: string[];
    colors: string[];
    keyFeatures: string[];
    uniqueness: string;
    useCases: string[];
    problemsSolved: string[];
}

export interface CampaignDetails {
    goal: string;
    audience: string;
    tone: string;
    platform: string;
    colors: string;
    language: string;
    constraints: string;
}

export interface PosterDetails {
    headline: string;
    tagline: string;
    benefits: string;
    cta: string;
}

export interface GeneratedImage {
    base64: string;
    mimeType: string;
}

export interface AdCopy {
    headlines: string[];
    tagline: string;
    benefits: string[];
    offer: string;
    ctas: string[];
    trustElements: {
        shipping: string;
        returns: string;
        guarantee: string;
    };
}

export interface VisualDesign {
    background: string;
    colorPalette: {
        hex: string;
        name: string;
        usage: string;
    }[];
    wireframe: string;
}

export interface SocialMedia {
    post: string;
    story: string;
}

export interface ABTests {
    versionA: {
        headline: string;
        backgroundColorHex: string;
    };
    versionB: {
        headline: string;
        backgroundColorHex: string;
    };
}

export interface AdCreative {
    adCopy: AdCopy;
    visualDesign: VisualDesign;
    socialMedia: SocialMedia;
    abTests: ABTests;
    photoAngles: string[];
}