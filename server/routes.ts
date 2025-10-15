import type { Express, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAnonymousAuth, ensureAnonymousUser } from "./anonymousAuth";
import { 
  insertCharacterSchema,
  type AgeGroup,
  type LearningRound,
  type InsertUserProgress,
} from "@shared/schema";
import { z } from "zod";
import { 
  generateRandomQuestion, 
  generateGeographyQuestion,
  generateMathQuestion,
  generateHistoryQuestion,
} from "./question-generator";
import { 
  generateCountryFact, 
  generateSpaceFact, 
  generateHistoryFact,
} from "./api-utils";
import { seedAllQuestions, seedQuestionsForDestination } from "./seed-questions";
import { seedDestinations } from "./seed-destinations";

// Helper function to determine the globally unlocked round
async function getGloballyUnlockedRound(userId: string): Promise<LearningRound> {
  const ROUND_SEQUENCE: LearningRound[] = ['flag', 'capital', 'culture', 'geography', 'advanced'];
  
  // Get all progress records for this user
  const allProgress = await storage.getUserProgress(userId);
  
  // If no progress, start with first round
  if (allProgress.length === 0) {
    return 'flag';
  }
  
  // Get unique unlocked destination IDs (destinations with any progress)
  const unlockedDestinations = Array.from(new Set(allProgress.map(p => p.destinationId)));
  
  // For each round in sequence, check if it's completed on ALL unlocked destinations
  for (const round of ROUND_SEQUENCE) {
    let completedOnAll = true;
    
    for (const destId of unlockedDestinations) {
      const progress = allProgress.find(p => p.destinationId === destId);
      if (!progress) continue;
      
      // Check if this round is in roundsCompleted
      const roundsCompleted = Array.isArray(progress.roundsCompleted) ? progress.roundsCompleted : [];
      const isCompleted = roundsCompleted.some((r: any) => r.round === round);
      
      if (!isCompleted) {
        completedOnAll = false;
        break;
      }
    }
    
    // If this round is NOT completed on all destinations, it's the current global round
    if (!completedOnAll) {
      return round;
    }
  }
  
  // All rounds completed on all destinations
  return 'advanced';
}

// Helper function to get kid-friendly error message for locked rounds
function getLockedRoundMessage(round: LearningRound): string {
  const roundNames: Record<LearningRound, string> = {
    'flag': 'Flag Recognition',
    'capital': 'Capital Cities',
    'culture': 'Culture & Traditions',
    'geography': 'Geography Explorer',
    'advanced': 'Advanced Explorer'
  };
  
  return `Complete ${roundNames[round]} on all countries first!`;
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Setup anonymous authentication (no login required)
  setupAnonymousAuth(app);
  
  // ==================== User Routes ====================
  
  // Get current user (from session) - Anonymous user support
  app.get("/api/auth/user", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Update COPPA consent
  app.post("/api/user/coppa-consent", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      
      const schema = z.object({
        parentEmail: z.string().email(),
      });

      const { parentEmail } = schema.parse(req.body);
      const consentIp = req.ip || req.socket.remoteAddress || "unknown";

      const user = await storage.updateUserCoppa(userId, parentEmail, consentIp);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json(user);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error updating COPPA consent:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== Character Routes ====================
  
  // Get character for current user
  app.get("/api/characters/me", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const character = await storage.getCharacterByUserId(userId);
      
      if (!character) {
        return res.status(404).json({ error: "Character not found" });
      }

      res.json(character);
    } catch (error) {
      console.error("Error fetching character:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Create character
  app.post("/api/characters", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;

      // Check if user already has a character
      const existingCharacter = await storage.getCharacterByUserId(userId);
      if (existingCharacter) {
        return res.status(400).json({ error: "Character already exists" });
      }

      // Validate character data with optional ageGroup
      const characterSchema = insertCharacterSchema.extend({
        ageGroup: z.enum(['5-6', '7-8', '9-10', '11-12', '12-13']).optional(),
      });

      const characterData = characterSchema.parse({
        ...req.body,
        userId,
      });

      // Extract ageGroup before creating character
      const { ageGroup, ...characterOnly } = characterData;

      const character = await storage.createCharacter(characterOnly);

      // Update user's ageGroup if provided
      if (ageGroup) {
        await storage.updateUser(userId, {
          ageGroup,
        });
      }

      // Add default outfits to inventory
      const defaultOutfits = ['default1', 'default2', 'default3'];
      for (const outfitId of defaultOutfits) {
        await storage.addToInventory({
          userId,
          itemId: outfitId,
          itemType: 'outfit',
          acquired: true,
          source: 'default',
        });
      }

      res.status(201).json(character);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating character:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Update character
  app.patch("/api/characters/:id", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      // Verify ownership
      const existingCharacter = await storage.getCharacterByUserId(userId);
      if (!existingCharacter || existingCharacter.id !== id) {
        return res.status(403).json({ error: "Not authorized" });
      }

      const updates = insertCharacterSchema.partial().parse(req.body);
      const character = await storage.updateCharacter(id, updates);

      if (!character) {
        return res.status(404).json({ error: "Character not found" });
      }

      res.json(character);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error updating character:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== Destination Routes ====================
  
  // Get all destinations
  app.get("/api/destinations", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const destinations = await storage.getAllDestinations();
      res.json(destinations);
    } catch (error) {
      console.error("Error fetching destinations:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get destination by ID
  app.get("/api/destinations/:id", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const { id } = req.params;
      const destination = await storage.getDestinationById(id);

      if (!destination) {
        return res.status(404).json({ error: "Destination not found" });
      }

      res.json(destination);
    } catch (error) {
      console.error("Error fetching destination:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get questions for a destination
  app.get("/api/destinations/:id/questions", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      // Get user to access their age group
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      // Get globally unlocked round
      const globalRound = await getGloballyUnlockedRound(userId);
      
      // Get progress for this destination to check completed rounds
      const progress = await storage.getDestinationProgress(userId, id);
      
      // Determine which rounds are accessible
      const accessibleRounds: LearningRound[] = [];
      
      // Add completed rounds
      if (progress && Array.isArray(progress.roundsCompleted)) {
        progress.roundsCompleted.forEach((r: any) => {
          if (r.round && !accessibleRounds.includes(r.round)) {
            accessibleRounds.push(r.round);
          }
        });
      }
      
      // Add global round if not already completed
      if (!accessibleRounds.includes(globalRound)) {
        accessibleRounds.push(globalRound);
      }
      
      // Get all questions for this destination
      let allQuestions = await storage.getQuestionsByDestination(id, user.ageGroup as AgeGroup | undefined);
      
      // If no questions exist, auto-generate them
      if (allQuestions.length === 0) {
        console.log(`No questions found for destination ${id} and age group ${user.ageGroup}. Auto-generating...`);
        const destination = await storage.getDestinationById(id);
        if (destination) {
          await seedQuestionsForDestination(destination, { forceReseed: false });
          // Re-fetch questions after generation
          allQuestions = await storage.getQuestionsByDestination(id, user.ageGroup as AgeGroup | undefined);
        }
      }
      
      // Filter questions to only include accessible rounds
      const filteredQuestions = allQuestions.filter(q => accessibleRounds.includes(q.round as LearningRound));

      res.json(filteredQuestions);
    } catch (error) {
      console.error("Error fetching questions:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== Progress Routes ====================
  
  // Get user's progress for all destinations
  app.get("/api/progress", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const progress = await storage.getUserProgress(userId);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching progress:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get global round status (must be before :destinationId route)
  const handleGlobalStatus = async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const ROUND_SEQUENCE: LearningRound[] = ['flag', 'capital', 'culture', 'geography', 'advanced'];
      
      // Get current globally unlocked round
      const currentGlobalRound = await getGloballyUnlockedRound(userId);
      
      // Determine locked rounds (all rounds after the current global round)
      const currentIndex = ROUND_SEQUENCE.indexOf(currentGlobalRound);
      const lockedRounds = currentIndex >= 0 ? ROUND_SEQUENCE.slice(currentIndex + 1) : [];
      
      // Get all progress to determine completed rounds globally
      const allProgress = await storage.getUserProgress(userId);
      const completedRoundsGlobally: LearningRound[] = [];
      
      // A round is globally completed if it's completed on ALL unlocked destinations
      const unlockedDestinations = Array.from(new Set(allProgress.map(p => p.destinationId)));
      
      for (const round of ROUND_SEQUENCE) {
        let completedOnAll = true;
        
        for (const destId of unlockedDestinations) {
          const progress = allProgress.find(p => p.destinationId === destId);
          if (!progress) continue;
          
          const roundsCompleted = Array.isArray(progress.roundsCompleted) ? progress.roundsCompleted : [];
          const isCompleted = roundsCompleted.some((r: any) => r.round === round);
          
          if (!isCompleted) {
            completedOnAll = false;
            break;
          }
        }
        
        if (completedOnAll) {
          completedRoundsGlobally.push(round);
        }
      }
      
      res.json({
        currentGlobalRound,
        lockedRounds,
        completedRounds: completedRoundsGlobally,
        unlockedDestinationsCount: unlockedDestinations.length,
      });
    } catch (error) {
      console.error("Error fetching global round status:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  };

  app.get("/api/progress/global-status", ensureAnonymousUser, handleGlobalStatus);
  app.get("/api/global-status", ensureAnonymousUser, handleGlobalStatus);

  // Get progress for specific destination
  app.get("/api/progress/:destinationId", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { destinationId } = req.params;
      const progress = await storage.getDestinationProgress(userId, destinationId);

      if (!progress) {
        return res.status(404).json({ error: "Progress not found" });
      }

      res.json(progress);
    } catch (error) {
      console.error("Error fetching destination progress:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Reset progress for a destination (for retaking quest)
  app.post("/api/progress/:destinationId/reset", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { destinationId } = req.params;
      
      // Get current progress
      const progress = await storage.getDestinationProgress(userId, destinationId);
      
      if (!progress) {
        return res.status(404).json({ error: "Progress not found" });
      }

      // Reset progress to start over
      const resetProgress = await storage.updateProgress(progress.id, {
        currentStep: 0,
        completed: false,
        attemptsCount: 0,
        round: 'flag',
        roundStatus: 'in_progress',
        roundsCompleted: [] as Array<{ round: string; completedAt: Date }>,
      });

      res.json(resetProgress);
    } catch (error) {
      console.error("Error resetting progress:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Submit answer and update progress
  app.post("/api/progress/answer", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;

      const schema = z.object({
        destinationId: z.string(),
        questionId: z.string(),
        answer: z.string(),
      });

      const { destinationId, questionId, answer } = schema.parse(req.body);

      // Get user to access their age group
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Get globally unlocked round
      const globalRound = await getGloballyUnlockedRound(userId);

      // Get or create progress record
      let progress = await storage.getDestinationProgress(userId, destinationId);
      
      if (!progress) {
        progress = await storage.createProgress({
          userId,
          destinationId,
          currentStep: 0,
          completed: false,
          attemptsCount: 0,
          roundStatus: 'in_progress',
          round: 'flag',
          roundsCompleted: [] as Array<{ round: string; completedAt: Date }>,
        });
      }

      // Check if this round is already completed on this destination (can't re-answer)
      const roundsCompleted = Array.isArray(progress.roundsCompleted) ? progress.roundsCompleted : [];
      const isGlobalRoundAlreadyCompleted = roundsCompleted.some((r: any) => r.round === globalRound);
      
      if (isGlobalRoundAlreadyCompleted) {
        return res.status(400).json({ 
          error: "Round already completed",
          message: "You've already completed this round on this destination!",
        });
      }

      // Determine accessible rounds (same logic as questions endpoint)
      const accessibleRounds: LearningRound[] = [];
      
      // Add completed rounds
      if (progress && Array.isArray(progress.roundsCompleted)) {
        progress.roundsCompleted.forEach((r: any) => {
          if (r.round && !accessibleRounds.includes(r.round)) {
            accessibleRounds.push(r.round);
          }
        });
      }
      
      // Add global round if not already completed
      if (!accessibleRounds.includes(globalRound)) {
        accessibleRounds.push(globalRound);
      }

      // Get ALL questions for this destination (filtered by accessible rounds)
      const allQuestions = await storage.getQuestionsByDestination(
        destinationId, 
        user.ageGroup as AgeGroup | undefined
      );
      
      // Filter by accessible rounds
      const accessibleQuestions = allQuestions.filter(q => 
        accessibleRounds.includes(q.round as LearningRound)
      );

      const question = accessibleQuestions.find(q => q.id === questionId);

      if (!question) {
        return res.status(404).json({ error: "Question not found" });
      }

      // GLOBAL ROUND VALIDATION: Verify question's round is globally unlocked
      if (question.round !== globalRound) {
        return res.status(400).json({ 
          error: "Round locked",
          message: getLockedRoundMessage(globalRound),
          globalRound: globalRound,
          attemptedRound: question.round,
        });
      }

      // CRITICAL: Verify this is the NEXT question in sequence
      // currentStep is 0-indexed, stepOrder is 1-indexed
      const expectedStepOrder = progress.currentStep + 1;
      if (question.stepOrder !== expectedStepOrder) {
        return res.status(400).json({ 
          error: "Must answer questions in order",
          expectedStep: expectedStepOrder,
          attemptedStep: question.stepOrder,
        });
      }

      // Normalize answers for case-insensitive comparison on text-based questions
      let isCorrect = false;
      if (question.questionType === 'word_scramble' || question.questionType === 'fill_in_blank' || question.questionType === 'cryptogram') {
        // Case-insensitive comparison for text input questions
        isCorrect = answer.trim().toUpperCase() === question.correctAnswer.trim().toUpperCase();
      } else if (question.questionType === 'match' || question.questionType === 'matching') {
        // For matching questions, answer is JSON array of pairs: [{left: "A", right: "1"}, ...]
        try {
          const userPairs = JSON.parse(answer);
          const correctPairs = question.matchingPairs || [];
          
          // Check if all pairs match (order doesn't matter)
          isCorrect = correctPairs.length > 0 && 
            userPairs.length === correctPairs.length &&
            userPairs.every((userPair: {left: string, right: string}) => 
              correctPairs.some(correctPair => 
                correctPair.left === userPair.left && correctPair.right === userPair.right
              )
            );
        } catch (e) {
          isCorrect = false;
        }
      } else {
        // Exact match for other question types (multiple choice, true/false, etc.)
        isCorrect = answer === question.correctAnswer;
      }

      // Increment attempts
      const newAttemptsCount = progress.attemptsCount + 1;

      // If correct, advance to next step
      if (isCorrect) {
        const newStep = progress.currentStep + 1;
        
        // Check if we've completed all questions for the current global round
        // by checking if the last question in the round was just answered
        const globalRoundQuestions = accessibleQuestions.filter(q => q.round === globalRound);
        const lastQuestionInRound = globalRoundQuestions[globalRoundQuestions.length - 1];
        const roundCompleted = question.id === lastQuestionInRound.id;
        
        // Determine next round in sequence
        const ROUND_SEQUENCE: LearningRound[] = ['flag', 'capital', 'culture', 'geography', 'advanced'];
        const globalRoundIndex = ROUND_SEQUENCE.indexOf(globalRound);
        const nextRound = ROUND_SEQUENCE[globalRoundIndex + 1];
        
        // Check if ALL destination questions are complete (not just current round)
        const allDestinationQuestions = await storage.getQuestionsByDestination(
          destinationId, 
          user.ageGroup as AgeGroup | undefined
        );
        const allQuestionsComplete = newStep >= allDestinationQuestions.length;
        
        const updates: Partial<InsertUserProgress> = {
          currentStep: newStep,  // ✅ Always increment, never reset - it's a destination-wide counter
          attemptsCount: newAttemptsCount,
          completed: allQuestionsComplete,
        };
        
        // If global round completed on this destination, update round fields
        if (roundCompleted) {
          const existingRounds = Array.isArray(progress.roundsCompleted) ? progress.roundsCompleted : [];
          const completedRounds: Array<{ round: string; completedAt: Date }> = [
            ...existingRounds,
            {
              round: globalRound,
              completedAt: new Date()
            }
          ];
          
          updates.roundsCompleted = completedRounds as any;
          
          // Update destination's round tracker (for reference, actual validation uses global round)
          if (nextRound) {
            updates.round = nextRound;
            updates.roundStatus = 'in_progress';
          } else {
            // All rounds complete
            updates.roundStatus = 'completed';
          }
        }
        
        const updatedProgress = await storage.updateProgress(progress.id, updates);

        // If ALL destination questions completed, unlock outfit
        if (allQuestionsComplete) {
          const destination = await storage.getDestinationById(destinationId);
          if (destination?.unlocksOutfit) {
            const hasOutfit = await storage.hasItem(userId, destination.unlocksOutfit);
            if (!hasOutfit) {
              await storage.addToInventory({
                userId,
                itemId: destination.unlocksOutfit,
                itemType: 'outfit',
                acquired: true,
                source: 'destination',
              });
            }
          }
        }

        res.json({
          correct: true,
          completed: allQuestionsComplete,
          roundCompleted,
          completedRound: roundCompleted ? globalRound : undefined,
          nextRound: roundCompleted ? nextRound : globalRound,
          progress: updatedProgress,
          hint: question.hintText,
        });
      } else {
        // Increment attempts only
        const updatedProgress = await storage.updateProgress(progress.id, {
          attemptsCount: newAttemptsCount,
        });

        res.json({
          correct: false,
          progress: updatedProgress,
          hint: question.hintText,
        });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error processing answer:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== Inventory Routes ====================
  
  // Get user's inventory
  app.get("/api/inventory", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const inventory = await storage.getUserInventory(userId);
      res.json(inventory);
    } catch (error) {
      console.error("Error fetching inventory:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== User Coin Routes ====================
  
  // Get user's coin balance
  app.get("/api/users/coins", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const coins = await storage.getUserCoins(userId);
      res.json({ coins });
    } catch (error) {
      console.error("Error fetching user coins:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== Store Routes ====================
  
  // Get all store items
  app.get("/api/store/items", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const items = await storage.getAllStoreItems();
      res.json(items);
    } catch (error) {
      console.error("Error fetching store items:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Purchase item with coin validation
  app.post("/api/store/purchase", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;

      const schema = z.object({
        itemId: z.string(),
      });

      const { itemId } = schema.parse(req.body);

      // Check if user already has the item
      const hasItem = await storage.hasItem(userId, itemId);
      if (hasItem) {
        return res.status(400).json({ error: "Item already owned" });
      }

      // Get store item details
      const storeItem = await storage.getStoreItemById(itemId);
      if (!storeItem) {
        return res.status(404).json({ error: "Item not found" });
      }

      // Get user's current coin balance
      const userCoins = await storage.getUserCoins(userId);
      
      // Validate sufficient funds
      if (userCoins < storeItem.price) {
        return res.status(400).json({ 
          error: "Insufficient coins",
          message: `You need ${storeItem.price} coins but only have ${userCoins}. Complete quests to earn more coins!`,
          required: storeItem.price,
          current: userCoins
        });
      }

      // Deduct coins (atomic operation with concurrency protection)
      let newBalance: number;
      try {
        newBalance = await storage.deductUserCoins(userId, storeItem.price);
      } catch (coinError: any) {
        // Handle concurrent purchase attempt or race condition
        if (coinError.message === 'Insufficient coins') {
          const currentCoins = await storage.getUserCoins(userId);
          return res.status(400).json({ 
            error: "Insufficient coins",
            message: `You need ${storeItem.price} coins but only have ${currentCoins}. Complete quests to earn more coins!`,
            required: storeItem.price,
            current: currentCoins
          });
        }
        throw coinError;
      }

      // Add to inventory
      const inventoryItem = await storage.addToInventory({
        userId,
        itemId: storeItem.itemId,
        itemType: storeItem.itemType,
        acquired: true,
        source: 'purchase',
      });

      res.status(201).json({
        item: inventoryItem,
        newBalance,
        message: `Successfully purchased ${storeItem.name}!`
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error processing purchase:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== Dynamic API Question Routes ====================
  
  // Generate a random educational question from APIs
  app.get("/api/questions/generate/random", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const question = await generateRandomQuestion();
      res.json(question);
    } catch (error) {
      console.error("Error generating random question:", error);
      res.status(500).json({ error: "Failed to generate question" });
    }
  });

  // Generate geography question
  app.get("/api/questions/generate/geography", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const question = await generateGeographyQuestion();
      res.json(question);
    } catch (error) {
      console.error("Error generating geography question:", error);
      res.status(500).json({ error: "Failed to generate question" });
    }
  });

  // Generate math question
  app.get("/api/questions/generate/math", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const question = await generateMathQuestion();
      res.json(question);
    } catch (error) {
      console.error("Error generating math question:", error);
      res.status(500).json({ error: "Failed to generate question" });
    }
  });

  // Generate history question
  app.get("/api/questions/generate/history", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const question = await generateHistoryQuestion();
      res.json(question);
    } catch (error) {
      console.error("Error generating history question:", error);
      res.status(500).json({ error: "Failed to generate question" });
    }
  });

  // Generate fun fact for destination
  app.get("/api/facts/:type", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const { type } = req.params;
      const { countryCode } = req.query;

      let fact: string;
      
      switch (type) {
        case 'country':
          fact = countryCode 
            ? await generateCountryFact(countryCode as string)
            : 'Explore the world to discover amazing facts!';
          break;
        case 'space':
          fact = await generateSpaceFact();
          break;
        case 'history':
          fact = await generateHistoryFact();
          break;
        default:
          return res.status(400).json({ error: 'Invalid fact type' });
      }

      res.json({ fact });
    } catch (error) {
      console.error("Error generating fact:", error);
      res.status(500).json({ error: "Failed to generate fact" });
    }
  });

  // ==================== Admin Routes ====================

  // Admin endpoint to seed destinations (development only)
  app.post("/api/admin/seed-destinations", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const result = await seedDestinations();
      res.json({ 
        success: true, 
        message: "Destinations seeded successfully",
        count: result.count 
      });
    } catch (error) {
      console.error("Error seeding destinations:", error);
      res.status(500).json({ 
        success: false,
        error: "Failed to seed destinations",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Admin endpoint to seed questions (development only)
  app.post("/api/admin/seed-questions", ensureAnonymousUser, async (req: any, res: Response) => {
    try {
      const schema = z.object({
        forceReseed: z.boolean().optional().default(false),
      });

      const { forceReseed } = schema.parse(req.body);

      const result = await seedAllQuestions({ forceReseed });
      
      res.json(result);
    } catch (error) {
      console.error("Error seeding questions:", error);
      res.status(500).json({ 
        success: false,
        error: "Failed to seed questions",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
