/**
 * Word Game Generators
 * Creates interactive word-based educational games for children
 */

import type { AgeGroup, Destination } from '@shared/schema';
import { 
  WORD_BANKS, 
  getWordsForTopic, 
  getRandomWords, 
  getWordHint,
  type WordCategory 
} from './word-game-banks';

interface WordSearchResult {
  wordSearchGrid: string[][];
  wordSearchWordList: string[];
  questionText: string;
  hintText: string;
}

interface CrosswordResult {
  crosswordGrid: { row: number; col: number; letter: string; clueNum?: number }[];
  crosswordClues: { num: number; direction: 'across' | 'down'; clue: string; answer: string }[];
  questionText: string;
  hintText: string;
}

interface HangmanResult {
  hangmanWord: string;
  hangmanHint: string;
  questionText: string;
  hintText: string;
}

interface BoggleResult {
  boggleBoard: string[][];
  boggleValidWords: string[];
  questionText: string;
  hintText: string;
}

interface TypingAdventureResult {
  typingPrompt: string;
  typingTargetWords: string[];
  questionText: string;
  hintText: string;
}

/**
 * Helper: Shuffle array
 */
function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Helper: Get grid size based on age
 */
function getGridSize(ageGroup: AgeGroup): number {
  switch (ageGroup) {
    case '5-6': return 6;
    case '7-8': return 7;
    case '9-10': return 8;
    case '11-12': return 8;
    case '12-13': return 8;
    default: return 8;
  }
}

/**
 * Helper: Get word count based on age
 */
function getWordCount(ageGroup: AgeGroup): number {
  switch (ageGroup) {
    case '5-6': return 3;
    case '7-8': return 4;
    case '9-10': return 5;
    case '11-12': return 6;
    case '12-13': return 7;
    default: return 5;
  }
}

/**
 * 1. WORD SEARCH GENERATOR
 * Creates a grid with hidden words to find
 */
export function generateWordSearch(
  ageGroup: AgeGroup,
  topic: string,
  destination?: Destination
): WordSearchResult {
  const size = getGridSize(ageGroup);
  const wordCount = getWordCount(ageGroup);
  
  // Get words for this topic
  const availableWords = getWordsForTopic(ageGroup, topic);
  const selectedWords = availableWords
    .filter(w => w.length <= size)
    .sort(() => 0.5 - Math.random())
    .slice(0, wordCount)
    .map(w => w.toUpperCase());
  
  // Create empty grid
  const grid: string[][] = Array(size).fill(null).map(() => Array(size).fill(''));
  
  // Place words in grid
  const directions = [
    { dx: 0, dy: 1 },   // horizontal
    { dx: 1, dy: 0 },   // vertical
    { dx: 1, dy: 1 },   // diagonal
  ];
  
  selectedWords.forEach(word => {
    let placed = false;
    let attempts = 0;
    
    while (!placed && attempts < 100) {
      const dir = directions[Math.floor(Math.random() * directions.length)];
      const maxRow = dir.dx === 0 ? size : size - word.length + 1;
      const maxCol = dir.dy === 0 ? size : size - word.length + 1;
      
      const row = Math.floor(Math.random() * maxRow);
      const col = Math.floor(Math.random() * maxCol);
      
      let canPlace = true;
      for (let i = 0; i < word.length; i++) {
        const r = row + i * dir.dx;
        const c = col + i * dir.dy;
        if (grid[r][c] !== '' && grid[r][c] !== word[i]) {
          canPlace = false;
          break;
        }
      }
      
      if (canPlace) {
        for (let i = 0; i < word.length; i++) {
          const r = row + i * dir.dx;
          const c = col + i * dir.dy;
          grid[r][c] = word[i];
        }
        placed = true;
      }
      
      attempts++;
    }
  });
  
  // Fill empty cells with random letters
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      if (grid[i][j] === '') {
        grid[i][j] = alphabet[Math.floor(Math.random() * alphabet.length)];
      }
    }
  }
  
  const themeName = destination ? `about ${destination.country}` : topic;
  
  return {
    wordSearchGrid: grid,
    wordSearchWordList: selectedWords,
    questionText: `Find all the hidden words ${themeName}!`,
    hintText: `Look for ${selectedWords.length} words going across, down, or diagonal.`,
  };
}

/**
 * 2. CROSSWORD GENERATOR
 * Builds a simple crossword puzzle
 */
export function generateCrossword(
  ageGroup: AgeGroup,
  topic: string,
  destination?: Destination
): CrosswordResult {
  const size = 6; // Fixed 6x6 for mobile
  const wordCount = ageGroup === '5-6' ? 2 : ageGroup === '7-8' ? 3 : 4;
  
  // Get words for this topic
  const availableWords = getWordsForTopic(ageGroup, topic);
  const selectedWords = availableWords
    .filter(w => w.length >= 3 && w.length <= size)
    .sort(() => 0.5 - Math.random())
    .slice(0, wordCount)
    .map(w => w.toUpperCase());
  
  const grid: { row: number; col: number; letter: string; clueNum?: number }[] = [];
  const clues: { num: number; direction: 'across' | 'down'; clue: string; answer: string }[] = [];
  
  // Simple layout: alternate horizontal and vertical
  let clueNum = 1;
  let currentRow = 1;
  let currentCol = 1;
  
  selectedWords.forEach((word, index) => {
    const isAcross = index % 2 === 0;
    
    if (isAcross) {
      // Place horizontally
      for (let i = 0; i < word.length; i++) {
        grid.push({
          row: currentRow,
          col: currentCol + i,
          letter: word[i],
          clueNum: i === 0 ? clueNum : undefined,
        });
      }
      clues.push({
        num: clueNum,
        direction: 'across',
        clue: getWordHint(word),
        answer: word,
      });
      currentRow += 2;
    } else {
      // Place vertically
      for (let i = 0; i < word.length; i++) {
        grid.push({
          row: currentRow + i,
          col: currentCol,
          letter: word[i],
          clueNum: i === 0 ? clueNum : undefined,
        });
      }
      clues.push({
        num: clueNum,
        direction: 'down',
        clue: getWordHint(word),
        answer: word,
      });
      currentCol += 2;
    }
    
    clueNum++;
  });
  
  return {
    crosswordGrid: grid,
    crosswordClues: clues,
    questionText: 'Solve the crossword puzzle!',
    hintText: 'Read the clues and fill in the words.',
  };
}

/**
 * 3. HANGMAN GENERATOR
 * Selects a word with hint for the classic hangman game
 */
export function generateHangman(
  ageGroup: AgeGroup,
  topic: string,
  destination?: Destination
): HangmanResult {
  // Get words for this topic
  const availableWords = getWordsForTopic(ageGroup, topic);
  
  // Select word based on age-appropriate length
  const maxLength = ageGroup === '5-6' ? 5 : ageGroup === '7-8' ? 7 : 10;
  const minLength = ageGroup === '5-6' ? 3 : 4;
  
  const suitableWords = availableWords.filter(w => w.length >= minLength && w.length <= maxLength);
  const word = suitableWords[Math.floor(Math.random() * suitableWords.length)].toUpperCase();
  
  const hint = getWordHint(word);
  const themeName = destination ? `from ${destination.country}` : topic;
  
  return {
    hangmanWord: word,
    hangmanHint: hint,
    questionText: `Guess the word ${themeName}!`,
    hintText: `Hint: ${hint}`,
  };
}

/**
 * 4. BOGGLE GENERATOR
 * Creates a letter grid with valid words to find
 */
export function generateBoggle(
  ageGroup: AgeGroup,
  topic: string,
  destination?: Destination
): BoggleResult {
  const size = 4; // 4x4 Boggle board
  
  // Get words for this topic
  const availableWords = getWordsForTopic(ageGroup, topic)
    .filter(w => w.length >= 3 && w.length <= 6)
    .map(w => w.toUpperCase());
  
  // Select 3-5 words to hide in the board
  const wordCount = Math.min(ageGroup === '5-6' ? 3 : ageGroup === '7-8' ? 4 : 5, availableWords.length);
  const targetWords = shuffleArray(availableWords).slice(0, wordCount);
  
  // Create board with letters from target words
  const allLetters = targetWords.join('').split('');
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  
  // Fill board
  const board: string[][] = [];
  for (let i = 0; i < size; i++) {
    const row: string[] = [];
    for (let j = 0; j < size; j++) {
      if (allLetters.length > 0 && Math.random() > 0.3) {
        row.push(allLetters.pop()!);
      } else {
        row.push(alphabet[Math.floor(Math.random() * alphabet.length)]);
      }
    }
    board.push(row);
  }
  
  return {
    boggleBoard: board,
    boggleValidWords: targetWords,
    questionText: 'Find words by connecting adjacent letters!',
    hintText: `Find at least ${targetWords.length} words in the grid.`,
  };
}

/**
 * 5. TYPING ADVENTURE GENERATOR
 * Creates a typing challenge with themed words
 */
export function generateTypingAdventure(
  ageGroup: AgeGroup,
  topic: string,
  destination?: Destination
): TypingAdventureResult {
  // Get words for this topic
  const availableWords = getWordsForTopic(ageGroup, topic);
  
  // Select words for typing based on age
  const wordCount = ageGroup === '5-6' ? 3 : ageGroup === '7-8' ? 4 : 5;
  const targetWords = shuffleArray(availableWords).slice(0, wordCount);
  
  const themeName = destination ? destination.country : topic;
  const prompt = `Type these words about ${themeName} correctly: ${targetWords.join(', ')}`;
  
  return {
    typingPrompt: prompt,
    typingTargetWords: targetWords,
    questionText: `Typing Adventure: ${themeName}`,
    hintText: 'Type each word carefully and press enter!',
  };
}

/**
 * Select random word game type
 */
export type WordGameType = 'word_search' | 'crossword' | 'hangman' | 'boggle' | 'typing_adventure';

export function getRandomWordGameType(ageGroup: AgeGroup, usedGameTypes: WordGameType[] = []): WordGameType {
  // Age 5-6: Only word search and hangman (simpler games)
  if (ageGroup === '5-6') {
    const games: WordGameType[] = ['word_search', 'hangman'];
    const available = games.filter(g => !usedGameTypes.includes(g));
    if (available.length > 0) {
      return available[Math.floor(Math.random() * available.length)];
    }
    return games[Math.floor(Math.random() * games.length)];
  }
  
  // Age 7-8: Word search, hangman, and typing
  if (ageGroup === '7-8') {
    const games: WordGameType[] = ['word_search', 'hangman', 'typing_adventure'];
    const available = games.filter(g => !usedGameTypes.includes(g));
    if (available.length > 0) {
      return available[Math.floor(Math.random() * available.length)];
    }
    return games[Math.floor(Math.random() * games.length)];
  }
  
  // Age 9+: All games
  const allGames: WordGameType[] = ['word_search', 'crossword', 'hangman', 'boggle', 'typing_adventure'];
  const available = allGames.filter(g => !usedGameTypes.includes(g));
  if (available.length > 0) {
    return available[Math.floor(Math.random() * available.length)];
  }
  return allGames[Math.floor(Math.random() * allGames.length)];
}

/**
 * Generate complete word game question
 */
export function generateWordGame(
  ageGroup: AgeGroup,
  topic: string,
  destination?: Destination,
  gameType?: WordGameType,
  usedGameTypes?: WordGameType[]
): any {
  const selectedGameType = gameType || getRandomWordGameType(ageGroup, usedGameTypes || []);
  
  switch (selectedGameType) {
    case 'word_search':
      const wsResult = generateWordSearch(ageGroup, topic, destination);
      return {
        questionType: 'word_search',
        ...wsResult,
        wordSearchGrid: wsResult.wordSearchGrid,
        wordSearchWordList: wsResult.wordSearchWordList,
        // Sorted for deterministic validation
        correctAnswer: wsResult.wordSearchWordList.sort().join(','),
      };
      
    case 'crossword':
      const cwResult = generateCrossword(ageGroup, topic, destination);
      // Generate correct answer using coordinate keys to match frontend format
      const crosswordAnswers = cwResult.crosswordGrid.reduce((acc, cell) => {
        acc[`${cell.row}-${cell.col}`] = cell.letter;
        return acc;
      }, {} as Record<string, string>);
      // Sort keys for deterministic validation
      const sortedCrosswordAnswers = Object.keys(crosswordAnswers)
        .sort()
        .reduce((acc, key) => {
          acc[key] = crosswordAnswers[key];
          return acc;
        }, {} as Record<string, string>);
      return {
        questionType: 'crossword',
        ...cwResult,
        crosswordGrid: cwResult.crosswordGrid,
        crosswordClues: cwResult.crosswordClues,
        correctAnswer: JSON.stringify(sortedCrosswordAnswers),
      };
      
    case 'hangman':
      const hmResult = generateHangman(ageGroup, topic, destination);
      return {
        questionType: 'hangman',
        ...hmResult,
        hangmanWord: hmResult.hangmanWord,
        hangmanHint: hmResult.hangmanHint,
        correctAnswer: hmResult.hangmanWord,
      };
      
    case 'boggle':
      const bgResult = generateBoggle(ageGroup, topic, destination);
      return {
        questionType: 'boggle',
        ...bgResult,
        boggleBoard: bgResult.boggleBoard,
        boggleValidWords: bgResult.boggleValidWords,
        // Sorted for deterministic validation
        correctAnswer: bgResult.boggleValidWords.sort().join(','),
      };
      
    case 'typing_adventure':
      const taResult = generateTypingAdventure(ageGroup, topic, destination);
      return {
        questionType: 'typing_adventure',
        ...taResult,
        typingPrompt: taResult.typingPrompt,
        typingTargetWords: taResult.typingTargetWords,
        // Typing adventure auto-passes on completion
        correctAnswer: 'COMPLETE'
      };
      
    default:
      return generateWordSearch(ageGroup, topic, destination);
  }
}
