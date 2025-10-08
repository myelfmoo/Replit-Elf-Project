import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { ArrowLeft, MapPin, Compass, HelpCircle } from "lucide-react";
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

  // Fetch destinations
  const { data: destinations = [], isLoading: destinationsLoading } = useQuery<Destination[]>({
    queryKey: ["/api/destinations"],
  });

  // Fetch user progress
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

  // Create a map of progress by destinationId for quick lookup
  const progressMap = progress.reduce((acc, p) => {
    acc[p.destinationId] = p;
    return acc;
  }, {} as Record<string, Progress>);

  // Determine which destinations are locked
  // First destination is always unlocked
  // Subsequent destinations unlock after previous is completed
  const destinationsWithStatus = destinations.map((dest, index) => {
    const destProgress = progressMap[dest.id];
    const completed = destProgress?.completed || false;
    
    // First destination is always unlocked
    if (index === 0) {
      return { ...dest, completed, locked: false };
    }
    
    // Check if previous destination is completed
    const prevDest = destinations[index - 1];
    const prevProgress = progressMap[prevDest?.id];
    const locked = !prevProgress?.completed;
    
    return { ...dest, completed, locked };
  });

  const selected = destinationsWithStatus.find(d => d.id === selectedDestination);

  if (destinationsLoading || progressLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading destinations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Button 
            variant="ghost" 
            onClick={() => setLocation('/dashboard')}
            data-testid="button-back-to-dashboard"
          >
            <ArrowLeft className="mr-2 w-5 h-5" />
            Back
          </Button>
          <h1 className="font-display font-bold text-xl">Find Your Elf</h1>
          <div className="w-20" /> {/* Spacer */}
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-8">
        {/* Globe Display */}
        <Card className="border-2 border-primary/30 bg-gradient-to-br from-primary/5 to-chart-2/5">
          <CardContent className="p-8 md:p-12">
            <div className="relative">
              {/* Globe Image */}
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <img 
                    src={globeIcon} 
                    alt="Interactive Globe" 
                    className="w-64 h-64 md:w-80 md:h-80 object-contain animate-pulse"
                  />
                  {/* Destination Pins Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="relative w-full h-full">
                      <MapPin className="w-6 h-6 text-chart-4 absolute top-1/3 left-1/4 animate-bounce" />
                      <MapPin className="w-6 h-6 text-chart-3 absolute top-1/2 right-1/3 animate-bounce delay-100" />
                      <MapPin className="w-6 h-6 text-primary absolute bottom-1/3 left-1/2 animate-bounce delay-200" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Hint */}
              <div className="text-center space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <Compass className="w-5 h-5 text-primary" />
                  <h2 className="text-xl md:text-2xl font-display font-bold">
                    Where is your elf hiding?
                  </h2>
                </div>
                <p className="text-muted-foreground">
                  Select a destination below to start your adventure
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Destinations List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {destinationsWithStatus.map((dest) => (
            <Card
              key={dest.id}
              className={`border-2 cursor-pointer transition-all ${
                selectedDestination === dest.id
                  ? 'border-primary bg-primary/5 shadow-lg'
                  : dest.locked
                  ? 'border-muted opacity-60'
                  : 'border-border hover-elevate'
              } ${dest.locked ? 'cursor-not-allowed' : ''}`}
              onClick={() => !dest.locked && handleDestinationClick(dest.id)}
              data-testid={`card-globe-destination-${dest.id}`}
            >
              <CardContent className="p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="text-4xl">{dest.flag}</div>
                  {dest.completed && (
                    <Badge variant="default" className="text-xs">
                      Completed
                    </Badge>
                  )}
                  {dest.locked && (
                    <Badge variant="secondary" className="text-xs">
                      Locked
                    </Badge>
                  )}
                </div>
                
                <div>
                  <h3 className="font-display font-semibold text-lg mb-1">
                    {dest.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">{dest.country}</p>
                </div>

                {!dest.locked && (
                  <div className="pt-2 border-t">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <HelpCircle className="w-4 h-4" />
                      <span className="font-character">Hint: {dest.greeting}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Selected Destination Action */}
        {selected && !selected.locked && (
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-card/95 backdrop-blur border-t animate-in slide-in-from-bottom-5 duration-300">
            <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="text-3xl">{selected.flag}</div>
                <div>
                  <h3 className="font-semibold">{selected.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {selected.greeting} - Ready for an adventure?
                  </p>
                </div>
              </div>
              <Button 
                size="lg"
                onClick={handleStartQuest}
                className="font-display font-semibold"
                data-testid="button-start-quest"
              >
                Start Quest
                <MapPin className="ml-2 w-5 h-5" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
