import { db } from "./db";
import { questions } from "@shared/schema";
import { parisQuestions } from "./seed-paris-questions";

const PARIS_DESTINATION_ID = 'dd77ddfa-65b6-4724-b9a2-61ee6155501c';

async function seedParisQuestions() {
  console.log('🌱 Seeding varied Paris questions...');
  
  const questionsToInsert = parisQuestions.map(q => ({
    ...q,
    destinationId: PARIS_DESTINATION_ID
  }));
  
  await db.insert(questions).values(questionsToInsert);
  
  console.log(`✅ Seeded ${questionsToInsert.length} varied Paris questions`);
  process.exit(0);
}

seedParisQuestions().catch((error) => {
  console.error('❌ Error seeding questions:', error);
  process.exit(1);
});
