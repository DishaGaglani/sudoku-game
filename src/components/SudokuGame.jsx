import SudokuGenerator from '../utils/sudoku_generator';
import '../styles/styles.css';

import React, { useState, useEffect } from 'react';
import { RefreshCw, Lightbulb, Trophy } from 'lucide-react';
// import SudokuGenerator from './sudoku_generator';

// Note: In a real project, you would import SudokuGenerator from the separate file
// For this demo, include the SudokuGenerator class here or import it

const SudokuGame = () => {
  // Game State
  const [grid, setGrid] = useState([]);
  const [solution, setSolution] = useState([]);
  const [selectedCell, setSelectedCell] = useState(null);
  const [initialCells, setInitialCells] = useState(new Set());
  const [mistakes, setMistakes] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [difficulty, setDifficulty] = useState(40);

  /**
   * Initialize a new game with the current difficulty setting
   */
  const initializeGame = () => {
    const { puzzle, solution } = SudokuGenerator.generate(difficulty);
    setGrid(puzzle);
    setSolution(solution);
    setIsComplete(false);
    setMistakes(0);
    
    // Mark initial cells as non-editable
    const initial = new Set();
    puzzle.forEach((row, i) => {
      row.forEach((cell, j) => {
        if (cell !== 0) initial.add(`${i}-${j}`);
      });
    });
    setInitialCells(initial);
    setSelectedCell(null);
  };

  // Initialize game on mount and difficulty change
  useEffect(() => {
    initializeGame();
  }, [difficulty]);

  /**
   * Handle cell click to select a cell
   */
  const handleCellClick = (row, col) => {
    if (!initialCells.has(`${row}-${col}`) && !isComplete) {
      setSelectedCell({ row, col });
    }
  };

  /**
   * Handle number input for the selected cell
   */
  const handleNumberInput = (num) => {
    if (!selectedCell || isComplete) return;
    
    const { row, col } = selectedCell;
    const newGrid = grid.map(r => [...r]);
    newGrid[row][col] = num;
    setGrid(newGrid);

    // Track mistakes
    if (num !== 0 && num !== solution[row][col]) {
      setMistakes(mistakes + 1);
    }

    checkCompletion(newGrid);
  };

  /**
   * Check if the puzzle is completely and correctly solved
   */
  const checkCompletion = (currentGrid) => {
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (currentGrid[i][j] !== solution[i][j]) return;
      }
    }
    setIsComplete(true);
  };

  /**
   * Provide a hint for the selected cell
   */
  const getHint = () => {
    if (isComplete || !selectedCell) return;
    const { row, col } = selectedCell;
    if (initialCells.has(`${row}-${col}`)) return;
    
    const newGrid = grid.map(r => [...r]);
    newGrid[row][col] = solution[row][col];
    setGrid(newGrid);
    checkCompletion(newGrid);
  };

  /**
   * Generate CSS classes for a cell based on its state
   */
  const getCellClass = (row, col, value) => {
    const isInitial = initialCells.has(`${row}-${col}`);
    const isSelected = selectedCell?.row === row && selectedCell?.col === col;
    const isHighlighted = selectedCell && 
      (selectedCell.row === row || selectedCell.col === col || 
       (Math.floor(selectedCell.row / 3) === Math.floor(row / 3) && 
        Math.floor(selectedCell.col / 3) === Math.floor(col / 3)));
    const isWrong = value !== 0 && value !== solution[row][col];

    return `
      cell
      ${isInitial ? 'cell-initial' : 'cell-editable'}
      ${isSelected ? 'cell-selected' : ''}
      ${isHighlighted && !isSelected ? 'cell-highlighted' : ''}
      ${isWrong ? 'cell-wrong' : ''}
      ${col % 3 === 2 && col !== 8 ? 'border-right-thick' : ''}
      ${row % 3 === 2 && row !== 8 ? 'border-bottom-thick' : ''}
    `;
  };

  return (
    <div className="sudoku-container">
      <div className="sudoku-wrapper">
        {/* Header */}
        <div className="header">
          <h1 className="title">Sudoku</h1>
          <p className="subtitle">Challenge your mind with this classic puzzle</p>
        </div>

        {/* Stats Bar */}
        <div className="stats-bar">
          <div className="stats-left">
            <div className="mistakes-counter">
              <span className="label">Mistakes: </span>
              <span className="value">{mistakes}</span>
            </div>
            <select 
              value={difficulty} 
              onChange={(e) => setDifficulty(Number(e.target.value))}
              className="difficulty-select"
            >
              <option value={30}>Easy</option>
              <option value={40}>Medium</option>
              <option value={50}>Hard</option>
            </select>
          </div>
          <button onClick={initializeGame} className="new-game-btn">
            <RefreshCw size={18} />
            New Game
          </button>
        </div>

        {/* Game Board */}
        <div className="board-container">
          <div className="board">
            {grid.map((row, i) => (
              <div key={i} className="board-row">
                {row.map((cell, j) => (
                  <div
                    key={`${i}-${j}`}
                    className={getCellClass(i, j, cell)}
                    onClick={() => handleCellClick(i, j)}
                  >
                    {cell !== 0 ? cell : ''}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Number Pad */}
        <div className="number-pad-container">
          <div className="number-pad">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                onClick={() => handleNumberInput(num)}
                className="number-btn"
              >
                {num}
              </button>
            ))}
            <button
              onClick={() => handleNumberInput(0)}
              className="clear-btn"
            >
              Clear
            </button>
          </div>
          
          <button
            onClick={getHint}
            disabled={!selectedCell || isComplete}
            className="hint-btn"
          >
            <Lightbulb size={20} />
            Get Hint
          </button>
        </div>

        {/* Victory Modal */}
        {isComplete && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="trophy-icon">
                <Trophy size={40} />
              </div>
              <h2 className="modal-title">Congratulations!</h2>
              <p className="modal-text">You solved the puzzle!</p>
              <p className="modal-mistakes">Mistakes: {mistakes}</p>
              <button onClick={initializeGame} className="play-again-btn">
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SudokuGame;