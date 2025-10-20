import { readFileSync } from 'fs';
import { db } from '../server/db';
import { questions } from '../shared/schema';

// Map JSON age ranges to our system
const AGE_MAP: Record<string, string[]> = {
  '5-6': ['4-5', '6-7'],
  '7-8': ['8-9'],
  '9-10': ['10-11'],
  '11-12': ['12-13'],
  '12-13': ['14-15']
};

// Map JSON categories to our topics
const CATEGORY_MAP: Record<string, string> = {
  'Culture': 'culture_food_music',
  'History': 'history',
  'Geography': 'culture_food_music',
  'Language': 'language',
  'Science': 'science',
  'Food': 'culture_food_music',
  'Art': 'culture_food_music',
  'Famous People': 'history',
  'Landmarks': 'landmark',
  'Traditions': 'culture_food_music'
};

// Difficulty map by age
const DIFFICULTY_MAP: Record<string, string> = {
  '5-6': 'easy',
  '7-8': 'medium',
  '9-10': 'medium',
  '11-12': 'hard',
  '12-13': 'hard'
};

interface QuestionData {
  id: number;
  age_range: string;
  category: string;
  question: string;
  answer: string;
}

interface JSONData {
  country: string;
  city: string;
  questions: QuestionData[];
}

async function importQuestions(filePath: string, destinationId: string) {
  console.log(`\nImporting questions from ${filePath}...`);
  
  const jsonData: JSONData = JSON.parse(readFileSync(filePath, 'utf-8'));
  
  // Deduplicate questions by removing variation text
  const uniqueQuestions = new Map<string, QuestionData>();
  
  for (const q of jsonData.questions) {
    // Remove variation text: (Age X-Y, Category Z, Variation N)
    const cleanQuestion = q.question.replace(/\s*\(Age \d+-\d+, Category \w+, Variation \d+\)/, '');
    const key = `${q.age_range}|${q.category}|${cleanQuestion}`;
    
    if (!uniqueQuestions.has(key)) {
      uniqueQuestions.set(key, {
        ...q,
        question: cleanQuestion
      });
    }
  }
  
  console.log(`Found ${uniqueQuestions.size} unique questions (from ${jsonData.questions.length} total)`);
  
  // Group by our age system
  const questionsToInsert: any[] = [];
  let questionOrder = 2; // Start at Q2 (Q1 is intro video, Q9 is flag, Q10 is outro)
  
  for (const [key, q] of uniqueQuestions) {
    // Find which of our age groups this maps to
    for (const [ourAge, theirAges] of Object.entries(AGE_MAP)) {
      if (theirAges.includes(q.age_range)) {
        const topic = CATEGORY_MAP[q.category] || 'culture_food_music';
        const difficulty = DIFFICULTY_MAP[ourAge];
        
        questionsToInsert.push({
          destinationId,
          questionText: q.question,
          questionType: 'fill_in_blank',
          correctAnswer: q.answer,
          questionOrder,
          ageGroup: ourAge,
          topic,
          difficulty
        });
        
        // Cycle through Q2-Q8
        questionOrder++;
        if (questionOrder > 8) questionOrder = 2;
      }
    }
  }
  
  // Insert in batches
  const batchSize = 100;
  let inserted = 0;
  
  for (let i = 0; i < questionsToInsert.length; i += batchSize) {
    const batch = questionsToInsert.slice(i, i + batchSize);
    await db.insert(questions).values(batch);
    inserted += batch.length;
    console.log(`Inserted ${inserted}/${questionsToInsert.length} questions...`);
  }
  
  console.log(`✅ Successfully imported ${inserted} questions for ${jsonData.city}!`);
}

async function main() {
  const parisId = 'dd77ddfa-65b6-4724-b9a2-61ee6155501c';
  const abuDhabiId = '4aeeea0e-0b5f-44ff-b11c-b23715e54779';
  
  try {
    console.log('Starting question import...\n');
    
    // Import Paris questions
    await importQuestions('attached_assets/paris_france_educational_questions (1)_1760931980115.json', parisId);
    
    // Import Abu Dhabi questions  
    await importQuestions('attached_assets/abu_dhabi_uae_educational_questions_1760932028964.json', abuDhabiId);
    
    console.log('\n🎉 All questions imported successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error importing questions:', error);
    process.exit(1);
  }
}

main();
