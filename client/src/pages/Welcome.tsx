import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Globe, Sparkles, Trophy } from "lucide-react";
import { useLocation } from "wouter";
import elfMascot from "@assets/generated_images/Educational_elf_mascot_character_62fa86e2.png";

export default function Welcome() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-sky flex items-center justify-center p-4 md:p-8">
      <div className="max-w-5xl w-full space-y-12">
        {/* Hero Section with Elf */}
        <div className="text-center space-y-8">
          <div className="flex justify-center">
            <div className="relative">
              <div className="w-40 h-40 md:w-48 md:h-48 rounded-full bg-white/40 blur-2xl absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"></div>
              <img 
                src={elfMascot} 
                alt="Friendly Elf Mascot" 
                className="w-40 h-40 md:w-48 md:h-48 object-contain animate-bounce relative z-10"
              />
            </div>
          </div>
          
          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl font-display font-extrabold text-white drop-shadow-2xl leading-tight">
              WHERE'S MY ELF?
            </h1>
            
            <p className="text-xl md:text-2xl text-white/95 max-w-3xl mx-auto font-semibold leading-relaxed">
              Join your magical elf on an exciting adventure around the world!
            </p>
          </div>
        </div>

        {/* CTA Button */}
        <div className="flex justify-center">
          <a href="/api/login" className="block">
            <button
              className="btn-pill-white text-xl md:text-2xl px-16 py-6 shadow-ultra hover:shadow-elevated transition-all"
              data-testid="button-get-started"
            >
              START ADVENTURE
            </button>
          </a>
        </div>

        {/* Features Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card-3d p-8 text-center space-y-4 hover:scale-105 transition-transform">
            <div className="w-16 h-16 mx-auto bg-blue-100 rounded-full flex items-center justify-center shadow-subtle">
              <Globe className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="font-display font-bold text-xl">Explore the World</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Travel to amazing places and discover fun facts about different countries!
            </p>
          </div>

          <div className="card-3d p-8 text-center space-y-4 hover:scale-105 transition-transform">
            <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center shadow-subtle">
              <Sparkles className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="font-display font-bold text-xl">Create Your Elf</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Design your own unique elf with different styles, colors, and outfits!
            </p>
          </div>

          <div className="card-3d p-8 text-center space-y-4 hover:scale-105 transition-transform">
            <div className="w-16 h-16 mx-auto bg-yellow-100 rounded-full flex items-center justify-center shadow-subtle">
              <Trophy className="w-8 h-8 text-yellow-600" />
            </div>
            <h3 className="font-display font-bold text-xl">Unlock Rewards</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Complete challenges to earn special outfits and accessories!
            </p>
          </div>
        </div>

        {/* Safe & Fun Badge */}
        <div className="flex justify-center">
          <div className="bg-white/90 backdrop-blur rounded-full px-8 py-3 shadow-elevated">
            <p className="text-sm font-semibold text-gray-700">
              ✨ Safe, educational, and fun for kids!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
