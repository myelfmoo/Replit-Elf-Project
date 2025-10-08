import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Globe, Sparkles, Heart, Trophy } from "lucide-react";
import { useLocation } from "wouter";
import elfMascot from "@assets/generated_images/Educational_elf_mascot_character_62fa86e2.png";
import globeIcon from "@assets/generated_images/Interactive_3D_globe_icon_69996f40.png";

export default function Welcome() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-magical flex items-center justify-center p-4">
      <div className="max-w-4xl w-full space-y-8">
        {/* Hero Section */}
        <div className="text-center space-y-6">
          <div className="flex justify-center mb-6">
            <img 
              src={elfMascot} 
              alt="Friendly Elf Mascot" 
              className="w-32 h-32 md:w-40 md:h-40 object-contain animate-bounce"
            />
          </div>
          
          <h1 className="text-4xl md:text-6xl font-display font-bold text-white drop-shadow-lg">
            Where's My Elf?
          </h1>
          
          <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto font-medium">
            Join your magical elf on an exciting adventure around the world! 
            Solve puzzles, learn about amazing places, and unlock cool outfits!
          </p>
        </div>

        {/* Features Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          <Card className="bg-white/95 backdrop-blur border-0 shadow-xl hover-elevate active-elevate-2">
            <CardContent className="p-6 text-center space-y-3">
              <div className="w-12 h-12 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
                <Globe className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-lg">Explore the World</h3>
              <p className="text-sm text-muted-foreground">
                Travel to amazing places and discover fun facts about different countries!
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/95 backdrop-blur border-0 shadow-xl hover-elevate active-elevate-2">
            <CardContent className="p-6 text-center space-y-3">
              <div className="w-12 h-12 mx-auto bg-chart-3/10 rounded-full flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-chart-3" />
              </div>
              <h3 className="font-display font-semibold text-lg">Create Your Elf</h3>
              <p className="text-sm text-muted-foreground">
                Design your own unique elf with different styles, colors, and outfits!
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/95 backdrop-blur border-0 shadow-xl hover-elevate active-elevate-2">
            <CardContent className="p-6 text-center space-y-3">
              <div className="w-12 h-12 mx-auto bg-chart-4/10 rounded-full flex items-center justify-center">
                <Trophy className="w-6 h-6 text-chart-4" />
              </div>
              <h3 className="font-display font-semibold text-lg">Unlock Rewards</h3>
              <p className="text-sm text-muted-foreground">
                Complete challenges to earn special outfits and accessories!
              </p>
            </CardContent>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="text-center space-y-4">
          <a href="/api/login">
            <Button 
              size="lg" 
              className="text-lg px-8 py-6 h-auto bg-white text-primary hover:bg-white/90 shadow-2xl font-display font-semibold"
              data-testid="button-get-started"
            >
              Start Your Adventure!
            </Button>
          </a>
          
          <p className="text-xs text-white/80">
            <Heart className="w-3 h-3 inline mr-1" />
            Safe, educational, and fun for kids!
          </p>
        </div>

        {/* Globe Preview */}
        <div className="flex justify-center mt-8">
          <img 
            src={globeIcon} 
            alt="Interactive Globe" 
            className="w-48 h-48 object-contain opacity-90"
          />
        </div>
      </div>
    </div>
  );
}
