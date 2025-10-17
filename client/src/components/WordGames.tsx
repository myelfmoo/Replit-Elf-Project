import { useState, useEffect, useRef } from "react";
import { Check, X, Trophy, Lightbulb, RefreshCw, ArrowRight, Timer } from "lucide-react";
import { cn } from "@/lib/utils";

// ============================================================================
// 1. WORD SEARCH PANEL
// ============================================================================

interface WordSearchPanelProps {
  grid: string[][];
  wordList: string[];
  onComplete: (foundWords: string) => void;
}

function WordSearchPanel({ grid, wordList, onComplete }: WordSearchPanelProps) {
  const [foundWords, setFoundWords] = useState<Set<string>>(new Set());
  const [selectedCells, setSelectedCells] = useState<[number, number][]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const handleCellInteraction = (row: number, col: number, isStart: boolean) => {
    if (isStart) {
      setIsDragging(true);
      setSelectedCells([[row, col]]);
    } else if (isDragging) {
      const lastCell = selectedCells[selectedCells.length - 1];
      if (!lastCell || (lastCell[0] === row && lastCell[1] === col)) return;
      
      // Check if cell is adjacent to last selected cell
      const isAdjacent = 
        Math.abs(lastCell[0] - row) <= 1 && Math.abs(lastCell[1] - col) <= 1;
      
      if (isAdjacent && !selectedCells.some(([r, c]) => r === row && c === col)) {
        setSelectedCells([...selectedCells, [row, col]]);
      }
    }
  };

  const handleEndSelection = () => {
    setIsDragging(false);
    
    if (selectedCells.length < 2) {
      setSelectedCells([]);
      return;
    }

    // Get the word from selected cells
    const word = selectedCells.map(([r, c]) => grid[r][c]).join('');
    
    // Check if word is in word list
    if (wordList.some(w => w.toUpperCase() === word.toUpperCase())) {
      const newFoundWords = new Set(foundWords);
      newFoundWords.add(word.toUpperCase());
      setFoundWords(newFoundWords);
    }
    
    setSelectedCells([]);
  };

  useEffect(() => {
    if (foundWords.size === wordList.length && wordList.length > 0) {
      // Sort words alphabetically for deterministic validation
      const wordsArray = Array.from(foundWords).sort();
      onComplete(wordsArray.join(','));
    }
  }, [foundWords, wordList, onComplete]);

  const isCellSelected = (row: number, col: number) => 
    selectedCells.some(([r, c]) => r === row && c === col);

  return (
    <div className="space-y-6" data-testid="panel-wordsearch">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h2 className="font-display font-bold text-2xl uppercase text-white">
          Find the Words!
        </h2>
        <button
          onClick={() => setShowHint(!showHint)}
          className="rounded-full bg-white text-black font-bold uppercase px-6 py-3 shadow-lg hover:scale-105 active:scale-95 transition-transform flex items-center gap-2"
          data-testid="button-wordsearch-hint"
        >
          <Lightbulb className="w-5 h-5" />
          Hint
        </button>
      </div>

      {/* Progress */}
      <div className="bg-white rounded-2xl p-4 shadow-lg">
        <div className="flex items-center justify-between">
          <span className="font-display font-bold text-lg">
            Found: {foundWords.size}/{wordList.length}
          </span>
          <Trophy className={cn(
            "w-6 h-6",
            foundWords.size === wordList.length ? "text-[#10B981]" : "text-gray-300"
          )} />
        </div>
      </div>

      {/* Word Grid */}
      <div 
        className="bg-white rounded-3xl p-6 shadow-[0_20px_60px_rgba(0,0,0,0.25)]"
        onMouseUp={handleEndSelection}
        onTouchEnd={handleEndSelection}
      >
        <div 
          className="grid gap-2"
          style={{ 
            gridTemplateColumns: `repeat(${grid[0]?.length || 0}, minmax(40px, 1fr))`,
            touchAction: 'none'
          }}
          data-testid="grid-wordsearch"
        >
          {grid.map((row, rowIdx) =>
            row.map((letter, colIdx) => (
              <button
                key={`${rowIdx}-${colIdx}`}
                className={cn(
                  "aspect-square rounded-xl font-display font-bold text-xl uppercase",
                  "flex items-center justify-center transition-all",
                  "min-h-[44px] min-w-[44px]",
                  isCellSelected(rowIdx, colIdx)
                    ? "bg-[#10B981] text-white scale-110 shadow-lg"
                    : "bg-[#B3E5FC] text-black hover:bg-[#0D4DA1] hover:text-white"
                )}
                onMouseDown={() => handleCellInteraction(rowIdx, colIdx, true)}
                onMouseEnter={() => handleCellInteraction(rowIdx, colIdx, false)}
                onTouchStart={() => handleCellInteraction(rowIdx, colIdx, true)}
                data-testid={`cell-wordsearch-${rowIdx}-${colIdx}`}
              >
                {letter}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Word List */}
      <div className="bg-white rounded-3xl p-6 shadow-lg">
        <h3 className="font-display font-bold text-xl uppercase mb-4">Words to Find</h3>
        <div className="grid grid-cols-2 gap-3">
          {wordList.map((word, idx) => (
            <div
              key={idx}
              className={cn(
                "flex items-center gap-2 p-3 rounded-xl transition-all",
                foundWords.has(word.toUpperCase())
                  ? "bg-[#10B981] text-white"
                  : "bg-[#B3E5FC] text-black"
              )}
              data-testid={`word-item-${idx}`}
            >
              {foundWords.has(word.toUpperCase()) ? (
                <Check className="w-5 h-5 flex-shrink-0" data-testid={`icon-check-${idx}`} />
              ) : (
                <div className="w-5 h-5 rounded-full border-2 border-current flex-shrink-0" />
              )}
              <span className="font-display font-bold uppercase">{word}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Hint Modal */}
      {showHint && (
        <div className="bg-yellow-100 border-4 border-yellow-400 rounded-2xl p-4">
          <p className="font-display font-bold text-black">
            💡 Drag your finger across letters to form words! Words can go in any direction.
          </p>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 2. CROSSWORD PANEL
// ============================================================================

interface CrosswordPanelProps {
  grid: { row: number; col: number; letter: string; clueNum?: number }[];
  clues: { num: number; direction: 'across' | 'down'; clue: string; answer: string }[];
  onComplete: (answers: string) => void;
}

function CrosswordPanel({ grid, clues, onComplete }: CrosswordPanelProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [showClues, setShowClues] = useState<'across' | 'down'>('across');

  const maxRow = Math.max(...grid.map(cell => cell.row));
  const maxCol = Math.max(...grid.map(cell => cell.col));

  const handleCellInput = (row: number, col: number, value: string) => {
    const key = `${row}-${col}`;
    setAnswers({ ...answers, [key]: value.toUpperCase() });
  };

  const isComplete = () => {
    return grid.every(cell => answers[`${cell.row}-${cell.col}`]?.length > 0);
  };

  const handleSubmit = () => {
    if (isComplete()) {
      // Sort keys for deterministic validation
      const sortedAnswers = Object.keys(answers)
        .sort()
        .reduce((acc, key) => {
          acc[key] = answers[key];
          return acc;
        }, {} as Record<string, string>);
      onComplete(JSON.stringify(sortedAnswers));
    }
  };

  const getCellValue = (row: number, col: number) => {
    return answers[`${row}-${col}`] || '';
  };

  const getCell = (row: number, col: number) => {
    return grid.find(cell => cell.row === row && cell.col === col);
  };

  const acrossClues = clues.filter(c => c.direction === 'across');
  const downClues = clues.filter(c => c.direction === 'down');

  return (
    <div className="space-y-6" data-testid="panel-crossword">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h2 className="font-display font-bold text-2xl uppercase text-white">
          Crossword Puzzle
        </h2>
        {isComplete() && (
          <button
            onClick={handleSubmit}
            className="rounded-full bg-[#10B981] text-white font-bold uppercase px-8 py-4 shadow-lg hover:scale-105 active:scale-95 transition-transform flex items-center gap-2"
            data-testid="button-crossword-submit"
          >
            <Check className="w-5 h-5" />
            Submit
          </button>
        )}
      </div>

      {/* Crossword Grid */}
      <div className="bg-white rounded-3xl p-6 shadow-[0_20px_60px_rgba(0,0,0,0.25)] overflow-x-auto">
        <div 
          className="grid gap-1 mx-auto"
          style={{ 
            gridTemplateColumns: `repeat(${maxCol + 1}, 44px)`,
            gridTemplateRows: `repeat(${maxRow + 1}, 44px)`
          }}
          data-testid="grid-crossword"
        >
          {Array.from({ length: (maxRow + 1) * (maxCol + 1) }).map((_, idx) => {
            const row = Math.floor(idx / (maxCol + 1));
            const col = idx % (maxCol + 1);
            const cell = getCell(row, col);

            if (!cell) {
              return (
                <div
                  key={idx}
                  className="bg-black w-11 h-11"
                  data-testid={`cell-crossword-empty-${row}-${col}`}
                />
              );
            }

            return (
              <div
                key={idx}
                className="relative bg-white border-2 border-black w-11 h-11"
                data-testid={`cell-crossword-${row}-${col}`}
              >
                {cell.clueNum && (
                  <span className="absolute top-0 left-0 text-[8px] font-bold p-0.5">
                    {cell.clueNum}
                  </span>
                )}
                <input
                  type="text"
                  maxLength={1}
                  value={getCellValue(row, col)}
                  onChange={(e) => handleCellInput(row, col, e.target.value)}
                  onFocus={() => setSelectedCell({ row, col })}
                  className="w-full h-full text-center font-display font-bold text-xl uppercase bg-transparent focus:bg-[#B3E5FC] focus:outline-none pt-2"
                  data-testid={`input-crossword-${row}-${col}`}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Clue Tabs */}
      <div className="flex gap-4">
        <button
          onClick={() => setShowClues('across')}
          className={cn(
            "flex-1 rounded-full font-bold uppercase px-6 py-4 transition-all shadow-lg",
            showClues === 'across'
              ? "bg-[#10B981] text-white scale-105"
              : "bg-white text-black"
          )}
          data-testid="button-clues-across"
        >
          Across
        </button>
        <button
          onClick={() => setShowClues('down')}
          className={cn(
            "flex-1 rounded-full font-bold uppercase px-6 py-4 transition-all shadow-lg",
            showClues === 'down'
              ? "bg-[#10B981] text-white scale-105"
              : "bg-white text-black"
          )}
          data-testid="button-clues-down"
        >
          Down
        </button>
      </div>

      {/* Clues List */}
      <div className="bg-white rounded-3xl p-6 shadow-lg">
        <h3 className="font-display font-bold text-xl uppercase mb-4">
          {showClues === 'across' ? 'Across' : 'Down'} Clues
        </h3>
        <div className="space-y-3">
          {(showClues === 'across' ? acrossClues : downClues).map((clue, idx) => (
            <div
              key={idx}
              className="bg-[#B3E5FC] rounded-xl p-4"
              data-testid={`clue-${showClues}-${idx}`}
            >
              <span className="font-display font-bold text-lg">
                {clue.num}.
              </span>{' '}
              <span className="font-display text-lg">{clue.clue}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 3. HANGMAN PANEL
// ============================================================================

interface HangmanPanelProps {
  word: string;
  hint?: string;
  onComplete: (guessedWord: string, attempts: number) => void;
}

function HangmanPanel({ word, hint, onComplete }: HangmanPanelProps) {
  const [guessedLetters, setGuessedLetters] = useState<Set<string>>(new Set());
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const maxWrongGuesses = 6;

  const wordUpper = word.toUpperCase();
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  const handleGuess = (letter: string) => {
    if (guessedLetters.has(letter) || wrongGuesses >= maxWrongGuesses) return;

    const newGuessed = new Set(guessedLetters).add(letter);
    setGuessedLetters(newGuessed);

    if (!wordUpper.includes(letter)) {
      setWrongGuesses(wrongGuesses + 1);
    }
  };

  const isWordComplete = wordUpper.split('').every(letter => 
    guessedLetters.has(letter) || letter === ' '
  );

  const isGameOver = wrongGuesses >= maxWrongGuesses;

  useEffect(() => {
    if (isWordComplete) {
      onComplete(word, wrongGuesses);
    } else if (isGameOver) {
      onComplete('', wrongGuesses);
    }
  }, [isWordComplete, isGameOver, word, wrongGuesses, onComplete]);

  return (
    <div className="space-y-6" data-testid="panel-hangman">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h2 className="font-display font-bold text-2xl uppercase text-white">
          Hangman
        </h2>
        <div className="bg-white rounded-full px-6 py-3 shadow-lg">
          <span className="font-display font-bold text-lg">
            Attempts: {wrongGuesses}/{maxWrongGuesses}
          </span>
        </div>
      </div>

      {/* Hangman Visual */}
      <div className="bg-white rounded-3xl p-8 shadow-[0_20px_60px_rgba(0,0,0,0.25)]">
        <div className="flex justify-center items-center h-40" data-testid="hangman-visual">
          <div className="text-6xl font-bold">
            {wrongGuesses >= 1 && '😟'}
            {wrongGuesses >= 2 && '😰'}
            {wrongGuesses >= 3 && '😱'}
            {wrongGuesses >= 4 && '😭'}
            {wrongGuesses >= 5 && '💀'}
            {wrongGuesses >= 6 && '☠️'}
            {wrongGuesses === 0 && '😊'}
          </div>
        </div>
        <div className="text-center mt-4">
          <div className="inline-flex gap-1">
            {Array.from({ length: wrongGuesses }).map((_, idx) => (
              <div key={idx} className="w-8 h-2 bg-[#EF4444] rounded-full" data-testid={`wrong-marker-${idx}`} />
            ))}
            {Array.from({ length: maxWrongGuesses - wrongGuesses }).map((_, idx) => (
              <div key={idx} className="w-8 h-2 bg-gray-300 rounded-full" />
            ))}
          </div>
        </div>
      </div>

      {/* Word Display */}
      <div className="bg-white rounded-3xl p-8 shadow-lg">
        <div className="flex flex-wrap justify-center gap-3" data-testid="word-display">
          {wordUpper.split('').map((letter, idx) => (
            <div
              key={idx}
              className="w-12 h-16 bg-[#B3E5FC] rounded-xl flex items-center justify-center border-b-4 border-[#0D4DA1]"
              data-testid={`letter-slot-${idx}`}
            >
              <span className="font-display font-bold text-3xl">
                {letter === ' ' ? '' : guessedLetters.has(letter) ? letter : '_'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Hint */}
      {hint && (
        <div className="bg-yellow-100 border-4 border-yellow-400 rounded-2xl p-4">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-6 h-6 text-yellow-600" />
            <span className="font-display font-bold text-black">Hint: {hint}</span>
          </div>
        </div>
      )}

      {/* Keyboard */}
      <div className="bg-white rounded-3xl p-6 shadow-lg">
        <div className="grid grid-cols-7 gap-2" data-testid="keyboard-hangman">
          {alphabet.map((letter) => {
            const isGuessed = guessedLetters.has(letter);
            const isCorrect = isGuessed && wordUpper.includes(letter);
            const isWrong = isGuessed && !wordUpper.includes(letter);

            return (
              <button
                key={letter}
                onClick={() => handleGuess(letter)}
                disabled={isGuessed || isGameOver}
                className={cn(
                  "aspect-square rounded-xl font-display font-bold text-lg uppercase",
                  "transition-all min-h-[44px] min-w-[44px]",
                  isCorrect && "bg-[#10B981] text-white",
                  isWrong && "bg-[#EF4444] text-white",
                  !isGuessed && !isGameOver && "bg-[#B3E5FC] text-black hover:bg-[#0D4DA1] hover:text-white active:scale-95",
                  (isGuessed || isGameOver) && "opacity-50 cursor-not-allowed"
                )}
                data-testid={`key-${letter}`}
              >
                {letter}
              </button>
            );
          })}
        </div>
      </div>

      {/* Result */}
      {(isWordComplete || isGameOver) && (
        <div className={cn(
          "rounded-3xl p-6 shadow-lg text-center",
          isWordComplete ? "bg-[#10B981]" : "bg-[#EF4444]"
        )}>
          <div className="text-white">
            {isWordComplete ? (
              <>
                <Trophy className="w-16 h-16 mx-auto mb-4" />
                <h3 className="font-display font-bold text-3xl uppercase">You Won!</h3>
                <p className="font-display text-xl mt-2">The word was: {word}</p>
              </>
            ) : (
              <>
                <X className="w-16 h-16 mx-auto mb-4" />
                <h3 className="font-display font-bold text-3xl uppercase">Game Over</h3>
                <p className="font-display text-xl mt-2">The word was: {word}</p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 4. BOGGLE PANEL
// ============================================================================

interface BogglePanelProps {
  board: string[][];
  validWords: string[];
  onComplete: (foundWords: string) => void;
}

function BogglePanel({ board, validWords, onComplete }: BogglePanelProps) {
  const [selectedPath, setSelectedPath] = useState<[number, number][]>([]);
  const [foundWords, setFoundWords] = useState<Set<string>>(new Set());
  const [currentWord, setCurrentWord] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [timeLeft, setTimeLeft] = useState(90);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!isActive || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setIsActive(false);
          // Sort words alphabetically for deterministic validation
          const wordsArray = Array.from(foundWords).sort();
          onComplete(wordsArray.join(','));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isActive, timeLeft, foundWords, onComplete]);

  const handleCellStart = (row: number, col: number) => {
    if (!isActive) return;
    setIsDragging(true);
    setSelectedPath([[row, col]]);
    setCurrentWord(board[row][col]);
  };

  const handleCellEnter = (row: number, col: number) => {
    if (!isDragging || !isActive) return;

    const lastCell = selectedPath[selectedPath.length - 1];
    if (!lastCell) return;

    // Check if adjacent
    const isAdjacent = 
      Math.abs(lastCell[0] - row) <= 1 && 
      Math.abs(lastCell[1] - col) <= 1 &&
      !(lastCell[0] === row && lastCell[1] === col);

    if (isAdjacent && !selectedPath.some(([r, c]) => r === row && c === col)) {
      setSelectedPath([...selectedPath, [row, col]]);
      setCurrentWord(currentWord + board[row][col]);
    }
  };

  const handleEndDrag = () => {
    setIsDragging(false);
    setSelectedPath([]);
    setCurrentWord('');
  };

  const handleSubmitWord = () => {
    if (currentWord.length >= 3 && 
        validWords.includes(currentWord.toLowerCase()) &&
        !foundWords.has(currentWord)) {
      const newFoundWords = new Set(foundWords);
      newFoundWords.add(currentWord);
      setFoundWords(newFoundWords);
    }
    handleEndDrag();
  };

  const isCellSelected = (row: number, col: number) =>
    selectedPath.some(([r, c]) => r === row && c === col);

  return (
    <div className="space-y-6" data-testid="panel-boggle">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h2 className="font-display font-bold text-2xl uppercase text-white">
          Boggle
        </h2>
        <div className="flex gap-4">
          <div className="bg-white rounded-full px-6 py-3 shadow-lg flex items-center gap-2">
            <Timer className="w-5 h-5" />
            <span className="font-display font-bold text-lg">{timeLeft}s</span>
          </div>
          <div className="bg-white rounded-full px-6 py-3 shadow-lg">
            <span className="font-display font-bold text-lg">
              Found: {foundWords.size}
            </span>
          </div>
        </div>
      </div>

      {/* Current Word */}
      {currentWord && (
        <div className="bg-white rounded-2xl p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-2xl uppercase">
              {currentWord}
            </span>
            <button
              onClick={handleSubmitWord}
              className="rounded-full bg-[#10B981] text-white font-bold uppercase px-6 py-3 shadow-lg hover:scale-105 active:scale-95 transition-transform"
              data-testid="button-boggle-submit-word"
            >
              Submit
            </button>
          </div>
        </div>
      )}

      {/* Boggle Board */}
      <div 
        className="bg-white rounded-3xl p-6 shadow-[0_20px_60px_rgba(0,0,0,0.25)]"
        onMouseUp={handleEndDrag}
        onTouchEnd={handleEndDrag}
      >
        <div 
          className="grid grid-cols-4 gap-3"
          style={{ touchAction: 'none' }}
          data-testid="grid-boggle"
        >
          {board.map((row, rowIdx) =>
            row.map((letter, colIdx) => (
              <button
                key={`${rowIdx}-${colIdx}`}
                className={cn(
                  "aspect-square rounded-2xl font-display font-bold text-3xl uppercase",
                  "flex items-center justify-center transition-all shadow-lg",
                  "min-h-[60px] min-w-[60px]",
                  isCellSelected(rowIdx, colIdx)
                    ? "bg-[#10B981] text-white scale-110 shadow-2xl"
                    : "bg-[#0D4DA1] text-white hover:bg-[#1E5BA8]"
                )}
                onMouseDown={() => handleCellStart(rowIdx, colIdx)}
                onMouseEnter={() => handleCellEnter(rowIdx, colIdx)}
                onTouchStart={() => handleCellStart(rowIdx, colIdx)}
                disabled={!isActive}
                data-testid={`cell-boggle-${rowIdx}-${colIdx}`}
              >
                {letter}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Found Words */}
      <div className="bg-white rounded-3xl p-6 shadow-lg">
        <h3 className="font-display font-bold text-xl uppercase mb-4">Found Words</h3>
        {foundWords.size === 0 ? (
          <p className="text-gray-500 font-display text-center py-4">
            No words found yet. Start dragging!
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {Array.from(foundWords).map((word, idx) => (
              <div
                key={idx}
                className="bg-[#10B981] text-white rounded-xl px-4 py-2 font-display font-bold uppercase"
                data-testid={`found-word-${idx}`}
              >
                {word}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Time's Up */}
      {!isActive && timeLeft === 0 && (
        <div className="bg-[#0D4DA1] rounded-3xl p-6 shadow-lg text-center">
          <div className="text-white">
            <Trophy className="w-16 h-16 mx-auto mb-4" />
            <h3 className="font-display font-bold text-3xl uppercase">Time's Up!</h3>
            <p className="font-display text-xl mt-2">
              You found {foundWords.size} word{foundWords.size !== 1 ? 's' : ''}!
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 5. TYPING ADVENTURE PANEL
// ============================================================================

interface TypingAdventureProps {
  prompt: string;
  targetWords: string[];
  onComplete: (accuracy: number, wpm: number) => void;
}

function TypingAdventurePanel({ prompt, targetWords, onComplete }: TypingAdventureProps) {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [errors, setErrors] = useState(0);
  const [totalChars, setTotalChars] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const currentWord = targetWords[currentWordIndex];
  const isLastWord = currentWordIndex === targetWords.length - 1;

  useEffect(() => {
    inputRef.current?.focus();
  }, [currentWordIndex]);

  const handleInputChange = (value: string) => {
    if (isComplete) return;

    if (!startTime) {
      setStartTime(Date.now());
    }

    setTypedText(value);
    setTotalChars(totalChars + 1);

    // Check if word is complete
    if (value === currentWord) {
      if (isLastWord) {
        // Calculate results
        const timeElapsed = (Date.now() - (startTime || Date.now())) / 1000 / 60; // minutes
        const wordsTyped = targetWords.length;
        const wpm = Math.round(wordsTyped / timeElapsed);
        const accuracy = Math.round(((totalChars - errors) / totalChars) * 100);
        
        setIsComplete(true);
        onComplete(accuracy, wpm);
      } else {
        // Move to next word
        setCurrentWordIndex(currentWordIndex + 1);
        setTypedText('');
      }
    } else if (value.length <= currentWord.length) {
      // Check for errors
      const isError = value[value.length - 1] !== currentWord[value.length - 1];
      if (isError) {
        setErrors(errors + 1);
      }
    }
  };

  const getCharacterColor = (charIndex: number) => {
    if (charIndex >= typedText.length) return 'text-gray-400';
    return typedText[charIndex] === currentWord[charIndex] 
      ? 'text-[#10B981]' 
      : 'text-[#EF4444]';
  };

  const accuracy = totalChars > 0 ? Math.round(((totalChars - errors) / totalChars) * 100) : 100;

  return (
    <div className="space-y-6" data-testid="panel-typing">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h2 className="font-display font-bold text-2xl uppercase text-white">
          Typing Adventure
        </h2>
        <div className="flex gap-4">
          <div className="bg-white rounded-full px-6 py-3 shadow-lg">
            <span className="font-display font-bold text-lg">
              Word {currentWordIndex + 1}/{targetWords.length}
            </span>
          </div>
          <div className="bg-white rounded-full px-6 py-3 shadow-lg">
            <span className="font-display font-bold text-lg">
              Accuracy: {accuracy}%
            </span>
          </div>
        </div>
      </div>

      {/* Prompt */}
      <div className="bg-white rounded-2xl p-6 shadow-lg">
        <p className="font-display font-bold text-lg text-center">{prompt}</p>
      </div>

      {/* Progress */}
      <div className="bg-white rounded-2xl p-4 shadow-lg">
        <div className="flex gap-2">
          {targetWords.map((_, idx) => (
            <div
              key={idx}
              className={cn(
                "flex-1 h-3 rounded-full transition-all",
                idx < currentWordIndex ? "bg-[#10B981]" : "bg-gray-300"
              )}
              data-testid={`progress-word-${idx}`}
            />
          ))}
        </div>
      </div>

      {/* Current Word Display */}
      <div className="bg-white rounded-3xl p-8 shadow-[0_20px_60px_rgba(0,0,0,0.25)]">
        <div className="text-center mb-8" data-testid="word-display-typing">
          <div className="flex justify-center gap-1 flex-wrap">
            {currentWord.split('').map((char, idx) => (
              <span
                key={idx}
                className={cn(
                  "font-display font-bold text-5xl",
                  getCharacterColor(idx)
                )}
                data-testid={`char-${idx}`}
              >
                {char}
              </span>
            ))}
          </div>
        </div>

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          value={typedText}
          onChange={(e) => handleInputChange(e.target.value)}
          disabled={isComplete}
          className="w-full rounded-full bg-[#B3E5FC] text-black font-display font-bold text-3xl uppercase text-center px-8 py-6 border-4 border-[#0D4DA1] shadow-lg focus:outline-none focus:ring-4 focus:ring-[#10B981]"
          placeholder="TYPE HERE"
          data-testid="input-typing"
        />
      </div>

      {/* Word List Preview */}
      <div className="bg-white rounded-3xl p-6 shadow-lg">
        <h3 className="font-display font-bold text-xl uppercase mb-4">Words to Type</h3>
        <div className="flex flex-wrap gap-3">
          {targetWords.map((word, idx) => (
            <div
              key={idx}
              className={cn(
                "px-4 py-2 rounded-xl font-display font-bold uppercase transition-all",
                idx < currentWordIndex ? "bg-[#10B981] text-white" :
                idx === currentWordIndex ? "bg-[#0D4DA1] text-white scale-110" :
                "bg-[#B3E5FC] text-black"
              )}
              data-testid={`word-preview-${idx}`}
            >
              {word}
            </div>
          ))}
        </div>
      </div>

      {/* Completion */}
      {isComplete && (
        <div className="bg-[#10B981] rounded-3xl p-6 shadow-lg text-center">
          <div className="text-white">
            <Trophy className="w-16 h-16 mx-auto mb-4" />
            <h3 className="font-display font-bold text-3xl uppercase">Amazing!</h3>
            <p className="font-display text-xl mt-2">
              Accuracy: {accuracy}%
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// Export all components
export { WordSearchPanel, CrosswordPanel, HangmanPanel, BogglePanel, TypingAdventurePanel };
