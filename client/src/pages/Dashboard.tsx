import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Globe, Package, Store, Trophy, LogOut, User } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  const needsCoppaConsent = user && !user.parentEmail;

  const { data: character, isLoading: characterLoading, error: characterError } = useQuery({
    queryKey: ["/api/characters/me"],
    retry: false,
    enabled: !!user && !needsCoppaConsent,
  });

  const is404 = characterError && (characterError as Error).message.includes('404');
  const hasCharacter = !!character;
  const needsCharacterCreation = !needsCoppaConsent && !characterLoading && !hasCharacter && (is404 || !characterError);

  const { data: progress = [] } = useQuery({
    queryKey: ["/api/progress"],
    enabled: hasCharacter,
  });

  const { data: inventory = [] } = useQuery({
    queryKey: ["/api/inventory"],
    enabled: hasCharacter,
  });

  useEffect(() => {
    if (characterError && !is404 && isUnauthorizedError(characterError as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [characterError, is404, toast]);

  useEffect(() => {
    if (needsCoppaConsent) {
      setLocation('/coppa-consent');
    }
  }, [needsCoppaConsent, setLocation]);

  useEffect(() => {
    if (needsCharacterCreation) {
      setLocation('/character-create');
    }
  }, [needsCharacterCreation, setLocation]);

  if (authLoading || characterLoading || needsCoppaConsent || needsCharacterCreation) {
    return (
      <div className="min-h-screen bg-gradient-sky flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-white font-semibold">Loading your adventure...</p>
        </div>
      </div>
    );
  }

  if (!hasCharacter) {
    return null;
  }

  const completedDestinations = progress.filter((p: any) => p.completed).length;
  const ownedOutfits = inventory.filter((i: any) => i.itemType === 'outfit').length;

  return (
    <div className="min-h-screen bg-gradient-sky">
      {/* Header */}
      <header className="bg-white/20 backdrop-blur border-b border-white/30 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-subtle">
                <User className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h2 className="font-display font-bold text-white">{character.name}</h2>
                <p className="text-xs text-white/80">{user?.email}</p>
              </div>
            </div>
          </div>
          <a href="/api/logout">
            <button className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-full font-semibold transition-all" data-testid="button-logout">
              <LogOut className="mr-2 w-4 h-4 inline" />
              Logout
            </button>
          </a>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
        {/* Welcome Section */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl md:text-5xl font-display font-extrabold text-white drop-shadow-lg">
            WELCOME BACK, {character.name.toUpperCase()}!
          </h1>
          <p className="text-xl text-white/90 font-semibold">
            Ready for your next adventure?
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card-3d p-6 text-center space-y-3">
            <div className="w-16 h-16 mx-auto bg-yellow-100 rounded-full flex items-center justify-center shadow-subtle">
              <Trophy className="w-8 h-8 text-yellow-600" />
            </div>
            <div className="text-4xl font-display font-extrabold text-gray-900">{completedDestinations}</div>
            <p className="text-sm text-gray-600 font-semibold">
              Destinations Completed
            </p>
          </div>

          <div className="card-3d p-6 text-center space-y-3">
            <div className="w-16 h-16 mx-auto bg-purple-100 rounded-full flex items-center justify-center shadow-subtle">
              <Package className="w-8 h-8 text-purple-600" />
            </div>
            <div className="text-4xl font-display font-extrabold text-gray-900">{ownedOutfits}</div>
            <p className="text-sm text-gray-600 font-semibold">
              Outfits Collected
            </p>
          </div>

          <div className="card-3d p-6 text-center space-y-3">
            <div className="w-16 h-16 mx-auto bg-blue-100 rounded-full flex items-center justify-center shadow-subtle">
              <Globe className="w-8 h-8 text-blue-600" />
            </div>
            <Badge className="text-base px-4 py-2 bg-green-100 text-green-700 font-bold">
              {character.currentOutfit || 'Default'}
            </Badge>
            <p className="text-sm text-gray-600 font-semibold">
              Current Outfit
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          <h2 className="text-3xl font-display font-bold text-white text-center">QUICK ACTIONS</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <button
              className="card-3d p-8 text-center space-y-4 hover:scale-105 transition-transform"
              onClick={() => setLocation('/globe')}
              data-testid="card-explore-destinations"
            >
              <div className="w-20 h-20 mx-auto bg-blue-500 rounded-full flex items-center justify-center shadow-elevated">
                <Globe className="w-10 h-10 text-white" />
              </div>
              <h3 className="font-display font-extrabold text-xl text-gray-900">EXPLORE DESTINATIONS</h3>
              <p className="text-sm text-gray-600">
                Start a new quest around the world
              </p>
            </button>

            <button
              className="card-3d p-8 text-center space-y-4 hover:scale-105 transition-transform"
              onClick={() => setLocation('/inventory')}
              data-testid="card-my-collection"
            >
              <div className="w-20 h-20 mx-auto bg-green-500 rounded-full flex items-center justify-center shadow-elevated">
                <Package className="w-10 h-10 text-white" />
              </div>
              <h3 className="font-display font-extrabold text-xl text-gray-900">MY COLLECTION</h3>
              <p className="text-sm text-gray-600">
                View and equip your outfits
              </p>
            </button>

            <button
              className="card-3d p-8 text-center space-y-4 hover:scale-105 transition-transform"
              onClick={() => setLocation('/store')}
              data-testid="card-elf-store"
            >
              <div className="w-20 h-20 mx-auto bg-purple-500 rounded-full flex items-center justify-center shadow-elevated">
                <Store className="w-10 h-10 text-white" />
              </div>
              <h3 className="font-display font-extrabold text-xl text-gray-900">ELF STORE</h3>
              <p className="text-sm text-gray-600">
                Get exclusive items and outfits
              </p>
            </button>
          </div>
        </div>

        {/* Recent Progress */}
        {progress.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-3xl font-display font-bold text-white text-center">RECENT ADVENTURES</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {progress.slice(0, 4).map((p: any) => (
                <div key={p.id} className="bg-white/90 backdrop-blur rounded-2xl p-4 flex items-center justify-between shadow-subtle">
                  <div>
                    <h4 className="font-bold text-gray-900">Destination {p.destinationId}</h4>
                    <p className="text-sm text-gray-600">
                      Step {p.currentStep} • {p.attemptsCount} attempts
                    </p>
                  </div>
                  {p.completed ? (
                    <Badge className="gap-1 bg-green-500 text-white font-bold">
                      <Trophy className="w-3 h-3" />
                      Done
                    </Badge>
                  ) : (
                    <Badge className="bg-blue-100 text-blue-700 font-bold">In Progress</Badge>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
