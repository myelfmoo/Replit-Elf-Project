import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useLocation } from "wouter";
import { Sparkles, User, Palette, Shirt, Check, Baby, Brush, Book, GraduationCap, Star } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { getStarterOutfits, getElfImage } from "@/lib/outfits";
import { getSkinColorByTone, getGenderByValue, getOutfitByName } from "@shared/customization-data";

const GENDER_OPTIONS = [
  { id: 'male', label: 'Boy', iconColor: 'text-blue-600', bgColor: 'bg-blue-100', accentColor: 'bg-blue-500' },
  { id: 'female', label: 'Girl', iconColor: 'text-pink-600', bgColor: 'bg-pink-100', accentColor: 'bg-pink-500' },
  { id: 'neutral', label: 'Neutral', iconColor: 'text-purple-600', bgColor: 'bg-purple-100', accentColor: 'bg-purple-500' },
];

const SKIN_TONES = [
  { id: 'tone1', color: '#F7D0B1', label: 'Light', ring: 'ring-orange-200', uuid: 'a72f6c98-4d8b-4f7e-b672-65c728f6e312' },
  { id: 'tone2', color: '#E9B58F', label: 'Medium Light', ring: 'ring-orange-300', uuid: 'c72b5a98-3f8b-5d7c-a672-84c928e6d782' },
  { id: 'tone3', color: '#D19F7C', label: 'Medium', ring: 'ring-orange-400', uuid: 'f64b48a2-3d7a-5d7c-c672-95b938e7f642' },
  { id: 'tone4', color: '#BB7751', label: 'Medium Dark', ring: 'ring-orange-600', uuid: 'b57c47b2-3c7b-4f7e-d672-72c728e4b903' },
  { id: 'tone5', color: '#A65F2C', label: 'Dark', ring: 'ring-orange-700', uuid: 'a47c48b2-4d7b-3f7e-a762-61c728f5a921' },
  { id: 'tone6', color: '#3B1F1B', label: 'Very Dark', ring: 'ring-orange-900', uuid: 'c47d48f2-3d7b-4f8e-c672-92b729f8e312' },
];

const AGE_GROUPS = [
  { id: '5-6', label: '5-6 years', Icon: Baby },
  { id: '7-8', label: '7-8 years', Icon: Brush },
  { id: '9-10', label: '9-10 years', Icon: Book },
  { id: '11-12', label: '11-12 years', Icon: GraduationCap },
  { id: '12-13', label: '12-13 years', Icon: Star },
];

const OUTFITS = getStarterOutfits();

export default function CharacterCreate() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [gender, setGender] = useState("neutral");
  const [skinTone, setSkinTone] = useState("tone3");
  const [ageGroup, setAgeGroup] = useState<string>("7-8");
  const [outfit, setOutfit] = useState("default1");
  const [hoveredSkin, setHoveredSkin] = useState<string | null>(null);
  const [hoveredOutfit, setHoveredOutfit] = useState<string | null>(null);

  // Check if character already exists
  const { data: existingCharacter } = useQuery({
    queryKey: ["/api/characters/me"],
    retry: false,
  });

  // Redirect to dashboard if character exists
  useEffect(() => {
    if (existingCharacter) {
      setLocation('/dashboard');
    }
  }, [existingCharacter, setLocation]);

  const createCharacterMutation = useMutation({
    mutationFn: async () => {
      // Get UUIDs from customization data
      const skinColorData = getSkinColorByTone(skinTone);
      const genderData = getGenderByValue(gender);
      const outfitData = getOutfitByName(outfit);
      
      const response = await apiRequest("POST", "/api/characters", {
        name,
        gender,
        skinTone,
        currentOutfit: outfit,
        ageGroup,
        skinToneUuid: skinColorData?.uuid,
        genderUuid: genderData?.uuid,
        outfitUuid: outfitData?.uuid,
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

  // Use hovered values for preview
  const previewSkin = hoveredSkin || skinTone;
  const previewOutfit = hoveredOutfit || outfit;

  return (
    <div className="min-h-screen bg-gradient-green relative overflow-hidden">
      {/* Animated background sparkles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-2 h-2 bg-white/40 rounded-full animate-pulse"></div>
        <div className="absolute top-40 right-32 w-3 h-3 bg-white/30 rounded-full animate-pulse delay-75"></div>
        <div className="absolute bottom-32 left-1/4 w-2 h-2 bg-white/40 rounded-full animate-pulse delay-150"></div>
        <div className="absolute bottom-20 right-20 w-3 h-3 bg-white/30 rounded-full animate-pulse"></div>
      </div>

      <div className="max-w-7xl mx-auto p-4 md:p-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Sparkles className="w-7 sm:w-9 h-7 sm:h-9 text-white animate-pulse" />
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-display font-extrabold text-white">
              CREATE YOUR ELF
            </h1>
            <Sparkles className="w-7 sm:w-9 h-7 sm:h-9 text-white animate-pulse" />
          </div>
          <p className="text-base sm:text-xl text-white/90 font-medium">
            Customize every detail of your magical companion
          </p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">
          {/* Left Column - Customization */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-5">
            
            {/* Name Input - Enhanced */}
            <div className="card-3d p-5 sm:p-6 space-y-4 hover:shadow-2xl transition-shadow duration-300">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <Label className="text-sm font-bold uppercase text-gray-700">Elf Name</Label>
              </div>
              <Input 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter a magical name..."
                className="h-14 text-lg text-center font-bold border-2 border-gray-200 focus:border-green-500 transition-colors"
                maxLength={50}
                data-testid="input-elf-name"
              />
              <p className="text-xs text-gray-500 text-center italic">
                What shall we call your companion?
              </p>
            </div>

            {/* Gender Selection - Enhanced */}
            <div className="card-3d p-5 sm:p-6 space-y-4 hover:shadow-2xl transition-shadow duration-300">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <Label className="text-sm font-bold uppercase text-gray-700">Gender Expression</Label>
              </div>
              <RadioGroup value={gender} onValueChange={setGender}>
                <div className="grid grid-cols-3 gap-3">
                  {GENDER_OPTIONS.map((option) => (
                    <label
                      key={option.id}
                      className={`group relative flex flex-col items-center gap-3 p-4 rounded-2xl cursor-pointer transition-all duration-300 min-h-[100px] ${
                        gender === option.id 
                          ? `${option.bgColor} shadow-lg scale-105 ring-2 ${option.iconColor.replace('text-', 'ring-')}` 
                          : 'bg-white hover:bg-gray-50 hover:scale-102'
                      }`}
                      data-testid={`radio-gender-${option.id}`}
                    >
                      <RadioGroupItem value={option.id} className="sr-only" />
                      <div className={`w-14 h-14 rounded-full ${option.accentColor} flex items-center justify-center shadow-md transition-transform group-hover:scale-110 ${gender === option.id ? 'animate-bounce' : ''}`}>
                        <User className="w-7 h-7 text-white" />
                      </div>
                      <span className="text-sm font-bold text-gray-900">{option.label}</span>
                      {gender === option.id && (
                        <div className="absolute top-2 right-2">
                          <Check className="w-5 h-5 text-green-600" />
                        </div>
                      )}
                    </label>
                  ))}
                </div>
              </RadioGroup>
            </div>

            {/* Skin Tone Selection - Enhanced */}
            <div className="card-3d p-5 sm:p-6 space-y-4 hover:shadow-2xl transition-shadow duration-300">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center">
                  <Palette className="w-4 h-4 text-white" />
                </div>
                <Label className="text-sm font-bold uppercase text-gray-700">Skin Tone</Label>
              </div>
              <RadioGroup value={skinTone} onValueChange={setSkinTone}>
                <div className="flex justify-center gap-3 sm:gap-4">
                  {SKIN_TONES.map((tone) => (
                    <label
                      key={tone.id}
                      className="group cursor-pointer"
                      title={tone.label}
                      data-testid={`radio-skin-${tone.id}`}
                      onMouseEnter={() => setHoveredSkin(tone.id)}
                      onMouseLeave={() => setHoveredSkin(null)}
                    >
                      <RadioGroupItem value={tone.id} className="sr-only" />
                      <div className="relative">
                        <div 
                          className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full shadow-lg transition-all duration-300 ${
                            skinTone === tone.id 
                              ? `ring-4 ${tone.ring} scale-110` 
                              : 'group-hover:scale-105 group-hover:shadow-xl'
                          }`}
                          style={{ backgroundColor: tone.color }}
                        />
                        {skinTone === tone.id && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Check className="w-6 h-6 text-white drop-shadow-lg" />
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-center mt-2 font-medium text-gray-600">{tone.label}</p>
                    </label>
                  ))}
                </div>
              </RadioGroup>
            </div>

            {/* Age Group Selection - Enhanced */}
            <div className="card-3d p-5 sm:p-6 space-y-4 hover:shadow-2xl transition-shadow duration-300">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <div>
                  <Label className="text-sm font-bold uppercase text-gray-700">How Old Are You?</Label>
                  <p className="text-xs text-gray-500 mt-1">
                    This helps us show you the right questions
                  </p>
                </div>
              </div>
              <RadioGroup value={ageGroup} onValueChange={setAgeGroup}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {AGE_GROUPS.map((group) => (
                    <label
                      key={group.id}
                      className={`group relative flex items-center gap-3 p-4 rounded-2xl cursor-pointer transition-all duration-300 ${
                        ageGroup === group.id
                          ? 'bg-gradient-to-r from-purple-100 to-pink-100 shadow-lg scale-105 ring-2 ring-purple-500'
                          : 'bg-white hover:bg-gradient-to-r hover:from-gray-50 hover:to-white hover:shadow-md'
                      }`}
                      data-testid={`radio-age-${group.id}`}
                    >
                      <RadioGroupItem value={group.id} className="sr-only" />
                      <div className={`w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center shadow-md transition-transform group-hover:scale-110 ${ageGroup === group.id ? 'animate-pulse' : ''}`}>
                        <group.Icon className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <span className="font-bold text-gray-900">{group.label}</span>
                      </div>
                      {ageGroup === group.id && (
                        <Check className="w-5 h-5 text-purple-600" />
                      )}
                    </label>
                  ))}
                </div>
              </RadioGroup>
            </div>

            {/* Outfit Selection - Enhanced */}
            <div className="card-3d p-5 sm:p-6 space-y-4 hover:shadow-2xl transition-shadow duration-300">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
                  <Shirt className="w-4 h-4 text-white" />
                </div>
                <Label className="text-sm font-bold uppercase text-gray-700">Starting Outfit</Label>
              </div>
              <RadioGroup value={outfit} onValueChange={setOutfit}>
                <div className="space-y-3">
                  {OUTFITS.map((o) => (
                    <label
                      key={o.id}
                      className={`group relative flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all duration-300 ${
                        outfit === o.id 
                          ? 'bg-gradient-to-r from-green-100 to-green-50 shadow-lg scale-105 ring-2 ring-green-500' 
                          : 'bg-white hover:bg-gradient-to-r hover:from-gray-50 hover:to-white hover:shadow-md'
                      }`}
                      data-testid={`radio-outfit-${o.id}`}
                      onMouseEnter={() => setHoveredOutfit(o.id)}
                      onMouseLeave={() => setHoveredOutfit(null)}
                    >
                      <RadioGroupItem value={o.id} className="sr-only" />
                      <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${o.gradient} shadow-md transition-transform group-hover:scale-110 ${outfit === o.id ? 'animate-pulse' : ''}`}></div>
                      <div className="flex-1">
                        <span className="font-bold text-gray-900 block">{o.name}</span>
                        <span className="text-xs text-gray-500">{o.description}</span>
                      </div>
                      {outfit === o.id && (
                        <Check className="w-6 h-6 text-green-600" />
                      )}
                    </label>
                  ))}
                </div>
              </RadioGroup>
              <p className="text-xs text-gray-500 text-center italic bg-yellow-50 p-2 rounded-lg">
                ✨ Unlock more outfits by exploring destinations!
              </p>
            </div>
          </div>

          {/* Center Column - Elf Preview */}
          <div className="lg:col-span-3">
            <div className="card-3d p-6 sm:p-10 sticky top-8 hover:shadow-2xl transition-shadow duration-300">
              <div className="text-center space-y-6">
                {/* Enhanced Preview Container */}
                <div className="relative">
                  {/* Animated glow effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-green-200/30 via-blue-200/30 to-purple-200/30 rounded-full blur-3xl animate-pulse"></div>
                  
                  {/* 3D Platform */}
                  <div className="relative w-56 h-56 sm:w-72 sm:h-72 md:w-80 md:h-80 mx-auto rounded-full">
                    <div className="absolute inset-0 bg-gradient-to-b from-gray-100 to-gray-200 rounded-full shadow-inner"></div>
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-40 sm:w-56 h-8 sm:h-10 bg-gray-400/40 rounded-full blur-xl"></div>
                  </div>
                  
                  {/* Enhanced Elf Preview */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-48 h-48 sm:w-60 sm:h-60 md:w-72 md:h-72 relative transition-all duration-500">
                      {/* Elf image with skin tone filters */}
                      <img 
                        src={getElfImage(previewOutfit)} 
                        alt="Elf Preview" 
                        className="w-full h-full object-contain transition-all duration-500"
                        style={{ 
                          filter: `
                            brightness(${previewSkin === 'tone1' ? '1.2' : previewSkin === 'tone2' ? '1.1' : previewSkin === 'tone3' ? '1' : previewSkin === 'tone4' ? '0.9' : '0.75'})
                            saturate(${previewSkin === 'tone1' ? '0.95' : previewSkin === 'tone5' ? '1.15' : '1'})
                            drop-shadow(0 20px 30px rgba(0,0,0,0.3))
                          `,
                        }}
                      />
                      
                      {/* Gender accessories */}
                      {gender === 'female' && (
                        <div className="absolute top-2 right-8 sm:right-12 animate-bounce">
                          <div className="w-10 h-10 sm:w-12 sm:h-12 relative">
                            <div className="absolute inset-0 bg-pink-400 rounded-full transform rotate-45"></div>
                            <div className="absolute inset-0 bg-pink-400 rounded-full transform -rotate-45"></div>
                            <div className="absolute inset-x-3 inset-y-3 bg-pink-500 rounded-full shadow-lg"></div>
                          </div>
                        </div>
                      )}
                      
                      {gender === 'male' && (
                        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 animate-bounce">
                          <div className="relative">
                            <div className="w-20 h-4 bg-blue-600 rounded-full shadow-lg"></div>
                            <div className="w-14 h-7 bg-blue-600 rounded-t-full mx-auto -mt-1 shadow-md"></div>
                          </div>
                        </div>
                      )}
                      
                      {gender === 'neutral' && (
                        <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 animate-bounce">
                          <svg width="40" height="40" viewBox="0 0 24 24">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" 
                                  fill="#a855f7" stroke="#9333ea" strokeWidth="1.5"/>
                          </svg>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Character Info */}
                <div className="space-y-4 mt-8">
                  <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold text-gray-900 animate-pulse">
                    {name || 'Your Elf'}
                  </h2>
                  <div className="flex items-center justify-center gap-3 flex-wrap">
                    <span className={`px-5 py-2 rounded-full shadow-lg font-bold flex items-center gap-2 transition-all ${GENDER_OPTIONS.find(g => g.id === gender)?.bgColor}`}>
                      <User className={`w-5 h-5 ${GENDER_OPTIONS.find(g => g.id === gender)?.iconColor}`} />
                      {GENDER_OPTIONS.find(g => g.id === gender)?.label}
                    </span>
                    <span className="px-5 py-2 bg-white rounded-full shadow-lg font-bold flex items-center gap-2">
                      <div className={`w-5 h-5 rounded-full ${OUTFITS.find(o => o.id === previewOutfit)?.color}`}></div>
                      {OUTFITS.find(o => o.id === previewOutfit)?.name}
                    </span>
                  </div>
                </div>

                {/* Create Button */}
                <button
                  className="w-full mt-8 btn-pill-action text-xl sm:text-2xl py-6 sm:py-7 min-h-[64px] shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  onClick={handleCreate}
                  disabled={!name.trim() || createCharacterMutation.isPending}
                  data-testid="button-create-character"
                >
                  {createCharacterMutation.isPending ? (
                    <span className="flex items-center justify-center gap-3">
                      <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                      CREATING YOUR ELF...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-3">
                      <Sparkles className="w-6 h-6" />
                      START YOUR ADVENTURE
                      <Sparkles className="w-6 h-6" />
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
