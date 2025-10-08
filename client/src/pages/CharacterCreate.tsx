import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useLocation } from "wouter";
import { Sparkles, User } from "lucide-react";
import elfMascot from "@assets/generated_images/Educational_elf_mascot_character_62fa86e2.png";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const GENDER_OPTIONS = [
  { id: 'male', label: 'Boy', iconColor: 'text-blue-600', bgColor: 'bg-blue-100' },
  { id: 'female', label: 'Girl', iconColor: 'text-pink-600', bgColor: 'bg-pink-100' },
  { id: 'neutral', label: 'Neutral', iconColor: 'text-purple-600', bgColor: 'bg-purple-100' },
];

const SKIN_TONES = [
  { id: 'tone1', color: '#FFDFC4', label: 'Light' },
  { id: 'tone2', color: '#F0C896', label: 'Medium Light' },
  { id: 'tone3', color: '#D9A066', label: 'Medium' },
  { id: 'tone4', color: '#A67C52', label: 'Medium Dark' },
  { id: 'tone5', color: '#5C4033', label: 'Dark' },
];

const OUTFITS = [
  { id: 'default1', name: 'Classic Red & Green', color: 'bg-red-500' },
  { id: 'default2', name: 'Winter Blue', color: 'bg-blue-500' },
  { id: 'default3', name: 'Magical Purple', color: 'bg-purple-500' },
];

export default function CharacterCreate() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [gender, setGender] = useState("neutral");
  const [skinTone, setSkinTone] = useState("tone3");
  const [outfit, setOutfit] = useState("default1");

  const createCharacterMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/characters", {
        name,
        gender,
        skinTone,
        currentOutfit: outfit,
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/characters/me"] });
      toast({
        title: "Character Created! 🎉",
        description: `Welcome to the adventure, ${name}!`,
      });
      setLocation('/dashboard');
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create character. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleCreate = () => {
    if (!name.trim()) return;
    createCharacterMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-gradient-green p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-10">
          <div className="flex items-center justify-center gap-2 sm:gap-3 mb-4">
            <Sparkles className="w-6 sm:w-8 h-6 sm:h-8 text-white" />
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold text-white">CREATE YOUR ELF</h1>
            <Sparkles className="w-6 sm:w-8 h-6 sm:h-8 text-white" />
          </div>
          <p className="text-lg sm:text-xl text-white/90">Design your magical companion!</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {/* Preview Section */}
          <div className="card-3d p-6 sm:p-8 order-2 lg:order-1">
            <div className="text-center space-y-6 sm:space-y-8">
              <div className="relative">
                {/* 3D Platform with shadows */}
                <div className="character-platform w-48 sm:w-56 h-48 sm:h-56 mx-auto rounded-full relative">
                  <div className="absolute inset-0 bg-gradient-to-b from-gray-100 to-gray-200 rounded-full shadow-inner"></div>
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-32 sm:w-40 h-6 sm:h-8 bg-gray-400/30 rounded-full blur-md"></div>
                </div>
                
                {/* Enhanced 3D Elf with Dynamic Changes */}
                <div className="w-40 h-40 sm:w-48 sm:h-48 mx-auto -mt-44 sm:-mt-52 relative z-10 transition-all duration-500">
                  {/* Base elf image with skin tone filter */}
                  <img 
                    src={elfMascot} 
                    alt="Elf Preview" 
                    className="w-full h-full object-contain transition-all duration-500"
                    style={{ 
                      filter: `
                        hue-rotate(${skinTone === 'tone1' ? '-10deg' : skinTone === 'tone2' ? '0deg' : skinTone === 'tone3' ? '5deg' : skinTone === 'tone4' ? '10deg' : '15deg'})
                        saturate(${skinTone === 'tone1' ? '0.9' : skinTone === 'tone5' ? '1.3' : '1'})
                        brightness(${skinTone === 'tone1' ? '1.15' : skinTone === 'tone2' ? '1.05' : skinTone === 'tone3' ? '0.95' : skinTone === 'tone4' ? '0.85' : '0.7'})
                        contrast(${skinTone === 'tone5' ? '1.1' : '1'})
                        drop-shadow(0 15px 25px rgba(0,0,0,0.3)) 
                        drop-shadow(0 8px 12px rgba(0,0,0,0.2))
                      `,
                    }}
                  />
                  
                  {/* Outfit color overlay on the elf's clothes */}
                  <div 
                    className="absolute inset-0 pointer-events-none transition-all duration-500"
                    style={{
                      background: outfit === 'default1' ? 'linear-gradient(135deg, rgba(220, 38, 38, 0.15) 0%, rgba(22, 163, 74, 0.15) 100%)' :
                                  outfit === 'default2' ? 'linear-gradient(135deg, rgba(37, 99, 235, 0.2) 0%, rgba(147, 197, 253, 0.15) 100%)' :
                                  'linear-gradient(135deg, rgba(147, 51, 234, 0.2) 0%, rgba(192, 132, 252, 0.15) 100%)',
                      mixBlendMode: 'multiply',
                      opacity: 0.6
                    }}
                  />
                  
                  {/* Gender-specific accessories */}
                  {gender === 'female' && (
                    <div className="absolute top-2 right-8 sm:right-10">
                      {/* Hair bow */}
                      <div className="w-8 h-8 sm:w-10 sm:h-10 relative animate-pulse">
                        <div className="absolute inset-0 bg-pink-400 rounded-full transform rotate-45"></div>
                        <div className="absolute inset-0 bg-pink-400 rounded-full transform -rotate-45"></div>
                        <div className="absolute inset-x-3 inset-y-3 bg-pink-500 rounded-full shadow-lg"></div>
                      </div>
                    </div>
                  )}
                  
                  {gender === 'male' && (
                    <div className="absolute top-0 left-1/2 transform -translate-x-1/2">
                      {/* Baseball cap */}
                      <div className="relative">
                        <div className="w-16 h-3 bg-blue-600 rounded-full shadow-lg"></div>
                        <div className="w-12 h-6 bg-blue-600 rounded-t-full mx-auto -mt-1 shadow-md"></div>
                      </div>
                    </div>
                  )}
                  
                  {gender === 'neutral' && (
                    <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                      {/* Star accessory */}
                      <svg width="32" height="32" viewBox="0 0 24 24" className="animate-pulse">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" 
                              fill="#a855f7" stroke="#9333ea" strokeWidth="1"/>
                      </svg>
                    </div>
                  )}
                </div>
                
                {/* Gender indicator ring */}
                <div className={`absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-14 sm:w-16 h-14 sm:h-16 rounded-full flex items-center justify-center shadow-ultra transition-all duration-300 ${GENDER_OPTIONS.find(g => g.id === gender)?.bgColor}`}>
                  <User className={`w-7 sm:w-8 h-7 sm:h-8 ${GENDER_OPTIONS.find(g => g.id === gender)?.iconColor}`} />
                </div>
              </div>
              
              <div className="space-y-3 sm:space-y-4">
                <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-gray-900">
                  {name || 'Your Elf'}
                </h2>
                <div className="flex items-center justify-center gap-3 flex-wrap">
                  <span className={`text-sm font-bold px-4 py-2 rounded-full shadow-subtle flex items-center gap-2 ${GENDER_OPTIONS.find(g => g.id === gender)?.bgColor}`}>
                    <User className={`w-4 h-4 ${GENDER_OPTIONS.find(g => g.id === gender)?.iconColor}`} />
                    {GENDER_OPTIONS.find(g => g.id === gender)?.label}
                  </span>
                  <span className="text-sm font-bold px-4 py-2 bg-green-100 text-green-700 rounded-full shadow-subtle flex items-center gap-2">
                    <div className={`w-4 h-4 rounded-full ${OUTFITS.find(o => o.id === outfit)?.color}`}></div>
                    {OUTFITS.find(o => o.id === outfit)?.name}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Customization Section */}
          <div className="space-y-5 sm:space-y-6 order-1 lg:order-2">
            {/* Name Input */}
            <div className="card-3d p-5 sm:p-6 space-y-3 sm:space-y-4">
              <Label className="text-xs sm:text-sm font-bold uppercase text-gray-700">Elf Name</Label>
              <Input 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ENTER NAME"
                className="input-pill h-12 sm:h-14 text-base sm:text-lg text-center"
                maxLength={50}
                data-testid="input-elf-name"
              />
              <p className="text-xs text-gray-600 text-center">
                Choose a magical name for your companion!
              </p>
            </div>

            {/* Gender Selection */}
            <div className="card-3d p-5 sm:p-6 space-y-3 sm:space-y-4">
              <Label className="text-xs sm:text-sm font-bold uppercase text-gray-700">Gender Expression</Label>
              <RadioGroup value={gender} onValueChange={setGender}>
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {GENDER_OPTIONS.map((option) => (
                    <label
                      key={option.id}
                      className={`flex flex-col items-center gap-2 sm:gap-3 p-3 sm:p-4 rounded-2xl cursor-pointer transition-all min-h-[80px] ${
                        gender === option.id ? `${option.bgColor} shadow-subtle scale-105` : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                      data-testid={`radio-gender-${option.id}`}
                    >
                      <RadioGroupItem value={option.id} className="sr-only" />
                      <div className={`w-10 sm:w-12 h-10 sm:h-12 rounded-full ${option.bgColor} flex items-center justify-center shadow-md`}>
                        <User className={`w-5 sm:w-6 h-5 sm:h-6 ${option.iconColor}`} />
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-gray-900">{option.label}</span>
                    </label>
                  ))}
                </div>
              </RadioGroup>
            </div>

            {/* Skin Tone Selection */}
            <div className="card-3d p-5 sm:p-6 space-y-3 sm:space-y-4">
              <Label className="text-xs sm:text-sm font-bold uppercase text-gray-700">Skin Tone</Label>
              <RadioGroup value={skinTone} onValueChange={setSkinTone}>
                <div className="flex justify-center gap-2 sm:gap-3">
                  {SKIN_TONES.map((tone) => (
                    <label
                      key={tone.id}
                      className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full cursor-pointer transition-all ${
                        skinTone === tone.id ? 'ring-4 ring-blue-500 ring-offset-2 scale-110' : 'hover:scale-105'
                      }`}
                      title={tone.label}
                      data-testid={`radio-skin-${tone.id}`}
                    >
                      <RadioGroupItem value={tone.id} className="sr-only" />
                      <div 
                        className="w-full h-full rounded-full shadow-subtle" 
                        style={{ backgroundColor: tone.color }}
                      />
                    </label>
                  ))}
                </div>
              </RadioGroup>
            </div>

            {/* Outfit Selection */}
            <div className="card-3d p-5 sm:p-6 space-y-3 sm:space-y-4">
              <Label className="text-xs sm:text-sm font-bold uppercase text-gray-700">Starting Outfit</Label>
              <RadioGroup value={outfit} onValueChange={setOutfit}>
                <div className="space-y-2 sm:space-y-3">
                  {OUTFITS.map((o) => (
                    <label
                      key={o.id}
                      className={`flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all ${
                        outfit === o.id ? 'bg-green-100 shadow-subtle scale-105' : 'bg-gray-50 hover:bg-green-50'
                      }`}
                      data-testid={`radio-outfit-${o.id}`}
                    >
                      <RadioGroupItem value={o.id} className="sr-only" />
                      <div className={`w-10 h-10 rounded-full ${o.color} shadow-md`}></div>
                      <span className="font-bold text-gray-900">{o.name}</span>
                    </label>
                  ))}
                </div>
              </RadioGroup>
              <p className="text-xs text-gray-600 text-center">
                Unlock more outfits by exploring destinations!
              </p>
            </div>

            {/* Create Button */}
            <button
              className="btn-pill-action w-full text-lg sm:text-xl py-5 sm:py-6 min-h-[56px]"
              onClick={handleCreate}
              disabled={!name.trim() || createCharacterMutation.isPending}
              data-testid="button-create-character"
            >
              {createCharacterMutation.isPending ? 'CREATING...' : 'START ADVENTURE'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
