import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useLocation, useParams } from "wouter";
import { ArrowLeft, Lightbulb } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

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
};

type Destination = {
  id: string;
  name: string;
  flag: string;
};

type ProgressData = {
  id: string;
  userId: string;
  destinationId: string;
  currentStep: number;
  completed: boolean;
  attemptsCount: number;
};

export default function Quest() {
  const params = useParams();
  const destinationId = params.id;
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);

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
    onSuccess: (data) => {
      if (data.correct) {
        toast({
          title: "Correct! 🎉",
          description: "Great job! Moving to the next question...",
          variant: "default",
        });

        refetchProgress();
        setSelectedAnswer(null);

        if (data.completed) {
          setTimeout(() => {
            queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
            queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
            setLocation(`/quest-complete/${destinationId}`);
          }, 1500);
        }
      } else {
        toast({
          title: "Oops! Try again 🤔",
          description: data.hint || "That's not quite right. Try again!",
          variant: "destructive",
        });
        
        refetchProgress();
        setSelectedAnswer(null);
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit answer. Please try again.",
        variant: "destructive",
      });
    },
  });

  const currentStep = (progress?.currentStep || 0) + 1;
  const currentQuestion = questions.find(q => q.stepOrder === currentStep);
  const totalSteps = questions.length;

  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswer(answer);
  };

  const handleSubmitAnswer = () => {
    if (!selectedAnswer || !currentQuestion || !destinationId) return;

    submitAnswerMutation.mutate({
      destinationId,
      questionId: currentQuestion.id,
      answer: selectedAnswer,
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

  return (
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
              <span className="text-white/80 font-semibold">Progress</span>
              <Badge className="bg-white/90 text-gray-900 font-bold">
                Step {currentStep} of {totalSteps}
              </Badge>
            </div>
            <Progress value={(currentStep / totalSteps) * 100} className="h-3 bg-white/30" />
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-4 md:p-8">
        {/* Question Card */}
        <div className="card-3d p-8 md:p-12 space-y-8 animate-in fade-in-50 duration-500">
          {/* Question Type Badge */}
          <div className="flex items-center gap-3 flex-wrap">
            <Badge className="text-sm px-4 py-2 bg-blue-100 text-blue-700 font-bold">
              {currentQuestion.questionType === 'multiple_choice' ? '🤔 Multiple Choice' : 
               currentQuestion.questionType === 'math' ? '🔢 Math' : 
               currentQuestion.questionType === 'image_id' ? '🖼️ Image ID' : 'Question'}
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

          {/* Answer Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswerSelect(option)}
                disabled={submitAnswerMutation.isPending}
                className={`p-6 rounded-2xl transition-all text-left ${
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
              disabled={!selectedAnswer || submitAnswerMutation.isPending}
              data-testid="button-submit-answer"
            >
              {submitAnswerMutation.isPending ? "CHECKING..." : currentStep === totalSteps ? 'FINISH QUEST' : 'NEXT QUESTION'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
