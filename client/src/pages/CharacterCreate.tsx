import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useLocation } from "wouter";
import { Sparkles } from "lucide-react";
import elfMascot from "@assets/generated_images/Educational_elf_mascot_character_62fa86e2.png";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const GENDER_OPTIONS = [
  { id: 'male', label: 'Boy', icon: '👦' },
  { id: 'female', label: 'Girl', icon: '👧' },
  { id: 'neutral', label: 'Neutral', icon: '🧒' },
];

const SKIN_TONES = [
  { id: 'tone1', color: '#FFDFC4', label: 'Light' },
  { id: 'tone2', color: '#F0C896', label: 'Medium Light' },
  { id: 'tone3', color: '#D9A066', label: 'Medium' },
  { id: 'tone4', color: '#A67C52', label: 'Medium Dark' },
  { id: 'tone5', color: '#5C4033', label: 'Dark' },
];

const OUTFITS = [
  { id: 'default1', name: 'Classic Red & Green', emoji: '🎄' },
  { id: 'default2', name: 'Winter Blue', emoji: '❄️' },
  { id: 'default3', name: 'Magical Purple', emoji: '✨' },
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
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Sparkles className="w-8 h-8 text-white" />
            <h1 className="text-4xl md:text-5xl font-display font-extrabold text-white">CREATE YOUR ELF</h1>
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <p className="text-xl text-white/90">Design your magical companion!</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Preview Section */}
          <div className="card-3d p-8 order-2 lg:order-1">
            <div className="text-center space-y-8">
              <div className="relative">
                <div className="character-platform w-56 h-56 mx-auto rounded-full"></div>
                <img 
                  src={elfMascot} 
                  alt="Elf Preview" 
                  className="w-48 h-48 object-contain mx-auto -mt-52 relative z-10"
                  style={{ filter: skinTone === 'tone5' ? 'brightness(0.8)' : skinTone === 'tone1' ? 'brightness(1.2)' : 'none' }}
                />
              </div>
              
              <div className="space-y-4">
                <h2 className="text-3xl font-display font-extrabold text-gray-900">
                  {name || 'Your Elf'}
                </h2>
                <div className="flex items-center justify-center gap-3 flex-wrap">
                  <span className="text-sm font-bold px-4 py-2 bg-blue-100 text-blue-700 rounded-full shadow-subtle">
                    {GENDER_OPTIONS.find(g => g.id === gender)?.icon} {GENDER_OPTIONS.find(g => g.id === gender)?.label}
                  </span>
                  <span className="text-sm font-bold px-4 py-2 bg-green-100 text-green-700 rounded-full shadow-subtle">
                    {OUTFITS.find(o => o.id === outfit)?.emoji} {OUTFITS.find(o => o.id === outfit)?.name}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Customization Section */}
          <div className="space-y-6 order-1 lg:order-2">
            {/* Name Input */}
            <div className="card-3d p-6 space-y-4">
              <Label className="text-sm font-bold uppercase text-gray-700">Elf Name</Label>
              <Input 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ENTER NAME"
                className="input-pill h-14 text-lg text-center"
                maxLength={50}
                data-testid="input-elf-name"
              />
              <p className="text-xs text-gray-600 text-center">
                Choose a magical name for your companion!
              </p>
            </div>

            {/* Gender Selection */}
            <div className="card-3d p-6 space-y-4">
              <Label className="text-sm font-bold uppercase text-gray-700">Gender Expression</Label>
              <RadioGroup value={gender} onValueChange={setGender}>
                <div className="grid grid-cols-3 gap-3">
                  {GENDER_OPTIONS.map((option) => (
                    <label
                      key={option.id}
                      className={`flex flex-col items-center gap-2 p-4 rounded-2xl cursor-pointer transition-all ${
                        gender === option.id ? 'bg-blue-100 shadow-subtle scale-105' : 'bg-gray-50 hover:bg-blue-50'
                      }`}
                      data-testid={`radio-gender-${option.id}`}
                    >
                      <RadioGroupItem value={option.id} className="sr-only" />
                      <span className="text-4xl">{option.icon}</span>
                      <span className="text-sm font-bold text-gray-900">{option.label}</span>
                    </label>
                  ))}
                </div>
              </RadioGroup>
            </div>

            {/* Skin Tone Selection */}
            <div className="card-3d p-6 space-y-4">
              <Label className="text-sm font-bold uppercase text-gray-700">Skin Tone</Label>
              <RadioGroup value={skinTone} onValueChange={setSkinTone}>
                <div className="flex justify-center gap-3">
                  {SKIN_TONES.map((tone) => (
                    <label
                      key={tone.id}
                      className={`w-14 h-14 rounded-full cursor-pointer transition-all ${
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
            <div className="card-3d p-6 space-y-4">
              <Label className="text-sm font-bold uppercase text-gray-700">Starting Outfit</Label>
              <RadioGroup value={outfit} onValueChange={setOutfit}>
                <div className="space-y-3">
                  {OUTFITS.map((o) => (
                    <label
                      key={o.id}
                      className={`flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all ${
                        outfit === o.id ? 'bg-green-100 shadow-subtle scale-105' : 'bg-gray-50 hover:bg-green-50'
                      }`}
                      data-testid={`radio-outfit-${o.id}`}
                    >
                      <RadioGroupItem value={o.id} className="sr-only" />
                      <span className="text-3xl">{o.emoji}</span>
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
              className="btn-pill-action w-full text-xl"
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
