import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLocation, useParams } from "wouter";
import { Trophy, Star, Package, Home } from "lucide-react";

export default function QuestComplete() {
  const params = useParams();
  const destinationId = params.id;
  const [, setLocation] = useLocation();

  // Mock completion data (will come from backend)
  const completion = {
    destinationName: 'Dubai, UAE',
    flag: '🇦🇪',
    questsCompleted: 10,
    attemptsUsed: 12,
    unlockedOutfit: {
      id: 'dubai_traditional',
      name: 'Traditional UAE Outfit',
      emoji: '👘',
    },
    funFacts: [
      'Dubai has the world\'s tallest building, the Burj Khalifa!',
      'The word "Dubai" comes from Arabic meaning "baby locust".',
      'Dubai has an indoor ski resort in the middle of the desert!',
    ],
  };

  return (
    <div className="min-h-screen bg-gradient-success flex items-center justify-center p-4">
      <div className="max-w-3xl w-full space-y-6 animate-in zoom-in-95 duration-500">
        {/* Success Header */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-2xl animate-bounce">
              <Trophy className="w-12 h-12 text-chart-4" />
            </div>
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl md:text-5xl font-display font-bold text-white drop-shadow-lg">
              Quest Complete!
            </h1>
            <div className="flex items-center justify-center gap-2">
              <span className="text-3xl">{completion.flag}</span>
              <p className="text-xl text-white/90 font-semibold">
                {completion.destinationName}
              </p>
            </div>
          </div>
        </div>

        {/* Stats Card */}
        <Card className="border-0 shadow-2xl">
          <CardContent className="p-8 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-primary/10 rounded-lg">
                <div className="text-3xl font-display font-bold text-primary">
                  {completion.questsCompleted}
                </div>
                <p className="text-sm text-muted-foreground">Questions Solved</p>
              </div>
              <div className="text-center p-4 bg-chart-3/10 rounded-lg">
                <div className="text-3xl font-display font-bold text-chart-3">
                  {completion.attemptsUsed}
                </div>
                <p className="text-sm text-muted-foreground">Total Attempts</p>
              </div>
            </div>

            {/* Unlocked Outfit */}
            {completion.unlockedOutfit && (
              <div className="border-2 border-primary/30 bg-primary/5 rounded-lg p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <Badge className="gap-1">
                    <Star className="w-3 h-3" />
                    New Outfit Unlocked!
                  </Badge>
                  <span className="text-4xl">{completion.unlockedOutfit.emoji}</span>
                </div>
                <div>
                  <h3 className="font-display font-semibold text-lg">
                    {completion.unlockedOutfit.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Added to your inventory
                  </p>
                </div>
              </div>
            )}

            {/* Fun Facts */}
            <div className="space-y-3">
              <h3 className="font-display font-semibold text-lg flex items-center gap-2">
                <Star className="w-5 h-5 text-chart-4" />
                Did You Know?
              </h3>
              <div className="space-y-2">
                {completion.funFacts.map((fact, index) => (
                  <div 
                    key={index}
                    className="bg-muted/50 p-3 rounded-lg text-sm animate-in fade-in-50 slide-in-from-left-5"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <span className="font-character">{fact}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button 
            size="lg"
            variant="outline"
            className="h-14 bg-white font-display font-semibold"
            onClick={() => setLocation('/inventory')}
            data-testid="button-view-inventory"
          >
            <Package className="mr-2 w-5 h-5" />
            View Outfit
          </Button>
          <Button 
            size="lg"
            className="h-14 bg-white text-primary hover:bg-white/90 font-display font-semibold"
            onClick={() => setLocation('/dashboard')}
            data-testid="button-back-home"
          >
            <Home className="mr-2 w-5 h-5" />
            Back Home
          </Button>
        </div>
      </div>
    </div>
  );
}
