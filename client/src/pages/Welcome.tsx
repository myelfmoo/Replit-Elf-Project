import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Globe, Sparkles, Trophy, Book, MapPin, Gift, Shield, Heart, Star } from "lucide-react";
import { useLocation } from "wouter";
import elfMascot from "@assets/GPT_Image_1__a_chrismass_elf_holding_the_earth_1 (1)_1759894191796.png";
import elfLogo from "@/assets/icons/elfie_logo.png";

export default function Welcome() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-ocean">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-400/20 via-transparent to-transparent"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 pt-16 pb-24 md:pt-24 md:pb-32">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            {/* Left: Content */}
            <div className="space-y-8 text-white">
              <div className="inline-block">
                <div className="bg-white/20 backdrop-blur-sm rounded-full px-5 py-2.5 text-sm font-bold flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  EDUCATIONAL ADVENTURE PLATFORM
                </div>
              </div>
              
              <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-display font-extrabold leading-[0.9] tracking-tight">
                WHERE'S<br />MY ELF?
              </h1>
              
              <p className="text-xl sm:text-2xl md:text-3xl text-white/95 leading-relaxed font-semibold max-w-lg">
                An interactive learning journey where kids explore the world and discover their magical elf companion!
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 pt-6">
                <a 
                  href="/api/login"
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
              
              <div className="flex items-center gap-6 pt-6">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-12 h-12 rounded-full bg-gradient-green border-3 border-white shadow-lg"></div>
                  ))}
                </div>
                <div className="text-base">
                  <p className="font-bold text-lg">1,000+ Young Explorers</p>
                  <p className="text-white/90">Learning Every Day!</p>
                </div>
              </div>
            </div>
            
            {/* Right: Animated Elf with Spinning Globe */}
            <div className="flex justify-center md:justify-end">
              <div className="relative w-full max-w-[320px] sm:max-w-[380px] md:max-w-[450px] aspect-square">
                {/* Background glow effects */}
                <div className="absolute inset-0 bg-gradient-to-br from-green-400/40 via-blue-400/30 to-yellow-300/20 rounded-full blur-[100px] scale-125 animate-pulse" style={{ animationDuration: '4s' }}></div>
                <div className="absolute top-10 right-10 w-40 h-40 bg-blue-300/30 rounded-full blur-3xl"></div>
                <div className="absolute bottom-16 left-16 w-32 h-32 bg-green-300/30 rounded-full blur-2xl"></div>
                
                {/* Elf Container */}
                <div className="relative w-full h-full flex items-center justify-center">
                  {/* Static Elf Image */}
                  <img 
                    src={elfMascot} 
                    alt="Friendly Elf with Spinning Earth" 
                    className="w-full h-full object-contain relative z-10"
                    style={{
                      filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.3))'
                    }}
                    data-testid="img-elf-mascot"
                  />
                  
                  {/* Spinning Globe Overlay - positioned on elf's finger */}
                  <div className="absolute top-[18%] left-[52%] transform -translate-x-1/2 w-[32%] aspect-square">
                    <div 
                      className="w-full h-full rounded-full bg-gradient-to-br from-blue-400 via-green-400 to-blue-500 shadow-2xl"
                      style={{
                        animation: 'spin 4s linear infinite',
                        background: 'radial-gradient(circle at 30% 30%, #60a5fa 0%, #34d399 40%, #3b82f6 100%)',
                        boxShadow: '0 10px 30px rgba(59, 130, 246, 0.5), inset -10px -10px 30px rgba(0,0,0,0.3), inset 10px 10px 20px rgba(255,255,255,0.4)'
                      }}
                    >
                      {/* Continent-like patterns */}
                      <div className="absolute top-[25%] left-[20%] w-[30%] h-[25%] bg-green-600/40 rounded-full blur-sm"></div>
                      <div className="absolute top-[50%] right-[15%] w-[35%] h-[30%] bg-green-500/40 rounded-full blur-sm"></div>
                      <div className="absolute bottom-[20%] left-[30%] w-[25%] h-[20%] bg-green-600/40 rounded-full blur-sm"></div>
                    </div>
                  </div>
                  
                  {/* Decorative sparkles */}
                  <div className="absolute top-8 right-8 w-4 h-4 bg-yellow-400 rounded-full shadow-xl animate-ping" style={{ animationDuration: '2s' }}></div>
                  <div className="absolute top-20 left-10 w-3 h-3 bg-blue-400 rounded-full shadow-lg animate-ping" style={{ animationDuration: '3s', animationDelay: '1s' }}></div>
                  <div className="absolute bottom-20 right-12 w-3 h-3 bg-green-400 rounded-full shadow-md animate-ping" style={{ animationDuration: '2.5s', animationDelay: '0.5s' }}></div>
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
            <h2 className="text-4xl md:text-5xl font-display font-extrabold mb-4">
              EDUCATIONAL EXCELLENCE
            </h2>
            <p className="text-xl text-white/95 max-w-3xl mx-auto">
              Powered by trusted educational sources and designed for meaningful learning
            </p>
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
      <div className="bg-gradient-ocean py-20">
        <div className="max-w-4xl mx-auto px-4 text-center text-white space-y-8">
          <h2 className="text-4xl md:text-5xl font-display font-extrabold">
            READY TO START EXPLORING?
          </h2>
          
          <p className="text-xl text-white/95">
            Join thousands of young learners discovering the world through play!
          </p>
          
          <a 
            href="/api/login"
            className="btn-pill-white text-xl px-12 sm:px-16 py-5 sm:py-6 shadow-ultra hover:shadow-elevated transition-all inline-flex items-center justify-center min-h-[56px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            data-testid="button-cta-bottom"
          >
            BEGIN YOUR JOURNEY
          </a>
          
          <p className="text-sm text-white/80 pt-4">
            Free to start • No credit card required • Safe for kids
          </p>
        </div>
      </div>
    </div>
  );
}
