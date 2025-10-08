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

  const { data: storeItems = [], isLoading } = useQuery<StoreItem[]>({
    queryKey: ["/api/store/items"],
  });

  const { data: inventory = [] } = useQuery<InventoryItem[]>({
    queryKey: ["/api/inventory"],
  });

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

  const isOwned = (itemId: string) => {
    return inventory.some(item => item.itemId === itemId);
  };

  const outfits = storeItems.filter(item => item.itemType === 'outfit');
  const accessories = storeItems.filter(item => item.itemType === 'accessory');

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
      <div className="min-h-screen bg-gradient-ocean flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-white font-semibold">Loading store...</p>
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
          <h1 className="font-display font-extrabold text-xl text-white">ELF STORE</h1>
          <button
            className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-all"
            onClick={() => setLocation('/inventory')}
            data-testid="button-view-cart"
          >
            <ShoppingCart className="w-5 h-5 text-white" />
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
        {/* Featured Banner */}
        <div className="card-3d p-10 text-center bg-gradient-to-br from-purple-400 to-pink-400">
          <div className="flex justify-center mb-4">
            <Sparkles className="w-16 h-16 text-white" />
          </div>
          <div>
            <h2 className="text-4xl font-display font-extrabold text-white mb-3 drop-shadow-lg">
              PREMIUM COLLECTION
            </h2>
            <p className="text-xl text-white/95 font-semibold">
              Exclusive outfits and accessories to make your elf stand out!
            </p>
          </div>
        </div>

        <Tabs defaultValue="outfits" className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8 bg-white/90 p-2 rounded-full">
            <TabsTrigger value="outfits" className="text-base rounded-full data-[state=active]:bg-blue-500 data-[state=active]:text-white font-bold" data-testid="tab-store-outfits">
              OUTFITS
            </TabsTrigger>
            <TabsTrigger value="accessories" className="text-base rounded-full data-[state=active]:bg-purple-500 data-[state=active]:text-white font-bold" data-testid="tab-store-accessories">
              ACCESSORIES
            </TabsTrigger>
          </TabsList>

          <TabsContent value="outfits" className="space-y-6">
            {outfits.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {outfits.map((outfit) => {
                  const owned = isOwned(outfit.itemId);
                  return (
                    <div
                      key={outfit.id}
                      className="card-3d p-6 space-y-6"
                      data-testid={`card-store-outfit-${outfit.itemId}`}
                    >
                      {owned && (
                        <Badge className="w-fit gap-1 bg-green-500 text-white font-bold">
                          <Star className="w-3 h-3" />
                          Owned
                        </Badge>
                      )}
                      
                      <div className="aspect-square bg-gradient-to-br from-blue-50 to-purple-50 rounded-3xl flex items-center justify-center">
                        <span className="text-8xl">{itemEmojis[outfit.itemId] || '🎁'}</span>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <h3 className="font-display font-extrabold text-xl text-gray-900">{outfit.name}</h3>
                          <p className="text-sm text-gray-600 mt-1">{outfit.description}</p>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-baseline gap-1">
                            <span className="text-3xl font-display font-extrabold text-yellow-600">
                              {outfit.price}
                            </span>
                            <span className="text-sm text-gray-600 font-bold">coins</span>
                          </div>
                          <button
                            className={`px-6 py-3 rounded-full font-bold transition-all flex items-center gap-2 ${
                              owned ? 'bg-gray-300 text-gray-600 cursor-not-allowed' : 'bg-blue-500 text-white hover:bg-blue-600'
                            }`}
                            onClick={() => handlePurchase(outfit.itemId)}
                            disabled={!outfit.available || owned || purchaseMutation.isPending}
                            data-testid={`button-buy-${outfit.itemId}`}
                          >
                            {owned ? (
                              "Owned"
                            ) : (
                              <>
                                <ShoppingCart className="w-4 h-4" />
                                BUY NOW
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-white font-semibold">No outfits available in store yet</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="accessories" className="space-y-6">
            {accessories.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {accessories.map((accessory) => {
                  const owned = isOwned(accessory.itemId);
                  return (
                    <div
                      key={accessory.id}
                      className="card-3d p-6 space-y-6"
                      data-testid={`card-store-accessory-${accessory.itemId}`}
                    >
                      <div className="aspect-square bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl flex items-center justify-center">
                        <span className="text-8xl">{itemEmojis[accessory.itemId] || '🎁'}</span>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <h3 className="font-display font-extrabold text-xl text-gray-900">{accessory.name}</h3>
                          <p className="text-sm text-gray-600 mt-1">{accessory.description}</p>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-baseline gap-1">
                            <span className="text-3xl font-display font-extrabold text-purple-600">
                              {accessory.price}
                            </span>
                            <span className="text-sm text-gray-600 font-bold">coins</span>
                          </div>
                          <button
                            className={`px-6 py-3 rounded-full font-bold transition-all flex items-center gap-2 ${
                              owned ? 'bg-gray-300 text-gray-600 cursor-not-allowed' : 'bg-purple-500 text-white hover:bg-purple-600'
                            }`}
                            onClick={() => handlePurchase(accessory.itemId)}
                            disabled={!accessory.available || owned || purchaseMutation.isPending}
                            data-testid={`button-buy-${accessory.itemId}`}
                          >
                            {owned ? (
                              "Owned"
                            ) : (
                              <>
                                <ShoppingCart className="w-4 h-4" />
                                BUY
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-white font-semibold">No accessories available in store yet</p>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Info Card */}
        <div className="card-3d p-8 text-center space-y-3">
          <h3 className="font-display font-extrabold text-xl text-gray-900">HOW TO EARN COINS</h3>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Complete quests and discover new destinations to earn coins. The more challenges you solve, the more coins you collect!
          </p>
        </div>
      </div>
    </div>
  );
}
