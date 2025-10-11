import type { Express, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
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
import { seedAllQuestions } from "./seed-questions";
import { seedDestinations } from "./seed-destinations";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Setup authentication
  await setupAuth(app);
  
  // ==================== User Routes ====================
  
  // Get current user (from session) - Required for Replit Auth
  app.get("/api/auth/user", isAuthenticated, async (req: any, res: Response) => {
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
  app.post("/api/user/coppa-consent", isAuthenticated, async (req: any, res: Response) => {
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
  app.get("/api/characters/me", isAuthenticated, async (req: any, res: Response) => {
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
  app.post("/api/characters", isAuthenticated, async (req: any, res: Response) => {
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
  app.patch("/api/characters/:id", isAuthenticated, async (req: any, res: Response) => {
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
  app.get("/api/destinations", isAuthenticated, async (req: any, res: Response) => {
    try {
      const destinations = await storage.getAllDestinations();
      res.json(destinations);
    } catch (error) {
      console.error("Error fetching destinations:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get destination by ID
  app.get("/api/destinations/:id", isAuthenticated, async (req: any, res: Response) => {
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
  app.get("/api/destinations/:id/questions", isAuthenticated, async (req: any, res: Response) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      // Get user to access their age group
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      // Get questions filtered by user's age group
      const questions = await storage.getQuestionsByDestination(id, user.ageGroup as AgeGroup | undefined);

      res.json(questions);
    } catch (error) {
      console.error("Error fetching questions:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ==================== Progress Routes ====================
  
  // Get user's progress for all destinations
  app.get("/api/progress", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const progress = await storage.getUserProgress(userId);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching progress:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get progress for specific destination
  app.get("/api/progress/:destinationId", isAuthenticated, async (req: any, res: Response) => {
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

  // Submit answer and update progress
  app.post("/api/progress/answer", isAuthenticated, async (req: any, res: Response) => {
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

      // Get current round
      const currentRound = progress.round as LearningRound;

      // Get questions for CURRENT ROUND only (filtered by user's age group)
      const roundQuestions = await storage.getQuestionsByDestinationAndRound(
        destinationId, 
        user.ageGroup as AgeGroup | undefined, 
        currentRound
      );

      const question = roundQuestions.find(q => q.id === questionId);

      if (!question) {
        return res.status(404).json({ error: "Question not found" });
      }

      // Verify question belongs to current round
      if (question.round !== currentRound) {
        return res.status(400).json({ 
          error: "Cannot answer questions from a different round",
          currentRound: currentRound,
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

      const isCorrect = answer === question.correctAnswer;

      // Increment attempts
      const newAttemptsCount = progress.attemptsCount + 1;

      // If correct, advance to next step
      if (isCorrect) {
        const newStep = progress.currentStep + 1;
        
        // FIX: Check if we've completed all questions for the current round
        // by checking if the last question in the round was just answered
        const lastQuestionInRound = roundQuestions[roundQuestions.length - 1];
        const roundCompleted = question.id === lastQuestionInRound.id;
        
        // Determine next round
        const ROUND_SEQUENCE: LearningRound[] = ['flag', 'capital', 'culture', 'geography', 'advanced'];
        const currentRoundIndex = ROUND_SEQUENCE.indexOf(currentRound);
        const nextRound = ROUND_SEQUENCE[currentRoundIndex + 1];
        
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
        
        // If round completed, update round fields
        if (roundCompleted) {
          const existingRounds = Array.isArray(progress.roundsCompleted) ? progress.roundsCompleted : [];
          const completedRounds: Array<{ round: string; completedAt: Date }> = [
            ...existingRounds,
            {
              round: currentRound,
              completedAt: new Date()
            }
          ];
          
          updates.roundsCompleted = completedRounds as any;
          
          if (nextRound) {
            // Progress to next round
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
          completedRound: roundCompleted ? currentRound : undefined,
          nextRound: roundCompleted ? nextRound : currentRound,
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
  app.get("/api/inventory", isAuthenticated, async (req: any, res: Response) => {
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
  app.get("/api/users/coins", isAuthenticated, async (req: any, res: Response) => {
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
  app.get("/api/store/items", isAuthenticated, async (req: any, res: Response) => {
    try {
      const items = await storage.getAllStoreItems();
      res.json(items);
    } catch (error) {
      console.error("Error fetching store items:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Purchase item with coin validation
  app.post("/api/store/purchase", isAuthenticated, async (req: any, res: Response) => {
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
  app.get("/api/questions/generate/random", isAuthenticated, async (req: any, res: Response) => {
    try {
      const question = await generateRandomQuestion();
      res.json(question);
    } catch (error) {
      console.error("Error generating random question:", error);
      res.status(500).json({ error: "Failed to generate question" });
    }
  });

  // Generate geography question
  app.get("/api/questions/generate/geography", isAuthenticated, async (req: any, res: Response) => {
    try {
      const question = await generateGeographyQuestion();
      res.json(question);
    } catch (error) {
      console.error("Error generating geography question:", error);
      res.status(500).json({ error: "Failed to generate question" });
    }
  });

  // Generate math question
  app.get("/api/questions/generate/math", isAuthenticated, async (req: any, res: Response) => {
    try {
      const question = await generateMathQuestion();
      res.json(question);
    } catch (error) {
      console.error("Error generating math question:", error);
      res.status(500).json({ error: "Failed to generate question" });
    }
  });

  // Generate history question
  app.get("/api/questions/generate/history", isAuthenticated, async (req: any, res: Response) => {
    try {
      const question = await generateHistoryQuestion();
      res.json(question);
    } catch (error) {
      console.error("Error generating history question:", error);
      res.status(500).json({ error: "Failed to generate question" });
    }
  });

  // Generate fun fact for destination
  app.get("/api/facts/:type", isAuthenticated, async (req: any, res: Response) => {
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
  app.post("/api/admin/seed-destinations", isAuthenticated, async (req: any, res: Response) => {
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
  app.post("/api/admin/seed-questions", isAuthenticated, async (req: any, res: Response) => {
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
