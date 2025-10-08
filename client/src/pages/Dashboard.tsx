import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

  // Check if user has COPPA consent
  const needsCoppaConsent = user && !user.parentEmail;

  // Check if user has a character
  const { data: character, isLoading: characterLoading, error: characterError } = useQuery({
    queryKey: ["/api/characters/me"],
    retry: false,
    enabled: !!user && !needsCoppaConsent,
  });

  // Treat 404 as "no character" (not an error)
  const is404 = characterError && (characterError as Error).message.includes('404');
  const hasCharacter = !!character;
  // Only check for character creation AFTER COPPA consent is satisfied
  const needsCharacterCreation = !needsCoppaConsent && !characterLoading && !hasCharacter && (is404 || !characterError);

  // Get user progress
  const { data: progress = [] } = useQuery({
    queryKey: ["/api/progress"],
    enabled: hasCharacter,
  });

  // Get user inventory
  const { data: inventory = [] } = useQuery({
    queryKey: ["/api/inventory"],
    enabled: hasCharacter,
  });

  // Handle unauthorized errors (but not 404s)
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

  // Redirect to COPPA consent if needed
  useEffect(() => {
    if (needsCoppaConsent) {
      setLocation('/coppa-consent');
    }
  }, [needsCoppaConsent, setLocation]);

  // Redirect to character creation if no character (including 404 case)
  useEffect(() => {
    if (needsCharacterCreation) {
      setLocation('/character-create');
    }
  }, [needsCharacterCreation, setLocation]);

  if (authLoading || characterLoading || needsCoppaConsent || needsCharacterCreation) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading your adventure...</p>
        </div>
      </div>
    );
  }

  if (!hasCharacter) {
    return null; // Will redirect to character creation
  }

  const completedDestinations = progress.filter((p: any) => p.completed).length;
  const ownedOutfits = inventory.filter((i: any) => i.itemType === 'outfit').length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-muted-foreground" />
              <div>
                <h2 className="font-display font-semibold">{character.name}</h2>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </div>
          </div>
          <a href="/api/logout">
            <Button variant="ghost" size="sm" data-testid="button-logout">
              <LogOut className="mr-2 w-4 h-4" />
              Logout
            </Button>
          </a>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
        {/* Welcome Section */}
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-display font-bold">
            Welcome back, {character.name}!
          </h1>
          <p className="text-muted-foreground">
            Ready for your next adventure?
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Trophy className="w-4 h-4 text-chart-4" />
                Destinations Completed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-display font-bold">{completedDestinations}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Keep exploring the world!
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Package className="w-4 h-4 text-primary" />
                Outfits Collected
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-display font-bold">{ownedOutfits}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Unlock more by completing quests!
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Globe className="w-4 h-4 text-chart-3" />
                Current Outfit
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Badge variant="outline" className="text-sm">
                {character.currentOutfit || 'Default'}
              </Badge>
              <p className="text-xs text-muted-foreground mt-2">
                Change in inventory
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="space-y-4">
          <h2 className="text-2xl font-display font-semibold">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card 
              className="hover-elevate active-elevate-2 cursor-pointer"
              onClick={() => setLocation('/globe')}
              data-testid="card-explore-destinations"
            >
              <CardContent className="p-6 text-center space-y-3">
                <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
                  <Globe className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-display font-semibold text-lg">Explore Destinations</h3>
                <p className="text-sm text-muted-foreground">
                  Start a new quest around the world
                </p>
              </CardContent>
            </Card>

            <Card 
              className="hover-elevate active-elevate-2 cursor-pointer"
              onClick={() => setLocation('/inventory')}
              data-testid="card-my-collection"
            >
              <CardContent className="p-6 text-center space-y-3">
                <div className="w-16 h-16 mx-auto bg-chart-3/10 rounded-full flex items-center justify-center">
                  <Package className="w-8 h-8 text-chart-3" />
                </div>
                <h3 className="font-display font-semibold text-lg">My Collection</h3>
                <p className="text-sm text-muted-foreground">
                  View and equip your outfits
                </p>
              </CardContent>
            </Card>

            <Card 
              className="hover-elevate active-elevate-2 cursor-pointer"
              onClick={() => setLocation('/store')}
              data-testid="card-elf-store"
            >
              <CardContent className="p-6 text-center space-y-3">
                <div className="w-16 h-16 mx-auto bg-chart-4/10 rounded-full flex items-center justify-center">
                  <Store className="w-8 h-8 text-chart-4" />
                </div>
                <h3 className="font-display font-semibold text-lg">Elf Store</h3>
                <p className="text-sm text-muted-foreground">
                  Get exclusive items and outfits
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recent Progress */}
        {progress.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-display font-semibold">Recent Adventures</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {progress.slice(0, 4).map((p: any) => (
                <Card key={p.id}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold">Destination {p.destinationId}</h4>
                      <p className="text-sm text-muted-foreground">
                        Step {p.currentStep} • {p.attemptsCount} attempts
                      </p>
                    </div>
                    {p.completed ? (
                      <Badge variant="default" className="gap-1">
                        <Trophy className="w-3 h-3" />
                        Completed
                      </Badge>
                    ) : (
                      <Badge variant="secondary">In Progress</Badge>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
