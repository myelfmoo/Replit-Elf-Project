import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { useLocation, useParams } from "wouter";
import { ArrowLeft, Lightbulb, Lock, CheckCircle2, Target, Award, Sparkles, Shuffle, ArrowUpDown } from "lucide-react";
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

type Question = {
  id: string;
  destinationId: string;
  stepOrder: number;
  questionType: string;
  questionText: string;
  mediaPath: string | null;
  options: string[];
  correctAnswer: string;
  hintText: string;
  round?: 'flag' | 'capital' | 'culture' | 'geography' | 'advanced';
  topic?: string;
  matchingPairs?: { left: string; right: string }[];
  orderItems?: string[];
};

type Destination = {
  id: string;
  name: string;
  flag: string;
  countryCode?: string;
};

type ProgressData = {
  id: string;
  userId: string;
  destinationId: string;
  currentStep: number;
  completed: boolean;
  attemptsCount: number;
  round?: 'flag' | 'capital' | 'culture' | 'geography' | 'advanced';
  roundStatus?: 'locked' | 'in_progress' | 'completed';
  roundsCompleted?: { round: string; completedAt: Date }[];
};

type GlobalRoundStatus = {
  currentGlobalRound: 'flag' | 'capital' | 'culture' | 'geography' | 'advanced';
  lockedRounds: ('flag' | 'capital' | 'culture' | 'geography' | 'advanced')[];
  completedRounds: ('flag' | 'capital' | 'culture' | 'geography' | 'advanced')[];
  unlockedDestinationsCount: number;
};

export default function Quest() {
  const params = useParams();
  const destinationId = params.id;
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showFlagReward, setShowFlagReward] = useState(false);
  const [awardedFlag, setAwardedFlag] = useState<{ countryCode: string; name: string } | null>(null);
  
  // State for text input questions (fill_in_blank, word_scramble)
  const [textAnswer, setTextAnswer] = useState<string>("");
  
  // State for matching questions
  const [selectedLeftItem, setSelectedLeftItem] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<{ left: string; right: string }[]>([]);
  
  // State for ordering questions
  const [orderedItems, setOrderedItems] = useState<string[]>([]);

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

  // Helper function to get question type display info
  const getQuestionTypeInfo = (questionType: string) => {
    const typeMap: Record<string, { icon: string; label: string }> = {
      'flag_recognition': { icon: '🏴', label: 'Flag Recognition' },
      'fill_in_blank': { icon: '✏️', label: 'Fill in the Blank' },
      'true_false': { icon: '✓✗', label: 'True or False' },
      'word_scramble': { icon: '🔤', label: 'Word Scramble' },
      'cryptogram': { icon: '🔐', label: 'Decode the Word' },
      'matching': { icon: '🔗', label: 'Match the Pairs' },
      'match': { icon: '🎯', label: 'Match the Items' },
      'ordering': { icon: '🔢', label: 'Put in Order' },
      'multiple_choice': { icon: '🤔', label: 'Multiple Choice' }
    };
    return typeMap[questionType] || { icon: '❓', label: 'Question' };
  };

  // Helper functions for round information
  const getRoundNumber = (round?: string) => {
    const rounds = ['flag', 'capital', 'culture', 'geography', 'advanced'];
    return round ? rounds.indexOf(round) + 1 : 1;
  };

  const getRoundLabel = (round?: string) => {
    const labels: Record<string, string> = {
      'flag': 'Flag Recognition',
      'capital': 'Capital Cities',
      'culture': 'Cultural Knowledge',
      'geography': 'Geography Facts',
      'advanced': 'Advanced Topics'
    };
    return labels[round || 'flag'] || 'Learning';
  };

  const getRoundDescription = (round?: string) => {
    const descriptions: Record<string, string> = {
      'flag': 'Identify the flag of this country',
      'capital': 'Learn about capital cities',
      'culture': 'Discover cultural facts and traditions',
      'geography': 'Explore geographical features',
      'advanced': 'Challenge yourself with advanced topics'
    };
    return descriptions[round || 'flag'] || 'Answer the question';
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

  // Fetch global round status
  const { data: globalStatus, isLoading: globalStatusLoading } = useQuery<GlobalRoundStatus>({
    queryKey: ["/api/progress/global-status"],
    queryFn: async () => {
      const res = await fetch("/api/progress/global-status", {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch global status");
      return res.json();
    },
  });

  const submitAnswerMutation = useMutation({
    mutationFn: async (data: { destinationId: string; questionId: string; answer: string }) => {
      const res = await apiRequest("POST", "/api/progress/answer", data);
      return res.json();
    },
    onSuccess: (data) => {
      if (data.correct) {
        // Check for round completion
        if (data.roundCompleted) {
          // Show flag reward for Round 1 (flag round) completion
          if (data.completedRound === 'flag' && destination) {
            // Use country code directly from destination (reliable)
            if (destination.countryCode) {
              setAwardedFlag({ countryCode: destination.countryCode, name: destination.name });
              setShowFlagReward(true);
              // Don't navigate or invalidate yet - let the modal handle it
              return; // Exit early to prevent invalidation in onSettled
            } else {
              // Fallback to emoji lookup if country code missing
              const countryCode = getCountryCodeFromFlag(destination.flag);
              if (countryCode) {
                setAwardedFlag({ countryCode, name: destination.name });
                setShowFlagReward(true);
                return; // Exit early to prevent invalidation in onSettled
              } else {
                // Final fallback: show toast instead of modal
                toast({
                  title: `Round ${getRoundNumber(data.completedRound)} Complete! 🎉`,
                  description: `Congratulations! You've learned all about ${destination.name}!`,
                  variant: "default",
                });
              }
            }
          } else {
            toast({
              title: `Round ${getRoundNumber(data.completedRound)} Complete! 🎉`,
              description: data.nextRound 
                ? `Great! Moving to ${getRoundLabel(data.nextRound)} round...`
                : "Destination complete! Congratulations!",
              variant: "default",
            });
          }
        } else {
          toast({
            title: "Correct! ✓",
            description: "Well done! Next question...",
            variant: "default",
          });
        }

        // Navigate to completion page only when ALL rounds complete
        if (data.completed) {
          setTimeout(() => {
            queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
            queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
            setLocation(`/quest-complete/${destinationId}`);
          }, 2000);
        }
      } else {
        toast({
          title: "Try again!",
          description: data.hint || "That's not quite right.",
          variant: "destructive",
        });
      }
    },
    onError: async (error: any) => {
      // Handle locked round error with kid-friendly message
      if (error?.message && error.message.includes("Round locked")) {
        const errorData = await error.response?.json();
        const roundName = getRoundLabel(errorData?.globalRound || globalStatus?.currentGlobalRound);
        toast({
          title: "🔒 Round Locked!",
          description: `Complete ${roundName} on all countries first!`,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Oops!",
          description: error.message || "Something went wrong. Please try again!",
          variant: "destructive",
        });
      }
    },
    onSettled: (data) => {
      // Skip invalidation if showing flag reward modal (handled by modal close)
      if (data?.roundCompleted && data?.completedRound === 'flag' && destination?.countryCode) {
        setSelectedAnswer(null);
        return; // Modal will handle navigation and invalidation
      }
      
      // Always cleanup after mutation completes (success or error)
      queryClient.invalidateQueries({ queryKey: ["/api/progress", destinationId] });
      queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
      // Invalidate questions to fetch newly accessible rounds
      queryClient.invalidateQueries({ queryKey: ["/api/destinations", destinationId, "questions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/progress/global-status"] });
      setSelectedAnswer(null);
    },
  });

  // Get current round - default to 'flag' if no progress exists
  const currentRound = progress?.round || 'flag';
  
  // Get questions for CURRENT ROUND only
  const currentRoundQuestions = questions.filter(q => q.round === currentRound);
  
  // Current step is destination-wide, find the current question
  const currentStep = (progress?.currentStep || 0) + 1;
  const currentQuestion = questions.find(q => q.stepOrder === currentStep);
  
  // Calculate position within current round (for progress display)
  const currentRoundStep = currentRoundQuestions.findIndex(q => q.stepOrder === currentStep) + 1;
  const totalRoundQuestions = currentRoundQuestions.length;
  
  // Total steps across all rounds (for button text)
  const totalSteps = questions.length;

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

  const handleSubmitAnswer = () => {
    if (!currentQuestion || !destinationId) return;

    let answer = selectedAnswer;

    // Handle different question types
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
    } else if (!answer) {
      return;
    }

    submitAnswerMutation.mutate({
      destinationId,
      questionId: currentQuestion.id,
      answer: answer!,
    });
  };

  if (questionsLoading || progressLoading || globalStatusLoading || !destination) {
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

  return (
    <>
      <div className="min-h-screen bg-gradient-sky">
      {/* Header */}
      <header className="bg-white/20 backdrop-blur border-b border-white/30 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <button
              className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-full font-semibold transition-all flex items-center gap-2"
              onClick={() => setLocation('/globe')}
              data-testid="button-back-to-globe"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <div className="flex items-center gap-2">
              <span className="text-3xl">{destination.flag}</span>
              <h1 className="font-display font-bold text-white">{destination.name}</h1>
            </div>
            <div className="w-20" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-white/80 font-semibold">Round Progress</span>
              <Badge className="bg-white/90 text-gray-900 font-bold" data-testid="badge-round-progress">
                Question {currentRoundStep} of {totalRoundQuestions}
              </Badge>
            </div>
            <Progress value={(currentRoundStep / totalRoundQuestions) * 100} className="h-3 bg-white/30" />
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-4 md:p-8">
        {/* Global Challenge Banner */}
        {globalStatus && (
          <div className="card-3d p-4 mb-6 animate-in fade-in-50 duration-200 bg-gradient-to-r from-blue-500 to-purple-500 text-white">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <Target className="w-6 h-6" />
                <div>
                  <p className="text-sm font-semibold opacity-90">Current Global Challenge</p>
                  <h3 className="font-display font-bold text-lg" data-testid="text-global-challenge">
                    {getRoundLabel(globalStatus.currentGlobalRound)}
                  </h3>
                </div>
              </div>
              {globalStatus.unlockedDestinationsCount > 0 && (
                <Badge className="bg-white/20 text-white border-white/30" data-testid="badge-destinations-progress">
                  {globalStatus.unlockedDestinationsCount} {globalStatus.unlockedDestinationsCount === 1 ? 'Country' : 'Countries'} Started
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Round Progress Indicator */}
        <div className="card-3d p-6 mb-6 animate-in fade-in-50 duration-300">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <h3 className="font-display font-bold text-lg">Learning Rounds</h3>
            <Badge data-testid="badge-rounds-completed">
              {globalStatus?.completedRounds?.length || 0} of 5 Completed Globally
            </Badge>
          </div>
          
          <div className="flex gap-3 justify-center flex-wrap">
            {[
              { round: 'flag' as const, label: 'Flag', icon: '🏴' },
              { round: 'capital' as const, label: 'Capital', icon: '🏛️' },
              { round: 'culture' as const, label: 'Culture', icon: '🎨' },
              { round: 'geography' as const, label: 'Geography', icon: '🗺️' },
              { round: 'advanced' as const, label: 'Advanced', icon: '🎓' }
            ].map(({ round, label, icon }) => {
              const isCompleteGlobally = globalStatus?.completedRounds?.includes(round);
              const isCurrentGlobal = globalStatus?.currentGlobalRound === round;
              const isLocked = globalStatus?.lockedRounds?.includes(round);
              const isCompleteOnThisDestination = progress?.roundsCompleted?.some(r => r.round === round);
              
              const roundIndicator = (
                <div
                  key={round}
                  className={`flex flex-col items-center gap-1 p-3 rounded-lg transition-all ${
                    isCompleteGlobally ? 'bg-green-100 ring-2 ring-green-500' : 
                    isCurrentGlobal ? 'bg-blue-100 ring-2 ring-blue-500' : 
                    isLocked ? 'bg-gray-100 opacity-60' :
                    'bg-gray-100'
                  }`}
                  data-testid={`round-indicator-${round}`}
                >
                  <span className="text-2xl">{icon}</span>
                  <span className="text-xs font-semibold">{label}</span>
                  
                  {/* Status indicators */}
                  {isCompleteGlobally && (
                    <div className="flex items-center gap-1" data-testid={`round-complete-${round}`}>
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                      <span className="text-xs text-green-700 font-bold">Complete</span>
                    </div>
                  )}
                  {isCurrentGlobal && !isCompleteGlobally && (
                    <div className="flex items-center gap-1" data-testid={`round-current-${round}`}>
                      <Target className="w-4 h-4 text-blue-600" />
                      <span className="text-xs text-blue-700 font-bold">Current</span>
                    </div>
                  )}
                  {isLocked && (
                    <div className="flex items-center gap-1" data-testid={`round-locked-${round}`}>
                      <Lock className="w-4 h-4 text-gray-500" />
                      <span className="text-xs text-gray-600 font-bold">Locked</span>
                    </div>
                  )}
                  
                  {/* This destination completion */}
                  {isCompleteOnThisDestination && !isCompleteGlobally && (
                    <span className="text-xs text-gray-500">✓ Here</span>
                  )}
                </div>
              );

              // Wrap with tooltip if locked
              if (isLocked) {
                return (
                  <Tooltip key={round}>
                    <TooltipTrigger asChild>
                      {roundIndicator}
                    </TooltipTrigger>
                    <TooltipContent data-testid={`tooltip-locked-${round}`}>
                      <p className="font-semibold">Complete {getRoundLabel(globalStatus?.currentGlobalRound || 'flag')} on all countries first!</p>
                    </TooltipContent>
                  </Tooltip>
                );
              }

              return roundIndicator;
            })}
          </div>
        </div>

        {/* Round Context */}
        {currentQuestion && (
          <div className="mb-4 text-center animate-in fade-in-50 duration-400">
            <Badge className="text-lg px-4 py-2 mb-2" data-testid="badge-round-context">
              Round {getRoundNumber(currentRound)}: {getRoundLabel(currentRound)}
            </Badge>
            <p className="text-sm text-white/80 mt-2" data-testid="text-round-description">
              {getRoundDescription(currentRound)}
            </p>
          </div>
        )}

        {/* Question Card */}
        <div className="card-3d p-8 md:p-12 space-y-8 animate-in fade-in-50 duration-500">
          {/* Question Type Badge */}
          <div className="flex items-center gap-3 flex-wrap">
            <Badge className="text-sm px-4 py-2 bg-blue-100 text-blue-700 font-bold" data-testid="badge-question-type">
              {getQuestionTypeInfo(currentQuestion.questionType).icon} {getQuestionTypeInfo(currentQuestion.questionType).label}
            </Badge>
            {progress && progress.attemptsCount > 0 && (
              <Badge className="text-sm px-4 py-2 bg-yellow-100 text-yellow-700 font-bold">
                Attempts: {progress.attemptsCount}
              </Badge>
            )}
          </div>

          {/* Question Text */}
          <div className="text-center space-y-6">
            {currentQuestion.mediaPath && (
              <div className="w-full max-w-md mx-auto aspect-video bg-gray-100 rounded-3xl overflow-hidden shadow-subtle">
                <img 
                  src={currentQuestion.mediaPath} 
                  alt="Question media" 
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <h2 className="text-2xl md:text-3xl font-character font-bold text-gray-900 leading-relaxed">
              {currentQuestion.questionText}
            </h2>
          </div>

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
                    <span className="text-4xl">✓</span>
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
                    <span className="text-4xl">✗</span>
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
                          className={`w-full p-4 rounded-xl transition-all text-left ${
                            isMatched ? 'bg-green-100 text-green-700 cursor-not-allowed' :
                            isSelected ? 'bg-blue-500 text-white shadow-elevated scale-105' :
                            'bg-gray-50 hover:bg-gray-100 text-gray-900'
                          }`}
                          data-testid={`button-match-left-${index}`}
                        >
                          <span className="font-semibold">{pair.left}</span>
                          {isMatched && <span className="ml-2">✓</span>}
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
                          disabled={!selectedLeftItem || isMatched || submitAnswerMutation.isPending}
                          className={`w-full p-4 rounded-xl transition-all text-left ${
                            isMatched ? 'bg-green-100 text-green-700 cursor-not-allowed' :
                            selectedLeftItem && !isMatched ? 'bg-purple-50 hover:bg-purple-100 text-purple-900' :
                            'bg-gray-100 text-gray-400 cursor-not-allowed'
                          }`}
                          data-testid={`button-match-right-${index}`}
                        >
                          <span className="font-semibold">{pair.right}</span>
                          {isMatched && <span className="ml-2">✓</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
                {matchedPairs.length > 0 && (
                  <button
                    onClick={() => {
                      setMatchedPairs([]);
                      setSelectedLeftItem(null);
                    }}
                    className="btn-pill-white text-sm mt-4 mx-auto block"
                    data-testid="button-reset-matches"
                  >
                    Reset Matches
                  </button>
                )}
              </div>
            )}

            {/* 4b. Match - Click to Match Items */}
            {currentQuestion.questionType === 'match' && currentQuestion.matchingPairs && (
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
                          className={`w-full p-4 rounded-xl transition-all text-left ${
                            isMatched ? 'bg-green-100 text-green-700 cursor-not-allowed' :
                            isSelected ? 'bg-blue-500 text-white shadow-elevated scale-105' :
                            'bg-gray-50 hover:bg-gray-100 text-gray-900'
                          }`}
                          data-testid={`button-match-left-${index}`}
                        >
                          <span className="font-semibold">{pair.left}</span>
                          {isMatched && <span className="ml-2">✓</span>}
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
                          disabled={!selectedLeftItem || isMatched || submitAnswerMutation.isPending}
                          className={`w-full p-4 rounded-xl transition-all text-left ${
                            isMatched ? 'bg-green-100 text-green-700 cursor-not-allowed' :
                            selectedLeftItem && !isMatched ? 'bg-purple-50 hover:bg-purple-100 text-purple-900' :
                            'bg-gray-100 text-gray-400 cursor-not-allowed'
                          }`}
                          data-testid={`button-match-right-${index}`}
                        >
                          <span className="font-semibold">{pair.right}</span>
                          {isMatched && <span className="ml-2">✓</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
                {matchedPairs.length > 0 && (
                  <button
                    onClick={() => {
                      setMatchedPairs([]);
                      setSelectedLeftItem(null);
                    }}
                    className="btn-pill-white text-sm mt-4 mx-auto block"
                    data-testid="button-reset-matches"
                  >
                    Reset Matches
                  </button>
                )}
              </div>
            )}

            {/* 5. Ordering - Numbered Buttons to Reorder */}
            {currentQuestion.questionType === 'ordering' && currentQuestion.orderItems && (
              <div className="space-y-4">
                <p className="text-sm text-gray-600 text-center mb-4">Click items to arrange them in the correct order</p>
                <div className="space-y-3">
                  {orderedItems.map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            if (index === 0) return;
                            const newOrder = [...orderedItems];
                            [newOrder[index], newOrder[index - 1]] = [newOrder[index - 1], newOrder[index]];
                            setOrderedItems(newOrder);
                          }}
                          disabled={index === 0 || submitAnswerMutation.isPending}
                          className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed"
                          data-testid={`button-move-up-${index}`}
                        >
                          <ArrowUpDown className="w-4 h-4 rotate-180" />
                        </button>
                        <button
                          onClick={() => {
                            if (index === orderedItems.length - 1) return;
                            const newOrder = [...orderedItems];
                            [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
                            setOrderedItems(newOrder);
                          }}
                          disabled={index === orderedItems.length - 1 || submitAnswerMutation.isPending}
                          className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed"
                          data-testid={`button-move-down-${index}`}
                        >
                          <ArrowUpDown className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex-1 p-4 rounded-xl bg-blue-50 border-2 border-blue-200">
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-full bg-blue-500 text-white font-bold flex items-center justify-center">
                            {index + 1}
                          </span>
                          <span className="font-semibold text-gray-900" data-testid={`text-order-item-${index}`}>{item}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. Flag Recognition - Flag Images */}
            {currentQuestion.questionType === 'flag_recognition' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentQuestion.options.map((option, index) => {
                  const flagCode = getCountryCodeFromFlag(option);
                  return (
                    <button
                      key={index}
                      onClick={() => handleAnswerSelect(option)}
                      disabled={submitAnswerMutation.isPending}
                      className={`p-6 rounded-2xl transition-all ${
                        selectedAnswer === option
                          ? 'bg-blue-500 text-white shadow-elevated scale-105'
                          : 'bg-gray-50 hover:bg-gray-100'
                      } ${submitAnswerMutation.isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
                      data-testid={`button-answer-${index}`}
                    >
                      <div className="flex items-center justify-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
                          selectedAnswer === option
                            ? 'bg-white text-blue-500'
                            : 'bg-gray-200 text-gray-700'
                        }`}>
                          {String.fromCharCode(65 + index)}
                        </div>
                        {flagCode ? (
                          <div className="w-32 h-20 rounded-lg overflow-hidden border-2 border-gray-300 shadow-sm">
                            <img 
                              src={getFlagUrl(flagCode, 'w160')} 
                              alt={`Flag option ${String.fromCharCode(65 + index)}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <span className="text-4xl" aria-label={`Flag option ${String.fromCharCode(65 + index)}`}>
                            {option}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* 7. Multiple Choice - Regular Text Options */}
            {currentQuestion.questionType === 'multiple_choice' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentQuestion.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(option)}
                    disabled={submitAnswerMutation.isPending}
                    className={`p-6 rounded-2xl transition-all ${
                      selectedAnswer === option
                        ? 'bg-blue-500 text-white shadow-elevated scale-105'
                        : 'bg-gray-50 hover:bg-gray-100'
                    } ${submitAnswerMutation.isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
                    data-testid={`button-answer-${index}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
                        selectedAnswer === option
                          ? 'bg-white text-blue-500'
                          : 'bg-gray-200 text-gray-700'
                      }`}>
                        {String.fromCharCode(65 + index)}
                      </div>
                      <span className={`font-bold text-lg ${selectedAnswer === option ? 'text-white' : 'text-gray-900'}`}>{option}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Hint */}
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 rounded-r-2xl max-w-2xl mx-auto">
            <div className="flex items-start gap-3">
              <Lightbulb className="w-6 h-6 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-bold text-yellow-800 uppercase">Hint</p>
                <p className="text-sm text-gray-700 mt-1">{currentQuestion.hintText}</p>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-center pt-4">
            <button
              className="btn-pill-action text-xl px-16"
              onClick={handleSubmitAnswer}
              disabled={
                submitAnswerMutation.isPending ||
                (currentQuestion.questionType === 'fill_in_blank' && !textAnswer.trim()) ||
                (currentQuestion.questionType === 'word_scramble' && !textAnswer.trim()) ||
                (currentQuestion.questionType === 'cryptogram' && !textAnswer.trim()) ||
                (currentQuestion.questionType === 'matching' && matchedPairs.length !== (currentQuestion.matchingPairs?.length || 0)) ||
                (currentQuestion.questionType === 'match' && matchedPairs.length !== (currentQuestion.matchingPairs?.length || 0)) ||
                (currentQuestion.questionType === 'ordering' && orderedItems.length === 0) ||
                ((currentQuestion.questionType === 'multiple_choice' || currentQuestion.questionType === 'flag_recognition' || currentQuestion.questionType === 'true_false') && !selectedAnswer)
              }
              data-testid="button-submit-answer"
            >
              {submitAnswerMutation.isPending ? "CHECKING..." : currentStep === totalSteps ? 'FINISH QUEST' : 'NEXT QUESTION'}
            </button>
          </div>
        </div>
      </div>
      </div>

      {/* Flag Reward Modal */}
      <Dialog open={showFlagReward} onOpenChange={setShowFlagReward}>
        <DialogContent 
          className="max-w-2xl bg-gradient-ocean border-0 text-white"
          data-testid="dialog-flag-reward"
        >
          <DialogHeader className="text-center space-y-4">
            <div className="flex justify-center mb-4">
              <div className="relative">
                <Award className="w-20 h-20 text-yellow-300 animate-pulse" />
                <Sparkles className="w-8 h-8 text-yellow-200 absolute -top-2 -right-2 animate-bounce" />
                <Sparkles className="w-6 h-6 text-yellow-200 absolute -bottom-1 -left-1 animate-bounce delay-100" />
              </div>
            </div>
            
            <DialogTitle className="text-4xl font-bold gradient-text-gold animate-sparkle">
              FLAG EARNED!
            </DialogTitle>
            
            <DialogDescription className="text-white/90 text-lg">
              You've successfully learned all about {awardedFlag?.name}!
            </DialogDescription>
          </DialogHeader>

          {/* Flag Display - Match Globe Details Style */}
          {awardedFlag && (
            <div className="flex flex-col items-center gap-6 py-8">
              <div className="text-center space-y-5">
                <span className="inline-block animate-in zoom-in-50 duration-500 text-8xl drop-shadow-lg" aria-hidden="true">
                  {(() => {
                    // Get flag emoji from country code
                    const country = Object.values(COUNTRIES_DATA).find(c => c.countryCode === awardedFlag.countryCode);
                    return country?.flag || '🏴';
                  })()}
                </span>
                <div>
                  <h3 className="text-3xl font-bold text-yellow-300 mb-2">
                    {awardedFlag.name}
                  </h3>
                  <p className="text-white/90 text-lg">
                    This flag now marks your achievement on the globe!
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Close Button */}
          <div className="flex justify-center pb-4">
            <button
              onClick={() => {
                setShowFlagReward(false);
                queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
                queryClient.invalidateQueries({ queryKey: ["/api/destinations", destinationId, "questions"] });
                queryClient.invalidateQueries({ queryKey: ["/api/progress/global-status"] });
                setLocation("/globe");
              }}
              className="btn-pill-action text-xl px-12 bg-yellow-400 hover:bg-yellow-500 text-gray-900"
              data-testid="button-continue-globe"
            >
              CONTINUE TO GLOBE
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
