import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { ArrowLeft, ShoppingCart, Star, Sparkles, ShoppingBag, Coins } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  AnimatedPage,
  AnimatedCard,
  AnimatedCounter,
  FlyToCart,
  ShakeOnError,
  SparkleEffect,
  TabTransition,
  LoadingSkeleton,
  triggerCelebration,
  NewBadge,
  Card3D
} from '@/components/AnimatedComponents';
import { useState, useRef, useEffect } from 'react';
import { Skeleton } from "@/components/ui/skeleton";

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

type User = {
  id: string;
  coins: number;
  firstName?: string;
};

export default function Store() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('outfits');
  const [flyAnimation, setFlyAnimation] = useState<{ itemId: string | null; position: { x: number; y: number } | null }>({ itemId: null, position: null });
  const [shakeItemId, setShakeItemId] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const inventoryButtonRef = useRef<HTMLButtonElement>(null);

  const { data: storeItems = [], isLoading } = useQuery<StoreItem[]>({
    queryKey: ["/api/store/items"],
  });

  const { data: inventory = [] } = useQuery<InventoryItem[]>({
    queryKey: ["/api/inventory"],
  });

  const { data: user } = useQuery<User>({
    queryKey: ["/api/auth/user"],
  });

  const purchaseMutation = useMutation({
    mutationFn: async (itemId: string) => {
      const res = await apiRequest("POST", "/api/store/purchase", { itemId });
      return res.json();
    },
    onSuccess: (_data, itemId) => {
      const item = storeItems.find(i => i.itemId === itemId);
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      
      // Trigger celebration animation
      if (!shouldReduceMotion) {
        triggerCelebration();
      }
      
      toast({
        title: "Purchase Successful!",
        description: `${item?.name} has been added to your inventory.`,
      });
      
      // Reset animation states
      setFlyAnimation({ itemId: null, position: null });
    },
    onError: (error: Error, itemId) => {
      // Show shake animation for insufficient funds
      if (error.message?.includes('insufficient') || error.message?.includes('coins')) {
        setShakeItemId(itemId);
        setTimeout(() => setShakeItemId(null), 500);
      }
      
      toast({
        title: "Purchase Failed",
        description: error.message || "Failed to purchase item",
        variant: "destructive",
      });
    },
  });

  const handlePurchase = (event: React.MouseEvent<HTMLButtonElement>, itemId: string, price: number) => {
    // Check if user has enough coins
    if (user && user.coins < price) {
      setShakeItemId(itemId);
      setTimeout(() => setShakeItemId(null), 500);
      toast({
        title: "Insufficient Coins",
        description: `You need ${price - user.coins} more coins to purchase this item.`,
        variant: "destructive",
      });
      return;
    }

    // Start fly animation
    if (!shouldReduceMotion && event.currentTarget) {
      const rect = event.currentTarget.getBoundingClientRect();
      setFlyAnimation({
        itemId,
        position: { x: rect.left + rect.width / 2, y: rect.top }
      });
    }

    purchaseMutation.mutate(itemId);
  };

  const isOwned = (itemId: string) => {
    return inventory.some(item => item.itemId === itemId);
  };

  const outfits = storeItems.filter(item => item.itemType === 'outfit');
  const accessories = storeItems.filter(item => item.itemType === 'accessory');

  // Get inventory button position for fly animation
  useEffect(() => {
    if (inventoryButtonRef.current && flyAnimation.itemId) {
      const rect = inventoryButtonRef.current.getBoundingClientRect();
      // Calculate end position for fly animation
      setTimeout(() => {
        setFlyAnimation(prev => ({
          ...prev,
          position: prev.position ? {
            ...prev.position,
            endX: rect.left + rect.width / 2,
            endY: rect.top + rect.height / 2
          } : null
        }));
      }, 50);
    }
  }, [flyAnimation.itemId]);

  if (isLoading) {
    return (
      <AnimatedPage className="min-h-screen bg-forest-lime-gradient">
        <header className="bg-white/20 backdrop-blur border-b border-white/30 sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <Skeleton className="h-10 w-20 rounded-full" />
            <h1 className="font-display font-extrabold text-xl text-white">ELF STORE</h1>
            <Skeleton className="h-10 w-10 rounded-full" />
          </div>
        </header>
        <div className="max-w-7xl mx-auto p-4 md:p-8">
          <LoadingSkeleton count={6} />
        </div>
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage className="min-h-screen bg-forest-lime-gradient">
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
            <h1 className="font-display font-extrabold text-xl text-white">ELF STORE</h1>
            {user && (
              <motion.div 
                className="flex items-center justify-center gap-2 mt-1"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Coins className="w-4 h-4 text-yellow-300" />
                <AnimatedCounter 
                  value={user.coins} 
                  className="text-white font-bold text-sm"
                  suffix=" coins"
                />
              </motion.div>
            )}
          </div>
          
          <button
            ref={inventoryButtonRef}
            className="relative w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-all"
            onClick={() => setLocation('/inventory')}
            data-testid="button-view-cart"
          >
            <ShoppingCart className="w-5 h-5 text-white" />
            {inventory.length > 0 && (
              <motion.span 
                className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                {inventory.length}
              </motion.span>
            )}
          </button>
        </div>
      </header>
      
      {/* Flying purchase animation */}
      <AnimatePresence>
        {flyAnimation.itemId && flyAnimation.position && (
          <FlyToCart
            trigger={!!flyAnimation.itemId}
            startPosition={flyAnimation.position}
            endPosition={inventoryButtonRef.current ? {
              x: inventoryButtonRef.current.getBoundingClientRect().left,
              y: inventoryButtonRef.current.getBoundingClientRect().top
            } : { x: window.innerWidth - 50, y: 50 }}
            onComplete={() => setFlyAnimation({ itemId: null, position: null })}
          />
        )}
      </AnimatePresence>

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
            <TabTransition tabKey={activeTab}>
              {outfits.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {outfits.map((outfit, index) => {
                    const owned = isOwned(outfit.itemId);
                    const isShaking = shakeItemId === outfit.itemId;
                    const hasInsufficientFunds = user && outfit.price > user.coins;
                    
                    return (
                      <motion.div
                        key={outfit.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <ShakeOnError shake={isShaking}>
                          <Card3D className="h-full">
                            <motion.div
                              className="card-3d p-6 space-y-6 h-full relative"
                              whileHover={!owned && !shouldReduceMotion ? { 
                                scale: 1.03,
                                transition: { duration: 0.2 }
                              } : {}}
                              data-testid={`card-store-outfit-${outfit.itemId}`}
                            >
                              {owned && (
                                <Badge className="absolute top-4 left-4 z-10 gap-1 bg-green-500 text-white font-bold">
                                  <Star className="w-3 h-3" />
                                  Owned
                                </Badge>
                              )}
                              
                              {outfit.itemType === 'special' && (
                                <SparkleEffect active={!shouldReduceMotion}>
                                  <div className="absolute top-4 right-4 z-10">
                                    <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold">
                                      RARE
                                    </Badge>
                                  </div>
                                </SparkleEffect>
                              )}
                              
                              <div className="aspect-square bg-gradient-to-br from-blue-50 to-purple-50 rounded-3xl flex items-center justify-center">
                                <ShoppingBag className="w-24 h-24 text-blue-400" />
                              </div>
                              
                              <div className="space-y-4">
                                <div>
                                  <h3 className="font-display font-extrabold text-xl text-gray-900">{outfit.name}</h3>
                                  <p className="text-sm text-gray-600 mt-1">{outfit.description}</p>
                                </div>
                                
                                <div className="flex items-center justify-between">
                                  <div className="flex items-baseline gap-1">
                                    <AnimatedCounter 
                                      value={outfit.price} 
                                      className="text-3xl font-display font-extrabold text-yellow-600"
                                    />
                                    <span className="text-sm text-gray-600 font-bold">coins</span>
                                  </div>
                                  
                                  {user && (
                                    <motion.div 
                                      className="text-xs font-bold"
                                      animate={{ 
                                        color: hasInsufficientFunds ? '#ef4444' : '#22c55e'
                                      }}
                                    >
                                      Balance: <AnimatedCounter value={user.coins} />
                                    </motion.div>
                                  )}
                                </div>
                                
                                <motion.button
                                  className={`w-full px-6 py-3 rounded-full font-bold transition-all flex items-center justify-center gap-2 ${
                                    owned 
                                      ? 'bg-gray-300 text-gray-600 cursor-not-allowed' 
                                      : hasInsufficientFunds
                                      ? 'bg-red-500 text-white'
                                      : 'bg-blue-500 text-white hover:bg-blue-600'
                                  }`}
                                  whileHover={!owned && !hasInsufficientFunds ? { scale: 1.05 } : {}}
                                  whileTap={!owned ? { scale: 0.95 } : {}}
                                  onClick={(e) => handlePurchase(e, outfit.itemId, outfit.price)}
                                  disabled={!outfit.available || owned || purchaseMutation.isPending}
                                  data-testid={`button-buy-${outfit.itemId}`}
                                >
                                  {purchaseMutation.isPending && purchaseMutation.variables === outfit.itemId ? (
                                    <motion.div
                                      animate={{ rotate: 360 }}
                                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                    >
                                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                                    </motion.div>
                                  ) : owned ? (
                                    "Owned"
                                  ) : hasInsufficientFunds ? (
                                    <>
                                      <Coins className="w-4 h-4" />
                                      Need {outfit.price - (user?.coins || 0)} more
                                    </>
                                  ) : (
                                    <>
                                      <ShoppingCart className="w-4 h-4" />
                                      BUY NOW
                                    </>
                                  )}
                                </motion.button>
                              </div>
                            </motion.div>
                          </Card3D>
                        </ShakeOnError>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-white font-semibold">No outfits available in store yet</p>
                </div>
              )}
            </TabTransition>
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
                        <Sparkles className="w-24 h-24 text-purple-400" />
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
                            onClick={(e) => handlePurchase(e, accessory.itemId, accessory.price)}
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
    </AnimatedPage>
  );
}
