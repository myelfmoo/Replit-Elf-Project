export type CountryData = {
  id: string;
  name: string;
  capital: string;
  flag: string;
  countryCode: string; // ISO 3166-1 alpha-2 code for flag images
  latitude: number;
  longitude: number;
  greeting: string;
  language: string;
  continent: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  culturalFacts: string[];
};

// Helper to get flag image URL from free CDN (Flagcdn.com - Wikimedia Commons/Public Domain)
export function getFlagUrl(countryCode: string, size: 'w20' | 'w40' | 'w80' | 'w160' | 'w320' | 'w640' | 'w1280' = 'w80'): string {
  return `https://flagcdn.com/${size}/${countryCode.toLowerCase()}.png`;
}

export const COUNTRIES_DATA: Record<string, CountryData> = {
  'united-arab-emirates': {
    id: 'united-arab-emirates',
    name: 'United Arab Emirates',
    capital: 'Abu Dhabi',
    flag: '',
    countryCode: 'ae',
    latitude: 24.4539,
    longitude: 54.3773,
    greeting: 'مرحبا (Marhaba)',
    language: 'Arabic',
    continent: 'Asia',
    difficulty: 'intermediate',
    culturalFacts: [
      'Home to the world\'s tallest building, Burj Khalifa in Dubai',
      'The UAE is made up of 7 emirates united together',
      'Camels are called "ships of the desert" and are very important here',
      'The Dubai Mall is one of the largest shopping malls in the world',
      'Palm Jumeirah is a man-made island shaped like a palm tree'
    ]
  },
  
  'france': {
    id: 'france',
    name: 'France',
    capital: 'Paris',
    flag: '',
    countryCode: 'fr',
    latitude: 48.8566,
    longitude: 2.3522,
    greeting: 'Bonjour',
    language: 'French',
    continent: 'Europe',
    difficulty: 'beginner',
    culturalFacts: [
      'The Eiffel Tower was built in 1889 and is 330 meters tall',
      'France is famous for delicious pastries like croissants and macarons',
      'The Louvre Museum houses the famous Mona Lisa painting',
      'France gave the Statue of Liberty to the United States as a gift',
      'French is spoken in 29 countries around the world'
    ]
  },

  'japan': {
    id: 'japan',
    name: 'Japan',
    capital: 'Tokyo',
    flag: '',
    countryCode: 'jp',
    latitude: 35.6762,
    longitude: 139.6503,
    greeting: 'こんにちは (Konnichiwa)',
    language: 'Japanese',
    continent: 'Asia',
    difficulty: 'intermediate',
    culturalFacts: [
      'Japan has over 6,800 islands, but people live on only about 400 of them',
      'Cherry blossom season (sakura) is a special celebration every spring',
      'Bullet trains called Shinkansen can travel up to 320 km per hour',
      'Mount Fuji is Japan\'s highest mountain and an active volcano',
      'Japanese children learn three different writing systems in school'
    ]
  },

  'united-states': {
    id: 'united-states',
    name: 'United States',
    capital: 'Washington, D.C.',
    flag: '',
    countryCode: 'us',
    latitude: 38.9072,
    longitude: -77.0369,
    greeting: 'Hello',
    language: 'English',
    continent: 'North America',
    difficulty: 'beginner',
    culturalFacts: [
      'The USA has 50 states and covers 6 different time zones',
      'The Statue of Liberty in New York welcomes visitors to America',
      'The White House is where the President lives and works',
      'The Grand Canyon is 277 miles long and over a mile deep',
      'Americans celebrate Independence Day on July 4th with fireworks'
    ]
  },

  'brazil': {
    id: 'brazil',
    name: 'Brazil',
    capital: 'Brasília',
    flag: '',
    countryCode: 'br',
    latitude: -15.8267,
    longitude: -47.9218,
    greeting: 'Olá',
    language: 'Portuguese',
    continent: 'South America',
    difficulty: 'intermediate',
    culturalFacts: [
      'The Amazon Rainforest covers 60% of Brazil and is home to amazing wildlife',
      'Brazil is the only Portuguese-speaking country in South America',
      'Carnival is a huge colorful festival with music, dancing, and costumes',
      'Christ the Redeemer statue in Rio de Janeiro is one of the New Seven Wonders',
      'Brazil is the world\'s largest producer of coffee beans'
    ]
  },

  'egypt': {
    id: 'egypt',
    name: 'Egypt',
    capital: 'Cairo',
    flag: '',
    countryCode: 'eg',
    latitude: 30.0444,
    longitude: 31.2357,
    greeting: 'مرحبا (Marhaba)',
    language: 'Arabic',
    continent: 'Africa',
    difficulty: 'intermediate',
    culturalFacts: [
      'The Great Pyramids of Giza are over 4,500 years old',
      'Ancient Egyptians invented paper from papyrus plants',
      'The Sphinx is a giant statue with a lion\'s body and human head',
      'The Nile River is the longest river in the world at 4,135 miles',
      'Egyptians were the first to use 365-day calendars'
    ]
  },

  'australia': {
    id: 'australia',
    name: 'Australia',
    capital: 'Canberra',
    flag: '',
    countryCode: 'au',
    latitude: -35.2809,
    longitude: 149.1300,
    greeting: 'G\'day',
    language: 'English',
    continent: 'Oceania',
    difficulty: 'beginner',
    culturalFacts: [
      'Australia is home to unique animals like kangaroos, koalas, and platypuses',
      'The Great Barrier Reef is the world\'s largest coral reef system',
      'Australia is the world\'s smallest continent and largest island',
      'Uluru (Ayers Rock) is a sacred red rock formation in the desert',
      'Australia has over 10,000 beaches - you could visit a new one daily for 27 years'
    ]
  },

  'india': {
    id: 'india',
    name: 'India',
    capital: 'New Delhi',
    flag: '',
    countryCode: 'in',
    latitude: 28.6139,
    longitude: 77.2090,
    greeting: 'नमस्ते (Namaste)',
    language: 'Hindi',
    continent: 'Asia',
    difficulty: 'intermediate',
    culturalFacts: [
      'The Taj Mahal is a beautiful white marble palace built for love',
      'India is home to over 1.4 billion people speaking hundreds of languages',
      'Holi is a colorful festival where people throw colored powder at each other',
      'Chess, yoga, and the number zero were all invented in India',
      'India has the most post offices in the world - over 150,000'
    ]
  },

  'kenya': {
    id: 'kenya',
    name: 'Kenya',
    capital: 'Nairobi',
    flag: '',
    countryCode: 'ke',
    latitude: -1.2921,
    longitude: 36.8219,
    greeting: 'Jambo',
    language: 'Swahili',
    continent: 'Africa',
    difficulty: 'advanced',
    culturalFacts: [
      'Kenya is famous for safaris where you can see lions, elephants, and giraffes',
      'The Great Migration sees millions of wildebeest travel through Kenya',
      'Mount Kenya is Africa\'s second-highest mountain',
      'Kenyan runners are world-famous for winning marathon races',
      'Lake Nakuru is home to thousands of pink flamingos'
    ]
  },

  'mexico': {
    id: 'mexico',
    name: 'Mexico',
    capital: 'Mexico City',
    flag: '',
    countryCode: 'mx',
    latitude: 19.4326,
    longitude: -99.1332,
    greeting: 'Hola',
    language: 'Spanish',
    continent: 'North America',
    difficulty: 'beginner',
    culturalFacts: [
      'Ancient Mayans and Aztecs built amazing pyramids in Mexico',
      'Tacos, burritos, and chocolate all come from Mexico',
      'Day of the Dead is a colorful celebration honoring loved ones',
      'Chichen Itza pyramid is one of the New Seven Wonders of the World',
      'Mexico has more Spanish speakers than any other country'
    ]
  },

  'china': {
    id: 'china',
    name: 'China',
    capital: 'Beijing',
    flag: '',
    countryCode: 'cn',
    latitude: 39.9042,
    longitude: 116.4074,
    greeting: '你好 (Nǐ hǎo)',
    language: 'Mandarin Chinese',
    continent: 'Asia',
    difficulty: 'advanced',
    culturalFacts: [
      'The Great Wall of China is over 13,000 miles long',
      'China invented paper, printing, gunpowder, and the compass',
      'Pandas are native to China and are a national treasure',
      'Chinese New Year is celebrated with dragons, lanterns, and fireworks',
      'The Forbidden City has 9,999 rooms and was home to emperors'
    ]
  },

  'italy': {
    id: 'italy',
    name: 'Italy',
    capital: 'Rome',
    flag: '',
    countryCode: 'it',
    latitude: 41.9028,
    longitude: 12.4964,
    greeting: 'Ciao',
    language: 'Italian',
    continent: 'Europe',
    difficulty: 'beginner',
    culturalFacts: [
      'The Colosseum in Rome is 2,000 years old and held gladiator battles',
      'Pizza and pasta were invented in Italy',
      'The Leaning Tower of Pisa has been tilting for over 800 years',
      'Italy has more UNESCO World Heritage Sites than any other country',
      'Gelato is Italian ice cream and comes in amazing flavors'
    ]
  },

  'canada': {
    id: 'canada',
    name: 'Canada',
    capital: 'Ottawa',
    flag: '',
    countryCode: 'ca',
    latitude: 45.4215,
    longitude: -75.6972,
    greeting: 'Hello / Bonjour',
    language: 'English and French',
    continent: 'North America',
    difficulty: 'intermediate',
    culturalFacts: [
      'Canada is the second-largest country in the world by area',
      'The maple leaf on the flag represents Canada\'s beautiful maple trees',
      'Niagara Falls on the Canada-US border flows 750,000 gallons per second',
      'Ice hockey was invented in Canada and is the national winter sport',
      'Canada has the longest coastline in the world - over 150,000 miles'
    ]
  },

  'south-africa': {
    id: 'south-africa',
    name: 'South Africa',
    capital: 'Pretoria',
    flag: '',
    countryCode: 'za',
    latitude: -25.7479,
    longitude: 28.2293,
    greeting: 'Sawubona (Zulu)',
    language: 'Zulu',
    continent: 'Africa',
    difficulty: 'advanced',
    culturalFacts: [
      'South Africa has 11 official languages - the most in the world',
      'Table Mountain in Cape Town is over 600 million years old',
      'South Africa is home to the Big Five: lions, elephants, rhinos, leopards, and buffalo',
      'The country has three capital cities for different government branches',
      'Nelson Mandela, a famous peace leader, was South Africa\'s first Black president'
    ]
  },

  'thailand': {
    id: 'thailand',
    name: 'Thailand',
    capital: 'Bangkok',
    flag: '',
    countryCode: 'th',
    latitude: 13.7563,
    longitude: 100.5018,
    greeting: 'สวัสดี (Sawasdee)',
    language: 'Thai',
    continent: 'Asia',
    difficulty: 'intermediate',
    culturalFacts: [
      'Thailand is known as the "Land of Smiles" because people are so friendly',
      'Elephants are sacred animals and a symbol of Thailand',
      'The Grand Palace in Bangkok has beautiful golden temples',
      'Thai food like Pad Thai and Tom Yum soup is famous worldwide',
      'Thailand has over 1,430 islands with beautiful beaches'
    ]
  },

  'saudi-arabia': {
    id: 'saudi-arabia',
    name: 'Saudi Arabia',
    capital: 'Riyadh',
    flag: '',
    countryCode: 'sa',
    latitude: 24.7136,
    longitude: 46.6753,
    greeting: 'مرحبا (Marhaba)',
    language: 'Arabic',
    continent: 'Asia',
    difficulty: 'intermediate',
    culturalFacts: [
      'Saudi Arabia is home to the two holiest cities in Islam: Mecca and Medina',
      'The country has the largest sand desert in the world, the Rub\' al Khali',
      'Saudi Arabia has some of the world\'s largest oil reserves',
      'The traditional Saudi dress is called a thobe for men and abaya for women',
      'Dates and Arabic coffee are traditional Saudi hospitality symbols'
    ]
  },

  'jordan': {
    id: 'jordan',
    name: 'Jordan',
    capital: 'Amman',
    flag: '',
    countryCode: 'jo',
    latitude: 31.9454,
    longitude: 35.9284,
    greeting: 'مرحبا (Marhaba)',
    language: 'Arabic',
    continent: 'Asia',
    difficulty: 'intermediate',
    culturalFacts: [
      'Petra, carved into rose-red cliffs, is one of the New Seven Wonders of the World',
      'The Dead Sea in Jordan is the lowest point on Earth at 430 meters below sea level',
      'You can float in the Dead Sea because it\'s 10 times saltier than the ocean',
      'Jordan is home to Wadi Rum, a beautiful desert valley called the "Valley of the Moon"',
      'The ancient city of Jerash has ruins that are over 2,000 years old'
    ]
  },

  'kuwait': {
    id: 'kuwait',
    name: 'Kuwait',
    capital: 'Kuwait City',
    flag: '',
    countryCode: 'kw',
    latitude: 29.3759,
    longitude: 47.9774,
    greeting: 'مرحبا (Marhaba)',
    language: 'Arabic',
    continent: 'Asia',
    difficulty: 'intermediate',
    culturalFacts: [
      'Kuwait Towers are iconic landmarks and symbols of modern Kuwait',
      'Kuwait has a rich pearl diving history from before oil was discovered',
      'The country became independent from Britain in 1961',
      'Kuwait has one of the highest currencies in the world, the Kuwaiti Dinar',
      'Traditional Kuwaiti boats called dhows were used for fishing and trading'
    ]
  },

  'netherlands': {
    id: 'netherlands',
    name: 'Netherlands',
    capital: 'Amsterdam',
    flag: '',
    countryCode: 'nl',
    latitude: 52.3676,
    longitude: 4.9041,
    greeting: 'Hallo',
    language: 'Dutch',
    continent: 'Europe',
    difficulty: 'beginner',
    culturalFacts: [
      'The Netherlands is famous for its colorful tulip fields and windmills',
      'Much of the country is below sea level, protected by dikes and dams',
      'Amsterdam has more bicycles than people - cycling is very popular',
      'Dutch people are among the tallest in the world',
      'The Netherlands is known for delicious cheese, especially Gouda and Edam'
    ]
  },

  'germany': {
    id: 'germany',
    name: 'Germany',
    capital: 'Berlin',
    flag: '',
    countryCode: 'de',
    latitude: 52.5200,
    longitude: 13.4050,
    greeting: 'Guten Tag',
    language: 'German',
    continent: 'Europe',
    difficulty: 'beginner',
    culturalFacts: [
      'Germany is famous for its castles - there are over 20,000 of them',
      'The Berlin Wall separated East and West Berlin from 1961 to 1989',
      'Oktoberfest in Munich is the world\'s largest folk festival',
      'Germany invented the first automobile and the first printing press',
      'Christmas traditions like Christmas trees and Advent calendars come from Germany'
    ]
  }
};

// Helper functions
export function getCountryById(id: string): CountryData | undefined {
  return COUNTRIES_DATA[id];
}

export function getAllCountries(): CountryData[] {
  return Object.values(COUNTRIES_DATA);
}

export function getCountriesByContinent(continent: string): CountryData[] {
  return Object.values(COUNTRIES_DATA).filter(
    country => country.continent === continent
  );
}

export function getCountriesByDifficulty(difficulty: 'beginner' | 'intermediate' | 'advanced'): CountryData[] {
  return Object.values(COUNTRIES_DATA).filter(
    country => country.difficulty === difficulty
  );
}
