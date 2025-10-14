import { useEffect, useState } from 'react';
import Lottie from 'lottie-react';
import { 
  getAnimationLayers, 
  getHairDetailsFromId, 
  type AnimationType,
  type SkinTone,
  type AnimationLayer 
} from '../../../shared/animations';

interface ElfieAnimationProps {
  skinTone: string;
  hairStyle: number;
  outfit: number;
  gender: number;
  animationType?: AnimationType;
  loop?: boolean;
  className?: string;
  size?: number;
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

  useEffect(() => {
    async function loadAnimations() {
      setIsLoading(true);
      try {
        const { style: hairStyleNum, color: hairColor } = getHairDetailsFromId(hairStyle);
        
        const outfitNum = (outfit + 1) as 1 | 2 | 3;
        
        const genderNum = (gender + 1) as 1 | 2 | 3;
        
        const animationLayers = await getAnimationLayers(
          animationType,
          skinTone as SkinTone,
          hairStyleNum,
          hairColor,
          outfitNum,
          genderNum
        );
        
        setLayers(animationLayers);
      } catch (error) {
        console.error('Error loading animation layers:', error);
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
