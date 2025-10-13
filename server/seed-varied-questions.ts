import { db } from "./db";
import { questions } from "@shared/schema";
import { uaeQuestions } from "./seed-uae-questions";

// UAE destination ID
const UAE_DESTINATION_ID = '4aeeea0e-0b5f-44ff-b11c-b23715e54779';

async function seedVariedQuestions() {
  console.log('🌱 Seeding varied UAE questions...');
  
  const questionsToInsert = uaeQuestions.map(q => ({
    ...q,
    destinationId: UAE_DESTINATION_ID
  }));
  
  await db.insert(questions).values(questionsToInsert);
  
  console.log(`✅ Seeded ${questionsToInsert.length} varied UAE questions`);
  process.exit(0);
}

seedVariedQuestions().catch((error) => {
  console.error('❌ Error seeding questions:', error);
  process.exit(1);
});
