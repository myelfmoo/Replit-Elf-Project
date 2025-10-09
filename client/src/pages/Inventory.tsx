import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { ArrowLeft, Lock, CheckCircle2, Sparkles } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import elfOutfit1 from "@assets/C3-N-BLACK-O1_1759982387396.png";
import elfOutfit2 from "@assets/C3-N-BLACK-O2_1759982387396.png";
import elfOutfit3 from "@assets/C3-N-BLACK-O3_1759982387396.png";

const OUTFIT_CATALOG: Record<string, { name: string; image: string; emoji: string; locked?: boolean }> = {
  'default1': { name: 'Classic Elf Dress', image: elfOutfit1, emoji: '🎄' },
  'default2': { name: 'Striped Sweater', image: elfOutfit2, emoji: '❄️' },
  'default3': { name: 'Red Hat Special', image: elfOutfit3, emoji: '✨' },
  'dubai_traditional': { name: 'Traditional UAE', image: '', emoji: '👘', locked: true },
  'paris_beret': { name: 'Parisian Style', image: '', emoji: '🎨', locked: true },
  'tokyo_kimono': { name: 'Japanese Kimono', image: '', emoji: '🎎', locked: true },
  'premium1': { name: 'Galaxy Explorer', image: '', emoji: '🌌' },
  'premium2': { name: 'Ocean Diver', image: '', emoji: '🌊' },
  'premium3': { name: 'Mountain Climber', image: '', emoji: '⛰️' },
  'premium4': { name: 'Space Suit', image: '', emoji: '🚀' },
};

type Character = {
  id: string;
  name: string;
  currentOutfit: string;
};

type InventoryItem = {
  id: string;
  userId: string;
  itemId: string;
  itemType: string;
  acquired: boolean;
  source: string;
};

export default function Inventory() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: character } = useQuery<Character>({
    queryKey: ["/api/characters/me"],
  });

  const { data: inventory = [], isLoading } = useQuery<InventoryItem[]>({
    queryKey: ["/api/inventory"],
  });

  const equipOutfitMutation = useMutation({
    mutationFn: async (outfitId: string) => {
      if (!character) throw new Error("No character found");
      const res = await apiRequest("PATCH", `/api/characters/${character.id}`, {
        currentOutfit: outfitId,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/characters/me"] });
      toast({
        title: "Outfit Equipped! 👗",
        description: "Your elf is looking fabulous!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to equip outfit",
        variant: "destructive",
      });
    },
  });

  const handleEquipOutfit = (outfitId: string) => {
    equipOutfitMutation.mutate(outfitId);
  };

  const outfitItems = inventory.filter(item => item.itemType === 'outfit');
  const accessoryItems = inventory.filter(item => item.itemType === 'accessory');

  const allOutfits = Object.keys(OUTFIT_CATALOG).map(outfitId => {
    const catalogItem = OUTFIT_CATALOG[outfitId];
    const inventoryItem = outfitItems.find(item => item.itemId === outfitId);
    
    return {
      id: outfitId,
      name: catalogItem.name,
      emoji: catalogItem.emoji,
      acquired: !!inventoryItem,
      equipped: character?.currentOutfit === outfitId,
      source: inventoryItem?.source || 'unknown',
      locked: !inventoryItem,
    };
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-ocean flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-white font-semibold">Loading your collection...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-ocean">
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
          <h1 className="font-display font-extrabold text-xl text-white">MY COLLECTION</h1>
          <div className="w-24" />
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-4 md:p-8">
        <Tabs defaultValue="outfits" className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8 bg-white/90 p-2 rounded-full">
            <TabsTrigger value="outfits" className="text-base rounded-full data-[state=active]:bg-blue-500 data-[state=active]:text-white font-bold" data-testid="tab-outfits">
              OUTFITS
            </TabsTrigger>
            <TabsTrigger value="accessories" className="text-base rounded-full data-[state=active]:bg-purple-500 data-[state=active]:text-white font-bold" data-testid="tab-accessories">
              ACCESSORIES
            </TabsTrigger>
          </TabsList>

          <TabsContent value="outfits" className="space-y-6">
            {/* Character Preview & Stats */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Character Preview */}
              <div className="card-3d p-6">
                <h3 className="font-display font-extrabold text-xl text-gray-900 mb-4 text-center">Your Elf</h3>
                <div className="relative">
                  {/* Glow effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-200/30 via-purple-200/30 to-pink-200/30 rounded-full blur-2xl"></div>
                  
                  {/* 3D Platform */}
                  <div className="relative w-48 h-48 mx-auto">
                    <div className="absolute inset-0 bg-gradient-to-b from-gray-100 to-gray-200 rounded-full shadow-inner"></div>
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-gray-400/40 rounded-full blur-lg"></div>
                    
                    {/* Elf Image */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-44 h-44 relative">
                        {character && OUTFIT_CATALOG[character.currentOutfit]?.image ? (
                          <img 
                            src={OUTFIT_CATALOG[character.currentOutfit].image} 
                            alt={character.name}
                            className="w-full h-full object-contain"
                            style={{ 
                              filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.3))'
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-6xl">
                            {character && OUTFIT_CATALOG[character.currentOutfit]?.emoji}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Character Info */}
                <div className="mt-4 text-center space-y-2">
                  <h4 className="text-2xl font-display font-extrabold text-gray-900">{character?.name}</h4>
                  <Badge className="bg-blue-500 text-white font-bold">
                    {OUTFIT_CATALOG[character?.currentOutfit || 'default1']?.name}
                  </Badge>
                </div>
              </div>

              {/* Stats */}
              <div className="card-3d p-6 flex items-center">
                <div className="w-full">
                  <h3 className="font-display font-extrabold text-xl text-gray-900">Outfits Collected</h3>
                  <p className="text-sm text-gray-600 font-semibold mt-1 mb-4">
                    {allOutfits.filter(o => o.acquired).length} of {allOutfits.length} unlocked
                  </p>
                  <div className="flex items-center gap-4">
                    <div className="flex-1 bg-gray-200 rounded-full h-4 overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${(allOutfits.filter(o => o.acquired).length / allOutfits.length) * 100}%` }}
                      ></div>
                    </div>
                    <div className="text-3xl font-display font-extrabold text-blue-500">
                      {allOutfits.filter(o => o.acquired).length}/{allOutfits.length}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Outfits Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {allOutfits.map((outfit) => {
                const catalogItem = OUTFIT_CATALOG[outfit.id];
                return (
                  <button
                    key={outfit.id}
                    className={`card-3d p-6 space-y-4 transition-all ${
                      outfit.locked
                        ? 'opacity-60 cursor-not-allowed'
                        : outfit.equipped
                        ? 'ring-4 ring-green-500 scale-105'
                        : 'hover:scale-105'
                    }`}
                    onClick={() => !outfit.locked && !equipOutfitMutation.isPending && handleEquipOutfit(outfit.id)}
                    disabled={outfit.locked}
                    data-testid={`card-outfit-${outfit.id}`}
                  >
                    <div className="aspect-square bg-gradient-to-br from-blue-50 to-purple-50 rounded-3xl flex items-center justify-center relative overflow-hidden">
                      {catalogItem?.image ? (
                        <img 
                          src={catalogItem.image} 
                          alt={outfit.name}
                          className="w-full h-full object-contain p-2"
                        />
                      ) : (
                        <span className="text-6xl">{outfit.emoji}</span>
                      )}
                      {outfit.locked && (
                        <div className="absolute inset-0 bg-gray-900/60 rounded-3xl flex items-center justify-center">
                          <Lock className="w-10 h-10 text-white" />
                        </div>
                      )}
                    </div>
                  <div className="space-y-2">
                    <h3 className="font-bold text-sm line-clamp-1 text-gray-900">{outfit.name}</h3>
                    {outfit.equipped && (
                      <Badge className="w-full justify-center gap-1 bg-green-500 text-white font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        Equipped
                      </Badge>
                    )}
                    {outfit.locked && (
                      <Badge className="w-full justify-center text-xs bg-gray-400 text-white font-bold">
                        Complete quest to unlock
                      </Badge>
                    )}
                    {outfit.acquired && !outfit.equipped && (
                      <Badge className="w-full justify-center text-xs bg-blue-100 text-blue-700 font-bold">
                        {outfit.source === 'default' ? 'Starter' : 'Unlocked'}
                      </Badge>
                    )}
                  </div>
                </button>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="accessories" className="space-y-6">
            {/* Stats */}
            <div className="card-3d p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display font-extrabold text-xl text-gray-900">Accessories Collected</h3>
                  <p className="text-sm text-gray-600 font-semibold mt-1">
                    {accessoryItems.length} items owned
                  </p>
                </div>
                <div className="text-4xl font-display font-extrabold text-purple-500">
                  {accessoryItems.length}
                </div>
              </div>
            </div>

            {/* Accessories Grid */}
            {accessoryItems.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {accessoryItems.map((accessory) => (
                  <div
                    key={accessory.id}
                    className="card-3d p-6 space-y-4"
                    data-testid={`card-accessory-${accessory.itemId}`}
                  >
                    <div className="aspect-square bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl flex items-center justify-center">
                      <span className="text-6xl">🎁</span>
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-bold text-sm line-clamp-1 text-gray-900">{accessory.itemId}</h3>
                      <Badge className="w-full justify-center text-xs bg-purple-100 text-purple-700 font-bold">
                        Owned
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-white font-semibold">No accessories yet. Visit the store!</p>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Visit Store CTA */}
        <div className="mt-8 card-3d p-10 text-center space-y-6 bg-gradient-to-br from-purple-400 to-pink-400">
          <div className="flex justify-center">
            <Sparkles className="w-16 h-16 text-white" />
          </div>
          <div>
            <h3 className="font-display font-extrabold text-3xl text-white mb-3 drop-shadow-lg">WANT MORE OUTFITS?</h3>
            <p className="text-xl text-white/95 font-semibold">
              Visit the store to purchase exclusive items and accessories!
            </p>
          </div>
          <button
            className="btn-pill-action text-xl"
            onClick={() => setLocation('/store')}
            data-testid="button-visit-store"
          >
            VISIT STORE
          </button>
        </div>
      </div>
    </div>
  );
}
