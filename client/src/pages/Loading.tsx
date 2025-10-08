import { useEffect, useState } from "react";
import elfMascot from "@assets/generated_images/Educational_elf_mascot_character_62fa86e2.png";

const LOADING_MESSAGES = [
  "Packing magical supplies...",
  "Plotting course around the world...",
  "Warming up the globe...",
  "Getting your elf ready...",
  "Loading adventures...",
];

export default function Loading() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-magical flex items-center justify-center p-4">
      <div className="text-center space-y-8">
        {/* Bouncing Elf */}
        <div className="flex justify-center">
          <div className="relative">
            <img 
              src={elfMascot} 
              alt="Loading Elf" 
              className="w-32 h-32 md:w-40 md:h-40 object-contain animate-bounce"
            />
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-24 h-3 bg-black/20 rounded-full blur-sm animate-pulse" />
          </div>
        </div>

        {/* Rotating Text */}
        <div className="space-y-4">
          <div className="h-8 flex items-center justify-center">
            <p className="text-xl font-character text-white animate-in fade-in-50 slide-in-from-bottom-3 duration-500" key={messageIndex}>
              {LOADING_MESSAGES[messageIndex]}
            </p>
          </div>
          
          {/* Loading Dots */}
          <div className="flex items-center justify-center gap-2">
            <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      </div>
    </div>
  );
}
