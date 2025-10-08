/**
 * Dynamic Question Generator
 * Creates educational questions from API data
 */

import {
  getCountryData,
  getCountryByCode,
  getHistoryForDate,
  getNASAImageOfDay,
  getNumberFact,
  getWeather,
  getTriviaQuestions,
  type CountryData,
} from './api-utils';

export type GeneratedQuestion = {
  questionText: string;
  options: string[];
  correctAnswer: string;
  hintText: string;
  questionType: 'multiple_choice' | 'math' | 'geography';
  apiSource?: string;
};

/**
 * Generate geography questions from country data
 */
export async function generateGeographyQuestion(): Promise<GeneratedQuestion> {
  const countries = await getCountryData();
  const randomCountry = countries[Math.floor(Math.random() * countries.length)];
  
  const questionTypes = [
    // Capital city question
    () => {
      const otherCountries = countries
        .filter(c => c.capital && c.capital[0] !== randomCountry.capital?.[0])
        .sort(() => 0.5 - Math.random())
        .slice(0, 3);
      
      return {
        questionText: `What is the capital of ${randomCountry.name.common}?`,
        options: [
          randomCountry.capital?.[0] || 'Unknown',
          ...otherCountries.map(c => c.capital?.[0] || 'Unknown'),
        ].sort(() => 0.5 - Math.random()),
        correctAnswer: randomCountry.capital?.[0] || 'Unknown',
        hintText: `This city is located in ${randomCountry.region}.`,
        questionType: 'geography' as const,
        apiSource: 'REST Countries API',
      };
    },
    
    // Flag question
    () => {
      const otherCountries = countries
        .filter(c => c.flag !== randomCountry.flag)
        .sort(() => 0.5 - Math.random())
        .slice(0, 3);
      
      return {
        questionText: `Which country has this flag? ${randomCountry.flag}`,
        options: [
          randomCountry.name.common,
          ...otherCountries.map(c => c.name.common),
        ].sort(() => 0.5 - Math.random()),
        correctAnswer: randomCountry.name.common,
        hintText: `This country is in ${randomCountry.region}.`,
        questionType: 'geography' as const,
        apiSource: 'REST Countries API',
      };
    },
    
    // Population comparison
    () => {
      const otherCountry = countries
        .filter(c => c.name.common !== randomCountry.name.common)
        [Math.floor(Math.random() * (countries.length - 1))];
      
      const larger = randomCountry.population > otherCountry.population 
        ? randomCountry.name.common 
        : otherCountry.name.common;
      
      return {
        questionText: `Which country has a larger population?`,
        options: [randomCountry.name.common, otherCountry.name.common],
        correctAnswer: larger,
        hintText: `Think about the size and region of each country.`,
        questionType: 'geography' as const,
        apiSource: 'REST Countries API',
      };
    },
  ];
  
  const selectedType = questionTypes[Math.floor(Math.random() * questionTypes.length)];
  return selectedType();
}

/**
 * Generate math questions using Numbers API
 */
export async function generateMathQuestion(): Promise<GeneratedQuestion> {
  const number = Math.floor(Math.random() * 100) + 1;
  const fact = await getNumberFact(number, 'math');
  
  // Generate simple math question
  const a = Math.floor(Math.random() * 50) + 1;
  const b = Math.floor(Math.random() * 50) + 1;
  const operations = [
    { op: '+', answer: a + b, text: `${a} + ${b}` },
    { op: '-', answer: Math.max(a, b) - Math.min(a, b), text: `${Math.max(a, b)} - ${Math.min(a, b)}` },
    { op: '×', answer: a * b, text: `${a} × ${b}` },
  ];
  
  const selected = operations[Math.floor(Math.random() * operations.length)];
  const correctAnswer = selected.answer.toString();
  
  // Generate wrong options
  const options = [
    correctAnswer,
    (selected.answer + 1).toString(),
    (selected.answer - 1).toString(),
    (selected.answer + 5).toString(),
  ].filter((v, i, arr) => arr.indexOf(v) === i) // Remove duplicates
    .slice(0, 4)
    .sort(() => 0.5 - Math.random());
  
  return {
    questionText: `What is ${selected.text}?`,
    options,
    correctAnswer,
    hintText: fact.text || `Try solving step by step!`,
    questionType: 'math',
    apiSource: 'Numbers API',
  };
}

/**
 * Generate history questions
 */
export async function generateHistoryQuestion(): Promise<GeneratedQuestion> {
  const today = new Date();
  const events = await getHistoryForDate(today.getMonth() + 1, today.getDate());
  
  if (events.length > 0) {
    const event = events[Math.floor(Math.random() * events.length)];
    const correctYear = event.year;
    
    // Generate plausible wrong years
    const options = [
      correctYear.toString(),
      (correctYear - 10).toString(),
      (correctYear + 10).toString(),
      (correctYear - 5).toString(),
    ].sort(() => 0.5 - Math.random());
    
    return {
      questionText: `In what year did this happen? "${event.text.substring(0, 100)}..."`,
      options,
      correctAnswer: correctYear.toString(),
      hintText: `This happened in the ${Math.floor(correctYear / 100) * 100}s.`,
      questionType: 'multiple_choice',
      apiSource: 'Today in History API',
    };
  }
  
  // Fallback to general trivia
  return generateTriviaQuestion();
}

/**
 * Generate space/science questions using NASA API
 */
export async function generateSpaceQuestion(): Promise<GeneratedQuestion> {
  const nasaData = await getNASAImageOfDay();
  
  return {
    questionText: `What is this NASA image about? "${nasaData.title}"`,
    options: [
      nasaData.title,
      'The Moon Landing',
      'A Solar Eclipse',
      'The Hubble Telescope',
    ].sort(() => 0.5 - Math.random()).slice(0, 4),
    correctAnswer: nasaData.title,
    hintText: nasaData.explanation.substring(0, 100) + '...',
    questionType: 'multiple_choice',
    apiSource: 'NASA APOD API',
  };
}

/**
 * Generate trivia questions from Open Trivia DB
 */
export async function generateTriviaQuestion(): Promise<GeneratedQuestion> {
  const questions = await getTriviaQuestions(1, 9); // Category 9 = General Knowledge
  
  if (questions.length > 0) {
    const q = questions[0];
    
    // Decode HTML entities (server-safe)
    const decodeHTML = (html: string) => {
      return html
        .replace(/&quot;/g, '"')
        .replace(/&#039;/g, "'")
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>');
    };
    
    // Decode all strings for consistency
    const decodedCorrectAnswer = decodeHTML(q.correct_answer);
    const options = [...q.incorrect_answers, q.correct_answer]
      .map(decodeHTML)
      .sort(() => 0.5 - Math.random());
    
    return {
      questionText: decodeHTML(q.question),
      options,
      correctAnswer: decodedCorrectAnswer,
      hintText: `This is a ${q.difficulty} level question about ${q.category}.`,
      questionType: 'multiple_choice',
      apiSource: 'Open Trivia DB',
    };
  }
  
  // Fallback
  return {
    questionText: 'What is 2 + 2?',
    options: ['3', '4', '5', '6'],
    correctAnswer: '4',
    hintText: 'A simple addition problem!',
    questionType: 'math',
  };
}

/**
 * Generate a random educational question
 */
export async function generateRandomQuestion(): Promise<GeneratedQuestion> {
  const generators = [
    generateGeographyQuestion,
    generateMathQuestion,
    generateHistoryQuestion,
  ];
  
  try {
    const randomGenerator = generators[Math.floor(Math.random() * generators.length)];
    return await randomGenerator();
  } catch (error) {
    console.error('Error generating question:', error);
    // Fallback question
    return {
      questionText: 'What is the largest continent?',
      options: ['Asia', 'Africa', 'Europe', 'Antarctica'],
      correctAnswer: 'Asia',
      hintText: 'It has the most people!',
      questionType: 'geography',
    };
  }
}
