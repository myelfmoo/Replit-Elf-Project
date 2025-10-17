// Database schema for Where's My Elf educational platform
import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, json, jsonb, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (Required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users table - for authentication and profile (Replit Auth compatible)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  parentEmail: text("parent_email"), // For COPPA compliance
  parentConsentDate: timestamp("parent_consent_date"),
  parentConsentIp: text("parent_consent_ip"),
  coins: integer("coins").notNull().default(1000), // Virtual currency for purchases
  birthday: timestamp("birthday"), // User's birthday for age-appropriate content
  ageGroup: text("age_group"), // Computed/stored age group: '5-6', '7-8', '9-10', '11-12', '12-13'
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Character customization options
export const characters = pgTable("characters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  gender: text("gender").notNull(), // 'male', 'female', 'neutral'
  skinTone: text("skin_tone").notNull(), // 'tone1', 'tone2', 'tone3', 'tone4', 'tone5', 'tone6'
  baseAvatarKey: text("base_avatar_key").notNull().default('neutral-tone3'), // {gender}-{skinTone} for layered outfit system
  currentOutfit: text("current_outfit").notNull().default('default1'), // outfit id
  skinToneUuid: varchar("skin_tone_uuid"), // UUID from mobile app customization data
  genderUuid: varchar("gender_uuid"), // UUID from mobile app customization data  
  outfitUuid: varchar("outfit_uuid"), // UUID from mobile app customization data
  hairUuid: varchar("hair_uuid"), // UUID from mobile app customization data (future expansion)
  ageGroup: text("age_group"), // For age-appropriate content: '5-6', '7-8', '9-10', '11-12', '12-13'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Destinations / Locations for the elf to visit
export const destinations = pgTable("destinations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  country: text("country").notNull(),
  flag: text("flag"), // Flag emoji
  countryCode: text("country_code"), // ISO 3166-1 alpha-2 code for flag images (e.g., 'us', 'fr', 'jp')
  latitude: text("latitude").notNull(),
  longitude: text("longitude").notNull(),
  greeting: text("greeting").notNull(), // Language hint e.g., "Bonjour"
  imagePath: text("image_path"), // Image of the location
  unlocksOutfit: text("unlocks_outfit"), // Outfit id that gets unlocked
  funFacts: json("fun_facts").$type<string[]>(), // Fun facts about the destination
  order: integer("order").notNull(), // Sequence order
});

// Questions for educational content
export const questions = pgTable("questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  destinationId: varchar("destination_id").notNull().references(() => destinations.id, { onDelete: "cascade" }),
  questionText: text("question_text").notNull(),
  questionType: text("question_type").notNull(), // 'multiple_choice', 'fill_in_blank', 'true_false', 'matching', 'ordering', 'word_scramble', 'picture_choice', 'image_id', 'flag_recognition', 'cryptogram', 'match', 'video', 'word_search', 'crossword', 'hangman', 'boggle', 'typing_adventure'
  mediaPath: text("media_path"), // Path to image or video
  correctAnswer: text("correct_answer").notNull(),
  options: json("options").$type<string[]>(), // Array of answer options (optional for some types)
  matchingPairs: json("matching_pairs").$type<{left: string, right: string}[]>(), // For matching/match questions
  orderItems: json("order_items").$type<string[]>(), // For ordering questions
  cryptogramLetters: text("cryptogram_letters"), // Scrambled letters for cryptogram questions (e.g., "s,m,i,w,g,n,i,m")
  hintText: text("hint_text"), // Optional hint for the question
  
  // Word game data fields
  wordSearchGrid: json("word_search_grid").$type<string[][]>(), // 2D array of letters
  wordSearchWordList: json("word_search_word_list").$type<string[]>(), // Words to find
  crosswordGrid: json("crossword_grid").$type<{row: number, col: number, letter: string, clueNum?: number}[]>(), // Crossword puzzle grid
  crosswordClues: json("crossword_clues").$type<{num: number, direction: 'across'|'down', clue: string, answer: string}[]>(), // Clues
  hangmanWord: text("hangman_word"), // Word to guess
  hangmanHint: text("hangman_hint"), // Optional hint
  boggleBoard: json("boggle_board").$type<string[][]>(), // 4x4 or 5x5 letter grid
  boggleValidWords: json("boggle_valid_words").$type<string[]>(), // All valid words in board
  typingPrompt: text("typing_prompt"), // Text to type
  typingTargetWords: json("typing_target_words").$type<string[]>(), // Words to type correctly
  
  // NEW: 10-question sequence fields
  questionOrder: integer("question_order").notNull(), // 1-10 (fixed positions: 1=intro video, 9=flag, 10=outro video)
  videoType: text("video_type"), // 'intro' | 'outro' | null
  videoScript: text("video_script"), // Script/description for video content (for future video generation)
  
  // LEGACY: Keep for migration compatibility (will be removed later)
  stepOrder: integer("step_order"), // Old: Order within the destination (1-30)
  round: text("round"), // Old: 'flag', 'capital', 'culture', 'geography', 'advanced'
  
  ageGroup: text("age_group").notNull(), // '5-6', '7-8', '9-10', '11-12', '12-13'
  topic: text("topic").notNull(), // NEW topics: 'culture_food_music', 'math', 'science', 'language', 'history', 'toys', 'kids_hobbies', 'flag', 'landmark', 'video_intro', 'video_outro'
  difficulty: text("difficulty").notNull(), // 'easy', 'medium', 'hard'
  topicTier: text("topic_tier"), // Optional: 'beginner', 'intermediate', 'expert'
});

// User progress tracking
export const userProgress = pgTable("user_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  destinationId: varchar("destination_id").notNull().references(() => destinations.id, { onDelete: "cascade" }),
  
  // NEW: 10-question sequence tracking
  currentQuestion: integer("current_question").notNull().default(0), // 0-10 (0 = not started)
  questionsCompleted: json("questions_completed").default(sql`'[]'::json`), // Array of completed question numbers [1,2,3...]
  
  completed: boolean("completed").notNull().default(false),
  completedAt: timestamp("completed_at"),
  attemptsCount: integer("attempts_count").notNull().default(0),
  
  // LEGACY: Keep for migration compatibility (will be removed later)
  currentStep: integer("current_step"), // Old: 0-10
  round: text("round"), // Old: Current round for this destination
  roundStatus: text("round_status"), // Old: 'locked', 'in_progress', 'completed'
  roundsCompleted: json("rounds_completed"), // Old: Array of completed rounds with timestamps
});

// Inventory system for outfits and items
export const inventory = pgTable("inventory", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  itemId: text("item_id").notNull(), // outfit id or item id
  itemType: text("item_type").notNull(), // 'outfit', 'accessory'
  acquired: boolean("acquired").notNull().default(false),
  acquiredAt: timestamp("acquired_at"),
  source: text("source").notNull(), // 'default', 'destination', 'purchase'
});

// Virtual store items
export const storeItems = pgTable("store_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  itemId: text("item_id").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  itemType: text("item_type").notNull(), // 'outfit', 'accessory'
  price: integer("price").notNull(), // In app currency or cents
  imagePath: text("image_path"),
  available: boolean("available").notNull().default(true),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  character: one(characters),
  progress: many(userProgress),
  inventory: many(inventory),
}));

export const charactersRelations = relations(characters, ({ one }) => ({
  user: one(users, {
    fields: [characters.userId],
    references: [users.id],
  }),
}));

export const destinationsRelations = relations(destinations, ({ many }) => ({
  questions: many(questions),
  progress: many(userProgress),
}));

export const questionsRelations = relations(questions, ({ one }) => ({
  destination: one(destinations, {
    fields: [questions.destinationId],
    references: [destinations.id],
  }),
}));

export const userProgressRelations = relations(userProgress, ({ one }) => ({
  user: one(users, {
    fields: [userProgress.userId],
    references: [users.id],
  }),
  destination: one(destinations, {
    fields: [userProgress.destinationId],
    references: [destinations.id],
  }),
}));

export const inventoryRelations = relations(inventory, ({ one }) => ({
  user: one(users, {
    fields: [inventory.userId],
    references: [users.id],
  }),
}));

// Insert schemas for Zod validation
export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  parentEmail: true,
});

export const insertCharacterSchema = createInsertSchema(characters).omit({
  id: true,
  createdAt: true,
}).extend({
  name: z.string().min(1).max(50),
  gender: z.enum(['male', 'female', 'neutral']),
  skinTone: z.enum(['tone1', 'tone2', 'tone3', 'tone4', 'tone5', 'tone6']),
  currentOutfit: z.string(),
  skinToneUuid: z.string().uuid().optional(),
  genderUuid: z.string().uuid().optional(),
  outfitUuid: z.string().uuid().optional(),
  hairUuid: z.string().uuid().optional(),
  ageGroup: z.enum(['5-6', '7-8', '9-10', '11-12', '12-13']).optional(),
});

export const insertDestinationSchema = createInsertSchema(destinations).omit({
  id: true,
});

export const insertQuestionSchema = createInsertSchema(questions).omit({
  id: true,
}).extend({
  ageGroup: z.enum(['5-6', '7-8', '9-10', '11-12', '12-13']),
  topic: z.enum(['capital_city', 'famous_city', 'food', 'currency', 'language', 'clothing', 'animals', 'weather', 'culture', 'landmarks', 'country_info', 'city_info', 'math', 'english', 'geography', 'science', 'history', 'culture_food_music', 'toys', 'kids_hobbies', 'flag', 'video_intro', 'video_outro']),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  round: z.enum(['flag', 'capital', 'culture', 'geography', 'advanced']).optional(),
});

export const insertProgressSchema = createInsertSchema(userProgress).omit({
  id: true,
  completedAt: true,
}).extend({
  roundStatus: z.enum(['locked', 'in_progress', 'completed']).optional(),
});

export const insertInventorySchema = createInsertSchema(inventory).omit({
  id: true,
  acquiredAt: true,
});

export const insertStoreItemSchema = createInsertSchema(storeItems).omit({
  id: true,
});

// Age-based question system types
export type AgeGroup = '5-6' | '7-8' | '9-10' | '11-12' | '12-13';
export type QuestionTopic = 'capital_city' | 'famous_city' | 'food' | 'currency' | 'language' | 'clothing' | 'animals' | 'weather' | 'culture' | 'landmarks' | 'country_info' | 'city_info' | 'math' | 'english' | 'geography' | 'science' | 'history' | 'culture_food_music' | 'toys' | 'kids_hobbies' | 'flag' | 'video_intro' | 'video_outro';
export type QuestionDifficulty = 'easy' | 'medium' | 'hard';

// Round-based progression types
export type LearningRound = 'flag' | 'capital' | 'culture' | 'geography' | 'advanced';
export type RoundStatus = 'locked' | 'in_progress' | 'completed';

// Type exports
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpsertUser = typeof users.$inferInsert;

export type Character = typeof characters.$inferSelect;
export type InsertCharacter = z.infer<typeof insertCharacterSchema>;

export type Destination = typeof destinations.$inferSelect;
export type InsertDestination = z.infer<typeof insertDestinationSchema>;

export type Question = typeof questions.$inferSelect;
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;

export type UserProgress = typeof userProgress.$inferSelect;
export type InsertUserProgress = z.infer<typeof insertProgressSchema>;

export type Inventory = typeof inventory.$inferSelect;
export type InsertInventory = z.infer<typeof insertInventorySchema>;

export type StoreItem = typeof storeItems.$inferSelect;
export type InsertStoreItem = z.infer<typeof insertStoreItemSchema>;

// Database insert types (for storage layer) - use Drizzle's native inference
export type DestinationInsertDb = typeof destinations.$inferInsert;
export type QuestionInsertDb = typeof questions.$inferInsert;
