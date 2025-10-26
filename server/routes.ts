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
      
      // Get character to access their age group (prefer character's age group over user's)
      const character = await storage.getCharacterByUserId(userId);
      // Ensure we have a valid age group, defaulting to 7-8 if neither user nor character has one set
      let ageGroup: AgeGroup = '7-8';  // default
      if (character?.ageGroup) {
        ageGroup = character.ageGroup as AgeGroup;
      } else if (user.ageGroup) {
        ageGroup = user.ageGroup as AgeGroup;
      }
      
      // Get progress for this destination
      const progress = await storage.getDestinationProgress(userId, id);
      const currentQuestion = progress?.currentQuestion || 0;
      const questionsCompleted = Array.isArray(progress?.questionsCompleted) ? progress.questionsCompleted : [];
      
      // Get all questions for this destination ordered by questionOrder (1-10), filtered by age group
      let allQuestions = await storage.getQuestionsByDestination(id, ageGroup);
      
      // If no questions exist, auto-generate them using the new 10-question sequence
      if (allQuestions.length === 0) {
        console.log(`No questions found for destination ${id} and age group ${ageGroup}. Auto-generating 10-question sequence...`);
        const destination = await storage.getDestinationById(id);
        if (destination) {
          await seedQuestionsForDestination(destination, { forceReseed: false });
          // Re-fetch questions after generation
          allQuestions = await storage.getQuestionsByDestination(id, ageGroup);
        }
      }
      
      // Sort by questionOrder (1-10) and return only the 10-question sequence
      const sortedQuestions = allQuestions
        .filter(q => q.questionOrder != null)
        .sort((a, b) => (a.questionOrder || 0) - (b.questionOrder || 0))
        .slice(0, 10);

      res.json(sortedQuestions);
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

  // Get global progress status (updated for 10-question system)
  const handleGlobalStatus = async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get all progress
      const allProgress = await storage.getUserProgress(userId);
      const unlockedDestinations = Array.from(new Set(allProgress.map(p => p.destinationId)));
      
      // Calculate total questions completed across all destinations
      const totalQuestionsCompleted = allProgress.reduce((sum, p) => {
        const completed = Array.isArray(p.questionsCompleted) ? p.questionsCompleted.length : 0;
        return sum + completed;
      }, 0);
      
      // Calculate total destinations completed
      const destinationsCompleted = allProgress.filter(p => p.completed).length;
      
      res.json({
        unlockedDestinationsCount: unlockedDestinations.length,
        destinationsCompleted,
        totalQuestionsCompleted,
        totalProgress: allProgress,
      });
    } catch (error) {
      console.error("Error fetching global status:", error);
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

      // Reset progress to start over with new 10-question system
      const resetProgress = await storage.updateProgress(progress.id, {
        currentQuestion: 0,
        questionsCompleted: [] as number[],
        completed: false,
        attemptsCount: 0,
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

      // Get or create progress record with new 10-question system
      let progress = await storage.getDestinationProgress(userId, destinationId);
      
      if (!progress) {
        progress = await storage.createProgress({
          userId,
          destinationId,
          currentQuestion: 0,
          questionsCompleted: [] as number[],
          completed: false,
          attemptsCount: 0,
        });
      }

      const currentQuestion = progress.currentQuestion || 0;
      const questionsCompleted = Array.isArray(progress.questionsCompleted) ? progress.questionsCompleted : [];

      // Get all questions for this destination (10-question sequence)
      const allQuestions = await storage.getQuestionsByDestination(
        destinationId, 
        user.ageGroup as AgeGroup | undefined
      );

      // Filter and sort by questionOrder (1-10)
      const sortedQuestions = allQuestions
        .filter(q => q.questionOrder != null)
        .sort((a, b) => (a.questionOrder || 0) - (b.questionOrder || 0))
        .slice(0, 10);

      const question = sortedQuestions.find(q => q.id === questionId);

      if (!question) {
        return res.status(404).json({ error: "Question not found" });
      }

      // Verify this is the NEXT question in sequence
      const expectedQuestionOrder = currentQuestion + 1;
      if (question.questionOrder !== expectedQuestionOrder) {
        return res.status(400).json({ 
          error: "Must answer questions in order",
          expectedQuestion: expectedQuestionOrder,
          attemptedQuestion: question.questionOrder,
        });
      }

      // Normalize answers for case-insensitive comparison on text-based questions
      let isCorrect = false;
      if (question.questionType === 'word_scramble' || question.questionType === 'fill_in_blank' || question.questionType === 'cryptogram') {
        isCorrect = answer.trim().toUpperCase() === question.correctAnswer.trim().toUpperCase();
      } else if (question.questionType === 'match' || question.questionType === 'matching') {
        try {
          const userPairs = JSON.parse(answer);
          const correctPairs = question.matchingPairs || [];
          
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
      } else if (question.questionType === 'video') {
        // Video questions are auto-correct (just mark as watched)
        isCorrect = true;
      } else if (question.questionType === 'true_false') {
        // Normalize answer to title case for true/false questions
        const normalizedAnswer = answer.charAt(0).toUpperCase() + answer.slice(1).toLowerCase();
        isCorrect = normalizedAnswer === question.correctAnswer;
      } else {
        // Exact match for other question types
        isCorrect = answer === question.correctAnswer;
      }

      // Increment attempts
      const newAttemptsCount = progress.attemptsCount + 1;

      // If correct, advance to next question
      if (isCorrect) {
        const newQuestionNumber = currentQuestion + 1;
        const newQuestionsCompleted = [...questionsCompleted, newQuestionNumber];
        const allQuestionsComplete = newQuestionNumber >= 10;
        
        const updates: any = {
          currentQuestion: newQuestionNumber,
          questionsCompleted: newQuestionsCompleted,
          attemptsCount: newAttemptsCount,
          completed: allQuestionsComplete,
        };
        
        if (allQuestionsComplete) {
          updates.completedAt = new Date();
        }
        
        const updatedProgress = await storage.updateProgress(progress.id, updates);

        // Award outfit when Q9 (flag question) is completed
        if (question.questionOrder === 9) {
          console.log('[DEBUG] Q9 completed - attempting to award outfit');
          console.log('[DEBUG] Destination ID:', destinationId);
          const destination = await storage.getDestinationById(destinationId);
          console.log('[DEBUG] Destination data:', destination);
          console.log('[DEBUG] Unlocks outfit:', destination?.unlocksOutfit);
          if (destination?.unlocksOutfit) {
            const hasOutfit = await storage.hasItem(userId, destination.unlocksOutfit);
            console.log('[DEBUG] User already has outfit?', hasOutfit);
            if (!hasOutfit) {
              console.log('[DEBUG] Adding outfit to inventory:', destination.unlocksOutfit);
              await storage.addToInventory({
                userId,
                itemId: destination.unlocksOutfit,
                itemType: 'outfit',
                acquired: true,
                source: 'destination',
              });
              console.log('[DEBUG] Outfit added successfully');
            }
          }
        }

        res.json({
          correct: true,
          completed: allQuestionsComplete,
          questionCompleted: question.questionOrder,
          progress: updatedProgress,
          hint: question.hintText,
          isVideoQuestion: question.questionType === 'video',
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
