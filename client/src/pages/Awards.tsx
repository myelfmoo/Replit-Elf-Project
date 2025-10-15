import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { ArrowLeft, Trophy, Target, Clock, RotateCcw, Star, Award as AwardIcon, Sparkles } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { COUNTRIES_DATA } from "@shared/countries-data";
import type { Destination, UserProgress } from "@shared/schema";

export default function Awards() {
  const params = useParams();
  const destinationId = params.id;
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: destination, isLoading: destLoading } = useQuery<Destination>({
    queryKey: [`/api/destinations/${destinationId}`],
    enabled: !!destinationId,
  });

  const { data: progress, isLoading: progressLoading } = useQuery<UserProgress>({
    queryKey: [`/api/progress/${destinationId}`],
    enabled: !!destinationId,
  });

  const retakeQuestMutation = useMutation({
    mutationFn: async () => {
      if (!destinationId) throw new Error("No destination selected");
      
      // Reset progress for this destination
      const res = await apiRequest("POST", `/api/progress/${destinationId}/reset`, {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
      queryClient.invalidateQueries({ queryKey: [`/api/progress/${destinationId}`] });
      
      toast({
        title: "Quest Reset!",
        description: "Ready to improve your score? Let's go!",
      });
      
      // Navigate to the quest
      setLocation(`/quest/${destinationId}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to reset quest",
        variant: "destructive",
      });
    },
  });

  if (destLoading || progressLoading) {
    return (
      <div className="min-h-screen bg-gradient-sky flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-white font-semibold">Loading your achievements...</p>
        </div>
      </div>
    );
  }

  if (!destination || !progress) {
    return (
      <div className="min-h-screen bg-gradient-sky flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-white font-semibold">Quest not found</p>
          <button
            onClick={() => setLocation('/globe')}
            className="btn-pill-action"
            data-testid="button-back-to-globe"
          >
            Back to Globe
          </button>
        </div>
      </div>
    );
  }

  // Get country data for flag
  const countryData = Object.values(COUNTRIES_DATA).find(c => 
    destination.name.toLowerCase().includes(c.name.toLowerCase())
  );

  // NEW: Calculate statistics using 10-question system
  const totalQuestions = 10; // Each destination has 10 questions in the new system
  const questionsCompleted = Array.isArray(progress.questionsCompleted) ? progress.questionsCompleted.length : 0;
  const attemptsCount = progress.attemptsCount;
  const accuracy = attemptsCount > 0 ? Math.round((questionsCompleted / attemptsCount) * 100) : 0;
  
  // Score calculation (out of 100) - based on questions completed out of 10
  const scorePercentage = Math.round((questionsCompleted / totalQuestions) * 100);
  
  // Performance rating based on questions completed (10/10 = 5 stars, 8-9/10 = 4 stars, etc.)
  let performanceRating = '';
  let ratingColor = '';
  let ratingStars = 0;
  
  if (questionsCompleted === 10) {
    performanceRating = 'PERFECT SCORE!';
    ratingColor = 'text-yellow-500';
    ratingStars = 5;
  } else if (questionsCompleted >= 8) {
    performanceRating = 'EXCELLENT!';
    ratingColor = 'text-green-500';
    ratingStars = 4;
  } else if (questionsCompleted >= 6) {
    performanceRating = 'GREAT JOB!';
    ratingColor = 'text-blue-500';
    ratingStars = 3;
  } else if (questionsCompleted >= 4) {
    performanceRating = 'GOOD EFFORT!';
    ratingColor = 'text-purple-500';
    ratingStars = 2;
  } else {
    performanceRating = 'KEEP TRYING!';
    ratingColor = 'text-gray-500';
    ratingStars = 1;
  }

  return (
    <div className="min-h-screen bg-gradient-sky">
      {/* Header */}
      <header className="bg-white/20 backdrop-blur border-b border-white/30 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-full font-semibold transition-all flex items-center gap-2"
            onClick={() => setLocation('/globe')}
            data-testid="button-back-to-globe"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Globe
          </button>
          <h1 className="font-display font-extrabold text-xl text-white">QUEST RESULTS</h1>
          <div className="w-32" />
        </div>
      </header>

      <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-8">
        {/* Destination Header */}
        <div className="card-3d p-8 text-center space-y-4">
          <div className="flex justify-center items-center gap-4">
            {destination.countryCode ? (
              <img 
                src={`https://flagcdn.com/w160/${destination.countryCode.toLowerCase()}.png`}
                alt={`${destination.country} flag`}
                className="w-24 h-16 object-cover rounded-lg shadow-lg"
                data-testid="img-destination-flag"
              />
            ) : (
              <span className="text-6xl" aria-hidden="true">{countryData?.flag || ''}</span>
            )}
          </div>
          <h2 className="font-display font-extrabold text-4xl text-gray-900" data-testid="text-destination-name">
            {destination.name}
          </h2>
          <p className="text-xl text-gray-600 font-semibold">{destination.country}</p>
        </div>

        {/* Performance Rating */}
        <div className="card-3d p-8 text-center space-y-6 bg-gradient-to-br from-yellow-50 to-orange-50">
          <div className="flex justify-center gap-2">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-12 h-12 ${
                  i < ratingStars 
                    ? 'text-yellow-500 fill-yellow-500' 
                    : 'text-gray-300'
                }`}
                data-testid={`star-${i + 1}`}
              />
            ))}
          </div>
          <div>
            <p className={`font-display font-extrabold text-5xl ${ratingColor}`} data-testid="text-performance-rating">
              {performanceRating}
            </p>
            <p className="text-2xl text-gray-600 font-semibold mt-2">
              Score: <span className="text-4xl font-display font-extrabold text-gray-900" data-testid="text-score-percentage">{scorePercentage}%</span>
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Accuracy */}
          <div className="card-3d p-6 text-center space-y-3">
            <div className="w-16 h-16 mx-auto bg-blue-100 rounded-full flex items-center justify-center shadow-md">
              <Target className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <p className="text-4xl font-display font-extrabold text-blue-600" data-testid="text-accuracy">{accuracy}%</p>
              <p className="text-sm text-gray-600 font-semibold">Accuracy</p>
              <p className="text-xs text-gray-500 mt-1">{questionsCompleted} correct out of {attemptsCount} attempts</p>
            </div>
          </div>

          {/* Questions Completed */}
          <div className="card-3d p-6 text-center space-y-3">
            <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center shadow-md">
              <Trophy className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <p className="text-4xl font-display font-extrabold text-green-600" data-testid="text-questions-completed">{questionsCompleted} of 10</p>
              <p className="text-sm text-gray-600 font-semibold">Questions Complete</p>
              <p className="text-xs text-gray-500 mt-1">{progress.completed ? 'Quest finished!' : 'Keep going!'}</p>
            </div>
          </div>

          {/* Total Attempts */}
          <div className="card-3d p-6 text-center space-y-3">
            <div className="w-16 h-16 mx-auto bg-purple-100 rounded-full flex items-center justify-center shadow-md">
              <Target className="w-8 h-8 text-purple-600" />
            </div>
            <div>
              <p className="text-4xl font-display font-extrabold text-purple-600" data-testid="text-total-attempts">
                {attemptsCount}
              </p>
              <p className="text-sm text-gray-600 font-semibold">Total Attempts</p>
              <p className="text-xs text-gray-500 mt-1">Questions answered</p>
            </div>
          </div>
        </div>

        {/* Achievement Badge - Quest Completed */}
        {progress.completed && questionsCompleted === 10 && (
          <div className="card-3d p-8 text-center space-y-4 bg-gradient-to-br from-purple-100 to-pink-100">
            <div className="flex justify-center">
              <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-2xl">
                <AwardIcon className="w-12 h-12 text-white" />
              </div>
            </div>
            <div>
              <h3 className="font-display font-extrabold text-3xl text-gray-900">Quest Completed!</h3>
              <p className="text-lg text-gray-600 font-semibold mt-2">
                You've completed all 10 questions for {destination.name}!
              </p>
            </div>
          </div>
        )}

        {/* Outfit Unlock Notification */}
        {progress.completed && destination.unlocksOutfit && (
          <div className="card-3d p-8 text-center space-y-4 bg-gradient-to-br from-yellow-100 to-amber-100">
            <div className="flex justify-center">
              <div className="w-24 h-24 bg-gradient-to-br from-yellow-500 to-amber-500 rounded-full flex items-center justify-center shadow-2xl">
                <Sparkles className="w-12 h-12 text-white" />
              </div>
            </div>
            <div>
              <h3 className="font-display font-extrabold text-3xl text-gray-900">New Outfit Unlocked!</h3>
              <p className="text-lg text-gray-600 font-semibold mt-2">
                You've unlocked a special outfit from {destination.name}!
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Check your inventory to equip it
              </p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-4">
          {/* Retake Quest */}
          <div className="card-3d p-8 text-center space-y-6 bg-gradient-to-br from-orange-100 to-red-100">
            <div className="flex justify-center">
              <Sparkles className="w-16 h-16 text-orange-500" />
            </div>
            <div>
              <h3 className="font-display font-extrabold text-3xl text-gray-900">Want a Better Score?</h3>
              <p className="text-lg text-gray-600 font-semibold mt-2">
                Challenge yourself and try to get a perfect score!
              </p>
            </div>
            <button
              className="btn-pill-action text-xl bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 flex items-center justify-center gap-3 mx-auto"
              onClick={() => retakeQuestMutation.mutate()}
              disabled={retakeQuestMutation.isPending}
              data-testid="button-retake-quest"
            >
              <RotateCcw className="w-6 h-6" />
              {retakeQuestMutation.isPending ? 'Resetting...' : 'Retake Quest'}
            </button>
            <p className="text-sm text-gray-500">
              Note: Your current progress will be reset
            </p>
          </div>

          {/* View Collection */}
          <button
            className="btn-pill-action text-xl w-full max-w-md mx-auto block"
            onClick={() => setLocation('/inventory')}
            data-testid="button-view-collection"
          >
            View My Collection
          </button>
        </div>
      </div>
    </div>
  );
}
