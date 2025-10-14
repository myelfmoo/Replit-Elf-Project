// Web-adapted animation configuration system
// Uses dynamic ES module imports for lazy loading animation JSON files

export type AnimationType = 'pose' | 'shrug' | 'thumbsUp' | 'thumbsDown' | 'flyingUp' | 'flyingSide' | 'touchdown';
export type SkinTone = '#F7D0B1' | '#E9B58F' | '#D19F7C' | '#BB7751' | '#A65F2C' | '#3B1F1B';
export type HairColor = 'blonde' | 'brown' | 'black';
export type HairStyle = 1 | 2 | 3 | 4 | 5 | 6;
export type OutfitNumber = 1 | 2 | 3;
export type GenderNumber = 1 | 2 | 3;

export interface AnimationLayer {
  id: number;
  json: any;
  zIndex: number;
  colorIndex?: number;
}

export interface AnimationLayerConfig {
  layers: AnimationLayer[];
}

// Skin tone mapping to hex without # for file paths
const skinToneToHex: Record<SkinTone, string> = {
  '#F7D0B1': 'F7D0B1',
  '#E9B58F': 'E9B58F',
  '#D19F7C': 'D19F7C',
  '#BB7751': 'BB7751',
  '#A65F2C': 'A65F2C',
  '#3B1F1B': '3B1F1B',
};

// Hair color to index mapping (for colorIndex in layers)
const hairColorToIndex: Record<HairColor, number> = {
  'blonde': 1,
  'brown': 2,
  'black': 3,
};

// Hair color to file suffix mapping
const hairColorToFileSuffix: Record<HairColor, string> = {
  'blonde': '1',
  'brown': '2',
  'black': '3',
};

// Convert animation type to directory name
const animationTypeToDir: Record<AnimationType, string> = {
  'pose': 'pose',
  'shrug': 'shrug',
  'thumbsUp': 'thumbsUp',
  'thumbsDown': 'thumbsDown',
  'flyingUp': 'flyingUp',
  'flyingSide': 'flyingSide',
  'touchdown': 'touchdown',
};

/**
 * Helper function to create dynamic import path for animation JSON
 */
function getAnimationPath(animationType: AnimationType, fileName: string): string {
  const dir = animationTypeToDir[animationType];
  return `/client/src/assets/animations/${dir}/${fileName}.json`;
}

/**
 * Load base body animations for a specific skin tone
 */
async function loadBaseBodyLayers(animationType: AnimationType, skinTone: SkinTone): Promise<AnimationLayer[]> {
  try {
    const hex = skinToneToHex[skinTone];
    const dir = animationTypeToDir[animationType];
    
    const [makeup, ears, mouth, baseBody] = await Promise.all([
      import(`../client/src/assets/animations/${dir}/elfie_makeup_${hex}.json`),
      import(`../client/src/assets/animations/${dir}/elfie_ears_${hex}.json`),
      import(`../client/src/assets/animations/${dir}/elfie_mouth_${hex}.json`),
      import(`../client/src/assets/animations/${dir}/elfie_body_${hex}.json`),
    ]);

    return [
      { id: 0, json: makeup.default, zIndex: 2 },
      { id: 1, json: ears.default, zIndex: 1 },
      { id: 2, json: mouth.default, zIndex: 2 },
      { id: 3, json: baseBody.default, zIndex: 1 },
    ];
  } catch (error) {
    throw new Error(`Failed to load base body layers for ${animationType} with skin tone ${skinTone}: ${error}`);
  }
}

/**
 * Load hair animations for a specific style and color
 */
async function loadHairLayers(
  animationType: AnimationType,
  hairStyle: HairStyle,
  hairColor: HairColor
): Promise<AnimationLayer[]> {
  try {
    const dir = animationTypeToDir[animationType];
    const colorSuffix = hairColorToFileSuffix[hairColor];
    const colorIndex = hairColorToIndex[hairColor];
    
    const [hair, bangs] = await Promise.all([
      import(`../client/src/assets/animations/${dir}/elfie_hair_${hairStyle}_${colorSuffix}.json`),
      import(`../client/src/assets/animations/${dir}/elfie_bangs_${hairStyle}_${colorSuffix}.json`),
    ]);

    return [
      { id: 0, json: hair.default, zIndex: 0, colorIndex },
      { id: 1, json: bangs.default, zIndex: 3, colorIndex },
    ];
  } catch (error) {
    throw new Error(`Failed to load hair layers for ${animationType} style ${hairStyle} color ${hairColor}: ${error}`);
  }
}

/**
 * Load outfit animations
 */
async function loadOutfitLayers(animationType: AnimationType, outfit: OutfitNumber): Promise<AnimationLayer[]> {
  try {
    const dir = animationTypeToDir[animationType];
    
    const [bottom, shoes, tops, hat] = await Promise.all([
      import(`../client/src/assets/animations/${dir}/elfie_bottom_${outfit}.json`),
      import(`../client/src/assets/animations/${dir}/elfie_shoes_${outfit}.json`),
      import(`../client/src/assets/animations/${dir}/elfie_tops_${outfit}.json`),
      import(`../client/src/assets/animations/${dir}/elfie_hat_${outfit}.json`),
    ]);

    const layers: AnimationLayer[] = [
      { id: 0, json: bottom.default, zIndex: 3 },
      { id: 1, json: shoes.default, zIndex: 2 },
      { id: 2, json: tops.default, zIndex: 3 },
      { id: 3, json: hat.default, zIndex: 3 },
    ];

    // Special case: flyingUp outfit1 has two hat files
    if (animationType === 'flyingUp' && outfit === 1) {
      try {
        const hat2 = await import(`../client/src/assets/animations/${dir}/elfie_hat_1_2.json`);
        layers.push({ id: 4, json: hat2.default, zIndex: 2 });
      } catch (e) {
        // If hat_1_2 doesn't exist, just use the regular hat
      }
    }

    return layers;
  } catch (error) {
    throw new Error(`Failed to load outfit layers for ${animationType} outfit ${outfit}: ${error}`);
  }
}

/**
 * Load gender-specific animations (eyebrows and eyes)
 */
async function loadGenderLayers(
  animationType: AnimationType,
  gender: GenderNumber,
  hairColor: HairColor
): Promise<AnimationLayer[]> {
  try {
    const dir = animationTypeToDir[animationType];
    const colorSuffix = hairColorToFileSuffix[hairColor];
    const colorIndex = hairColorToIndex[hairColor];
    
    // Gender determines eyebrow style and whether eyes have lashes
    const eyebrowStyle = gender === 1 ? '4' : gender === 2 ? '2' : '1';
    const eyeFile = gender === 1 ? 'elfie_eyes_2' : 'elfie_eyes_1'; // 2 = no lash, 1 = with lash
    
    const [eyebrows, eyes] = await Promise.all([
      import(`../client/src/assets/animations/${dir}/elfie_eyebrows_${eyebrowStyle}_${colorSuffix}.json`),
      import(`../client/src/assets/animations/${dir}/${eyeFile}.json`),
    ]);

    return [
      { id: 0, json: eyebrows.default, zIndex: 2, colorIndex },
      { id: 1, json: eyes.default, zIndex: 2 },
    ];
  } catch (error) {
    throw new Error(`Failed to load gender layers for ${animationType} gender ${gender} hairColor ${hairColor}: ${error}`);
  }
}

/**
 * Main function to get all animation layers for a character configuration
 * @param animationType - Type of animation (pose, shrug, etc.)
 * @param skinTone - Skin tone hex color
 * @param hairStyle - Hair style number (1-6)
 * @param hairColor - Hair color (blonde, brown, black)
 * @param outfit - Outfit number (1-3)
 * @param gender - Gender number (1-3, determines eyebrow/eye style)
 * @returns Promise resolving to all animation layers with zIndex for proper rendering
 */
export async function getAnimationLayers(
  animationType: AnimationType,
  skinTone: SkinTone,
  hairStyle: HairStyle,
  hairColor: HairColor,
  outfit: OutfitNumber,
  gender: GenderNumber
): Promise<AnimationLayer[]> {
  const [baseBodyLayers, hairLayers, outfitLayers, genderLayers] = await Promise.all([
    loadBaseBodyLayers(animationType, skinTone),
    loadHairLayers(animationType, hairStyle, hairColor),
    loadOutfitLayers(animationType, outfit),
    loadGenderLayers(animationType, gender, hairColor),
  ]);

  // Combine all layers
  const allLayers = [
    ...baseBodyLayers,
    ...hairLayers,
    ...outfitLayers,
    ...genderLayers,
  ];

  // Sort by zIndex to ensure proper rendering order
  return allLayers.sort((a, b) => a.zIndex - b.zIndex);
}

/**
 * Helper function to get hair color from hair style ID (from hairOptions in customization-data)
 * Hair options: 0-2 = long (blonde, brown, black), 3-5 = medium, 6-8 = short
 */
export function getHairDetailsFromId(hairId: number): { style: HairStyle; color: HairColor } {
  const hairMap: Record<number, { style: HairStyle; color: HairColor }> = {
    0: { style: 3, color: 'blonde' }, // long_blonde -> hair3
    1: { style: 3, color: 'brown' },  // long_brown -> hair3
    2: { style: 3, color: 'black' },  // long_black -> hair3
    3: { style: 2, color: 'blonde' }, // medium_blonde -> hair2
    4: { style: 2, color: 'brown' },  // medium_brown -> hair2
    5: { style: 2, color: 'black' },  // medium_black -> hair2
    6: { style: 1, color: 'blonde' }, // short_blonde -> hair1
    7: { style: 1, color: 'brown' },  // short_brown -> hair1
    8: { style: 1, color: 'black' },  // short_black -> hair1
  };
  
  return hairMap[hairId] || { style: 1, color: 'blonde' };
}

/**
 * Helper function to convert gender value to gender number for animations
 */
export function getGenderNumber(genderValue: 'male' | 'female' | 'neutral'): GenderNumber {
  const genderMap: Record<string, GenderNumber> = {
    'neutral': 1, // Short - eyebrow4, no lash
    'female': 2,  // Medium - eyebrow2, with lash
    'male': 3,    // Long - eyebrow1, with lash
  };
  
  return genderMap[genderValue] || 1;
}

/**
 * Convenience function using customization data types
 */
export async function getAnimationLayersFromCustomization(
  animationType: AnimationType,
  skinTone: SkinTone,
  hairId: number,
  outfitId: number,
  genderValue: 'male' | 'female' | 'neutral'
): Promise<AnimationLayer[]> {
  const { style: hairStyle, color: hairColor } = getHairDetailsFromId(hairId);
  const genderNumber = getGenderNumber(genderValue);
  const outfitNumber = (outfitId + 1) as OutfitNumber; // Convert 0-2 to 1-3
  
  return getAnimationLayers(
    animationType,
    skinTone,
    hairStyle,
    hairColor,
    outfitNumber,
    genderNumber
  );
}
