/**
 * Educational API Utilities
 * Collection of free educational APIs for dynamic question generation
 */

// API Response Types
export type CountryData = {
  name: { common: string; official: string };
  capital?: string[];
  population: number;
  region: string;
  flag: string;
  languages?: Record<string, string>;
  currencies?: Record<string, { name: string; symbol: string }>;
};

export type HistoryEvent = {
  text: string;
  year: number;
  type: 'event' | 'birth' | 'death';
};

export type NASAImageOfDay = {
  title: string;
  explanation: string;
  url: string;
  date: string;
};

export type NumberFact = {
  text: string;
  number: number;
  found: boolean;
  type: string;
};

export type WeatherData = {
  temperature: number;
  windspeed: number;
  weathercode: number;
  time: string;
};

// Fetch with timeout helper
async function fetchWithTimeout(url: string, timeout = 5000): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

/**
 * REST Countries API - Get country information
 */
export async function getCountryData(countryName?: string): Promise<CountryData[]> {
  const url = countryName 
    ? `https://restcountries.com/v3.1/name/${countryName}`
    : 'https://restcountries.com/v3.1/all';
  
  const response = await fetchWithTimeout(url);
  if (!response.ok) throw new Error('Failed to fetch country data');
  return response.json();
}

export async function getCountryByCode(code: string): Promise<CountryData> {
  const response = await fetchWithTimeout(`https://restcountries.com/v3.1/alpha/${code}`);
  if (!response.ok) throw new Error('Failed to fetch country');
  const data = await response.json();
  return data[0];
}

/**
 * Today in History API - Get historical events for a date
 */
export async function getHistoryForDate(month: number, day: number): Promise<HistoryEvent[]> {
  const response = await fetchWithTimeout(`https://history.muffinlabs.com/date/${month}/${day}`);
  if (!response.ok) throw new Error('Failed to fetch history data');
  
  const data = await response.json();
  const events: HistoryEvent[] = [];
  
  // Process events
  if (data.data?.Events) {
    events.push(...data.data.Events.map((e: any) => ({
      text: e.text,
      year: parseInt(e.year),
      type: 'event' as const,
    })));
  }
  
  return events;
}

/**
 * NASA Astronomy Picture of the Day
 */
export async function getNASAImageOfDay(date?: string): Promise<NASAImageOfDay> {
  const apiKey = 'DEMO_KEY'; // Can be upgraded with real key later
  const dateParam = date ? `&date=${date}` : '';
  const response = await fetchWithTimeout(
    `https://api.nasa.gov/planetary/apod?api_key=${apiKey}${dateParam}`
  );
  
  if (!response.ok) throw new Error('Failed to fetch NASA data');
  return response.json();
}

/**
 * Numbers API - Get math/trivia facts about numbers
 */
export async function getNumberFact(number: number, type: 'trivia' | 'math' = 'trivia'): Promise<NumberFact> {
  const response = await fetchWithTimeout(`http://numbersapi.com/${number}/${type}?json`);
  if (!response.ok) throw new Error('Failed to fetch number fact');
  return response.json();
}

/**
 * Open Meteo Weather API - Get current weather for coordinates
 */
export async function getWeather(latitude: number, longitude: number): Promise<WeatherData> {
  const response = await fetchWithTimeout(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
  );
  
  if (!response.ok) throw new Error('Failed to fetch weather data');
  const data = await response.json();
  return data.current_weather;
}

/**
 * ISS Location API - Get real-time space station position
 */
export async function getISSLocation(): Promise<{ latitude: number; longitude: number; timestamp: number }> {
  const response = await fetchWithTimeout('http://api.open-notify.org/iss-now.json');
  if (!response.ok) throw new Error('Failed to fetch ISS location');
  
  const data = await response.json();
  return {
    latitude: parseFloat(data.iss_position.latitude),
    longitude: parseFloat(data.iss_position.longitude),
    timestamp: data.timestamp,
  };
}

/**
 * Open Trivia DB - Get trivia questions by category
 */
export async function getTriviaQuestions(amount = 1, category?: number): Promise<any[]> {
  const categoryParam = category ? `&category=${category}` : '';
  const response = await fetchWithTimeout(
    `https://opentdb.com/api.php?amount=${amount}&type=multiple${categoryParam}`
  );
  
  if (!response.ok) throw new Error('Failed to fetch trivia');
  const data = await response.json();
  return data.results || [];
}

/**
 * Fun fact generators for destinations
 */
export async function generateCountryFact(countryCode: string): Promise<string> {
  try {
    const country = await getCountryByCode(countryCode);
    const facts = [
      `${country.name.common} has a population of ${country.population.toLocaleString()} people!`,
      `The capital of ${country.name.common} is ${country.capital?.[0] || 'unknown'}.`,
      country.languages && `In ${country.name.common}, people speak ${Object.values(country.languages).join(', ')}.`,
    ].filter(Boolean);
    
    return facts[Math.floor(Math.random() * facts.length)] as string;
  } catch (error) {
    return 'Did you know? The world has over 190 countries!';
  }
}

export async function generateSpaceFact(): Promise<string> {
  try {
    const nasaData = await getNASAImageOfDay();
    return `Space Fact: ${nasaData.title} - ${nasaData.explanation.substring(0, 150)}...`;
  } catch (error) {
    return 'Space is so vast that light from distant stars takes millions of years to reach Earth!';
  }
}

export async function generateHistoryFact(): Promise<string> {
  try {
    const today = new Date();
    const events = await getHistoryForDate(today.getMonth() + 1, today.getDate());
    if (events.length > 0) {
      const event = events[Math.floor(Math.random() * events.length)];
      return `On this day in ${event.year}: ${event.text}`;
    }
  } catch (error) {
    // Fallback
  }
  return 'History is full of amazing discoveries and inventions!';
}
