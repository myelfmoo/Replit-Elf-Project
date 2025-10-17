/**
 * Age-Appropriate Question Generators
 * Creates educational questions tailored to specific age groups (5-6, 7-8, 9-10, 11-12, 12-13)
 */

import { AgeGroup, QuestionTopic, QuestionDifficulty, type Destination } from '@shared/schema';
import { 
  getCountryData, 
  getCountryByCode, 
  getHistoryForDate, 
  getNASAImageOfDay,
  type CountryData 
} from './api-utils';
import { generateWordGame } from './word-game-generators';

export interface AgeAppropriateQuestion {
  questionText: string;
  questionType?: string;
  cryptogramLetters?: string;
  matchingPairs?: {left: string, right: string}[];
  options: string[];
  correctAnswer: string;
  hintText: string;
  topic: QuestionTopic;
  ageGroup: AgeGroup;
  difficulty: QuestionDifficulty;
  apiSource?: string;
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
}

// Helper function to shuffle array
function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

// Helper to determine difficulty based on age group
function getDifficultyForAge(ageGroup: AgeGroup): QuestionDifficulty {
  const random = Math.random();
  if (ageGroup === '5-6' || ageGroup === '7-8') {
    return random < 0.7 ? 'easy' : 'medium';
  } else if (ageGroup === '9-10') {
    return random < 0.4 ? 'easy' : random < 0.8 ? 'medium' : 'hard';
  } else {
    return random < 0.3 ? 'medium' : 'hard';
  }
}

/**
 * CRYPTOGRAM QUESTION GENERATOR
 */
function generateCryptogramQuestion(word: string, hint: string, ageGroup: AgeGroup, topic: QuestionTopic): AgeAppropriateQuestion {
  const letters = word.toUpperCase().split('');
  const scrambled = shuffleArray([...letters]);
  
  return {
    questionText: `Decode this word: ${scrambled.join(', ')}`,
    questionType: 'cryptogram',
    cryptogramLetters: scrambled.join(','),
    options: [scrambled.join(',')],
    correctAnswer: word.toUpperCase(),
    hintText: hint,
    topic,
    ageGroup,
    difficulty: getDifficultyForAge(ageGroup),
  };
}

/**
 * MATCH QUESTION GENERATOR
 */
function generateMatchQuestion(pairs: {left: string, right: string}[], questionText: string, hint: string, ageGroup: AgeGroup, topic: QuestionTopic): AgeAppropriateQuestion {
  const shuffledRightItems = shuffleArray(pairs.map(p => p.right));
  
  return {
    questionText,
    questionType: 'match',
    matchingPairs: pairs,
    options: [],
    correctAnswer: JSON.stringify(pairs),
    hintText: hint,
    topic,
    ageGroup,
    difficulty: getDifficultyForAge(ageGroup),
  };
}

/**
 * Main generator function - routes to appropriate topic generator
 */
export async function generateAgeAppropriateQuestion(
  ageGroup: AgeGroup,
  topic: QuestionTopic,
  destinationData?: Destination
): Promise<AgeAppropriateQuestion> {
  try {
    switch (topic) {
      case 'math':
        return await generateMathQuestion(ageGroup);
      case 'english':
        return await generateEnglishQuestion(ageGroup);
      case 'geography':
        return await generateGeographyQuestion(ageGroup, destinationData);
      case 'city_info':
        return await generateCityInfoQuestion(ageGroup, destinationData!);
      case 'country_info':
        return await generateCountryInfoQuestion(ageGroup, destinationData!);
      case 'culture':
        return await generateCultureQuestion(ageGroup, destinationData!);
      case 'science':
        return await generateScienceQuestion(ageGroup);
      case 'history':
        return await generateHistoryQuestion(ageGroup);
      case 'culture_food_music':
        return await generateCultureFoodMusicQuestion(ageGroup, destinationData);
      case 'language':
        return await generateLanguageQuestion(ageGroup, destinationData);
      case 'toys':
        return await generateToysQuestion(ageGroup);
      case 'kids_hobbies':
        return await generateKidsHobbiesQuestion(ageGroup);
      default:
        return await generateMathQuestion(ageGroup);
    }
  } catch (error) {
    console.error('Error generating question:', error);
    return generateFallbackQuestion(ageGroup, topic);
  }
}

/**
 * MATH QUESTIONS - Age-appropriate math problems
 */
async function generateMathQuestion(ageGroup: AgeGroup): Promise<AgeAppropriateQuestion> {
  const difficulty = getDifficultyForAge(ageGroup);
  
  // 20% chance for cryptogram on ages 7-8+
  if ((ageGroup === '7-8' || ageGroup === '9-10' || ageGroup === '11-12' || ageGroup === '12-13') && Math.random() < 0.2) {
    const mathTerms = [
      { word: 'SUM', hint: 'The result of adding numbers together' },
      { word: 'MULTIPLY', hint: 'Repeated addition of the same number' },
      { word: 'DIVIDE', hint: 'Splitting a number into equal parts' },
      { word: 'SUBTRACT', hint: 'Taking one number away from another' },
      { word: 'EQUAL', hint: 'Having the same value' },
      { word: 'FRACTION', hint: 'A part of a whole number' },
    ];
    const term = mathTerms[Math.floor(Math.random() * mathTerms.length)];
    return generateCryptogramQuestion(term.word, term.hint, ageGroup, 'math');
  }
  
  switch (ageGroup) {
    case '5-6':
      return generate5to6MathQuestion(difficulty);
    case '7-8':
      return generate7to8MathQuestion(difficulty);
    case '9-10':
      return generate9to10MathQuestion(difficulty);
    case '11-12':
      return generate11to12MathQuestion(difficulty);
    case '12-13':
      return generate12to13MathQuestion(difficulty);
    default:
      return generate5to6MathQuestion(difficulty);
  }
}

function generate5to6MathQuestion(difficulty: QuestionDifficulty): AgeAppropriateQuestion {
  const a = Math.floor(Math.random() * 10) + 1;
  const b = Math.floor(Math.random() * (11 - a));
  const isAddition = Math.random() > 0.3;
  
  if (isAddition) {
    const answer = a + b;
    const options = [answer, answer + 1, answer - 1, answer + 2].filter(x => x >= 0 && x <= 20);
    return {
      questionText: `What is ${a} + ${b}?`,
      options: shuffleArray(Array.from(new Set(options)).slice(0, 4).map(String)),
      correctAnswer: String(answer),
      hintText: `Try counting on your fingers! Start with ${a} and add ${b} more.`,
      topic: 'math',
      ageGroup: '5-6',
      difficulty,
    };
  } else {
    const answer = a;
    const options = [answer, answer + 1, answer - 1, Math.max(0, answer - 2)].filter(x => x >= 0);
    return {
      questionText: `What is ${a + b} - ${b}?`,
      options: shuffleArray(Array.from(new Set(options)).slice(0, 4).map(String)),
      correctAnswer: String(answer),
      hintText: `Start with ${a + b} and take away ${b}.`,
      topic: 'math',
      ageGroup: '5-6',
      difficulty,
    };
  }
}

function generate7to8MathQuestion(difficulty: QuestionDifficulty): AgeAppropriateQuestion {
  const questionTypes = [
    () => {
      const a = Math.floor(Math.random() * 40) + 10;
      const b = Math.floor(Math.random() * 30) + 5;
      const answer = a + b;
      const options = [answer, answer + 5, answer - 5, answer + 10];
      return {
        questionText: `What is ${a} + ${b}?`,
        options: shuffleArray(Array.from(new Set(options)).map(String)),
        correctAnswer: String(answer),
        hintText: `Add the ones place first, then the tens place.`,
      };
    },
    () => {
      const a = Math.floor(Math.random() * 10) + 2;
      const b = Math.floor(Math.random() * 5) + 2;
      const answer = a * b;
      const options = [answer, answer + a, answer - a, answer + b];
      return {
        questionText: `What is ${a} × ${b}?`,
        options: shuffleArray(Array.from(new Set(options)).map(String)),
        correctAnswer: String(answer),
        hintText: `Think of it as ${a} groups of ${b}.`,
      };
    },
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'math', ageGroup: '7-8', difficulty };
}

function generate9to10MathQuestion(difficulty: QuestionDifficulty): AgeAppropriateQuestion {
  const questionTypes = [
    () => {
      const a = Math.floor(Math.random() * 12) + 3;
      const b = Math.floor(Math.random() * 12) + 3;
      const answer = a * b;
      const options = [answer, answer + a, answer - a, answer + b];
      return {
        questionText: `What is ${a} × ${b}?`,
        options: shuffleArray(Array.from(new Set(options)).map(String)),
        correctAnswer: String(answer),
        hintText: `Use your multiplication tables!`,
      };
    },
    () => {
      const b = Math.floor(Math.random() * 9) + 2;
      const answer = Math.floor(Math.random() * 10) + 2;
      const a = answer * b;
      const options = [answer, answer + 1, answer - 1, answer + 2];
      return {
        questionText: `What is ${a} ÷ ${b}?`,
        options: shuffleArray(Array.from(new Set(options)).map(String)),
        correctAnswer: String(answer),
        hintText: `Think: ${b} times what number equals ${a}?`,
      };
    },
    () => {
      const apples = Math.floor(Math.random() * 15) + 5;
      const given = Math.floor(Math.random() * apples);
      const answer = apples - given;
      const options = [answer, answer + 2, answer - 1, answer + 3].filter(x => x >= 0);
      return {
        questionText: `Sarah has ${apples} apples. She gives ${given} to her friend. How many does she have left?`,
        options: shuffleArray(Array.from(new Set(options)).slice(0, 4).map(String)),
        correctAnswer: String(answer),
        hintText: `This is a subtraction problem!`,
      };
    },
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'math', ageGroup: '9-10', difficulty };
}

function generate11to12MathQuestion(difficulty: QuestionDifficulty): AgeAppropriateQuestion {
  const questionTypes = [
    () => {
      const numerator = Math.floor(Math.random() * 7) + 1;
      const denominator = Math.floor(Math.random() * 6) + 3;
      const options = [`${numerator}/${denominator}`, `${numerator + 1}/${denominator}`, `${numerator}/${denominator + 1}`, `${numerator - 1}/${denominator}`].filter(x => !x.includes('-'));
      return {
        questionText: `Simplify: ${numerator * 2}/${denominator * 2}`,
        options: shuffleArray(Array.from(new Set(options)).slice(0, 4)),
        correctAnswer: `${numerator}/${denominator}`,
        hintText: `Divide both the top and bottom by their common factor.`,
      };
    },
    () => {
      const whole = Math.floor(Math.random() * 90) + 10;
      const percent = [25, 50, 75, 10, 20][Math.floor(Math.random() * 5)];
      const answer = (whole * percent) / 100;
      const options = [answer, answer + 5, answer - 5, answer * 2].filter(x => x > 0);
      return {
        questionText: `What is ${percent}% of ${whole}?`,
        options: shuffleArray(Array.from(new Set(options)).slice(0, 4).map(String)),
        correctAnswer: String(answer),
        hintText: `Convert the percentage to a decimal and multiply.`,
      };
    },
    () => {
      const a = Math.floor(Math.random() * 20) + 10;
      const b = Math.floor(Math.random() * 10) + 5;
      const c = Math.floor(Math.random() * 5) + 2;
      const answer = a + b - c;
      const options = [answer, answer + 5, answer - 3, a + b];
      return {
        questionText: `Calculate: ${a} + ${b} - ${c}`,
        options: shuffleArray(Array.from(new Set(options)).map(String)),
        correctAnswer: String(answer),
        hintText: `Work from left to right!`,
      };
    },
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'math', ageGroup: '11-12', difficulty };
}

function generate12to13MathQuestion(difficulty: QuestionDifficulty): AgeAppropriateQuestion {
  const questionTypes = [
    () => {
      const x = Math.floor(Math.random() * 10) + 2;
      const b = Math.floor(Math.random() * 20) + 5;
      const result = 2 * x + b;
      const options = [x, x + 1, x - 1, x + 2];
      return {
        questionText: `Solve for x: 2x + ${b} = ${result}`,
        options: shuffleArray(Array.from(new Set(options)).map(String)),
        correctAnswer: String(x),
        hintText: `First subtract ${b} from both sides, then divide by 2.`,
      };
    },
    () => {
      const a = Math.floor(Math.random() * 8) + 2;
      const b = Math.floor(Math.random() * 8) + 2;
      const ratio = `${a}:${b}`;
      const simplified = a === b ? '1:1' : a % b === 0 ? `${a/b}:1` : ratio;
      const options = [simplified, `${a}:${b}`, `${b}:${a}`, `${a+1}:${b}`];
      return {
        questionText: `Simplify the ratio ${a}:${b}`,
        options: shuffleArray(Array.from(new Set(options)).slice(0, 4)),
        correctAnswer: simplified,
        hintText: `Find the greatest common factor of both numbers.`,
      };
    },
    () => {
      const original = 100;
      const increase = [15, 20, 25, 30][Math.floor(Math.random() * 4)];
      const answer = original + (original * increase / 100);
      const options = [answer, answer + 10, answer - 10, original + increase];
      return {
        questionText: `A price of $${original} increases by ${increase}%. What is the new price?`,
        options: shuffleArray(Array.from(new Set(options)).map(n => `$${n}`)),
        correctAnswer: `$${answer}`,
        hintText: `Calculate ${increase}% of ${original} and add it to the original price.`,
      };
    },
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'math', ageGroup: '12-13', difficulty };
}

/**
 * ENGLISH QUESTIONS - Age-appropriate language arts
 */
async function generateEnglishQuestion(ageGroup: AgeGroup): Promise<AgeAppropriateQuestion> {
  const difficulty = getDifficultyForAge(ageGroup);
  
  switch (ageGroup) {
    case '5-6':
      return generate5to6EnglishQuestion(difficulty);
    case '7-8':
      return generate7to8EnglishQuestion(difficulty);
    case '9-10':
      return generate9to10EnglishQuestion(difficulty);
    case '11-12':
      return generate11to12EnglishQuestion(difficulty);
    case '12-13':
      return generate12to13EnglishQuestion(difficulty);
    default:
      return generate5to6EnglishQuestion(difficulty);
  }
}

function generate5to6EnglishQuestion(difficulty: QuestionDifficulty): AgeAppropriateQuestion {
  const questionTypes = [
    () => ({
      questionText: 'Which word rhymes with "cat"?',
      options: ['hat', 'dog', 'car', 'run'],
      correctAnswer: 'hat',
      hintText: 'It ends with the same sound as "cat"!',
    }),
    () => ({
      questionText: 'What letter does "apple" start with?',
      options: ['A', 'B', 'C', 'D'],
      correctAnswer: 'A',
      hintText: 'Say the word slowly and listen to the first sound.',
    }),
    () => ({
      questionText: 'Which word means a small furry pet that meows?',
      options: ['cat', 'dog', 'bird', 'fish'],
      correctAnswer: 'cat',
      hintText: 'This animal says "meow"!',
    }),
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'english', ageGroup: '5-6', difficulty };
}

function generate7to8EnglishQuestion(difficulty: QuestionDifficulty): AgeAppropriateQuestion {
  const questionTypes = [
    () => ({
      questionText: 'Which word is spelled correctly?',
      options: ['friend', 'freind', 'frend', 'freend'],
      correctAnswer: 'friend',
      hintText: 'Remember: "I before E except after C"!',
    }),
    () => ({
      questionText: 'What is a noun?',
      options: ['A person, place, or thing', 'An action word', 'A describing word', 'A connecting word'],
      correctAnswer: 'A person, place, or thing',
      hintText: 'Think about naming words like "cat", "park", or "book".',
    }),
    () => ({
      questionText: 'Which sentence is complete?',
      options: ['The dog runs.', 'The dog', 'Runs fast', 'And the dog'],
      correctAnswer: 'The dog runs.',
      hintText: 'A complete sentence has a subject and a verb.',
    }),
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'english', ageGroup: '7-8', difficulty };
}

function generate9to10EnglishQuestion(difficulty: QuestionDifficulty): AgeAppropriateQuestion {
  const questionTypes = [
    () => ({
      questionText: 'What is a synonym for "happy"?',
      options: ['joyful', 'sad', 'angry', 'tired'],
      correctAnswer: 'joyful',
      hintText: 'A synonym means the same thing!',
    }),
    () => ({
      questionText: 'What is an antonym for "hot"?',
      options: ['cold', 'warm', 'fire', 'sun'],
      correctAnswer: 'cold',
      hintText: 'An antonym is the opposite meaning.',
    }),
    () => ({
      questionText: 'Which punctuation mark ends a question?',
      options: ['?', '.', '!', ','],
      correctAnswer: '?',
      hintText: 'This mark shows you are asking something.',
    }),
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'english', ageGroup: '9-10', difficulty };
}

function generate11to12EnglishQuestion(difficulty: QuestionDifficulty): AgeAppropriateQuestion {
  const questionTypes = [
    () => ({
      questionText: 'What does "elaborate" mean?',
      options: ['To explain in detail', 'To make simple', 'To remove', 'To forget'],
      correctAnswer: 'To explain in detail',
      hintText: 'Think about giving more information.',
    }),
    () => ({
      questionText: 'Which is a complex sentence?',
      options: [
        'Although it was raining, we went outside.',
        'It was raining.',
        'We went outside.',
        'Rain and sun.'
      ],
      correctAnswer: 'Although it was raining, we went outside.',
      hintText: 'A complex sentence has a main clause and a dependent clause.',
    }),
    () => ({
      questionText: 'What is the main idea of a paragraph?',
      options: [
        'The most important point',
        'The first sentence',
        'The longest sentence',
        'The last word'
      ],
      correctAnswer: 'The most important point',
      hintText: 'It\'s what the whole paragraph is about.',
    }),
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'english', ageGroup: '11-12', difficulty };
}

function generate12to13EnglishQuestion(difficulty: QuestionDifficulty): AgeAppropriateQuestion {
  const questionTypes = [
    () => ({
      questionText: 'What is a metaphor?',
      options: [
        'A comparison without using "like" or "as"',
        'A comparison using "like" or "as"',
        'An exaggeration',
        'A question'
      ],
      correctAnswer: 'A comparison without using "like" or "as"',
      hintText: 'Example: "Time is a thief" - time isn\'t actually a thief!',
    }),
    () => ({
      questionText: 'What does "infer" mean?',
      options: [
        'To conclude from evidence',
        'To state directly',
        'To forget',
        'To question'
      ],
      correctAnswer: 'To conclude from evidence',
      hintText: 'It\'s like being a detective and figuring something out!',
    }),
    () => ({
      questionText: 'Which word is most precise? "The dog _____ across the yard."',
      options: ['sprinted', 'went', 'moved', 'did'],
      correctAnswer: 'sprinted',
      hintText: 'Choose the word that gives the clearest picture.',
    }),
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'english', ageGroup: '12-13', difficulty };
}

/**
 * GEOGRAPHY QUESTIONS - Using REST Countries API
 */
async function generateGeographyQuestion(ageGroup: AgeGroup, destinationData?: Destination): Promise<AgeAppropriateQuestion> {
  const difficulty = getDifficultyForAge(ageGroup);
  
  try {
    const countries = await getCountryData();
    
    // 20% chance for cryptogram/match on ages 7-8+
    if ((ageGroup === '7-8' || ageGroup === '9-10' || ageGroup === '11-12' || ageGroup === '12-13') && Math.random() < 0.2) {
      const variant = Math.random() < 0.5 ? 'cryptogram' : 'match';
      
      if (variant === 'cryptogram') {
        // Cryptogram: Scramble country or city names
        const country = countries[Math.floor(Math.random() * Math.min(30, countries.length))];
        return generateCryptogramQuestion(
          country.name.common,
          `This is a country in ${country.region}`,
          ageGroup,
          'geography'
        );
      } else {
        // Match: Pair countries with capitals
        const selectedCountries = countries
          .filter(c => c.capital && c.capital[0])
          .slice(0, 4);
        const pairs = selectedCountries.map(c => ({
          left: c.name.common,
          right: c.capital![0]
        }));
        return generateMatchQuestion(
          pairs,
          'Match each country with its capital city',
          'Think about what you know about these countries!',
          ageGroup,
          'geography'
        );
      }
    }
    
    switch (ageGroup) {
      case '5-6':
        return generate5to6GeographyQuestion(difficulty, countries);
      case '7-8':
        return generate7to8GeographyQuestion(difficulty, countries);
      case '9-10':
        return generate9to10GeographyQuestion(difficulty, countries);
      case '11-12':
        return generate11to12GeographyQuestion(difficulty, countries);
      case '12-13':
        return generate12to13GeographyQuestion(difficulty, countries);
      default:
        return generate5to6GeographyQuestion(difficulty, countries);
    }
  } catch (error) {
    return generateFallbackGeographyQuestion(ageGroup, difficulty);
  }
}

function generate5to6GeographyQuestion(difficulty: QuestionDifficulty, countries: CountryData[]): AgeAppropriateQuestion {
  const questionTypes = [
    () => ({
      questionText: 'Which is the largest ocean?',
      options: ['Pacific Ocean', 'Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean'],
      correctAnswer: 'Pacific Ocean',
      hintText: 'It\'s between Asia and America!',
    }),
    () => ({
      questionText: 'How many continents are there?',
      options: ['7', '5', '6', '8'],
      correctAnswer: '7',
      hintText: 'Count them: Africa, Antarctica, Asia, Europe, North America, South America, Australia!',
    }),
    () => {
      const country = countries[Math.floor(Math.random() * Math.min(20, countries.length))];
      const otherFlags = countries.filter(c => c.flag !== country.flag).slice(0, 3);
      return {
        questionText: `Which flag is this? ${country.flag}`,
        options: shuffleArray([country.name.common, ...otherFlags.map(c => c.name.common)]),
        correctAnswer: country.name.common,
        hintText: 'Look at the colors and shapes!',
      };
    },
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'geography', ageGroup: '5-6', difficulty, apiSource: 'REST Countries API' };
}

function generate7to8GeographyQuestion(difficulty: QuestionDifficulty, countries: CountryData[]): AgeAppropriateQuestion {
  const questionTypes = [
    () => {
      const country = countries[Math.floor(Math.random() * Math.min(50, countries.length))];
      const otherCapitals = countries
        .filter(c => c.capital && c.capital[0] !== country.capital?.[0])
        .slice(0, 3);
      return {
        questionText: `What is the capital of ${country.name.common}?`,
        options: shuffleArray([
          country.capital?.[0] || 'Unknown',
          ...otherCapitals.map(c => c.capital?.[0] || 'Unknown')
        ]),
        correctAnswer: country.capital?.[0] || 'Unknown',
        hintText: `This city is in ${country.region}.`,
      };
    },
    () => {
      const country = countries[Math.floor(Math.random() * Math.min(30, countries.length))];
      const otherCountries = countries.filter(c => c.flag !== country.flag).slice(0, 3);
      return {
        questionText: `Which country has this flag? ${country.flag}`,
        options: shuffleArray([country.name.common, ...otherCountries.map(c => c.name.common)]),
        correctAnswer: country.name.common,
        hintText: `This country is in ${country.region}.`,
      };
    },
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'geography', ageGroup: '7-8', difficulty, apiSource: 'REST Countries API' };
}

function generate9to10GeographyQuestion(difficulty: QuestionDifficulty, countries: CountryData[]): AgeAppropriateQuestion {
  const largeCountries = countries.filter(c => c.population > 50000000);
  const country1 = largeCountries[Math.floor(Math.random() * largeCountries.length)];
  const country2 = largeCountries[Math.floor(Math.random() * largeCountries.length)];
  
  if (country1 && country2 && country1.name.common !== country2.name.common) {
    const larger = country1.population > country2.population ? country1.name.common : country2.name.common;
    return {
      questionText: `Which country has a larger population?`,
      options: [country1.name.common, country2.name.common],
      correctAnswer: larger,
      hintText: 'Think about which country is bigger or more developed.',
      topic: 'geography',
      ageGroup: '9-10',
      difficulty,
      apiSource: 'REST Countries API',
    };
  }
  
  return generateFallbackGeographyQuestion('9-10', difficulty);
}

function generate11to12GeographyQuestion(difficulty: QuestionDifficulty, countries: CountryData[]): AgeAppropriateQuestion {
  const country = countries[Math.floor(Math.random() * Math.min(100, countries.length))];
  
  const questionTypes = [
    () => {
      const allRegions = ['Americas', 'Europe', 'Asia', 'Africa', 'Oceania', 'Antarctic'];
      const correctRegion = country.region || 'Unknown';
      const otherRegions = allRegions.filter(r => r !== correctRegion).slice(0, 3);
      const regionOptions = shuffleArray([correctRegion, ...otherRegions]);
      
      return {
        questionText: `What region is ${country.name.common} in?`,
        options: regionOptions,
        correctAnswer: correctRegion,
        hintText: `Think about which continent ${country.name.common} is on.`,
      };
    },
    () => {
      const langs = country.languages ? Object.values(country.languages) : [];
      if (langs.length > 0) {
        const correctLang = langs[0];
        const otherLangs = ['Spanish', 'English', 'French', 'Arabic', 'Chinese'].filter(l => l !== correctLang);
        return {
          questionText: `What is a language spoken in ${country.name.common}?`,
          options: shuffleArray([correctLang, ...otherLangs.slice(0, 3)]),
          correctAnswer: correctLang,
          hintText: `Think about the region and history of ${country.name.common}.`,
        };
      }
      return {
        questionText: `What is the capital of ${country.name.common}?`,
        options: shuffleArray([
          country.capital?.[0] || 'Unknown',
          'London', 'Paris', 'Tokyo'
        ].slice(0, 4)),
        correctAnswer: country.capital?.[0] || 'Unknown',
        hintText: `This city is the main city of ${country.name.common}.`,
      };
    },
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'geography', ageGroup: '11-12', difficulty, apiSource: 'REST Countries API' };
}

function generate12to13GeographyQuestion(difficulty: QuestionDifficulty, countries: CountryData[]): AgeAppropriateQuestion {
  const country = countries[Math.floor(Math.random() * Math.min(150, countries.length))];
  
  const questionTypes = [
    () => {
      const currency = country.currencies ? Object.values(country.currencies)[0] : null;
      if (currency) {
        const otherCurrencies = ['Dollar', 'Euro', 'Pound', 'Yen'].filter(c => c !== currency.name);
        return {
          questionText: `What is the currency of ${country.name.common}?`,
          options: shuffleArray([currency.name, ...otherCurrencies.slice(0, 3)]),
          correctAnswer: currency.name,
          hintText: `Consider the region and economic ties of ${country.name.common}.`,
        };
      }
      return {
        questionText: `Which region is ${country.name.common} located in?`,
        options: shuffleArray(['Americas', 'Europe', 'Asia', 'Africa', 'Oceania']),
        correctAnswer: country.region,
        hintText: 'Think about the geographic and political region.',
      };
    },
    () => ({
      questionText: 'What are lines of latitude?',
      options: [
        'Horizontal lines measuring north-south position',
        'Vertical lines measuring east-west position',
        'Mountain ranges',
        'Ocean currents'
      ],
      correctAnswer: 'Horizontal lines measuring north-south position',
      hintText: 'They run parallel to the equator!',
    }),
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'geography', ageGroup: '12-13', difficulty, apiSource: 'REST Countries API' };
}

/**
 * CITY INFO QUESTIONS - Destination-specific
 */
async function generateCityInfoQuestion(ageGroup: AgeGroup, destinationData: Destination): Promise<AgeAppropriateQuestion> {
  if (!destinationData) {
    return generateFallbackQuestion(ageGroup, 'city_info');
  }
  
  const difficulty = getDifficultyForAge(ageGroup);
  
  switch (ageGroup) {
    case '5-6':
      return {
        questionText: `What country is ${destinationData.name} in?`,
        options: shuffleArray([destinationData.country, 'United States', 'China', 'Brazil'].slice(0, 4)),
        correctAnswer: destinationData.country,
        hintText: `Look at the flag! ${destinationData.flag}`,
        topic: 'city_info',
        ageGroup: '5-6',
        difficulty,
      };
    case '7-8':
      return {
        questionText: `How do people greet each other in ${destinationData.name}?`,
        options: shuffleArray([destinationData.greeting, 'Hello', 'Hola', 'Bonjour'].slice(0, 4)),
        correctAnswer: destinationData.greeting,
        hintText: `People in ${destinationData.country} say this!`,
        topic: 'city_info',
        ageGroup: '7-8',
        difficulty,
      };
    case '9-10':
      return {
        questionText: `What is a famous fact about ${destinationData.name}?`,
        options: shuffleArray([
          destinationData.funFacts?.[0] || `It's in ${destinationData.country}`,
          'It has the tallest building',
          'It never rains there',
          'Everyone speaks English'
        ]),
        correctAnswer: destinationData.funFacts?.[0] || `It's in ${destinationData.country}`,
        hintText: `Think about what makes ${destinationData.name} special.`,
        topic: 'city_info',
        ageGroup: '9-10',
        difficulty,
      };
    case '11-12':
      return {
        questionText: `Which greeting is used in ${destinationData.country}?`,
        options: shuffleArray([destinationData.greeting, 'Hello', 'Namaste', 'Konnichiwa'].slice(0, 4)),
        correctAnswer: destinationData.greeting,
        hintText: `This greeting reflects the local language and culture.`,
        topic: 'city_info',
        ageGroup: '11-12',
        difficulty,
      };
    case '12-13':
      return {
        questionText: `What makes ${destinationData.name} historically significant?`,
        options: shuffleArray([
          destinationData.funFacts?.[1] || destinationData.funFacts?.[0] || 'Cultural heritage site',
          'Ancient trading post',
          'Modern technology hub',
          'Agricultural center'
        ]),
        correctAnswer: destinationData.funFacts?.[1] || destinationData.funFacts?.[0] || 'Cultural heritage site',
        hintText: `Consider the city's role in history and culture.`,
        topic: 'city_info',
        ageGroup: '12-13',
        difficulty,
      };
    default:
      return generateFallbackQuestion(ageGroup, 'city_info');
  }
}

/**
 * COUNTRY INFO QUESTIONS - Destination-specific
 */
async function generateCountryInfoQuestion(ageGroup: AgeGroup, destinationData: Destination): Promise<AgeAppropriateQuestion> {
  if (!destinationData) {
    return generateFallbackQuestion(ageGroup, 'country_info');
  }
  
  const difficulty = getDifficultyForAge(ageGroup);
  
  try {
    const countries = await getCountryData(destinationData.country);
    const countryData = countries[0];
    
    switch (ageGroup) {
      case '5-6':
        return {
          questionText: `What is the flag of ${destinationData.country}?`,
          options: shuffleArray([destinationData.flag || 'Unknown', '🇺🇸', '🇬🇧', '🇫🇷'].slice(0, 4)),
          correctAnswer: destinationData.flag || 'Unknown',
          hintText: 'Look at the colors!',
          topic: 'country_info',
          ageGroup: '5-6',
          difficulty,
          apiSource: 'REST Countries API',
        };
      case '7-8':
        return {
          questionText: `What is the capital of ${destinationData.country}?`,
          options: shuffleArray([
            countryData.capital?.[0] || destinationData.name,
            'London', 'Paris', 'Tokyo'
          ].slice(0, 4)),
          correctAnswer: countryData.capital?.[0] || destinationData.name,
          hintText: 'This is the main city!',
          topic: 'country_info',
          ageGroup: '7-8',
          difficulty,
          apiSource: 'REST Countries API',
        };
      case '9-10':
        return {
          questionText: `What region is ${destinationData.country} in?`,
          options: shuffleArray([countryData.region, 'Europe', 'Asia', 'Americas', 'Africa'].slice(0, 4)),
          correctAnswer: countryData.region,
          hintText: `Think about which continent ${destinationData.country} is on.`,
          topic: 'country_info',
          ageGroup: '9-10',
          difficulty,
          apiSource: 'REST Countries API',
        };
      case '11-12':
        return {
          questionText: `Approximately how many people live in ${destinationData.country}?`,
          options: shuffleArray([
            `${Math.round(countryData.population / 1000000)} million`,
            '10 million',
            '50 million',
            '100 million'
          ].slice(0, 4)),
          correctAnswer: `${Math.round(countryData.population / 1000000)} million`,
          hintText: 'Think about the size of the country.',
          topic: 'country_info',
          ageGroup: '11-12',
          difficulty,
          apiSource: 'REST Countries API',
        };
      case '12-13':
        const languages = countryData.languages ? Object.values(countryData.languages) : [];
        return {
          questionText: `What is an official language of ${destinationData.country}?`,
          options: shuffleArray([
            languages[0] || 'English',
            'Spanish', 'French', 'Arabic'
          ].slice(0, 4)),
          correctAnswer: languages[0] || 'English',
          hintText: 'Consider the country\'s colonial history and neighbors.',
          topic: 'country_info',
          ageGroup: '12-13',
          difficulty,
          apiSource: 'REST Countries API',
        };
      default:
        return generateFallbackQuestion(ageGroup, 'country_info');
    }
  } catch (error) {
    return generateFallbackQuestion(ageGroup, 'country_info');
  }
}

/**
 * CULTURE QUESTIONS - Destination-specific
 */
async function generateCultureQuestion(ageGroup: AgeGroup, destinationData: Destination): Promise<AgeAppropriateQuestion> {
  if (!destinationData) {
    return generateFallbackQuestion(ageGroup, 'culture');
  }
  
  const difficulty = getDifficultyForAge(ageGroup);
  
  const culturalElements = {
    'France': { food: 'croissants', festival: 'Bastille Day', art: 'Impressionism', clothing: 'Beret' },
    'Japan': { food: 'sushi', festival: 'Cherry Blossom Festival', art: 'origami', clothing: 'Kimono' },
    'Mexico': { food: 'tacos', festival: 'Day of the Dead', art: 'folk art', clothing: 'Sombrero' },
    'India': { food: 'curry', festival: 'Diwali', art: 'rangoli', clothing: 'Sari' },
    'Italy': { food: 'pizza', festival: 'Carnival', art: 'Renaissance art', clothing: 'Fashion' },
  };
  
  const culture = culturalElements[destinationData.country as keyof typeof culturalElements] || {
    food: 'local cuisine',
    festival: 'traditional festival',
    art: 'folk art',
    clothing: 'traditional attire'
  };
  
  // 20% chance for cryptogram/match on ages 7-8+
  if ((ageGroup === '7-8' || ageGroup === '9-10' || ageGroup === '11-12' || ageGroup === '12-13') && Math.random() < 0.2) {
    const variant = Math.random() < 0.5 ? 'cryptogram' : 'match';
    
    if (variant === 'cryptogram') {
      // Cryptogram: Scramble cultural terms
      const terms = [
        { word: culture.festival, hint: `A traditional celebration in ${destinationData.country}` },
        { word: culture.food, hint: `A famous food from ${destinationData.country}` },
        { word: culture.art, hint: `An art form from ${destinationData.country}` },
      ];
      const term = terms[Math.floor(Math.random() * terms.length)];
      return generateCryptogramQuestion(term.word, term.hint, ageGroup, 'culture');
    } else {
      // Match: Pair cultural items with countries
      const allCultures = [
        { country: 'France', item: 'Beret' },
        { country: 'Japan', item: 'Kimono' },
        { country: 'Mexico', item: 'Sombrero' },
        { country: 'India', item: 'Sari' },
      ];
      const pairs = allCultures.slice(0, 4).map(c => ({
        left: c.country,
        right: c.item
      }));
      return generateMatchQuestion(
        pairs,
        'Match each country with its traditional clothing',
        'Think about what people wear in different parts of the world!',
        ageGroup,
        'culture'
      );
    }
  }
  
  switch (ageGroup) {
    case '5-6':
      return {
        questionText: `What food is ${destinationData.country} famous for?`,
        options: shuffleArray([culture.food, 'hamburgers', 'rice', 'bread']),
        correctAnswer: culture.food,
        hintText: `People in ${destinationData.country} love to eat this!`,
        topic: 'culture',
        ageGroup: '5-6',
        difficulty,
      };
    case '7-8':
      return {
        questionText: `What is a traditional festival in ${destinationData.country}?`,
        options: shuffleArray([culture.festival, 'Halloween', 'Christmas', 'New Year']),
        correctAnswer: culture.festival,
        hintText: 'This is a special celebration!',
        topic: 'culture',
        ageGroup: '7-8',
        difficulty,
      };
    case '9-10':
      return {
        questionText: `What art form is ${destinationData.country} known for?`,
        options: shuffleArray([culture.art, 'painting', 'sculpture', 'pottery']),
        correctAnswer: culture.art,
        hintText: `This art style comes from ${destinationData.country}!`,
        topic: 'culture',
        ageGroup: '9-10',
        difficulty,
      };
    case '11-12':
      return {
        questionText: `What cultural practice is important in ${destinationData.country}?`,
        options: shuffleArray([
          culture.festival,
          'Western celebrations',
          'Modern festivals',
          'International holidays'
        ]),
        correctAnswer: culture.festival,
        hintText: 'This practice has deep cultural significance.',
        topic: 'culture',
        ageGroup: '11-12',
        difficulty,
      };
    case '12-13':
      return {
        questionText: `How has ${destinationData.country}'s culture influenced the world?`,
        options: shuffleArray([
          `Through ${culture.art} and ${culture.food}`,
          'Through technology only',
          'Through sports only',
          'No global influence'
        ]),
        correctAnswer: `Through ${culture.art} and ${culture.food}`,
        hintText: 'Think about cultural exports and traditions.',
        topic: 'culture',
        ageGroup: '12-13',
        difficulty,
      };
    default:
      return generateFallbackQuestion(ageGroup, 'culture');
  }
}

/**
 * SCIENCE QUESTIONS - Age-appropriate
 */
async function generateScienceQuestion(ageGroup: AgeGroup): Promise<AgeAppropriateQuestion> {
  const difficulty = getDifficultyForAge(ageGroup);
  
  switch (ageGroup) {
    case '5-6':
      return generate5to6ScienceQuestion(difficulty);
    case '7-8':
      return generate7to8ScienceQuestion(difficulty);
    case '9-10':
      return generate9to10ScienceQuestion(difficulty);
    case '11-12':
      return generate11to12ScienceQuestion(difficulty);
    case '12-13':
      return generate12to13ScienceQuestion(difficulty);
    default:
      return generate5to6ScienceQuestion(difficulty);
  }
}

function generate5to6ScienceQuestion(difficulty: QuestionDifficulty): AgeAppropriateQuestion {
  const questionTypes = [
    () => ({
      questionText: 'What do plants need to grow?',
      options: ['Water and sunlight', 'Toys', 'Books', 'Phones'],
      correctAnswer: 'Water and sunlight',
      hintText: 'Think about what you see in a garden!',
    }),
    () => ({
      questionText: 'Which animal lives in water?',
      options: ['Fish', 'Cat', 'Dog', 'Bird'],
      correctAnswer: 'Fish',
      hintText: 'This animal has fins and gills!',
    }),
    () => ({
      questionText: 'When is it usually sunny and warm?',
      options: ['Summer', 'Winter', 'Night', 'Rain'],
      correctAnswer: 'Summer',
      hintText: 'This is the hottest season!',
    }),
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'science', ageGroup: '5-6', difficulty };
}

function generate7to8ScienceQuestion(difficulty: QuestionDifficulty): AgeAppropriateQuestion {
  const questionTypes = [
    () => ({
      questionText: 'What is the life cycle stage after an egg for a butterfly?',
      options: ['Caterpillar', 'Butterfly', 'Pupa', 'Adult'],
      correctAnswer: 'Caterpillar',
      hintText: 'It\'s a crawling stage!',
    }),
    () => ({
      questionText: 'What simple machine is a slide?',
      options: ['Inclined plane', 'Lever', 'Pulley', 'Wheel'],
      correctAnswer: 'Inclined plane',
      hintText: 'It\'s a slanted surface!',
    }),
    () => ({
      questionText: 'What do magnets attract?',
      options: ['Metal', 'Wood', 'Plastic', 'Paper'],
      correctAnswer: 'Metal',
      hintText: 'Think about what sticks to a magnet!',
    }),
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'science', ageGroup: '7-8', difficulty };
}

function generate9to10ScienceQuestion(difficulty: QuestionDifficulty): AgeAppropriateQuestion {
  const questionTypes = [
    () => ({
      questionText: 'Which planet is closest to the Sun?',
      options: ['Mercury', 'Venus', 'Earth', 'Mars'],
      correctAnswer: 'Mercury',
      hintText: 'It\'s the smallest planet in our solar system!',
    }),
    () => ({
      questionText: 'What happens to water when it freezes?',
      options: ['It becomes solid', 'It becomes gas', 'It stays liquid', 'It disappears'],
      correctAnswer: 'It becomes solid',
      hintText: 'Think about ice!',
    }),
    () => ({
      questionText: 'What eats plants in a food chain?',
      options: ['Herbivore', 'Carnivore', 'Omnivore', 'Producer'],
      correctAnswer: 'Herbivore',
      hintText: 'This animal only eats plants!',
    }),
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'science', ageGroup: '9-10', difficulty };
}

function generate11to12ScienceQuestion(difficulty: QuestionDifficulty): AgeAppropriateQuestion {
  const questionTypes = [
    () => ({
      questionText: 'What is the basic unit of life?',
      options: ['Cell', 'Atom', 'Organ', 'Tissue'],
      correctAnswer: 'Cell',
      hintText: 'All living things are made of these!',
    }),
    () => ({
      questionText: 'What force pulls objects toward Earth?',
      options: ['Gravity', 'Friction', 'Magnetism', 'Electricity'],
      correctAnswer: 'Gravity',
      hintText: 'It keeps us on the ground!',
    }),
    () => ({
      questionText: 'What happens in a chemical reaction?',
      options: ['New substances form', 'Nothing changes', 'Things get bigger', 'Things get smaller'],
      correctAnswer: 'New substances form',
      hintText: 'The molecules rearrange!',
    }),
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'science', ageGroup: '11-12', difficulty };
}

function generate12to13ScienceQuestion(difficulty: QuestionDifficulty): AgeAppropriateQuestion {
  const questionTypes = [
    () => ({
      questionText: 'What is an ecosystem?',
      options: [
        'A community of living things and their environment',
        'A type of plant',
        'A weather pattern',
        'A single organism'
      ],
      correctAnswer: 'A community of living things and their environment',
      hintText: 'It includes both living and non-living things!',
    }),
    () => ({
      questionText: 'What type of energy do plants convert from sunlight?',
      options: ['Chemical energy', 'Mechanical energy', 'Sound energy', 'Nuclear energy'],
      correctAnswer: 'Chemical energy',
      hintText: 'This happens during photosynthesis!',
    }),
    () => ({
      questionText: 'What is the first step of the scientific method?',
      options: ['Ask a question', 'Do an experiment', 'Draw conclusions', 'Make a hypothesis'],
      correctAnswer: 'Ask a question',
      hintText: 'Science starts with curiosity!',
    }),
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'science', ageGroup: '12-13', difficulty };
}

/**
 * HISTORY QUESTIONS - Using History API + general knowledge
 */
async function generateHistoryQuestion(ageGroup: AgeGroup): Promise<AgeAppropriateQuestion> {
  const difficulty = getDifficultyForAge(ageGroup);
  
  switch (ageGroup) {
    case '5-6':
      return generate5to6HistoryQuestion(difficulty);
    case '7-8':
      return generate7to8HistoryQuestion(difficulty);
    case '9-10':
      return generate9to10HistoryQuestion(difficulty);
    case '11-12':
      return generate11to12HistoryQuestion(difficulty);
    case '12-13':
      return generate12to13HistoryQuestion(difficulty);
    default:
      return generate5to6HistoryQuestion(difficulty);
  }
}

function generate5to6HistoryQuestion(difficulty: QuestionDifficulty): AgeAppropriateQuestion {
  const questionTypes = [
    () => ({
      questionText: 'What day comes after today?',
      options: ['Tomorrow', 'Yesterday', 'Last week', 'Next month'],
      correctAnswer: 'Tomorrow',
      hintText: 'It\'s the next day!',
    }),
    () => ({
      questionText: 'What season comes after summer?',
      options: ['Fall', 'Winter', 'Spring', 'Summer'],
      correctAnswer: 'Fall',
      hintText: 'Leaves fall from trees!',
    }),
    () => ({
      questionText: 'What holiday celebrates the new year?',
      options: ['New Year\'s Day', 'Halloween', 'Easter', 'Thanksgiving'],
      correctAnswer: 'New Year\'s Day',
      hintText: 'It\'s on January 1st!',
    }),
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'history', ageGroup: '5-6', difficulty };
}

function generate7to8HistoryQuestion(difficulty: QuestionDifficulty): AgeAppropriateQuestion {
  const questionTypes = [
    () => ({
      questionText: 'Who was the first president of the United States?',
      options: ['George Washington', 'Abraham Lincoln', 'Thomas Jefferson', 'John Adams'],
      correctAnswer: 'George Washington',
      hintText: 'His face is on the $1 bill!',
    }),
    () => ({
      questionText: 'What did the Wright Brothers invent?',
      options: ['Airplane', 'Car', 'Telephone', 'Light bulb'],
      correctAnswer: 'Airplane',
      hintText: 'It flies in the sky!',
    }),
    () => ({
      questionText: 'What important event happened in 1776 in America?',
      options: ['Independence Day', 'Civil War', 'Moon Landing', 'Gold Rush'],
      correctAnswer: 'Independence Day',
      hintText: 'America became free!',
    }),
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'history', ageGroup: '7-8', difficulty };
}

function generate9to10HistoryQuestion(difficulty: QuestionDifficulty): AgeAppropriateQuestion {
  const questionTypes = [
    () => ({
      questionText: 'What time period is known for castles and knights?',
      options: ['Medieval Period', 'Renaissance', 'Ancient Egypt', 'Modern Era'],
      correctAnswer: 'Medieval Period',
      hintText: 'Also called the Middle Ages!',
    }),
    () => ({
      questionText: 'Who invented the light bulb?',
      options: ['Thomas Edison', 'Benjamin Franklin', 'Nikola Tesla', 'Albert Einstein'],
      correctAnswer: 'Thomas Edison',
      hintText: 'He had over 1,000 inventions!',
    }),
    () => ({
      questionText: 'Who was a famous explorer who sailed to America in 1492?',
      options: ['Christopher Columbus', 'Marco Polo', 'Ferdinand Magellan', 'Vasco da Gama'],
      correctAnswer: 'Christopher Columbus',
      hintText: 'He sailed across the Atlantic Ocean!',
    }),
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'history', ageGroup: '9-10', difficulty };
}

function generate11to12HistoryQuestion(difficulty: QuestionDifficulty): AgeAppropriateQuestion {
  const questionTypes = [
    () => ({
      questionText: 'What ancient civilization built the pyramids?',
      options: ['Ancient Egypt', 'Ancient Rome', 'Ancient Greece', 'Ancient China'],
      correctAnswer: 'Ancient Egypt',
      hintText: 'They lived along the Nile River!',
    }),
    () => ({
      questionText: 'What was the American Civil War fought over?',
      options: ['Slavery and states\' rights', 'Independence', 'Land', 'Gold'],
      correctAnswer: 'Slavery and states\' rights',
      hintText: 'It was between the North and South!',
    }),
    () => ({
      questionText: 'Who wrote the Declaration of Independence?',
      options: ['Thomas Jefferson', 'George Washington', 'Benjamin Franklin', 'John Adams'],
      correctAnswer: 'Thomas Jefferson',
      hintText: 'He was the 3rd president!',
    }),
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'history', ageGroup: '11-12', difficulty };
}

function generate12to13HistoryQuestion(difficulty: QuestionDifficulty): AgeAppropriateQuestion {
  const questionTypes = [
    () => ({
      questionText: 'What was the main cause of World War I?',
      options: ['Alliance systems and assassination', 'Economic depression', 'Religious conflicts', 'Colonial expansion only'],
      correctAnswer: 'Alliance systems and assassination',
      hintText: 'It started with the assassination of Archduke Franz Ferdinand!',
    }),
    () => ({
      questionText: 'What revolution began in France in 1789?',
      options: ['French Revolution', 'Industrial Revolution', 'American Revolution', 'Russian Revolution'],
      correctAnswer: 'French Revolution',
      hintText: 'It led to the end of the monarchy in France!',
    }),
    () => ({
      questionText: 'What was the effect of the Industrial Revolution?',
      options: [
        'Mass production and urbanization',
        'Return to farming',
        'End of technology',
        'Decline in population'
      ],
      correctAnswer: 'Mass production and urbanization',
      hintText: 'Factories changed how people worked and lived!',
    }),
  ];
  
  const selected = questionTypes[Math.floor(Math.random() * questionTypes.length)]();
  return { ...selected, topic: 'history', ageGroup: '12-13', difficulty };
}

/**
 * Fallback questions for error handling
 */
function generateFallbackQuestion(ageGroup: AgeGroup, topic: QuestionTopic): AgeAppropriateQuestion {
  const simpleQuestions: Record<QuestionTopic, AgeAppropriateQuestion> = {
    math: {
      questionText: 'What is 5 + 3?',
      options: ['8', '7', '9', '6'],
      correctAnswer: '8',
      hintText: 'Count on your fingers!',
      topic: 'math',
      ageGroup,
      difficulty: 'easy',
    },
    english: {
      questionText: 'Which word rhymes with "cat"?',
      options: ['hat', 'dog', 'run', 'jump'],
      correctAnswer: 'hat',
      hintText: 'They sound the same at the end!',
      topic: 'english',
      ageGroup,
      difficulty: 'easy',
    },
    geography: {
      questionText: 'How many continents are there?',
      options: ['7', '5', '6', '8'],
      correctAnswer: '7',
      hintText: 'Count them all!',
      topic: 'geography',
      ageGroup,
      difficulty: 'easy',
    },
    city_info: {
      questionText: 'What is a city?',
      options: ['A large town', 'A country', 'An ocean', 'A mountain'],
      correctAnswer: 'A large town',
      hintText: 'Many people live there!',
      topic: 'city_info',
      ageGroup,
      difficulty: 'easy',
    },
    country_info: {
      questionText: 'What is a country?',
      options: ['A nation with borders', 'A city', 'A building', 'A road'],
      correctAnswer: 'A nation with borders',
      hintText: 'It has its own government!',
      topic: 'country_info',
      ageGroup,
      difficulty: 'easy',
    },
    culture: {
      questionText: 'What is culture?',
      options: ['Ways people live and celebrate', 'A type of food', 'A building', 'A sport'],
      correctAnswer: 'Ways people live and celebrate',
      hintText: 'It includes traditions and customs!',
      topic: 'culture',
      ageGroup,
      difficulty: 'easy',
    },
    science: {
      questionText: 'What do plants need to grow?',
      options: ['Water and sunlight', 'Only water', 'Only sunlight', 'Nothing'],
      correctAnswer: 'Water and sunlight',
      hintText: 'Think about what you see in a garden!',
      topic: 'science',
      ageGroup,
      difficulty: 'easy',
    },
    history: {
      questionText: 'What day comes after today?',
      options: ['Tomorrow', 'Yesterday', 'Last week', 'Never'],
      correctAnswer: 'Tomorrow',
      hintText: 'It\'s the next day!',
      topic: 'history',
      ageGroup,
      difficulty: 'easy',
    },
    capital_city: {
      questionText: 'What is a capital city?',
      options: ['The main city of a country', 'A big building', 'A type of letter', 'A mountain'],
      correctAnswer: 'The main city of a country',
      hintText: 'It\'s where the government is!',
      topic: 'capital_city',
      ageGroup,
      difficulty: 'easy',
    },
    famous_city: {
      questionText: 'What makes a city famous?',
      options: ['Special landmarks or history', 'It\'s very small', 'It has no people', 'It\'s new'],
      correctAnswer: 'Special landmarks or history',
      hintText: 'Think about what makes cities interesting!',
      topic: 'famous_city',
      ageGroup,
      difficulty: 'easy',
    },
    food: {
      questionText: 'What is traditional food?',
      options: ['Food from a specific culture', 'Any food', 'Only vegetables', 'Only meat'],
      correctAnswer: 'Food from a specific culture',
      hintText: 'Different places have special dishes!',
      topic: 'food',
      ageGroup,
      difficulty: 'easy',
    },
    currency: {
      questionText: 'What is currency?',
      options: ['Money used in a country', 'A type of food', 'A language', 'A building'],
      correctAnswer: 'Money used in a country',
      hintText: 'It\'s what people use to buy things!',
      topic: 'currency',
      ageGroup,
      difficulty: 'easy',
    },
    language: {
      questionText: 'What is a language?',
      options: ['How people communicate', 'A type of food', 'A building', 'A sport'],
      correctAnswer: 'How people communicate',
      hintText: 'People use it to talk to each other!',
      topic: 'language',
      ageGroup,
      difficulty: 'easy',
    },
    clothing: {
      questionText: 'What is traditional clothing?',
      options: ['Special clothes from a culture', 'Any clothes', 'Only shoes', 'Only hats'],
      correctAnswer: 'Special clothes from a culture',
      hintText: 'Different cultures wear special outfits!',
      topic: 'clothing',
      ageGroup,
      difficulty: 'easy',
    },
    animals: {
      questionText: 'What are animals?',
      options: ['Living creatures', 'Plants', 'Buildings', 'Rocks'],
      correctAnswer: 'Living creatures',
      hintText: 'They move and breathe!',
      topic: 'animals',
      ageGroup,
      difficulty: 'easy',
    },
    weather: {
      questionText: 'What is weather?',
      options: ['Conditions outside', 'A type of food', 'A building', 'A sport'],
      correctAnswer: 'Conditions outside',
      hintText: 'It can be sunny, rainy, or cloudy!',
      topic: 'weather',
      ageGroup,
      difficulty: 'easy',
    },
    landmarks: {
      questionText: 'What is a landmark?',
      options: ['A famous place or building', 'A type of food', 'An animal', 'A sport'],
      correctAnswer: 'A famous place or building',
      hintText: 'People visit them to see something special!',
      topic: 'landmarks',
      ageGroup,
      difficulty: 'easy',
    },
    culture_food_music: {
      questionText: 'What does music make you want to do?',
      options: ['Dance', 'Sleep', 'Study', 'Eat'],
      correctAnswer: 'Dance',
      hintText: 'Music makes us move!',
      topic: 'culture_food_music',
      ageGroup,
      difficulty: 'easy',
    },
    toys: {
      questionText: 'What are toys for?',
      options: ['Playing and having fun', 'Eating', 'Working', 'Sleeping'],
      correctAnswer: 'Playing and having fun',
      hintText: 'Toys make playtime fun!',
      topic: 'toys',
      ageGroup,
      difficulty: 'easy',
    },
    kids_hobbies: {
      questionText: 'What is a hobby?',
      options: ['Something you enjoy doing', 'A chore', 'Homework', 'Sleeping'],
      correctAnswer: 'Something you enjoy doing',
      hintText: 'Hobbies are fun activities!',
      topic: 'kids_hobbies',
      ageGroup,
      difficulty: 'easy',
    },
    flag: {
      questionText: 'What is a flag?',
      options: ['A symbol of a country', 'A toy', 'A food', 'A sport'],
      correctAnswer: 'A symbol of a country',
      hintText: 'Every country has a special flag!',
      topic: 'flag',
      ageGroup,
      difficulty: 'easy',
    },
    video_intro: {
      questionText: 'Are you ready to learn?',
      options: ['Yes', 'No'],
      correctAnswer: 'Yes',
      hintText: 'Let\'s start our adventure!',
      topic: 'video_intro',
      ageGroup,
      difficulty: 'easy',
    },
    video_outro: {
      questionText: 'Did you have fun learning?',
      options: ['Yes', 'No'],
      correctAnswer: 'Yes',
      hintText: 'Great job exploring!',
      topic: 'video_outro',
      ageGroup,
      difficulty: 'easy',
    },
  };
  
  return simpleQuestions[topic];
}

/**
 * CULTURE/FOOD/MUSIC QUESTIONS - Age-appropriate puzzles + word games
 */
async function generateCultureFoodMusicQuestion(ageGroup: AgeGroup, destinationData?: Destination): Promise<AgeAppropriateQuestion> {
  const difficulty = getDifficultyForAge(ageGroup);
  
  // 30% chance for word games (ages 7+)
  if ((ageGroup !== '5-6') && Math.random() < 0.3) {
    const wordGame = generateWordGame(ageGroup, 'culture_food_music', destinationData);
    return {
      ...wordGame,
      options: wordGame.options || [],
      correctAnswer: wordGame.correctAnswer || wordGame.hangmanWord || wordGame.typingTargetWords?.[0] || '',
      topic: 'culture_food_music',
      ageGroup,
      difficulty,
    };
  }
  
  const culturalElements = destinationData ? {
    food: 'traditional food',
    music: 'traditional music',
    dance: 'traditional dance',
    greeting: destinationData.greeting || 'Hello'
  } : {
    food: 'special food',
    music: 'music',
    dance: 'dance',
    greeting: 'Hello'
  };

  switch (ageGroup) {
    case '5-6':
      return {
        questionText: `Which word describes happy music?`,
        options: ['upbeat', 'slow', 'quiet', 'dark'],
        correctAnswer: 'upbeat',
        hintText: 'Think about music that makes you want to dance!',
        topic: 'culture_food_music',
        ageGroup: '5-6',
        difficulty,
      };
    case '7-8':
    case '9-10':
      return {
        questionText: `What do people often do when celebrating with music?`,
        options: ['Dance', 'Sleep', 'Study', 'Work'],
        correctAnswer: 'Dance',
        hintText: 'Music and movement go together!',
        topic: 'culture_food_music',
        ageGroup,
        difficulty,
      };
    case '11-12':
    case '12-13':
      if (destinationData) {
        return {
          questionText: `In ${destinationData.country}, people greet each other by saying "${culturalElements.greeting}". What does this show?`,
          options: ['Cultural traditions', 'Nothing special', 'Unfriendliness', 'Confusion'],
          correctAnswer: 'Cultural traditions',
          hintText: 'Every culture has unique ways of greeting!',
          topic: 'culture_food_music',
          ageGroup,
          difficulty,
        };
      }
      return {
        questionText: 'How does music reflect a culture?',
        options: ['Through its unique rhythms and instruments', 'It doesn\'t', 'Only through volume', 'Only through speed'],
        correctAnswer: 'Through its unique rhythms and instruments',
        hintText: 'Different cultures create different sounds!',
        topic: 'culture_food_music',
        ageGroup,
        difficulty,
      };
    default:
      return generateFallbackQuestion(ageGroup, 'culture_food_music');
  }
}

/**
 * LANGUAGE QUESTIONS - Label/match for pronunciation practice + word games
 */
async function generateLanguageQuestion(ageGroup: AgeGroup, destinationData?: Destination): Promise<AgeAppropriateQuestion> {
  const difficulty = getDifficultyForAge(ageGroup);
  
  // 30% chance for word games (ages 7+)
  if ((ageGroup !== '5-6') && Math.random() < 0.3) {
    const wordGame = generateWordGame(ageGroup, 'language', destinationData);
    return {
      ...wordGame,
      options: wordGame.options || [],
      correctAnswer: wordGame.correctAnswer || wordGame.hangmanWord || wordGame.typingTargetWords?.[0] || '',
      topic: 'language',
      ageGroup,
      difficulty,
    };
  }
  
  const greeting = destinationData?.greeting || 'Hello';
  const country = destinationData?.country || 'this country';

  switch (ageGroup) {
    case '5-6':
      return {
        questionText: 'Which word is a greeting?',
        options: ['Hello', 'Table', 'Jump', 'Blue'],
        correctAnswer: 'Hello',
        hintText: 'You say this when you meet someone!',
        topic: 'language',
        ageGroup: '5-6',
        difficulty,
      };
    case '7-8':
      if (destinationData) {
        return {
          questionText: `In ${country}, people say "${greeting}" to greet each other. Which English greeting is similar?`,
          options: ['Hello', 'Goodbye', 'Thank you', 'Please'],
          correctAnswer: 'Hello',
          hintText: 'It\'s how people say hi!',
          topic: 'language',
          ageGroup: '7-8',
          difficulty,
        };
      }
      return {
        questionText: 'What is a synonym for "big"?',
        options: ['Large', 'Small', 'Tiny', 'Little'],
        correctAnswer: 'Large',
        hintText: 'It means the same thing!',
        topic: 'language',
        ageGroup: '7-8',
        difficulty,
      };
    case '9-10':
    case '11-12':
    case '12-13':
      const languagePairs = [
        { left: 'Hello', right: 'Greeting' },
        { left: 'Thank you', right: 'Gratitude' },
        { left: 'Goodbye', right: 'Farewell' },
        { left: 'Please', right: 'Request' }
      ];
      return generateMatchQuestion(
        languagePairs,
        'Match each word to its purpose',
        'Think about when you use each phrase!',
        ageGroup,
        'language'
      );
    default:
      return generateFallbackQuestion(ageGroup, 'language');
  }
}

/**
 * TOYS QUESTIONS - Age-appropriate puzzles
 */
async function generateToysQuestion(ageGroup: AgeGroup): Promise<AgeAppropriateQuestion> {
  const difficulty = getDifficultyForAge(ageGroup);

  switch (ageGroup) {
    case '5-6':
      return {
        questionText: 'Which toy helps you learn to build?',
        options: ['Blocks', 'Ball', 'Book', 'Crayon'],
        correctAnswer: 'Blocks',
        hintText: 'You can stack these to make towers!',
        topic: 'toys',
        ageGroup: '5-6',
        difficulty,
      };
    case '7-8':
      return {
        questionText: 'What do puzzle toys help you practice?',
        options: ['Problem-solving', 'Running', 'Singing', 'Drawing'],
        correctAnswer: 'Problem-solving',
        hintText: 'You have to figure out how pieces fit together!',
        topic: 'toys',
        ageGroup: '7-8',
        difficulty,
      };
    case '9-10':
      return {
        questionText: 'Which toy is best for learning about science?',
        options: ['Microscope kit', 'Stuffed animal', 'Jump rope', 'Coloring book'],
        correctAnswer: 'Microscope kit',
        hintText: 'This helps you look at tiny things closely!',
        topic: 'toys',
        ageGroup: '9-10',
        difficulty,
      };
    case '11-12':
    case '12-13':
      return {
        questionText: 'How do educational toys benefit learning?',
        options: ['They make learning fun and interactive', 'They don\'t help', 'They only entertain', 'They replace schools'],
        correctAnswer: 'They make learning fun and interactive',
        hintText: 'Play and learning work together!',
        topic: 'toys',
        ageGroup,
        difficulty,
      };
    default:
      return generateFallbackQuestion(ageGroup, 'toys');
  }
}

/**
 * KIDS HOBBIES QUESTIONS - Age-appropriate puzzles
 */
async function generateKidsHobbiesQuestion(ageGroup: AgeGroup): Promise<AgeAppropriateQuestion> {
  const difficulty = getDifficultyForAge(ageGroup);

  switch (ageGroup) {
    case '5-6':
      return {
        questionText: 'Which is a fun outdoor hobby?',
        options: ['Playing in the park', 'Sleeping', 'Eating', 'Sitting'],
        correctAnswer: 'Playing in the park',
        hintText: 'You do this outside with friends!',
        topic: 'kids_hobbies',
        ageGroup: '5-6',
        difficulty,
      };
    case '7-8':
      return {
        questionText: 'What hobby helps you stay active and healthy?',
        options: ['Sports', 'Watching TV', 'Sleeping', 'Eating'],
        correctAnswer: 'Sports',
        hintText: 'These activities make you move and exercise!',
        topic: 'kids_hobbies',
        ageGroup: '7-8',
        difficulty,
      };
    case '9-10':
      return {
        questionText: 'Which hobby develops creativity?',
        options: ['Drawing and painting', 'Just watching TV', 'Only sleeping', 'Doing nothing'],
        correctAnswer: 'Drawing and painting',
        hintText: 'These let you express your imagination!',
        topic: 'kids_hobbies',
        ageGroup: '9-10',
        difficulty,
      };
    case '11-12':
      return {
        questionText: 'Why are hobbies important for kids?',
        options: ['They help develop skills and interests', 'They waste time', 'They are only for fun', 'They don\'t matter'],
        correctAnswer: 'They help develop skills and interests',
        hintText: 'Hobbies teach us new things!',
        topic: 'kids_hobbies',
        ageGroup: '11-12',
        difficulty,
      };
    case '12-13':
      return {
        questionText: 'How can hobbies lead to future careers?',
        options: ['By building skills and passion in areas of interest', 'They can\'t', 'Only through luck', 'They always do'],
        correctAnswer: 'By building skills and passion in areas of interest',
        hintText: 'What you love to do now might become your job later!',
        topic: 'kids_hobbies',
        ageGroup: '12-13',
        difficulty,
      };
    default:
      return generateFallbackQuestion(ageGroup, 'kids_hobbies');
  }
}

function generateFallbackGeographyQuestion(ageGroup: AgeGroup, difficulty: QuestionDifficulty): AgeAppropriateQuestion {
  return {
    questionText: 'What is the largest ocean on Earth?',
    options: ['Pacific Ocean', 'Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean'],
    correctAnswer: 'Pacific Ocean',
    hintText: 'It\'s between Asia and America!',
    topic: 'geography',
    ageGroup,
    difficulty,
  };
}
