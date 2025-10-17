/**
 * Word Banks for Word Games
 * Age-tiered vocabulary organized by topics and difficulty levels
 */

import type { AgeGroup } from '@shared/schema';

export type WordCategory = 'simple' | 'animals' | 'colors' | 'food' | 'science' | 'culture' | 'history' | 'advanced' | 'global';

export interface WordBanksByAge {
  '5-6': Record<WordCategory, string[]>;
  '7-8': Record<WordCategory, string[]>;
  '9-10': Record<WordCategory, string[]>;
  '11-12': Record<WordCategory, string[]>;
  '12-13': Record<WordCategory, string[]>;
}

export const WORD_BANKS: WordBanksByAge = {
  '5-6': {
    simple: ['cat', 'dog', 'sun', 'fun', 'hat', 'bat', 'run', 'sit', 'top', 'hop', 'red', 'bed', 'pen', 'hen', 'bug', 'hug', 'cup', 'up'],
    animals: ['cat', 'dog', 'fox', 'pig', 'cow', 'bee', 'ant', 'hen', 'rat', 'owl'],
    colors: ['red', 'blue', 'pink', 'gold', 'teal', 'gray', 'tan'],
    food: ['pie', 'ham', 'egg', 'tea', 'ice', 'jam', 'nut', 'fig', 'yam'],
    science: ['sun', 'air', 'wet', 'hot', 'sky', 'sea', 'ice'],
    culture: ['art', 'fun', 'toy', 'hug', 'joy', 'bow'],
    history: [],
    advanced: [],
    global: [],
  },
  '7-8': {
    simple: ['apple', 'beach', 'cloud', 'dance', 'eagle', 'flower', 'garden', 'happy', 'island', 'jungle', 'kitten', 'lemon'],
    animals: ['tiger', 'zebra', 'horse', 'sheep', 'bunny', 'puppy', 'otter', 'panda', 'koala', 'eagle'],
    colors: ['orange', 'purple', 'yellow', 'silver', 'bronze', 'violet'],
    food: ['pasta', 'bread', 'fruit', 'pizza', 'salad', 'juice', 'candy', 'honey'],
    science: ['water', 'plant', 'earth', 'space', 'light', 'sound', 'stone', 'seeds'],
    culture: ['music', 'dance', 'story', 'games', 'party', 'feast', 'songs'],
    history: ['old', 'past', 'tale', 'map'],
    advanced: [],
    global: [],
  },
  '9-10': {
    simple: ['adventure', 'butterfly', 'chocolate', 'dinosaur', 'elephant', 'festival', 'guardian', 'hamburger', 'important', 'jellyfish'],
    animals: ['dolphin', 'giraffe', 'penguin', 'leopard', 'gorilla', 'octopus', 'cheetah', 'flamingo'],
    colors: ['crimson', 'emerald', 'sapphire', 'turquoise', 'magenta'],
    food: ['spaghetti', 'sandwich', 'popcorn', 'pancake', 'waffle', 'burrito', 'noodles'],
    science: ['gravity', 'planet', 'volcano', 'tornado', 'rainbow', 'crystal', 'energy', 'oxygen', 'magnet'],
    culture: ['tradition', 'language', 'festival', 'celebrate', 'ceremony', 'heritage'],
    history: ['castle', 'knight', 'ancient', 'treasure', 'journey', 'empire', 'legend'],
    advanced: [],
    global: [],
  },
  '11-12': {
    simple: ['accomplish', 'beautiful', 'challenge', 'different', 'excellence', 'fantastic', 'generation', 'happiness'],
    animals: ['chimpanzee', 'crocodile', 'rhinoceros', 'kangaroo', 'chameleon'],
    colors: ['chartreuse', 'vermillion', 'cerulean', 'mahogany'],
    food: ['ingredients', 'nutrition', 'delicious', 'vegetable', 'dessert'],
    science: ['ecosystem', 'molecule', 'telescope', 'dinosaur', 'satellite', 'organism', 'habitat', 'evaporate'],
    culture: ['diversity', 'customs', 'folklore', 'mythology', 'identity', 'community'],
    history: ['civilization', 'revolution', 'exploration', 'monument', 'expedition', 'discovery'],
    advanced: ['architecture', 'biology', 'championship', 'democracy', 'encyclopedia', 'geography'],
    global: [],
  },
  '12-13': {
    simple: ['achievement', 'appreciate', 'beneficial', 'communicate', 'environment', 'fascinating', 'innovative'],
    animals: ['amphibian', 'mammal', 'reptile', 'vertebrate', 'invertebrate'],
    colors: ['iridescent', 'translucent', 'opaque', 'luminous'],
    food: ['cuisine', 'gourmet', 'delicacy', 'culinary', 'organic'],
    science: ['photosynthesis', 'metamorphosis', 'constellation', 'atmosphere', 'evaporation', 'condensation'],
    culture: ['multicultural', 'indigenous', 'preservation', 'anthropology'],
    history: ['archaeology', 'chronological', 'millennium', 'renaissance'],
    advanced: ['extraordinary', 'magnificent', 'phenomenon', 'sophisticated', 'temperature', 'understanding'],
    global: ['international', 'perspective', 'communication', 'technology', 'globalization', 'sustainable'],
  },
};

/**
 * Get words for a specific age group and category
 */
export function getWordsByCategory(ageGroup: AgeGroup, category: WordCategory): string[] {
  return WORD_BANKS[ageGroup][category] || [];
}

/**
 * Get all words available for an age group
 */
export function getAllWordsForAge(ageGroup: AgeGroup): string[] {
  const ageWords = WORD_BANKS[ageGroup];
  const allWords: string[] = [];
  
  for (const category in ageWords) {
    allWords.push(...ageWords[category as WordCategory]);
  }
  
  return allWords;
}

/**
 * Get random words from a category
 */
export function getRandomWords(ageGroup: AgeGroup, category: WordCategory, count: number): string[] {
  const words = getWordsByCategory(ageGroup, category);
  const shuffled = [...words].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.min(count, words.length));
}

/**
 * Get words appropriate for a topic
 */
export function getWordsForTopic(ageGroup: AgeGroup, topic: string): string[] {
  const topicMap: Record<string, WordCategory[]> = {
    'language': ['simple', 'culture'],
    'culture_food_music': ['culture', 'food'],
    'science': ['science', 'animals'],
    'history': ['history', 'culture'],
    'geography': ['simple', 'global'],
  };
  
  const categories = topicMap[topic] || ['simple'];
  const words: string[] = [];
  
  categories.forEach(category => {
    words.push(...getWordsByCategory(ageGroup, category));
  });
  
  return words.filter(w => w.length > 0);
}

/**
 * Word hints database for hangman and typing games
 */
export const WORD_HINTS: Record<string, string> = {
  // 5-6 age words
  'cat': 'A furry pet that says meow',
  'dog': 'A friendly pet that barks',
  'sun': 'Bright and warm in the sky',
  'fun': 'When you\'re having a good time',
  'hat': 'You wear this on your head',
  'bat': 'A flying animal or sports equipment',
  'red': 'The color of apples and fire trucks',
  'blue': 'The color of the sky',
  'pie': 'A sweet dessert with crust',
  'egg': 'Chickens lay these',
  
  // 7-8 age words
  'apple': 'A crunchy fruit that grows on trees',
  'beach': 'Sandy place by the ocean',
  'cloud': 'White and fluffy in the sky',
  'dance': 'Move to music with your body',
  'tiger': 'A big cat with stripes',
  'zebra': 'Black and white striped animal',
  'water': 'Clear liquid you drink',
  'plant': 'A living thing that grows from seeds',
  'music': 'Sounds arranged in a pleasing way',
  'party': 'A fun celebration with friends',
  
  // 9-10 age words
  'adventure': 'An exciting journey or experience',
  'butterfly': 'Colorful insect with beautiful wings',
  'chocolate': 'Sweet brown treat many people love',
  'dinosaur': 'Giant reptile that lived long ago',
  'elephant': 'Huge animal with a trunk',
  'festival': 'A special celebration or event',
  'gravity': 'Force that pulls things down',
  'planet': 'A large object in space like Earth',
  'volcano': 'Mountain that can erupt with lava',
  'castle': 'Large fortified building from history',
  'knight': 'Armored warrior from medieval times',
  'tradition': 'Customs passed down through generations',
  
  // 11-12 age words
  'architecture': 'The art of designing buildings',
  'biology': 'The science of living things',
  'civilization': 'An advanced human society',
  'democracy': 'Government by the people',
  'ecosystem': 'Community of living things',
  'molecule': 'Tiny particle made of atoms',
  'telescope': 'Tool for viewing distant objects',
  'revolution': 'Major change in society or government',
  'exploration': 'Journey to discover new places',
  
  // 12-13 age words
  'extraordinary': 'Very unusual or remarkable',
  'magnificent': 'Extremely beautiful or impressive',
  'phenomenon': 'A remarkable occurrence or fact',
  'photosynthesis': 'How plants make food from sunlight',
  'metamorphosis': 'Transformation from one form to another',
  'constellation': 'Group of stars forming a pattern',
  'atmosphere': 'Layer of gases around Earth',
  'international': 'Between or among nations',
  'technology': 'Tools and methods from science',
};

/**
 * Get hint for a word
 */
export function getWordHint(word: string): string {
  return WORD_HINTS[word.toLowerCase()] || `Find the word: ${word}`;
}
