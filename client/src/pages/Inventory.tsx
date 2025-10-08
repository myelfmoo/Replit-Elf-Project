import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { ArrowLeft, Lock, CheckCircle2, Sparkles } from "lucide-react";

export default function Inventory() {
  const [, setLocation] = useLocation();
  const [selectedOutfit, setSelectedOutfit] = useState<string | null>(null);

  // Mock inventory data (will come from backend)
  const outfits = [
    { id: 'default1', name: 'Classic Red & Green', emoji: '🎄', acquired: true, equipped: true, source: 'default' },
    { id: 'default2', name: 'Winter Blue', emoji: '❄️', acquired: true, equipped: false, source: 'default' },
    { id: 'default3', name: 'Magical Purple', emoji: '✨', acquired: true, equipped: false, source: 'default' },
    { id: 'dubai_traditional', name: 'Traditional UAE', emoji: '👘', acquired: true, equipped: false, source: 'destination' },
    { id: 'paris_beret', name: 'Parisian Style', emoji: '🎨', acquired: false, locked: true, source: 'destination' },
    { id: 'tokyo_kimono', name: 'Japanese Kimono', emoji: '🎎', acquired: false, locked: true, source: 'destination' },
  ];

  const accessories = [
    { id: 'hat1', name: 'Explorer Hat', emoji: '🎩', acquired: true },
    { id: 'glasses1', name: 'Cool Sunglasses', emoji: '🕶️', acquired: true },
    { id: 'backpack1', name: 'Adventure Backpack', emoji: '🎒', acquired: false, locked: true },
  ];

  const handleEquipOutfit = (outfitId: string) => {
    // Will update in backend
    console.log('Equipping outfit:', outfitId);
    setSelectedOutfit(outfitId);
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
                      {outfits.filter(o => o.acquired).length} of {outfits.length} unlocked
                    </p>
                  </div>
                  <div className="text-3xl font-display font-bold text-primary">
                    {outfits.filter(o => o.acquired).length}/{outfits.length}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Outfits Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {outfits.map((outfit) => (
                <Card
                  key={outfit.id}
                  className={`border-2 transition-all ${
                    outfit.locked
                      ? 'opacity-60 cursor-not-allowed border-muted'
                      : outfit.equipped
                      ? 'border-primary bg-primary/5 shadow-lg'
                      : 'border-border hover-elevate cursor-pointer'
                  }`}
                  onClick={() => !outfit.locked && handleEquipOutfit(outfit.id)}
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
                      {accessories.filter(a => a.acquired).length} of {accessories.length} unlocked
                    </p>
                  </div>
                  <div className="text-3xl font-display font-bold text-chart-3">
                    {accessories.filter(a => a.acquired).length}/{accessories.length}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Accessories Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {accessories.map((accessory) => (
                <Card
                  key={accessory.id}
                  className={`border-2 transition-all ${
                    accessory.locked
                      ? 'opacity-60 cursor-not-allowed border-muted'
                      : 'border-border hover-elevate'
                  }`}
                  data-testid={`card-accessory-${accessory.id}`}
                >
                  <CardContent className="p-6 space-y-4">
                    <div className="aspect-square bg-muted/30 rounded-lg flex items-center justify-center relative">
                      <span className="text-6xl">{accessory.emoji}</span>
                      {accessory.locked && (
                        <div className="absolute inset-0 bg-background/80 rounded-lg flex items-center justify-center">
                          <Lock className="w-8 h-8 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-semibold text-sm line-clamp-1">{accessory.name}</h3>
                      {accessory.acquired ? (
                        <Badge variant="outline" className="w-full justify-center text-xs">
                          Owned
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="w-full justify-center text-xs">
                          Locked
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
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
