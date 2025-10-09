// Client-side outfit catalog with image assets
import elfOutfit1 from "@assets/C3-N-BLACK-O1_1759982387396.png";
import elfOutfit2 from "@assets/C3-N-BLACK-O2_1759982387396.png";
import elfOutfit3 from "@assets/C3-N-BLACK-O3_1759982387396.png";
import { OUTFIT_CATALOG as BASE_OUTFIT_CATALOG, type OutfitMetadata } from "@shared/outfits";

// Extended outfit metadata with image assets
export interface OutfitWithImage extends OutfitMetadata {
  image?: string;
}

// Client-side outfit catalog with images
export const OUTFIT_CATALOG: Record<string, OutfitWithImage> = {
  ...BASE_OUTFIT_CATALOG,
  // Add image assets to starter outfits
  default1: {
    ...BASE_OUTFIT_CATALOG.default1,
    image: elfOutfit1,
  },
  default2: {
    ...BASE_OUTFIT_CATALOG.default2,
    image: elfOutfit2,
  },
  default3: {
    ...BASE_OUTFIT_CATALOG.default3,
    image: elfOutfit3,
  },
};

// Helper to get elf image by outfit ID
export function getElfImage(outfitId: string): string | undefined {
  return OUTFIT_CATALOG[outfitId]?.image;
}

// Get outfit metadata
export function getOutfit(outfitId: string): OutfitWithImage | undefined {
  return OUTFIT_CATALOG[outfitId];
}

// Get starter outfits for character creation
export function getStarterOutfits(): OutfitWithImage[] {
  return [
    OUTFIT_CATALOG.default1,
    OUTFIT_CATALOG.default2,
    OUTFIT_CATALOG.default3,
  ];
}
