import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Globe, Sparkles, Trophy, Book, MapPin, Gift, Shield, Heart, Star } from "lucide-react";
import { useLocation } from "wouter";
import elfMascot from "@assets/GPT_Image_1__a_chrismass_elf_holding_the_earth_1 (1)_1759894191796.png";
import elfLogo from "@/assets/icons/elfie_logo.png";

export default function Welcome() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-elf">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-400/20 via-transparent to-transparent"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 pt-16 pb-24 md:pt-24 md:pb-32">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            {/* Left: Content */}
            <div className="space-y-8 text-white">
              <div className="inline-block">
                <div className="bg-black/40 backdrop-blur-md rounded-full px-6 py-3 text-sm font-bold flex items-center gap-2 shadow-2xl border border-white/20">
                  <Globe className="w-5 h-5" />
                  EDUCATIONAL ADVENTURE PLATFORM
                </div>
              </div>
              
              <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-display font-extrabold leading-[0.9] tracking-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
                WHERE'S<br />MY ELF?
              </h1>
              
              <div className="bg-black/30 backdrop-blur-md rounded-3xl px-8 py-6 border border-white/20 shadow-2xl max-w-2xl">
                <p className="text-xl sm:text-2xl md:text-3xl text-white leading-relaxed font-bold drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
                  An interactive learning journey where kids explore the world and discover their magical elf companion!
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 pt-6">
                <a 
                  href="/character-create"
                  className="btn-pill-white text-lg sm:text-xl px-10 sm:px-12 py-5 sm:py-6 shadow-ultra hover:shadow-elevated transition-all w-full sm:w-auto min-h-[56px] flex items-center justify-center font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  data-testid="button-get-started"
                >
                  START ADVENTURE
                </a>
                <button
                  onClick={() => {
                    const featuresSection = document.getElementById('features');
                    featuresSection?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="btn-pill-action bg-white/10 border-2 border-white/40 text-white hover:bg-white/20 text-lg sm:text-xl px-10 sm:px-12 py-5 sm:py-6 transition-all w-full sm:w-auto backdrop-blur-sm min-h-[56px] font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  data-testid="button-learn-more"
                >
                  LEARN MORE
                </button>
              </div>
              
              <div className="flex items-center gap-6 pt-6 bg-black/30 backdrop-blur-md rounded-full px-6 py-4 border border-white/20 shadow-2xl inline-flex">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-12 h-12 rounded-full bg-gradient-green border-3 border-white shadow-lg"></div>
                  ))}
                </div>
                <div className="text-base">
                  <p className="font-bold text-lg drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]">1,000+ Young Explorers</p>
                  <p className="text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]">Learning Every Day!</p>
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
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold mb-4">
              LEARNING THROUGH ADVENTURE
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-700 max-w-3xl mx-auto px-4">
              Combining education with excitement, Where's My Elf turns geography, history, math, and science into an unforgettable quest!
            </p>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 mb-12">
            <div className="card-3d p-8 text-center space-y-4 hover:scale-105 transition-transform">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center shadow-ultra">
                <Globe className="w-10 h-10 text-white" />
              </div>
              <h3 className="font-display font-bold text-2xl">Interactive Globe</h3>
              <p className="text-gray-600 leading-relaxed">
                Explore destinations worldwide on a 3D interactive globe. Each location unlocks unique educational challenges based on real geography!
              </p>
            </div>

            <div className="card-3d p-8 text-center space-y-4 hover:scale-105 transition-transform">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center shadow-ultra">
                <Book className="w-10 h-10 text-white" />
              </div>
              <h3 className="font-display font-bold text-2xl">Real-Time Learning</h3>
              <p className="text-gray-600 leading-relaxed">
                Questions powered by live educational APIs including NASA, history databases, and geography sources for fresh, accurate content!
              </p>
            </div>

            <div className="card-3d p-8 text-center space-y-4 hover:scale-105 transition-transform">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-purple-400 to-purple-600 rounded-full flex items-center justify-center shadow-ultra">
                <Sparkles className="w-10 h-10 text-white" />
              </div>
              <h3 className="font-display font-bold text-2xl">Custom Elf Character</h3>
              <p className="text-gray-600 leading-relaxed">
                Create a unique elf companion with personalized styles, outfits, and accessories that grow with your learning journey!
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="card-3d p-8 text-center space-y-4 hover:scale-105 transition-transform">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-ultra">
                <Trophy className="w-10 h-10 text-white" />
              </div>
              <h3 className="font-display font-bold text-2xl">Unlock Rewards</h3>
              <p className="text-gray-600 leading-relaxed">
                Complete quests to earn coins, unlock special outfits, and collect achievements. Every answer brings new discoveries!
              </p>
            </div>

            <div className="card-3d p-8 text-center space-y-4 hover:scale-105 transition-transform">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-pink-400 to-pink-600 rounded-full flex items-center justify-center shadow-ultra">
                <MapPin className="w-10 h-10 text-white" />
              </div>
              <h3 className="font-display font-bold text-2xl">Track Progress</h3>
              <p className="text-gray-600 leading-relaxed">
                Watch as your child's world map fills with completed destinations, showing their growing knowledge of our planet!
              </p>
            </div>

            <div className="card-3d p-8 text-center space-y-4 hover:scale-105 transition-transform">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full flex items-center justify-center shadow-ultra">
                <Gift className="w-10 h-10 text-white" />
              </div>
              <h3 className="font-display font-bold text-2xl">Virtual Store</h3>
              <p className="text-gray-600 leading-relaxed">
                Spend earned coins on premium outfits and accessories. Learning becomes a rewarding, goal-driven experience!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display font-extrabold mb-4">
              HOW IT WORKS
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Simple steps to start your child's educational adventure
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              { num: "1", title: "Create Your Elf", desc: "Choose your elf's appearance with fun customization options", icon: Sparkles, color: "from-purple-400 to-purple-600" },
              { num: "2", title: "Pick a Destination", desc: "Explore the 3D globe and select your first adventure", icon: Globe, color: "from-blue-400 to-blue-600" },
              { num: "3", title: "Complete Quests", desc: "Answer educational questions about geography, history, math & more", icon: Book, color: "from-green-400 to-green-600" },
              { num: "4", title: "Earn & Unlock", desc: "Collect coins and unlock rewards as you learn", icon: Trophy, color: "from-yellow-400 to-orange-500" }
            ].map((step, i) => (
              <div key={i} className="text-center space-y-4">
                <div className="relative">
                  <div className={`w-24 h-24 mx-auto bg-gradient-to-br ${step.color} rounded-full flex items-center justify-center shadow-ultra`}>
                    <step.icon className="w-12 h-12 text-white" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-10 h-10 bg-white rounded-full shadow-elevated flex items-center justify-center font-display font-bold text-xl">
                    {step.num}
                  </div>
                </div>
                <h3 className="font-display font-bold text-xl">{step.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Educational Value */}
      <div className="bg-gradient-green py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16 text-white">
            <h2 className="text-4xl md:text-5xl font-display font-extrabold mb-4 drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
              EDUCATIONAL EXCELLENCE
            </h2>
            <div className="bg-black/30 backdrop-blur-md rounded-3xl px-8 py-6 border border-white/20 shadow-2xl inline-block mx-auto">
              <p className="text-xl text-white font-bold drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)] max-w-3xl">
                Powered by trusted educational sources and designed for meaningful learning
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Star, title: "Geography", desc: "Countries, capitals, flags & cultures" },
              { icon: Book, title: "History", desc: "Events, dates & historical facts" },
              { icon: Sparkles, title: "Mathematics", desc: "Arithmetic & number concepts" },
              { icon: Globe, title: "Science", desc: "Space, weather & natural world" }
            ].map((subject, i) => (
              <div key={i} className="card-3d p-6 text-center space-y-3 hover:scale-105 transition-transform">
                <subject.icon className="w-12 h-12 mx-auto text-green-600" />
                <h3 className="font-display font-bold text-lg">{subject.title}</h3>
                <p className="text-sm text-gray-600">{subject.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Safety & Trust */}
      <div className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="card-3d p-12 text-center max-w-4xl mx-auto space-y-8">
            <div className="w-24 h-24 mx-auto bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center shadow-ultra">
              <Shield className="w-12 h-12 text-white" />
            </div>
            
            <h2 className="text-3xl md:text-4xl font-display font-extrabold">
              SAFE, SECURE & CHILD-FRIENDLY
            </h2>
            
            <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
              We prioritize your child's safety with COPPA-compliant authentication, parental consent requirements, and age-appropriate content. No ads, no social features, just pure educational fun!
            </p>

            <div className="flex flex-wrap justify-center gap-6 pt-4">
              <div className="flex items-center gap-2 text-gray-700">
                <Shield className="w-5 h-5 text-green-600" />
                <span className="font-semibold">COPPA Compliant</span>
              </div>
              <div className="flex items-center gap-2 text-gray-700">
                <Heart className="w-5 h-5 text-green-600" />
                <span className="font-semibold">Ad-Free Experience</span>
              </div>
              <div className="flex items-center gap-2 text-gray-700">
                <Star className="w-5 h-5 text-green-600" />
                <span className="font-semibold">Age-Appropriate Content</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Final CTA */}
      <div className="bg-gradient-elf py-20">
        <div className="max-w-4xl mx-auto px-4 text-center text-white space-y-8">
          <h2 className="text-4xl md:text-5xl font-display font-extrabold drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
            READY TO START EXPLORING?
          </h2>
          
          <div className="bg-black/30 backdrop-blur-md rounded-3xl px-8 py-6 border border-white/20 shadow-2xl inline-block mx-auto">
            <p className="text-xl text-white font-bold drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
              Join thousands of young learners discovering the world through play!
            </p>
          </div>
          
          <a 
            href="/character-create"
            className="btn-pill-white text-xl px-12 sm:px-16 py-5 sm:py-6 shadow-ultra hover:shadow-elevated transition-all inline-flex items-center justify-center min-h-[56px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            data-testid="button-cta-bottom"
          >
            BEGIN YOUR JOURNEY
          </a>
          
          <div className="bg-black/30 backdrop-blur-md rounded-full px-6 py-3 border border-white/20 shadow-xl inline-block mx-auto">
            <p className="text-sm text-white font-semibold drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]">
              Free to start • No credit card required • Safe for kids
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
