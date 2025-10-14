import { useQuery } from "@tanstack/react-query";
import { useLocation, useParams, Link } from "wouter";
import { ArrowLeft, Award, ShoppingBag, Sparkles, Trophy, MapPin } from "lucide-react";
import type { Character, Inventory, UserProgress, Destination, User } from "@shared/schema";
import { COUNTRIES_DATA } from "@shared/countries-data";
import { OUTFIT_CATALOG } from "@/lib/outfits";

interface ProfileStats {
  totalRoundsCompleted: number;
  destinationsCompleted: number;
  totalCoins: number;
  itemsOwned: number;
}

export default function Profile() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const destinationId = params.id;

  // Fetch user data
  const { data: user } = useQuery<User>({ 
    queryKey: ["/api/auth/user"] 
  });

  const { data: character } = useQuery<Character>({ 
    queryKey: ["/api/characters/me"] 
  });

  const { data: inventory = [] } = useQuery<Inventory[]>({ 
    queryKey: ["/api/inventory"] 
  });

  const { data: progress = [] } = useQuery<UserProgress[]>({ 
    queryKey: ["/api/progress"] 
  });

  const { data: destinations = [] } = useQuery<Destination[]>({ 
    queryKey: ["/api/destinations"] 
  });

  // Calculate stats
  const stats: ProfileStats = {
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

  // Process inventory items with OUTFIT_CATALOG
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
      acquired: !!inventoryItem,
      equipped: character?.currentOutfit === outfitId,
      source: inventoryItem?.source || 'unknown',
      locked: !inventoryItem,
    };
  });

  const allInventoryItems = [...allOutfits, ...accessoryItems.map(a => ({
    id: a.id,
    name: a.itemId,
    image: null,
    emoji: '🎁',
    acquired: true,
    equipped: false,
    source: a.source,
    locked: false,
    category: 'accessory' as const
  }))];

  if (!character) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[hsl(195,85%,75%)] to-[hsl(200,80%,85%)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-white border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[hsl(195,85%,75%)] to-[hsl(200,80%,85%)]">
      {/* Header */}
      <header className="bg-white/30 backdrop-blur-lg border-b-4 border-white/40 sticky top-0 z-10 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <button
            onClick={() => setLocation('/globe')}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 hover:bg-white transition-all shadow-md hover:shadow-lg"
            data-testid="button-back-to-globe"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-bold">Back to Globe</span>
          </button>
          
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-purple-600" />
            My Profile
          </h1>
          
          <div className="w-32" /> {/* Spacer for centering */}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Character Card */}
        <div className="card-3d bg-white rounded-3xl p-8 shadow-2xl border-4 border-purple-200">
          <div className="flex flex-col md:flex-row items-center gap-8">
            {/* Elf Display */}
            <div className="relative">
              <div className="w-48 h-48 rounded-full bg-gradient-to-br from-purple-200 to-pink-200 p-2 shadow-2xl">
                <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                  <div className="text-6xl" data-testid="text-character-emoji">
                    {character.gender === 'girl' ? '👧' : character.gender === 'boy' ? '👦' : '🧒'}
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-2 -right-2 bg-yellow-400 rounded-full p-3 shadow-lg border-4 border-white">
                <Trophy className="w-6 h-6 text-yellow-900" />
              </div>
            </div>

            {/* Character Info */}
            <div className="flex-1 text-center md:text-left space-y-4">
              <h2 className="font-display font-extrabold text-4xl bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent" data-testid="text-character-name">
                {character.name}
              </h2>
              
              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                {user?.ageGroup && (
                  <div className="bg-purple-100 px-4 py-2 rounded-full border-2 border-purple-300">
                    <span className="font-bold text-purple-700">Age: {user.ageGroup}</span>
                  </div>
                )}
                <div className="bg-pink-100 px-4 py-2 rounded-full border-2 border-pink-300">
                  <span className="font-bold text-pink-700">Skin: {character.skinTone}</span>
                </div>
                <div className="bg-yellow-100 px-4 py-2 rounded-full border-2 border-yellow-300 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-yellow-600" />
                  <span className="font-bold text-yellow-700">{stats.totalCoins} Coins</span>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-4 pt-4">
                <div className="text-center p-3 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl border-2 border-blue-200">
                  <div className="text-2xl font-bold text-blue-600" data-testid="text-destinations-completed">{stats.destinationsCompleted}</div>
                  <div className="text-xs font-semibold text-blue-700">Destinations</div>
                </div>
                <div className="text-center p-3 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl border-2 border-green-200">
                  <div className="text-2xl font-bold text-green-600" data-testid="text-rounds-completed">{stats.totalRoundsCompleted}</div>
                  <div className="text-xs font-semibold text-green-700">Rounds</div>
                </div>
                <div className="text-center p-3 bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl border-2 border-purple-200">
                  <div className="text-2xl font-bold text-purple-600" data-testid="text-items-owned">{stats.itemsOwned}</div>
                  <div className="text-xs font-semibold text-purple-700">Items</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Awards Section */}
        <div className="card-3d bg-white rounded-3xl p-8 shadow-2xl border-4 border-yellow-200">
          <h3 className="font-display font-extrabold text-3xl bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent flex items-center gap-3 mb-6">
            <Award className="w-8 h-8 text-yellow-600" />
            My Achievements
          </h3>

          {completedDestinations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {completedDestinations.map((completed) => (
                <div
                  key={completed.destinationId}
                  className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-6 border-3 border-green-300 shadow-lg space-y-3"
                  data-testid={`card-achievement-${completed.destinationId}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-4xl" aria-hidden="true">{completed.countryData?.flag || '🏴'}</span>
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
              <Award className="w-16 h-16 mx-auto text-gray-300" />
              <p className="text-gray-500 font-semibold">No achievements yet. Complete destinations to earn awards!</p>
              <button
                onClick={() => setLocation('/globe')}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full font-bold shadow-lg hover:shadow-xl transition-all"
                data-testid="button-start-exploring"
              >
                Start Exploring
              </button>
            </div>
          )}
        </div>

        {/* Inventory Section */}
        <div className="card-3d bg-white rounded-3xl p-8 shadow-2xl border-4 border-pink-200">
          <h3 className="font-display font-extrabold text-3xl bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-3 mb-6">
            <ShoppingBag className="w-8 h-8 text-pink-600" />
            My Items & Outfits
          </h3>

          {allInventoryItems.filter(i => i.acquired).length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {allInventoryItems.filter(i => i.acquired).map((item) => (
                <div
                  key={item.id}
                  className={`relative rounded-2xl p-4 border-3 shadow-lg transition-all ${
                    item.equipped
                      ? 'bg-gradient-to-br from-yellow-100 to-yellow-200 border-yellow-400 ring-4 ring-yellow-400'
                      : 'bg-gradient-to-br from-gray-50 to-gray-100 border-gray-300'
                  }`}
                  data-testid={`card-inventory-item-${item.id}`}
                >
                  {item.equipped && (
                    <div className="absolute -top-2 -right-2 bg-yellow-400 rounded-full p-2 border-2 border-white shadow-md">
                      <Sparkles className="w-4 h-4 text-yellow-900" />
                    </div>
                  )}
                  
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-24 object-cover rounded-lg mb-3"
                      data-testid={`img-item-${item.id}`}
                    />
                  ) : (
                    <div className="w-full h-24 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg mb-3 flex items-center justify-center">
                      <span className="text-4xl">{item.emoji}</span>
                    </div>
                  )}
                  
                  <h4 className="font-bold text-sm text-gray-900 text-center" data-testid={`text-item-name-${item.id}`}>
                    {item.name}
                  </h4>
                  {item.equipped && (
                    <p className="text-xs text-green-600 text-center font-bold">✓ Equipped</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 space-y-4">
              <ShoppingBag className="w-16 h-16 mx-auto text-gray-300" />
              <p className="text-gray-500 font-semibold">No items yet. Visit the store to get new outfits!</p>
              <button
                onClick={() => setLocation('/store')}
                className="px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-full font-bold shadow-lg hover:shadow-xl transition-all"
                data-testid="button-visit-store"
              >
                Visit Store
              </button>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-4 justify-center pb-8">
          <Link href="/inventory">
            <button
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full font-bold shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
              data-testid="button-manage-inventory"
            >
              <ShoppingBag className="w-5 h-5" />
              Manage Inventory
            </button>
          </Link>
          <Link href="/store">
            <button
              className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-full font-bold shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
              data-testid="button-go-to-store"
            >
              <Sparkles className="w-5 h-5" />
              Shop for Items
            </button>
          </Link>
        </div>
      </main>
    </div>
  );
}
