
export interface GeneratedDesign {
  id: string;
  imageUrl: string;
  blueprintUrl?: string;
  wireframeUrl?: string;
  prompt: string;
  timestamp: number;
  styles: FashionStyle[];
  category: 'garment' | 'pattern' | 'sketch' | 'logo';
  parentDesignId?: string; // For iterative enhancements
}

export type AppLanguage = 'en' | 'de';

export type FashionLanguage = 'English' | 'German' | 'French' | 'Italian' | 'Japanese' | 'Spanish';

export interface TranslatorConfig {
  sourceText: string;
  targetLanguage: FashionLanguage;
  optimizeForAI: boolean;
}

export enum FashionStyle {
  AVANT_GARDE = 'Avant-Garde',
  MINIMALIST = 'Minimalist',
  STREETWEAR = 'Streetwear',
  HAUTE_COUTURE = 'Haute Couture',
  VINTAGE = 'Vintage',
  BOHEMIAN = 'Bohemian',
  CYBERPUNK = 'Cyberpunk',
  BUSINESS_CHIC = 'Business Chic',
  GRUNGE = 'Grunge',
  PREPPY = 'Preppy',
  ROMANTIC = 'Romantic',
  ART_DECO = 'Art Deco',
  SPORTY_CHIC = 'Sporty Chic',
  GOTHIC = 'Gothic',
  Y2K = 'Y2K'
}

export enum MaterialType {
  SILK = 'Silk',
  DENIM = 'Denim',
  LEATHER = 'Leather',
  VELVET = 'Velvet',
  CHIFFON = 'Chiffon',
  KNITWEAR = 'Knitwear',
  LACE = 'Lace',
  SYNTHETIC = 'Holographic Synthetic'
}

export enum MaterialFinish {
  MATTE = 'Matte',
  GLOSSY = 'Glossy',
  SHEER = 'Sheer',
  TEXTURED = 'Textured',
  METALLIC = 'Metallic',
  IRIDESCENT = 'Iridescent'
}

export enum BackgroundType {
  STUDIO_WHITE = 'Studio White',
  GRADIENT_FADE = 'Gradient Fade',
  ABSTRACT_GEOMETRIC = 'Abstract Geometric',
  OUTDOOR_SCENE = 'Outdoor Scene',
  URBAN_STREET = 'Urban Street',
  LUXURY_INTERIOR = 'Luxury Interior',
  FASHION_RUNWAY = 'Fashion Runway',
  RED_CARPET = 'Red Carpet',
  NEON_CITY = 'Neon City',
  DESERT_LANDSCAPE = 'Desert Landscape'
}

export enum Resolution {
  STANDARD = '1K',
  HIGH = '2K',
  ULTRA = '4K'
}

export enum PresentationMode {
  LIVE_MODEL = 'Live Model',
  MANNEQUIN_BASE = 'Mannequin Base'
}

export enum DesignMode {
  GARMENT = 'Garment',
  PATTERN = 'Textile Pattern'
}

export enum PatternType {
  GEOMETRIC = 'Geometric',
  FLORAL = 'Floral',
  ABSTRACT = 'Abstract',
  DAMASK = 'Damask',
  PLAID = 'Plaid',
  STRIPED = 'Striped',
  ANIMAL = 'Animal Print',
  ETHNIC = 'Ethnic / Tribal',
  PAISLEY = 'Paisley',
  NOVELTY = 'Novelty / Conversational'
}

export enum LogoStyle {
  MINIMALIST = 'Minimalist',
  LUXURY_SERIF = 'Luxury Serif',
  MODERN_SANS = 'Modern Sans',
  HANDWRITTEN_SIGNATURE = 'Handwritten Signature',
  AVANT_GARDE_ABSTRACT = 'Avant-Garde Abstract',
  VINTAGE_EMBLEM = 'Vintage Emblem'
}

export enum LogoTexture {
  FLAT_VECTOR = 'Flat Vector',
  SUBTLE_GRAIN = 'Subtle Grain',
  METALLIC_SHEEN = 'Metallic Sheen',
  EMBOSSED = 'Embossed',
  WATERCOLOR = 'Watercolor',
  NEON_GLOW = 'Neon Glow'
}

export interface EnhancementOption {
  id: string;
  label: string;
  description: string;
  promptModifier: string;
}

export interface GenerationConfig {
  prompt: string;
  styles: FashionStyle[];
  material: MaterialType;
  materialFinish: MaterialFinish;
  background: BackgroundType;
  details: string;
  primaryColor: string;
  primaryColorGradient: boolean;
  secondaryColor: string;
  accentColor: string;
  baseImage?: string; // Base64 string of the uploaded image
  resolution: Resolution;
  presentationMode: PresentationMode;
  designMode: DesignMode;
}

export interface FabricConfig {
  prompt: string;
  description: string;
  patternType: PatternType;
  material: MaterialType;
  primaryColor: string;
  secondaryColor: string;
  details: string;
}

export interface BrandConfig {
  name: string;
  tagline: string;
  style: LogoStyle;
  texture: LogoTexture;
  iconElement: string;
  primaryColor: string;
  secondaryColor: string;
}
