import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useLocation } from "wouter";
import { Sparkles, ArrowRight } from "lucide-react";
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
      const response = await apiRequest("/api/characters", {
        method: "POST",
        body: JSON.stringify({
          name,
          gender,
          skinTone,
          currentOutfit: outfit,
        }),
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
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <Sparkles className="w-6 h-6 text-primary" />
            <h1 className="text-3xl md:text-4xl font-display font-bold">Create Your Elf</h1>
            <Sparkles className="w-6 h-6 text-primary" />
          </div>
          <p className="text-muted-foreground">Design your magical companion!</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Preview Section */}
          <Card className="border-2 order-2 lg:order-1">
            <CardContent className="p-8">
              <div className="text-center space-y-6">
                <div className="w-48 h-48 mx-auto bg-primary/5 rounded-full flex items-center justify-center">
                  <img 
                    src={elfMascot} 
                    alt="Elf Preview" 
                    className="w-40 h-40 object-contain"
                    style={{ filter: skinTone === 'tone5' ? 'brightness(0.8)' : skinTone === 'tone1' ? 'brightness(1.2)' : 'none' }}
                  />
                </div>
                
                <div className="space-y-2">
                  <h2 className="text-2xl font-display font-bold">
                    {name || 'Your Elf'}
                  </h2>
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-sm px-3 py-1 bg-primary/10 text-primary rounded-full">
                      {GENDER_OPTIONS.find(g => g.id === gender)?.icon} {GENDER_OPTIONS.find(g => g.id === gender)?.label}
                    </span>
                    <span className="text-sm px-3 py-1 bg-chart-2/10 text-chart-2 rounded-full">
                      {OUTFITS.find(o => o.id === outfit)?.emoji} {OUTFITS.find(o => o.id === outfit)?.name}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Customization Section */}
          <div className="space-y-6 order-1 lg:order-2">
            {/* Name Input */}
            <Card>
              <CardContent className="p-6 space-y-3">
                <Label className="text-base font-semibold">Elf Name</Label>
                <Input 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your elf's name..."
                  className="h-12 text-lg"
                  maxLength={50}
                  data-testid="input-elf-name"
                />
                <p className="text-xs text-muted-foreground">
                  Choose a magical name for your companion!
                </p>
              </CardContent>
            </Card>

            {/* Gender Selection */}
            <Card>
              <CardContent className="p-6 space-y-4">
                <Label className="text-base font-semibold">Gender Expression</Label>
                <RadioGroup value={gender} onValueChange={setGender}>
                  <div className="grid grid-cols-3 gap-3">
                    {GENDER_OPTIONS.map((option) => (
                      <label
                        key={option.id}
                        className={`flex flex-col items-center gap-2 p-4 border-2 rounded-lg cursor-pointer transition-all hover-elevate ${
                          gender === option.id ? 'border-primary bg-primary/5' : 'border-border'
                        }`}
                        data-testid={`radio-gender-${option.id}`}
                      >
                        <RadioGroupItem value={option.id} className="sr-only" />
                        <span className="text-3xl">{option.icon}</span>
                        <span className="text-sm font-medium">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Skin Tone Selection */}
            <Card>
              <CardContent className="p-6 space-y-4">
                <Label className="text-base font-semibold">Skin Tone</Label>
                <RadioGroup value={skinTone} onValueChange={setSkinTone}>
                  <div className="grid grid-cols-5 gap-3">
                    {SKIN_TONES.map((tone) => (
                      <label
                        key={tone.id}
                        className={`aspect-square border-2 rounded-lg cursor-pointer transition-all hover-elevate ${
                          skinTone === tone.id ? 'border-primary ring-2 ring-primary ring-offset-2' : 'border-border'
                        }`}
                        title={tone.label}
                        data-testid={`radio-skin-${tone.id}`}
                      >
                        <RadioGroupItem value={tone.id} className="sr-only" />
                        <div 
                          className="w-full h-full rounded-md" 
                          style={{ backgroundColor: tone.color }}
                        />
                      </label>
                    ))}
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Outfit Selection */}
            <Card>
              <CardContent className="p-6 space-y-4">
                <Label className="text-base font-semibold">Starting Outfit</Label>
                <RadioGroup value={outfit} onValueChange={setOutfit}>
                  <div className="space-y-2">
                    {OUTFITS.map((o) => (
                      <label
                        key={o.id}
                        className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all hover-elevate ${
                          outfit === o.id ? 'border-primary bg-primary/5' : 'border-border'
                        }`}
                        data-testid={`radio-outfit-${o.id}`}
                      >
                        <RadioGroupItem value={o.id} className="sr-only" />
                        <span className="text-2xl">{o.emoji}</span>
                        <span className="font-medium">{o.name}</span>
                      </label>
                    ))}
                  </div>
                </RadioGroup>
                <p className="text-xs text-muted-foreground">
                  Unlock more outfits by exploring destinations!
                </p>
              </CardContent>
            </Card>

            {/* Create Button */}
            <Button 
              size="lg"
              className="w-full h-14 text-lg font-display font-semibold"
              onClick={handleCreate}
              disabled={!name.trim() || createCharacterMutation.isPending}
              data-testid="button-create-character"
            >
              {createCharacterMutation.isPending ? (
                <>Creating...</>
              ) : (
                <>
                  Start Adventure
                  <ArrowRight className="ml-2 w-5 h-5" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
