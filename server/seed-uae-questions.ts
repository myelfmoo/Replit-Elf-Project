import { questions } from "@shared/schema";
import type { InsertQuestion } from "@shared/schema";

// UAE Questions based on provided JSON with varied question types
export const uaeQuestions: Omit<InsertQuestion, 'id' | 'destinationId'>[] = [
  // ROUND 1: FLAG (Question 1)
  {
    questionText: "Which flag belongs to the United Arab Emirates?",
    questionType: "flag_recognition",
    correctAnswer: "ae",
    options: ["ae", "sa", "jo", "kw"],
    hintText: "Look for red, green, white, and black stripes!",
    stepOrder: 1,
    ageGroup: "7-8",
    topic: "country_info",
    difficulty: "easy",
    round: "flag",
    topicTier: "beginner"
  },
  
  // ROUND 1: CAPITAL CITY Questions (Q2-Q4) - VARIED TYPES
  {
    questionText: "What is the capital city of the United Arab Emirates?",
    questionType: "multiple_choice",
    correctAnswer: "Abu Dhabi",
    options: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman"],
    hintText: "The capital is a big, important city with tall buildings and palm trees.",
    stepOrder: 2,
    ageGroup: "7-8",
    topic: "capital_city",
    difficulty: "easy",
    round: "capital",
    topicTier: "beginner"
  },
  {
    questionText: "The capital of UAE is ____ Dhabi.",
    questionType: "fill_in_blank",
    correctAnswer: "Abu",
    hintText: "It starts with 'A'!",
    stepOrder: 3,
    ageGroup: "7-8",
    topic: "capital_city",
    difficulty: "easy",
    round: "capital",
    topicTier: "beginner"
  },
  {
    questionText: "Abu Dhabi is the capital of United Arab Emirates.",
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

  // ROUND 1: CULTURE Questions (Q5-Q7) - VARIED TYPES
  {
    questionText: "What yummy food do people in the UAE like to eat?",
    questionType: "multiple_choice",
    correctAnswer: "Sweet dates and machboos",
    options: ["Sweet dates and machboos", "Pizza and burgers", "Sushi and ramen", "Tacos and burritos"],
    hintText: "They love sweet dates and rice with meat!",
    stepOrder: 5,
    ageGroup: "7-8",
    topic: "food",
    difficulty: "easy",
    round: "culture",
    topicTier: "beginner"
  },
  {
    questionText: "Unscramble the letters to find what people wear in UAE: AKNADUR",
    questionType: "word_scramble",
    correctAnswer: "KANDURA",
    hintText: "It's a long white robe that men wear!",
    stepOrder: 6,
    ageGroup: "7-8",
    topic: "clothing",
    difficulty: "medium",
    round: "culture",
    topicTier: "beginner"
  },
  {
    questionText: "What language do people speak in the UAE?",
    questionType: "multiple_choice",
    correctAnswer: "Arabic",
    options: ["Arabic", "Spanish", "French", "Chinese"],
    hintText: "They say 'Marhaba' to say hello!",
    stepOrder: 7,
    ageGroup: "7-8",
    topic: "language",
    difficulty: "easy",
    round: "culture",
    topicTier: "beginner"
  },

  // ROUND 1: GEOGRAPHY/LANDMARKS Questions (Q8-Q10) - VARIED TYPES
  {
    questionText: "What animal is famous in the UAE?",
    questionType: "multiple_choice",
    correctAnswer: "Camels",
    options: ["Camels", "Penguins", "Polar bears", "Kangaroos"],
    hintText: "They're called the 'ships of the desert'!",
    stepOrder: 8,
    ageGroup: "7-8",
    topic: "animals",
    difficulty: "easy",
    round: "geography",
    topicTier: "beginner"
  },
  {
    questionText: "Is the UAE hot or cold?",
    questionType: "multiple_choice",
    correctAnswer: "Very hot and sunny",
    options: ["Very hot and sunny", "Very cold and snowy", "Rainy all year", "Always foggy"],
    hintText: "Perfect for the beach!",
    stepOrder: 9,
    ageGroup: "7-8",
    topic: "weather",
    difficulty: "easy",
    round: "geography",
    topicTier: "beginner"
  },
  {
    questionText: "What cool place looks like a giant palm tree in the sea?",
    questionType: "multiple_choice",
    correctAnswer: "Palm Island",
    options: ["Palm Island", "Circle Island", "Square Island", "Triangle Island"],
    hintText: "It's shaped like a palm tree!",
    stepOrder: 10,
    ageGroup: "7-8",
    topic: "landmarks",
    difficulty: "easy",
    round: "geography",
    topicTier: "beginner"
  },

  // ROUND 2: CAPITAL CITIES (Q11-Q15) - MORE DEPTH
  {
    questionText: "Which city has the President's palace in UAE?",
    questionType: "multiple_choice",
    correctAnswer: "Abu Dhabi",
    options: ["Abu Dhabi", "Dubai", "Sharjah", "Fujairah"],
    hintText: "It's the capital city!",
    stepOrder: 11,
    ageGroup: "7-8",
    topic: "capital_city",
    difficulty: "medium",
    round: "capital",
    topicTier: "intermediate"
  },
  {
    questionText: "Match the UAE cities with their features:",
    questionType: "matching",
    correctAnswer: "Dubai-Tallest building|Abu Dhabi-Capital city",
    matchingPairs: [
      { left: "Dubai", right: "Tallest building" },
      { left: "Abu Dhabi", right: "Capital city" }
    ],
    hintText: "Think about what makes each city special!",
    stepOrder: 12,
    ageGroup: "7-8",
    topic: "famous_city",
    difficulty: "medium",
    round: "capital",
    topicTier: "intermediate"
  },
  {
    questionText: "What is Dubai's tallest building called?",
    questionType: "multiple_choice",
    correctAnswer: "Burj Khalifa",
    options: ["Burj Khalifa", "Burj Al Arab", "Emirates Tower", "Dubai Mall"],
    hintText: "It's over 828 meters tall with amazing lights!",
    stepOrder: 13,
    ageGroup: "7-8",
    topic: "famous_city",
    difficulty: "medium",
    round: "capital",
    topicTier: "intermediate"
  },
  {
    questionText: "The Burj Khalifa is the tallest building in the world.",
    questionType: "true_false",
    correctAnswer: "true",
    options: ["true", "false"],
    hintText: "It touches the sky!",
    stepOrder: 14,
    ageGroup: "7-8",
    topic: "famous_city",
    difficulty: "easy",
    round: "capital",
    topicTier: "intermediate"
  },
  {
    questionText: "Unscramble: RUBJ AAKIHLF",
    questionType: "word_scramble",
    correctAnswer: "BURJ KHALIFA",
    hintText: "The tallest building in Dubai!",
    stepOrder: 15,
    ageGroup: "7-8",
    topic: "famous_city",
    difficulty: "hard",
    round: "capital",
    topicTier: "intermediate"
  },

  // ROUND 3: CULTURE (Q16-Q20)
  {
    questionText: "What is a popular Emirati dish with rice and spices?",
    questionType: "multiple_choice",
    correctAnswer: "Machboos",
    options: ["Machboos", "Spaghetti", "Fried rice", "Tacos"],
    hintText: "Rice with meat, onions, and saffron spices.",
    stepOrder: 16,
    ageGroup: "7-8",
    topic: "food",
    difficulty: "medium",
    round: "culture",
    topicTier: "intermediate"
  },
  {
    questionText: "What kind of money do people use in the UAE?",
    questionType: "multiple_choice",
    correctAnswer: "Dirhams",
    options: ["Dirhams", "Dollars", "Euros", "Pounds"],
    hintText: "Colorful coins and notes!",
    stepOrder: 17,
    ageGroup: "7-8",
    topic: "currency",
    difficulty: "medium",
    round: "culture",
    topicTier: "intermediate"
  },
  {
    questionText: "Women in UAE wear black dresses called _____.",
    questionType: "fill_in_blank",
    correctAnswer: "abayas",
    hintText: "It starts with 'A' and is light and cool!",
    stepOrder: 18,
    ageGroup: "7-8",
    topic: "clothing",
    difficulty: "medium",
    round: "culture",
    topicTier: "intermediate"
  },
  {
    questionText: "When is UAE National Day celebrated?",
    questionType: "multiple_choice",
    correctAnswer: "December 2nd",
    options: ["December 2nd", "January 1st", "July 4th", "November 11th"],
    hintText: "It's in December with flags and fireworks!",
    stepOrder: 19,
    ageGroup: "7-8",
    topic: "culture",
    difficulty: "medium",
    round: "culture",
    topicTier: "intermediate"
  },
  {
    questionText: "People in UAE celebrate National Day with flags and fireworks.",
    questionType: "true_false",
    correctAnswer: "true",
    options: ["true", "false"],
    hintText: "It's a fun celebration!",
    stepOrder: 20,
    ageGroup: "7-8",
    topic: "culture",
    difficulty: "easy",
    round: "culture",
    topicTier: "intermediate"
  },

  // ROUND 4: GEOGRAPHY (Q21-Q25)
  {
    questionText: "Why are camels important in UAE history?",
    questionType: "multiple_choice",
    correctAnswer: "They carried people and goods across the desert",
    options: [
      "They carried people and goods across the desert",
      "They were used for racing only",
      "They were pets",
      "They made milk"
    ],
    hintText: "Long before cars, camels helped families travel and survive!",
    stepOrder: 21,
    ageGroup: "7-8",
    topic: "animals",
    difficulty: "medium",
    round: "geography",
    topicTier: "intermediate"
  },
  {
    questionText: "What man-made island is shaped like a palm tree?",
    questionType: "multiple_choice",
    correctAnswer: "Palm Jumeirah",
    options: ["Palm Jumeirah", "Star Island", "Moon Island", "Sun Island"],
    hintText: "You can see it from space!",
    stepOrder: 22,
    ageGroup: "7-8",
    topic: "landmarks",
    difficulty: "medium",
    round: "geography",
    topicTier: "intermediate"
  },
  {
    questionText: "The UAE has mostly ____ and dry weather.",
    questionType: "fill_in_blank",
    correctAnswer: "hot",
    hintText: "It's perfect for swimming!",
    stepOrder: 23,
    ageGroup: "7-8",
    topic: "weather",
    difficulty: "easy",
    round: "geography",
    topicTier: "intermediate"
  },
  {
    questionText: "Unscramble the island name: PLAM HMJIUERA",
    questionType: "word_scramble",
    correctAnswer: "PALM JUMEIRAH",
    hintText: "It's shaped like a palm tree!",
    stepOrder: 24,
    ageGroup: "7-8",
    topic: "landmarks",
    difficulty: "hard",
    round: "geography",
    topicTier: "intermediate"
  },
  {
    questionText: "The Palm Jumeirah can be seen from space.",
    questionType: "true_false",
    correctAnswer: "true",
    options: ["true", "false"],
    hintText: "It's one of the most famous landmarks!",
    stepOrder: 25,
    ageGroup: "7-8",
    topic: "landmarks",
    difficulty: "medium",
    round: "geography",
    topicTier: "intermediate"
  },

  // ROUND 5: ADVANCED (Q26-Q30) - MIX OF CHALLENGING QUESTIONS
  {
    questionText: "Match these Arabic greetings with their meanings:",
    questionType: "matching",
    correctAnswer: "Marhaba-Hello|Shukran-Thank you",
    matchingPairs: [
      { left: "Marhaba", right: "Hello" },
      { left: "Shukran", right: "Thank you" }
    ],
    hintText: "Learn some Arabic words!",
    stepOrder: 26,
    ageGroup: "7-8",
    topic: "language",
    difficulty: "hard",
    round: "advanced",
    topicTier: "expert"
  },
  {
    questionText: "Put these UAE cities in order from WEST to EAST:",
    questionType: "ordering",
    correctAnswer: "Abu Dhabi,Dubai,Fujairah",
    orderItems: ["Fujairah", "Dubai", "Abu Dhabi"],
    hintText: "Look at a map of UAE!",
    stepOrder: 27,
    ageGroup: "7-8",
    topic: "famous_city",
    difficulty: "hard",
    round: "advanced",
    topicTier: "expert"
  },
  {
    questionText: "The UAE currency (dirham) is connected to which other currency?",
    questionType: "multiple_choice",
    correctAnswer: "US Dollar",
    options: ["US Dollar", "Euro", "British Pound", "Japanese Yen"],
    hintText: "It helps make trading easier!",
    stepOrder: 28,
    ageGroup: "7-8",
    topic: "currency",
    difficulty: "hard",
    round: "advanced",
    topicTier: "expert"
  },
  {
    questionText: "Camels are celebrated in UAE with races and festivals.",
    questionType: "true_false",
    correctAnswer: "true",
    options: ["true", "false"],
    hintText: "They're part of Emirati identity!",
    stepOrder: 29,
    ageGroup: "7-8",
    topic: "animals",
    difficulty: "medium",
    round: "advanced",
    topicTier: "expert"
  },
  {
    questionText: "In 1971, seven emirates united to form the ____.",
    questionType: "fill_in_blank",
    correctAnswer: "UAE",
    hintText: "The United Arab Emirates!",
    stepOrder: 30,
    ageGroup: "7-8",
    topic: "culture",
    difficulty: "hard",
    round: "advanced",
    topicTier: "expert"
  }
];

// Export function to seed UAE questions
export async function seedUAEQuestions(db: any, destinationId: string) {
  const questionsToInsert = uaeQuestions.map(q => ({
    ...q,
    destinationId
  }));
  
  await db.insert(questions).values(questionsToInsert);
  console.log(`✓ Seeded ${questionsToInsert.length} varied UAE questions`);
}
