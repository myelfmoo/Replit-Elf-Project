import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { ArrowLeft, Compass, Lock, CheckCircle2, Circle, Globe as GlobeIcon, Loader2, X, MapPin, Star, Sparkles, Flag, Building2, Palette, Mountain, GraduationCap } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import GlobeGL from "react-globe.gl";
import globeIcon from "@assets/generated_images/Interactive_3D_globe_icon_69996f40.png";
import { getFlagUrl } from "@shared/countries-data";
import { useImagePreloader } from "@/hooks/useImagePreloader";
import { useIsMobile } from "@/hooks/use-mobile";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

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

  const nextRound = globalStatus ? getNextAvailableRound(
    progressData, 
    globalStatus.currentGlobalRound,
    point.locked
  ) : null;

  const RoundIcon = nextRound && !nextRound.isComplete ? ROUND_ICONS[nextRound.round] : null;
  const roundColor = nextRound && !nextRound.isComplete ? ROUND_COLORS[nextRound.round] : null;

  return (
    <div
      ref={cardRef}
      className="fixed z-50 pointer-events-none preview-card-enter"
      style={{
        left: `${cardPosition.x}px`,
        top: `${cardPosition.y}px`,
      }}
      data-testid="preview-card-destination"
    >
      <div className="bg-white rounded-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] border-[3px] border-blue-100 p-5 max-w-xs">
        <div className="flex items-start gap-3">
          {flagUrl && (
            <img 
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

            {nextRound && !nextRound.isComplete && roundColor && RoundIcon && (
              <div className="mt-3">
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
              </div>
            )}

            {nextRound?.isComplete && (
              <div className="mt-3">
                <div className="flex items-center gap-2 bg-gradient-to-r from-green-400 to-green-600 text-white px-3 py-2 rounded-lg shadow-md border-2 border-green-700">
                  <CheckCircle2 className="w-4 h-4" />
                  <p className="text-sm font-bold">All Rounds Complete!</p>
                </div>
              </div>
            )}
            
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className={`flex items-center gap-1.5 ${progressData?.roundStatus === 'in_progress' ? 'text-blue-500' : ''}`}>
                  {statusIcon}
                  <span className="font-bold text-gray-800">{statusText}</span>
                </div>
                <span className="text-gray-600 font-semibold">{roundsCompleted}/5 rounds</span>
              </div>
              <ProgressBar value={progressPercentage} className="h-2" />
            </div>
          </>
        )}

        {point.locked && (
          <div className="mt-3 flex items-center gap-1.5 text-sm text-gray-500 font-semibold">
            <Lock className="w-4 h-4" />
            <span>Complete previous destination to unlock</span>
          </div>
        )}
      </div>
    </div>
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
    const rotationSpeed = 0.1;
    globe.controls().autoRotate = true;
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
      
      // Add the Moon as a sphere
      const moonGeometry = new THREE.SphereGeometry(0.27, 32, 32);
      const moonTexture = new THREE.TextureLoader().load('//unpkg.com/three-globe/example/img/moon.jpg');
      const moonMaterial = new THREE.MeshPhongMaterial({
        map: moonTexture,
        emissive: 0x222222,
        emissiveIntensity: 0.1,
        shininess: 5
      });
      const moon = new THREE.Mesh(moonGeometry, moonMaterial);
      
      // Position moon opposite to sun
      const moonAngle = sunAngle + Math.PI;
      moon.position.set(
        Math.cos(moonAngle) * 8,
        Math.sin(moonAngle / 2) * 2,
        Math.sin(moonAngle) * 8
      );
      scene.add(moon);
      
      // Add moonlight
      const moonLight = new THREE.PointLight(0xaaaaff, 0.3, 100);
      moonLight.position.copy(moon.position);
      scene.add(moonLight);
    }
  }, []);

  useEffect(() => {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    
    if (!gl) {
      console.warn('WebGL not supported, using fallback');
      setGlobeError(true);
    }

    const styleId = 'globe-animations';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        @keyframes flagAppear {
          0% {
            opacity: 0;
            transform: scale(0) translateZ(0);
          }
          60% {
            transform: scale(1.15) translateZ(0);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateZ(0);
          }
        }

        @keyframes flagAppearSimple {
          0% {
            opacity: 0;
          }
          100% {
            opacity: 1;
          }
        }

        @keyframes selectedPulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1) translateZ(0);
          }
          50% {
            opacity: 0.85;
            transform: scale(1.05) translateZ(0);
          }
        }

        @keyframes touchRipple {
          0% {
            transform: scale(1);
            opacity: 0.6;
          }
          100% {
            transform: scale(1.5);
            opacity: 0;
          }
        }

        .globe-flag-glow::before {
          content: '';
          position: absolute;
          inset: -4px;
          border-radius: 6px;
          background: radial-gradient(circle, var(--glow-color) 0%, transparent 70%);
          opacity: 0.4;
          z-index: -1;
          pointer-events: none;
        }

        .globe-flag-completed::before {
          content: '';
          position: absolute;
          inset: -6px;
          border-radius: 8px;
          background: radial-gradient(circle, var(--glow-color) 0%, transparent 70%);
          opacity: 0.6;
          z-index: -1;
          pointer-events: none;
        }

        @media (max-width: 767px) {
          .globe-flag-glow::before,
          .globe-flag-completed::before {
            opacity: 0.3;
          }
        }

        .globe-flag-appear {
          animation: flagAppear 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }

        @media (prefers-reduced-motion: reduce) {
          .globe-flag-appear {
            animation: flagAppearSimple 0.3s ease-out both;
          }
          .globe-flag-selected {
            animation: none;
          }
        }

        .globe-flag-selected {
          animation: selectedPulse 2s ease-in-out infinite;
        }

        .globe-touch-ripple {
          position: absolute;
          inset: 0;
          border-radius: 6px;
          background: radial-gradient(circle, var(--glow-color) 0%, transparent 70%);
          animation: touchRipple 0.6s ease-out;
          pointer-events: none;
        }

        .globe-flag-hover {
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease-out;
          will-change: transform;
        }

        @media (max-width: 767px) {
          .globe-flag-hover {
            will-change: auto;
          }
          .globe-pole-transition {
            will-change: auto;
          }
        }

        .globe-pole-transition {
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          will-change: transform;
        }

        .globe-flag-no-zoom {
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
          -webkit-touch-callout: none;
          user-select: none;
        }

        @keyframes previewFadeIn {
          0% {
            opacity: 0;
            transform: translateY(8px) scale(0.95);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes previewFadeOut {
          0% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
          100% {
            opacity: 0;
            transform: translateY(8px) scale(0.95);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          @keyframes previewFadeIn {
            0% { opacity: 0; }
            100% { opacity: 1; }
          }
          @keyframes previewFadeOut {
            0% { opacity: 1; }
            100% { opacity: 0; }
          }
        }

        .preview-card-enter {
          animation: previewFadeIn 200ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        .preview-card-exit {
          animation: previewFadeOut 150ms ease-out forwards;
        }

        @keyframes globePulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }

        .globe-skeleton {
          animation: globePulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        @keyframes sparkleFloat {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
            opacity: 0.6;
          }
          50% {
            transform: translateY(-10px) rotate(180deg);
            opacity: 1;
          }
        }

        .sparkle-float {
          animation: sparkleFloat 3s ease-in-out infinite;
        }

        @keyframes gradientShift {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        .gradient-text {
          background: linear-gradient(135deg, hsl(270, 75%, 60%), hsl(180, 65%, 55%), hsl(145, 70%, 50%));
          background-size: 200% 200%;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: gradientShift 4s ease infinite;
        }
      `;
      document.head.appendChild(style);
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
      <div className="min-h-screen bg-gradient-elf-secondary" role="main" aria-live="polite" aria-busy="true">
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
                  <div className="globe-skeleton w-96 h-96 md:w-[600px] md:h-[600px] rounded-full bg-blue-400/30" />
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
                        <div className="w-72 h-3 bg-white/30 rounded-full overflow-hidden mx-auto border-2 border-white/50">
                          <div className="h-full bg-gradient-to-r from-green-400 to-teal-400 transition-all duration-300" style={{ width: `${loadProgress}%` }} />
                        </div>
                        <p className="text-white/90 text-base font-semibold">{loadProgress}% complete</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  if (!destinationsLoading && !progressLoading && destinations.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-elf-secondary" role="main">
        <header className="bg-white/20 backdrop-blur-lg border-b-2 border-white/30 sticky top-0 z-10">
          <nav className="max-w-7xl mx-auto px-4 py-4 md:py-6 flex items-center justify-between">
            <button
              onClick={() => setLocation('/dashboard')}
              className="flex items-center gap-2 bg-white/40 hover:bg-white/60 backdrop-blur px-4 py-2 rounded-full font-bold text-gray-800 transition-all hover:scale-105 active:scale-95"
              data-testid="button-back-to-dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <h1 className="font-display font-extrabold text-white text-2xl md:text-3xl tracking-wide drop-shadow-lg">
              FIND YOUR ELF
            </h1>
            <div className="w-24" />
          </nav>
        </header>

        <main className="max-w-7xl mx-auto p-4 md:p-8">
          <div className="bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] p-10 md:p-12 text-center border-4 border-blue-100">
            <GlobeIcon className="w-20 h-20 mx-auto text-blue-400 mb-6" />
            <h2 className="font-display font-bold text-3xl text-gray-900 mb-4">
              No Destinations Available
            </h2>
            <p className="text-gray-600 font-semibold text-lg mb-8">
              Check back soon for new adventures!
            </p>
            <button
              onClick={() => setLocation('/dashboard')}
              className="bg-gradient-to-r from-blue-500 to-teal-500 text-white font-bold px-10 py-4 rounded-full shadow-[0_10px_30px_-10px_rgba(0,0,0,0.2)] hover:scale-105 active:scale-95 transition-all"
              data-testid="button-back-to-dashboard-empty"
            >
              BACK TO DASHBOARD
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-elf-secondary" role="main">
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

      <header className="bg-white/30 backdrop-blur-lg border-b-4 border-white/40 sticky top-0 z-10 shadow-lg">
        <nav className="max-w-7xl mx-auto px-4 py-4 md:py-6 flex items-center justify-between gap-4">
          <button
            onClick={() => setLocation('/dashboard')}
            className="flex items-center gap-2 bg-white/50 hover:bg-white/70 backdrop-blur px-5 py-3 rounded-full font-bold text-gray-800 transition-all hover:scale-105 active:scale-95 shadow-md border-2 border-white/60"
            aria-label="Back to dashboard"
            data-testid="button-back-to-dashboard"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            <span className="hidden sm:inline">Back</span>
          </button>
          
          <div className="flex items-center gap-3">
            <Sparkles className="w-6 h-6 md:w-7 md:h-7 text-yellow-400 sparkle-float" style={{ animationDelay: '0s' }} aria-hidden="true" />
            <h1 className="font-display font-extrabold text-2xl md:text-4xl tracking-wider gradient-text">
              FIND YOUR ELF
            </h1>
            <Sparkles className="w-6 h-6 md:w-7 md:h-7 text-yellow-400 sparkle-float" style={{ animationDelay: '1.5s' }} aria-hidden="true" />
          </div>
          
          <div className="w-24 md:w-28" />
        </nav>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-8 space-y-10">
        <DestinationPreviewCard 
          point={hoveredPoint!} 
          position={mousePosition}
          progressData={hoveredPoint?.progress}
          globalStatus={globalStatus}
        />

        <section 
          className="bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] p-8 md:p-12 space-y-8 border-4 border-blue-200 relative overflow-hidden"
          aria-labelledby="globe-heading"
        >
          <div className="absolute top-0 left-0 w-20 h-20 border-l-4 border-t-4 border-green-400 rounded-tl-3xl opacity-40" aria-hidden="true" />
          <div className="absolute top-0 right-0 w-20 h-20 border-r-4 border-t-4 border-teal-400 rounded-tr-3xl opacity-40" aria-hidden="true" />
          <div className="absolute bottom-0 left-0 w-20 h-20 border-l-4 border-b-4 border-blue-400 rounded-bl-3xl opacity-40" aria-hidden="true" />
          <div className="absolute bottom-0 right-0 w-20 h-20 border-r-4 border-b-4 border-purple-400 rounded-br-3xl opacity-40" aria-hidden="true" />

          <div className="text-center space-y-4 relative">
            <div className="flex items-center justify-center gap-3">
              <Sparkles className="w-7 h-7 text-green-500 sparkle-float" style={{ animationDelay: '0.5s' }} aria-hidden="true" />
              <h2 
                id="globe-heading" 
                className="font-display font-extrabold text-3xl md:text-4xl bg-gradient-to-r from-[hsl(270,75%,60%)] via-[hsl(180,65%,55%)] to-[hsl(145,70%,50%)] bg-clip-text text-transparent"
              >
                WHERE IS YOUR ELF HIDING?
              </h2>
              <Sparkles className="w-7 h-7 text-teal-500 sparkle-float" style={{ animationDelay: '2s' }} aria-hidden="true" />
            </div>
            <p className="text-gray-700 font-semibold text-lg max-w-2xl mx-auto" role="doc-subtitle">
              {globeError 
                ? 'Explore destinations from the list below' 
                : 'Click on a flag to discover a new destination and meet your elf!'}
            </p>
          </div>

          <div className="relative">
            {!globeError ? (
              <div 
                className={`relative flex items-center justify-center ${isMobile ? 'h-[600px]' : 'h-[800px]'}`}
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
                  
                  // Enhanced globe material properties with custom shader for day/night
                  globeMaterial={
                    (() => {
                      const THREE = (window as any).THREE;
                      if (THREE) {
                        // Load textures
                        const textureLoader = new THREE.TextureLoader();
                        const dayTexture = textureLoader.load('//unpkg.com/three-globe/example/img/earth-blue-marble.jpg');
                        const nightTexture = textureLoader.load('//unpkg.com/three-globe/example/img/earth-night.jpg');
                        const bumpMap = textureLoader.load('//unpkg.com/three-globe/example/img/earth-topology.png');
                        
                        // Create custom shader material for day/night blend
                        const customMaterial = new THREE.ShaderMaterial({
                          uniforms: {
                            dayTexture: { value: dayTexture },
                            nightTexture: { value: nightTexture },
                            bumpMap: { value: bumpMap },
                            bumpScale: { value: 0.05 },
                            sunDirection: { value: new THREE.Vector3(1, 0, 0) },
                          },
                          vertexShader: `
                            varying vec2 vUv;
                            varying vec3 vNormal;
                            varying vec3 vPosition;
                            uniform sampler2D bumpMap;
                            uniform float bumpScale;
                            
                            void main() {
                              vUv = uv;
                              vNormal = normalize(normalMatrix * normal);
                              vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
                              
                              vec3 newPosition = position + normal * texture2D(bumpMap, uv).r * bumpScale;
                              gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
                            }
                          `,
                          fragmentShader: `
                            uniform sampler2D dayTexture;
                            uniform sampler2D nightTexture;
                            uniform vec3 sunDirection;
                            varying vec2 vUv;
                            varying vec3 vNormal;
                            varying vec3 vPosition;
                            
                            void main() {
                              vec3 dayColor = texture2D(dayTexture, vUv).rgb;
                              vec3 nightColor = texture2D(nightTexture, vUv).rgb;
                              
                              // Calculate how much this fragment faces the sun
                              vec3 normal = normalize(vNormal);
                              float intensity = dot(normal, normalize(sunDirection));
                              
                              // Smooth transition between day and night
                              float mixValue = smoothstep(-0.1, 0.1, intensity);
                              
                              // Mix day and night textures
                              vec3 color = mix(nightColor * 1.5, dayColor, mixValue);
                              
                              gl_FragColor = vec4(color, 1.0);
                            }
                          `,
                        });
                        
                        // Update sun direction based on time
                        const now = new Date();
                        const hours = now.getUTCHours();
                        const minutes = now.getUTCMinutes();
                        const timeRatio = (hours + minutes / 60) / 24;
                        const sunAngle = timeRatio * Math.PI * 2;
                        customMaterial.uniforms.sunDirection.value.set(
                          Math.cos(sunAngle),
                          Math.sin(sunAngle / 2),
                          Math.sin(sunAngle)
                        );
                        
                        return customMaterial;
                      }
                      return undefined;
                    })()
                  }
                  
                  htmlElementsData={globePoints}
                  htmlElement={(d: any) => {
                    const isSelected = selectedDestination === d.id;
                    const sizes = isMobile ? (isSelected ? POLE_SIZES.mobile.selected : POLE_SIZES.mobile.normal) : (isSelected ? POLE_SIZES.desktop.selected : POLE_SIZES.desktop.normal);
                    const flagSizes = isMobile ? (isSelected ? FLAG_SIZES.mobile.selected : FLAG_SIZES.mobile.normal) : (isSelected ? FLAG_SIZES.desktop.selected : FLAG_SIZES.desktop.normal);
                    
                    const container = document.createElement('div');
                    container.className = 'globe-flag-no-zoom';
                    container.style.cssText = `
                      display: flex;
                      flex-direction: column;
                      align-items: center;
                      cursor: ${d.locked ? 'not-allowed' : 'pointer'};
                      transform: translateY(-${sizes.base}px);
                      pointer-events: all;
                    `;
                    
                    const pole = document.createElement('div');
                    pole.className = 'globe-pole-transition';
                    pole.style.cssText = `
                      width: 4px;
                      height: ${sizes.base}px;
                      background: ${d.locked ? 'linear-gradient(to bottom, rgba(107, 114, 128, 0.6), transparent)' : 'linear-gradient(to bottom, rgba(59, 130, 246, 0.8), transparent)'};
                      margin-bottom: 4px;
                      border-radius: 2px;
                    `;
                    container.appendChild(pole);
                    
                    const countryCode = d.countryCode || getCountryCode(d.country);
                    const flagUrl = countryCode ? getFlagUrl(countryCode, 'w80') : null;
                    
                    const flagContainer = document.createElement('div');
                    flagContainer.className = `globe-flag-appear globe-flag-hover ${isSelected ? 'globe-flag-selected' : ''} ${d.completed ? 'globe-flag-completed' : 'globe-flag-glow'}`;
                    flagContainer.style.cssText = `
                      position: relative;
                      border-radius: 6px;
                      overflow: hidden;
                      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
                      border: ${isSelected ? '3px' : '2px'} solid ${d.locked ? '#9CA3AF' : d.completed ? '#10B981' : '#3B82F6'};
                      --glow-color: ${d.locked ? '#9CA3AF' : d.completed ? '#10B981' : '#3B82F6'};
                      min-width: ${flagSizes.minTouch}px;
                      min-height: ${flagSizes.minTouch}px;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      animation-delay: ${d.index * 0.1}s;
                    `;
                    
                    if (flagUrl) {
                      const img = document.createElement('img');
                      img.src = flagUrl;
                      img.alt = `${d.country} flag`;
                      img.style.cssText = `
                        width: ${flagSizes.width}px;
                        height: ${flagSizes.height}px;
                        display: block;
                        object-fit: cover;
                        opacity: ${d.locked ? '0.5' : '1'};
                      `;
                      flagContainer.appendChild(img);
                    }
                    
                    if (d.locked) {
                      const lockOverlay = document.createElement('div');
                      lockOverlay.style.cssText = `
                        position: absolute;
                        inset: 0;
                        background: rgba(0, 0, 0, 0.3);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        pointer-events: none;
                      `;
                      lockOverlay.innerHTML = `<span style="font-size: ${isMobile ? '12px' : '14px'}; font-weight: bold; color: white;">LOCKED</span>`;
                      flagContainer.appendChild(lockOverlay);
                    }
                    
                    container.appendChild(flagContainer);
                    
                    container.addEventListener('mouseenter', (e) => {
                      if (!isMobile) {
                        handlePointHover(d, e as MouseEvent);
                        pole.style.height = `${sizes.hover}px`;
                      }
                    });
                    
                    container.addEventListener('mouseleave', () => {
                      if (!isMobile) {
                        handlePointHover(null);
                        pole.style.height = `${sizes.base}px`;
                      }
                    });
                    
                    container.addEventListener('touchstart', (e) => {
                      e.stopPropagation();
                      if (!d.locked) {
                        setTouchedPoint(d.id);
                        const ripple = document.createElement('div');
                        ripple.className = 'globe-touch-ripple';
                        flagContainer.appendChild(ripple);
                        setTimeout(() => ripple.remove(), 600);
                      }
                    }, { passive: true });
                    
                    container.setAttribute('role', 'button');
                    container.setAttribute('aria-label', `${d.flag} ${d.name}, ${d.country}${d.locked ? ' - Locked' : ''}`);
                    container.tabIndex = d.locked ? -1 : 0;
                    container.title = `${d.flag} ${d.name} - ${d.country}`;
                    
                    container.addEventListener('click', () => {
                      if (!d.locked) {
                        handlePointClick(d);
                      }
                    });
                    
                    return container;
                  }}
                  
                  enablePointerInteraction={true}
                  
                  animateIn={true}
                />
              </div>
            ) : (
              <div className="text-center py-20">
                <img src={globeIcon} alt="Globe" className="w-64 h-64 mx-auto mb-6 opacity-50" />
                <p className="text-gray-600 font-semibold text-lg">
                  3D globe not available. View destinations below.
                </p>
              </div>
            )}

            <div 
              className="flex flex-wrap justify-center gap-6 pt-6" 
              role="list" 
              aria-label="Destination status legend"
            >
              <div className="flex items-center gap-2 bg-white/60 px-4 py-2 rounded-full shadow-md border-2 border-purple-200" role="listitem">
                <div className="w-4 h-4 rounded-full shadow-md" style={{ backgroundColor: '#8B5CF6' }} aria-hidden="true" />
                <span className="text-sm font-bold text-gray-800">Not Started</span>
              </div>
              <div className="flex items-center gap-2 bg-white/60 px-4 py-2 rounded-full shadow-md border-2 border-blue-200" role="listitem">
                <div className="w-4 h-4 rounded-full shadow-md" style={{ backgroundColor: '#3B82F6' }} aria-hidden="true" />
                <span className="text-sm font-bold text-gray-800">In Progress</span>
              </div>
              <div className="flex items-center gap-2 bg-white/60 px-4 py-2 rounded-full shadow-md border-2 border-green-200" role="listitem">
                <div className="w-4 h-4 rounded-full shadow-md" style={{ backgroundColor: '#10B981' }} aria-hidden="true" />
                <span className="text-sm font-bold text-gray-800">Completed</span>
              </div>
              <div className="flex items-center gap-2 bg-white/60 px-4 py-2 rounded-full shadow-md border-2 border-gray-200" role="listitem">
                <div className="w-4 h-4 rounded-full shadow-md" style={{ backgroundColor: '#6B7280' }} aria-hidden="true" />
                <span className="text-sm font-bold text-gray-800">Locked</span>
              </div>
            </div>
          </div>
        </section>

        {selected && !selected.locked && (
          <>
            {/* Backdrop overlay */}
            <div 
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 animate-in fade-in duration-300"
              onClick={() => {
                setSelectedDestination(null);
                announceToScreenReader(`Closed details for ${selected.name}`);
              }}
              aria-hidden="true"
            />
            
            {/* Modal dialog */}
            <div 
              ref={detailsModalRef}
              role="dialog"
              aria-labelledby="destination-title"
              aria-describedby="destination-description"
              aria-modal="true"
              className={`
                bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] space-y-8 relative border-4 border-blue-200
                ${isMobile 
                  ? 'fixed bottom-0 left-0 right-0 p-8 rounded-t-3xl rounded-b-none animate-in slide-in-from-bottom-full duration-500 z-50 max-h-[75vh] overflow-y-auto' 
                  : 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 p-10 animate-in fade-in-0 zoom-in-95 duration-500 z-50 max-w-2xl w-full mx-4'
                }
              `}
              data-testid="card-destination-details"
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                setSelectedDestination(null);
                announceToScreenReader(`Closed details for ${selected.name}`);
                setTimeout(() => {
                  destinationRefs.current.get(selected.id)?.focus();
                }, 100);
                return;
              }

              if (e.key === 'Tab') {
                const modal = detailsModalRef.current;
                if (!modal) return;

                const focusableElements = modal.querySelectorAll<HTMLElement>(
                  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
                );
                
                const firstElement = focusableElements[0];
                const lastElement = focusableElements[focusableElements.length - 1];

                if (e.shiftKey) {
                  if (document.activeElement === firstElement) {
                    e.preventDefault();
                    lastElement?.focus();
                  }
                } else {
                  if (document.activeElement === lastElement) {
                    e.preventDefault();
                    firstElement?.focus();
                  }
                }
              }
            }}
          >
            <button
              ref={closeButtonRef}
              onClick={() => {
                setSelectedDestination(null);
                announceToScreenReader(`Closed details for ${selected.name}`);
                setTimeout(() => {
                  destinationRefs.current.get(selected.id)?.focus();
                }, 100);
              }}
              className={`
                absolute top-5 right-5 p-3 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300
                focus:outline-none focus:ring-4 focus:ring-blue-400 transition-all shadow-md hover:shadow-lg hover:scale-110 active:scale-95
                ${isMobile ? 'w-11 h-11' : 'w-14 h-14'}
              `}
              aria-label={`Close details for ${selected.name}`}
              data-testid="button-close-destination-details"
            >
              <X className={`${isMobile ? 'w-5 h-5' : 'w-7 h-7'} mx-auto text-gray-700`} aria-hidden="true" />
              <VisuallyHidden>Close</VisuallyHidden>
            </button>
            
            <div className="text-center space-y-5">
              <span className={`inline-block animate-in zoom-in-50 duration-500 ${isMobile ? 'text-6xl' : 'text-7xl'} drop-shadow-lg`} aria-hidden="true">
                {selected.flag}
              </span>
              <div>
                <h3 id="destination-title" className={`font-display font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent ${isMobile ? 'text-3xl' : 'text-4xl'}`}>
                  {selected.name}
                </h3>
                <p className={`text-gray-700 font-bold mt-2 ${isMobile ? 'text-base' : 'text-lg'}`}>
                  {selected.country}
                </p>
              </div>
              <p id="destination-description" className={`font-semibold text-blue-600 italic max-w-2xl mx-auto bg-blue-50 px-6 py-3 rounded-2xl border-2 border-blue-200 ${isMobile ? 'text-base' : 'text-lg'}`}>
                "{selected.greeting}"
              </p>
            </div>

            <div className="space-y-6">
              <h4 className={`text-center font-display font-extrabold text-gray-900 ${isMobile ? 'text-xl' : 'text-2xl'}`}>
                Learning Rounds
              </h4>
              <div 
                className={`flex justify-center ${isMobile ? 'gap-3' : 'gap-4'}`}
                role="list"
                aria-label="Learning rounds progress"
              >
                {ROUNDS.map((round, index) => {
                  const roundProgress = progressMap[selected.id];
                  const isComplete = roundProgress?.roundsCompleted?.some(
                    (r) => r.round === round
                  ) || false;
                  
                  const nextRound = getNextAvailableRound(
                    roundProgress,
                    globalStatus?.currentGlobalRound || 'flag',
                    false
                  );
                  const isCurrent = nextRound?.round === round && !nextRound?.isComplete;
                  const isGloballyLocked = nextRound?.round === round && nextRound?.isGloballyLocked;
                  const isLocked = !isComplete && !isCurrent;

                  const roundStatus = isComplete ? 'completed' : 
                                     isCurrent && isGloballyLocked ? 'locked globally' :
                                     isCurrent ? 'available' : 'locked';

                  const RoundIcon = ROUND_ICONS[round];
                  const colors = ROUND_COLORS[round];

                  return (
                    <TooltipProvider key={round}>
                      <Tooltip delayDuration={300}>
                        <TooltipTrigger asChild>
                          <div
                            role="listitem"
                            aria-label={`${ROUND_LABELS[round]} round, ${roundStatus}`}
                            className={`flex flex-col items-center ${isMobile ? 'gap-2' : 'gap-3'} cursor-help`}
                            data-testid={`round-indicator-${round}`}
                          >
                            <div
                              className={`
                                ${isMobile ? 'w-12 h-12' : 'w-16 h-16'} 
                                rounded-full flex items-center justify-center font-bold shadow-lg border-[3px]
                                transition-all duration-300
                                ${isComplete ? `bg-gradient-to-br from-green-400 to-green-600 text-white scale-110 border-green-700` : ''}
                                ${isCurrent && !isGloballyLocked ? `bg-gradient-to-br ${colors.bg} text-white scale-110 ${isMobile ? 'ring-3' : 'ring-4'} ${colors.glow} ${colors.border} ${prefersReducedMotion ? '' : 'animate-pulse'}` : ''}
                                ${isCurrent && isGloballyLocked ? 'bg-gradient-to-br from-gray-200 to-gray-300 text-gray-500 border-gray-400' : ''}
                                ${isLocked ? 'bg-gradient-to-br from-gray-200 to-gray-300 text-gray-500 border-gray-400' : ''}
                              `}
                              aria-hidden="true"
                            >
                              {isComplete ? (
                                <CheckCircle2 className={isMobile ? 'w-6 h-6' : 'w-8 h-8'} />
                              ) : isCurrent ? (
                                isGloballyLocked ? (
                                  <Lock className={isMobile ? 'w-5 h-5' : 'w-6 h-6'} />
                                ) : (
                                  <RoundIcon className={isMobile ? 'w-5 h-5' : 'w-6 h-6'} />
                                )
                              ) : (
                                <Lock className={isMobile ? 'w-5 h-5' : 'w-6 h-6'} />
                              )}
                            </div>
                            <span className={`font-bold text-gray-800 text-center ${isMobile ? 'text-xs' : 'text-sm'}`}>
                              {ROUND_LABELS[round].split(' ')[0]}
                            </span>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent 
                          side="top" 
                          className="bg-gray-900 text-white px-4 py-3 rounded-xl shadow-xl border-2 border-gray-700 max-w-xs"
                        >
                          <div className="space-y-1">
                            <p className="font-bold text-sm">{ROUND_LABELS[round]}</p>
                            <p className="text-xs text-gray-300 font-semibold capitalize">{roundStatus}</p>
                            {isGloballyLocked && (
                              <p className="text-xs text-yellow-300 mt-2">
                                Complete this round on all destinations to unlock
                              </p>
                            )}
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  );
                })}
              </div>
              
              <div className="text-center bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-3 rounded-2xl border-2 border-blue-200">
                <p className="text-base font-bold text-gray-800" role="status" aria-live="polite">
                  {getRoundProgress(progressMap[selected.id])} of 5 rounds completed
                </p>
              </div>
            </div>

            {(() => {
              const nextRound = getNextAvailableRound(
                progressMap[selected.id],
                globalStatus?.currentGlobalRound || 'flag',
                false
              );
              const RoundIcon = nextRound && !nextRound.isComplete ? ROUND_ICONS[nextRound.round] : null;
              const roundColors = nextRound && !nextRound.isComplete ? ROUND_COLORS[nextRound.round] : null;
              const buttonText = nextRound?.isComplete 
                ? 'ALL ROUNDS COMPLETE'
                : nextRound?.isGloballyLocked
                ? `${ROUND_LABELS[nextRound.round]} - LOCKED`
                : nextRound
                ? `START ${ROUND_LABELS[nextRound.round].toUpperCase()}`
                : 'START QUEST';

              return (
                <button
                  ref={startQuestButtonRef}
                  className={`
                    w-full font-extrabold rounded-full shadow-[0_10px_30px_-10px_rgba(0,0,0,0.3)] 
                    transition-all border-[3px]
                    focus:outline-none focus:ring-4 
                    ${isMobile ? 'text-lg min-h-[56px] py-4' : 'text-xl min-h-[64px] py-5'}
                    ${nextRound?.isComplete 
                      ? 'bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white border-green-600 focus:ring-green-400 hover:scale-105 active:scale-95'
                      : nextRound?.isGloballyLocked
                      ? 'bg-gradient-to-r from-gray-400 to-gray-500 text-white border-gray-600 cursor-not-allowed opacity-75'
                      : roundColors
                      ? `bg-gradient-to-r ${roundColors.bg} hover:opacity-90 text-white ${roundColors.border} focus:ring-4 ${roundColors.glow} hover:scale-105 active:scale-95`
                      : 'bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white border-green-600 focus:ring-green-400 hover:scale-105 active:scale-95'
                    }
                  `}
                  onClick={nextRound?.isGloballyLocked ? undefined : handleStartQuest}
                  disabled={nextRound?.isGloballyLocked}
                  aria-label={`${buttonText} for ${selected.name}`}
                  data-testid="button-start-quest"
                >
                  <div className="flex items-center justify-center gap-2">
                    {RoundIcon && !nextRound?.isGloballyLocked && <RoundIcon className="w-6 h-6" />}
                    {nextRound?.isGloballyLocked && <Lock className="w-6 h-6" />}
                    <span>{buttonText}</span>
                  </div>
                </button>
              );
            })()}
          </div>
          </>
        )}

        <div className="flex items-center justify-center gap-4 py-4" aria-hidden="true">
          <div className="h-1 w-24 bg-gradient-to-r from-transparent via-blue-400 to-transparent rounded-full" />
          <Star className="w-6 h-6 text-blue-400" />
          <div className="h-1 w-24 bg-gradient-to-r from-transparent via-blue-400 to-transparent rounded-full" />
        </div>

        <section className="space-y-6" aria-labelledby="destinations-heading" id="destinations-list">
          <div className="text-center">
            <h3 id="destinations-heading" className={`font-display font-extrabold bg-gradient-to-r from-purple-600 to-teal-600 bg-clip-text text-transparent ${isMobile ? 'text-2xl' : 'text-3xl'}`}>
              All Destinations
            </h3>
            <p className="text-gray-600 font-semibold mt-2">
              Choose your next adventure
            </p>
          </div>
          
          <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 ${isMobile ? 'gap-5' : 'gap-7'}`} role="list">
            {destinationsWithStatus.map((dest, index) => {
              const roundsCompleted = getRoundProgress(progressMap[dest.id]);
              const isCompleted = dest.completed || progressMap[dest.id]?.roundStatus === 'completed';
              const isInProgress = !isCompleted && progressMap[dest.id]?.roundStatus === 'in_progress';
              const status = isCompleted ? 'Completed' : 
                            isInProgress ? 'In Progress' : 'Not Started';
              const ariaLabel = `${dest.name}, ${dest.country}. ${dest.locked ? 'Locked. Complete previous destination to unlock.' : `Status: ${status}. ${roundsCompleted} of 5 rounds completed. ${dest.greeting}`}`;
              
              const nextRound = globalStatus ? getNextAvailableRound(
                progressMap[dest.id],
                globalStatus.currentGlobalRound,
                dest.locked
              ) : null;

              const RoundIcon = nextRound && !nextRound.isComplete ? ROUND_ICONS[nextRound.round] : null;
              const roundColor = nextRound && !nextRound.isComplete ? ROUND_COLORS[nextRound.round] : null;
              
              return (
                <button
                  key={dest.id}
                  ref={(el) => {
                    if (el && !dest.locked) {
                      destinationRefs.current.set(dest.id, el);
                    }
                  }}
                  role="button"
                  aria-label={ariaLabel}
                  aria-pressed={selectedDestination === dest.id}
                  aria-disabled={dest.locked}
                  tabIndex={dest.locked ? -1 : 0}
                  className={`
                    bg-white rounded-3xl shadow-[0_10px_30px_-10px_rgba(0,0,0,0.2)] text-left transition-all border-[3px]
                    focus:outline-none focus:ring-4 focus:ring-blue-400 focus:ring-offset-2
                    ${isMobile ? 'p-5 min-h-[140px] active:scale-[0.98]' : 'p-7 hover:scale-105 hover:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.25)]'}
                    ${selectedDestination === dest.id
                      ? 'ring-4 ring-blue-500 scale-105 border-blue-400'
                      : dest.locked
                      ? 'opacity-50 cursor-not-allowed border-gray-300'
                      : isCompleted
                      ? 'border-green-300 bg-gradient-to-br from-white to-green-50'
                      : isInProgress
                      ? 'border-blue-300 bg-gradient-to-br from-white to-blue-50'
                      : 'border-purple-300 bg-gradient-to-br from-white to-purple-50'
                    }
                  `}
                  style={{ touchAction: isMobile ? 'manipulation' : 'auto' }}
                  onClick={() => {
                    if (!dest.locked) {
                      if (isCompleted) {
                        // Navigate to awards page for completed destinations
                        setLocation(`/awards/${dest.id}`);
                        announceToScreenReader(`Viewing your awards and scores for ${dest.name}, ${dest.country}`);
                      } else {
                        // Start quest for incomplete destinations
                        setLocation(`/quest/${dest.id}`);
                        announceToScreenReader(`Starting quest for ${dest.name}, ${dest.country}`);
                      }
                    }
                  }}
                  onKeyDown={(e) => {
                    if (dest.locked) return;
                    
                    const unlockedDests = destinationsWithStatus.filter(d => !d.locked);
                    const currentIndex = unlockedDests.findIndex(d => d.id === dest.id);
                    
                    switch (e.key) {
                      case 'Enter':
                      case ' ':
                        e.preventDefault();
                        if (isCompleted) {
                          // Navigate to awards page for completed destinations
                          setLocation(`/awards/${dest.id}`);
                          announceToScreenReader(`Viewing your awards and scores for ${dest.name}, ${dest.country}`);
                        } else {
                          // Start quest for incomplete destinations
                          setLocation(`/quest/${dest.id}`);
                          announceToScreenReader(`Starting quest for ${dest.name}, ${dest.country}`);
                        }
                        break;
                      case 'ArrowRight':
                      case 'ArrowDown':
                        e.preventDefault();
                        if (currentIndex < unlockedDests.length - 1) {
                          destinationRefs.current.get(unlockedDests[currentIndex + 1].id)?.focus();
                        }
                        break;
                      case 'ArrowLeft':
                      case 'ArrowUp':
                        e.preventDefault();
                        if (currentIndex > 0) {
                          destinationRefs.current.get(unlockedDests[currentIndex - 1].id)?.focus();
                        }
                        break;
                      case 'Home':
                        e.preventDefault();
                        destinationRefs.current.get(unlockedDests[0]?.id)?.focus();
                        break;
                      case 'End':
                        e.preventDefault();
                        destinationRefs.current.get(unlockedDests[unlockedDests.length - 1]?.id)?.focus();
                        break;
                    }
                  }}
                  disabled={dest.locked}
                  data-testid={`card-globe-destination-${dest.id}`}
                >
                  <div className="space-y-5">
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-6xl drop-shadow-md">{dest.flag}</span>
                      {isCompleted && (
                        <Badge className="bg-gradient-to-r from-green-500 to-green-600 text-white font-bold text-sm px-3 py-1.5 shadow-md border-2 border-green-700">
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                          Completed
                        </Badge>
                      )}
                      {!isCompleted && isInProgress && (
                        <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold text-sm px-3 py-1.5 shadow-md border-2 border-blue-700">
                          <Circle className="w-3.5 h-3.5 mr-1" fill="currentColor" />
                          In Progress
                        </Badge>
                      )}
                      {dest.locked && (
                        <Badge className="bg-gradient-to-r from-gray-400 to-gray-500 text-white font-bold text-sm px-3 py-1.5 shadow-md border-2 border-gray-600 flex items-center gap-1">
                          <Lock className="w-3.5 h-3.5" />
                          Locked
                        </Badge>
                      )}
                    </div>
                    
                    <div>
                      <h3 className="font-display font-bold text-2xl text-gray-900">
                        {dest.name}
                      </h3>
                      <p className="text-sm text-gray-600 font-semibold mt-1.5">
                        {dest.country}
                      </p>
                    </div>

                    {!dest.locked && (
                      <div className="space-y-3">
                        <p className="text-sm font-semibold text-blue-600 italic bg-blue-50 px-4 py-2 rounded-xl border-2 border-blue-200">
                          "{dest.greeting}"
                        </p>

                        {nextRound && !nextRound.isComplete && RoundIcon && roundColor && (
                          <div className={`flex items-center gap-2 bg-gradient-to-r ${roundColor.bg} text-white px-3 py-2 rounded-xl shadow-md border-2 ${roundColor.border}`}>
                            <RoundIcon className="w-4 h-4 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-bold opacity-90">
                                {nextRound.isGloballyLocked ? 'Locked:' : 'Next:'}
                              </p>
                              <p className="text-sm font-bold truncate">{ROUND_LABELS[nextRound.round]}</p>
                            </div>
                            {nextRound.isGloballyLocked && <Lock className="w-4 h-4 flex-shrink-0" />}
                          </div>
                        )}

                        {nextRound?.isComplete && (
                          <div className="flex items-center gap-2 bg-gradient-to-r from-green-400 to-green-600 text-white px-3 py-2 rounded-xl shadow-md border-2 border-green-700">
                            <CheckCircle2 className="w-4 h-4" />
                            <p className="text-sm font-bold">All Rounds Complete!</p>
                          </div>
                        )}

                        <TooltipProvider>
                          <div className="flex gap-2">
                            {ROUNDS.map((round) => {
                              const isComplete = progressMap[dest.id]?.roundsCompleted?.some(
                                (r) => r.round === round
                              );
                              const isCurrent = nextRound?.round === round && !nextRound?.isComplete;
                              const isGloballyLocked = nextRound?.round === round && nextRound?.isGloballyLocked;
                              const roundStatus = isComplete ? 'Completed' : 
                                                 isCurrent && isGloballyLocked ? 'Locked Globally' :
                                                 isCurrent ? 'Available' : 
                                                 'Not Started';
                              
                              const dotColor = isComplete ? 'bg-green-500 ring-2 ring-green-300' : 
                                             isCurrent && !isGloballyLocked ? `${ROUND_COLORS[round].text.replace('text-', 'bg-')} ring-2 ${ROUND_COLORS[round].glow.replace('ring-', 'ring-2 ring-')} animate-pulse` :
                                             'bg-gray-300';
                              
                              return (
                                <Tooltip key={round} delayDuration={300}>
                                  <TooltipTrigger asChild>
                                    <div
                                      className={`w-2.5 h-2.5 rounded-full cursor-help transition-transform hover:scale-150 shadow-sm ${dotColor}`}
                                    />
                                  </TooltipTrigger>
                                  <TooltipContent 
                                    side="top" 
                                    className="bg-gray-900 text-white px-4 py-2.5 rounded-xl shadow-xl border-2 border-gray-700"
                                  >
                                    <div className="flex items-center gap-2">
                                      {isComplete ? (
                                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                                      ) : isCurrent && !isGloballyLocked ? (
                                        <Circle className="w-4 h-4 text-blue-400" fill="currentColor" />
                                      ) : (
                                        <Lock className="w-4 h-4 text-gray-400" />
                                      )}
                                      <div>
                                        <p className="font-bold text-sm">{ROUND_LABELS[round]}</p>
                                        <p className="text-xs text-gray-300 font-semibold">{roundStatus}</p>
                                      </div>
                                    </div>
                                  </TooltipContent>
                                </Tooltip>
                              );
                            })}
                          </div>
                        </TooltipProvider>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
