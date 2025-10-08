import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { ArrowLeft, ShoppingCart, Star, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

type StoreItem = {
  id: string;
  itemId: string;
  name: string;
  description: string;
  itemType: string;
  price: number;
  imagePath: string | null;
  available: boolean;
};

type InventoryItem = {
  id: string;
  userId: string;
  itemId: string;
  itemType: string;
  acquired: boolean;
  source: string;
};

export default function Store() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Fetch store items
  const { data: storeItems = [], isLoading } = useQuery<StoreItem[]>({
    queryKey: ["/api/store/items"],
  });

  // Fetch inventory to check ownership
  const { data: inventory = [] } = useQuery<InventoryItem[]>({
    queryKey: ["/api/inventory"],
  });

  // Purchase mutation
  const purchaseMutation = useMutation({
    mutationFn: async (itemId: string) => {
      const res = await apiRequest("POST", "/api/store/purchase", { itemId });
      return res.json();
    },
    onSuccess: (_data, itemId) => {
      const item = storeItems.find(i => i.itemId === itemId);
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      toast({
        title: "Purchase Successful! 🎉",
        description: `${item?.name} has been added to your inventory.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Purchase Failed",
        description: error.message || "Failed to purchase item",
        variant: "destructive",
      });
    },
  });

  const handlePurchase = (itemId: string) => {
    purchaseMutation.mutate(itemId);
  };

  // Check if item is owned
  const isOwned = (itemId: string) => {
    return inventory.some(item => item.itemId === itemId);
  };

  const outfits = storeItems.filter(item => item.itemType === 'outfit');
  const accessories = storeItems.filter(item => item.itemType === 'accessory');

  // Map emoji for display (could be stored in DB or config)
  const itemEmojis: Record<string, string> = {
    'premium1': '🌌',
    'premium2': '🌊',
    'premium3': '⛰️',
    'premium4': '🚀',
    'acc1': '🪄',
    'acc2': '👑',
    'acc3': '🦋',
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading store...</p>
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
          <h1 className="font-display font-bold text-xl">Elf Store</h1>
          <Button 
            variant="outline" 
            size="icon"
            onClick={() => setLocation('/inventory')}
            data-testid="button-view-cart"
          >
            <ShoppingCart className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
        {/* Featured Banner */}
        <Card className="border-2 border-primary/30 bg-gradient-magical">
          <CardContent className="p-8 md:p-12 text-center space-y-4">
            <div className="flex justify-center">
              <Sparkles className="w-12 h-12 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-display font-bold text-white mb-2">
                Premium Collection
              </h2>
              <p className="text-white/90">
                Exclusive outfits and accessories to make your elf stand out!
              </p>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="outfits" className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
            <TabsTrigger value="outfits" className="text-base" data-testid="tab-store-outfits">
              Outfits
            </TabsTrigger>
            <TabsTrigger value="accessories" className="text-base" data-testid="tab-store-accessories">
              Accessories
            </TabsTrigger>
          </TabsList>

          <TabsContent value="outfits" className="space-y-6">
            {outfits.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {outfits.map((outfit) => {
                  const owned = isOwned(outfit.itemId);
                  return (
                    <Card
                      key={outfit.id}
                      className="border-2 border-border hover-elevate transition-all"
                      data-testid={`card-store-outfit-${outfit.itemId}`}
                    >
                      <CardHeader className="space-y-2">
                        {owned && (
                          <Badge variant="secondary" className="w-fit gap-1">
                            <Star className="w-3 h-3" />
                            Owned
                          </Badge>
                        )}
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <div className="aspect-square bg-muted/30 rounded-lg flex items-center justify-center">
                          <span className="text-8xl">{itemEmojis[outfit.itemId] || '🎁'}</span>
                        </div>
                        
                        <div className="space-y-3">
                          <div>
                            <h3 className="font-display font-semibold text-lg">{outfit.name}</h3>
                            <p className="text-sm text-muted-foreground">{outfit.description}</p>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-baseline gap-1">
                              <span className="text-2xl font-display font-bold text-primary">
                                {outfit.price}
                              </span>
                              <span className="text-sm text-muted-foreground">coins</span>
                            </div>
                            <Button
                              onClick={() => handlePurchase(outfit.itemId)}
                              disabled={!outfit.available || owned || purchaseMutation.isPending}
                              data-testid={`button-buy-${outfit.itemId}`}
                            >
                              {owned ? (
                                "Owned"
                              ) : (
                                <>
                                  <ShoppingCart className="mr-2 w-4 h-4" />
                                  Buy Now
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <p>No outfits available in store yet</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="accessories" className="space-y-6">
            {accessories.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {accessories.map((accessory) => {
                  const owned = isOwned(accessory.itemId);
                  return (
                    <Card
                      key={accessory.id}
                      className="border-2 border-border hover-elevate transition-all"
                      data-testid={`card-store-accessory-${accessory.itemId}`}
                    >
                      <CardContent className="p-6 space-y-6">
                        <div className="aspect-square bg-muted/30 rounded-lg flex items-center justify-center">
                          <span className="text-8xl">{itemEmojis[accessory.itemId] || '🎁'}</span>
                        </div>
                        
                        <div className="space-y-3">
                          <div>
                            <h3 className="font-display font-semibold text-lg">{accessory.name}</h3>
                            <p className="text-sm text-muted-foreground">{accessory.description}</p>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-baseline gap-1">
                              <span className="text-2xl font-display font-bold text-chart-3">
                                {accessory.price}
                              </span>
                              <span className="text-sm text-muted-foreground">coins</span>
                            </div>
                            <Button
                              variant="outline"
                              onClick={() => handlePurchase(accessory.itemId)}
                              disabled={!accessory.available || owned || purchaseMutation.isPending}
                              data-testid={`button-buy-${accessory.itemId}`}
                            >
                              {owned ? (
                                "Owned"
                              ) : (
                                <>
                                  <ShoppingCart className="mr-2 w-4 h-4" />
                                  Buy
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <p>No accessories available in store yet</p>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Info Card */}
        <Card className="border-2 border-chart-2/20">
          <CardContent className="p-6 text-center space-y-2">
            <h3 className="font-display font-semibold">How to Earn Coins</h3>
            <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
              Complete quests and discover new destinations to earn coins. The more challenges you solve, the more coins you collect!
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
