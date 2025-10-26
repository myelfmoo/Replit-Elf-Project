import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { useLocation, useParams } from "wouter";
import { ArrowLeft, Lightbulb, Sparkles, Shuffle, ArrowUpDown, Check, X, Play, Trophy, Coins, Star } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { COUNTRIES_DATA, getFlagUrl } from "@shared/countries-data";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { WordSearchPanel, CrosswordPanel, HangmanPanel, BogglePanel, TypingAdventurePanel } from "@/components/WordGames";
import ElfieAnimation from "@/components/ElfieAnimation";
import CharacterShadow from "@/components/CharacterShadow";
import type { AnimationType } from "@shared/animations";
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AnimatedPage, 
  AnimatedCard, 
  questionVariants, 
  shakeVariants, 
  coinVariants,
  successVariants,
  sparkleVariants,
  AnimatedProgress,
  FloatingContainer,
  SparkleOverlay,
  triggerConfetti,
  triggerCelebration
} from '@/components/AnimatedComponents';

type Question = {
  id: string;
  destinationId: string;
  questionOrder: number;
  questionType: string;
  questionText: string;
  mediaPath: string | null;
  options: string[];
  correctAnswer: string;
  hintText: string;
  topic?: string;
  videoType?: 'intro' | 'outro' | null;
  videoScript?: string;
  matchingPairs?: { left: string; right: string }[];
  orderItems?: string[];
  // Word game fields
  wordSearchGrid?: string[][];
  wordSearchWordList?: string[];
  crosswordGrid?: { row: number; col: number; letter: string; clueNum?: number }[];
  crosswordClues?: { num: number; direction: 'across' | 'down'; clue: string; answer: string }[];
  hangmanWord?: string;
  hangmanHint?: string;
  boggleBoard?: string[][];
  boggleValidWords?: string[];
  typingPrompt?: string;
  typingTargetWords?: string[];
};

type Destination = {
  id: string;
  name: string;
  flag: string;
  countryCode?: string;
  funFacts?: string[];
};

type ProgressData = {
  id: string;
  userId: string;
  destinationId: string;
  currentQuestion: number;
  questionsCompleted: number[];
  completed: boolean;
  attemptsCount: number;
};

// Skin tone mapping for backwards compatibility
const SKIN_TONE_MAP: Record<string, string> = {
  'tone1': '#F7D0B1',
  'tone2': '#E9B58F',
  'tone3': '#D19F7C',
  'tone4': '#BB7751',
  'tone5': '#A65F2C',
  'tone6': '#3B1F1B',
};

// Helper to convert skin tone ID to hex color
const getSkinToneHex = (skinTone: string): string => {
  // If it's already a hex color, return it
  if (skinTone.startsWith('#')) {
    return skinTone;
  }
  // Otherwise, map the ID to hex color
  return SKIN_TONE_MAP[skinTone] || '#E9B58F';
};

export default function Quest() {
  const params = useParams();
  const destinationId = params.id;
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  
  // State for text input questions (fill_in_blank, word_scramble)
  const [textAnswer, setTextAnswer] = useState<string>("");
  
  // State for matching questions
  const [selectedLeftItem, setSelectedLeftItem] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<{ left: string; right: string }[]>([]);
  
  // State for ordering questions
  const [orderedItems, setOrderedItems] = useState<string[]>([]);

  // State for character animations
  const [animationType, setAnimationType] = useState<AnimationType>('pose');

  // Query for character data to get customization
  const { data: character } = useQuery({
    queryKey: ["/api/characters/me"],
    retry: false,
  });

  // Helper to get character customization with defaults
  const getCharacterProps = () => {
    if (character && typeof character === 'object' && 'skinTone' in character) {
      const rawSkinTone = (character as any).skinTone || '#E9B58F';
      return {
        skinTone: getSkinToneHex(rawSkinTone),
        hairStyle: (character as any).hairStyle || 3,
        outfit: (character as any).currentOutfit === 'default1' ? 0 : (character as any).currentOutfit === 'default2' ? 1 : (character as any).currentOutfit === 'default3' ? 2 : 0,
        gender: ((character as any).gender || 'neutral') as 'male' | 'female' | 'neutral',
      };
    }
    // Default character
    return {
      skinTone: '#E9B58F',
      hairStyle: 3,
      outfit: 0,
      gender: 'neutral' as const,
    };
  };

  // Helper function to get country code from flag emoji or direct country code
  const getCountryCodeFromFlag = (option: string): string | null => {
    // First check if the option is already a country code (e.g., "ae", "fr", "us")
    const isCountryCode = Object.values(COUNTRIES_DATA).some(
      country => country.countryCode === option.toLowerCase()
    );
    if (isCountryCode) {
      return option.toLowerCase();
    }
    
    // Otherwise, try to match it as an emoji flag
    for (const country of Object.values(COUNTRIES_DATA)) {
      if (country.flag === option) {
        return country.countryCode;
      }
    }
    return null;
  };

  const { data: destination } = useQuery<Destination>({
    queryKey: ["/api/destinations", destinationId],
    queryFn: async () => {
      const res = await fetch(`/api/destinations/${destinationId}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch destination");
      return res.json();
    },
  });

  const { data: questions = [], isLoading: questionsLoading } = useQuery<Question[]>({
    queryKey: ["/api/destinations", destinationId, "questions"],
    queryFn: async () => {
      const res = await fetch(`/api/destinations/${destinationId}/questions`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch questions");
      return res.json();
    },
    enabled: !!destinationId,
  });

  const { data: progress, refetch: refetchProgress, isLoading: progressLoading } = useQuery<ProgressData>({
    queryKey: ["/api/progress", destinationId],
    queryFn: async () => {
      const res = await fetch(`/api/progress/${destinationId}`, {
        credentials: "include",
      });
      if (res.status === 404) {
        return null;
      }
      if (!res.ok) throw new Error("Failed to fetch progress");
      return res.json();
    },
    enabled: !!destinationId,
  });

  const submitAnswerMutation = useMutation({
    mutationFn: async (data: { destinationId: string; questionId: string; answer: string }) => {
      const res = await apiRequest("POST", "/api/progress/answer", data);
      return res.json();
    },
    onSuccess: async (data) => {
      if (data.correct) {
        // Show thumbsUp animation for correct answer
        setAnimationType('thumbsUp');
        setTimeout(() => setAnimationType('pose'), 2000);
        
        // Trigger celebration confetti
        triggerCelebration();

        // Force refetch inventory if it's Q9 (flag question - outfit unlocks here)
        if (currentQuestionNumber === 9 && destination && 'unlocksOutfit' in destination && destination.unlocksOutfit) {
          await queryClient.refetchQueries({ queryKey: ["/api/inventory"] });
          // Extra confetti for outfit unlock
          setTimeout(() => triggerConfetti({ particleCount: 100, spread: 70 }), 500);
          toast({
            title: "New Outfit Unlocked! 🎉",
            description: "Check your inventory to equip your new outfit!",
            variant: "default",
          });
        }
        
        // Check if quest is complete (all 10 questions done)
        if (data.completed) {
          setShowCompletionModal(true);
          // Epic confetti celebration for quest completion
          setTimeout(() => triggerConfetti({ particleCount: 200, spread: 100 }), 300);
          setTimeout(() => triggerConfetti({ particleCount: 100, spread: 120 }), 700);
          // Refetch inventory to ensure outfit is shown
          await queryClient.refetchQueries({ queryKey: ["/api/inventory"] });
        } else if (currentQuestionNumber !== 9) {
          // Only show regular success toast if not Q9 (Q9 shows outfit unlock toast)
          toast({
            title: "Correct! 🎉",
            description: data.isVideoQuestion ? "Let's continue the adventure!" : "Great job! Next question...",
            variant: "default",
          });
        }
      } else {
        // Show thumbsDown animation for incorrect answer
        setAnimationType('thumbsDown');
        setTimeout(() => setAnimationType('pose'), 2000);

        toast({
          title: "Try again!",
          description: data.hint || "That's not quite right.",
          variant: "destructive",
        });
      }
    },
    onError: async (error: any) => {
      toast({
        title: "Oops!",
        description: error.message || "Something went wrong. Please try again!",
        variant: "destructive",
      });
    },
    onSettled: () => {
      // Always cleanup after mutation completes (success or error)
      queryClient.invalidateQueries({ queryKey: ["/api/progress", destinationId] });
      queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
      queryClient.invalidateQueries({ queryKey: ["/api/destinations", destinationId, "questions"] });
      setSelectedAnswer(null);
    },
  });

  // Get current question based on progress
  const currentQuestionNumber = (progress?.currentQuestion || 0) + 1;
  const currentQuestion = questions.find(q => q.questionOrder === currentQuestionNumber);
  
  // Calculate progress percentage
  const questionsCompleted = progress?.questionsCompleted?.length || 0;
  const progressPercentage = (questionsCompleted / 10) * 100;

  // Initialize state when question changes
  useEffect(() => {
    if (currentQuestion) {
      // Reset all state
      setSelectedAnswer(null);
      setTextAnswer("");
      setSelectedLeftItem(null);
      setMatchedPairs([]);
      
      // Initialize ordering items
      if (currentQuestion.questionType === 'ordering' && currentQuestion.orderItems) {
        setOrderedItems([...currentQuestion.orderItems]);
      }
    }
  }, [currentQuestion?.id]);

  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswer(answer);
  };

  const handleHintClick = () => {
    // Show shrug animation when hint is requested
    setAnimationType('shrug');
    setTimeout(() => setAnimationType('pose'), 2000);
  };

  const handleSubmitAnswer = (directAnswer?: string) => {
    if (!currentQuestion || !destinationId) return;

    let answer = directAnswer || selectedAnswer;

    // Handle different question types (only if directAnswer not provided)
    if (!directAnswer) {
      if (currentQuestion.questionType === 'fill_in_blank' || currentQuestion.questionType === 'word_scramble' || currentQuestion.questionType === 'cryptogram') {
        answer = textAnswer.trim();
        if (!answer) return;
      } else if (currentQuestion.questionType === 'matching' || currentQuestion.questionType === 'match') {
        // Convert matched pairs to JSON format for backend validation
        if (matchedPairs.length !== (currentQuestion.matchingPairs?.length || 0)) return;
        answer = JSON.stringify(matchedPairs);
      } else if (currentQuestion.questionType === 'ordering') {
        // Convert ordered items to comma-separated format: "item1,item2,item3"
        if (orderedItems.length === 0) return;
        answer = orderedItems.join(",");
      } else if (currentQuestion.questionType === 'video') {
        // Video questions are auto-submitted with "watched" answer
        answer = 'watched';
      } else if (!answer) {
        return;
      }
    }

    submitAnswerMutation.mutate({
      destinationId,
      questionId: currentQuestion.id,
      answer: answer!,
    });
  };

  if (questionsLoading || progressLoading || !destination) {
    return (
      <div className="min-h-screen bg-gradient-sky flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-white font-semibold">Loading quest...</p>
        </div>
      </div>
    );
  }

  if (!currentQuestion || questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-sky flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-white font-semibold text-xl">No questions available for this destination</p>
          <p className="text-white/70">Questions may not have been generated yet.</p>
          <button 
            className="btn-pill-white" 
            onClick={() => setLocation('/globe')}
            data-testid="button-back-to-globe-error"
          >
            BACK TO GLOBE
          </button>
        </div>
      </div>
    );
  }

  // Word Search
  if (currentQuestion.questionType === 'word_search' && currentQuestion.wordSearchGrid && currentQuestion.wordSearchWordList) {
    return (
      <>
        <div className="min-h-screen bg-game-blue relative">
          {/* Elf Mascot - Bottom Left */}
          <div className="elf-mascot">
            <ElfieAnimation
              {...getCharacterProps()}
              animationType={animationType}
              loop={true}
              size={120}
              className="drop-shadow-2xl"
            />
            <CharacterShadow size="md" className="absolute -bottom-2 left-1/2 -translate-x-1/2" />
          </div>

          {/* Question Badge - Top Right */}
          <div className="absolute top-4 right-4 z-20">
            <div className="badge-fact" data-testid="badge-question-number">
              Q{currentQuestionNumber}
            </div>
          </div>

          {/* Back Button - Top Left */}
          <button
            className="absolute top-4 left-4 z-20 btn-icon-circle"
            onClick={() => setLocation('/globe')}
            data-testid="button-back-to-globe"
          >
            <ArrowLeft className="w-6 h-6 text-black" />
          </button>

          <div className="max-w-4xl mx-auto p-4 md:p-8">
            {/* Progress Section */}
            <div className="card-3d p-6 mb-6 animate-in fade-in-50 duration-300">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <h3 className="font-display font-bold text-lg" data-testid="text-destination-name">
                  {destination.name}
                </h3>
                <Badge data-testid="badge-progress-text">
                  {questionsCompleted} of 10 Complete
                </Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Question {currentQuestionNumber} of 10</span>
                  <span>{Math.round(progressPercentage)}%</span>
                </div>
                <Progress value={progressPercentage} className="h-3" data-testid="progress-bar" />
              </div>
            </div>

            <WordSearchPanel
              grid={currentQuestion.wordSearchGrid}
              wordList={currentQuestion.wordSearchWordList}
              onComplete={(foundWords) => handleSubmitAnswer(foundWords)}
            />
          </div>
        </div>
      </>
    );
  }

  // Crossword
  if (currentQuestion.questionType === 'crossword' && currentQuestion.crosswordGrid && currentQuestion.crosswordClues) {
    return (
      <>
        <div className="min-h-screen bg-game-blue relative">
          {/* Elf Mascot - Bottom Left */}
          <div className="elf-mascot">
            <ElfieAnimation
              {...getCharacterProps()}
              animationType={animationType}
              loop={true}
              size={120}
              className="drop-shadow-2xl"
            />
            <CharacterShadow size="md" className="absolute -bottom-2 left-1/2 -translate-x-1/2" />
          </div>

          {/* Question Badge - Top Right */}
          <div className="absolute top-4 right-4 z-20">
            <div className="badge-fact" data-testid="badge-question-number">
              Q{currentQuestionNumber}
            </div>
          </div>

          {/* Back Button - Top Left */}
          <button
            className="absolute top-4 left-4 z-20 btn-icon-circle"
            onClick={() => setLocation('/globe')}
            data-testid="button-back-to-globe"
          >
            <ArrowLeft className="w-6 h-6 text-black" />
          </button>

          <div className="max-w-4xl mx-auto p-4 md:p-8">
            {/* Progress Section */}
            <div className="card-3d p-6 mb-6 animate-in fade-in-50 duration-300">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <h3 className="font-display font-bold text-lg" data-testid="text-destination-name">
                  {destination.name}
                </h3>
                <Badge data-testid="badge-progress-text">
                  {questionsCompleted} of 10 Complete
                </Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Question {currentQuestionNumber} of 10</span>
                  <span>{Math.round(progressPercentage)}%</span>
                </div>
                <Progress value={progressPercentage} className="h-3" data-testid="progress-bar" />
              </div>
            </div>

            <CrosswordPanel
              grid={currentQuestion.crosswordGrid}
              clues={currentQuestion.crosswordClues}
              onComplete={(answers) => handleSubmitAnswer(answers)}
            />
          </div>
        </div>
      </>
    );
  }

  // Hangman
  if (currentQuestion.questionType === 'hangman' && currentQuestion.hangmanWord) {
    return (
      <>
        <div className="min-h-screen bg-game-blue relative">
          {/* Elf Mascot - Bottom Left */}
          <div className="elf-mascot">
            <ElfieAnimation
              {...getCharacterProps()}
              animationType={animationType}
              loop={true}
              size={120}
              className="drop-shadow-2xl"
            />
            <CharacterShadow size="md" className="absolute -bottom-2 left-1/2 -translate-x-1/2" />
          </div>

          {/* Question Badge - Top Right */}
          <div className="absolute top-4 right-4 z-20">
            <div className="badge-fact" data-testid="badge-question-number">
              Q{currentQuestionNumber}
            </div>
          </div>

          {/* Back Button - Top Left */}
          <button
            className="absolute top-4 left-4 z-20 btn-icon-circle"
            onClick={() => setLocation('/globe')}
            data-testid="button-back-to-globe"
          >
            <ArrowLeft className="w-6 h-6 text-black" />
          </button>

          <div className="max-w-4xl mx-auto p-4 md:p-8">
            {/* Progress Section */}
            <div className="card-3d p-6 mb-6 animate-in fade-in-50 duration-300">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <h3 className="font-display font-bold text-lg" data-testid="text-destination-name">
                  {destination.name}
                </h3>
                <Badge data-testid="badge-progress-text">
                  {questionsCompleted} of 10 Complete
                </Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Question {currentQuestionNumber} of 10</span>
                  <span>{Math.round(progressPercentage)}%</span>
                </div>
                <Progress value={progressPercentage} className="h-3" data-testid="progress-bar" />
              </div>
            </div>

            <HangmanPanel
              word={currentQuestion.hangmanWord}
              hint={currentQuestion.hangmanHint}
              onComplete={(guessedWord, attempts) => handleSubmitAnswer(`${guessedWord}|${attempts}`)}
            />
          </div>
        </div>
      </>
    );
  }

  // Boggle
  if (currentQuestion.questionType === 'boggle' && currentQuestion.boggleBoard && currentQuestion.boggleValidWords) {
    return (
      <>
        <div className="min-h-screen bg-game-blue relative">
          {/* Elf Mascot - Bottom Left */}
          <div className="elf-mascot">
            <ElfieAnimation
              {...getCharacterProps()}
              animationType={animationType}
              loop={true}
              size={120}
              className="drop-shadow-2xl"
            />
            <CharacterShadow size="md" className="absolute -bottom-2 left-1/2 -translate-x-1/2" />
          </div>

          {/* Question Badge - Top Right */}
          <div className="absolute top-4 right-4 z-20">
            <div className="badge-fact" data-testid="badge-question-number">
              Q{currentQuestionNumber}
            </div>
          </div>

          {/* Back Button - Top Left */}
          <button
            className="absolute top-4 left-4 z-20 btn-icon-circle"
            onClick={() => setLocation('/globe')}
            data-testid="button-back-to-globe"
          >
            <ArrowLeft className="w-6 h-6 text-black" />
          </button>

          <div className="max-w-4xl mx-auto p-4 md:p-8">
            {/* Progress Section */}
            <div className="card-3d p-6 mb-6 animate-in fade-in-50 duration-300">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <h3 className="font-display font-bold text-lg" data-testid="text-destination-name">
                  {destination.name}
                </h3>
                <Badge data-testid="badge-progress-text">
                  {questionsCompleted} of 10 Complete
                </Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Question {currentQuestionNumber} of 10</span>
                  <span>{Math.round(progressPercentage)}%</span>
                </div>
                <Progress value={progressPercentage} className="h-3" data-testid="progress-bar" />
              </div>
            </div>

            <BogglePanel
              board={currentQuestion.boggleBoard}
              validWords={currentQuestion.boggleValidWords}
              onComplete={(foundWords) => handleSubmitAnswer(foundWords)}
            />
          </div>
        </div>
      </>
    );
  }

  // Typing Adventure
  if (currentQuestion.questionType === 'typing_adventure' && currentQuestion.typingPrompt && currentQuestion.typingTargetWords) {
    return (
      <>
        <div className="min-h-screen bg-game-blue relative">
          {/* Elf Mascot - Bottom Left */}
          <div className="elf-mascot">
            <ElfieAnimation
              {...getCharacterProps()}
              animationType={animationType}
              loop={true}
              size={120}
              className="drop-shadow-2xl"
            />
            <CharacterShadow size="md" className="absolute -bottom-2 left-1/2 -translate-x-1/2" />
          </div>

          {/* Question Badge - Top Right */}
          <div className="absolute top-4 right-4 z-20">
            <div className="badge-fact" data-testid="badge-question-number">
              Q{currentQuestionNumber}
            </div>
          </div>

          {/* Back Button - Top Left */}
          <button
            className="absolute top-4 left-4 z-20 btn-icon-circle"
            onClick={() => setLocation('/globe')}
            data-testid="button-back-to-globe"
          >
            <ArrowLeft className="w-6 h-6 text-black" />
          </button>

          <div className="max-w-4xl mx-auto p-4 md:p-8">
            {/* Progress Section */}
            <div className="card-3d p-6 mb-6 animate-in fade-in-50 duration-300">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <h3 className="font-display font-bold text-lg" data-testid="text-destination-name">
                  {destination.name}
                </h3>
                <Badge data-testid="badge-progress-text">
                  {questionsCompleted} of 10 Complete
                </Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Question {currentQuestionNumber} of 10</span>
                  <span>{Math.round(progressPercentage)}%</span>
                </div>
                <Progress value={progressPercentage} className="h-3" data-testid="progress-bar" />
              </div>
            </div>

            <TypingAdventurePanel
              prompt={currentQuestion.typingPrompt}
              targetWords={currentQuestion.typingTargetWords}
              onComplete={(accuracy, wpm) => handleSubmitAnswer('COMPLETE')}
            />
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-game-blue relative">
        {/* Elf Mascot - Bottom Left */}
        <div className="elf-mascot">
          <ElfieAnimation
            {...getCharacterProps()}
            animationType={animationType}
            loop={true}
            size={120}
            className="drop-shadow-2xl"
          />
          <CharacterShadow size="md" className="absolute -bottom-2 left-1/2 -translate-x-1/2" />
        </div>

        {/* Question Badge - Top Right */}
        <div className="absolute top-4 right-4 z-20">
          <div className="badge-fact" data-testid="badge-question-number">
            Q{currentQuestionNumber}
          </div>
        </div>

        {/* Back Button - Top Left */}
        <button
          className="absolute top-4 left-4 z-20 btn-icon-circle"
          onClick={() => setLocation('/globe')}
          data-testid="button-back-to-globe"
        >
          <ArrowLeft className="w-6 h-6 text-black" />
        </button>

        <div className="max-w-4xl mx-auto p-4 md:p-8">
          {/* Progress Section */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="card-3d p-6 mb-6"
          >
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <h3 className="font-display font-bold text-lg" data-testid="text-destination-name">
                {destination.name}
              </h3>
              <Badge data-testid="badge-progress-text">
                {questionsCompleted} of 10 Complete
              </Badge>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Question {currentQuestionNumber} of 10</span>
                <span>{Math.round(progressPercentage)}%</span>
              </div>
              <AnimatedProgress value={progressPercentage} className="h-3" data-testid="progress-bar" />
            </div>
          </motion.div>

          {/* Video Question Card */}
          {currentQuestion.questionType === 'video' && (
            <div className="card-mobile overflow-hidden max-w-md mx-auto">
              {/* Video Thumbnail/Placeholder */}
              <div className="w-full aspect-video bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center relative">
                <div className="absolute inset-0 bg-black/20" />
                <div className="relative z-10 text-center text-white">
                  <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-4">
                    <Play className="w-10 h-10 ml-1" />
                  </div>
                  <p className="text-sm font-semibold">
                    {currentQuestion.videoType === 'intro' ? '🎬 Introduction Video' : '🎉 Celebration Video'}
                  </p>
                </div>
              </div>

              {/* Video Script Content */}
              <div className="bg-card-cyan p-8 space-y-6">
                <div className="space-y-4">
                  <Badge className="text-lg px-4 py-2 bg-purple-500 text-white" data-testid="badge-video-type">
                    {currentQuestion.videoType === 'intro' ? 'Welcome!' : 'Congratulations!'}
                  </Badge>
                  
                  <div className="bg-white/50 rounded-2xl p-6 space-y-3">
                    <h2 className="text-lg font-bold text-black" data-testid="text-video-title">
                      {currentQuestion.questionText}
                    </h2>
                    <div className="text-gray-700 leading-relaxed whitespace-pre-line" data-testid="text-video-script">
                      {currentQuestion.videoScript}
                    </div>
                  </div>

                  {/* Fun Facts for Outro Video */}
                  {currentQuestion.videoType === 'outro' && destination.funFacts && destination.funFacts.length > 0 && (
                    <div className="bg-blue-50 rounded-2xl p-6 space-y-3">
                      <h3 className="font-bold text-blue-900 flex items-center gap-2">
                        <Sparkles className="w-5 h-5" />
                        Fun Facts About {destination.name}!
                      </h3>
                      <ul className="space-y-2 text-sm text-gray-700">
                        {destination.funFacts.map((fact, index) => (
                          <li key={index} className="flex gap-2">
                            <span className="text-blue-500">•</span>
                            <span>{fact}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Continue Button */}
                <button
                  onClick={() => handleSubmitAnswer()}
                  disabled={submitAnswerMutation.isPending}
                  className="btn-double-gradient w-full"
                  data-testid="button-continue-video"
                >
                  <span className="btn-double-gradient-inner">
                    {submitAnswerMutation.isPending ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                        Loading...
                      </span>
                    ) : (
                      currentQuestion.videoType === 'outro' ? 'Complete Quest!' : 'Continue'
                    )}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* Regular Question Card */}
          {currentQuestion.questionType !== 'video' && (
            <motion.div 
              key={currentQuestion.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="card-mobile overflow-hidden max-w-md mx-auto">
              {/* Image Section (if media exists) */}
              {currentQuestion.mediaPath && (
                <div className="w-full aspect-[4/3]">
                  <img 
                    src={currentQuestion.mediaPath} 
                    alt="Question media" 
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Light Cyan Section with Question */}
              <div className="bg-card-cyan p-8 space-y-6">
                {/* Topic Badge */}
                {currentQuestion.topic && (
                  <div className="flex justify-center">
                    <Badge className="text-sm px-3 py-1" data-testid="badge-topic">
                      {currentQuestion.topic.replace(/_/g, ' ').toUpperCase()}
                    </Badge>
                  </div>
                )}

                {/* Question Text */}
                <h2 className="text-lg font-bold text-black text-center leading-relaxed" data-testid="text-question">
                  {currentQuestion.questionText}
                </h2>

                {/* Answer Options - Different UI based on question type */}
                <div className="max-w-2xl mx-auto">
                  {/* 1. Fill in the Blank - Text Input */}
                  {currentQuestion.questionType === 'fill_in_blank' && (
                    <div className="space-y-4">
                      <Input
                        type="text"
                        value={textAnswer}
                        onChange={(e) => setTextAnswer(e.target.value)}
                        placeholder="Type your answer here..."
                        className="text-lg h-14 text-center"
                        data-testid="input-fill-in-blank"
                        disabled={submitAnswerMutation.isPending}
                      />
                    </div>
                  )}

                  {/* 2. True/False - Two Large Buttons */}
                  {currentQuestion.questionType === 'true_false' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <button
                        onClick={() => handleAnswerSelect('true')}
                        disabled={submitAnswerMutation.isPending}
                        className={`p-8 rounded-2xl transition-all text-xl font-bold ${
                          selectedAnswer === 'true'
                            ? 'bg-green-500 text-white shadow-elevated scale-105'
                            : 'bg-gray-50 hover:bg-gray-100 text-gray-900'
                        } ${submitAnswerMutation.isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
                        data-testid="button-true"
                      >
                        <div className="flex flex-col items-center gap-3">
                          <Check className="w-12 h-12" />
                          <span>TRUE</span>
                        </div>
                      </button>
                      <button
                        onClick={() => handleAnswerSelect('false')}
                        disabled={submitAnswerMutation.isPending}
                        className={`p-8 rounded-2xl transition-all text-xl font-bold ${
                          selectedAnswer === 'false'
                            ? 'bg-red-500 text-white shadow-elevated scale-105'
                            : 'bg-gray-50 hover:bg-gray-100 text-gray-900'
                        } ${submitAnswerMutation.isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
                        data-testid="button-false"
                      >
                        <div className="flex flex-col items-center gap-3">
                          <X className="w-12 h-12" />
                          <span>FALSE</span>
                        </div>
                      </button>
                    </div>
                  )}

                  {/* 3. Word Scramble - Show scrambled letters + Text Input */}
                  {currentQuestion.questionType === 'word_scramble' && (
                    <div className="space-y-6">
                      <div className="bg-blue-50 p-6 rounded-2xl">
                        <p className="text-sm text-gray-600 mb-2 text-center">Unscramble these letters:</p>
                        <p className="text-3xl font-bold text-center tracking-wider text-blue-700" data-testid="text-scrambled-word">
                          {currentQuestion.options?.[0] || currentQuestion.correctAnswer.split('').sort(() => Math.random() - 0.5).join('')}
                        </p>
                      </div>
                      <Input
                        type="text"
                        value={textAnswer}
                        onChange={(e) => setTextAnswer(e.target.value)}
                        placeholder="Type the unscrambled word..."
                        className="text-lg h-14 text-center"
                        data-testid="input-word-scramble"
                        disabled={submitAnswerMutation.isPending}
                      />
                    </div>
                  )}

                  {/* 3b. Cryptogram - Show letters in pill badges + Text Input */}
                  {currentQuestion.questionType === 'cryptogram' && (
                    <div className="space-y-6">
                      <div className="bg-purple-50 p-6 rounded-2xl">
                        <p className="text-sm text-gray-600 mb-4 text-center">Unscramble these letters:</p>
                        <div className="flex flex-wrap gap-2 justify-center">
                          {(currentQuestion.options?.[0] || '').split(',').map((letter, index) => (
                            <Badge key={index} className="text-lg px-4 py-2 bg-purple-500 text-white font-bold">
                              {letter.trim()}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <Input
                        type="text"
                        value={textAnswer}
                        onChange={(e) => setTextAnswer(e.target.value)}
                        placeholder="Type your answer..."
                        className="text-lg h-14 text-center"
                        data-testid="input-cryptogram"
                        disabled={submitAnswerMutation.isPending}
                      />
                    </div>
                  )}

                  {/* 4. Matching - Click to Match Pairs */}
                  {currentQuestion.questionType === 'matching' && currentQuestion.matchingPairs && (
                    <div className="space-y-4">
                      <p className="text-sm text-gray-600 text-center mb-4">Click items to match them together</p>
                      <div className="grid grid-cols-2 gap-6">
                        {/* Left Column */}
                        <div className="space-y-3">
                          <p className="text-xs font-semibold text-gray-500 text-center mb-2">Match From</p>
                          {currentQuestion.matchingPairs.map((pair, index) => {
                            const isMatched = matchedPairs.some(mp => mp.left === pair.left);
                            const isSelected = selectedLeftItem === pair.left;
                            return (
                              <button
                                key={index}
                                onClick={() => {
                                  if (isMatched) return;
                                  setSelectedLeftItem(isSelected ? null : pair.left);
                                }}
                                disabled={isMatched || submitAnswerMutation.isPending}
                                className={`w-full p-4 rounded-xl text-left transition-all ${
                                  isMatched 
                                    ? 'bg-green-100 text-green-700 opacity-60 cursor-not-allowed'
                                    : isSelected
                                    ? 'bg-blue-500 text-white shadow-elevated scale-105'
                                    : 'bg-gray-50 hover:bg-gray-100 text-gray-900'
                                }`}
                                data-testid={`button-match-left-${index}`}
                              >
                                {pair.left}
                              </button>
                            );
                          })}
                        </div>

                        {/* Right Column */}
                        <div className="space-y-3">
                          <p className="text-xs font-semibold text-gray-500 text-center mb-2">Match To</p>
                          {currentQuestion.matchingPairs.map((pair, index) => {
                            const isMatched = matchedPairs.some(mp => mp.right === pair.right);
                            return (
                              <button
                                key={index}
                                onClick={() => {
                                  if (!selectedLeftItem || isMatched) return;
                                  setMatchedPairs([...matchedPairs, { left: selectedLeftItem, right: pair.right }]);
                                  setSelectedLeftItem(null);
                                }}
                                disabled={isMatched || !selectedLeftItem || submitAnswerMutation.isPending}
                                className={`w-full p-4 rounded-xl text-left transition-all ${
                                  isMatched
                                    ? 'bg-green-100 text-green-700 opacity-60 cursor-not-allowed'
                                    : !selectedLeftItem
                                    ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                                    : 'bg-gray-50 hover:bg-gray-100 text-gray-900'
                                }`}
                                data-testid={`button-match-right-${index}`}
                              >
                                {pair.right}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Reset Button */}
                      {matchedPairs.length > 0 && (
                        <button
                          onClick={() => {
                            setMatchedPairs([]);
                            setSelectedLeftItem(null);
                          }}
                          className="text-sm text-blue-600 hover:text-blue-700 mx-auto block"
                          data-testid="button-reset-matches"
                        >
                          Reset Matches
                        </button>
                      )}
                    </div>
                  )}

                  {/* 5. Ordering - Drag to Reorder (simplified click-to-move) */}
                  {currentQuestion.questionType === 'ordering' && (
                    <div className="space-y-4">
                      <p className="text-sm text-gray-600 text-center mb-4">Click the arrows to arrange in correct order</p>
                      <div className="space-y-3">
                        {orderedItems.map((item, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <span className="text-sm font-bold text-gray-500 w-6">{index + 1}.</span>
                            <div className="flex-1 p-4 bg-gray-50 rounded-xl">
                              {item}
                            </div>
                            <div className="flex flex-col gap-1">
                              <button
                                onClick={() => {
                                  if (index === 0) return;
                                  const newItems = [...orderedItems];
                                  [newItems[index], newItems[index - 1]] = [newItems[index - 1], newItems[index]];
                                  setOrderedItems(newItems);
                                }}
                                disabled={index === 0 || submitAnswerMutation.isPending}
                                className="p-1 rounded bg-blue-500 text-white disabled:opacity-30 disabled:cursor-not-allowed"
                                data-testid={`button-move-up-${index}`}
                              >
                                <ArrowUpDown className="w-4 h-4 rotate-180" />
                              </button>
                              <button
                                onClick={() => {
                                  if (index === orderedItems.length - 1) return;
                                  const newItems = [...orderedItems];
                                  [newItems[index], newItems[index + 1]] = [newItems[index + 1], newItems[index]];
                                  setOrderedItems(newItems);
                                }}
                                disabled={index === orderedItems.length - 1 || submitAnswerMutation.isPending}
                                className="p-1 rounded bg-blue-500 text-white disabled:opacity-30 disabled:cursor-not-allowed"
                                data-testid={`button-move-down-${index}`}
                              >
                                <ArrowUpDown className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                      <button
                        onClick={() => {
                          if (currentQuestion.orderItems) {
                            setOrderedItems([...currentQuestion.orderItems].sort(() => Math.random() - 0.5));
                          }
                        }}
                        className="text-sm text-blue-600 hover:text-blue-700 mx-auto block flex items-center gap-2"
                        data-testid="button-shuffle-items"
                      >
                        <Shuffle className="w-4 h-4" />
                        Shuffle
                      </button>
                    </div>
                  )}

                  {/* 6. Multiple Choice / Flag Recognition - Grid of Options */}
                  {(currentQuestion.questionType === 'multiple_choice' || currentQuestion.questionType === 'flag_recognition') && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {currentQuestion.options?.map((option, index) => {
                        const countryCode = getCountryCodeFromFlag(option);
                        const isFlag = currentQuestion.questionType === 'flag_recognition' || countryCode;
                        
                        return (
                          <button
                            key={index}
                            onClick={() => handleAnswerSelect(option)}
                            disabled={submitAnswerMutation.isPending}
                            className={`p-6 rounded-2xl transition-all ${
                              selectedAnswer === option
                                ? 'bg-blue-500 text-white shadow-elevated scale-105'
                                : 'bg-gray-50 hover:bg-gray-100 text-gray-900'
                            } ${submitAnswerMutation.isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
                            data-testid={`button-option-${index}`}
                          >
                            {isFlag && countryCode ? (
                              <div className="flex flex-col items-center gap-3">
                                <img 
                                  src={getFlagUrl(countryCode)} 
                                  alt={`Flag ${index + 1}`}
                                  className="w-20 h-14 object-cover rounded shadow-md"
                                />
                                {option.length > 3 && <span className="text-sm">{option}</span>}
                              </div>
                            ) : (
                              <span className="font-semibold">{option}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Hint Button */}
                {currentQuestion.hintText && (
                  <div className="flex justify-center">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button 
                          onClick={handleHintClick}
                          className="text-yellow-600 hover:text-yellow-700 flex items-center gap-2" 
                          data-testid="button-hint"
                        >
                          <Lightbulb className="w-5 h-5" />
                          <span className="text-sm font-semibold">Need a hint?</span>
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs" data-testid="tooltip-hint">
                        <p>{currentQuestion.hintText}</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  onClick={() => handleSubmitAnswer()}
                  disabled={submitAnswerMutation.isPending || (
                    !selectedAnswer && 
                    !textAnswer && 
                    matchedPairs.length !== (currentQuestion.matchingPairs?.length || 0) &&
                    orderedItems.length === 0
                  )}
                  className="btn-double-gradient w-full disabled:opacity-50 disabled:cursor-not-allowed"
                  data-testid="button-submit"
                >
                  <span className="btn-double-gradient-inner flex items-center justify-center gap-2">
                    {submitAnswerMutation.isPending ? (
                      <>
                        <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                        <span>Checking...</span>
                      </>
                    ) : (
                      <>
                        <span>SUBMIT ANSWER</span>
                        {currentQuestionNumber < 10 && (
                          <span className="text-sm opacity-90">({10 - currentQuestionNumber} left)</span>
                        )}
                      </>
                    )}
                  </span>
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Quest Completion Modal */}
      <Dialog open={showCompletionModal} onOpenChange={setShowCompletionModal}>
        <DialogContent className="sm:max-w-md" data-testid="modal-quest-complete">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display text-center">
              🎉 Quest Complete! 🎉
            </DialogTitle>
            <DialogDescription className="text-center space-y-4 pt-4">
              <p className="text-lg">
                Amazing work! You've completed all 10 questions about <strong>{destination?.name}</strong>!
              </p>
              {destination?.funFacts && destination.funFacts.length > 0 && (
                <div className="bg-blue-50 rounded-lg p-4 text-left">
                  <p className="font-semibold text-blue-900 mb-2">You learned:</p>
                  <ul className="space-y-1 text-sm text-gray-700">
                    {destination.funFacts.slice(0, 3).map((fact, index) => (
                      <li key={index} className="flex gap-2">
                        <span className="text-blue-500">✓</span>
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="text-sm text-gray-600">
                Check your wardrobe for your new outfit from {destination?.name}!
              </p>
            </DialogDescription>
          </DialogHeader>
          <button
            onClick={() => {
              setShowCompletionModal(false);
              setLocation('/globe');
            }}
            className="btn-pill-primary w-full"
            data-testid="button-back-to-globe-complete"
          >
            BACK TO GLOBE
          </button>
        </DialogContent>
      </Dialog>
    </>
  );
}
