import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { ArrowLeft, Compass, Lock, CheckCircle2, Circle, Globe as GlobeIcon, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import GlobeGL from "react-globe.gl";
import globeIcon from "@assets/generated_images/Interactive_3D_globe_icon_69996f40.png";
import { getFlagUrl } from "@shared/countries-data";
import { useImagePreloader } from "@/hooks/useImagePreloader";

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

// Precomputed pole sizes for performance (avoid layout thrash on hover)
const POLE_SIZES = {
  normal: { base: 35, hover: 45 },
  selected: { base: 50, hover: 60 }
} as const;

// Precomputed flag sizes for performance
const FLAG_SIZES = {
  normal: { width: 45, height: 34 },
  selected: { width: 60, height: 45 }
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

export default function Globe() {
  const [, setLocation] = useLocation();
  const [selectedDestination, setSelectedDestination] = useState<string | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<GlobePoint | null>(null);
  const [globeError, setGlobeError] = useState(false);
  const globeEl = useRef<any>();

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

  useEffect(() => {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    
    if (!gl) {
      console.warn('WebGL not supported, using fallback');
      setGlobeError(true);
    }

    // Inject CSS animations for globe markers - GPU-optimized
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

        .globe-flag-appear {
          animation: flagAppear 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }

        /* Only selected destination gets pulse animation */
        .globe-flag-selected {
          animation: selectedPulse 2s ease-in-out infinite;
        }

        /* Explicit transition properties for 60fps performance */
        .globe-flag-hover {
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease-out;
          will-change: transform;
        }

        .globe-pole-transition {
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          will-change: transform;
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  const handlePointClick = useCallback((point: any) => {
    if (point && !point.locked) {
      setSelectedDestination(point.id);
      
      if (globeEl.current) {
        globeEl.current.pointOfView(
          { lat: point.lat, lng: point.lng, altitude: 1.5 },
          1000
        );
      }
    }
  }, []);

  const handlePointHover = useCallback((point: any) => {
    setHoveredPoint(point);
  }, []);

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
    locked: dest.locked,
    completed: dest.completed,
    progress: progressMap[dest.id],
    roundProgress: getRoundProgress(progressMap[dest.id]),
    color: getMarkerColor(dest.locked, progressMap[dest.id]),
    size: dest.id === selectedDestination ? 2.5 : 1.5,
    index, // Add index for staggered animations
  }));

  const selected = destinationsWithStatus.find(d => d.id === selectedDestination);

  // Show loading screen while data or images are loading
  if (destinationsLoading || progressLoading || imagesLoadingState === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-sky flex items-center justify-center">
        <div 
          className="text-center space-y-4" 
          data-testid="globe-loading"
          data-loading-state={imagesLoadingState}
          data-load-progress={loadProgress}
        >
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto" />
          {destinationsLoading || progressLoading ? (
            <p className="text-white font-semibold">Loading destinations...</p>
          ) : (
            <div className="space-y-2">
              <p className="text-white font-semibold">Preloading flag images...</p>
              <div className="w-64 h-2 bg-white/20 rounded-full overflow-hidden mx-auto">
                <div 
                  className="h-full bg-white transition-all duration-300"
                  style={{ width: `${loadProgress}%` }}
                />
              </div>
              <p className="text-white/80 text-sm">{loadProgress}% complete</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-sky">
      <header className="bg-white/20 backdrop-blur border-b border-white/30 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-full font-semibold transition-all flex items-center gap-2"
            onClick={() => setLocation('/dashboard')}
            data-testid="button-back-to-dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <h1 className="font-display font-extrabold text-xl text-white">FIND YOUR ELF</h1>
          <div className="w-24" />
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
        <div className="card-3d p-4 md:p-8">
          <div className="space-y-4">
            <div className="text-center space-y-3">
              <div className="flex items-center justify-center gap-3">
                <Compass className="w-6 h-6 text-blue-600" />
                <h2 className="text-2xl md:text-3xl font-display font-extrabold text-gray-900">
                  WHERE IS YOUR ELF HIDING?
                </h2>
              </div>
              <p className="text-gray-600 font-semibold">
                {globeError 
                  ? 'Select a destination below to start your adventure'
                  : 'Click on a destination marker to start your adventure'
                }
              </p>
            </div>

            {globeError ? (
              <div className="flex flex-col items-center justify-center py-8" data-testid="container-globe-fallback">
                <div className="relative">
                  <img 
                    src={globeIcon} 
                    alt="Interactive Globe" 
                    className="w-64 h-64 md:w-80 md:h-80 object-contain"
                    data-testid="img-globe-fallback"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <GlobeIcon className="w-32 h-32 text-blue-500/20" />
                  </div>
                </div>
                <p className="text-sm text-gray-500 mt-4 max-w-md text-center">
                  3D globe unavailable in this environment. Use the destination list below to explore.
                </p>
              </div>
            ) : (
              <div className="relative w-full flex items-center justify-center" style={{ height: '500px' }} data-testid="container-globe-3d">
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
                    
                    // Determine marker status
                    const isCompleted = d.completed;
                    const isInProgress = d.progress?.roundStatus === 'in_progress';
                    const isSelected = d.id === selectedDestination;
                    
                    // Use precomputed pole sizes
                    const poleSize = isSelected ? POLE_SIZES.selected : POLE_SIZES.normal;
                    
                    // Pin pole/stick going into the earth - uses transform for height changes
                    const pole = document.createElement('div');
                    pole.style.width = '4px';
                    pole.style.height = `${poleSize.base}px`;
                    pole.style.background = `linear-gradient(to bottom, ${d.color}, transparent)`;
                    pole.style.borderRadius = '2px';
                    pole.style.marginBottom = '-2px';
                    pole.className = 'globe-pole-transition';
                    pole.dataset.baseHeight = String(poleSize.base);
                    pole.dataset.hoverHeight = String(poleSize.hover);
                    
                    // Get country code for flag image
                    const countryCode = d.countryCode || getCountryCode(d.country);
                    
                    // Use precomputed flag sizes
                    const flagSize = isSelected ? FLAG_SIZES.selected : FLAG_SIZES.normal;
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
                      flag.style.width = `${flagSize.width}px`;
                      flag.style.height = `${flagSize.height}px`;
                      flag.style.objectFit = 'cover';
                      flag.style.borderRadius = '4px';
                      flag.style.border = `2px solid ${d.color}`;
                      flag.style.position = 'relative';
                      flag.style.setProperty('--glow-color', d.color);
                      flag.style.filter = d.locked ? 'grayscale(100%) opacity(0.5)' : 'none';
                      flag.style.pointerEvents = 'none';
                      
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
                      
                      // Hover effects - only transform on hover
                      container.addEventListener('mouseenter', () => {
                        if (!d.locked) {
                          flag.style.transform = 'scale(1.15) translateZ(0)';
                          pole.style.height = `${poleSize.hover}px`;
                          handlePointHover(d);
                        }
                      });
                      
                      container.addEventListener('mouseleave', () => {
                        flag.style.transform = '';
                        pole.style.height = `${poleSize.base}px`;
                        handlePointHover(null);
                      });
                    } else {
                      // Fallback to emoji flag
                      const emojiFlag = document.createElement('div');
                      emojiFlag.innerHTML = d.flag;
                      emojiFlag.style.fontSize = isSelected ? '40px' : '32px';
                      emojiFlag.style.lineHeight = '1';
                      emojiFlag.style.position = 'relative';
                      emojiFlag.style.setProperty('--glow-color', d.color);
                      emojiFlag.style.filter = d.locked ? 'grayscale(100%) opacity(0.5)' : 'none';
                      emojiFlag.style.pointerEvents = 'none';
                      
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
                      
                      // Hover effects - only transform on hover
                      container.addEventListener('mouseenter', () => {
                        if (!d.locked) {
                          emojiFlag.style.transform = 'scale(1.15) translateZ(0)';
                          pole.style.height = `${poleSize.hover}px`;
                          handlePointHover(d);
                        }
                      });
                      
                      container.addEventListener('mouseleave', () => {
                        emojiFlag.style.transform = '';
                        pole.style.height = `${poleSize.base}px`;
                        handlePointHover(null);
                      });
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
                
                {hoveredPoint && (
                  <div className="absolute top-4 left-1/2 transform -translate-x-1/2 pointer-events-none z-20 animate-in fade-in-0 slide-in-from-top-2 duration-200">
                    <div className="card-3d px-4 py-2 flex items-center gap-2 shadow-xl">
                      <span className="text-2xl animate-in zoom-in-50 duration-300">{hoveredPoint.flag}</span>
                      <div>
                        <p className="font-bold text-gray-900">{hoveredPoint.name}</p>
                        <p className="text-sm text-gray-600">
                          Rounds: {hoveredPoint.roundProgress}/5
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-4 pt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#8B5CF6' }} />
                <span className="text-sm font-semibold text-gray-700">Not Started</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#3B82F6' }} />
                <span className="text-sm font-semibold text-gray-700">In Progress</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#10B981' }} />
                <span className="text-sm font-semibold text-gray-700">Completed</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#6B7280' }} />
                <span className="text-sm font-semibold text-gray-700">Locked</span>
              </div>
            </div>
          </div>
        </div>

        {selected && !selected.locked && (
          <div className="card-3d p-8 space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500" data-testid="card-destination-details">
            <div className="text-center space-y-4">
              <span className="text-6xl inline-block animate-in zoom-in-50 duration-500">{selected.flag}</span>
              <div>
                <h3 className="text-3xl font-display font-extrabold text-gray-900">
                  {selected.name}
                </h3>
                <p className="text-gray-600 font-semibold mt-2">
                  {selected.country}
                </p>
              </div>
              <p className="text-lg font-semibold text-blue-600 italic max-w-2xl mx-auto">
                "{selected.greeting}"
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="text-center font-display font-bold text-gray-900 text-xl">
                Learning Rounds
              </h4>
              <div className="flex justify-center gap-3">
                {ROUNDS.map((round, index) => {
                  const roundProgress = progressMap[selected.id];
                  const isComplete = roundProgress?.roundsCompleted?.some(
                    (r) => r.round === round
                  ) || false;
                  const isCurrent = roundProgress?.round === round && 
                                   roundProgress?.roundStatus === 'in_progress';
                  const isLocked = !isComplete && !isCurrent;

                  return (
                    <div
                      key={round}
                      className="flex flex-col items-center gap-2"
                      data-testid={`round-indicator-${round}`}
                    >
                      <div
                        className={`
                          w-12 h-12 rounded-full flex items-center justify-center font-bold
                          transition-all duration-300
                          ${isComplete ? 'bg-green-500 text-white scale-110' : ''}
                          ${isCurrent ? 'bg-blue-500 text-white scale-110 ring-4 ring-blue-300 animate-pulse' : ''}
                          ${isLocked ? 'bg-gray-300 text-gray-500' : ''}
                        `}
                      >
                        {isComplete ? (
                          <CheckCircle2 className="w-6 h-6" />
                        ) : isCurrent ? (
                          <Circle className="w-6 h-6 fill-current" />
                        ) : (
                          <span className="text-sm">{index + 1}</span>
                        )}
                      </div>
                      <span className="text-xs font-semibold text-gray-700 text-center">
                        {ROUND_LABELS[round]}
                      </span>
                    </div>
                  );
                })}
              </div>
              
              <div className="text-center">
                <p className="text-sm font-semibold text-gray-600">
                  {getRoundProgress(progressMap[selected.id])} of 5 rounds completed
                </p>
              </div>
            </div>

            <button
              className="btn-pill-action w-full text-xl"
              onClick={handleStartQuest}
              data-testid="button-start-quest"
            >
              {progressMap[selected.id]?.roundStatus === 'in_progress' 
                ? 'CONTINUE QUEST' 
                : 'START QUEST'}
            </button>
          </div>
        )}

        <div className="space-y-4">
          <h3 className="text-center font-display font-bold text-gray-900 text-2xl">
            All Destinations
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {destinationsWithStatus.map((dest) => (
              <button
                key={dest.id}
                className={`card-3d p-6 text-left transition-all ${
                  selectedDestination === dest.id
                    ? 'ring-4 ring-blue-500 scale-105'
                    : dest.locked
                    ? 'opacity-60 cursor-not-allowed'
                    : 'hover:scale-105'
                }`}
                onClick={() => !dest.locked && setSelectedDestination(dest.id)}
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
                      <div className="flex gap-1">
                        {ROUNDS.map((round) => {
                          const isComplete = progressMap[dest.id]?.roundsCompleted?.some(
                            (r) => r.round === round
                          );
                          return (
                            <div
                              key={round}
                              className={`w-2 h-2 rounded-full ${
                                isComplete ? 'bg-green-500' : 'bg-gray-300'
                              }`}
                              title={ROUND_LABELS[round]}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
