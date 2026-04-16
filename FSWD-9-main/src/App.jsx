import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Monitor, User } from 'lucide-react';
import confetti from 'canvas-confetti';
import './App.css';

const WINNING_COMBINATIONS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
  [0, 4, 8], [2, 4, 6]             // diagonals
];

function App() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);
  const [winner, setWinner] = useState(null);
  const [winningLine, setWinningLine] = useState([]);
  const [isDraw, setIsDraw] = useState(false);
  const [playVsComputer, setPlayVsComputer] = useState(false);
  const [scores, setScores] = useState({ X: 0, O: 0, Draws: 0 });

  const checkWinner = (squares) => {
    for (let i = 0; i < WINNING_COMBINATIONS.length; i++) {
      const [a, b, c] = WINNING_COMBINATIONS[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return { winner: squares[a], line: [a, b, c] };
      }
    }
    return null;
  };

  const fireConfetti = () => {
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#3b82f6', '#8b5cf6', '#06b6d4', '#f472b6']
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#3b82f6', '#8b5cf6', '#06b6d4', '#f472b6']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  };

  useEffect(() => {
    const result = checkWinner(board);
    if (result) {
      setWinner(result.winner);
      setWinningLine(result.line);
      setScores(prev => ({ ...prev, [result.winner]: prev[result.winner] + 1 }));
      fireConfetti();
    } else if (!board.includes(null)) {
      setIsDraw(true);
      setScores(prev => ({ ...prev, Draws: prev.Draws + 1 }));
    }
  }, [board]);

  useEffect(() => {
    if (playVsComputer && !xIsNext && !winner && !isDraw) {
      const makeComputerMove = () => {
        // Simple AI: pick random available spot
        const availableSpots = board.map((val, index) => val === null ? index : null).filter(val => val !== null);
        if (availableSpots.length > 0) {
          const randomIndex = Math.floor(Math.random() * availableSpots.length);
          const newBoard = [...board];
          newBoard[availableSpots[randomIndex]] = 'O';
          setBoard(newBoard);
          setXIsNext(true);
        }
      };
      const timer = setTimeout(makeComputerMove, 600);
      return () => clearTimeout(timer);
    }
  }, [xIsNext, playVsComputer, board, winner, isDraw]);

  const handleClick = (index) => {
    if (board[index] || winner || (playVsComputer && !xIsNext)) return;
    
    const newBoard = [...board];
    newBoard[index] = xIsNext ? 'X' : 'O';
    setBoard(newBoard);
    setXIsNext(!xIsNext);
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setXIsNext(true);
    setWinner(null);
    setWinningLine([]);
    setIsDraw(false);
  };

  const toggleGameMode = () => {
    setPlayVsComputer(!playVsComputer);
    resetGame();
    setScores({ X: 0, O: 0, Draws: 0 });
  };

  return (
    <div className="app-container">
      <div className="header">
        <motion.h1 
          className="title text-gradient"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Tic Tac Toe
        </motion.h1>
        <motion.div 
          className="subtitle"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          Experience the classic game reinvented
        </motion.div>
      </div>

      <motion.div 
        className="status-badge"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{ 
          borderColor: winner ? 'var(--accent)' : 'var(--board-border)',
          color: winner === 'X' ? 'var(--x-color)' : winner === 'O' ? 'var(--o-color)' : 'inherit'
        }}
      >
        {winner ? (
          <>🏆 Winner: {winner}</>
        ) : isDraw ? (
          <>🤝 It's a Draw!</>
        ) : (
          <>Next Player: <span className={xIsNext ? 'score-x' : 'score-o'}>{xIsNext ? 'X' : 'O'}</span></>
        )}
      </motion.div>

      <motion.div 
        className="board-container mt-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, type: 'spring' }}
      >
        <div className="board">
          {board.map((cell, index) => (
            <button
              key={index}
              className={`cell ${cell ? cell.toLowerCase() : ''} ${winningLine.includes(index) ? 'winning' : ''}`}
              onClick={() => handleClick(index)}
              disabled={!!cell || !!winner}
              aria-label={`Cell ${index}`}
            >
              <AnimatePresence>
                {cell && (
                  <motion.span
                    initial={{ scale: 0, rotate: -45 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="cell-content"
                  >
                    {cell}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div 
        className="controls"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <button className="btn btn-primary" onClick={resetGame}>
          <RotateCcw size={18} /> Play Again
        </button>
        <button className="btn" onClick={toggleGameMode}>
          {playVsComputer ? <><User size={18} /> PvsP Mode</> : <><Monitor size={18} /> PvsAI Mode</>}
        </button>
      </motion.div>

      <motion.div 
        className="score-board"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="score-item">
          <span className="score-label">Player X</span>
          <span className="score-value score-x">{scores.X}</span>
        </div>
        <div className="score-item">
          <span className="score-label">Draws</span>
          <span className="score-value score-draws">{scores.Draws}</span>
        </div>
        <div className="score-item">
          <span className="score-label">Player O</span>
          <span className="score-value score-o">{scores.O}</span>
        </div>
      </motion.div>
    </div>
  );
}

export default App;
