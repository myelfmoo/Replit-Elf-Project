import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useLocation, useParams } from "wouter";
import { ArrowLeft, CheckCircle2, XCircle, Lightbulb, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Quest() {
  const params = useParams();
  const destinationId = params.id;
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [currentStep, setCurrentStep] = useState(1);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);

  // Mock quest data (will come from backend)
  const quest = {
    destinationId,
    destinationName: 'Dubai, UAE',
    flag: '🇦🇪',
    totalSteps: 10,
    questions: [
      {
        id: '1',
        step: 1,
        type: 'multiple_choice',
        questionText: 'What famous building is known as the "sail hotel"?',
        mediaPath: null,
        options: ['Burj Al Arab', 'Burj Khalifa', 'Emirates Towers', 'Dubai Frame'],
        correctAnswer: 'Burj Al Arab',
        hint: 'It looks like a giant sail on the water!',
      },
      {
        id: '2',
        step: 2,
        type: 'math',
        questionText: 'If your elf sees 3 camels in the morning and 5 more in the afternoon, how many camels in total? 🐪',
        mediaPath: null,
        options: ['6', '7', '8', '9'],
        correctAnswer: '8',
        hint: 'Add them together!',
      },
    ],
  };

  const currentQuestion = quest.questions.find(q => q.step === currentStep);

  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswer(answer);
  };

  const handleSubmitAnswer = () => {
    if (!selectedAnswer || !currentQuestion) return;

    setAttempts(attempts + 1);

    if (selectedAnswer === currentQuestion.correctAnswer) {
      toast({
        title: "Correct! 🎉",
        description: "Great job! Moving to the next question...",
        variant: "default",
      });

      setTimeout(() => {
        if (currentStep < quest.totalSteps) {
          setCurrentStep(currentStep + 1);
          setSelectedAnswer(null);
        } else {
          // Quest completed
          setLocation('/quest-complete/' + destinationId);
        }
      }, 1000);
    } else {
      toast({
        title: "Oops! Try again 🤔",
        description: currentQuestion.hint,
        variant: "destructive",
      });
      setSelectedAnswer(null);
    }
  };

  if (!currentQuestion) {
    return <div>Loading...</div>;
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
              <span className="text-2xl">{quest.flag}</span>
              <h1 className="font-display font-semibold">{quest.destinationName}</h1>
            </div>
            <div className="w-20" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Progress</span>
              <Badge variant="outline">
                Step {currentStep} of {quest.totalSteps}
              </Badge>
            </div>
            <Progress value={(currentStep / quest.totalSteps) * 100} className="h-2" />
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
                {currentQuestion.type === 'multiple_choice' ? '🤔 Multiple Choice' : 
                 currentQuestion.type === 'math' ? '🔢 Math' : 'Question'}
              </Badge>
              {attempts > 0 && (
                <Badge variant="outline" className="text-xs">
                  Attempts: {attempts}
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
                  className={`p-6 border-2 rounded-lg transition-all text-left ${
                    selectedAnswer === option
                      ? 'border-primary bg-primary/10 shadow-lg scale-105'
                      : 'border-border hover-elevate'
                  }`}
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
                  <p className="text-sm text-muted-foreground">{currentQuestion.hint}</p>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-center pt-4">
              <Button 
                size="lg"
                onClick={handleSubmitAnswer}
                disabled={!selectedAnswer}
                className="px-8 h-14 text-lg font-display font-semibold"
                data-testid="button-submit-answer"
              >
                {currentStep === quest.totalSteps ? 'Complete Quest' : 'Next Question'}
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
