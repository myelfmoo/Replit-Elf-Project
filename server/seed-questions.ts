/**
 * Question Seeding System
 * Generates age-appropriate questions for all destinations
 */

import { generateRoundBasedQuestion } from './round-question-generators';
import { db } from './db';
import { destinations, questions } from '@shared/schema';
import type { AgeGroup, LearningRound, Destination, QuestionTopic } from '@shared/schema';
import { eq, and } from 'drizzle-orm';

// Round distribution: 10 questions for round 1, 5 each for rounds 2-5 = 30 total questions per age group
// Round 1: Flag question (map marker) + 9 country questions (all tagged as 'flag' round)
// Each entry specifies a round and optional specific topic
const ROUND_DISTRIBUTION: Array<{round: LearningRound, topic?: QuestionTopic, forceRound?: LearningRound}> = [
  // Round 1: Flag + Country Knowledge (10 questions - all tagged as 'flag' round)
  // First question is the flag/map marker, then 9 questions about the country
  { round: 'flag' },                                    // Question 1: Flag (the map marker/award)
  { round: 'capital', forceRound: 'flag' },             // Question 2-4: Capital questions (tagged as flag round)
  { round: 'capital', forceRound: 'flag' },
  { round: 'capital', forceRound: 'flag' },
  { round: 'culture', forceRound: 'flag' },             // Question 5-7: Culture questions (tagged as flag round)
  { round: 'culture', forceRound: 'flag' },
  { round: 'culture', forceRound: 'flag' },
  { round: 'geography', forceRound: 'flag' },           // Question 8-10: Geography questions (tagged as flag round)
  { round: 'geography', forceRound: 'flag' },
  { round: 'geography', forceRound: 'flag' },
  
  // Round 2: Capital Cities (5 questions)
  { round: 'capital' },
  { round: 'capital' },
  { round: 'capital' },
  { round: 'capital' },
  { round: 'capital' },
  
  // Round 3: Culture (5 questions)
  { round: 'culture' },
  { round: 'culture' },
  { round: 'culture' },
  { round: 'culture' },
  { round: 'culture' },
  
  // Round 4: Geography (5 questions)
  { round: 'geography' },
  { round: 'geography' },
  { round: 'geography' },
  { round: 'geography' },
  { round: 'geography' },
  
  // Round 5: Advanced Topics (5 questions - mixed subjects)
  { round: 'advanced', topic: 'math' },
  { round: 'advanced', topic: 'english' },
  { round: 'advanced', topic: 'science' },
  { round: 'advanced', topic: 'history' },
  { round: 'advanced', topic: 'math' },  // 5th question
];

const AGE_GROUPS: AgeGroup[] = ['5-6', '7-8', '9-10', '11-12', '12-13'];

interface SeedingResult {
  destinationName: string;
  ageGroup: string;
  questionsGenerated: number;
  success: boolean;
  error?: string;
}

/**
 * Helper function to infer country slug from destination
 */
function inferCountrySlug(destination: Destination): string {
  // Map destination names/countries to countries-data slugs
  const mapping: Record<string, string> = {
    'Dubai': 'united-arab-emirates',
    'Paris': 'france',
    'Tokyo': 'japan',
    'Washington, D.C.': 'united-states',
    'Rio de Janeiro': 'brazil',
    'Cairo': 'egypt',
    'Sydney': 'australia',
    'Mumbai': 'india',
    'Nairobi': 'kenya',
    'Mexico City': 'mexico',
    'Beijing': 'china',
    'Rome': 'italy',
    'Toronto': 'canada',
    'Cape Town': 'south-africa',
    'Bangkok': 'thailand',
    'UAE': 'united-arab-emirates',
    'United Arab Emirates': 'united-arab-emirates',
    'France': 'france',
    'Japan': 'japan',
    'United States': 'united-states',
    'USA': 'united-states',
    'Brazil': 'brazil',
    'Egypt': 'egypt',
    'Australia': 'australia',
    'India': 'india',
    'Kenya': 'kenya',
    'Mexico': 'mexico',
    'China': 'china',
    'Italy': 'italy',
    'Canada': 'canada',
    'South Africa': 'south-africa',
    'Thailand': 'thailand',
  };
  
  return mapping[destination.name] || 
         mapping[destination.country] || 
         destination.country.toLowerCase().replace(/\s+/g, '-');
}

/**
 * Seed questions for a single destination-age group combination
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

      // Track successful insertions for proper stepOrder assignment
      let successfulInserts = 0;
      const failedTopics: string[] = [];

      // Prepare destination with country slug for round generators
      const destinationWithSlug = {
        ...destination,
        countrySlug: inferCountrySlug(destination)
      };

      // Generate questions based on round distribution
      let stepOrder = 1;

      for (const roundConfig of ROUND_DISTRIBUTION) {
        try {
          // Use round-based generator with optional specific topic
          const question = await generateRoundBasedQuestion(
            roundConfig.round,
            ageGroup,
            destinationWithSlug,
            roundConfig.topic  // Pass specific topic if defined (for advanced rounds)
          );

          await tx.insert(questions).values({
            destinationId: destination.id,
            questionText: question.questionText,
            questionType: question.questionType || 'multiple_choice',
            correctAnswer: question.correctAnswer,
            options: question.options,
            hintText: question.hintText,
            stepOrder: stepOrder,
            ageGroup: question.ageGroup,
            topic: question.topic,
            difficulty: question.difficulty,
            round: roundConfig.forceRound || question.round,  // Use forceRound if specified, otherwise use question's round
            topicTier: question.topicTier,   // Topic tier field
            mediaPath: question.mediaPath,   // Media path if present
          });

          stepOrder++;
          successfulInserts++;
        } catch (error) {
          const topicLabel = roundConfig.topic ? `${roundConfig.round}:${roundConfig.topic}` : roundConfig.round;
          console.error(`  ❌ Failed to generate ${topicLabel} question for ${destination.name} (${ageGroup}):`, error);
          failedTopics.push(topicLabel);
        }
      }

      // Verify we have all 30 questions (10 for round 1, 5 each for rounds 2-5) - if not, transaction will rollback
      if (successfulInserts < 30) {
        throw new Error(
          `Only ${successfulInserts}/30 questions generated for ${destination.name} (${ageGroup}). ` +
          `Failed topics: ${failedTopics.join(', ')}`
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
    console.log(`   - Expected per destination: ${AGE_GROUPS.length * 30} (${AGE_GROUPS.length} age groups × 30 questions)`);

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
