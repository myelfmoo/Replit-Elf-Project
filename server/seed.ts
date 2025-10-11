import { db } from "./db";
import { destinations, questions, storeItems } from "@shared/schema";

async function seed() {
  console.log("🌱 Seeding database...");

  // Seed destinations
  const dubaiDest = await db.insert(destinations).values({
    name: "Dubai",
    country: "United Arab Emirates",
    latitude: "25.2048",
    longitude: "55.2708",
    greeting: "Marhaba! 🇦🇪",
    unlocksOutfit: "dubai_traditional",
    order: 1,
  }).returning();

  const parisDest = await db.insert(destinations).values({
    name: "Paris",
    country: "France",
    latitude: "48.8566",
    longitude: "2.3522",
    greeting: "Bonjour! 🇫🇷",
    unlocksOutfit: "paris_beret",
    order: 2,
  }).returning();

  const tokyoDest = await db.insert(destinations).values({
    name: "Tokyo",
    country: "Japan",
    latitude: "35.6762",
    longitude: "139.6503",
    greeting: "Konnichiwa! 🇯🇵",
    unlocksOutfit: "tokyo_kimono",
    order: 3,
  }).returning();

  console.log("✓ Created destinations");

  // NOTE: Question seeding has been moved to server/seed-questions.ts
  // This old code is commented out because it doesn't include required fields: ageGroup, topic, difficulty, round
  // Use the admin endpoint POST /api/admin/seed-questions instead

  /*
  // Seed questions for Dubai
  await db.insert(questions).values([
    {
      destinationId: dubaiDest[0].id,
      questionText: "What famous building is known as the 'sail hotel'?",
      questionType: "multiple_choice",
      correctAnswer: "Burj Al Arab",
      options: ["Burj Al Arab", "Burj Khalifa", "Emirates Towers", "Dubai Frame"],
      hintText: "It looks like a giant sail on the water!",
      stepOrder: 1,
    },
    {
      destinationId: dubaiDest[0].id,
      questionText: "If your elf sees 3 camels in the morning and 5 more in the afternoon, how many camels in total? 🐪",
      questionType: "math",
      correctAnswer: "8",
      options: ["6", "7", "8", "9"],
      hintText: "Add them together!",
      stepOrder: 2,
    },
    {
      destinationId: dubaiDest[0].id,
      questionText: "What is the capital city of the UAE?",
      questionType: "multiple_choice",
      correctAnswer: "Abu Dhabi",
      options: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman"],
      hintText: "It's not Dubai!",
      stepOrder: 3,
    },
  ]);

  // Seed questions for Paris
  await db.insert(questions).values([
    {
      destinationId: parisDest[0].id,
      questionText: "What famous tower is in Paris?",
      questionType: "multiple_choice",
      correctAnswer: "Eiffel Tower",
      options: ["Eiffel Tower", "Big Ben", "Leaning Tower", "CN Tower"],
      hintText: "It's made of iron and very tall!",
      stepOrder: 1,
    },
    {
      destinationId: parisDest[0].id,
      questionText: "If you buy 2 croissants at 3 euros each, how much do you spend?",
      questionType: "math",
      correctAnswer: "6",
      options: ["5", "6", "7", "8"],
      hintText: "Multiply 2 × 3",
      stepOrder: 2,
    },
  ]);

  // Seed questions for Tokyo
  await db.insert(questions).values([
    {
      destinationId: tokyoDest[0].id,
      questionText: "What is the traditional Japanese greeting?",
      questionType: "multiple_choice",
      correctAnswer: "Konnichiwa",
      options: ["Konnichiwa", "Namaste", "Ciao", "Hola"],
      hintText: "It starts with 'K'!",
      stepOrder: 1,
    },
  ]);

  console.log("✓ Created questions");
  */

  // Seed store items
  await db.insert(storeItems).values([
    {
      itemId: "premium1",
      name: "Galaxy Explorer",
      description: "Explore the universe in style!",
      itemType: "outfit",
      price: 500,
      available: true,
    },
    {
      itemId: "premium2",
      name: "Ocean Diver",
      description: "Dive deep into adventure!",
      itemType: "outfit",
      price: 450,
      available: true,
    },
    {
      itemId: "premium3",
      name: "Mountain Climber",
      description: "Conquer the highest peaks!",
      itemType: "outfit",
      price: 400,
      available: true,
    },
    {
      itemId: "premium4",
      name: "Space Suit",
      description: "Journey to the stars!",
      itemType: "outfit",
      price: 600,
      available: true,
    },
    {
      itemId: "acc1",
      name: "Magic Wand",
      description: "Cast magical spells!",
      itemType: "accessory",
      price: 150,
      available: true,
    },
    {
      itemId: "acc2",
      name: "Crown",
      description: "Rule like royalty!",
      itemType: "accessory",
      price: 200,
      available: true,
    },
    {
      itemId: "acc3",
      name: "Wings",
      description: "Fly to new adventures!",
      itemType: "accessory",
      price: 250,
      available: true,
    },
  ]);

  console.log("✓ Created store items");
  console.log("✅ Database seeded successfully!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("❌ Seeding failed:", error);
  process.exit(1);
});
