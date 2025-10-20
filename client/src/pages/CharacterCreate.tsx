import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Home, Settings, Pencil, Check, User, Users, CircleUser, Palette, Shirt } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { getStarterOutfits, getElfImage } from "@/lib/outfits";
import { getSkinColorByTone, getGenderByValue, getOutfitByName, hairOptions } from "@shared/customization-data";
import ElfieAnimation from "@/components/ElfieAnimation";

const GENDER_OPTIONS = [
  { id: 'male', label: 'Boy', icon: User },
  { id: 'female', label: 'Girl', icon: Users },
  { id: 'neutral', label: 'Neutral', icon: CircleUser },
];

const SKIN_TONES = [
  { id: 'tone1', color: '#F7D0B1', uuid: 'a72f6c98-4d8b-4f7e-b672-65c728f6e312' },
  { id: 'tone2', color: '#E9B58F', uuid: 'c72b5a98-3f8b-5d7c-a672-84c928e6d782' },
  { id: 'tone3', color: '#D19F7C', uuid: 'f64b48a2-3d7a-5d7c-c672-95b938e7f642' },
  { id: 'tone4', color: '#BB7751', uuid: 'b57c47b2-3c7b-4f7e-d672-72c728e4b903' },
  { id: 'tone5', color: '#A65F2C', uuid: 'a47c48b2-4d7b-3f7e-a762-61c728f5a921' },
  { id: 'tone6', color: '#3B1F1B', uuid: 'c47d48f2-3d7b-4f8e-c672-92b729f8e312' },
];

const OUTFITS = getStarterOutfits();

// Hair options for selection
const HAIR_OPTIONS = [
  { id: 6, label: 'Short Blonde', style: 1, color: 'blonde' },
  { id: 7, label: 'Short Brown', style: 1, color: 'brown' },
  { id: 8, label: 'Short Black', style: 1, color: 'black' },
  { id: 3, label: 'Medium Blonde', style: 2, color: 'blonde' },
  { id: 4, label: 'Medium Brown', style: 2, color: 'brown' },
  { id: 5, label: 'Medium Black', style: 2, color: 'black' },
  { id: 0, label: 'Long Blonde', style: 3, color: 'blonde' },
  { id: 1, label: 'Long Brown', style: 3, color: 'brown' },
  { id: 2, label: 'Long Black', style: 3, color: 'black' },
];

type ViewMode = 'hair' | 'gender' | 'outfit';

// Helper functions to map state to animation props
const getSkinToneHex = (toneId: string): string => {
  const tone = SKIN_TONES.find(t => t.id === toneId);
  return tone?.color || '#D19F7C'; // Default to tone3
};

const getOutfitNumber = (outfitName: string): number => {
  if (outfitName === 'default1') return 0;
  if (outfitName === 'default2') return 1;
  if (outfitName === 'default3') return 2;
  return 0;
};

export default function CharacterCreate() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [gender, setGender] = useState<'male' | 'female' | 'neutral'>("neutral");
  const [skinTone, setSkinTone] = useState("tone3");
  const [ageGroup] = useState<string>("7-8");
  const [outfit, setOutfit] = useState("default1");
  const [hairStyle, setHairStyle] = useState(6); // Default: short blonde
  const [viewMode, setViewMode] = useState<ViewMode>('gender');

  // Check if character already exists
  const { data: existingCharacter } = useQuery({
    queryKey: ["/api/characters/me"],
    retry: false,
  });

  useEffect(() => {
    if (existingCharacter) {
      setLocation('/dashboard');
    }
  }, [existingCharacter, setLocation]);

  const createCharacterMutation = useMutation({
    mutationFn: async () => {
      const skinColorData = getSkinColorByTone(skinTone);
      const genderData = getGenderByValue(gender);
      const outfitData = getOutfitByName(outfit);
      const hairData = hairOptions.find(h => h.id === hairStyle);
      
      const response = await apiRequest("POST", "/api/characters", {
        name,
        gender,
        skinTone,
        currentOutfit: outfit,
        ageGroup,
        skinToneUuid: skinColorData?.uuid,
        genderUuid: genderData?.uuid,
        outfitUuid: outfitData?.uuid,
        hairStyleUuid: hairData?.uuid,
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/characters/me"] });
      toast({
        title: "Character Created!",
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
    <div className="min-h-screen bg-forest-lime-gradient flex flex-col p-4 overflow-x-hidden">
      {/* Header: Home and Settings Buttons */}
      <div className="flex justify-between items-center mb-8 max-w-md mx-auto w-full">
        <button
          onClick={() => setLocation('/dashboard')}
          className="btn-icon-circle"
          data-testid="button-home"
        >
          <Home className="w-7 h-7 text-black" />
        </button>
        <button
          className="btn-icon-circle"
          data-testid="button-settings"
        >
          <Settings className="w-7 h-7 text-black" />
        </button>
      </div>

      {/* Character Display with Platform */}
      <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto w-full">
        {/* Elf Character on Platform */}
        <div className="relative w-64 h-64 mb-8">
          {/* Circular Platform */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-56 h-12 bg-gradient-to-b from-green-600/30 to-green-800/50 rounded-full blur-md"></div>
          
          {/* Elf Animation */}
          <div className="absolute inset-0 flex items-center justify-center">
            <ElfieAnimation
              skinTone={getSkinToneHex(skinTone)}
              hairStyle={hairStyle}
              outfit={getOutfitNumber(outfit)}
              gender={gender}
              animationType="pose"
              loop={true}
              size={256}
              className="drop-shadow-2xl"
            />
          </div>
        </div>

        {/* Name Input with Edit Icon */}
        <div className="relative w-full mb-6">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="ENTER NAME"
            className="input-name"
            maxLength={50}
            data-testid="input-elf-name"
          />
          <button
            className="absolute right-2 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#10B981] text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
            data-testid="button-edit-name"
          >
            <Pencil className="w-5 h-5" />
          </button>
        </div>

        {/* Toggle System: Hair / Gender / Outfit */}
        <div className="flex gap-4 w-full mb-6">
          <button
            onClick={() => setViewMode('hair')}
            className={viewMode === 'hair' ? 'btn-pill-green flex-1 flex items-center justify-center gap-2' : 'btn-pill-red flex-1 flex items-center justify-center gap-2'}
            data-testid="button-toggle-hair"
          >
            <Palette className="w-5 h-5" />
            <span>SKIN</span>
          </button>
          <button
            onClick={() => setViewMode('gender')}
            className={viewMode === 'gender' ? 'btn-pill-green flex-1 flex items-center justify-center gap-2' : 'btn-pill-red flex-1 flex items-center justify-center gap-2'}
            data-testid="button-toggle-gender"
          >
            <User className="w-5 h-5" />
            <span>GENDER</span>
          </button>
          <button
            onClick={() => setViewMode('outfit')}
            className={viewMode === 'outfit' ? 'btn-pill-green flex-1 flex items-center justify-center gap-2' : 'btn-pill-red flex-1 flex items-center justify-center gap-2'}
            data-testid="button-toggle-outfit"
          >
            <Shirt className="w-5 h-5" />
            <span>OUTFIT</span>
          </button>
        </div>

        {/* Selection Grid - Changes based on viewMode */}
        <div className="w-full mb-6">
          {/* Hair/Skin Tone Grid (when viewMode is 'hair') */}
          {viewMode === 'hair' && (
            <div className="space-y-4">
              {/* Skin Tone Selection */}
              <div>
                <h3 className="text-sm font-bold text-white mb-2">SKIN TONE</h3>
                <div className="grid grid-cols-3 gap-4">
                  {SKIN_TONES.map((tone) => (
                    <button
                      key={tone.id}
                      onClick={() => setSkinTone(tone.id)}
                      className={skinTone === tone.id ? 'card-selection-active' : 'card-selection'}
                      style={{ backgroundColor: tone.color }}
                      data-testid={`button-skin-${tone.id}`}
                    >
                      {skinTone === tone.id && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Check className="w-8 h-8 text-white drop-shadow-lg" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Hair Selection */}
              <div>
                <h3 className="text-sm font-bold text-white mb-2">HAIR STYLE</h3>
                <div className="grid grid-cols-3 gap-2">
                  {HAIR_OPTIONS.map((hair) => (
                    <button
                      key={hair.id}
                      onClick={() => setHairStyle(hair.id)}
                      className={hairStyle === hair.id ? 'card-selection-active bg-white/90 flex items-center justify-center relative' : 'card-selection bg-white/90 flex items-center justify-center relative'}
                      data-testid={`button-hair-${hair.id}`}
                    >
                      <span className="text-xs font-bold text-center px-1">
                        {hair.label}
                      </span>
                      {hairStyle === hair.id && (
                        <div className="absolute top-1 right-1">
                          <Check className="w-4 h-4 text-[#10B981]" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Gender Grid (when viewMode is 'gender') */}
          {viewMode === 'gender' && (
            <div className="grid grid-cols-3 gap-4">
              {GENDER_OPTIONS.map((option) => {
                const IconComponent = option.icon;
                return (
                  <button
                    key={option.id}
                    onClick={() => setGender(option.id as 'male' | 'female' | 'neutral')}
                    className={gender === option.id ? 'card-selection-active bg-white/90 flex items-center justify-center relative' : 'card-selection bg-white/90 flex items-center justify-center relative'}
                    data-testid={`button-gender-${option.id}`}
                  >
                    <div className="text-center flex flex-col items-center gap-2">
                      <IconComponent className="w-12 h-12 text-gray-700" />
                      <span className="text-xs font-bold">{option.label}</span>
                    </div>
                    {gender === option.id && (
                      <div className="absolute top-2 right-2">
                        <Check className="w-6 h-6 text-[#10B981]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Outfit Grid (when viewMode is 'outfit') */}
          {viewMode === 'outfit' && (
            <div className="grid grid-cols-3 gap-4">
              {OUTFITS.map((o) => (
                <button
                  key={o.id}
                  onClick={() => setOutfit(o.id)}
                  className={outfit === o.id ? 'card-selection-active bg-white/90 flex items-center justify-center' : 'card-selection bg-white/90 flex items-center justify-center'}
                  data-testid={`button-outfit-${o.id}`}
                >
                  <img 
                    src={getElfImage(o.id)} 
                    alt={o.name} 
                    className="w-full h-full object-contain p-2"
                  />
                  {outfit === o.id && (
                    <div className="absolute top-2 right-2">
                      <Check className="w-6 h-6 text-[#10B981]" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Create/Continue Button */}
        <button
          onClick={handleCreate}
          disabled={!name.trim() || createCharacterMutation.isPending}
          className="btn-double-gradient w-full disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          data-testid="button-create-character"
        >
          <span className="btn-double-gradient-inner">
            {createCharacterMutation.isPending ? "CREATING..." : "START ADVENTURE"}
          </span>
        </button>
      </div>
    </div>
  );
}
