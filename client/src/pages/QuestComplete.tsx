import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLocation, useParams } from "wouter";
import { Trophy, Star, Package, Home } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

type Destination = {
  id: string;
  name: string;
  country: string;
  flag: string | null;
  unlocksOutfit: string | null;
  funFacts: string[] | null;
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

type InventoryItem = {
  id: string;
  userId: string;
  itemId: string;
  itemType: string;
  acquired: boolean;
  source: string;
};

export default function QuestComplete() {
  const params = useParams();
  const destinationId = params.id;
  const [, setLocation] = useLocation();

  // Fetch destination info
  const { data: destination, isLoading: destLoading } = useQuery<Destination>({
    queryKey: ["/api/destinations", destinationId],
    queryFn: async () => {
      const res = await fetch(`/api/destinations/${destinationId}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch destination");
      return res.json();
    },
    enabled: !!destinationId,
  });

  // Fetch progress
  const { data: progress, isLoading: progressLoading } = useQuery<Progress>({
    queryKey: ["/api/progress", destinationId],
    queryFn: async () => {
      const res = await fetch(`/api/progress/${destinationId}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch progress");
      return res.json();
    },
    enabled: !!destinationId,
  });

  // Fetch inventory to get the outfit details
  const { data: inventory = [] } = useQuery<InventoryItem[]>({
    queryKey: ["/api/inventory"],
  });

  if (destLoading || progressLoading) {
    return (
      <div className="min-h-screen bg-gradient-success flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-white">Loading results...</p>
        </div>
      </div>
    );
  }

  if (!destination || !progress) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">Quest data not found</p>
          <Button onClick={() => setLocation('/dashboard')}>Back to Dashboard</Button>
        </div>
      </div>
    );
  }

  // Find the unlocked outfit in inventory
  const unlockedOutfit = destination.unlocksOutfit
    ? inventory.find(item => item.itemId === destination.unlocksOutfit && item.source === 'destination')
    : null;

  // Map outfit IDs to display names (could be from a config or database)
  const outfitNames: Record<string, { name: string; emoji: string }> = {
    'dubai_traditional': { name: 'Traditional UAE Outfit', emoji: '👘' },
    'paris_beret': { name: 'Parisian Style', emoji: '🎨' },
    'tokyo_kimono': { name: 'Japanese Kimono', emoji: '🎎' },
  };

  const outfitInfo = destination.unlocksOutfit ? outfitNames[destination.unlocksOutfit] : null;

  return (
    <div className="min-h-screen bg-gradient-success flex items-center justify-center p-4">
      <div className="max-w-3xl w-full space-y-6 animate-in zoom-in-95 duration-500">
        {/* Success Header */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-2xl animate-bounce">
              <Trophy className="w-12 h-12 text-chart-4" />
            </div>
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl md:text-5xl font-display font-bold text-white drop-shadow-lg">
              Quest Complete!
            </h1>
            <div className="flex items-center justify-center gap-2">
              {destination.flag && <span className="text-3xl">{destination.flag}</span>}
              <p className="text-xl text-white/90 font-semibold">
                {destination.name}
              </p>
            </div>
          </div>
        </div>

        {/* Stats Card */}
        <Card className="border-0 shadow-2xl">
          <CardContent className="p-8 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-primary/10 rounded-lg">
                <div className="text-3xl font-display font-bold text-primary">
                  {progress.currentStep}
                </div>
                <p className="text-sm text-muted-foreground">Questions Solved</p>
              </div>
              <div className="text-center p-4 bg-chart-3/10 rounded-lg">
                <div className="text-3xl font-display font-bold text-chart-3">
                  {progress.attemptsCount}
                </div>
                <p className="text-sm text-muted-foreground">Total Attempts</p>
              </div>
            </div>

            {/* Unlocked Outfit */}
            {unlockedOutfit && outfitInfo && (
              <div className="border-2 border-primary/30 bg-primary/5 rounded-lg p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <Badge className="gap-1">
                    <Star className="w-3 h-3" />
                    New Outfit Unlocked!
                  </Badge>
                  <span className="text-4xl">{outfitInfo.emoji}</span>
                </div>
                <div>
                  <h3 className="font-display font-semibold text-lg">
                    {outfitInfo.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Added to your inventory
                  </p>
                </div>
              </div>
            )}

            {/* Fun Facts */}
            {destination.funFacts && destination.funFacts.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-display font-semibold text-lg flex items-center gap-2">
                  <Star className="w-5 h-5 text-chart-4" />
                  Did You Know?
                </h3>
                <div className="space-y-2">
                  {destination.funFacts.map((fact, index) => (
                    <div 
                      key={index}
                      className="bg-muted/50 p-3 rounded-lg text-sm animate-in fade-in-50 slide-in-from-left-5"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <span className="font-character">{fact}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button 
            size="lg"
            variant="outline"
            className="h-14 bg-white font-display font-semibold"
            onClick={() => setLocation('/inventory')}
            data-testid="button-view-inventory"
          >
            <Package className="mr-2 w-5 h-5" />
            View Outfit
          </Button>
          <Button 
            size="lg"
            className="h-14 bg-white text-primary hover:bg-white/90 font-display font-semibold"
            onClick={() => setLocation('/dashboard')}
            data-testid="button-back-home"
          >
            <Home className="mr-2 w-5 h-5" />
            Back Home
          </Button>
        </div>
      </div>
    </div>
  );
}
