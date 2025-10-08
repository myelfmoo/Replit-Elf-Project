import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { ArrowLeft, MapPin, Compass, Lock } from "lucide-react";
import globeIcon from "@assets/generated_images/Interactive_3D_globe_icon_69996f40.png";
import { useQuery } from "@tanstack/react-query";

type Destination = {
  id: string;
  name: string;
  country: string;
  flag: string;
  latitude: string;
  longitude: string;
  greeting: string;
  unlocksOutfit: string | null;
};

type Progress = {
  id: string;
  userId: string;
  destinationId: string;
  currentStep: number;
  completed: boolean;
  attemptsCount: number;
  completedAt: Date | null;
};

export default function Globe() {
  const [, setLocation] = useLocation();
  const [selectedDestination, setSelectedDestination] = useState<string | null>(null);

  const { data: destinations = [], isLoading: destinationsLoading } = useQuery<Destination[]>({
    queryKey: ["/api/destinations"],
  });

  const { data: progress = [], isLoading: progressLoading } = useQuery<Progress[]>({
    queryKey: ["/api/progress"],
  });

  const handleDestinationClick = (destId: string) => {
    setSelectedDestination(destId);
  };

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

  const selected = destinationsWithStatus.find(d => d.id === selectedDestination);

  if (destinationsLoading || progressLoading) {
    return (
      <div className="min-h-screen bg-gradient-sky flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-white font-semibold">Loading destinations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-sky">
      {/* Header */}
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

      <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-8">
        {/* Globe Display */}
        <div className="card-3d p-10 text-center">
          <div className="relative">
            <div className="flex justify-center mb-8">
              <div className="relative">
                <img 
                  src={globeIcon} 
                  alt="Interactive Globe" 
                  className="w-64 h-64 md:w-80 md:h-80 object-contain"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative w-full h-full">
                    <MapPin className="w-8 h-8 text-red-500 absolute top-1/3 left-1/4 animate-bounce" />
                    <MapPin className="w-8 h-8 text-green-500 absolute top-1/2 right-1/3 animate-bounce" style={{ animationDelay: '0.1s' }} />
                    <MapPin className="w-8 h-8 text-blue-500 absolute bottom-1/3 left-1/2 animate-bounce" style={{ animationDelay: '0.2s' }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-center gap-3">
                <Compass className="w-6 h-6 text-blue-600" />
                <h2 className="text-2xl md:text-3xl font-display font-extrabold text-gray-900">
                  WHERE IS YOUR ELF HIDING?
                </h2>
              </div>
              <p className="text-gray-600 font-semibold">
                Select a destination below to start your adventure
              </p>
            </div>
          </div>
        </div>

        {/* Destinations Grid */}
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
              onClick={() => !dest.locked && handleDestinationClick(dest.id)}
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
                  <div className="pt-2">
                    <p className="text-sm font-semibold text-blue-600 italic">
                      "{dest.greeting}"
                    </p>
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Selected Destination Details */}
        {selected && !selected.locked && (
          <div className="card-3d p-8 space-y-6 animate-in fade-in-50 duration-300">
            <div className="text-center space-y-4">
              <span className="text-6xl">{selected.flag}</span>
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

            <button
              className="btn-pill-action w-full text-xl"
              onClick={handleStartQuest}
              data-testid="button-start-quest"
            >
              START QUEST
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
