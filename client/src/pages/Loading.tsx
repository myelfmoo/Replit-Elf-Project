import { useEffect, useState } from "react";
import ElfieAnimation from "@/components/ElfieAnimation";
import CharacterShadow from "@/components/CharacterShadow";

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
    <div className="min-h-screen bg-gradient-elf flex items-center justify-center p-4">
      <div className="text-center space-y-8">
        {/* Animated Lottie Elf */}
        <div className="flex justify-center">
          <div className="relative">
            <ElfieAnimation
              skinTone="#E9B58F"
              hairStyle={3}
              outfit={0}
              gender="neutral"
              animationType="pose"
              loop={true}
              size={160}
              className="animate-bounce"
            />
            <CharacterShadow 
              size="md" 
              className="absolute -bottom-4 left-1/2 -translate-x-1/2 animate-pulse" 
            />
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
