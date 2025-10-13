import { db } from './db';
import { destinations } from '@shared/schema';
import { getAllCountries } from '../shared/countries-data';

export async function seedDestinations() {
  const allCountries = getAllCountries();
  
  // Only include United Arab Emirates and France
  const selectedCountries = allCountries.filter(country => 
    country.id === 'united-arab-emirates' || country.id === 'france'
  );
  
  console.log(`🌍 Starting destination seeding (UAE and France only)...`);
  console.log(`📊 Selected ${selectedCountries.length} destinations`);
  
  await db.delete(destinations);
  console.log(`🗑️  Cleared existing destinations`);
  
  for (let i = 0; i < selectedCountries.length; i++) {
    const country = selectedCountries[i];
    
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
  
  console.log(`✅ Seeded ${selectedCountries.length} destinations successfully`);
  return { count: selectedCountries.length };
}
