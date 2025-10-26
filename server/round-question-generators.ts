/**
 * 10-Question Sequence Generator
 * Creates a structured sequence of 10 educational questions per destination
 * 
 * Q1: Video intro (Head Elf explains region)
 * Q2-8: 7 randomized educational topics
 * Q9: Flag recognition question
 * Q10: Video outro (Head Elf reveals destination and fun facts)
 */

import { COUNTRIES_DATA, getAllCountries, type CountryData } from '../shared/countries-data';
import { generateAgeAppropriateQuestion } from './age-question-generators';
import type { WordGameType } from './word-game-generators';
import type { AgeGroup, QuestionTopic, QuestionDifficulty, Destination } from '../shared/schema';

export type TenQuestionSequenceItem = {
  questionText: string;
  questionType: string;
  correctAnswer: string;
  options: string[];
  hintText: string;
  questionOrder: number; // 1-10
  videoType?: 'intro' | 'outro' | null;
  videoScript?: string;
  ageGroup: AgeGroup;
  topic: QuestionTopic;
  difficulty: QuestionDifficulty;
  matchingPairs?: {left: string, right: string}[];
  cryptogramLetters?: string;
  mediaPath?: string;
  // Word game fields
  wordSearchGrid?: string[][];
  wordSearchWordList?: string[];
  crosswordGrid?: {row: number, col: number, letter: string, clueNum?: number}[];
  crosswordClues?: {num: number, direction: 'across'|'down', clue: string, answer: string}[];
  hangmanWord?: string;
  hangmanHint?: string;
  boggleBoard?: string[][];
  boggleValidWords?: string[];
  typingPrompt?: string;
  typingTargetWords?: string[];
};

/**
 * Topic Registry - Maps topics to their question generators
 * 7 topics for Q2-8: Culture/Food/Music, Math, Science, Language, History, Toys, Kids Hobbies
 */
const SEVEN_CORE_TOPICS: QuestionTopic[] = [
  'culture_food_music',
  'math',
  'science',
  'language',
  'history',
  'toys',
  'kids_hobbies'
];

/**
 * Age Restriction Checker
 * For age 5-6: Only allow sight word puzzles, no cryptograms/brain teasers
 */
function isQuestionTypeAllowedForAge(questionType: string, ageGroup: AgeGroup): boolean {
  if (ageGroup === '5-6') {
    const forbiddenTypes = ['cryptogram', 'rebus', 'word_scramble', 'anagram', 'brain_teaser', 'logic'];
    return !forbiddenTypes.includes(questionType);
  }
  return true;
}

/**
 * Generate Video Intro Script (Q1)
 * Head Elf explains the region: weather, land type, direction
 */
function generateIntroVideoScript(destination: Destination, countryData?: CountryData): string {
  const country = destination.country;
  const greeting = destination.greeting || 'Hello';
  
  const weatherDescriptions = [
    'warm and sunny',
    'tropical and beautiful',
    'temperate and pleasant',
    'varied and interesting',
    'diverse across regions'
  ];
  
  const landTypes = [
    'mountains and valleys',
    'coastlines and beaches',
    'deserts and plains',
    'forests and rivers',
    'cities and countryside'
  ];
  
  const weather = weatherDescriptions[Math.floor(Math.random() * weatherDescriptions.length)];
  const land = landTypes[Math.floor(Math.random() * landTypes.length)];
  const continent = countryData?.continent || 'a distant land';
  
  return `🎅 Ho ho ho! Welcome, young explorer! I'm the Head Elf, and I'm so excited to take you on a magical journey today! 
  
We're flying to a wonderful place in ${continent}! This special country has ${weather} weather and amazing ${land}. 
  
The people here greet each other by saying "${greeting}" - isn't that neat? Get ready to learn some amazing things about this incredible destination! 
  
Let's start our adventure! 🌍✨`;
}

/**
 * Generate Video Outro Script (Q10)
 * Head Elf reveals the destination and shares fun facts
 */
function generateOutroVideoScript(destination: Destination, countryData?: CountryData): string {
  const country = destination.country;
  const cityName = destination.name;
  const funFacts = destination.funFacts || countryData?.culturalFacts || [
    'This is an amazing place to visit!',
    'The people here are very friendly!',
    'There is so much to learn about this culture!'
  ];
  
  const selectedFacts = funFacts.slice(0, 3).join('\n\n🌟 ');
  
  return `🎉 Congratulations, amazing explorer! You did it! 
  
You've just learned all about ${cityName} in ${country}! Wasn't that exciting?
  
Here are some super cool facts to remember:

🌟 ${selectedFacts}

You've earned your explorer badge for ${country}! I'm so proud of you! Keep exploring and learning - the world is full of wonderful surprises! 
  
Until our next adventure! 🎅✨🗺️`;
}

/**
 * Generate Flag Recognition Question (Q9)
 * Multiple choice with country flag images
 */
async function generateFlagQuestion(
  ageGroup: AgeGroup,
  destination: Destination,
  countryData?: CountryData
): Promise<TenQuestionSequenceItem> {
  const country = countryData?.name || destination.country;
  const correctFlag = countryData?.countryCode || destination.countryCode || 'us';
  
  // Get wrong options from other countries
  const allCountries = getAllCountries();
  const wrongOptions = allCountries
    .filter(c => c.countryCode !== correctFlag)
    .sort(() => 0.5 - Math.random())
    .slice(0, 3)
    .map(c => c.countryCode);
  
  const options = shuffleArray([correctFlag, ...wrongOptions]);
  const difficulty = getDifficultyForAge(ageGroup);
  
  return {
    questionText: `Which flag belongs to ${country}?`,
    questionType: 'flag_recognition',
    correctAnswer: correctFlag,
    options,
    hintText: getAgeFlagHint(ageGroup, country, countryData),
    questionOrder: 9,
    videoType: null,
    ageGroup,
    topic: 'flag',
    difficulty,
  };
}

/**
 * Main Function: Build 10-Question Sequence
 * Orchestrates the creation of all 10 questions in order
 */
export async function buildTenQuestionSequence(
  destination: Destination,
  ageGroup: AgeGroup
): Promise<TenQuestionSequenceItem[]> {
  const countrySlug = guessCountrySlug(destination);
  const countryData = COUNTRIES_DATA[countrySlug];
  
  const sequence: TenQuestionSequenceItem[] = [];
  
  // Q1: Video Intro
  sequence.push({
    questionText: 'Watch the Head Elf introduce our destination!',
    questionType: 'video',
    correctAnswer: 'watched',
    options: ['Continue'],
    hintText: 'Pay attention to what the Head Elf tells you!',
    questionOrder: 1,
    videoType: 'intro',
    videoScript: generateIntroVideoScript(destination, countryData),
    ageGroup,
    topic: 'video_intro',
    difficulty: 'easy',
  });
  
  // Q2-8: Seven randomized educational topics
  const shuffledTopics = shuffleArray([...SEVEN_CORE_TOPICS]);
  const usedGameTypes: WordGameType[] = []; // Track word game types for variety
  
  for (let i = 0; i < 7; i++) {
    const topic = shuffledTopics[i];
    const questionOrder = i + 2; // Q2 through Q8
    
    try {
      const generatedQuestion = await generateAgeAppropriateQuestion(
        ageGroup,
        topic,
        destination,
        usedGameTypes
      );
      
      // Track word game type if this was a word game
      if (generatedQuestion.questionType && 
          ['word_search', 'crossword', 'hangman', 'boggle', 'typing_adventure'].includes(generatedQuestion.questionType)) {
        usedGameTypes.push(generatedQuestion.questionType as WordGameType);
      }
      
      // Age restriction check for 5-6 year olds
      const questionType = generatedQuestion.questionType || 'multiple_choice';
      if (!isQuestionTypeAllowedForAge(questionType, ageGroup)) {
        // Regenerate as simple multiple choice if forbidden type
        const fallbackQuestion = await generateAgeAppropriateQuestion(
          ageGroup,
          'math', // Safe fallback
          destination,
          usedGameTypes
        );
        sequence.push({
          ...fallbackQuestion,
          questionType: fallbackQuestion.questionType || 'multiple_choice',
          questionOrder,
          videoType: null,
        });
      } else {
        sequence.push({
          ...generatedQuestion,
          questionType: questionType,
          questionOrder,
          videoType: null,
        });
      }
    } catch (error) {
      console.error(`Error generating question for topic ${topic}:`, error);
      // Fallback question
      sequence.push({
        questionText: 'What is 2 + 2?',
        questionType: 'multiple_choice',
        correctAnswer: '4',
        options: ['3', '4', '5', '6'],
        hintText: 'Count on your fingers!',
        questionOrder,
        videoType: null,
        ageGroup,
        topic: 'math',
        difficulty: 'easy',
      });
    }
  }
  
  // Q9: Flag Recognition
  const flagQuestion = await generateFlagQuestion(ageGroup, destination, countryData);
  sequence.push(flagQuestion);
  
  // Q10: Video Outro
  sequence.push({
    questionText: 'Watch the Head Elf reveal our amazing destination!',
    questionType: 'video',
    correctAnswer: 'watched',
    options: ['Finish'],
    hintText: 'Congratulations on completing this journey!',
    questionOrder: 10,
    videoType: 'outro',
    videoScript: generateOutroVideoScript(destination, countryData),
    ageGroup,
    topic: 'video_outro',
    difficulty: 'easy',
  });
  
  return sequence;
}

/**
 * Helper Functions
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
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

const DESTINATION_TO_COUNTRY_SLUG: Record<string, string> = {
  'UAE': 'united-arab-emirates',
  'United Arab Emirates': 'united-arab-emirates',
  'Dubai': 'united-arab-emirates',
  'France': 'france',
  'Paris': 'france',
  'Japan': 'japan',
  'Tokyo': 'japan',
  'United States': 'united-states',
  'USA': 'united-states',
  'United States of America': 'united-states',
  'Washington, D.C.': 'united-states',
  'Brazil': 'brazil',
  'Rio de Janeiro': 'brazil',
  'Egypt': 'egypt',
  'Cairo': 'egypt',
  'Australia': 'australia',
  'Sydney': 'australia',
  'India': 'india',
  'Mumbai': 'india',
  'New Delhi': 'india',
  'Kenya': 'kenya',
  'Nairobi': 'kenya',
  'Mexico': 'mexico',
  'Mexico City': 'mexico',
  'China': 'china',
  'Beijing': 'china',
  'Italy': 'italy',
  'Rome': 'italy',
  'Canada': 'canada',
  'Toronto': 'canada',
  'South Africa': 'south-africa',
  'Cape Town': 'south-africa',
  'Thailand': 'thailand',
  'Bangkok': 'thailand',
};

function guessCountrySlug(destination: Destination): string {
  const slug = DESTINATION_TO_COUNTRY_SLUG[destination.name] || 
                DESTINATION_TO_COUNTRY_SLUG[destination.country] ||
                destination.country.toLowerCase().replace(/\s+/g, '-');
  
  if (!COUNTRIES_DATA[slug]) {
    console.warn(`No country data found for: ${destination.country}, using fallback`);
  }
  
  return slug;
}

function getAgeFlagHint(ageGroup: AgeGroup, country: string, countryData?: CountryData): string {
  const continent = countryData?.continent || 'the world';
  
  const hintMap: Record<AgeGroup, string> = {
    '5-6': `Look at the colors in the flag! ${country}'s flag has special colors.`,
    '7-8': `Think about ${country}. The flag has unique colors and shapes.`,
    '9-10': `${country} is in ${continent}. Look for patterns in the flag design.`,
    '11-12': `The flag represents ${country}'s culture and history. It's located in ${continent}.`,
    '12-13': `Analyze the flag's symbolism. ${country} is in ${continent} and the flag tells its story.`
  };
  return hintMap[ageGroup];
}

/**
 * LEGACY SUPPORT: Keep old generateRoundBasedQuestion for backward compatibility
 * This will be removed once all systems migrate to the new 10-question sequence
 */
export async function generateRoundBasedQuestion(
  round: any,
  ageGroup: AgeGroup,
  destinationData: Destination
): Promise<any> {
  console.warn('generateRoundBasedQuestion is deprecated. Use buildTenQuestionSequence instead.');
  
  // For now, generate a single question using the new system
  const sequence = await buildTenQuestionSequence(destinationData, ageGroup);
  return sequence[0]; // Return first question as fallback
}
