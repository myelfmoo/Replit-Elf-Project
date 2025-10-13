import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { ArrowLeft, Compass, Lock, CheckCircle2, Circle, Globe as GlobeIcon, Loader2, X, MapPin, Star, Sparkles } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import GlobeGL from "react-globe.gl";
import globeIcon from "@assets/generated_images/Interactive_3D_globe_icon_69996f40.png";
import { getFlagUrl } from "@shared/countries-data";
import { useImagePreloader } from "@/hooks/useImagePreloader";
import { useIsMobile } from "@/hooks/use-mobile";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

// VisuallyHidden component for screen reader-only text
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

// Map country names to ISO codes for flag images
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
  flag: 'Flag',
  capital: 'Capital',
  culture: 'Culture',
  geography: 'Geography',
  advanced: 'Advanced',
};

// Mobile-responsive pole sizes for performance (minimum 44x44px touch target)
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

// Mobile-responsive flag sizes (minimum 44x44px touch target on mobile)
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

// Destination Preview Card Component - Enhanced with 3D styling
function DestinationPreviewCard({ 
  point, 
  position,
  progressData 
}: { 
  point: GlobePoint; 
  position: { x: number; y: number } | null;
  progressData?: Progress;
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
      setLocation(`/quest/${selectedDestination}`);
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

  if (destinationsLoading || progressLoading || imagesLoadingState === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[hsl(195,85%,75%)] to-[hsl(200,80%,85%)]" role="main" aria-live="polite" aria-busy="true">
        <header className="bg-white/30 backdrop-blur-lg border-b-4 border-white/40 sticky top-0 z-10 shadow-lg">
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
                  {destinationsLoading || progressLoading ? (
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
      <div className="min-h-screen bg-gradient-to-b from-[hsl(195,85%,75%)] to-[hsl(200,80%,85%)]" role="main">
        <header className="bg-white/30 backdrop-blur-lg border-b-4 border-white/40 sticky top-0 z-10 shadow-lg">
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
    <div className="min-h-screen bg-gradient-to-b from-[hsl(195,85%,75%)] to-[hsl(200,80%,85%)]" role="main">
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

      {/* Enhanced Header with Decorative Elements */}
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
        />

        {/* Enhanced Main Globe Section with 3D Styling */}
        <section 
          className="bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] p-8 md:p-12 space-y-8 border-4 border-blue-200 relative overflow-hidden"
          aria-labelledby="globe-heading"
        >
          {/* Decorative corner accents */}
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

          {/* Globe Container with Decorative Frame */}
          <div className="relative">
            {!globeError && (
              <div className="relative w-full flex items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-teal-50 rounded-2xl border-4 border-blue-200 shadow-inner overflow-hidden" style={{ height: isMobile ? '600px' : '800px' }}>
                {/* Decorative inner frame */}
                <div className="absolute inset-4 border-2 border-dashed border-blue-300 rounded-xl pointer-events-none" aria-hidden="true" />
                
                <GlobeGL
                  ref={globeEl}
                  globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
                  bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
                  backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
                  
                  width={isMobile ? window.innerWidth - 80 : Math.min(window.innerWidth - 300, 800)}
                  height={isMobile ? 500 : 700}
                  
                  pointsData={globePoints}
                  pointLat="lat"
                  pointLng="lng"
                  pointColor="color"
                  pointAltitude={0.05}
                  pointRadius={0.5}
                  
                  htmlElementsData={globePoints}
                  htmlLat="lat"
                  htmlLng="lng"
                  htmlAltitude={0.05}
                  htmlElement={(d: any) => {
                    const container = document.createElement('div');
                    container.style.cssText = `
                      position: relative;
                      display: flex;
                      flex-direction: column;
                      align-items: center;
                      cursor: ${d.locked ? 'not-allowed' : 'pointer'};
                      pointer-events: all;
                      filter: ${d.locked ? 'grayscale(80%)' : 'none'};
                      opacity: ${d.locked ? '0.5' : '1'};
                    `;

                    const poleSize = isMobile ? POLE_SIZES.mobile : POLE_SIZES.desktop;
                    const isSelected = d.id === selectedDestination;
                    const isHovered = hoveredPoint?.id === d.id;
                    const isTouched = touchedPoint === d.id;

                    const pole = document.createElement('div');
                    pole.className = 'globe-pole-transition';
                    pole.style.cssText = `
                      width: 3px;
                      height: ${isSelected ? poleSize.selected.base : poleSize.normal.base}px;
                      background: linear-gradient(to bottom, ${d.color}, transparent);
                      margin-bottom: 2px;
                      border-radius: 2px;
                    `;

                    if (!d.locked) {
                      const flagSize = isMobile ? FLAG_SIZES.mobile : FLAG_SIZES.desktop;
                      const size = isSelected ? flagSize.selected : flagSize.normal;
                      
                      const countryCode = d.countryCode || getCountryCode(d.country);
                      const flagUrl = countryCode ? getFlagUrl(countryCode, isSelected ? 'w160' : 'w80') : null;
                      
                      const touchTarget = Math.max(size.width, size.height, size.minTouch);
                      
                      const emojiFlag = document.createElement('div');
                      emojiFlag.style.cssText = `
                        position: relative;
                        width: ${size.width}px;
                        height: ${size.height}px;
                        min-width: ${touchTarget}px;
                        min-height: ${touchTarget}px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        border-radius: 8px;
                        overflow: hidden;
                        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
                        background: white;
                        border: 3px solid ${d.color};
                        --glow-color: ${d.color};
                      `;

                      if (flagUrl && isImageLoaded(flagUrl)) {
                        const img = document.createElement('img');
                        img.src = flagUrl;
                        img.alt = `${d.country} flag`;
                        img.loading = 'eager';
                        img.style.cssText = `
                          width: 100%;
                          height: 100%;
                          object-fit: cover;
                          display: block;
                        `;
                        emojiFlag.appendChild(img);
                      } else {
                        emojiFlag.textContent = d.flag;
                        emojiFlag.style.fontSize = `${size.width * 0.6}px`;
                      }

                      const animationDelay = `${d.index * 0.1}s`;
                      
                      let emojiFlagClasses = 'globe-flag-appear globe-flag-hover globe-flag-no-zoom';
                      
                      if (isSelected) {
                        emojiFlagClasses += ' globe-flag-selected';
                      }
                      
                      if (!d.locked) {
                        const isCompleted = d.progress?.completed;
                        const isInProgress = d.progress?.roundStatus === 'in_progress';
                        
                        if (isCompleted) {
                          emojiFlagClasses += ' globe-flag-completed';
                        } else if (isInProgress || isSelected) {
                          emojiFlagClasses += ' globe-flag-glow';
                        }
                      }
                      
                      emojiFlag.className = emojiFlagClasses;
                      emojiFlag.style.animationDelay = animationDelay;
                      
                      container.appendChild(emojiFlag);
                      
                      if (isMobile) {
                        container.addEventListener('touchstart', (e) => {
                          if (!d.locked) {
                            e.preventDefault();
                            setTouchedPoint(d.id);
                            emojiFlag.style.transform = 'scale(1.15) translateZ(0)';
                            const currentPoleSize = isSelected ? poleSize.selected : poleSize.normal;
                            pole.style.height = `${currentPoleSize.hover}px`;
                            
                            if ('vibrate' in navigator) {
                              navigator.vibrate(10);
                            }
                          }
                        }, { passive: false });
                        
                        container.addEventListener('touchend', (e) => {
                          if (!d.locked) {
                            e.preventDefault();
                            setTimeout(() => setTouchedPoint(null), 200);
                            emojiFlag.style.transform = '';
                            const currentPoleSize = isSelected ? poleSize.selected : poleSize.normal;
                            pole.style.height = `${currentPoleSize.base}px`;
                          }
                        }, { passive: false });
                      } else {
                        container.addEventListener('mouseenter', (e: MouseEvent) => {
                          if (!d.locked) {
                            emojiFlag.style.transform = 'scale(1.15) translateZ(0)';
                            const currentPoleSize = isSelected ? poleSize.selected : poleSize.normal;
                            pole.style.height = `${currentPoleSize.hover}px`;
                            handlePointHover(d, e);
                          }
                        });

                        container.addEventListener('mousemove', (e: MouseEvent) => {
                          if (!d.locked) {
                            handlePointHover(d, e);
                          }
                        });
                        
                        container.addEventListener('mouseleave', () => {
                          emojiFlag.style.transform = '';
                          const currentPoleSize = isSelected ? poleSize.selected : poleSize.normal;
                          pole.style.height = `${currentPoleSize.base}px`;
                          handlePointHover(null);
                          setMousePosition(null);
                        });
                      }
                    }
                    
                    container.appendChild(pole);
                    container.title = `${d.flag} ${d.name} - ${d.country}`;
                    
                    container.addEventListener('click', () => {
                      if (!d.locked) {
                        handlePointClick(d);
                      }
                    });
                    
                    return container;
                  }}
                  
                  atmosphereColor="#3B82F6"
                  atmosphereAltitude={0.25}
                  
                  enablePointerInteraction={true}
                  
                  animateIn={true}
                />
              </div>
            )}

            {/* Enhanced Legend */}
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

        {/* Enhanced Destination Details Modal */}
        {selected && !selected.locked && (
          <div 
            ref={detailsModalRef}
            role="dialog"
            aria-labelledby="destination-title"
            aria-describedby="destination-description"
            aria-modal="true"
            className={`
              bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] space-y-8 relative border-4 border-blue-200
              ${isMobile 
                ? 'fixed bottom-0 left-0 right-0 p-8 rounded-t-3xl rounded-b-none animate-in slide-in-from-bottom-full duration-500 z-30 max-h-[75vh] overflow-y-auto' 
                : 'p-10 animate-in fade-in-0 slide-in-from-bottom-4 duration-500'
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
                  const isCurrent = roundProgress?.round === round && 
                                   roundProgress?.roundStatus === 'in_progress';
                  const isLocked = !isComplete && !isCurrent;

                  const roundStatus = isComplete ? 'completed' : isCurrent ? 'in progress' : 'locked';

                  return (
                    <div
                      key={round}
                      role="listitem"
                      aria-label={`${ROUND_LABELS[round]} round, ${roundStatus}`}
                      className={`flex flex-col items-center ${isMobile ? 'gap-2' : 'gap-3'}`}
                      data-testid={`round-indicator-${round}`}
                    >
                      <div
                        className={`
                          ${isMobile ? 'w-12 h-12' : 'w-16 h-16'} 
                          rounded-full flex items-center justify-center font-bold shadow-lg border-[3px]
                          transition-all duration-300
                          ${isComplete ? 'bg-gradient-to-br from-green-400 to-green-600 text-white scale-110 border-green-700' : ''}
                          ${isCurrent ? `bg-gradient-to-br from-blue-400 to-blue-600 text-white scale-110 ${isMobile ? 'ring-3' : 'ring-4'} ring-blue-300 border-blue-700 ${prefersReducedMotion ? '' : 'animate-pulse'}` : ''}
                          ${isLocked ? 'bg-gradient-to-br from-gray-200 to-gray-300 text-gray-500 border-gray-400' : ''}
                        `}
                        aria-hidden="true"
                      >
                        {isComplete ? (
                          <CheckCircle2 className={isMobile ? 'w-6 h-6' : 'w-8 h-8'} />
                        ) : isCurrent ? (
                          <Circle className={isMobile ? 'w-6 h-6' : 'w-8 h-8'} fill="currentColor" />
                        ) : (
                          <span className={isMobile ? 'text-sm' : 'text-base'}>{index + 1}</span>
                        )}
                      </div>
                      <span className={`font-bold text-gray-800 text-center ${isMobile ? 'text-xs' : 'text-sm'}`}>
                        {ROUND_LABELS[round]}
                      </span>
                    </div>
                  );
                })}
              </div>
              
              <div className="text-center bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-3 rounded-2xl border-2 border-blue-200">
                <p className="text-base font-bold text-gray-800" role="status" aria-live="polite">
                  {getRoundProgress(progressMap[selected.id])} of 5 rounds completed
                </p>
              </div>
            </div>

            <button
              ref={startQuestButtonRef}
              className={`
                w-full bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 
                text-white font-extrabold rounded-full shadow-[0_10px_30px_-10px_rgba(0,0,0,0.3)] 
                transition-all hover:scale-105 active:scale-95 border-[3px] border-green-600
                focus:outline-none focus:ring-4 focus:ring-green-400 
                ${isMobile ? 'text-lg min-h-[56px] py-4' : 'text-xl min-h-[64px] py-5'}
              `}
              onClick={handleStartQuest}
              aria-label={`${
                progressMap[selected.id]?.completed || progressMap[selected.id]?.roundStatus === 'completed' 
                  ? 'Review completed quest' 
                  : progressMap[selected.id]?.roundStatus === 'in_progress' 
                  ? 'Continue quest' 
                  : 'Start quest'
              } for ${selected.name}`}
              data-testid="button-start-quest"
            >
              {progressMap[selected.id]?.completed || progressMap[selected.id]?.roundStatus === 'completed'
                ? 'QUEST COMPLETE ✓'
                : progressMap[selected.id]?.roundStatus === 'in_progress' 
                ? 'CONTINUE QUEST' 
                : 'START QUEST'}
            </button>
          </div>
        )}

        {/* Decorative Separator */}
        <div className="flex items-center justify-center gap-4 py-4" aria-hidden="true">
          <div className="h-1 w-24 bg-gradient-to-r from-transparent via-blue-400 to-transparent rounded-full" />
          <Star className="w-6 h-6 text-blue-400" />
          <div className="h-1 w-24 bg-gradient-to-r from-transparent via-blue-400 to-transparent rounded-full" />
        </div>

        {/* Enhanced All Destinations Section */}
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
                      setSelectedDestination(dest.id);
                      announceToScreenReader(`Selected ${dest.name}, ${dest.country}. Status: ${status}. ${roundsCompleted} of 5 rounds completed.`);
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
                        setSelectedDestination(dest.id);
                        announceToScreenReader(`Selected ${dest.name}, ${dest.country}. Status: ${status}. ${roundsCompleted} of 5 rounds completed.`);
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
                        <TooltipProvider>
                          <div className="flex gap-2">
                            {ROUNDS.map((round) => {
                              const isComplete = progressMap[dest.id]?.roundsCompleted?.some(
                                (r) => r.round === round
                              );
                              const isCurrent = progressMap[dest.id]?.round === round && 
                                               progressMap[dest.id]?.roundStatus === 'in_progress';
                              const roundStatus = isComplete ? 'Completed' : 
                                                 isCurrent ? 'In Progress' : 
                                                 'Not Started';
                              
                              return (
                                <Tooltip key={round} delayDuration={300}>
                                  <TooltipTrigger asChild>
                                    <div
                                      className={`w-2.5 h-2.5 rounded-full cursor-help transition-transform hover:scale-150 shadow-sm ${
                                        isComplete ? 'bg-green-500 ring-2 ring-green-300' : 
                                        isCurrent ? 'bg-blue-500 animate-pulse ring-2 ring-blue-300' :
                                        'bg-gray-300'
                                      }`}
                                    />
                                  </TooltipTrigger>
                                  <TooltipContent 
                                    side="top" 
                                    className="bg-gray-900 text-white px-4 py-2.5 rounded-xl shadow-xl border-2 border-gray-700"
                                  >
                                    <div className="flex items-center gap-2">
                                      {isComplete ? (
                                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                                      ) : isCurrent ? (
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
