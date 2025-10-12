import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { ArrowLeft, Compass, Lock, CheckCircle2, Circle, Globe as GlobeIcon, Loader2, X, MapPin, Star } from "lucide-react";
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

// Destination Preview Card Component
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
      
      let x = position.x + 20; // Offset from cursor
      let y = position.y - 20;
      
      // Smart positioning: keep card in viewport
      if (x + cardRect.width > viewportWidth - 20) {
        x = position.x - cardRect.width - 20; // Position to left of cursor
      }
      if (y + cardRect.height > viewportHeight - 20) {
        y = viewportHeight - cardRect.height - 20; // Position above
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
                     progressData?.roundStatus === 'in_progress' ? <Circle className="w-4 h-4 text-blue-500 fill-blue-500" /> :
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
      <div className="bg-white rounded-lg shadow-2xl border-2 border-gray-200 p-4 max-w-xs">
        <div className="flex items-start gap-3">
          {flagUrl && (
            <img 
              src={flagUrl} 
              alt={`${point.country} flag`}
              className="w-12 h-9 rounded object-cover flex-shrink-0 border border-gray-200"
            />
          )}
          <div className="flex-1 min-w-0">
            <h4 className="font-display font-bold text-gray-900 text-sm truncate">
              {point.name}
            </h4>
            <p className="text-xs text-gray-500 truncate">{point.country}</p>
          </div>
        </div>

        {!point.locked && (
          <>
            <p className="text-xs text-blue-600 italic mt-2 line-clamp-2">
              "{point.greeting}"
            </p>
            
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1">
                  {statusIcon}
                  <span className="font-semibold text-gray-700">{statusText}</span>
                </div>
                <span className="text-gray-500">{roundsCompleted}/5 rounds</span>
              </div>
              <ProgressBar value={progressPercentage} className="h-1.5" />
            </div>
          </>
        )}

        {point.locked && (
          <div className="mt-2 flex items-center gap-1 text-xs text-gray-500">
            <Lock className="w-3 h-3" />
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
  
  // Detect reduced motion preference for accessibility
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

  // Calculate all flag URLs to preload
  const flagUrlsToPreload = useMemo(() => {
    if (!destinations.length) return [];
    
    const urls: string[] = [];
    destinations.forEach(dest => {
      const countryCode = dest.countryCode || getCountryCode(dest.country);
      if (countryCode) {
        // Preload both sizes: normal (w80) and selected (w160)
        // This ensures instant display when switching between states
        urls.push(getFlagUrl(countryCode, 'w80'));
        urls.push(getFlagUrl(countryCode, 'w160'));
      }
    });
    return urls;
  }, [destinations]);

  // Preload flag images for instant display
  // The browser automatically caches images loaded via the Image() constructor,
  // so when we use the same URLs in the DOM, they're served from cache instantly.
  // Flagcdn.com also sets appropriate cache-control headers for efficient caching.
  const { loadingState: imagesLoadingState, isImageLoaded, hasImageError, loadProgress } = useImagePreloader(flagUrlsToPreload);

  // Announce to screen readers
  const announceToScreenReader = useCallback((message: string) => {
    setStatusMessage(message);
    // Clear after announcement to allow same message to be announced again
    setTimeout(() => setStatusMessage(''), 100);
  }, []);

  // Auto-focus close button when modal opens
  useEffect(() => {
    if (selectedDestination && closeButtonRef.current) {
      setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 300); // Delay to allow modal animation
    }
  }, [selectedDestination]);

  useEffect(() => {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    
    if (!gl) {
      console.warn('WebGL not supported, using fallback');
      setGlobeError(true);
    }

    // Inject CSS animations for globe markers - GPU-optimized with mobile & reduced motion support
    const styleId = 'globe-animations';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        /* GPU-friendly appearance animation - uses only transform and opacity */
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

        /* Simplified animation for reduced motion */
        @keyframes flagAppearSimple {
          0% {
            opacity: 0;
          }
          100% {
            opacity: 1;
          }
        }

        /* GPU-friendly pulse for selected destination only - uses only opacity and scale */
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

        /* Touch ripple effect for mobile */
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

        /* Static glow effect using pseudo-element - no animation */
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

        /* Completed destination gets static enhanced glow */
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

        /* Mobile: reduced glow effects for performance */
        @media (max-width: 767px) {
          .globe-flag-glow::before,
          .globe-flag-completed::before {
            opacity: 0.3;
          }
        }

        .globe-flag-appear {
          animation: flagAppear 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }

        /* Simplified animation for reduced motion preference */
        @media (prefers-reduced-motion: reduce) {
          .globe-flag-appear {
            animation: flagAppearSimple 0.3s ease-out both;
          }
          .globe-flag-selected {
            animation: none;
          }
        }

        /* Only selected destination gets pulse animation */
        .globe-flag-selected {
          animation: selectedPulse 2s ease-in-out infinite;
        }

        /* Touch ripple effect */
        .globe-touch-ripple {
          position: absolute;
          inset: 0;
          border-radius: 6px;
          background: radial-gradient(circle, var(--glow-color) 0%, transparent 70%);
          animation: touchRipple 0.6s ease-out;
          pointer-events: none;
        }

        /* Explicit transition properties for 60fps performance */
        .globe-flag-hover {
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease-out;
          will-change: transform;
        }

        /* Mobile: reduce will-change usage for better performance */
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

        /* Prevent double-tap zoom on flags */
        .globe-flag-no-zoom {
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
          -webkit-touch-callout: none;
          user-select: none;
        }

        /* Preview card animations */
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

        /* Simplified for reduced motion */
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

        /* Globe loading skeleton pulse */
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
        
        // Check if already centered (within threshold of 5 degrees)
        const latDiff = Math.abs((pov?.lat || 0) - targetPOV.lat);
        const lngDiff = Math.abs((pov?.lng || 0) - targetPOV.lng);
        const isAlreadyCentered = latDiff < 5 && lngDiff < 5;
        
        // Only rotate if not already centered
        if (!isAlreadyCentered) {
          const duration = prefersReducedMotion ? 500 : 1200; // Respect reduced motion preference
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
    index, // Add index for staggered animations
  }));

  const selected = destinationsWithStatus.find(d => d.id === selectedDestination);

  // Show loading screen with skeleton while data or images are loading
  if (destinationsLoading || progressLoading || imagesLoadingState === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-sky" role="main" aria-live="polite" aria-busy="true">
        <header className="bg-white/20 backdrop-blur border-b border-white/30 sticky top-0 z-10">
          <nav className="max-w-7xl mx-auto px-4 py-3 md:py-4 flex items-center justify-between">
            <div className="bg-white/30 rounded-full px-4 py-2 w-24 h-10" />
            <h1 className="font-display font-extrabold text-white text-xl">FIND YOUR ELF</h1>
            <div className="w-24" />
          </nav>
        </header>

        <main className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
          <section className="card-3d p-4 md:p-8">
            <div className="space-y-4">
              <div className="text-center space-y-3">
                <Skeleton className="h-8 w-96 mx-auto" />
                <Skeleton className="h-4 w-[500px] mx-auto" />
              </div>

              <div className="relative w-full flex items-center justify-center" style={{ height: isMobile ? '600px' : '800px' }}>
                <div className="relative w-full h-full flex items-center justify-center">
                  <div className="globe-skeleton w-96 h-96 md:w-[600px] md:h-[600px] rounded-full bg-blue-400/30" />
                  {destinationsLoading || progressLoading ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center space-y-2">
                        <Loader2 className="w-12 h-12 text-white animate-spin mx-auto" />
                        <p className="text-white font-semibold">Loading destinations...</p>
                      </div>
                    </div>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center space-y-2">
                        <Loader2 className="w-12 h-12 text-white animate-spin mx-auto" />
                        <p className="text-white font-semibold">Preloading flag images...</p>
                        <div className="w-64 h-2 bg-white/20 rounded-full overflow-hidden mx-auto">
                          <div className="h-full bg-white transition-all duration-300" style={{ width: `${loadProgress}%` }} />
                        </div>
                        <p className="text-white/80 text-sm">{loadProgress}% complete</p>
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

  // Empty state when no destinations are available
  if (!destinationsLoading && !progressLoading && destinations.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-sky">
        <header className="bg-white/20 backdrop-blur border-b border-white/30 sticky top-0 z-10">
          <nav className="max-w-7xl mx-auto px-4 py-3 md:py-4 flex items-center justify-between">
            <button
              className="bg-white/20 hover:bg-white/30 text-white rounded-full px-4 py-2 font-semibold transition-all flex items-center gap-2"
              onClick={() => setLocation('/dashboard')}
              data-testid="button-back-to-dashboard"
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </button>
            <h1 className="font-display font-extrabold text-white text-xl">FIND YOUR ELF</h1>
            <div className="w-24" />
          </nav>
        </header>

        <main className="max-w-7xl mx-auto p-4 md:p-8 py-12">
          <div className="text-center space-y-6" data-testid="empty-state-destinations">
            <div className="w-32 h-32 mx-auto bg-white/20 rounded-full flex items-center justify-center">
              <GlobeIcon className="w-16 h-16 text-white" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-display font-bold text-white">No Destinations Available</h2>
              <p className="text-white/80 max-w-md mx-auto">
                It looks like there are no destinations set up yet. Please check back later or contact support.
              </p>
            </div>
            <button
              className="btn-pill-action"
              onClick={() => setLocation('/dashboard')}
              data-testid="button-back-from-empty"
            >
              Back to Dashboard
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-sky">
      {/* Skip Link for keyboard navigation */}
      <a
        ref={skipLinkRef}
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-blue-600 focus:text-white focus:rounded-md focus:ring-4 focus:ring-blue-300"
        data-testid="link-skip-to-content"
      >
        Skip to main content
      </a>

      {/* ARIA Live Region for status announcements */}
      <div 
        aria-live="polite" 
        aria-atomic="true" 
        className="sr-only" 
        role="status"
        data-testid="status-announcer"
      >
        {statusMessage}
      </div>

      <header className="bg-white/20 backdrop-blur border-b border-white/30 sticky top-0 z-10" role="banner">
        <nav className="max-w-7xl mx-auto px-4 py-3 md:py-4 flex items-center justify-between" aria-label="Main navigation">
          <button
            className={`
              bg-white/20 hover:bg-white/30 text-white rounded-full font-semibold transition-all flex items-center gap-2
              focus:outline-none focus:ring-4 focus:ring-blue-300
              ${isMobile ? 'px-3 py-2 text-sm min-h-[44px]' : 'px-4 py-2'}
            `}
            onClick={() => setLocation('/dashboard')}
            data-testid="button-back-to-dashboard"
            aria-label="Go back to dashboard"
          >
            <ArrowLeft className={isMobile ? 'w-4 h-4' : 'w-5 h-5'} aria-hidden="true" />
            {!isMobile && 'Back'}
          </button>
          <h1 className={`font-display font-extrabold text-white ${isMobile ? 'text-base' : 'text-xl'}`}>
            FIND YOUR ELF
          </h1>
          <div className={isMobile ? 'w-12' : 'w-24'} aria-hidden="true" />
        </nav>
      </header>

      <main id="main-content" className="max-w-7xl mx-auto p-4 md:p-8 space-y-8" role="main">
        <section className="card-3d p-4 md:p-8" aria-labelledby="globe-heading">
          <div className="space-y-4">
            <div className="text-center space-y-3">
              <div className="flex items-center justify-center gap-3">
                <Compass className="w-6 h-6 text-blue-600" aria-hidden="true" />
                <h2 id="globe-heading" className="text-2xl md:text-3xl font-display font-extrabold text-gray-900">
                  WHERE IS YOUR ELF HIDING?
                </h2>
              </div>
              <p className="text-gray-600 font-semibold" role="doc-subtitle">
                {globeError 
                  ? 'Select a destination below to start your adventure. Use Tab to navigate through destinations, arrow keys to move between them, and Enter or Space to select.'
                  : 'Click or tap on a destination marker to start your adventure. Keyboard users: Tab through the destination list below and press Enter to select.'
                }
              </p>
            </div>

            {globeError ? (
              <div className="flex flex-col items-center justify-center py-8" data-testid="container-globe-fallback" style={{ height: isMobile ? '600px' : '800px' }}>
                <div className="relative">
                  <img 
                    src={globeIcon} 
                    alt="Interactive Globe" 
                    className="w-96 h-96 md:w-[600px] md:h-[600px] object-contain"
                    data-testid="img-globe-fallback"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <GlobeIcon className="w-48 h-48 md:w-64 md:h-64 text-blue-500/20" />
                  </div>
                </div>
                <p className="text-sm text-gray-500 mt-4 max-w-md text-center">
                  3D globe unavailable in this environment. Use the destination list below to explore.
                </p>
              </div>
            ) : (
              <div 
                className="relative w-full flex items-center justify-center" 
                style={{ height: isMobile ? '600px' : '800px' }} 
                data-testid="container-globe-3d"
              >
                {/* Hover Preview Card */}
                {hoveredPoint && !isMobile && mousePosition && (
                  <DestinationPreviewCard
                    point={hoveredPoint}
                    position={mousePosition}
                    progressData={progressMap[hoveredPoint.id]}
                  />
                )}

                <GlobeGL
                  ref={globeEl}
                  globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
                  backgroundColor="rgba(0,0,0,0)"
                  
                  htmlElementsData={globePoints}
                  htmlLat="lat"
                  htmlLng="lng"
                  htmlAltitude={0}
                  htmlElement={(d: any) => {
                    const container = document.createElement('div');
                    container.style.position = 'relative';
                    container.style.display = 'flex';
                    container.style.flexDirection = 'column';
                    container.style.alignItems = 'center';
                    container.style.cursor = d.locked ? 'not-allowed' : 'pointer';
                    
                    // Mobile/desktop detection for responsive sizing (default to desktop if undefined)
                    const deviceType: 'mobile' | 'desktop' = isMobile ? 'mobile' : 'desktop';
                    
                    // Determine marker status
                    const isCompleted = d.completed;
                    const isInProgress = d.progress?.roundStatus === 'in_progress';
                    const isSelected = d.id === selectedDestination;
                    const isTouched = d.id === touchedPoint;
                    
                    // Use responsive pole sizes based on device with fallbacks
                    const poleSizes = POLE_SIZES[deviceType] || POLE_SIZES.desktop;
                    const poleSize = (isSelected ? poleSizes.selected : poleSizes.normal) || { base: 35, hover: 45 };
                    
                    // Pin pole/stick going into the earth - uses transform for height changes
                    const pole = document.createElement('div');
                    pole.style.width = '4px';
                    pole.style.height = `${poleSize?.base || 35}px`;
                    pole.style.background = `linear-gradient(to bottom, ${d.color}, transparent)`;
                    pole.style.borderRadius = '2px';
                    pole.style.marginBottom = '-2px';
                    pole.className = 'globe-pole-transition';
                    pole.dataset.baseHeight = String(poleSize?.base || 35);
                    pole.dataset.hoverHeight = String(poleSize?.hover || 45);
                    
                    // Get country code for flag image
                    const countryCode = d.countryCode || getCountryCode(d.country);
                    
                    // Use responsive flag sizes based on device with fallbacks
                    const flagSizes = FLAG_SIZES[deviceType] || FLAG_SIZES.desktop;
                    const flagSize = (isSelected ? flagSizes.selected : flagSizes.normal) || { width: 45, height: 34, minTouch: 45 };
                    const flagUrl = countryCode ? getFlagUrl(countryCode, isSelected ? 'w160' : 'w80') : null;
                    
                    // Check if image is preloaded and available
                    const useImage = flagUrl && isImageLoaded(flagUrl) && !hasImageError(flagUrl);
                    
                    // Staggered animation delay for appearance only
                    const animationDelay = `${d.index * 0.1}s`;
                    
                    if (useImage && flagUrl) {
                      // Use preloaded image
                      const flag = document.createElement('img');
                      flag.src = flagUrl;
                      flag.alt = `${d.country} flag`;
                      flag.style.width = `${flagSize?.width || 45}px`;
                      flag.style.height = `${flagSize?.height || 34}px`;
                      flag.style.objectFit = 'cover';
                      flag.style.borderRadius = '4px';
                      flag.style.border = `2px solid ${d.color}`;
                      flag.style.position = 'relative';
                      flag.style.setProperty('--glow-color', d.color);
                      flag.style.filter = d.locked ? 'grayscale(100%) opacity(0.5)' : 'none';
                      flag.style.pointerEvents = 'none';
                      
                      // Mobile: ensure minimum touch target size (44x44px)
                      if (isMobile) {
                        flag.style.minWidth = `${flagSize?.minTouch || 44}px`;
                        flag.style.minHeight = `${flagSize?.minTouch || 44}px`;
                        flag.style.touchAction = 'manipulation';
                      }
                      
                      // Base classes: appearance animation + hover transition
                      let flagClasses = 'globe-flag-appear globe-flag-hover';
                      
                      // Only selected destination gets pulse animation
                      if (isSelected && !d.locked) {
                        flagClasses += ' globe-flag-selected';
                      }
                      
                      // Static glow effects (no animation) for visual status
                      if (!d.locked) {
                        if (isCompleted) {
                          flagClasses += ' globe-flag-completed';
                        } else if (isInProgress || isSelected) {
                          flagClasses += ' globe-flag-glow';
                        }
                      }
                      
                      flag.className = flagClasses;
                      flag.style.animationDelay = animationDelay;
                      
                      container.appendChild(flag);
                      
                      // Touch event handlers for mobile
                      if (isMobile) {
                        container.addEventListener('touchstart', (e) => {
                          if (!d.locked) {
                            e.preventDefault();
                            setTouchedPoint(d.id);
                            flag.style.transform = 'scale(1.15) translateZ(0)';
                            pole.style.height = `${poleSize?.hover || 45}px`;
                            
                            // Trigger haptic feedback if available
                            if ('vibrate' in navigator) {
                              navigator.vibrate(10);
                            }
                          }
                        }, { passive: false });
                        
                        container.addEventListener('touchend', (e) => {
                          if (!d.locked) {
                            e.preventDefault();
                            setTimeout(() => setTouchedPoint(null), 200);
                            flag.style.transform = '';
                            pole.style.height = `${poleSize?.base || 35}px`;
                          }
                        }, { passive: false });
                      } else {
                        // Desktop hover effects - only transform on hover
                        container.addEventListener('mouseenter', (e: MouseEvent) => {
                          if (!d.locked) {
                            flag.style.transform = 'scale(1.15) translateZ(0)';
                            pole.style.height = `${poleSize?.hover || 45}px`;
                            handlePointHover(d, e);
                          }
                        });

                        container.addEventListener('mousemove', (e: MouseEvent) => {
                          if (!d.locked) {
                            handlePointHover(d, e);
                          }
                        });
                        
                        container.addEventListener('mouseleave', () => {
                          flag.style.transform = '';
                          pole.style.height = `${poleSize?.base || 35}px`;
                          handlePointHover(null);
                          setMousePosition(null);
                        });
                      }
                    } else {
                      // Fallback to emoji flag
                      const emojiFlag = document.createElement('div');
                      emojiFlag.innerHTML = d.flag;
                      emojiFlag.style.fontSize = isMobile 
                        ? (isSelected ? '36px' : '32px') 
                        : (isSelected ? '40px' : '32px');
                      emojiFlag.style.lineHeight = '1';
                      emojiFlag.style.position = 'relative';
                      emojiFlag.style.setProperty('--glow-color', d.color);
                      emojiFlag.style.filter = d.locked ? 'grayscale(100%) opacity(0.5)' : 'none';
                      emojiFlag.style.pointerEvents = 'none';
                      
                      // Mobile: ensure minimum touch target size
                      if (isMobile) {
                        emojiFlag.style.minWidth = `${flagSize?.minTouch || 44}px`;
                        emojiFlag.style.minHeight = `${flagSize?.minTouch || 44}px`;
                        emojiFlag.style.display = 'flex';
                        emojiFlag.style.alignItems = 'center';
                        emojiFlag.style.justifyContent = 'center';
                        emojiFlag.style.touchAction = 'manipulation';
                      }
                      
                      // Base classes: appearance animation + hover transition
                      let emojiFlagClasses = 'globe-flag-appear globe-flag-hover';
                      
                      // Only selected destination gets pulse animation
                      if (isSelected && !d.locked) {
                        emojiFlagClasses += ' globe-flag-selected';
                      }
                      
                      // Static glow effects (no animation) for visual status
                      if (!d.locked) {
                        if (isCompleted) {
                          emojiFlagClasses += ' globe-flag-completed';
                        } else if (isInProgress || isSelected) {
                          emojiFlagClasses += ' globe-flag-glow';
                        }
                      }
                      
                      emojiFlag.className = emojiFlagClasses;
                      emojiFlag.style.animationDelay = animationDelay;
                      
                      container.appendChild(emojiFlag);
                      
                      // Touch event handlers for mobile
                      if (isMobile) {
                        container.addEventListener('touchstart', (e) => {
                          if (!d.locked) {
                            e.preventDefault();
                            setTouchedPoint(d.id);
                            emojiFlag.style.transform = 'scale(1.15) translateZ(0)';
                            pole.style.height = `${poleSize?.hover || 45}px`;
                            
                            // Trigger haptic feedback if available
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
                            pole.style.height = `${poleSize?.base || 35}px`;
                          }
                        }, { passive: false });
                      } else {
                        // Desktop hover effects - only transform on hover
                        container.addEventListener('mouseenter', (e: MouseEvent) => {
                          if (!d.locked) {
                            emojiFlag.style.transform = 'scale(1.15) translateZ(0)';
                            pole.style.height = `${poleSize?.hover || 45}px`;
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
                          pole.style.height = `${poleSize?.base || 35}px`;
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

            <div 
              className="flex flex-wrap justify-center gap-4 pt-4" 
              role="list" 
              aria-label="Destination status legend"
            >
              <div className="flex items-center gap-2" role="listitem">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#8B5CF6' }} aria-hidden="true" />
                <span className="text-sm font-semibold text-gray-700">Not Started</span>
              </div>
              <div className="flex items-center gap-2" role="listitem">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#3B82F6' }} aria-hidden="true" />
                <span className="text-sm font-semibold text-gray-700">In Progress</span>
              </div>
              <div className="flex items-center gap-2" role="listitem">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#10B981' }} aria-hidden="true" />
                <span className="text-sm font-semibold text-gray-700">Completed</span>
              </div>
              <div className="flex items-center gap-2" role="listitem">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#6B7280' }} aria-hidden="true" />
                <span className="text-sm font-semibold text-gray-700">Locked</span>
              </div>
            </div>
          </div>
        </section>

        {selected && !selected.locked && (
          <div 
            ref={detailsModalRef}
            role="dialog"
            aria-labelledby="destination-title"
            aria-describedby="destination-description"
            aria-modal="true"
            className={`
              card-3d space-y-6 relative
              ${isMobile 
                ? 'fixed bottom-0 left-0 right-0 p-6 rounded-t-3xl rounded-b-none animate-in slide-in-from-bottom-full duration-500 z-30 max-h-[70vh] overflow-y-auto' 
                : 'p-8 animate-in fade-in-0 slide-in-from-bottom-4 duration-500'
              }
            `}
            data-testid="card-destination-details"
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                setSelectedDestination(null);
                announceToScreenReader(`Closed details for ${selected.name}`);
                // Return focus to the destination card
                setTimeout(() => {
                  destinationRefs.current.get(selected.id)?.focus();
                }, 100);
                return;
              }

              // Focus trap: Tab cycling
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
            {/* Close button */}
            <button
              ref={closeButtonRef}
              onClick={() => {
                setSelectedDestination(null);
                announceToScreenReader(`Closed details for ${selected.name}`);
                // Return focus to the destination card
                setTimeout(() => {
                  destinationRefs.current.get(selected.id)?.focus();
                }, 100);
              }}
              className={`
                absolute top-4 right-4 p-2 rounded-full bg-gray-100 hover:bg-gray-200 
                focus:outline-none focus:ring-4 focus:ring-blue-400 transition-all
                ${isMobile ? 'w-10 h-10' : 'w-12 h-12'}
              `}
              aria-label={`Close details for ${selected.name}`}
              data-testid="button-close-destination-details"
            >
              <X className={`${isMobile ? 'w-5 h-5' : 'w-6 h-6'} mx-auto`} aria-hidden="true" />
              <VisuallyHidden>Close</VisuallyHidden>
            </button>
            <div className="text-center space-y-4">
              <span className={`inline-block animate-in zoom-in-50 duration-500 ${isMobile ? 'text-5xl' : 'text-6xl'}`} aria-hidden="true">
                {selected.flag}
              </span>
              <div>
                <h3 id="destination-title" className={`font-display font-extrabold text-gray-900 ${isMobile ? 'text-2xl' : 'text-3xl'}`}>
                  {selected.name}
                </h3>
                <p className={`text-gray-600 font-semibold mt-2 ${isMobile ? 'text-sm' : ''}`}>
                  {selected.country}
                </p>
              </div>
              <p id="destination-description" className={`font-semibold text-blue-600 italic max-w-2xl mx-auto ${isMobile ? 'text-base' : 'text-lg'}`}>
                "{selected.greeting}"
              </p>
            </div>

            <div className="space-y-4">
              <h4 className={`text-center font-display font-bold text-gray-900 ${isMobile ? 'text-lg' : 'text-xl'}`}>
                Learning Rounds
              </h4>
              <div 
                className={`flex justify-center ${isMobile ? 'gap-2' : 'gap-3'}`}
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
                      className={`flex flex-col items-center ${isMobile ? 'gap-1' : 'gap-2'}`}
                      data-testid={`round-indicator-${round}`}
                    >
                      <div
                        className={`
                          ${isMobile ? 'w-10 h-10' : 'w-12 h-12'} 
                          rounded-full flex items-center justify-center font-bold
                          transition-all duration-300
                          ${isComplete ? 'bg-green-500 text-white scale-110' : ''}
                          ${isCurrent ? `bg-blue-500 text-white scale-110 ${isMobile ? 'ring-2' : 'ring-4'} ring-blue-300 ${prefersReducedMotion ? '' : 'animate-pulse'}` : ''}
                          ${isLocked ? 'bg-gray-300 text-gray-500' : ''}
                        `}
                        aria-hidden="true"
                      >
                        {isComplete ? (
                          <CheckCircle2 className={isMobile ? 'w-5 h-5' : 'w-6 h-6'} />
                        ) : isCurrent ? (
                          <Circle className={isMobile ? 'w-5 h-5' : 'w-6 h-6'} fill-current />
                        ) : (
                          <span className={isMobile ? 'text-xs' : 'text-sm'}>{index + 1}</span>
                        )}
                      </div>
                      <span className={`font-semibold text-gray-700 text-center ${isMobile ? 'text-[10px]' : 'text-xs'}`}>
                        {ROUND_LABELS[round]}
                      </span>
                    </div>
                  );
                })}
              </div>
              
              <div className="text-center">
                <p className="text-sm font-semibold text-gray-600" role="status" aria-live="polite">
                  {getRoundProgress(progressMap[selected.id])} of 5 rounds completed
                </p>
              </div>
            </div>

            <button
              ref={startQuestButtonRef}
              className={`btn-pill-action w-full focus:outline-none focus:ring-4 focus:ring-blue-400 ${isMobile ? 'text-lg min-h-[50px]' : 'text-xl'}`}
              onClick={handleStartQuest}
              aria-label={`${progressMap[selected.id]?.roundStatus === 'in_progress' ? 'Continue quest' : 'Start quest'} for ${selected.name}`}
              data-testid="button-start-quest"
            >
              {progressMap[selected.id]?.roundStatus === 'in_progress' 
                ? 'CONTINUE QUEST' 
                : 'START QUEST'}
            </button>
          </div>
        )}

        <section className="space-y-4" aria-labelledby="destinations-heading">
          <h3 id="destinations-heading" className={`text-center font-display font-bold text-gray-900 ${isMobile ? 'text-xl' : 'text-2xl'}`}>
            All Destinations
          </h3>
          <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 ${isMobile ? 'gap-4' : 'gap-6'}`} role="list">
            {destinationsWithStatus.map((dest, index) => {
              const roundsCompleted = getRoundProgress(progressMap[dest.id]);
              const status = dest.completed ? 'Completed' : 
                            progressMap[dest.id]?.roundStatus === 'in_progress' ? 'In Progress' : 'Not Started';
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
                    card-3d text-left transition-all
                    focus:outline-none focus:ring-4 focus:ring-blue-400 focus:ring-offset-2
                    ${isMobile ? 'p-4 min-h-[120px] active:scale-[0.98]' : 'p-6 hover:scale-105'}
                    ${selectedDestination === dest.id
                      ? 'ring-4 ring-blue-500 scale-105'
                      : dest.locked
                      ? 'opacity-60 cursor-not-allowed'
                      : ''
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
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <span className="text-5xl">{dest.flag}</span>
                    {dest.completed && (
                      <Badge className="bg-green-500 text-white font-bold">
                        Completed
                      </Badge>
                    )}
                    {dest.locked && (
                      <Badge className="bg-gray-400 text-white font-bold flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        Locked
                      </Badge>
                    )}
                  </div>
                  
                  <div>
                    <h3 className="font-display font-bold text-xl text-gray-900">
                      {dest.name}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {dest.country}
                    </p>
                  </div>

                  {!dest.locked && (
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-blue-600 italic">
                        "{dest.greeting}"
                      </p>
                      <TooltipProvider>
                        <div className="flex gap-1">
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
                                    className={`w-2 h-2 rounded-full cursor-help transition-transform hover:scale-150 ${
                                      isComplete ? 'bg-green-500' : 
                                      isCurrent ? 'bg-blue-500 animate-pulse' :
                                      'bg-gray-300'
                                    }`}
                                  />
                                </TooltipTrigger>
                                <TooltipContent 
                                  side="top" 
                                  className="bg-gray-900 text-white px-3 py-2 rounded-lg shadow-xl border border-gray-700"
                                >
                                  <div className="flex items-center gap-2">
                                    {isComplete ? (
                                      <CheckCircle2 className="w-4 h-4 text-green-400" />
                                    ) : isCurrent ? (
                                      <Circle className="w-4 h-4 text-blue-400 fill-current" />
                                    ) : (
                                      <Lock className="w-4 h-4 text-gray-400" />
                                    )}
                                    <div>
                                      <p className="font-semibold text-sm">{ROUND_LABELS[round]}</p>
                                      <p className="text-xs text-gray-300">{roundStatus}</p>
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
