import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { Globe, Package, Store, Trophy, MapPin, Star } from "lucide-react";
import elfMascot from "@assets/generated_images/Educational_elf_mascot_character_62fa86e2.png";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  
  // Mock character data (will come from backend)
  const character = JSON.parse(localStorage.getItem('character') || '{}');
  const characterName = character.name || 'Explorer';

  const stats = {
    destinationsVisited: 3,
    totalDestinations: 25,
    outfitsUnlocked: 4,
    questsCompleted: 15,
  };

  const recentDestinations = [
    { id: '1', name: 'Paris, France', completed: true, country: 'France', flag: '🇫🇷' },
    { id: '2', name: 'Tokyo, Japan', completed: true, country: 'Japan', flag: '🇯🇵' },
    { id: '3', name: 'Cairo, Egypt', completed: false, country: 'Egypt', flag: '🇪🇬' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Avatar className="w-12 h-12 border-2 border-primary">
              <AvatarImage src={elfMascot} alt={characterName} />
              <AvatarFallback>{characterName[0]}</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="font-display font-semibold text-lg">{characterName}</h2>
              <p className="text-xs text-muted-foreground">Level 3 Explorer</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="icon"
              onClick={() => setLocation('/inventory')}
              data-testid="button-nav-inventory"
            >
              <Package className="w-5 h-5" />
            </Button>
            <Button 
              variant="outline" 
              size="icon"
              onClick={() => setLocation('/store')}
              data-testid="button-nav-store"
            >
              <Store className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
        {/* Progress Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-2 border-primary/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold">Destinations</h3>
                </div>
                <span className="text-2xl font-display font-bold text-primary">
                  {stats.destinationsVisited}/{stats.totalDestinations}
                </span>
              </div>
              <Progress value={(stats.destinationsVisited / stats.totalDestinations) * 100} className="h-2" />
            </CardContent>
          </Card>

          <Card className="border-2 border-chart-3/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-chart-3" />
                  <h3 className="font-semibold">Outfits</h3>
                </div>
                <span className="text-2xl font-display font-bold text-chart-3">
                  {stats.outfitsUnlocked}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">Collected</p>
            </CardContent>
          </Card>

          <Card className="border-2 border-chart-4/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-chart-4" />
                  <h3 className="font-semibold">Quests</h3>
                </div>
                <span className="text-2xl font-display font-bold text-chart-4">
                  {stats.questsCompleted}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">Completed</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Action Card - Globe */}
        <Card className="border-2 border-primary/30 bg-gradient-to-br from-primary/5 to-chart-2/5">
          <CardContent className="p-8 md:p-12 text-center space-y-6">
            <div className="flex justify-center">
              <div className="w-32 h-32 bg-white/50 rounded-full flex items-center justify-center shadow-lg">
                <Globe className="w-20 h-20 text-primary" />
              </div>
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl md:text-3xl font-display font-bold">
                Where is your elf today?
              </h2>
              <p className="text-muted-foreground max-w-lg mx-auto">
                Spin the globe and discover amazing places around the world!
              </p>
            </div>
            <Button 
              size="lg"
              className="h-14 px-8 text-lg font-display font-semibold shadow-lg"
              onClick={() => setLocation('/globe')}
              data-testid="button-find-elf"
            >
              <MapPin className="mr-2 w-5 h-5" />
              Find My Elf
            </Button>
          </CardContent>
        </Card>

        {/* Recent Destinations */}
        <Card>
          <CardHeader>
            <CardTitle className="font-display text-xl">Recent Adventures</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentDestinations.map((dest) => (
              <div
                key={dest.id}
                className="flex items-center justify-between p-4 border-2 rounded-lg hover-elevate cursor-pointer"
                onClick={() => dest.completed && setLocation(`/destination/${dest.id}`)}
                data-testid={`card-destination-${dest.id}`}
              >
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{dest.flag}</div>
                  <div>
                    <h3 className="font-semibold">{dest.name}</h3>
                    <p className="text-xs text-muted-foreground">{dest.country}</p>
                  </div>
                </div>
                {dest.completed ? (
                  <Badge variant="default" className="gap-1">
                    <Star className="w-3 h-3" />
                    Completed
                  </Badge>
                ) : (
                  <Badge variant="secondary">In Progress</Badge>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
