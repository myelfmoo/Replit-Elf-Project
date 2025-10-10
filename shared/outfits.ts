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

  // New Premium Outfits (Layer-based)
  'elf_vest_ornate': {
    id: 'elf_vest_ornate',
    name: 'Ornate Elf Vest',
    description: 'A beautiful green vest with golden swirl patterns',
    emoji: '👔',
    color: 'bg-emerald-500',
    gradient: 'from-emerald-400 to-green-500',
    locked: true,
    source: 'premium',
  },
  'elf_tunic_diamond': {
    id: 'elf_tunic_diamond',
    name: 'Diamond Elf Tunic',
    description: 'Green tunic with diamond patterns and gold collar',
    emoji: '👕',
    color: 'bg-green-600',
    gradient: 'from-green-500 to-emerald-600',
    locked: true,
    source: 'premium',
  },
  'elf_tunic_swirls': {
    id: 'elf_tunic_swirls',
    name: 'Swirl Elf Tunic',
    description: 'Green tunic with decorative swirls and ornate collar',
    emoji: '👕',
    color: 'bg-teal-500',
    gradient: 'from-teal-400 to-green-500',
    locked: true,
    source: 'premium',
  },
  'elf_hat_classic': {
    id: 'elf_hat_classic',
    name: 'Classic Elf Hat',
    description: 'Classic elf hat with fluffy white trim',
    emoji: '🎩',
    color: 'bg-green-500',
    gradient: 'from-green-400 to-emerald-500',
    locked: true,
    source: 'premium',
  },
  'elf_tunic_collar': {
    id: 'elf_tunic_collar',
    name: 'Ornate Collar Tunic',
    description: 'Green tunic with ornate collar and swirl patterns',
    emoji: '👕',
    color: 'bg-lime-600',
    gradient: 'from-lime-500 to-green-600',
    locked: true,
    source: 'premium',
  },
  'elf_hat_leaf': {
    id: 'elf_hat_leaf',
    name: 'Leaf Elf Hat',
    description: 'Green elf hat with yellow band and leaf decoration',
    emoji: '🎩',
    color: 'bg-green-600',
    gradient: 'from-yellow-500 to-green-600',
    locked: true,
    source: 'premium',
  },
  'elf_hat_swirl': {
    id: 'elf_hat_swirl',
    name: 'Swirl Elf Hat',
    description: 'Green elf hat with swirl tip and leaf decoration',
    emoji: '🎩',
    color: 'bg-emerald-600',
    gradient: 'from-emerald-500 to-green-700',
    locked: true,
    source: 'premium',
  },
  'elf_coat_ceremonial': {
    id: 'elf_coat_ceremonial',
    name: 'Ceremonial Coat',
    description: 'Ceremonial green coat with ornate gold details',
    emoji: '🧥',
    color: 'bg-green-700',
    gradient: 'from-green-600 to-emerald-700',
    locked: true,
    source: 'premium',
  },

  // New Destination Outfits (Layer-based)
  'elf_hat_fur': {
    id: 'elf_hat_fur',
    name: 'Fur Hat',
    description: 'Russian-style fur hat with star emblem',
    emoji: '🎩',
    color: 'bg-slate-700',
    gradient: 'from-slate-600 to-gray-800',
    locked: true,
    source: 'destination',
  },
  'mexico_poncho_decorative': {
    id: 'mexico_poncho_decorative',
    name: 'Decorative Poncho',
    description: 'Green poncho with decorative gold patterns',
    emoji: '🌮',
    color: 'bg-lime-500',
    gradient: 'from-lime-400 to-green-500',
    locked: true,
    source: 'destination',
  },
  'mexico_sombrero_poncho': {
    id: 'mexico_sombrero_poncho',
    name: 'Sombrero & Poncho',
    description: 'Traditional sombrero and green poncho set',
    emoji: '🌮',
    color: 'bg-amber-600',
    gradient: 'from-amber-500 to-green-600',
    locked: true,
    source: 'destination',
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
