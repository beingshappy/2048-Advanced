import { useEffect, useState, useCallback, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Grid } from './Grid';
import { Tile } from './Tile';
import { GameState, initializeGame, move } from '../utils/gameLogic';
import { getBestMove } from '../utils/ai';
import { getHighScore, setHighScore } from '../utils/storage';
import { Undo2, Redo2, Play, Pause, RotateCcw, Moon, Sun } from 'lucide-react';

interface HistoryState {
  state: GameState;
  timestamp: number;
}

export const GameBoard = () => {
  const [gameState, setGameState] = useState<GameState>(initializeGame());
  const [history, setHistory] = useState<HistoryState[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [highScore, setHighScoreState] = useState(getHighScore());
  const [aiMode, setAiMode] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const aiIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (gameState.score > highScore) {
      setHighScoreState(gameState.score);
      setHighScore(gameState.score);
    }
  }, [gameState.score, highScore]);

  const addToHistory = useCallback((state: GameState) => {
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push({ state, timestamp: Date.now() });
      if (newHistory.length > 50) {
        newHistory.shift();
        return newHistory;
      }
      return newHistory;
    });
    setHistoryIndex(prev => Math.min(prev + 1, 49));
  }, [historyIndex]);

  const handleMove = useCallback(
    (direction: 'up' | 'down' | 'left' | 'right') => {
      if (gameState.gameOver) return;

      const newState = move(gameState, direction);
      if (newState !== gameState) {
        addToHistory(gameState);
        setGameState(newState);
      }
    },
    [gameState, addToHistory]
  );

  const handleUndo = useCallback(() => {
    if (historyIndex >= 0) {
      setGameState(history[historyIndex].state);
      setHistoryIndex(prev => prev - 1);
    }
  }, [history, historyIndex]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(prev => prev + 1);
      setGameState(history[historyIndex + 1].state);
    }
  }, [history, historyIndex]);

  const handleNewGame = useCallback(() => {
    const newState = initializeGame();
    setGameState(newState);
    setHistory([]);
    setHistoryIndex(-1);
    if (aiMode) {
      setAiMode(false);
      if (aiIntervalRef.current) {
        clearInterval(aiIntervalRef.current);
      }
    }
  }, [aiMode]);

  const toggleAI = useCallback(() => {
    setAiMode(prev => !prev);
  }, []);

  useEffect(() => {
    if (aiMode && !gameState.gameOver) {
      aiIntervalRef.current = setInterval(() => {
        setGameState(currentState => {
          if (currentState.gameOver) {
            if (aiIntervalRef.current) {
              clearInterval(aiIntervalRef.current);
            }
            return currentState;
          }

          const bestMove = getBestMove(currentState);
          if (bestMove) {
            const newState = move(currentState, bestMove);
            return newState;
          }
          return currentState;
        });
      }, 300);

      return () => {
        if (aiIntervalRef.current) {
          clearInterval(aiIntervalRef.current);
        }
      };
    } else {
      if (aiIntervalRef.current) {
        clearInterval(aiIntervalRef.current);
      }
    }
  }, [aiMode, gameState.gameOver]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (aiMode) return;

      const keyMap: Record<string, 'up' | 'down' | 'left' | 'right'> = {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right',
        w: 'up',
        s: 'down',
        a: 'left',
        d: 'right',
      };

      const direction = keyMap[e.key];
      if (direction) {
        e.preventDefault();
        handleMove(direction);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleMove, aiMode]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <div className="game-container">
      <header className="game-header">
        <h1 className="game-title">2048</h1>
        <div className="score-container">
          <div className="score-box">
            <div className="score-label">Score</div>
            <div className="score-value">{gameState.score}</div>
          </div>
          <div className="score-box">
            <div className="score-label">Best</div>
            <div className="score-value">{highScore}</div>
          </div>
        </div>
      </header>

      <div className="controls">
        <button
          className="control-btn"
          onClick={handleUndo}
          disabled={historyIndex < 0}
          title="Undo (Ctrl+Z)"
        >
          <Undo2 size={20} />
        </button>
        <button
          className="control-btn"
          onClick={handleRedo}
          disabled={historyIndex >= history.length - 1}
          title="Redo (Ctrl+Y)"
        >
          <Redo2 size={20} />
        </button>
        <button
          className={`control-btn ${aiMode ? 'active' : ''}`}
          onClick={toggleAI}
          title={aiMode ? 'Stop AI' : 'Start AI Demo'}
        >
          {aiMode ? <Pause size={20} /> : <Play size={20} />}
        </button>
        <button className="control-btn" onClick={handleNewGame} title="New Game">
          <RotateCcw size={20} />
        </button>
        <button className="control-btn" onClick={toggleTheme} title="Toggle Theme">
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
      </div>

      <div className="game-board">
        <Grid />
        <div className="tiles-container">
          <AnimatePresence>
            {gameState.tiles.map(tile => (
              <Tile key={tile.id} tile={tile} />
            ))}
          </AnimatePresence>
        </div>

        {gameState.gameOver && (
          <div className="game-over-overlay">
            <div className="game-over-message">
              <h2>{gameState.won ? 'You Win!' : 'Game Over'}</h2>
              <p>Final Score: {gameState.score}</p>
              <button className="new-game-btn" onClick={handleNewGame}>
                Try Again
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="instructions">
        <p>Use arrow keys or WASD to move tiles</p>
        {aiMode && <p className="ai-status">AI is playing...</p>}
      </div>
    </div>
  );
};
