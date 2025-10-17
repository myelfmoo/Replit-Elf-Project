/**
 * Question Seeding System
 * Generates age-appropriate questions for all destinations
 */

import { buildTenQuestionSequence } from './round-question-generators';
import { db } from './db';
import { destinations, questions } from '@shared/schema';
import type { AgeGroup, Destination } from '@shared/schema';
import { eq, and } from 'drizzle-orm';

const AGE_GROUPS: AgeGroup[] = ['5-6', '7-8', '9-10', '11-12', '12-13'];

interface SeedingResult {
  destinationName: string;
  ageGroup: string;
  questionsGenerated: number;
  success: boolean;
  error?: string;
}

/**
 * Seed questions for a single destination-age group combination using 10-question sequence
 */
async function seedQuestionsForDestinationAgeGroup(
  destination: Destination,
  ageGroup: AgeGroup,
  forceReseed: boolean
): Promise<SeedingResult> {
  try {
    // Check if questions already exist for this destination + age group
    const existingQuestions = await db
      .select()
      .from(questions)
      .where(
        and(
          eq(questions.destinationId, destination.id),
          eq(questions.ageGroup, ageGroup)
        )
      );

    if (existingQuestions.length > 0 && !forceReseed) {
      console.log(`  ⏭️  Skipping ${destination.name} (${ageGroup}) - ${existingQuestions.length} questions already exist`);
      return {
        destinationName: destination.name,
        ageGroup,
        questionsGenerated: existingQuestions.length,
        success: true,
      };
    }

    // Use transaction for atomic force reseed
    const result = await db.transaction(async (tx) => {
      // Delete existing questions if force reseeding (inside transaction)
      if (existingQuestions.length > 0 && forceReseed) {
        await tx
          .delete(questions)
          .where(
            and(
              eq(questions.destinationId, destination.id),
              eq(questions.ageGroup, ageGroup)
            )
          );
        console.log(`  🗑️  Deleted ${existingQuestions.length} existing questions for ${destination.name} (${ageGroup})`);
      }

      // Generate 10-question sequence using the new generator
      const questionSequence = await buildTenQuestionSequence(destination, ageGroup);

      // Insert all 10 questions
      let successfulInserts = 0;
      const failedQuestions: number[] = [];

      for (const question of questionSequence) {
        try {
          await tx.insert(questions).values({
            destinationId: destination.id,
            questionText: question.questionText,
            questionType: question.questionType || 'multiple_choice',
            correctAnswer: question.correctAnswer,
            options: question.options,
            hintText: question.hintText,
            questionOrder: question.questionOrder,  // NEW: Use questionOrder (1-10)
            videoType: question.videoType || null,  // NEW: Video type
            videoScript: question.videoScript || null,  // NEW: Video script
            ageGroup: question.ageGroup,
            topic: question.topic,
            difficulty: question.difficulty,
            matchingPairs: question.matchingPairs || null,
            cryptogramLetters: question.cryptogramLetters || null,
            mediaPath: question.mediaPath || null,
            // Word game fields
            wordSearchGrid: question.wordSearchGrid || null,
            wordSearchWordList: question.wordSearchWordList || null,
            crosswordGrid: question.crosswordGrid || null,
            crosswordClues: question.crosswordClues || null,
            hangmanWord: question.hangmanWord || null,
            hangmanHint: question.hangmanHint || null,
            boggleBoard: question.boggleBoard || null,
            boggleValidWords: question.boggleValidWords || null,
            typingPrompt: question.typingPrompt || null,
            typingTargetWords: question.typingTargetWords || null,
          });

          successfulInserts++;
        } catch (error) {
          console.error(`  ❌ Failed to insert question ${question.questionOrder} for ${destination.name} (${ageGroup}):`, error);
          failedQuestions.push(question.questionOrder);
        }
      }

      // Verify we have all 10 questions - if not, transaction will rollback
      if (successfulInserts < 10) {
        throw new Error(
          `Only ${successfulInserts}/10 questions generated for ${destination.name} (${ageGroup}). ` +
          `Failed questions: ${failedQuestions.join(', ')}`
        );
      }

      return successfulInserts;
    });

    console.log(`  ✅ Successfully seeded ${result} questions for ${destination.name} (${ageGroup})`);
    return {
      destinationName: destination.name,
      ageGroup,
      questionsGenerated: result,
      success: true,
    };

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`  ❌ Error seeding questions for ${destination.name} (${ageGroup}):`, errorMessage);
    return {
      destinationName: destination.name,
      ageGroup,
      questionsGenerated: 0,
      success: false,
      error: errorMessage,
    };
  }
}

/**
 * Seed questions for a single destination (all age groups)
 */
async function seedQuestionsForDestination(
  destination: Destination,
  options: { forceReseed?: boolean } = {}
): Promise<SeedingResult[]> {
  const { forceReseed = false } = options;
  const results: SeedingResult[] = [];

  for (const ageGroup of AGE_GROUPS) {
    const result = await seedQuestionsForDestinationAgeGroup(
      destination,
      ageGroup,
      forceReseed
    );
    results.push(result);
  }

  return results;
}

/**
 * Seed questions for all destinations
 */
async function seedAllQuestions(options: { forceReseed?: boolean } = {}): Promise<{
  success: boolean;
  message: string;
  stats: {
    totalDestinations: number;
    totalQuestionsCreated: number;
    failedDestinations: Array<{
      destinationName: string;
      ageGroup: string;
      questionsGenerated: number;
      error?: string;
    }>;
  };
}> {
  console.log('🌍 Starting question seeding...');
  console.log(`Options: ${options.forceReseed ? 'Force Reseed' : 'Skip Existing'}`);
  
  try {
    // Fetch all destinations
    const allDestinations = await db.select().from(destinations);
    
    if (allDestinations.length === 0) {
      console.log('⚠️  No destinations found. Please seed destinations first.');
      return {
        success: false,
        message: 'No destinations found',
        stats: {
          totalDestinations: 0,
          totalQuestionsCreated: 0,
          failedDestinations: [],
        },
      };
    }

    console.log(`📍 Found ${allDestinations.length} destinations`);

    // Get initial question count
    const initialQuestions = await db.select().from(questions);
    const initialCount = initialQuestions.length;

    // Track all results
    const allResults: SeedingResult[] = [];
    const failedDestinations: Array<{
      destinationName: string;
      ageGroup: string;
      questionsGenerated: number;
      error?: string;
    }> = [];

    // Seed questions for each destination
    for (const destination of allDestinations) {
      console.log(`\n📌 Processing: ${destination.name} (${destination.country})`);
      const results = await seedQuestionsForDestination(destination, options);
      allResults.push(...results);
      
      // Collect failures
      for (const result of results) {
        if (!result.success) {
          failedDestinations.push({
            destinationName: result.destinationName,
            ageGroup: result.ageGroup,
            questionsGenerated: result.questionsGenerated,
            error: result.error,
          });
        }
      }
    }

    // Get final question count
    const finalQuestions = await db.select().from(questions);
    const finalCount = finalQuestions.length;
    const questionsCreated = finalCount - initialCount;

    // Calculate success/failure summary
    const successfulResults = allResults.filter(r => r.success);
    const failedResults = allResults.filter(r => !r.success);

    console.log('\n✨ Question seeding complete!');
    console.log(`📊 Stats:`);
    console.log(`   - Destinations processed: ${allDestinations.length}`);
    console.log(`   - Successful seedings: ${successfulResults.length}/${allResults.length}`);
    console.log(`   - Failed seedings: ${failedResults.length}/${allResults.length}`);
    console.log(`   - Questions created: ${questionsCreated}`);
    console.log(`   - Total questions in DB: ${finalCount}`);
    console.log(`   - Expected per destination: ${AGE_GROUPS.length * 10} (${AGE_GROUPS.length} age groups × 10 questions)`);

    if (failedDestinations.length > 0) {
      console.log('\n⚠️  Failed destinations:');
      failedDestinations.forEach(failure => {
        console.log(`   - ${failure.destinationName} (${failure.ageGroup}): ${failure.questionsGenerated}/30 questions - ${failure.error}`);
      });
    }

    const hasFailures = failedDestinations.length > 0;

    return {
      success: !hasFailures,
      message: hasFailures 
        ? `Question seeding completed with ${failedDestinations.length} failures` 
        : 'Question seeding completed successfully',
      stats: {
        totalDestinations: allDestinations.length,
        totalQuestionsCreated: questionsCreated,
        failedDestinations,
      },
    };

  } catch (error) {
    console.error('❌ Fatal error during question seeding:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error',
      stats: {
        totalDestinations: 0,
        totalQuestionsCreated: 0,
        failedDestinations: [],
      },
    };
  }
}

// Export for use in routes or run directly
export { seedQuestionsForDestination, seedAllQuestions };
