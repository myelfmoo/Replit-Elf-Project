import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Globe, Sparkles, Trophy, Book, MapPin, Gift, Shield, Heart, Star } from "lucide-react";
import { useLocation } from "wouter";
import elfMascot from "@assets/GPT_Image_1__a_chrismass_elf_holding_the_earth_1 (1)_1759894191796.png";
import elfLogo from "@/assets/icons/elfie_logo.png";

export default function Welcome() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-elf overflow-x-hidden">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-400/20 via-transparent to-transparent"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 md:pt-20 md:pb-28">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            {/* Left: Content */}
            <div className="space-y-8 text-white">
              <div className="inline-block">
                <div className="bg-black/40 backdrop-blur-md rounded-full px-6 py-3 text-sm font-bold flex items-center gap-2 shadow-2xl border border-white/20">
                  <Globe className="w-5 h-5" />
                  EDUCATIONAL ADVENTURE PLATFORM
                </div>
              </div>
              
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-extrabold leading-[0.9] tracking-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
                WHERE'S<br />MY ELF?
              </h1>
              
              <div className="bg-black/30 backdrop-blur-md rounded-2xl px-6 py-5 border border-white/20 shadow-2xl max-w-2xl">
                <p className="text-lg sm:text-xl md:text-2xl text-white leading-relaxed font-semibold drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
                  A fun learning adventure where children explore the world and meet their magical elf friend!
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 pt-6">
                <a 
                  href="/character-create"
                  className="btn-pill-white text-base sm:text-lg px-8 sm:px-10 py-4 sm:py-5 shadow-ultra hover:shadow-elevated transition-all w-full sm:w-auto min-h-[48px] flex items-center justify-center font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  data-testid="button-get-started"
                >
                  START ADVENTURE
                </a>
                <button
                  onClick={() => {
                    const featuresSection = document.getElementById('features');
                    featuresSection?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="btn-pill-action bg-white/10 border-2 border-white/40 text-white hover:bg-white/20 text-base sm:text-lg px-8 sm:px-10 py-4 sm:py-5 transition-all w-full sm:w-auto backdrop-blur-sm min-h-[48px] font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-full"
                  data-testid="button-learn-more"
                >
                  LEARN MORE
                </button>
              </div>
              
              <div className="flex items-center gap-4 pt-6 bg-black/30 backdrop-blur-md rounded-full px-4 sm:px-6 py-3 sm:py-4 border border-white/20 shadow-2xl inline-flex">
                <div className="flex -space-x-3" aria-hidden="true">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-green border-3 border-white shadow-lg"></div>
                  ))}
                </div>
                <div className="text-sm sm:text-base">
                  <p className="font-bold text-base sm:text-lg drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]">Over 1,000 Children</p>
                  <p className="text-white text-sm sm:text-base drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]">Learning Every Day</p>
                </div>
              </div>
            </div>
            
            {/* Right: Logo */}
            <div className="flex justify-center md:justify-end">
              <div className="relative w-full max-w-[400px] sm:max-w-[500px] md:max-w-[600px]">
                {/* Background glow effects */}
                <div className="absolute inset-0 bg-gradient-to-br from-green-400/40 via-yellow-300/30 to-blue-400/20 rounded-full blur-[100px] scale-125 animate-pulse" style={{ animationDuration: '4s' }}></div>
                <div className="absolute top-10 right-10 w-40 h-40 bg-yellow-300/30 rounded-full blur-3xl"></div>
                <div className="absolute bottom-16 left-16 w-32 h-32 bg-green-300/30 rounded-full blur-2xl"></div>
                
                {/* Logo Container */}
                <div className="relative flex items-center justify-center p-8">
                  <img 
                    src={elfLogo} 
                    alt="Where's My Elf Logo" 
                    className="w-full h-auto relative z-10"
                    style={{
                      filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.4)) drop-shadow(0 0 60px rgba(255,255,255,0.6))'
                    }}
                    data-testid="img-elfie-logo"
                  />
                  
                  {/* Decorative sparkles */}
                  <div className="absolute top-8 right-8 w-4 h-4 bg-yellow-400 rounded-full shadow-xl animate-ping" style={{ animationDuration: '2s' }}></div>
                  <div className="absolute top-24 left-12 w-3 h-3 bg-blue-400 rounded-full shadow-lg animate-ping" style={{ animationDuration: '3s', animationDelay: '1s' }}></div>
                  <div className="absolute bottom-24 right-16 w-3 h-3 bg-green-400 rounded-full shadow-md animate-ping" style={{ animationDuration: '2.5s', animationDelay: '0.5s' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div id="features" className="bg-gradient-sky py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12 sm:mb-16 px-4">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-extrabold mb-4">
              LEARN THROUGH ADVENTURE
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-gray-700 max-w-3xl mx-auto">
              Where's My Elf makes learning fun! Children explore geography, history, math, and science through exciting quests around the world.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 mb-12">
            <div className="card-3d p-6 sm:p-8 text-center space-y-4 hover:scale-105 transition-transform">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center shadow-ultra" aria-hidden="true">
                <Globe className="w-10 h-10 text-white" />
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl md:text-2xl">Explore the World in 3D</h3>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Spin and explore a 3D globe. Click on any country to start learning. Each place has its own fun questions and facts!
              </p>
            </div>

            <div className="card-3d p-6 sm:p-8 text-center space-y-4 hover:scale-105 transition-transform">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center shadow-ultra" aria-hidden="true">
                <Book className="w-10 h-10 text-white" />
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl md:text-2xl">Always Fresh Content</h3>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Questions come from trusted sources like NASA and educational databases. Content stays up-to-date and accurate!
              </p>
            </div>

            <div className="card-3d p-6 sm:p-8 text-center space-y-4 hover:scale-105 transition-transform">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-purple-400 to-purple-600 rounded-full flex items-center justify-center shadow-ultra" aria-hidden="true">
                <Sparkles className="w-10 h-10 text-white" />
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl md:text-2xl">Create Your Own Elf</h3>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Design your elf friend! Choose styles, outfits, and accessories. Unlock more options as you learn and play!
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="card-3d p-6 sm:p-8 text-center space-y-4 hover:scale-105 transition-transform">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-ultra" aria-hidden="true">
                <Trophy className="w-10 h-10 text-white" />
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl md:text-2xl">Earn Fun Rewards</h3>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Answer questions to earn coins! Use coins to buy special outfits and collect prizes. Learning earns rewards!
              </p>
            </div>

            <div className="card-3d p-6 sm:p-8 text-center space-y-4 hover:scale-105 transition-transform">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-pink-400 to-pink-600 rounded-full flex items-center justify-center shadow-ultra" aria-hidden="true">
                <MapPin className="w-10 h-10 text-white" />
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl md:text-2xl">See Your Progress</h3>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Watch the world map fill up! Each completed country shows how much your child is learning about our planet.
              </p>
            </div>

            <div className="card-3d p-6 sm:p-8 text-center space-y-4 hover:scale-105 transition-transform">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full flex items-center justify-center shadow-ultra" aria-hidden="true">
                <Gift className="w-10 h-10 text-white" />
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl md:text-2xl">Shop for Outfits</h3>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Spend your earned coins at the store! Buy special outfits and accessories for your elf friend.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12 sm:mb-16 px-4">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-extrabold mb-4">
              EASY TO START
            </h2>
            <p className="text-base sm:text-lg text-gray-600 max-w-3xl mx-auto">
              Four simple steps to begin your child's learning adventure
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              { num: "1", title: "Create Your Elf", desc: "Pick how your elf friend looks. Choose hair, outfits, and colors!", icon: Sparkles, color: "from-purple-400 to-purple-600" },
              { num: "2", title: "Choose a Country", desc: "Spin the 3D globe. Click on any country to visit!", icon: Globe, color: "from-blue-400 to-blue-600" },
              { num: "3", title: "Answer Questions", desc: "Learn about geography, history, math, and science through fun questions!", icon: Book, color: "from-green-400 to-green-600" },
              { num: "4", title: "Earn Coins", desc: "Get coins for correct answers. Use coins to unlock prizes!", icon: Trophy, color: "from-yellow-400 to-orange-500" }
            ].map((step, i) => (
              <div key={i} className="text-center space-y-4">
                <div className="relative">
                  <div className={`w-24 h-24 mx-auto bg-gradient-to-br ${step.color} rounded-full flex items-center justify-center shadow-ultra`} aria-hidden="true">
                    <step.icon className="w-12 h-12 text-white" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-10 h-10 bg-white rounded-full shadow-elevated flex items-center justify-center font-display font-bold text-xl" aria-label={`Step ${step.num}`}>
                    {step.num}
                  </div>
                </div>
                <h3 className="font-display font-bold text-base sm:text-lg md:text-xl">{step.title}</h3>
                <p className="text-gray-600 text-base leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Educational Value */}
      <div className="bg-gradient-green py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12 sm:mb-16 text-white px-4">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-extrabold mb-4 drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
              EDUCATIONAL EXCELLENCE
            </h2>
            <div className="bg-black/30 backdrop-blur-md rounded-2xl px-6 py-5 border border-white/20 shadow-2xl inline-block mx-auto">
              <p className="text-base sm:text-lg md:text-xl text-white font-bold drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)] max-w-3xl">
                Questions from trusted educational sources. Designed to help children learn and grow.
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Star, title: "Geography", desc: "Learn about countries, capitals, flags, and cultures" },
              { icon: Book, title: "History", desc: "Discover important events, dates, and historical facts" },
              { icon: Sparkles, title: "Math", desc: "Practice numbers, counting, and simple math" },
              { icon: Globe, title: "Science", desc: "Explore space, weather, and the natural world" }
            ].map((subject, i) => (
              <div key={i} className="card-3d p-6 text-center space-y-3 hover:scale-105 transition-transform">
                <subject.icon className="w-12 h-12 mx-auto text-green-600" aria-hidden="true" />
                <h3 className="font-display font-bold text-lg">{subject.title}</h3>
                <p className="text-base text-gray-600">{subject.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Safety & Trust */}
      <div className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="card-3d p-12 text-center max-w-4xl mx-auto space-y-8">
            <div className="w-24 h-24 mx-auto bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center shadow-ultra" aria-hidden="true">
              <Shield className="w-12 h-12 text-white" />
            </div>
            
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-extrabold">
              SAFE AND CHILD-FRIENDLY
            </h2>
            
            <p className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
              Your child's safety comes first. We follow strict privacy laws. Parents control access. All content is safe for children. No ads. No strangers. Just learning and fun!
            </p>

            <div className="flex flex-wrap justify-center gap-6 pt-4">
              <div className="flex items-center gap-2 text-gray-700">
                <Shield className="w-5 h-5 text-green-600" aria-hidden="true" />
                <span className="font-semibold">Privacy Protected</span>
              </div>
              <div className="flex items-center gap-2 text-gray-700">
                <Heart className="w-5 h-5 text-green-600" aria-hidden="true" />
                <span className="font-semibold">No Ads</span>
              </div>
              <div className="flex items-center gap-2 text-gray-700">
                <Star className="w-5 h-5 text-green-600" aria-hidden="true" />
                <span className="font-semibold">Safe for All Ages</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Final CTA */}
      <div className="bg-gradient-elf py-20">
        <div className="max-w-4xl mx-auto px-4 text-center text-white space-y-8">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
            READY TO START?
          </h2>
          
          <div className="bg-black/30 backdrop-blur-md rounded-2xl px-6 py-5 border border-white/20 shadow-2xl inline-block mx-auto">
            <p className="text-base sm:text-lg md:text-xl text-white font-bold drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
              Join thousands of children learning about the world through fun games!
            </p>
          </div>
          
          <a 
            href="/character-create"
            className="btn-pill-white text-base sm:text-lg md:text-xl px-10 sm:px-14 py-4 sm:py-5 shadow-ultra hover:shadow-elevated transition-all inline-flex items-center justify-center min-h-[48px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            data-testid="button-cta-bottom"
          >
            BEGIN YOUR JOURNEY
          </a>
          
          <div className="bg-black/30 backdrop-blur-md rounded-full px-6 py-3 border border-white/20 shadow-xl inline-block mx-auto">
            <p className="text-sm text-white font-semibold drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]">
              Free to start • No credit card needed • Safe for children
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
