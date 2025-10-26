// Client-side outfit catalog with image assets
import elfOutfit1 from "@assets/C3-N-BLACK-O1_1759982387396.png";
import elfOutfit2 from "@assets/C3-N-BLACK-O2_1759982387396.png";
import elfOutfit3 from "@assets/C3-N-BLACK-O3_1759982387396.png";

// Import outfit layer images
import elfVestOrnateLayer from "@/assets/outfit-layers/elf-vest-ornate.png";
import elfTunicDiamondLayer from "@/assets/outfit-layers/elf-tunic-diamond.png";
import elfTunicSwirlsLayer from "@/assets/outfit-layers/elf-tunic-swirls.png";
import elfHatClassicLayer from "@/assets/outfit-layers/elf-hat-classic.png";
import elfTunicCollarLayer from "@/assets/outfit-layers/elf-tunic-collar.png";
import elfHatLeafLayer from "@/assets/outfit-layers/elf-hat-leaf.png";
import elfHatSwirlLayer from "@/assets/outfit-layers/elf-hat-swirl.png";
import elfHatFurLayer from "@/assets/outfit-layers/elf-hat-fur.png";
import mexicoPonchoDecorativeLayer from "@/assets/outfit-layers/mexico-poncho-decorative.png";
import mexicoSombreroPonchoLayer from "@/assets/outfit-layers/mexico-sombrero-poncho.png";
import elfCoatCeremonialLayer from "@/assets/outfit-layers/elf-coat-ceremonial.png";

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
  
  // Ensure destination outfits are included (they're in BASE_OUTFIT_CATALOG but need explicit inclusion)
  dubai_traditional: {
    ...BASE_OUTFIT_CATALOG.dubai_traditional,
    // Image will be dynamically generated or use placeholder
  },
  paris_beret: {
    ...BASE_OUTFIT_CATALOG.paris_beret,
    // Image will be dynamically generated or use placeholder
  },

  // Extend new outfit entries with layer images
  elf_vest_ornate: {
    ...BASE_OUTFIT_CATALOG.elf_vest_ornate,
    layerImage: elfVestOrnateLayer,
  },
  elf_tunic_diamond: {
    ...BASE_OUTFIT_CATALOG.elf_tunic_diamond,
    layerImage: elfTunicDiamondLayer,
  },
  elf_tunic_swirls: {
    ...BASE_OUTFIT_CATALOG.elf_tunic_swirls,
    layerImage: elfTunicSwirlsLayer,
  },
  elf_hat_classic: {
    ...BASE_OUTFIT_CATALOG.elf_hat_classic,
    layerImage: elfHatClassicLayer,
  },
  elf_tunic_collar: {
    ...BASE_OUTFIT_CATALOG.elf_tunic_collar,
    layerImage: elfTunicCollarLayer,
  },
  elf_hat_leaf: {
    ...BASE_OUTFIT_CATALOG.elf_hat_leaf,
    layerImage: elfHatLeafLayer,
  },
  elf_hat_swirl: {
    ...BASE_OUTFIT_CATALOG.elf_hat_swirl,
    layerImage: elfHatSwirlLayer,
  },
  elf_hat_fur: {
    ...BASE_OUTFIT_CATALOG.elf_hat_fur,
    layerImage: elfHatFurLayer,
  },
  mexico_poncho_decorative: {
    ...BASE_OUTFIT_CATALOG.mexico_poncho_decorative,
    layerImage: mexicoPonchoDecorativeLayer,
  },
  mexico_sombrero_poncho: {
    ...BASE_OUTFIT_CATALOG.mexico_sombrero_poncho,
    layerImage: mexicoSombreroPonchoLayer,
  },
  elf_coat_ceremonial: {
    ...BASE_OUTFIT_CATALOG.elf_coat_ceremonial,
    layerImage: elfCoatCeremonialLayer,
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
