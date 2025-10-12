import { db } from './db';
import { destinations } from '@shared/schema';
import { getAllCountries } from '../shared/countries-data';

export async function seedDestinations() {
  const countries = getAllCountries();
  
  console.log(`🌍 Starting destination seeding from countries-data...`);
  console.log(`📊 Found ${countries.length} countries to process`);
  
  await db.delete(destinations);
  console.log(`🗑️  Cleared existing destinations`);
  
  for (let i = 0; i < countries.length; i++) {
    const country = countries[i];
    
    await db.insert(destinations).values({
      name: country.capital,
      country: country.name,
      flag: country.flag,
      countryCode: country.countryCode,
      latitude: String(country.latitude),
      longitude: String(country.longitude),
      greeting: country.greeting,
      order: i + 1,
      unlocksOutfit: null,
      funFacts: country.culturalFacts,
    });
    
    console.log(`  ✅ ${i + 1}. ${country.capital}, ${country.name}`);
  }
  
  console.log(`✅ Seeded ${countries.length} destinations successfully`);
  return { count: countries.length };
}
