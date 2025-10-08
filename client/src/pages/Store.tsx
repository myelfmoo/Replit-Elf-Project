import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { ArrowLeft, ShoppingCart, Star, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Store() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  // Mock store data (will come from backend)
  const outfits = [
    { id: 'premium1', name: 'Galaxy Explorer', emoji: '🌌', price: 500, available: true, featured: true },
    { id: 'premium2', name: 'Ocean Diver', emoji: '🌊', price: 450, available: true, featured: false },
    { id: 'premium3', name: 'Mountain Climber', emoji: '⛰️', price: 400, available: true, featured: false },
    { id: 'premium4', name: 'Space Suit', emoji: '🚀', price: 600, available: true, featured: true },
  ];

  const accessories = [
    { id: 'acc1', name: 'Magic Wand', emoji: '🪄', price: 150, available: true },
    { id: 'acc2', name: 'Crown', emoji: '👑', price: 200, available: true },
    { id: 'acc3', name: 'Wings', emoji: '🦋', price: 250, available: true },
  ];

  const handlePurchase = (itemId: string, price: number, itemName: string) => {
    // Will be implemented with IAP in backend
    console.log('Purchasing:', itemId);
    toast({
      title: "Purchase Successful! 🎉",
      description: `${itemName} has been added to your inventory.`,
    });
  };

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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {outfits.map((outfit) => (
                <Card
                  key={outfit.id}
                  className={`border-2 transition-all ${
                    outfit.featured
                      ? 'border-primary/50 shadow-lg'
                      : 'border-border hover-elevate'
                  }`}
                  data-testid={`card-store-outfit-${outfit.id}`}
                >
                  <CardHeader className="space-y-2">
                    {outfit.featured && (
                      <Badge className="w-fit gap-1">
                        <Star className="w-3 h-3" />
                        Featured
                      </Badge>
                    )}
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="aspect-square bg-muted/30 rounded-lg flex items-center justify-center">
                      <span className="text-8xl">{outfit.emoji}</span>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <h3 className="font-display font-semibold text-lg">{outfit.name}</h3>
                        <p className="text-sm text-muted-foreground">Premium Outfit</p>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl font-display font-bold text-primary">
                            {outfit.price}
                          </span>
                          <span className="text-sm text-muted-foreground">coins</span>
                        </div>
                        <Button
                          onClick={() => handlePurchase(outfit.id, outfit.price, outfit.name)}
                          disabled={!outfit.available}
                          data-testid={`button-buy-${outfit.id}`}
                        >
                          <ShoppingCart className="mr-2 w-4 h-4" />
                          Buy Now
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="accessories" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {accessories.map((accessory) => (
                <Card
                  key={accessory.id}
                  className="border-2 border-border hover-elevate transition-all"
                  data-testid={`card-store-accessory-${accessory.id}`}
                >
                  <CardContent className="p-6 space-y-6">
                    <div className="aspect-square bg-muted/30 rounded-lg flex items-center justify-center">
                      <span className="text-8xl">{accessory.emoji}</span>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <h3 className="font-display font-semibold text-lg">{accessory.name}</h3>
                        <p className="text-sm text-muted-foreground">Premium Accessory</p>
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
                          onClick={() => handlePurchase(accessory.id, accessory.price, accessory.name)}
                          disabled={!accessory.available}
                          data-testid={`button-buy-${accessory.id}`}
                        >
                          <ShoppingCart className="mr-2 w-4 h-4" />
                          Buy
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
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
