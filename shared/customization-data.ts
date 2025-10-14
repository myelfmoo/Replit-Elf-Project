// Character customization data ported from mobile app
// This provides consistent UUID tracking across platforms

export interface SkinColorOption {
  id: number;
  uuid: string;
  color: string;
  tone: 'tone1' | 'tone2' | 'tone3' | 'tone4' | 'tone5' | 'tone6';
}

export interface GenderOption {
  id: number;
  uuid: string;
  value: 'male' | 'female' | 'neutral';
  label: string;
}

export interface OutfitOption {
  id: number;
  uuid: string;
  name: string;
  displayName: string;
}

// Skin color data with mobile app UUIDs
export const skinColorOptions: SkinColorOption[] = [
  { id: 0, uuid: "a72f6c98-4d8b-4f7e-b672-65c728f6e312", color: "#F7D0B1", tone: "tone1" },
  { id: 1, uuid: "c72b5a98-3f8b-5d7c-a672-84c928e6d782", color: "#E9B58F", tone: "tone2" },
  { id: 2, uuid: "f64b48a2-3d7a-5d7c-c672-95b938e7f642", color: "#D19F7C", tone: "tone3" },
  { id: 3, uuid: "b57c47b2-3c7b-4f7e-d672-72c728e4b903", color: "#BB7751", tone: "tone4" },
  { id: 4, uuid: "a47c48b2-4d7b-3f7e-a762-61c728f5a921", color: "#A65F2C", tone: "tone5" },
  { id: 5, uuid: "c47d48f2-3d7b-4f8e-c672-92b729f8e312", color: "#3B1F1B", tone: "tone6" },
];

// Gender options with mobile app UUIDs
export const genderOptions: GenderOption[] = [
  { id: 0, uuid: "e5834f3c-3d8e-5d7c-d672-71c928f9d612", value: "neutral", label: "Short" },
  { id: 1, uuid: "f5834c3b-4d7b-5f8e-d672-71c928e5d621", value: "female", label: "Medium" },
  { id: 2, uuid: "a5723d2b-3d8b-5f7e-b672-72c928f6d832", value: "male", label: "Long" },
];

// Outfit options with mobile app UUIDs
export const outfitOptions: OutfitOption[] = [
  { id: 0, uuid: "a5734e3d-4d8b-5d7c-c762-61c928e7f542", name: "default1", displayName: "Green Elf Outfit" },
  { id: 1, uuid: "b5824d2c-3d8b-4f7e-a762-95c938e4d801", name: "default2", displayName: "Outfit 2" },
  { id: 2, uuid: "c5834f3c-3d8e-5d7c-d672-72c928f7d621", name: "default3", displayName: "Outfit 3" },
];

// Hair options from mobile app (for future expansion)
export const hairOptions = [
  { id: 0, uuid: "9d740398-23cb-470a-a459-1fc71a602222", style: "long_blonde" },
  { id: 1, uuid: "1e1b3998-45cb-470a-a459-3cc71a602111", style: "long_brown" },
  { id: 2, uuid: "7e6b48a3-123a-4bca-b57c-4568efc1e200", style: "long_black" },
  { id: 3, uuid: "2a7c2394-b38d-4cf7-b37a-52d6c8e90234", style: "medium_blonde" },
  { id: 4, uuid: "e548f9f1-b47e-48c4-a8db-5e72a123e674", style: "medium_brown" },
  { id: 5, uuid: "af938d9c-428d-4f72-b82a-6573e927c411", style: "medium_black" },
  { id: 6, uuid: "3745efc2-492c-42f7-834c-65b79248c3ed", style: "short_blonde" },
  { id: 7, uuid: "e37248f9-27b3-48c2-b72a-14c9f8b8c612", style: "short_brown" },
  { id: 8, uuid: "f57e48b3-b47e-48c2-a672-56b398e5c902", style: "short_black" },
];

// Helper functions
export const getSkinColorByTone = (tone: string): SkinColorOption | undefined => {
  return skinColorOptions.find(option => option.tone === tone);
};

export const getSkinColorByUuid = (uuid: string): SkinColorOption | undefined => {
  return skinColorOptions.find(option => option.uuid === uuid);
};

export const getGenderByValue = (value: string): GenderOption | undefined => {
  return genderOptions.find(option => option.value === value);
};

export const getGenderByUuid = (uuid: string): GenderOption | undefined => {
  return genderOptions.find(option => option.uuid === uuid);
};

export const getOutfitByName = (name: string): OutfitOption | undefined => {
  return outfitOptions.find(option => option.name === name);
};

export const getOutfitByUuid = (uuid: string): OutfitOption | undefined => {
  return outfitOptions.find(option => option.uuid === uuid);
};
