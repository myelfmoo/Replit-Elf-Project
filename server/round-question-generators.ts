import { COUNTRIES_DATA, getAllCountries, type CountryData } from '../shared/countries-data';
import { generateAgeAppropriateQuestion } from './age-question-generators';
import type { AgeGroup, LearningRound, QuestionTopic, QuestionDifficulty, Destination } from '../shared/schema';

type RoundQuestion = {
  questionText: string;
  questionType?: string;
  correctAnswer: string;
  options: string[];
  hintText: string;
  round: LearningRound;
  ageGroup: AgeGroup;
  topic: QuestionTopic;
  difficulty: QuestionDifficulty;
  topicTier?: string;
  apiSource?: string;
  mediaPath?: string;
};

/**
 * Main function to generate questions based on round
 */
export async function generateRoundBasedQuestion(
  round: LearningRound,
  ageGroup: AgeGroup,
  destinationData: Destination & { countrySlug?: string },
  specificTopic?: QuestionTopic  // NEW: Optional specific topic for advanced rounds
): Promise<RoundQuestion> {
  switch (round) {
    case 'flag':
      return generateFlagQuestion(ageGroup, destinationData);
    case 'capital':
      return generateCapitalQuestion(ageGroup, destinationData);
    case 'culture':
    case 'geography':
    case 'advanced':
      return generateAdvancedQuestion(round, ageGroup, destinationData, specificTopic);
    default:
      throw new Error(`Unknown round: ${round}`);
  }
}

/**
 * Round 1: Flag Recognition Questions
 */
function generateFlagQuestion(ageGroup: AgeGroup, destination: Destination & { countrySlug?: string }): RoundQuestion {
  const countrySlug = destination.countrySlug || guessCountrySlug(destination);
  const countryData = COUNTRIES_DATA[countrySlug];
  
  if (!countryData) {
    throw new Error(`Country data not found for: ${countrySlug}`);
  }

  const allCountries = getAllCountries();
  const wrongOptions = allCountries
    .filter(c => c.id !== countrySlug)
    .sort(() => 0.5 - Math.random())
    .slice(0, 3)
    .map(c => c.countryCode);

  const difficulty = getDifficultyForAge(ageGroup);
  
  return {
    questionText: `What is the flag of ${countryData.name}?`,
    questionType: 'flag_recognition',
    correctAnswer: countryData.countryCode,
    options: shuffleArray([countryData.countryCode, ...wrongOptions]),
    hintText: getAgeFlagHint(ageGroup, countryData),
    round: 'flag',
    ageGroup,
    topic: 'geography',
    difficulty,
    topicTier: 'visual_recognition'
  };
}

/**
 * Round 2: Capital City Questions
 */
function generateCapitalQuestion(ageGroup: AgeGroup, destination: Destination & { countrySlug?: string }): RoundQuestion {
  const countrySlug = destination.countrySlug || guessCountrySlug(destination);
  const countryData = COUNTRIES_DATA[countrySlug];
  
  if (!countryData) {
    throw new Error(`Country data not found for: ${countrySlug}`);
  }

  const allCountries = getAllCountries();
  const wrongOptions = allCountries
    .filter(c => c.id !== countrySlug)
    .sort(() => 0.5 - Math.random())
    .slice(0, 3)
    .map(c => c.capital);

  const difficulty = getDifficultyForAge(ageGroup);
  
  return {
    questionText: `What is the capital of ${countryData.name}?`,
    questionType: 'multiple_choice',
    correctAnswer: countryData.capital,
    options: shuffleArray([countryData.capital, ...wrongOptions]),
    hintText: getAgeCapitalHint(ageGroup, countryData),
    round: 'capital',
    ageGroup,
    topic: 'geography',
    difficulty,
    topicTier: 'factual_knowledge'
  };
}

/**
 * Round 3+: Advanced Topic Questions (uses existing generators)
 */
async function generateAdvancedQuestion(
  round: LearningRound,
  ageGroup: AgeGroup,
  destinationData: Destination,
  specificTopic?: QuestionTopic  // NEW: Optional specific topic
): Promise<RoundQuestion> {
  // For Round 1, use ONLY country-specific topics (no generic geography/world questions)
  const topicMap: Record<LearningRound, QuestionTopic[]> = {
    flag: [],
    capital: [],
    culture: ['culture', 'country_info', 'city_info'],
    geography: ['country_info', 'city_info'],  // Changed from generic 'geography' to country-specific topics
    advanced: ['math', 'english', 'science', 'history']
  };

  // Use specific topic if provided, otherwise randomly select from round's topics
  const topic = specificTopic || (() => {
    const topics = topicMap[round] || topicMap.advanced;
    return topics[Math.floor(Math.random() * topics.length)];
  })();

  const ageQuestion = await generateAgeAppropriateQuestion(ageGroup, topic, destinationData);

  return {
    ...ageQuestion,
    round,
    topicTier: 'advanced_learning'
  };
}

/**
 * Helper functions
 */
function getDifficultyForAge(ageGroup: AgeGroup): QuestionDifficulty {
  const difficultyMap: Record<AgeGroup, QuestionDifficulty> = {
    '5-6': 'easy',
    '7-8': 'easy',
    '9-10': 'medium',
    '11-12': 'medium',
    '12-13': 'hard'
  };
  return difficultyMap[ageGroup];
}

function shuffleArray<T>(array: T[]): T[] {
  return array.sort(() => 0.5 - Math.random());
}

const DESTINATION_TO_COUNTRY_SLUG: Record<string, string> = {
  'UAE': 'united-arab-emirates',
  'United Arab Emirates': 'united-arab-emirates',
  'France': 'france',
  'Japan': 'japan',
  'United States': 'united-states',
  'USA': 'united-states',
  'United States of America': 'united-states',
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
  'Thailand': 'thailand'
};

function guessCountrySlug(destination: Destination): string {
  const slug = DESTINATION_TO_COUNTRY_SLUG[destination.country] || 
                DESTINATION_TO_COUNTRY_SLUG[destination.name] ||
                destination.country.toLowerCase().replace(/\s+/g, '-');
  
  if (!COUNTRIES_DATA[slug]) {
    console.warn(`No country data found for: ${destination.country}, using fallback`);
  }
  
  return slug;
}

function getAgeFlagHint(ageGroup: AgeGroup, country: CountryData): string {
  const hintMap: Record<AgeGroup, string> = {
    '5-6': `Look at the colors in the flag! ${country.name}'s flag has special colors.`,
    '7-8': `Think about ${country.name}. The flag has ${country.difficulty === 'beginner' ? 'simple' : 'unique'} colors and shapes.`,
    '9-10': `${country.name} is in ${country.continent}. Look for patterns in the flag design.`,
    '11-12': `The flag represents ${country.name}'s culture and history. Consider the continent: ${country.continent}.`,
    '12-13': `Analyze the flag's symbolism. ${country.name} is located in ${country.continent}.`
  };
  return hintMap[ageGroup];
}

function getAgeCapitalHint(ageGroup: AgeGroup, country: CountryData): string {
  const hintMap: Record<AgeGroup, string> = {
    '5-6': `The capital is a big, important city in ${country.name}.`,
    '7-8': `${country.capital} is where the government of ${country.name} is located.`,
    '9-10': `${country.capital} is the political center of ${country.name}, located in ${country.continent}.`,
    '11-12': `Consider ${country.name}'s geography. The capital ${country.capital} is a major city in ${country.continent}.`,
    '12-13': `The capital of ${country.name} is ${country.capital}, a key political and cultural hub in ${country.continent}.`
  };
  return hintMap[ageGroup];
}
