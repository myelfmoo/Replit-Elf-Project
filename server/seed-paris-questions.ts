import { questions } from "@shared/schema";
import type { InsertQuestion } from "@shared/schema";

// Paris/France Questions with varied question types
export const parisQuestions: Omit<InsertQuestion, 'id' | 'destinationId'>[] = [
  // ROUND 1: FLAG (Question 1)
  {
    questionText: "Which flag belongs to France?",
    questionType: "flag_recognition",
    correctAnswer: "fr",
    options: ["fr", "it", "nl", "de"],
    hintText: "Look for blue, white, and red vertical stripes!",
    stepOrder: 1,
    ageGroup: "7-8",
    topic: "country_info",
    difficulty: "easy",
    round: "flag",
    topicTier: "beginner"
  },
  
  // ROUND 1: CAPITAL CITY Questions (Q2-Q4)
  {
    questionText: "What is the capital city of France?",
    questionType: "multiple_choice",
    correctAnswer: "Paris",
    options: ["Paris", "Lyon", "Marseille", "Nice"],
    hintText: "It's a famous city with the Eiffel Tower!",
    stepOrder: 2,
    ageGroup: "7-8",
    topic: "capital_city",
    difficulty: "easy",
    round: "capital",
    topicTier: "beginner"
  },
  {
    questionText: "The capital of France is _____.",
    questionType: "fill_in_blank",
    correctAnswer: "Paris",
    hintText: "City of lights!",
    stepOrder: 3,
    ageGroup: "7-8",
    topic: "capital_city",
    difficulty: "easy",
    round: "capital",
    topicTier: "beginner"
  },
  {
    questionText: "Paris is the capital of France.",
    questionType: "true_false",
    correctAnswer: "true",
    options: ["true", "false"],
    hintText: "Think about what you just learned!",
    stepOrder: 4,
    ageGroup: "7-8",
    topic: "capital_city",
    difficulty: "easy",
    round: "capital",
    topicTier: "beginner"
  },

  // ROUND 1: CULTURE Questions (Q5-Q7)
  {
    questionText: "What yummy food is France famous for?",
    questionType: "multiple_choice",
    correctAnswer: "Croissants and cheese",
    options: ["Croissants and cheese", "Sushi and ramen", "Tacos and burritos", "Curry and rice"],
    hintText: "They love fresh bread and delicious cheese!",
    stepOrder: 5,
    ageGroup: "7-8",
    topic: "food",
    difficulty: "easy",
    round: "culture",
    topicTier: "beginner"
  },
  {
    questionText: "Unscramble the letters to find France's tasty bread: TASRICOSN",
    questionType: "word_scramble",
    correctAnswer: "CROISSANT",
    hintText: "It's crescent-shaped and buttery!",
    stepOrder: 6,
    ageGroup: "7-8",
    topic: "food",
    difficulty: "medium",
    round: "culture",
    topicTier: "beginner"
  },
  {
    questionText: "What language do people speak in France?",
    questionType: "multiple_choice",
    correctAnswer: "French",
    options: ["French", "Spanish", "German", "Italian"],
    hintText: "They say 'Bonjour' to say hello!",
    stepOrder: 7,
    ageGroup: "7-8",
    topic: "language",
    difficulty: "easy",
    round: "culture",
    topicTier: "beginner"
  },

  // ROUND 1: GEOGRAPHY/LANDMARKS Questions (Q8-Q10)
  {
    questionText: "What famous tower is in Paris?",
    questionType: "multiple_choice",
    correctAnswer: "Eiffel Tower",
    options: ["Eiffel Tower", "Big Ben", "Leaning Tower", "CN Tower"],
    hintText: "It's made of iron and lights up at night!",
    stepOrder: 8,
    ageGroup: "7-8",
    topic: "landmarks",
    difficulty: "easy",
    round: "geography",
    topicTier: "beginner"
  },
  {
    questionText: "What kind of weather does Paris have?",
    questionType: "multiple_choice",
    correctAnswer: "Four seasons with mild weather",
    options: ["Four seasons with mild weather", "Always very hot", "Always snowing", "Desert climate"],
    hintText: "They have spring, summer, fall, and winter!",
    stepOrder: 9,
    ageGroup: "7-8",
    topic: "weather",
    difficulty: "easy",
    round: "geography",
    topicTier: "beginner"
  },
  {
    questionText: "What famous art museum is in Paris?",
    questionType: "multiple_choice",
    correctAnswer: "Louvre Museum",
    options: ["Louvre Museum", "British Museum", "MoMA", "Guggenheim"],
    hintText: "It has a glass pyramid entrance!",
    stepOrder: 10,
    ageGroup: "7-8",
    topic: "landmarks",
    difficulty: "easy",
    round: "geography",
    topicTier: "beginner"
  },

  // ROUND 2: CAPITAL CITIES (Q11-Q15)
  {
    questionText: "Match the Paris landmarks with their features:",
    questionType: "matching",
    correctAnswer: "Eiffel Tower-Iron structure|Louvre Museum-Glass pyramid",
    matchingPairs: [
      { left: "Eiffel Tower", right: "Iron structure" },
      { left: "Louvre Museum", right: "Glass pyramid" }
    ],
    hintText: "Think about what makes each landmark special!",
    stepOrder: 11,
    ageGroup: "7-8",
    topic: "landmarks",
    difficulty: "medium",
    round: "capital",
    topicTier: "intermediate"
  },
  {
    questionText: "How tall is the Eiffel Tower?",
    questionType: "multiple_choice",
    correctAnswer: "About 330 meters (1,083 feet)",
    options: ["About 330 meters (1,083 feet)", "100 meters", "500 meters", "50 meters"],
    hintText: "It's as tall as an 81-story building!",
    stepOrder: 12,
    ageGroup: "7-8",
    topic: "famous_city",
    difficulty: "medium",
    round: "capital",
    topicTier: "intermediate"
  },
  {
    questionText: "The Eiffel Tower was built in 1889.",
    questionType: "true_false",
    correctAnswer: "true",
    options: ["true", "false"],
    hintText: "It was built a long time ago!",
    stepOrder: 13,
    ageGroup: "7-8",
    topic: "famous_city",
    difficulty: "medium",
    round: "capital",
    topicTier: "intermediate"
  },
  {
    questionText: "Unscramble: FIFELE OREWT",
    questionType: "word_scramble",
    correctAnswer: "EIFFEL TOWER",
    hintText: "The most famous tower in Paris!",
    stepOrder: 14,
    ageGroup: "7-8",
    topic: "landmarks",
    difficulty: "hard",
    round: "capital",
    topicTier: "intermediate"
  },
  {
    questionText: "Paris is nicknamed the City of _____.",
    questionType: "fill_in_blank",
    correctAnswer: "Light",
    hintText: "It glows and shines at night!",
    stepOrder: 15,
    ageGroup: "7-8",
    topic: "famous_city",
    difficulty: "medium",
    round: "capital",
    topicTier: "intermediate"
  },

  // ROUND 3: CULTURE (Q16-Q20)
  {
    questionText: "What is a popular French bread?",
    questionType: "multiple_choice",
    correctAnswer: "Baguette",
    options: ["Baguette", "Naan", "Tortilla", "Pita"],
    hintText: "It's long and crispy!",
    stepOrder: 16,
    ageGroup: "7-8",
    topic: "food",
    difficulty: "easy",
    round: "culture",
    topicTier: "intermediate"
  },
  {
    questionText: "What money do people use in France?",
    questionType: "multiple_choice",
    correctAnswer: "Euro",
    options: ["Euro", "Dollar", "Pound", "Yen"],
    hintText: "Many European countries use this!",
    stepOrder: 17,
    ageGroup: "7-8",
    topic: "currency",
    difficulty: "medium",
    round: "culture",
    topicTier: "intermediate"
  },
  {
    questionText: "Match the French greetings:",
    questionType: "matching",
    correctAnswer: "Bonjour-Hello|Merci-Thank you",
    matchingPairs: [
      { left: "Bonjour", right: "Hello" },
      { left: "Merci", right: "Thank you" }
    ],
    hintText: "Learn some French words!",
    stepOrder: 18,
    ageGroup: "7-8",
    topic: "language",
    difficulty: "medium",
    round: "culture",
    topicTier: "intermediate"
  },
  {
    questionText: "When is Bastille Day celebrated in France?",
    questionType: "multiple_choice",
    correctAnswer: "July 14th",
    options: ["July 14th", "January 1st", "December 25th", "April 1st"],
    hintText: "It's in the summer with fireworks!",
    stepOrder: 19,
    ageGroup: "7-8",
    topic: "culture",
    difficulty: "medium",
    round: "culture",
    topicTier: "intermediate"
  },
  {
    questionText: "French people wear berets (special hats).",
    questionType: "true_false",
    correctAnswer: "true",
    options: ["true", "false"],
    hintText: "It's a traditional French hat!",
    stepOrder: 20,
    ageGroup: "7-8",
    topic: "clothing",
    difficulty: "easy",
    round: "culture",
    topicTier: "intermediate"
  },

  // ROUND 4: GEOGRAPHY (Q21-Q25)
  {
    questionText: "What river flows through Paris?",
    questionType: "multiple_choice",
    correctAnswer: "Seine River",
    options: ["Seine River", "Thames River", "Nile River", "Amazon River"],
    hintText: "You can take boat rides on it!",
    stepOrder: 21,
    ageGroup: "7-8",
    topic: "landmarks",
    difficulty: "medium",
    round: "geography",
    topicTier: "intermediate"
  },
  {
    questionText: "The _____ River flows through Paris.",
    questionType: "fill_in_blank",
    correctAnswer: "Seine",
    hintText: "Sounds like 'sane'!",
    stepOrder: 22,
    ageGroup: "7-8",
    topic: "landmarks",
    difficulty: "medium",
    round: "geography",
    topicTier: "intermediate"
  },
  {
    questionText: "Paris has mild weather with all four seasons.",
    questionType: "true_false",
    correctAnswer: "true",
    options: ["true", "false"],
    hintText: "Spring, summer, fall, and winter!",
    stepOrder: 23,
    ageGroup: "7-8",
    topic: "weather",
    difficulty: "easy",
    round: "geography",
    topicTier: "intermediate"
  },
  {
    questionText: "Unscramble the river name: ENISE",
    questionType: "word_scramble",
    correctAnswer: "SEINE",
    hintText: "The river in Paris!",
    stepOrder: 24,
    ageGroup: "7-8",
    topic: "landmarks",
    difficulty: "hard",
    round: "geography",
    topicTier: "intermediate"
  },
  {
    questionText: "Which cathedral is famous in Paris?",
    questionType: "multiple_choice",
    correctAnswer: "Notre-Dame",
    options: ["Notre-Dame", "Westminster Abbey", "St. Peter's", "Sagrada Familia"],
    hintText: "It's on an island in the Seine!",
    stepOrder: 25,
    ageGroup: "7-8",
    topic: "landmarks",
    difficulty: "medium",
    round: "geography",
    topicTier: "intermediate"
  },

  // ROUND 5: ADVANCED (Q26-Q30)
  {
    questionText: "Put these Paris landmarks in order from OLDEST to NEWEST:",
    questionType: "ordering",
    correctAnswer: "Notre-Dame,Eiffel Tower,Louvre Pyramid",
    orderItems: ["Louvre Pyramid", "Eiffel Tower", "Notre-Dame"],
    hintText: "Think about when they were built!",
    stepOrder: 26,
    ageGroup: "7-8",
    topic: "landmarks",
    difficulty: "hard",
    round: "advanced",
    topicTier: "expert"
  },
  {
    questionText: "Match these French foods with their types:",
    questionType: "matching",
    correctAnswer: "Croissant-Pastry|Baguette-Bread",
    matchingPairs: [
      { left: "Croissant", right: "Pastry" },
      { left: "Baguette", right: "Bread" }
    ],
    hintText: "One is sweet, one is savory!",
    stepOrder: 27,
    ageGroup: "7-8",
    topic: "food",
    difficulty: "medium",
    round: "advanced",
    topicTier: "expert"
  },
  {
    questionText: "The Euro is used in France and many other European countries.",
    questionType: "true_false",
    correctAnswer: "true",
    options: ["true", "false"],
    hintText: "Many countries share this currency!",
    stepOrder: 28,
    ageGroup: "7-8",
    topic: "currency",
    difficulty: "medium",
    round: "advanced",
    topicTier: "expert"
  },
  {
    questionText: "France is famous for its _____ and wine.",
    questionType: "fill_in_blank",
    correctAnswer: "cheese",
    hintText: "There are over 1,000 types!",
    stepOrder: 29,
    ageGroup: "7-8",
    topic: "food",
    difficulty: "hard",
    round: "advanced",
    topicTier: "expert"
  },
  {
    questionText: "Unscramble the museum name: VELUOR",
    questionType: "word_scramble",
    correctAnswer: "LOUVRE",
    hintText: "The famous art museum!",
    stepOrder: 30,
    ageGroup: "7-8",
    topic: "landmarks",
    difficulty: "hard",
    round: "advanced",
    topicTier: "expert"
  }
];

// Export function to seed Paris questions
export async function seedParisQuestions(db: any, destinationId: string) {
  const questionsToInsert = parisQuestions.map(q => ({
    ...q,
    destinationId
  }));
  
  await db.insert(questions).values(questionsToInsert);
  console.log(`✓ Seeded ${questionsToInsert.length} varied Paris questions`);
}
