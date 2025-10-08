import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useLocation, useParams } from "wouter";
import { ArrowLeft, Lightbulb, ArrowRight } from "lucide-react";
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

  // Fetch destination info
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

  // Fetch questions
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

  // Fetch current progress
  const { data: progress, refetch: refetchProgress } = useQuery<ProgressData>({
    queryKey: ["/api/progress", destinationId],
    queryFn: async () => {
      const res = await fetch(`/api/progress/${destinationId}`, {
        credentials: "include",
      });
      // 404 means no progress yet, which is valid
      if (res.status === 404) {
        return null;
      }
      if (!res.ok) throw new Error("Failed to fetch progress");
      return res.json();
    },
    enabled: !!destinationId,
  });

  // Submit answer mutation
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

        // Refetch progress
        refetchProgress();
        
        // Reset selected answer
        setSelectedAnswer(null);

        // If quest completed, redirect to completion page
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
        
        // Refetch progress to update attempts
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

  const currentStep = (progress?.currentStep || 0) + 1; // Backend is 0-indexed, UI is 1-indexed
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

  if (questionsLoading || !destination) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading quest...</p>
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">No questions available</p>
          <Button onClick={() => setLocation('/globe')}>Back to Globe</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header with Progress */}
      <header className="border-b bg-card/50 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setLocation('/globe')}
              data-testid="button-back-to-globe"
            >
              <ArrowLeft className="mr-2 w-4 h-4" />
              Back
            </Button>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{destination.flag}</span>
              <h1 className="font-display font-semibold">{destination.name}</h1>
            </div>
            <div className="w-20" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Progress</span>
              <Badge variant="outline">
                Step {currentStep} of {totalSteps}
              </Badge>
            </div>
            <Progress value={(currentStep / totalSteps) * 100} className="h-2" />
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-4 md:p-8">
        {/* Question Card */}
        <Card className="border-2 border-primary/30 mb-6 animate-in fade-in-50 duration-500">
          <CardContent className="p-8 md:p-12 space-y-8">
            {/* Question Type Badge */}
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                {currentQuestion.questionType === 'multiple_choice' ? '🤔 Multiple Choice' : 
                 currentQuestion.questionType === 'math' ? '🔢 Math' : 
                 currentQuestion.questionType === 'image_id' ? '🖼️ Image ID' : 'Question'}
              </Badge>
              {progress && progress.attemptsCount > 0 && (
                <Badge variant="outline" className="text-xs">
                  Attempts: {progress.attemptsCount}
                </Badge>
              )}
            </div>

            {/* Question Text */}
            <div className="text-center space-y-4">
              {currentQuestion.mediaPath && (
                <div className="w-full max-w-md mx-auto aspect-video bg-muted rounded-lg mb-4 flex items-center justify-center">
                  <img 
                    src={currentQuestion.mediaPath} 
                    alt="Question media" 
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>
              )}
              <h2 className="text-2xl md:text-3xl font-display font-bold font-character">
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
                  className={`p-6 border-2 rounded-lg transition-all text-left ${
                    selectedAnswer === option
                      ? 'border-primary bg-primary/10 shadow-lg scale-105'
                      : 'border-border hover-elevate'
                  } ${submitAnswerMutation.isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
                  data-testid={`button-answer-${index}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                      selectedAnswer === option
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      {String.fromCharCode(65 + index)}
                    </div>
                    <span className="font-semibold text-lg">{option}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Hint */}
            <div className="bg-chart-2/10 border-l-4 border-chart-2 p-4 rounded-r-lg max-w-2xl mx-auto">
              <div className="flex items-start gap-2">
                <Lightbulb className="w-5 h-5 text-chart-2 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-chart-2">Hint</p>
                  <p className="text-sm text-muted-foreground">{currentQuestion.hintText}</p>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-center pt-4">
              <Button 
                size="lg"
                onClick={handleSubmitAnswer}
                disabled={!selectedAnswer || submitAnswerMutation.isPending}
                className="px-8 h-14 text-lg font-display font-semibold"
                data-testid="button-submit-answer"
              >
                {submitAnswerMutation.isPending ? (
                  "Submitting..."
                ) : (
                  <>
                    {currentStep === totalSteps ? 'Complete Quest' : 'Next Question'}
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
