import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { ArrowLeft, Lock, CheckCircle2, Sparkles, Trophy, Award, MapPin, Coins, Star } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { OUTFIT_CATALOG } from "@/lib/outfits";
import { COUNTRIES_DATA } from "@shared/countries-data";
import type { Character, Inventory as InventoryItem, UserProgress, Destination, User } from "@shared/schema";
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { 
  AnimatedPage, 
  AnimatedCard, 
  AnimatedCounter, 
  SparkleEffect, 
  Card3D, 
  TabTransition, 
  NewBadge,
  FloatingContainer,
  triggerConfetti,
  AnimatedProgress
} from '@/components/AnimatedComponents';
import { useState, useMemo, useEffect } from 'react';

export default function Inventory() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('outfits');
  const [hoveredOutfitId, setHoveredOutfitId] = useState<string | null>(null);
  const [justEquippedId, setJustEquippedId] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();

  // Fetch all data
  const { data: user } = useQuery<User>({
    queryKey: ["/api/auth/user"],
  });

  const { data: character } = useQuery<Character>({
    queryKey: ["/api/characters/me"],
  });

  const { data: inventory = [], isLoading } = useQuery<InventoryItem[]>({
    queryKey: ["/api/inventory"],
  });

  const { data: progress = [] } = useQuery<UserProgress[]>({
    queryKey: ["/api/progress"],
  });

  const { data: destinations = [] } = useQuery<Destination[]>({
    queryKey: ["/api/destinations"],
  });

  const equipOutfitMutation = useMutation({
    mutationFn: async (outfitId: string) => {
      if (!character) throw new Error("No character found");
      const res = await apiRequest("PATCH", `/api/characters/${character.id}`, {
        currentOutfit: outfitId,
      });
      return res.json();
    },
    onSuccess: (_, outfitId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/characters/me"] });
      setJustEquippedId(outfitId);
      
      // Trigger confetti animation on success
      if (!shouldReduceMotion) {
        triggerConfetti({ particleCount: 50, spread: 60 });
      }
      
      toast({
        title: "Outfit Equipped!",
        description: "Your elf is looking fabulous!",
      });
      
      // Reset animation state after 2 seconds
      setTimeout(() => setJustEquippedId(null), 2000);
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

  // Process inventory
  const outfitItems = inventory.filter(item => item.itemType === 'outfit');
  const accessoryItems = inventory.filter(item => item.itemType === 'accessory');

  const allOutfits = Object.keys(OUTFIT_CATALOG).map(outfitId => {
    const catalogItem = OUTFIT_CATALOG[outfitId];
    const inventoryItem = outfitItems.find(item => item.itemId === outfitId);
    
    return {
      id: outfitId,
      name: catalogItem.name,
      emoji: catalogItem.emoji,
      image: catalogItem.image,
      gradient: catalogItem.gradient,
      acquired: !!inventoryItem,
      equipped: character?.currentOutfit === outfitId,
      source: inventoryItem?.source || 'unknown',
      locked: !inventoryItem,
    };
  });

  // Calculate stats
  const stats = {
    totalRoundsCompleted: progress.reduce((sum, p) => {
      const rounds = p.roundsCompleted as any;
      return sum + (Array.isArray(rounds) ? rounds.length : 0);
    }, 0),
    destinationsCompleted: progress.filter(p => p.roundStatus === 'completed').length,
    totalCoins: user?.coins || 0,
    itemsOwned: inventory.length,
  };

  // Get completed destinations with details
  const completedDestinations = progress
    .filter(p => p.roundStatus === 'completed')
    .map(p => {
      const dest = destinations.find(d => d.id === p.destinationId);
      const countryData = Object.values(COUNTRIES_DATA).find(c => 
        dest?.name.toLowerCase().includes(c.name.toLowerCase())
      );
      return { ...p, destination: dest, countryData };
    })
    .filter(p => p.destination);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-forest-lime-gradient flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-white font-semibold">Loading your collection...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-forest-lime-gradient">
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
          <div className="text-center">
            <h1 className="font-display font-extrabold text-xl text-white">
              {user?.firstName ? `${user.firstName.toUpperCase()}'S ADVENTURE` : 'MY ADVENTURE'}
            </h1>
          </div>
          <div className="w-24" />
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-4 md:p-8">
        {/* Character Display & Stats */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Character Preview */}
          <div className="card-3d p-6">
            <div className="text-center mb-4">
              <h3 className="font-display font-extrabold text-2xl gradient-text mb-1">WHERE'S MY ELF?</h3>
              <p className="text-sm text-gray-600 font-semibold">Meet {character?.name || 'Your Elf'}</p>
            </div>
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
                      <div className="w-full h-full flex items-center justify-center relative">
                        {/* Gradient background for emoji fallback */}
                        <div 
                          className={`absolute inset-0 bg-gradient-to-br ${
                            OUTFIT_CATALOG[character?.currentOutfit || 'default1']?.gradient
                          } rounded-full opacity-20`}
                        ></div>
                        {/* Emoji */}
                        <div className="relative text-9xl transform scale-110" style={{
                          filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.2))'
                        }}>
                          {character && OUTFIT_CATALOG[character.currentOutfit]?.emoji}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
            {/* Character Info */}
            <div className="mt-4 text-center space-y-2">
              <h4 className="text-2xl font-display font-extrabold text-gray-900" data-testid="text-character-name">{character?.name}</h4>
              <Badge className="bg-blue-500 text-white font-bold">
                {OUTFIT_CATALOG[character?.currentOutfit || 'default1']?.name}
              </Badge>
            </div>
          </div>

          {/* Stats */}
          <div className="card-3d p-6 space-y-6">
            <h3 className="font-display font-extrabold text-xl text-gray-900">
              {user?.firstName ? `${user.firstName}'s Stats` : 'My Stats'}
            </h3>
            
            {/* Coins */}
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-yellow-100 to-yellow-200 rounded-2xl border-2 border-yellow-300">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center shadow-md">
                  <Coins className="w-6 h-6 text-yellow-900" />
                </div>
                <div>
                  <p className="text-sm text-yellow-700 font-semibold">Current Balance</p>
                  <p className="text-2xl font-display font-extrabold text-yellow-900" data-testid="text-coin-balance">{stats.totalCoins}</p>
                </div>
              </div>
              <span className="text-3xl">🪙</span>
            </div>

            {/* Other Stats Grid */}
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-3 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border-2 border-blue-200">
                <div className="text-2xl font-bold text-blue-600" data-testid="text-destinations-completed">{stats.destinationsCompleted}</div>
                <div className="text-xs font-semibold text-blue-700">Destinations</div>
              </div>
              <div className="text-center p-3 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border-2 border-green-200">
                <div className="text-2xl font-bold text-green-600" data-testid="text-rounds-completed">{stats.totalRoundsCompleted}</div>
                <div className="text-xs font-semibold text-green-700">Rounds</div>
              </div>
              <div className="text-center p-3 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border-2 border-purple-200">
                <div className="text-2xl font-bold text-purple-600" data-testid="text-items-owned">{stats.itemsOwned}</div>
                <div className="text-xs font-semibold text-purple-700">Items</div>
              </div>
            </div>

            {/* Progress Bar */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-600 font-semibold">Outfits Collection</p>
                <p className="text-sm font-bold text-gray-900">
                  {allOutfits.filter(o => o.acquired).length} / {allOutfits.length}
                </p>
              </div>
              <div className="flex-1 bg-gray-200 rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${(allOutfits.filter(o => o.acquired).length / allOutfits.length) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        <Tabs defaultValue="outfits" className="w-full">
          <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-3 mb-8 bg-white/90 p-2 rounded-full">
            <TabsTrigger value="outfits" className="text-base rounded-full data-[state=active]:bg-blue-500 data-[state=active]:text-white font-bold" data-testid="tab-outfits">
              OUTFITS
            </TabsTrigger>
            <TabsTrigger value="accessories" className="text-base rounded-full data-[state=active]:bg-purple-500 data-[state=active]:text-white font-bold" data-testid="tab-accessories">
              ACCESSORIES
            </TabsTrigger>
            <TabsTrigger value="achievements" className="text-base rounded-full data-[state=active]:bg-yellow-500 data-[state=active]:text-white font-bold" data-testid="tab-achievements">
              ACHIEVEMENTS
            </TabsTrigger>
          </TabsList>

          <TabsContent value="outfits" className="space-y-6">
            <TabTransition tabKey={activeTab}>
              {/* Outfits Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {allOutfits.map((outfit, index) => {
                  const catalogItem = OUTFIT_CATALOG[outfit.id];
                  const isNew = outfit.acquired && Date.now() - 604800000 < Date.now(); // Show NEW badge for items acquired in last week
                  const isJustEquipped = justEquippedId === outfit.id;
                  
                  return (
                    <motion.div
                      key={outfit.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.05, duration: 0.3 }}
                    >
                      <Card3D
                        className="h-full"
                        flipped={isJustEquipped && !shouldReduceMotion}
                        onHoverPreview={
                          !outfit.locked && hoveredOutfitId === outfit.id && (
                            <div className="bg-white rounded-xl shadow-2xl p-4">
                              <div className="text-center">
                                <p className="text-sm font-bold mb-2">Preview</p>
                                {catalogItem?.image && (
                                  <img src={catalogItem.image} alt={outfit.name} className="w-32 h-32 object-contain" />
                                )}
                              </div>
                            </div>
                          )
                        }
                      >
                        <SparkleEffect active={outfit.equipped && !shouldReduceMotion}>
                          <motion.button
                            className={`card-3d p-6 space-y-4 w-full h-full ${
                              outfit.locked
                                ? 'opacity-60 cursor-not-allowed'
                                : outfit.equipped
                                ? 'ring-4 ring-green-500'
                                : ''
                            }`}
                            whileHover={!outfit.locked && !shouldReduceMotion ? { scale: 1.05 } : {}}
                            whileTap={!outfit.locked ? { scale: 0.95 } : {}}
                            onClick={() => !outfit.locked && !equipOutfitMutation.isPending && handleEquipOutfit(outfit.id)}
                            onMouseEnter={() => setHoveredOutfitId(outfit.id)}
                            onMouseLeave={() => setHoveredOutfitId(null)}
                            disabled={outfit.locked}
                            data-testid={`card-outfit-${outfit.id}`}
                          >
                            <div className="relative">
                              <NewBadge show={isNew && !outfit.locked} />
                              <div className="aspect-square bg-gradient-to-br from-blue-50 to-purple-50 rounded-3xl flex items-center justify-center relative overflow-hidden">
                                <motion.div
                                  animate={isJustEquipped ? { rotate: 360 } : {}}
                                  transition={{ duration: 0.5 }}
                                >
                                  {catalogItem?.image ? (
                                    <img 
                                      src={catalogItem.image} 
                                      alt={outfit.name}
                                      className="w-full h-full object-contain p-2"
                                    />
                                  ) : (
                                    <span className="text-6xl">{outfit.emoji}</span>
                                  )}
                                </motion.div>
                                {outfit.locked && (
                                  <div className="absolute inset-0 bg-gray-900/60 rounded-3xl flex items-center justify-center">
                                    <Lock className="w-10 h-10 text-white" />
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="space-y-2">
                              <h3 className="font-bold text-sm line-clamp-1 text-gray-900">{outfit.name}</h3>
                              {outfit.equipped && (
                                <motion.div
                                  initial={isJustEquipped ? { scale: 0 } : {}}
                                  animate={{ scale: 1 }}
                                  transition={{ type: 'spring', stiffness: 300 }}
                                >
                                  <Badge className="w-full justify-center gap-1 bg-green-500 text-white font-bold">
                                    <CheckCircle2 className="w-3 h-3" />
                                    Equipped
                                  </Badge>
                                </motion.div>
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
                          </motion.button>
                        </SparkleEffect>
                      </Card3D>
                    </motion.div>
                  );
                })}
              </div>
            </TabTransition>
          </TabsContent>

          <TabsContent value="accessories" className="space-y-6">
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
                      <Sparkles className="w-16 h-16 text-purple-400" />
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
              <div className="text-center py-12 space-y-4">
                <p className="text-white font-semibold text-lg">No accessories yet</p>
                <button
                  className="btn-pill-action"
                  onClick={() => setLocation('/store')}
                  data-testid="button-get-accessories"
                >
                  Visit Store
                </button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="achievements" className="space-y-6">
            {completedDestinations.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {completedDestinations.map((completed) => (
                  <div
                    key={completed.destinationId}
                    className="card-3d bg-gradient-to-br from-green-50 to-green-100 p-6 border-3 border-green-300 shadow-lg space-y-3"
                    data-testid={`card-achievement-${completed.destinationId}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-4xl" aria-hidden="true">{completed.countryData?.flag || ''}</span>
                      <div className="bg-green-500 rounded-full p-2">
                        <Trophy className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    <h4 className="font-bold text-lg text-green-900" data-testid={`text-achievement-name-${completed.destinationId}`}>
                      {completed.destination?.name}
                    </h4>
                    <p className="text-sm text-green-700 font-semibold">
                      {completed.destination?.country}
                    </p>
                    <div className="flex items-center gap-2 text-xs font-bold text-green-600">
                      <MapPin className="w-4 h-4" />
                      <span>All 5 rounds completed!</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 space-y-4">
                <Award className="w-20 h-20 mx-auto text-white/40" />
                <p className="text-white font-semibold text-lg">No achievements yet</p>
                <p className="text-white/80">Complete destinations to earn awards!</p>
                <button
                  className="btn-pill-action"
                  onClick={() => setLocation('/globe')}
                  data-testid="button-start-exploring"
                >
                  Start Exploring
                </button>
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
