import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { ArrowLeft, Compass, Lock, CheckCircle2, Circle, Globe as GlobeIcon, Loader2, X, MapPin, Star, Sparkles, Flag, Building2, Palette, Mountain, GraduationCap, Info, Plane, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import GlobeGL from "react-globe.gl";
import globeIcon from "@assets/generated_images/Interactive_3D_globe_icon_69996f40.png";
import { getFlagUrl } from "@shared/countries-data";
import { useImagePreloader } from "@/hooks/useImagePreloader";
import { useIsMobile } from "@/hooks/use-mobile";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedPage, FloatingContainer, SparkleOverlay, AnimatedProgress } from "@/components/AnimatedComponents";

function VisuallyHidden({ children }: { children: React.ReactNode }) {
  return (
    <span className="sr-only">
      {children}
    </span>
  );
}

type Destination = {
  id: string;
  name: string;
  country: string;
  flag: string;
  countryCode?: string | null;
  latitude: string;
  longitude: string;
  greeting: string;
  unlocksOutfit: string | null;
};

// Enhanced country data with facts
const COUNTRY_FACTS: Record<string, { capital: string; language: string; currency: string; population: string; funFact: string }> = {
  'United Arab Emirates': {
    capital: 'Abu Dhabi',
    language: 'Arabic',
    currency: 'Dirham (AED)',
    population: '9.9 million',
    funFact: 'Home to the tallest building in the world - Burj Khalifa!'
  },
  'France': {
    capital: 'Paris',
    language: 'French',
    currency: 'Euro (€)',
    population: '67.4 million',
    funFact: 'The Eiffel Tower was originally intended to be temporary!'
  },
};

const COUNTRY_CODE_MAP: Record<string, string> = {
  'United Arab Emirates': 'ae',
  'France': 'fr',
  'Japan': 'jp',
  'United States': 'us',
  'Brazil': 'br',
  'Egypt': 'eg',
  'Australia': 'au',
  'India': 'in',
  'Kenya': 'ke',
  'Mexico': 'mx',
  'China': 'cn',
  'Italy': 'it',
  'Canada': 'ca',
  'South Africa': 'za',
  'Thailand': 'th',
};

function getCountryCode(countryName: string): string | null {
  return COUNTRY_CODE_MAP[countryName] || null;
}

type RoundCompleted = {
  round: string;
  completedAt: Date;
};

type Progress = {
  id: string;
  userId: string;
  destinationId: string;
  currentStep: number;
  completed: boolean;
  attemptsCount: number;
  completedAt: Date | null;
  round: 'flag' | 'capital' | 'culture' | 'geography' | 'advanced';
  roundStatus: 'locked' | 'in_progress' | 'completed';
  roundsCompleted: RoundCompleted[];
};

type GlobalRoundStatus = {
  currentGlobalRound: 'flag' | 'capital' | 'culture' | 'geography' | 'advanced';
  lockedRounds: ('flag' | 'capital' | 'culture' | 'geography' | 'advanced')[];
  completedRounds: ('flag' | 'capital' | 'culture' | 'geography' | 'advanced')[];
  unlockedDestinationsCount: number;
};

type GlobePoint = {
  lat: number;
  lng: number;
  id: string;
  name: string;
  country: string;
  flag: string;
  greeting: string;
  locked: boolean;
  completed: boolean;
  progress?: Progress;
  roundProgress: number;
  color: string;
  size: number;
  index: number;
};

const ROUNDS = ['flag', 'capital', 'culture', 'geography', 'advanced'] as const;

const ROUND_LABELS: Record<string, string> = {
  flag: 'Flag Recognition',
  capital: 'Capital Cities',
  culture: 'Culture',
  geography: 'Geography',
  advanced: 'Advanced',
};

const ROUND_ICONS: Record<string, any> = {
  flag: Flag,
  capital: Building2,
  culture: Palette,
  geography: Mountain,
  advanced: GraduationCap,
};

const ROUND_COLORS: Record<string, { bg: string; border: string; text: string; glow: string }> = {
  flag: { 
    bg: 'from-red-400 to-red-600', 
    border: 'border-red-700', 
    text: 'text-red-600',
    glow: 'ring-red-300'
  },
  capital: { 
    bg: 'from-blue-400 to-blue-600', 
    border: 'border-blue-700', 
    text: 'text-blue-600',
    glow: 'ring-blue-300'
  },
  culture: { 
    bg: 'from-purple-400 to-purple-600', 
    border: 'border-purple-700', 
    text: 'text-purple-600',
    glow: 'ring-purple-300'
  },
  geography: { 
    bg: 'from-green-400 to-green-600', 
    border: 'border-green-700', 
    text: 'text-green-600',
    glow: 'ring-green-300'
  },
  advanced: { 
    bg: 'from-orange-400 to-orange-600', 
    border: 'border-orange-700', 
    text: 'text-orange-600',
    glow: 'ring-orange-300'
  },
};

const POLE_SIZES = {
  mobile: {
    normal: { base: 30, hover: 38 },
    selected: { base: 42, hover: 50 }
  },
  desktop: {
    normal: { base: 35, hover: 45 },
    selected: { base: 50, hover: 60 }
  }
} as const;

const FLAG_SIZES = {
  mobile: {
    normal: { width: 44, height: 33, minTouch: 44 },
    selected: { width: 52, height: 39, minTouch: 52 }
  },
  desktop: {
    normal: { width: 45, height: 34, minTouch: 45 },
    selected: { width: 60, height: 45, minTouch: 60 }
  }
} as const;

const getRoundProgress = (progress: Progress | undefined): number => {
  if (!progress) return 0;
  return progress.roundsCompleted?.length || 0;
};

const getMarkerColor = (locked: boolean, progress: Progress | undefined): string => {
  if (locked) return '#6B7280';
  if (progress?.completed) return '#10B981';
  if (progress?.roundStatus === 'in_progress') return '#3B82F6';
  return '#8B5CF6';
};

const getNextAvailableRound = (
  progress: Progress | undefined,
  globalRound: string,
  destinationLocked: boolean
): { round: string; isGloballyLocked: boolean; isComplete: boolean } | null => {
  if (destinationLocked) return null;
  
  if (!progress) {
    return { 
      round: globalRound, 
      isGloballyLocked: false, 
      isComplete: false 
    };
  }

  const completedRounds = progress.roundsCompleted?.map(r => r.round) || [];
  
  if (progress.completed) {
    return { round: 'advanced', isGloballyLocked: false, isComplete: true };
  }

  for (const round of ROUNDS) {
    if (!completedRounds.includes(round)) {
      const roundIndex = ROUNDS.indexOf(round as any);
      const globalIndex = ROUNDS.indexOf(globalRound as any);
      const isGloballyLocked = roundIndex > globalIndex;
      
      return { 
        round, 
        isGloballyLocked, 
        isComplete: false 
      };
    }
  }

  return { round: 'advanced', isGloballyLocked: false, isComplete: true };
};

// Enhanced destination preview card with animations
function DestinationPreviewCard({ 
  point, 
  position,
  progressData,
  globalStatus
}: { 
  point: GlobePoint; 
  position: { x: number; y: number } | null;
  progressData?: Progress;
  globalStatus?: GlobalRoundStatus;
}) {
  const [cardPosition, setCardPosition] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (position && cardRef.current) {
      const card = cardRef.current;
      const cardRect = card.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      
      let x = position.x + 20;
      let y = position.y - 20;
      
      if (x + cardRect.width > viewportWidth - 20) {
        x = position.x - cardRect.width - 20;
      }
      if (y + cardRect.height > viewportHeight - 20) {
        y = viewportHeight - cardRect.height - 20;
      }
      if (x < 20) x = 20;
      if (y < 20) y = 20;
      
      setCardPosition({ x, y });
    }
  }, [position]);

  if (!position) return null;

  const roundsCompleted = getRoundProgress(progressData);
  const progressPercentage = (roundsCompleted / 5) * 100;
  const statusIcon = point.completed ? <CheckCircle2 className="w-4 h-4 text-green-500" /> :
                     point.locked ? <Lock className="w-4 h-4 text-gray-400" /> :
                     progressData?.roundStatus === 'in_progress' ? <Circle className="w-4 h-4" fill="currentColor" /> :
                     <Star className="w-4 h-4 text-purple-500" />;

  const statusText = point.completed ? 'Completed' :
                     point.locked ? 'Locked' :
                     progressData?.roundStatus === 'in_progress' ? 'In Progress' :
                     'Available';

  const countryCode = getCountryCode(point.country);
  const flagUrl = countryCode ? getFlagUrl(countryCode, 'w80') : null;
  const countryFacts = COUNTRY_FACTS[point.country];

  const nextRound = globalStatus ? getNextAvailableRound(
    progressData, 
    globalStatus.currentGlobalRound,
    point.locked
  ) : null;

  const RoundIcon = nextRound && !nextRound.isComplete ? ROUND_ICONS[nextRound.round] : null;
  const roundColor = nextRound && !nextRound.isComplete ? ROUND_COLORS[nextRound.round] : null;

  return (
    <AnimatePresence>
      {position && (
        <motion.div
          ref={cardRef}
          initial={{ opacity: 0, scale: 0.9, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 10 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="fixed z-50 pointer-events-none"
          style={{
            left: `${cardPosition.x}px`,
            top: `${cardPosition.y}px`,
          }}
          data-testid="preview-card-destination"
        >
          <div className="bg-white rounded-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] border-[3px] border-blue-100 p-5 max-w-sm relative overflow-hidden">
            <SparkleOverlay active={!point.locked} className="z-10" />
            
            <div className="flex items-start gap-3 relative z-20">
              {flagUrl && (
                <motion.img 
                  initial={{ rotate: -10 }}
                  animate={{ rotate: 0 }}
                  transition={{ type: "spring", stiffness: 200 }}
                  src={flagUrl} 
                  alt={`${point.country} flag`}
                  className="w-14 h-10 rounded-lg object-cover flex-shrink-0 border-2 border-blue-200 shadow-md"
                />
              )}
              <div className="flex-1 min-w-0">
                <h4 className="font-display font-bold text-gray-900 text-base truncate">
                  {point.name}
                </h4>
                <p className="text-sm text-gray-600 font-semibold truncate">{point.country}</p>
              </div>
            </div>

            {!point.locked && (
              <>
                <p className="text-sm text-blue-600 italic mt-3 line-clamp-2 font-semibold">
                  "{point.greeting}"
                </p>

                {countryFacts && (
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    className="mt-3 space-y-1 text-xs text-gray-600 border-t pt-2"
                  >
                    <div className="flex items-center gap-2">
                      <Building2 className="w-3 h-3" />
                      <span>Capital: <strong>{countryFacts.capital}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-3 h-3" />
                      <span>Population: <strong>{countryFacts.population}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Info className="w-3 h-3" />
                      <span className="italic">{countryFacts.funFact}</span>
                    </div>
                  </motion.div>
                )}

                {nextRound && !nextRound.isComplete && roundColor && RoundIcon && (
                  <motion.div 
                    initial={{ x: -10, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="mt-3"
                  >
                    <div className={`flex items-center gap-2 bg-gradient-to-r ${roundColor.bg} text-white px-3 py-2 rounded-lg shadow-md border-2 ${roundColor.border}`}>
                      <RoundIcon className="w-4 h-4 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold opacity-90">
                          {nextRound.isGloballyLocked ? 'Locked:' : 'Next:'}
                        </p>
                        <p className="text-sm font-bold truncate">
                          {ROUND_LABELS[nextRound.round]}
                        </p>
                      </div>
                      {nextRound.isGloballyLocked && <Lock className="w-4 h-4 flex-shrink-0" />}
                    </div>
                  </motion.div>
                )}

                {nextRound?.isComplete && (
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200 }}
                    className="mt-3"
                  >
                    <div className="flex items-center gap-2 bg-gradient-to-r from-green-400 to-green-600 text-white px-3 py-2 rounded-lg shadow-md border-2 border-green-700">
                      <CheckCircle2 className="w-4 h-4" />
                      <p className="text-sm font-bold">All Rounds Complete!</p>
                    </div>
                  </motion.div>
                )}
                
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className={`flex items-center gap-1.5 ${progressData?.roundStatus === 'in_progress' ? 'text-blue-500' : ''}`}>
                      {statusIcon}
                      <span className="font-bold text-gray-800">{statusText}</span>
                    </div>
                    <span className="text-gray-600 font-semibold">{roundsCompleted}/5 rounds</span>
                  </div>
                  <AnimatedProgress 
                    value={progressPercentage} 
                    className="h-2"
                    color="bg-gradient-to-r from-blue-400 to-teal-400"
                  />
                </div>
              </>
            )}

            {point.locked && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-3 flex items-center gap-1.5 text-sm text-gray-500 font-semibold"
              >
                <Lock className="w-4 h-4" />
                <span>Complete previous destination to unlock</span>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Animated particles component
function ParticleField() {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-white/30 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [-20, 20, -20],
            x: [-10, 10, -10],
            opacity: [0.3, 0.7, 0.3],
          }}
          transition={{
            duration: 5 + Math.random() * 5,
            repeat: Infinity,
            delay: Math.random() * 5,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

// Pulsing marker component
function PulsingMarker({ 
  point, 
  isSelected,
  onClick,
  onHover
}: { 
  point: GlobePoint;
  isSelected: boolean;
  onClick: () => void;
  onHover: (hover: boolean) => void;
}) {
  const countryCode = getCountryCode(point.country);
  const flagUrl = countryCode ? getFlagUrl(countryCode, 'w80') : null;

  if (!flagUrl) return null;

  return (
    <motion.div
      className={`relative cursor-pointer ${point.locked ? 'pointer-events-none' : ''}`}
      animate={
        !point.locked
          ? {
              scale: [1, 1.1, 1],
              opacity: [0.8, 1, 0.8],
            }
          : {}
      }
      transition={{
        duration: 2,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      whileHover={{ scale: 1.2 }}
      onClick={onClick}
      onHoverStart={() => onHover(true)}
      onHoverEnd={() => onHover(false)}
    >
      <div 
        className={`relative ${isSelected ? 'ring-4 ring-yellow-400 ring-opacity-60' : ''}`}
        style={{
          width: isSelected ? 60 : 45,
          height: isSelected ? 45 : 34,
          transition: 'all 0.3s ease',
        }}
      >
        <img 
          src={flagUrl}
          alt={`${point.country} - ${point.name}`}
          className="w-full h-full rounded object-cover shadow-lg"
          style={{
            filter: point.locked ? 'grayscale(100%) brightness(0.5)' : 'none',
            boxShadow: point.locked ? 'none' : '0 4px 20px rgba(0,0,0,0.3)',
          }}
        />
        
        {!point.locked && !point.completed && (
          <motion.div
            className="absolute -inset-2 rounded-lg bg-gradient-to-r from-purple-400 to-blue-400 opacity-50"
            animate={{
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{ filter: 'blur(8px)' }}
          />
        )}
        
        {point.completed && (
          <motion.div
            className="absolute -top-2 -right-2 bg-green-500 rounded-full p-1"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
          >
            <CheckCircle2 className="w-3 h-3 text-white" />
          </motion.div>
        )}
        
        {point.locked && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Lock className="w-6 h-6 text-white drop-shadow-lg" />
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function Globe() {
  const [, setLocation] = useLocation();
  const [selectedDestination, setSelectedDestination] = useState<string | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<GlobePoint | null>(null);
  const [mousePosition, setMousePosition] = useState<{ x: number; y: number } | null>(null);
  const [globeError, setGlobeError] = useState(false);
  const [touchedPoint, setTouchedPoint] = useState<string | null>(null);
  const [focusedDestinationIndex, setFocusedDestinationIndex] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [currentPOV, setCurrentPOV] = useState<{ lat: number; lng: number; altitude: number } | null>(null);
  const globeEl = useRef<any>();
  const isMobile = useIsMobile();
  const destinationRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const detailsModalRef = useRef<HTMLDivElement>(null);
  const startQuestButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const skipLinkRef = useRef<HTMLAnchorElement>(null);
  const previewCardRef = useRef<HTMLDivElement>(null);
  
  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const { data: destinations = [], isLoading: destinationsLoading } = useQuery<Destination[]>({
    queryKey: ["/api/destinations"],
  });

  const { data: progress = [], isLoading: progressLoading } = useQuery<Progress[]>({
    queryKey: ["/api/progress"],
  });

  const { data: globalStatus, isLoading: globalStatusLoading } = useQuery<GlobalRoundStatus>({
    queryKey: ["/api/progress/global-status"],
  });

  const flagUrlsToPreload = useMemo(() => {
    if (!destinations.length) return [];
    
    const urls: string[] = [];
    destinations.forEach(dest => {
      const countryCode = dest.countryCode || getCountryCode(dest.country);
      if (countryCode) {
        urls.push(getFlagUrl(countryCode, 'w80'));
        urls.push(getFlagUrl(countryCode, 'w160'));
      }
    });
    return urls;
  }, [destinations]);

  const { loadingState: imagesLoadingState, isImageLoaded, hasImageError, loadProgress } = useImagePreloader(flagUrlsToPreload);

  const announceToScreenReader = useCallback((message: string) => {
    setStatusMessage(message);
    setTimeout(() => setStatusMessage(''), 100);
  }, []);

  useEffect(() => {
    if (selectedDestination && closeButtonRef.current) {
      setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 300);
    }
  }, [selectedDestination]);

  useEffect(() => {
    const handleScroll = () => {
      if (hoveredPoint || mousePosition) {
        setHoveredPoint(null);
        setMousePosition(null);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hoveredPoint, mousePosition]);

  // Enhanced globe with day/night lighting, moon, and city lights
  useEffect(() => {
    if (!globeEl.current) return;

    const globe = globeEl.current;
    const THREE = (window as any).THREE;
    if (!THREE) return;
    
    // Add realistic atmospheric glow
    globe.scene().fog = null;
    
    // Get current time to position the sun realistically
    const now = new Date();
    const hours = now.getUTCHours();
    const minutes = now.getUTCMinutes();
    
    // Calculate sun position based on time (simplified)
    const timeRatio = (hours + minutes / 60) / 24;
    const sunLng = (timeRatio * 360) - 180; // Longitude based on time
    
    // Position globe to show current day/night
    globe.pointOfView({
      lat: 0,
      lng: sunLng,
      altitude: 2.5
    }, 0);
    
    // Animate the globe rotation slowly
    const rotationSpeed = prefersReducedMotion ? 0 : 0.1;
    globe.controls().autoRotate = !prefersReducedMotion;
    globe.controls().autoRotateSpeed = rotationSpeed;
    globe.controls().enableDamping = true;
    globe.controls().dampingFactor = 0.1;
    
    // Update lighting for realistic day/night cycle
    if (globe.scene && globe.scene()) {
      const scene = globe.scene();
      
      // Remove default lights
      scene.children.forEach((child: any) => {
        if (child.isDirectionalLight || child.isAmbientLight || child.isPointLight) {
          scene.remove(child);
        }
      });
      
      // Add sun-like directional light (positioned based on time)
      const sunAngle = (timeRatio * Math.PI * 2);
      const sunLight = new THREE.DirectionalLight(0xffffee, 1.5);
      sunLight.position.set(
        Math.cos(sunAngle) * 5,
        Math.sin(sunAngle / 2) * 3,
        Math.sin(sunAngle) * 5
      );
      scene.add(sunLight);
      
      // Add softer ambient light (moonlight)
      const ambientLight = new THREE.AmbientLight(0x404060, 0.4);
      scene.add(ambientLight);
      
      // Add hemisphere light for day/night transition
      const hemiLight = new THREE.HemisphereLight(0x87CEEB, 0x000033, 0.6);
      scene.add(hemiLight);
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    
    if (!gl) {
      console.warn('WebGL not supported, using fallback');
      setGlobeError(true);
    }
  }, []);

  const handlePointClick = useCallback((point: any) => {
    if (point && !point.locked) {
      setSelectedDestination(point.id);
      
      if (globeEl.current) {
        const pov = globeEl.current.pointOfView();
        const targetPOV = { lat: point.lat, lng: point.lng, altitude: 1.5 };
        
        const latDiff = Math.abs((pov?.lat || 0) - targetPOV.lat);
        const lngDiff = Math.abs((pov?.lng || 0) - targetPOV.lng);
        const isAlreadyCentered = latDiff < 5 && lngDiff < 5;
        
        if (!isAlreadyCentered) {
          const duration = prefersReducedMotion ? 500 : 1200;
          globeEl.current.pointOfView(targetPOV, duration);
          setCurrentPOV(targetPOV);
        }
      }
    }
  }, [prefersReducedMotion]);

  const handlePointHover = useCallback((point: any, event?: MouseEvent) => {
    setHoveredPoint(point);
    if (event && !isMobile) {
      setMousePosition({ x: event.clientX, y: event.clientY });
    }
  }, [isMobile]);

  const handleStartQuest = () => {
    if (selectedDestination) {
      const destProgress = progressMap[selectedDestination];
      
      // If destination is completed, go to awards page to view stats and retake option
      if (destProgress?.completed) {
        setLocation(`/awards/${selectedDestination}`);
      } else {
        // Otherwise, start or continue the quest
        setLocation(`/quest/${selectedDestination}`);
      }
    }
  };

  const progressMap = progress.reduce((acc, p) => {
    acc[p.destinationId] = p;
    return acc;
  }, {} as Record<string, Progress>);

  const destinationsWithStatus = destinations.map((dest, index) => {
    const destProgress = progressMap[dest.id];
    const completed = destProgress?.completed || false;
    
    if (index === 0) {
      return { ...dest, completed, locked: false };
    }
    
    const prevDest = destinations[index - 1];
    const prevProgress = progressMap[prevDest?.id];
    const locked = !prevProgress?.completed;
    
    return { ...dest, completed, locked };
  });

  const globePoints: GlobePoint[] = destinationsWithStatus.map((dest, index) => ({
    lat: parseFloat(dest.latitude),
    lng: parseFloat(dest.longitude),
    id: dest.id,
    name: dest.name,
    country: dest.country,
    flag: dest.flag,
    greeting: dest.greeting,
    locked: dest.locked,
    completed: dest.completed,
    progress: progressMap[dest.id],
    roundProgress: getRoundProgress(progressMap[dest.id]),
    color: getMarkerColor(dest.locked, progressMap[dest.id]),
    size: dest.id === selectedDestination ? 2.5 : 1.5,
    index,
  }));

  const selected = destinationsWithStatus.find(d => d.id === selectedDestination);

  if (destinationsLoading || progressLoading || globalStatusLoading || imagesLoadingState === 'loading') {
    return (
      <AnimatedPage>
        <div className="min-h-screen bg-forest-lime-gradient" role="main" aria-live="polite" aria-busy="true">
          <header className="bg-white/20 backdrop-blur-lg border-b-2 border-white/30 sticky top-0 z-10">
            <nav className="max-w-7xl mx-auto px-4 py-4 md:py-6 flex items-center justify-between">
              <div className="bg-white/40 rounded-full px-4 py-2 w-24 h-10" />
              <h1 className="font-display font-extrabold text-white text-2xl md:text-3xl tracking-wide drop-shadow-lg">
                FIND YOUR ELF
              </h1>
              <div className="w-24" />
            </nav>
          </header>

          <main className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
            <section className="bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] p-6 md:p-10 border-4 border-blue-100">
              <div className="space-y-6">
                <div className="text-center space-y-4">
                  <Skeleton className="h-10 w-96 mx-auto" />
                  <Skeleton className="h-5 w-[500px] mx-auto" />
                </div>

                <div className="relative w-full flex items-center justify-center" style={{ height: isMobile ? '600px' : '800px' }}>
                  <div className="relative w-full h-full flex items-center justify-center">
                    <motion.div 
                      animate={{ 
                        rotate: 360,
                        opacity: [0.5, 1, 0.5]
                      }}
                      transition={{
                        rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                        opacity: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                      }}
                      className="w-96 h-96 md:w-[600px] md:h-[600px] rounded-full bg-gradient-to-br from-blue-400/30 to-teal-400/30" 
                    />
                    {destinationsLoading || progressLoading || globalStatusLoading ? (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center space-y-3">
                          <Loader2 className="w-14 h-14 text-white animate-spin mx-auto drop-shadow-lg" />
                          <p className="text-white font-bold text-lg drop-shadow-md">Loading destinations...</p>
                        </div>
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center space-y-3">
                          <Loader2 className="w-14 h-14 text-white animate-spin mx-auto drop-shadow-lg" />
                          <p className="text-white font-bold text-lg drop-shadow-md">Preloading flag images...</p>
                          <AnimatedProgress 
                            value={loadProgress}
                            max={100}
                            className="w-72 h-3 mx-auto"
                            showPercentage
                            color="bg-gradient-to-r from-green-400 to-teal-400"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </main>
        </div>
      </AnimatedPage>
    );
  }

  if (!destinationsLoading && !progressLoading && destinations.length === 0) {
    return (
      <AnimatedPage>
        <div className="min-h-screen bg-forest-lime-gradient" role="main">
          <header className="bg-white/20 backdrop-blur-lg border-b-2 border-white/30 sticky top-0 z-10">
            <nav className="max-w-7xl mx-auto px-4 py-4 md:py-6 flex items-center justify-between">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setLocation('/dashboard')}
                className="flex items-center gap-2 bg-white/40 hover:bg-white/60 backdrop-blur px-4 py-2 rounded-full font-bold text-gray-800 transition-all"
                data-testid="button-back-to-dashboard"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </motion.button>
              <h1 className="font-display font-extrabold text-white text-2xl md:text-3xl tracking-wide drop-shadow-lg">
                FIND YOUR ELF
              </h1>
              <div className="w-24" />
            </nav>
          </header>

          <main className="max-w-7xl mx-auto p-4 md:p-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] p-10 md:p-12 text-center border-4 border-blue-100"
            >
              <GlobeIcon className="w-20 h-20 mx-auto text-blue-400 mb-6" />
              <h2 className="font-display font-bold text-3xl text-gray-900 mb-4">
                No Destinations Available
              </h2>
              <p className="text-gray-600 font-semibold text-lg mb-8">
                Check back soon for new adventures!
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setLocation('/dashboard')}
                className="bg-gradient-to-r from-blue-500 to-teal-500 text-white font-bold px-10 py-4 rounded-full shadow-[0_10px_30px_-10px_rgba(0,0,0,0.2)] transition-all"
                data-testid="button-back-to-dashboard-empty"
              >
                BACK TO DASHBOARD
              </motion.button>
            </motion.div>
          </main>
        </div>
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage>
      <TooltipProvider>
        <div className="min-h-screen bg-forest-lime-gradient relative overflow-hidden" role="main">
          <ParticleField />
          
          <div 
            role="status" 
            aria-live="polite" 
            aria-atomic="true" 
            className="sr-only"
          >
            {statusMessage}
          </div>

          <a
            ref={skipLinkRef}
            href="#destinations-list"
            className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-blue-600 text-white px-4 py-2 rounded-lg z-50 focus:ring-4 focus:ring-blue-400"
          >
            Skip to destinations list
          </a>

          <motion.header 
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            className="bg-white/30 backdrop-blur-lg border-b-4 border-white/40 sticky top-0 z-10 shadow-lg"
          >
            <nav className="max-w-7xl mx-auto px-4 py-4 md:py-6 flex items-center justify-between gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setLocation('/dashboard')}
                className="flex items-center gap-2 bg-white/50 hover:bg-white/70 backdrop-blur px-5 py-3 rounded-full font-bold text-gray-800 transition-all shadow-md border-2 border-white/60"
                aria-label="Back to dashboard"
                data-testid="button-back-to-dashboard"
              >
                <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                <span className="hidden sm:inline">Back</span>
              </motion.button>
              
              <div className="flex items-center gap-3">
                <FloatingContainer>
                  <Sparkles className="w-6 h-6 md:w-7 md:h-7 text-yellow-400" aria-hidden="true" />
                </FloatingContainer>
                <h1 className="font-display font-extrabold text-2xl md:text-4xl tracking-wider bg-gradient-to-r from-[hsl(270,75%,60%)] via-[hsl(180,65%,55%)] to-[hsl(145,70%,50%)] bg-clip-text text-transparent animate-pulse">
                  FIND YOUR ELF
                </h1>
                <FloatingContainer>
                  <Sparkles className="w-6 h-6 md:w-7 md:h-7 text-yellow-400" style={{ animationDelay: '1.5s' }} aria-hidden="true" />
                </FloatingContainer>
              </div>
              
              <div className="w-24 md:w-28" />
            </nav>
          </motion.header>

          <main className="max-w-7xl mx-auto p-4 md:p-8 space-y-10">
            <DestinationPreviewCard 
              point={hoveredPoint!} 
              position={mousePosition}
              progressData={hoveredPoint?.progress}
              globalStatus={globalStatus}
            />

            <motion.section 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] p-8 md:p-12 space-y-8 border-4 border-blue-200 relative overflow-hidden"
              aria-labelledby="globe-heading"
            >
              <SparkleOverlay active className="z-0" />
              
              <div className="absolute top-0 left-0 w-20 h-20 border-l-4 border-t-4 border-green-400 rounded-tl-3xl opacity-40" aria-hidden="true" />
              <div className="absolute top-0 right-0 w-20 h-20 border-r-4 border-t-4 border-teal-400 rounded-tr-3xl opacity-40" aria-hidden="true" />
              <div className="absolute bottom-0 left-0 w-20 h-20 border-l-4 border-b-4 border-blue-400 rounded-bl-3xl opacity-40" aria-hidden="true" />
              <div className="absolute bottom-0 right-0 w-20 h-20 border-r-4 border-b-4 border-purple-400 rounded-br-3xl opacity-40" aria-hidden="true" />

              <div className="text-center space-y-4 relative z-10">
                <div className="flex items-center justify-center gap-3">
                  <FloatingContainer>
                    <Sparkles className="w-7 h-7 text-green-500" aria-hidden="true" />
                  </FloatingContainer>
                  <h2 
                    id="globe-heading" 
                    className="font-display font-extrabold text-3xl md:text-4xl bg-gradient-to-r from-[hsl(270,75%,60%)] via-[hsl(180,65%,55%)] to-[hsl(145,70%,50%)] bg-clip-text text-transparent"
                  >
                    WHERE IS YOUR ELF HIDING?
                  </h2>
                  <FloatingContainer>
                    <Sparkles className="w-7 h-7 text-teal-500" aria-hidden="true" />
                  </FloatingContainer>
                </div>
                <p className="text-gray-700 font-semibold text-lg max-w-2xl mx-auto" role="doc-subtitle">
                  {globeError 
                    ? 'Explore destinations from the list below' 
                    : 'Click on a flag to discover a new destination and meet your elf!'}
                </p>
              </div>

              {/* Globe Display */}
              {!globeError && (
                <div className="relative z-10 mb-8">
                  <div 
                    className={`relative flex items-center justify-center ${isMobile ? 'h-[400px]' : 'h-[600px]'}`}
                    role="img"
                    aria-label="Interactive 3D globe showing destination markers"
                  >
                    <GlobeGL
                      ref={globeEl}
                      // High-quality realistic Earth textures
                      globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
                      bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
                      backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
                      
                      // Realistic atmosphere effect
                      showAtmosphere={true}
                      atmosphereColor="#87CEEB"
                      atmosphereAltitude={0.15}
                      
                      // Custom HTML markers with pulsing effect
                      htmlElementsData={globePoints}
                      htmlElement={(point: any) => {
                        const el = document.createElement('div');
                        el.className = 'globe-marker-container';
                        el.style.cssText = 'cursor: pointer; pointer-events: auto;';
                        
                        // Get country code and flag URL
                        const countryCode = getCountryCode(point.country);
                        const flagUrl = countryCode ? getFlagUrl(countryCode, 'w80') : null;
                        
                        if (flagUrl) {
                          const isSelected = selectedDestination === point.id;
                          const flagSize = isSelected ? 60 : 45;
                          const flagHeight = isSelected ? 45 : 34;
                          
                          // Create marker HTML with proper styling
                          el.innerHTML = `
                            <div style="position: relative; width: ${flagSize}px; height: ${flagHeight}px; ${isSelected ? 'box-shadow: 0 0 0 4px rgba(234, 179, 8, 0.6); border-radius: 4px;' : ''}">
                              <img 
                                src="${flagUrl}" 
                                alt="${point.country} - ${point.name}"
                                style="width: 100%; height: 100%; border-radius: 4px; object-fit: cover; box-shadow: 0 4px 6px rgba(0,0,0,0.3); transition: all 0.3s; filter: ${point.locked ? 'grayscale(100%) brightness(0.5)' : 'none'};"
                              />
                              ${point.completed ? '<div style="position: absolute; top: -4px; right: -4px; width: 20px; height: 20px; background-color: #22c55e; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold;">✓</div>' : ''}
                              ${point.locked ? '<div style="position: absolute; top: -4px; right: -4px; width: 20px; height: 20px; background-color: #6b7280; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px;">🔒</div>' : ''}
                            </div>
                          `;
                        }
                        
                        return el;
                      }}
                      htmlAltitude={(point: any) => 0.01 + ((point.size || 1) * 0.005)}
                      onHtmlElementClick={handlePointClick}
                      onHtmlElementHover={(point: any, prevPoint: any, event: any) => {
                        if (point) {
                          handlePointHover(point, event as MouseEvent);
                        } else {
                          setHoveredPoint(null);
                          setMousePosition(null);
                        }
                      }}
                      
                      // Animation and controls
                      animateIn={!prefersReducedMotion}
                      waitForGlobeReady={true}
                      enablePointerInteraction={true}
                    />
                  </div>
                </div>
              )}

              {/* Destination List - Always shown below globe */}
              <div className="relative z-10">
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="grid md:grid-cols-2 gap-4"
                  id="destinations-list"
                >
                  {destinationsWithStatus.map((dest, index) => (
                    <motion.div
                      key={dest.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`p-4 border-2 rounded-2xl transition-all ${
                        dest.locked 
                          ? 'border-gray-300 bg-gray-50 opacity-60' 
                          : 'border-blue-200 bg-white hover:border-blue-400 hover:shadow-lg cursor-pointer'
                      } ${dest.id === selectedDestination ? 'ring-4 ring-yellow-400 ring-opacity-60 border-yellow-400' : ''}`}
                      onClick={() => !dest.locked && handlePointClick({ ...dest, lat: parseFloat(dest.latitude), lng: parseFloat(dest.longitude) })}
                    >
                      <div className="flex items-center gap-3">
                        <PulsingMarker 
                          point={globePoints[index]}
                          isSelected={dest.id === selectedDestination}
                          onClick={() => !dest.locked && setSelectedDestination(dest.id)}
                          onHover={() => {}}
                        />
                        <div className="flex-1">
                          <h3 className="font-bold text-lg">{dest.name}</h3>
                          <p className="text-sm text-gray-600">{dest.country}</p>
                        </div>
                        {dest.completed && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                        {dest.locked && <Lock className="w-5 h-5 text-gray-400" />}
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              </div>

              {/* Selected destination details */}
              <AnimatePresence mode="wait">
                {selected && (
                  <motion.div
                    key={selected.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                    className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-teal-50 rounded-2xl border-2 border-blue-200"
                  >
                    <div className="flex flex-col md:flex-row items-center gap-6">
                      <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 200 }}
                        className="w-32 h-32 relative"
                      >
                        <img 
                          src={getFlagUrl(getCountryCode(selected.country) || '', 'w160')}
                          alt={selected.country}
                          className="w-full h-full object-cover rounded-xl shadow-lg"
                        />
                        {selected.completed && (
                          <div className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full p-2">
                            <CheckCircle2 className="w-5 h-5" />
                          </div>
                        )}
                      </motion.div>
                      
                      <div className="flex-1 text-center md:text-left">
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">{selected.name}</h3>
                        <p className="text-gray-600 mb-3">{selected.country}</p>
                        
                        {COUNTRY_FACTS[selected.country] && (
                          <div className="space-y-1 text-sm text-gray-700 mb-4">
                            <p><strong>Capital:</strong> {COUNTRY_FACTS[selected.country].capital}</p>
                            <p><strong>Population:</strong> {COUNTRY_FACTS[selected.country].population}</p>
                            <p className="italic">{COUNTRY_FACTS[selected.country].funFact}</p>
                          </div>
                        )}
                        
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={handleStartQuest}
                          className="px-8 py-3 bg-gradient-to-r from-green-400 to-teal-500 text-white font-bold rounded-full shadow-lg hover:shadow-xl transition-all"
                          data-testid="button-start-quest"
                        >
                          {progressMap[selected.id]?.completed ? 'VIEW ACHIEVEMENTS' : 'START QUEST'}
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.section>
          </main>
        </div>
      </TooltipProvider>
    </AnimatedPage>
  );
}