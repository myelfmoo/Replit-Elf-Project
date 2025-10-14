// Shared utility functions

/**
 * A modern sleep/delay statement
 * @param ms The number of milliseconds to wait
 * @returns Promise that resolves after the specified delay
 */
export const delay = (ms: number): Promise<void> => 
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Format a date string with locale awareness
 * Note: For web app, we use native Intl API instead of date-fns to reduce bundle size
 * @param dateString ISO date string
 * @param locale User's locale (default: 'en-US')
 * @returns Formatted date string
 */
export const formatDate = (
  dateString: string, 
  locale: string = 'en-US',
  options?: Intl.DateTimeFormatOptions
): string => {
  const date = new Date(dateString);
  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options
  };
  return new Intl.DateTimeFormat(locale, defaultOptions).format(date);
};

/**
 * Shuffle an array using Fisher-Yates algorithm
 * @param array Array to shuffle
 * @returns New shuffled array
 */
export const shuffleArray = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

/**
 * Scramble letters for cryptogram questions
 * @param word The word to scramble
 * @returns Comma-separated scrambled letters
 */
export const scrambleWord = (word: string): string => {
  const letters = word.toLowerCase().split('');
  return shuffleArray(letters).join(',');
};

/**
 * Check if arrays are equal (for matching questions)
 * @param arr1 First array
 * @param arr2 Second array
 * @returns True if arrays contain same elements in same order
 */
export const arraysEqual = <T>(arr1: T[], arr2: T[]): boolean => {
  if (arr1.length !== arr2.length) return false;
  return arr1.every((val, index) => val === arr2[index]);
};
