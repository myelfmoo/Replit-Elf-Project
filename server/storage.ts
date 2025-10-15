import { db } from "./db";
import { 
  users, 
  characters, 
  destinations, 
  questions, 
  userProgress, 
  inventory, 
  storeItems,
  type User,
  type InsertUser,
  type UpsertUser,
  type Character,
  type InsertCharacter,
  type Destination,
  type InsertDestination,
  type Question,
  type InsertQuestion,
  type UserProgress,
  type InsertUserProgress,
  type Inventory,
  type InsertInventory,
  type StoreItem,
  type InsertStoreItem,
  type AgeGroup,
  type LearningRound,
  type DestinationInsertDb,
  type QuestionInsertDb,
} from "@shared/schema";
import { eq, and, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (Required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserCoppa(userId: string, parentEmail: string, consentIp: string): Promise<User | undefined>;
  updateUser(id: string, updates: Partial<UpsertUser>): Promise<User | undefined>;

  // Character operations
  getCharacterByUserId(userId: string): Promise<Character | undefined>;
  createCharacter(character: InsertCharacter): Promise<Character>;
  updateCharacter(id: string, updates: Partial<InsertCharacter>): Promise<Character | undefined>;

  // Destination operations
  getAllDestinations(): Promise<Destination[]>;
  getDestinationById(id: string): Promise<Destination | undefined>;
  createDestination(destination: DestinationInsertDb): Promise<Destination>;

  // Question operations
  getQuestionsByDestination(destinationId: string, ageGroup?: AgeGroup): Promise<Question[]>;
  getQuestionsByDestinationAndRound(destinationId: string, ageGroup: AgeGroup | undefined, round: LearningRound): Promise<Question[]>;
  createQuestion(question: QuestionInsertDb): Promise<Question>;

  // Progress operations
  getUserProgress(userId: string): Promise<UserProgress[]>;
  getDestinationProgress(userId: string, destinationId: string): Promise<UserProgress | undefined>;
  createProgress(progress: InsertUserProgress): Promise<UserProgress>;
  updateProgress(id: string, updates: Partial<typeof userProgress.$inferInsert>): Promise<UserProgress | undefined>;

  // Inventory operations
  getUserInventory(userId: string): Promise<Inventory[]>;
  addToInventory(item: InsertInventory): Promise<Inventory>;
  hasItem(userId: string, itemId: string): Promise<boolean>;

  // Store operations
  getAllStoreItems(): Promise<StoreItem[]>;
  getStoreItemById(id: string): Promise<StoreItem | undefined>;
  createStoreItem(item: InsertStoreItem): Promise<StoreItem>;
  
  // Coin operations
  getUserCoins(userId: string): Promise<number>;
  deductUserCoins(userId: string, amount: number): Promise<number>;
  addUserCoins(userId: string, amount: number): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  // User operations (Required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    // Check if user exists by email
    if (userData.email) {
      const existingUser = await this.getUserByEmail(userData.email);
      if (existingUser) {
        // Update existing user with new data
        const result = await db
          .update(users)
          .set({
            ...userData,
            updatedAt: new Date(),
          })
          .where(eq(users.id, existingUser.id))
          .returning();
        return result[0];
      }
    }
    
    // No existing user, insert new one
    const result = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }

  async updateUserCoppa(userId: string, parentEmail: string, consentIp: string): Promise<User | undefined> {
    const result = await db
      .update(users)
      .set({
        parentEmail,
        parentConsentIp: consentIp,
        parentConsentDate: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return result[0];
  }

  async updateUser(id: string, updates: Partial<UpsertUser>): Promise<User | undefined> {
    const result = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  // Character operations
  async getCharacterByUserId(userId: string): Promise<Character | undefined> {
    const result = await db.select().from(characters).where(eq(characters.userId, userId)).limit(1);
    return result[0];
  }

  async createCharacter(character: InsertCharacter): Promise<Character> {
    const result = await db.insert(characters).values(character).returning();
    return result[0];
  }

  async updateCharacter(id: string, updates: Partial<InsertCharacter>): Promise<Character | undefined> {
    const result = await db
      .update(characters)
      .set(updates)
      .where(eq(characters.id, id))
      .returning();
    return result[0];
  }

  // Destination operations
  async getAllDestinations(): Promise<Destination[]> {
    return await db.select().from(destinations).orderBy(destinations.order);
  }

  async getDestinationById(id: string): Promise<Destination | undefined> {
    const result = await db.select().from(destinations).where(eq(destinations.id, id)).limit(1);
    return result[0];
  }

  async createDestination(destination: DestinationInsertDb): Promise<Destination> {
    const result = await db.insert(destinations).values(destination).returning();
    return result[0];
  }

  // Question operations
  async getQuestionsByDestination(destinationId: string, ageGroup?: AgeGroup): Promise<Question[]> {
    const conditions = [eq(questions.destinationId, destinationId)];
    
    if (ageGroup) {
      conditions.push(eq(questions.ageGroup, ageGroup));
    }
    
    return await db
      .select()
      .from(questions)
      .where(and(...conditions))
      .orderBy(questions.questionOrder);
  }

  async getQuestionsByDestinationAndRound(
    destinationId: string, 
    ageGroup: AgeGroup | undefined, 
    round: LearningRound
  ): Promise<Question[]> {
    const conditions = [
      eq(questions.destinationId, destinationId),
      eq(questions.round, round)
    ];
    
    if (ageGroup) {
      conditions.push(eq(questions.ageGroup, ageGroup));
    }
    
    return await db
      .select()
      .from(questions)
      .where(and(...conditions))
      .orderBy(questions.stepOrder);
  }

  async createQuestion(question: QuestionInsertDb): Promise<Question> {
    const result = await db.insert(questions).values(question).returning();
    return result[0];
  }

  // Progress operations
  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return await db.select().from(userProgress).where(eq(userProgress.userId, userId));
  }

  async getDestinationProgress(userId: string, destinationId: string): Promise<UserProgress | undefined> {
    const result = await db
      .select()
      .from(userProgress)
      .where(and(eq(userProgress.userId, userId), eq(userProgress.destinationId, destinationId)))
      .limit(1);
    return result[0];
  }

  async createProgress(progress: InsertUserProgress): Promise<UserProgress> {
    const result = await db.insert(userProgress).values(progress).returning();
    return result[0];
  }

  async updateProgress(id: string, updates: Partial<typeof userProgress.$inferInsert>): Promise<UserProgress | undefined> {
    const result = await db
      .update(userProgress)
      .set(updates as any)
      .where(eq(userProgress.id, id))
      .returning();
    return result[0];
  }

  // Inventory operations
  async getUserInventory(userId: string): Promise<Inventory[]> {
    return await db.select().from(inventory).where(eq(inventory.userId, userId));
  }

  async addToInventory(item: InsertInventory): Promise<Inventory> {
    const result = await db.insert(inventory).values({
      ...item,
      acquiredAt: new Date(),
    }).returning();
    return result[0];
  }

  async hasItem(userId: string, itemId: string): Promise<boolean> {
    const result = await db
      .select()
      .from(inventory)
      .where(and(eq(inventory.userId, userId), eq(inventory.itemId, itemId)))
      .limit(1);
    return result.length > 0;
  }

  // Store operations
  async getAllStoreItems(): Promise<StoreItem[]> {
    return await db.select().from(storeItems).where(eq(storeItems.available, true));
  }

  async getStoreItemById(id: string): Promise<StoreItem | undefined> {
    const result = await db.select().from(storeItems).where(eq(storeItems.itemId, id)).limit(1);
    return result[0];
  }

  async createStoreItem(item: InsertStoreItem): Promise<StoreItem> {
    const result = await db.insert(storeItems).values(item).returning();
    return result[0];
  }

  // Coin operations
  async getUserCoins(userId: string): Promise<number> {
    const user = await this.getUser(userId);
    return user?.coins ?? 0;
  }

  async deductUserCoins(userId: string, amount: number): Promise<number> {
    // Atomic operation: only deduct if sufficient funds available
    const result = await db
      .update(users)
      .set({ 
        coins: sql`${users.coins} - ${amount}`,
        updatedAt: new Date()
      })
      .where(and(
        eq(users.id, userId),
        sql`${users.coins} >= ${amount}` // Only update if sufficient coins
      ))
      .returning({ coins: users.coins });
    
    // If no rows updated, user had insufficient funds
    if (!result[0]) {
      throw new Error('Insufficient coins');
    }
    
    return result[0].coins;
  }

  async addUserCoins(userId: string, amount: number): Promise<number> {
    const result = await db
      .update(users)
      .set({ 
        coins: sql`${users.coins} + ${amount}`,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning({ coins: users.coins });
    return result[0]?.coins ?? 0;
  }
}

export const storage = new DatabaseStorage();
