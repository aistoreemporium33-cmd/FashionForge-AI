
import { FashionStyle, MaterialType, MaterialFinish, BackgroundType, Resolution, PresentationMode, PatternType, LogoStyle, LogoTexture, EnhancementOption, FashionLanguage } from './types';
import { Shirt, Scissors, Layers, Palette, Sparkles, ShoppingBag, Tag, Languages } from 'lucide-react';

export const STYLES = Object.values(FashionStyle);
export const MATERIALS = Object.values(MaterialType);
export const MATERIAL_FINISHES = Object.values(MaterialFinish);
export const BACKGROUNDS = Object.values(BackgroundType);
export const RESOLUTIONS = Object.values(Resolution);
export const PRESENTATION_MODES = Object.values(PresentationMode);
export const PATTERN_TYPES = Object.values(PatternType);
export const LOGO_STYLES = Object.values(LogoStyle);
export const LOGO_TEXTURES = Object.values(LogoTexture);

export const FASHION_LANGUAGES: FashionLanguage[] = [
  'English',
  'German',
  'French',
  'Italian',
  'Japanese',
  'Spanish'
];

export const EMBELLISHMENTS = [
  "Complex Beaded Embroidery",
  "Laser-cut Geometric Patterns",
  "3D Printed Structural Accents",
  "Swarovski Crystal Paving",
  "Ostrich Feather Trims",
  "Distressed Edges",
  "Metallic Hardware & Chains",
  "Iridescent Sequins",
  "Hand-painted Motifs",
  "Cascading Ruffles",
  "Quilted Padding",
  "Transparent Vinyl Inserts"
];

export const ENHANCEMENT_OPTIONS: EnhancementOption[] = [
  {
    id: 'delicate-embroidery',
    label: 'Delicate Embroidery',
    description: 'Add intricate floral or geometric threadwork.',
    promptModifier: 'Enhance the garment with delicate, high-detail embroidery. Add fine threadwork patterns and micro-stitching details.'
  },
  {
    id: 'unique-seam-work',
    label: 'Unique Seam Work',
    description: 'Add decorative piping, exposed seams, or darts.',
    promptModifier: 'Introduce architectural seam work. Add decorative topstitching, contrast piping, and unique paneling construction.'
  },
  {
    id: 'hardware-accents',
    label: 'Hardware & Trims',
    description: 'Add metallic elements like chains, rings, or studs.',
    promptModifier: 'Add luxury hardware accents. Incorporate polished metallic rings, subtle chains, and high-fashion buckles.'
  },
  {
    id: 'textural-overlay',
    label: 'Textural 3D Accents',
    description: 'Add 3D printed elements or raised textures.',
    promptModifier: 'Incorporate 3D structural accents and raised fabric manipulations like smocking or laser-cut architectural layers.'
  }
];

export const NAV_ITEMS = [
  { id: 'studio', icon: Scissors },
  { id: 'patterns', icon: Layers },
  { id: 'brand', icon: Tag },
  { id: 'translator', icon: Languages },
  { id: 'gallery', icon: ShoppingBag },
];

export const INITIAL_PROMPTS = [
  "A flowing evening gown inspired by ocean waves",
  "Futuristic jacket with neon accents and structured shoulders",
  "Minimalist linen jumpsuit for summer resort wear",
  "Intricate floral embroidery pattern on velvet texture"
];

export const INITIAL_PATTERN_PROMPTS = [
  "Art deco geometric arches with metallic inlay",
  "Soft watercolor floral bouquet in pastel tones",
  "Bold 90s Memphis style abstract shapes",
  "Intricate baroque damask with raised velvet texture",
  "Cyberpunk circuit board schematic",
  "Tropical palm leaves on a dark night background"
];

export const TRANSLATIONS = {
  en: {
    nav: {
      studio: 'Design Studio',
      patterns: 'Fabric Lab',
      brand: 'Brand Identity',
      translator: 'AI Translator',
      gallery: 'Collection'
    },
    common: {
      generate: 'Generate',
      download: 'Download',
      share: 'Share',
      delete: 'Delete',
      inspireMe: 'Inspire Me',
      translate: 'AI Translate',
      suggestColors: 'Suggest Palette',
      primary: 'Primary',
      secondary: 'Secondary',
      accent: 'Accent',
      colorPalette: 'Color Palette',
      undo: 'Undo',
      redo: 'Redo',
      enhance: 'Enhance Detailing'
    },
    translator: {
      title: 'Artisan Translation Lab',
      subtitle: 'Convert fashion descriptions into high-precision technical text or luxury marketing copy.',
      sourceLabel: 'Original Text',
      sourcePlaceholder: 'Paste your fashion description here...',
      targetLabel: 'Target Language',
      optimizeLabel: 'Optimize for AI Prompting',
      optimizeDescription: 'Refine text for better AI image generation results.',
      translatedLabel: 'Refined Result',
      translatedPlaceholder: 'The refined translation will appear here...',
      copy: 'Copy to Clipboard',
      copied: 'Copied!',
      processing: 'Refining Text...'
    },
    studio: {
      title: 'Create Your Masterpiece',
      subtitle: 'Describe your vision or upload a sketch to let AI craft the details.',
      designFocus: 'Design Focus',
      focusGarment: 'Fashion Look',
      focusPattern: 'Textile Pattern',
      presentationMode: 'Presentation Mode',
      conceptLabel: 'Core Concept',
      patternConceptLabel: 'Pattern Concept',
      conceptPlaceholder: 'E.g., A floor-length evening gown with architectural draping...',
      patternPlaceholder: 'E.g., A seamless floral pattern with futuristic neon edges...',
      mannequinPlaceholder: 'Mannequin settings are auto-configured for a neutral base.',
      referenceImage: 'Reference Image (Optional)',
      uploadText: 'Upload sketch or photo',
      uploadSubtext: 'PNG, JPG up to 5MB',
      imageLoaded: 'Image loaded',
      styleAesthetics: 'Style Aesthetics',
      selectStyles: 'Select style variations...',
      blendStyles: 'Select multiple styles to create a unique fusion design.',
      material: 'Primary Material',
      finish: 'Material Finish',
      background: 'Background Atmosphere',
      detailsLabel: 'Fine Details & Embellishments',
      detailsPlaceholder: "Describe intricate elements (e.g., 'Swarovski crystal piping', 'Distressed denim edges')...",
      detailsHint: 'Specify textures, trims, hardware, or specific construction techniques.',
      resolution: 'Image Resolution',
      resolutionHint: 'Pro quality for final renders (Gemini Pro). Slower generation time.',
      generateMannequin: 'Generate Base Mannequin',
      redesign: 'Redesign from Image',
      generateConcept: 'Generate Concept',
      generatePattern: 'Generate Pattern'
    },
    fabric: {
      title: 'Fabric Lab',
      subtitle: 'Design seamless textile patterns for your garments. Customize the weave, pattern type, and color palette.',
      patternType: 'Pattern Type',
      texture: 'Material Texture',
      concept: 'Core Pattern Concept',
      conceptPlaceholder: 'E.g., Art deco geometric arches, overlapping circles...',
      description: 'Pattern Description',
      descriptionPlaceholder: 'Beschreibe den visuellen Fluss, wiederkehrende Elemente oder Abstände...',
      details: 'Specific Details & Motifs',
      detailsPlaceholder: 'E.g., Tiny metallic thread accents, distressed vintage look...',
      generate: 'Generate Texture',
      download: 'Download Swatch',
      waiting: 'Your swatch will appear here',
      tipsTitle: 'Pro Tips',
      tip1: 'Use "Seamless" in your prompt for tileable prints.',
      tip2: 'Try "Macro photography" in details for hyper-realistic threads.',
      tip3: 'Contrasting Primary and Secondary colors create bolder prints.'
    },
    brand: {
      title: 'Brand Identity',
      subtitle: 'Create a professional brand identity for your fashion line. Generate sophisticated logos, tags, and monograms.',
      name: 'Brand Name',
      tagline: 'Tagline / Established Date',
      style: 'Aesthetic Style',
      texture: 'Texture / Finish',
      icon: 'Icon Element',
      colors: 'Brand Colors',
      shuffle: 'Shuffle Palette',
      generate: 'Logo generieren',
      waiting: 'Your brand logo will appear here',
      download: 'Download Brand Asset',
      tipsTitle: 'Branding Tips',
      tip1: 'A great fashion logo is simple and scalable. It needs to look good on a huge billboard and a tiny clothing tag.'
    },
    gallery: {
      title: 'Your Collection',
      items: 'Items',
      empty: 'No designs yet. Visit the Studio to start creating.',
      goStudio: 'Go to Studio',
      latest: 'Latest Creation',
      render: 'Render',
      blueprint: 'Technical Flat',
      wireframe: 'Structure',
      generateBlueprint: 'Generate Technical Flat',
      generateWireframe: 'Generate Wireframe',
      enhancePrompt: 'Choose an enhancement to add intricate detailing'
    }
  },
  de: {
    nav: {
      studio: 'Design Studio',
      patterns: 'Stoff-Labor',
      brand: 'Markenidentität',
      translator: 'KI-Übersetzer',
      gallery: 'Kollektion'
    },
    common: {
      generate: 'Generieren',
      download: 'Herunterladen',
      share: 'Teilen',
      delete: 'Löschen',
      inspireMe: 'Inspirier mich',
      translate: 'KI-Übersetzung',
      suggestColors: 'Palette vorschlagen',
      primary: 'Primär',
      secondary: 'Sekundär',
      accent: 'Akzent',
      colorPalette: 'Farbpalette',
      undo: 'Rückgängig',
      redo: 'Wiederholen',
      enhance: 'Details Verfeinern'
    },
    translator: {
      title: 'Atelier Übersetzungs-Labor',
      subtitle: 'Konvertiere Modebeschreibungen in hochpräzisen technischen Text oder luxuriöse Marketingtexte.',
      sourceLabel: 'Originaltext',
      sourcePlaceholder: 'Füge deine Modebeschreibung hier ein...',
      targetLabel: 'Zielsprache',
      optimizeLabel: 'Für KI-Prompts optimieren',
      optimizeDescription: 'Verfeinert den Text für bessere Ergebnisse bei der KI-Bilderzeugung.',
      translatedLabel: 'Verfeinertes Ergebnis',
      translatedPlaceholder: 'Das verfeinerte Ergebnis wird hier erscheinen...',
      copy: 'In die Zwischenablage kopieren',
      copied: 'Kopiert!',
      processing: 'Text wird verfeinert...'
    },
    studio: {
      title: 'Erstelle dein Meisterwerk',
      subtitle: 'Beschreibe deine Vision oder lade eine Skizze hoch, damit die KI die Details ausarbeitet.',
      designFocus: 'Design-Fokus',
      focusGarment: 'Mode-Look',
      focusPattern: 'Textilmuster',
      presentationMode: 'Präsentationsmodus',
      conceptLabel: 'Kernkonzept',
      patternConceptLabel: 'Musterkonzept',
      conceptPlaceholder: 'Z.B. Ein bodenlanges Abendkleid mit architektonischer Drapierung...',
      patternPlaceholder: 'Z.B. Ein nahtloses Blumenmuster mit futuristischen Neonkanten...',
      mannequinPlaceholder: 'Mannequin-Einstellungen sind für eine neutrale Basis vorkonfiguriert.',
      referenceImage: 'Referenzbild (Optional)',
      uploadText: 'Skizze oder Foto hochladen',
      uploadSubtext: 'PNG, JPG bis 5MB',
      imageLoaded: 'Bild geladen',
      styleAesthetics: 'Stil-Ästhetik',
      selectStyles: 'Stilvariationen wählen...',
      blendStyles: 'Wähle mehrere Stile, um ein einzigartiges Fusion-Design zu erstellen.',
      material: 'Hauptmaterial',
      finish: 'Material-Finish',
      background: 'Hintergrund-Atmosphäre',
      detailsLabel: 'Feine Details & Verzierungen',
      detailsPlaceholder: "Beschreibe komplexe Elemente (z.B. 'Swarovski-Kristallpaspelierung')...",
      detailsHint: 'Spezifiziere Texturen, Borten, Hardware oder Konstruktionstechniken.',
      resolution: 'Bildauflösung',
      resolutionHint: 'Pro-Qualität für finale Renderings. Langsamere Generierung.',
      generateMannequin: 'Basis-Mannequin generieren',
      redesign: 'Neugestaltung aus Bild',
      generateConcept: 'Konzept generieren',
      generatePattern: 'Muster generieren'
    },
    fabric: {
      title: 'Stoff-Labor',
      subtitle: 'Entwerfe nahtlose Textilmuster für deine Kleidung. Passe Webart, Mustertyp und Farbpalette an.',
      patternType: 'Mustertyp',
      texture: 'Materialtextur',
      concept: 'Kernmuster-Konzept',
      conceptPlaceholder: 'Z.B. Art-Deco geometrische Bögen, überlappende Kreise...',
      description: 'Musterbeschreibung',
      descriptionPlaceholder: 'Beschreibe den visuellen Fluss, wiederkehrende Elemente oder Abstände...',
      details: 'Spezifische Details & Motive',
      detailsPlaceholder: 'Z.B. Winzige Metallfaden-Akzente, abgenutzter Vintage-Look...',
      generate: 'Textur generieren',
      download: 'Muster herunterladen',
      waiting: 'Dein Muster wird hier erscheinen',
      tipsTitle: 'Profi-Tipps',
      tip1: 'Verwende "Nahtlos" in deinem Prompt für kachelbare Drucke.',
      tip2: 'Versuche "Makrofotografie" in Details für hyperrealistische Fäden.',
      tip3: 'Kontrastierende Primär- und Sekundärfarben erzeugen kräftigere Drucke.'
    },
    brand: {
      title: 'Markenidentität',
      subtitle: 'Erstelle eine professionelle Markenidentität. Generiere anspruchsvolle Logos, Etiketten und Monogramme.',
      name: 'Markenname',
      tagline: 'Slogan / Gründungsdatum',
      style: 'Ästhetischer Stil',
      texture: 'Textur / Finish',
      icon: 'Icon-Element',
      colors: 'Markenfarben',
      shuffle: 'Palette mischen',
      generate: 'Logo generieren',
      waiting: 'Dein Markenlogo wird hier erscheinen',
      download: 'Marken-Asset herunterladen',
      tipsTitle: 'Branding-Tipps',
      tip1: 'Ein tolles Modelogo ist einfach und skalierbar. Es muss auf einem riesigen Plakat und einem winzigen Etikett gut aussehen.'
    },
    gallery: {
      title: 'Deine Kollektion',
      items: 'Artikel',
      empty: 'Noch keine Designs. Besuche das Studio, um zu beginnen.',
      goStudio: 'Zum Studio gehen',
      latest: 'Neueste Kreation',
      render: 'Render',
      blueprint: 'Technische Skizze',
      wireframe: 'Struktur',
      generateBlueprint: 'Technische Skizze generieren',
      generateWireframe: 'Drahtgitter generieren',
      enhancePrompt: 'Wähle eine Verfeinerung, um komplexe Details hinzuzufügen'
    }
  }
};
