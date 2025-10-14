import { useEffect, useState } from 'react';
import Lottie from 'lottie-react';
import { 
  getAnimationLayers, 
  getHairDetailsFromId,
  getGenderNumber,
  type AnimationType,
  type SkinTone,
  type AnimationLayer 
} from '../../../shared/animations';

interface ElfieAnimationProps {
  skinTone: string;
  hairStyle: number;
  outfit: number;
  gender: 'male' | 'female' | 'neutral';
  animationType?: AnimationType;
  loop?: boolean;
  className?: string;
  size?: number;
}

// Valid SkinTone values for type guard
const VALID_SKIN_TONES: SkinTone[] = [
  '#F7D0B1',
  '#E9B58F', 
  '#D19F7C',
  '#BB7751',
  '#A65F2C',
  '#3B1F1B'
];

// Type guard to validate SkinTone
function isValidSkinTone(value: string): value is SkinTone {
  return VALID_SKIN_TONES.includes(value as SkinTone);
}

export default function ElfieAnimation({
  skinTone,
  hairStyle,
  outfit,
  gender,
  animationType = 'pose',
  loop = true,
  className = '',
  size = 300,
}: ElfieAnimationProps) {
  const [layers, setLayers] = useState<AnimationLayer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadAnimations() {
      setIsLoading(true);
      setError(null);
      
      try {
        // Validate skinTone prop
        if (!isValidSkinTone(skinTone)) {
          throw new Error(`Invalid skin tone: ${skinTone}. Must be a valid hex color.`);
        }

        const { style: hairStyleNum, color: hairColor } = getHairDetailsFromId(hairStyle);
        
        const outfitNum = (outfit + 1) as 1 | 2 | 3;
        
        // Use animations.ts getGenderNumber to properly convert gender string to number
        const genderNum = getGenderNumber(gender);
        
        const animationLayers = await getAnimationLayers(
          animationType,
          skinTone,
          hairStyleNum,
          hairColor,
          outfitNum,
          genderNum
        );
        
        setLayers(animationLayers);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load animation';
        console.error('Error loading animation layers:', err);
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    }

    loadAnimations();
  }, [skinTone, hairStyle, outfit, gender, animationType]);

  if (isLoading) {
    return (
      <div 
        className={`relative ${className}`}
        style={{ width: size, height: size }}
        data-testid="elfie-animation-loading"
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <div 
            className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"
            data-testid="loading-spinner"
          />
        </div>
      </div>
    );
  }

  // Show error UI if animation failed to load
  if (error) {
    return (
      <div 
        className={`relative ${className} flex items-center justify-center`}
        style={{ width: size, height: size }}
        data-testid="elfie-animation-error"
      >
        <div className="text-center p-4">
          <div className="text-destructive text-sm font-medium mb-2">
            Animation Error
          </div>
          <div className="text-muted-foreground text-xs">
            {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`relative ${className}`}
      style={{ width: size, height: size }}
      data-testid="elfie-animation"
    >
      {layers.map((layer, index) => (
        <Lottie
          key={`${layer.id}-${index}-${animationType}`}
          animationData={layer.json}
          loop={loop}
          autoplay={true}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: layer.zIndex,
          }}
        />
      ))}
    </div>
  );
}
