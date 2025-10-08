import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { ArrowLeft, Lock, CheckCircle2, Sparkles } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// Define all possible outfits with their display information
const OUTFIT_CATALOG: Record<string, { name: string; emoji: string; locked?: boolean }> = {
  // Default outfits
  'default1': { name: 'Classic Red & Green', emoji: '🎄' },
  'default2': { name: 'Winter Blue', emoji: '❄️' },
  'default3': { name: 'Magical Purple', emoji: '✨' },
  // Destination outfits
  'dubai_traditional': { name: 'Traditional UAE', emoji: '👘', locked: true },
  'paris_beret': { name: 'Parisian Style', emoji: '🎨', locked: true },
  'tokyo_kimono': { name: 'Japanese Kimono', emoji: '🎎', locked: true },
  // Store outfits (available for purchase)
  'premium1': { name: 'Galaxy Explorer', emoji: '🌌' },
  'premium2': { name: 'Ocean Diver', emoji: '🌊' },
  'premium3': { name: 'Mountain Climber', emoji: '⛰️' },
  'premium4': { name: 'Space Suit', emoji: '🚀' },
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

  // Fetch character
  const { data: character } = useQuery<Character>({
    queryKey: ["/api/characters/me"],
  });

  // Fetch inventory
  const { data: inventory = [], isLoading } = useQuery<InventoryItem[]>({
    queryKey: ["/api/inventory"],
  });

  // Equip outfit mutation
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

  // Filter outfits and accessories
  const outfitItems = inventory.filter(item => item.itemType === 'outfit');
  const accessoryItems = inventory.filter(item => item.itemType === 'accessory');

  // Build display list for outfits (includes locked ones)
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
      // Locked if: destination outfit not unlocked OR store/premium outfit not purchased
      locked: !inventoryItem,
    };
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading your collection...</p>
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
          <h1 className="font-display font-bold text-xl">My Collection</h1>
          <div className="w-20" />
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-4 md:p-8">
        <Tabs defaultValue="outfits" className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
            <TabsTrigger value="outfits" className="text-base" data-testid="tab-outfits">
              Outfits
            </TabsTrigger>
            <TabsTrigger value="accessories" className="text-base" data-testid="tab-accessories">
              Accessories
            </TabsTrigger>
          </TabsList>

          <TabsContent value="outfits" className="space-y-6">
            {/* Stats */}
            <Card className="border-2 border-primary/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display font-semibold text-lg">Outfits Collected</h3>
                    <p className="text-sm text-muted-foreground">
                      {allOutfits.filter(o => o.acquired).length} of {allOutfits.length} unlocked
                    </p>
                  </div>
                  <div className="text-3xl font-display font-bold text-primary">
                    {allOutfits.filter(o => o.acquired).length}/{allOutfits.length}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Outfits Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {allOutfits.map((outfit) => (
                <Card
                  key={outfit.id}
                  className={`border-2 transition-all ${
                    outfit.locked
                      ? 'opacity-60 cursor-not-allowed border-muted'
                      : outfit.equipped
                      ? 'border-primary bg-primary/5 shadow-lg'
                      : 'border-border hover-elevate cursor-pointer'
                  }`}
                  onClick={() => !outfit.locked && !equipOutfitMutation.isPending && handleEquipOutfit(outfit.id)}
                  data-testid={`card-outfit-${outfit.id}`}
                >
                  <CardContent className="p-6 space-y-4">
                    <div className="aspect-square bg-muted/30 rounded-lg flex items-center justify-center relative">
                      <span className="text-6xl">{outfit.emoji}</span>
                      {outfit.locked && (
                        <div className="absolute inset-0 bg-background/80 rounded-lg flex items-center justify-center">
                          <Lock className="w-8 h-8 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-semibold text-sm line-clamp-1">{outfit.name}</h3>
                      {outfit.equipped && (
                        <Badge variant="default" className="w-full justify-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          Equipped
                        </Badge>
                      )}
                      {outfit.locked && (
                        <Badge variant="secondary" className="w-full justify-center text-xs">
                          Complete quest to unlock
                        </Badge>
                      )}
                      {outfit.acquired && !outfit.equipped && (
                        <Badge variant="outline" className="w-full justify-center text-xs">
                          {outfit.source === 'default' ? 'Starter' : 'Unlocked'}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="accessories" className="space-y-6">
            {/* Stats */}
            <Card className="border-2 border-chart-3/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display font-semibold text-lg">Accessories Collected</h3>
                    <p className="text-sm text-muted-foreground">
                      {accessoryItems.length} items owned
                    </p>
                  </div>
                  <div className="text-3xl font-display font-bold text-chart-3">
                    {accessoryItems.length}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Accessories Grid */}
            {accessoryItems.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {accessoryItems.map((accessory) => (
                  <Card
                    key={accessory.id}
                    className="border-2 border-border"
                    data-testid={`card-accessory-${accessory.itemId}`}
                  >
                    <CardContent className="p-6 space-y-4">
                      <div className="aspect-square bg-muted/30 rounded-lg flex items-center justify-center">
                        <span className="text-6xl">🎁</span>
                      </div>
                      <div className="space-y-2">
                        <h3 className="font-semibold text-sm line-clamp-1">{accessory.itemId}</h3>
                        <Badge variant="outline" className="w-full justify-center text-xs">
                          Owned
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <p>No accessories yet. Visit the store!</p>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Visit Store CTA */}
        <Card className="mt-8 border-2 border-primary/30 bg-gradient-to-br from-primary/5 to-chart-4/5">
          <CardContent className="p-8 text-center space-y-4">
            <div className="flex justify-center">
              <Sparkles className="w-12 h-12 text-primary" />
            </div>
            <div>
              <h3 className="font-display font-bold text-xl mb-2">Want More Outfits?</h3>
              <p className="text-muted-foreground">
                Visit the store to purchase exclusive items and accessories!
              </p>
            </div>
            <Button 
              size="lg"
              onClick={() => setLocation('/store')}
              className="font-display font-semibold"
              data-testid="button-visit-store"
            >
              Visit Store
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
