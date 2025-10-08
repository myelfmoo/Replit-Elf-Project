import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Globe, Sparkles, Trophy, Book, MapPin, Gift, Shield, Heart, Star } from "lucide-react";
import { useLocation } from "wouter";
import elfMascot from "@assets/generated_images/Educational_elf_mascot_character_62fa86e2.png";

export default function Welcome() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-ocean">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-400/20 via-transparent to-transparent"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 pt-12 pb-20 md:pt-20 md:pb-32">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left: Content */}
            <div className="space-y-6 text-white">
              <div className="inline-block">
                <div className="bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 text-sm font-semibold flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  Educational Adventure Platform
                </div>
              </div>
              
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-extrabold leading-tight">
                WHERE'S MY ELF?
              </h1>
              
              <p className="text-lg sm:text-xl md:text-2xl text-white/95 leading-relaxed font-medium">
                An interactive learning journey where kids explore the world, solve real educational challenges, and discover fascinating facts—all while finding their magical elf companion!
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4">
                <a 
                  href="/api/login"
                  className="btn-pill-white text-base sm:text-lg px-8 sm:px-10 py-4 sm:py-5 shadow-ultra hover:shadow-elevated transition-all w-full sm:w-auto min-h-[48px] flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  data-testid="button-get-started"
                >
                  START YOUR ADVENTURE
                </a>
                <button
                  onClick={() => {
                    const featuresSection = document.getElementById('features');
                    featuresSection?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="btn-pill-action bg-white/10 border-2 border-white/30 text-white hover:bg-white/20 text-base sm:text-lg px-8 sm:px-10 py-4 sm:py-5 transition-all w-full sm:w-auto backdrop-blur-sm min-h-[48px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  data-testid="button-learn-more"
                >
                  LEARN MORE
                </button>
              </div>
              
              <div className="flex items-center gap-6 pt-4">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-10 h-10 rounded-full bg-gradient-green border-2 border-white"></div>
                  ))}
                </div>
                <div className="text-sm">
                  <p className="font-bold">Join 1,000+ young explorers</p>
                  <p className="text-white/80">learning every day!</p>
                </div>
              </div>
            </div>
            
            {/* Right: Elf Character */}
            <div className="flex justify-center md:justify-end">
              <div className="relative">
                {/* Layered glow effects for depth */}
                <div className="absolute inset-0 bg-gradient-to-br from-green-400/40 to-blue-400/40 rounded-full blur-3xl scale-110"></div>
                <div className="absolute inset-0 bg-gradient-to-tl from-yellow-300/20 to-transparent rounded-full blur-2xl scale-105"></div>
                
                {/* 3D Card Container */}
                <div className="relative">
                  {/* Shadow layers for 3D depth */}
                  <div className="absolute -inset-4 bg-gradient-to-br from-white/30 to-white/10 rounded-3xl blur-xl"></div>
                  <div className="absolute -inset-2 bg-white/50 rounded-3xl blur-md"></div>
                  
                  {/* Main card with perspective */}
                  <div className="relative bg-white rounded-3xl p-6 sm:p-8 md:p-10 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.4)] transform perspective-1000">
                    {/* Platform shadow */}
                    <div className="absolute bottom-6 sm:bottom-8 left-1/2 transform -translate-x-1/2 w-32 sm:w-48 h-6 sm:h-8 bg-gradient-to-b from-gray-300/60 to-transparent rounded-full blur-lg"></div>
                    
                    {/* Elf with 3D effects */}
                    <div className="relative">
                      <img 
                        src={elfMascot} 
                        alt="Friendly Elf Mascot" 
                        className="w-48 h-48 sm:w-56 sm:h-56 md:w-72 md:h-72 lg:w-80 lg:h-80 object-contain animate-bounce relative z-10 mx-auto"
                        style={{
                          filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.25)) drop-shadow(0 10px 15px rgba(0,0,0,0.15))',
                          transform: 'translateZ(20px)'
                        }}
                      />
                    </div>
                    
                    {/* Sparkle accents */}
                    <div className="absolute top-4 sm:top-8 right-4 sm:right-8 w-3 sm:w-4 h-3 sm:h-4 bg-yellow-300 rounded-full animate-pulse shadow-lg"></div>
                    <div className="absolute top-12 sm:top-16 left-6 sm:left-12 w-2 sm:w-3 h-2 sm:h-3 bg-blue-300 rounded-full animate-pulse delay-75 shadow-md"></div>
                    <div className="absolute bottom-16 sm:bottom-20 right-6 sm:right-12 w-2 h-2 bg-green-300 rounded-full animate-pulse delay-150 shadow-sm"></div>
                  </div>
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
