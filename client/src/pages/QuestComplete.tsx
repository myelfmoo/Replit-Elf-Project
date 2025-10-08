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

  const { data: inventory = [] } = useQuery<InventoryItem[]>({
    queryKey: ["/api/inventory"],
  });

  // Fetch API-generated fun fact based on destination
  const { data: apiFact } = useQuery<{ fact: string }>({
    queryKey: ["/api/facts/country", destination?.country],
    queryFn: async () => {
      // Map country name to country code (simplified)
      const countryCodeMap: Record<string, string> = {
        'UAE': 'AE',
        'United Arab Emirates': 'AE',
        'France': 'FR',
        'Japan': 'JP',
        'Italy': 'IT',
        'Brazil': 'BR',
        'Australia': 'AU',
      };
      
      const countryCode = countryCodeMap[destination?.country || ''];
      const res = await fetch(`/api/facts/country${countryCode ? `?countryCode=${countryCode}` : ''}`, {
        credentials: "include",
      });
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!destination?.country,
  });

  if (destLoading || progressLoading) {
    return (
      <div className="min-h-screen bg-gradient-green flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-white font-semibold">Loading results...</p>
        </div>
      </div>
    );
  }

  if (!destination || !progress) {
    return (
      <div className="min-h-screen bg-gradient-green flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-white font-semibold">Quest data not found</p>
          <button className="btn-pill-white" onClick={() => setLocation('/dashboard')}>BACK TO DASHBOARD</button>
        </div>
      </div>
    );
  }

  const unlockedOutfit = destination.unlocksOutfit
    ? inventory.find(item => item.itemId === destination.unlocksOutfit && item.source === 'destination')
    : null;

  const outfitNames: Record<string, { name: string; emoji: string }> = {
    'dubai_traditional': { name: 'Traditional UAE Outfit', emoji: '👘' },
    'paris_beret': { name: 'Parisian Style', emoji: '🎨' },
    'tokyo_kimono': { name: 'Japanese Kimono', emoji: '🎎' },
  };

  const outfitInfo = destination.unlocksOutfit ? outfitNames[destination.unlocksOutfit] : null;

  return (
    <div className="min-h-screen bg-gradient-green flex items-center justify-center p-4">
      <div className="max-w-3xl w-full space-y-8 animate-in zoom-in-95 duration-500">
        {/* Success Header */}
        <div className="text-center space-y-6">
          <div className="flex justify-center">
            <div className="w-28 h-28 bg-white rounded-full flex items-center justify-center shadow-ultra animate-bounce">
              <Trophy className="w-16 h-16 text-yellow-500" />
            </div>
          </div>
          <div className="space-y-3">
            <h1 className="text-5xl md:text-6xl font-display font-extrabold text-white drop-shadow-2xl">
              QUEST COMPLETE!
            </h1>
            <div className="flex items-center justify-center gap-3">
              {destination.flag && <span className="text-4xl">{destination.flag}</span>}
              <p className="text-2xl text-white font-bold">
                {destination.name}
              </p>
            </div>
          </div>
        </div>

        {/* Stats Card */}
        <div className="card-3d p-8 space-y-8">
          <div className="grid grid-cols-2 gap-6">
            <div className="text-center p-6 bg-blue-50 rounded-3xl">
              <div className="text-4xl font-display font-extrabold text-blue-600">
                {progress.currentStep}
              </div>
              <p className="text-sm font-bold text-gray-700 mt-2">Questions Solved</p>
            </div>
            <div className="text-center p-6 bg-green-50 rounded-3xl">
              <div className="text-4xl font-display font-extrabold text-green-600">
                {progress.attemptsCount}
              </div>
              <p className="text-sm font-bold text-gray-700 mt-2">Total Attempts</p>
            </div>
          </div>

          {/* Unlocked Outfit */}
          {unlockedOutfit && outfitInfo && (
            <div className="bg-yellow-50 rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 px-4 py-2 bg-yellow-400 text-yellow-900 rounded-full font-bold">
                  <Star className="w-4 h-4" />
                  NEW OUTFIT UNLOCKED!
                </div>
                <span className="text-5xl">{outfitInfo.emoji}</span>
              </div>
              <div>
                <h3 className="font-display font-extrabold text-2xl text-gray-900">
                  {outfitInfo.name}
                </h3>
                <p className="text-sm text-gray-600 font-semibold mt-1">
                  Added to your inventory
                </p>
              </div>
            </div>
          )}

          {/* Fun Facts */}
          {(destination.funFacts && destination.funFacts.length > 0) || apiFact?.fact ? (
            <div className="space-y-4">
              <h3 className="font-display font-extrabold text-xl text-gray-900 flex items-center gap-2">
                <Star className="w-6 h-6 text-yellow-500" />
                DID YOU KNOW?
              </h3>
              <div className="space-y-3">
                {/* Static facts from database */}
                {destination.funFacts?.map((fact, index) => (
                  <div 
                    key={index}
                    className="bg-blue-50 p-4 rounded-2xl animate-in fade-in-50 slide-in-from-left-5"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <span className="font-character text-gray-800">{fact}</span>
                  </div>
                ))}
                
                {/* Real-time API-generated fact */}
                {apiFact?.fact && (
                  <div 
                    className="bg-purple-50 p-4 rounded-2xl border-2 border-purple-200 animate-in fade-in-50 slide-in-from-left-5"
                    style={{ animationDelay: `${(destination.funFacts?.length || 0) * 100}ms` }}
                  >
                    <div className="flex items-start gap-2">
                      <div className="px-2 py-1 bg-purple-500 text-white text-xs font-bold rounded-full">LIVE</div>
                      <span className="font-character text-gray-800 flex-1">{apiFact.fact}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            className="btn-pill bg-white text-gray-900 flex items-center justify-center gap-2 text-lg"
            onClick={() => setLocation('/inventory')}
            data-testid="button-view-inventory"
          >
            <Package className="w-5 h-5" />
            VIEW OUTFIT
          </button>
          <button
            className="btn-pill bg-yellow-400 text-gray-900 flex items-center justify-center gap-2 text-lg hover:bg-yellow-500"
            onClick={() => setLocation('/dashboard')}
            data-testid="button-back-home"
          >
            <Home className="w-5 h-5" />
            BACK HOME
          </button>
        </div>
      </div>
    </div>
  );
}
