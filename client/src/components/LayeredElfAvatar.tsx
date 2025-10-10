import { OUTFIT_CATALOG } from "@/lib/outfits";
import { cn } from "@/lib/utils";

interface LayeredElfAvatarProps {
  baseAvatarKey?: string;        // e.g., "male-tone3"
  outfitId: string;              // e.g., "elf_vest_ornate"
  className?: string;            // Container styling
  size?: 'sm' | 'md' | 'lg';     // Predefined sizes
  showShadow?: boolean;          // Drop shadow effect
}

// TODO: Need individual base elf images for each gender/skin tone combination
// For now, this returns undefined until we have the base elf assets
function getBaseElfImage(baseAvatarKey: string): string | undefined {
  // Will map keys like "male-tone3", "female-tone1", etc. to their base elf images
  // Example future implementation:
  // const BASE_ELF_IMAGES: Record<string, string> = {
  //   "male-tone1": maleTone1Image,
  //   "female-tone3": femaleTone3Image,
  //   ...
  // };
  // return BASE_ELF_IMAGES[baseAvatarKey];
  return undefined;
}

export function getOutfitImages(outfitId: string) {
  const outfit = OUTFIT_CATALOG[outfitId];
  return {
    layerImage: outfit?.layerImage,
    fullImage: outfit?.image,
    emoji: outfit?.emoji,
    gradient: outfit?.gradient
  };
}

export default function LayeredElfAvatar({
  baseAvatarKey,
  outfitId,
  className,
  size = 'md',
  showShadow = false
}: LayeredElfAvatarProps) {
  const outfit = OUTFIT_CATALOG[outfitId];
  
  // Handle missing outfit
  if (!outfit) {
    return (
      <div 
        className={cn(
          "flex items-center justify-center bg-muted rounded-md",
          size === 'sm' && "w-32 h-32",
          size === 'md' && "w-48 h-48",
          size === 'lg' && "w-64 h-64",
          className
        )}
        data-testid="avatar-placeholder"
      >
        <span className="text-muted-foreground text-sm">No outfit</span>
      </div>
    );
  }

  const baseElfImage = baseAvatarKey ? getBaseElfImage(baseAvatarKey) : undefined;
  const { layerImage, fullImage, emoji, gradient } = getOutfitImages(outfitId);

  const sizeClasses = {
    sm: "w-32 h-32",
    md: "w-48 h-48",
    lg: "w-64 h-64"
  };

  const containerClasses = cn(
    "relative overflow-hidden transition-all duration-300",
    sizeClasses[size],
    showShadow && "drop-shadow-lg",
    className
  );

  const imageClasses = "w-full h-full object-contain";

  // Priority 1: Layered System (base elf + outfit layer)
  if (baseElfImage && layerImage) {
    return (
      <div className={containerClasses} data-testid="avatar-layered">
        <img 
          src={baseElfImage} 
          alt="Base elf" 
          className={imageClasses}
          data-testid="avatar-base-elf"
        />
        <img 
          src={layerImage} 
          alt={outfit.name}
          className={cn(imageClasses, "absolute inset-0")}
          data-testid="avatar-outfit-layer"
        />
      </div>
    );
  }

  // Priority 2: Legacy Full Image
  if (fullImage) {
    return (
      <div className={containerClasses} data-testid="avatar-legacy">
        <img 
          src={fullImage} 
          alt={outfit.name}
          className={imageClasses}
          data-testid="avatar-full-image"
        />
      </div>
    );
  }

  // Priority 3: Emoji Fallback
  return (
    <div 
      className={cn(
        containerClasses,
        "flex items-center justify-center rounded-md bg-gradient-to-br",
        gradient
      )}
      data-testid="avatar-emoji"
    >
      <span 
        className={cn(
          "transition-all duration-300",
          size === 'sm' && "text-6xl",
          size === 'md' && "text-8xl",
          size === 'lg' && "text-9xl"
        )}
        data-testid="avatar-emoji-icon"
      >
        {emoji}
      </span>
    </div>
  );
}
