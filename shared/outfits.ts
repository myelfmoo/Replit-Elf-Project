// Centralized outfit metadata for the application
// This ensures consistency between Character Creation and Inventory displays

export interface OutfitMetadata {
  id: string;
  name: string;
  description: string;
  image?: string; // Legacy: Full elf image (for backward compatibility)
  layerImage?: string; // New: Just the outfit layer (transparent PNG)
  emoji: string;
  color: string;
  gradient: string;
  locked?: boolean;
  source?: 'default' | 'destination' | 'premium';
}

// Outfit catalog with all available outfits
export const OUTFIT_CATALOG: Record<string, OutfitMetadata> = {
  // Starter Outfits (available to all users)
  'default1': {
    id: 'default1',
    name: 'Classic Elf Dress',
    description: 'Traditional festive colors',
    emoji: '🎄',
    color: 'bg-red-500',
    gradient: 'from-red-500 to-green-500',
    source: 'default',
  },
  'default2': {
    id: 'default2',
    name: 'Striped Sweater',
    description: 'Cool winter vibes',
    emoji: '❄️',
    color: 'bg-blue-500',
    gradient: 'from-blue-500 to-cyan-400',
    source: 'default',
  },
  'default3': {
    id: 'default3',
    name: 'Red Hat Special',
    description: 'Mystical and enchanting',
    emoji: '✨',
    color: 'bg-purple-500',
    gradient: 'from-purple-500 to-pink-500',
    source: 'default',
  },

  // Destination Outfits (unlocked by completing quests)
  'dubai_traditional': {
    id: 'dubai_traditional',
    name: 'Traditional UAE',
    description: 'Unlock by visiting Dubai',
    emoji: '👘',
    color: 'bg-amber-500',
    gradient: 'from-amber-500 to-orange-500',
    locked: true,
    source: 'destination',
  },
  'paris_beret': {
    id: 'paris_beret',
    name: 'Parisian Style',
    description: 'Unlock by visiting Paris',
    emoji: '🎨',
    color: 'bg-rose-500',
    gradient: 'from-rose-500 to-pink-500',
    locked: true,
    source: 'destination',
  },
  'tokyo_kimono': {
    id: 'tokyo_kimono',
    name: 'Japanese Kimono',
    description: 'Unlock by visiting Tokyo',
    emoji: '🎎',
    color: 'bg-fuchsia-500',
    gradient: 'from-fuchsia-500 to-purple-500',
    locked: true,
    source: 'destination',
  },

  // Premium Outfits (purchasable from store)
  'premium1': {
    id: 'premium1',
    name: 'Galaxy Explorer',
    description: 'Explore the cosmos in style',
    emoji: '🌌',
    color: 'bg-indigo-500',
    gradient: 'from-indigo-500 to-purple-500',
    locked: true,
    source: 'premium',
  },
  'premium2': {
    id: 'premium2',
    name: 'Ocean Diver',
    description: 'Dive into adventure',
    emoji: '🌊',
    color: 'bg-cyan-500',
    gradient: 'from-cyan-500 to-blue-500',
    locked: true,
    source: 'premium',
  },
  'premium3': {
    id: 'premium3',
    name: 'Mountain Climber',
    description: 'Reach new heights',
    emoji: '⛰️',
    color: 'bg-emerald-500',
    gradient: 'from-emerald-500 to-green-500',
    locked: true,
    source: 'premium',
  },
  'premium4': {
    id: 'premium4',
    name: 'Space Suit',
    description: 'Ready for liftoff',
    emoji: '🚀',
    color: 'bg-violet-500',
    gradient: 'from-violet-500 to-purple-500',
    locked: true,
    source: 'premium',
  },
};

// Helper function to get outfit by ID
export function getOutfit(outfitId: string): OutfitMetadata | undefined {
  return OUTFIT_CATALOG[outfitId];
}

// Get all starter outfits
export function getStarterOutfits(): OutfitMetadata[] {
  return Object.values(OUTFIT_CATALOG).filter(outfit => outfit.source === 'default');
}

// Get all destination outfits
export function getDestinationOutfits(): OutfitMetadata[] {
  return Object.values(OUTFIT_CATALOG).filter(outfit => outfit.source === 'destination');
}

// Get all premium outfits
export function getPremiumOutfits(): OutfitMetadata[] {
  return Object.values(OUTFIT_CATALOG).filter(outfit => outfit.source === 'premium');
}

// Get all outfits as array
export function getAllOutfits(): OutfitMetadata[] {
  return Object.values(OUTFIT_CATALOG);
}
