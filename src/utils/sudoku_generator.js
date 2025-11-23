// Sudoku Generator Backend Logic
// Pure JavaScript implementation of Sudoku puzzle generation

class SudokuGenerator {
  /**
   * Check if a number is not used in a 3x3 box
   */
  static unUsedInBox(grid, rowStart, colStart, num) {
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (grid[rowStart + i][colStart + j] === num) {
          return false;
        }
      }
    }
    return true;
  }

  /**
   * Fill a 3x3 box with random valid numbers
   */
  static fillBox(grid, row, col) {
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        let num;
        do {
          num = Math.floor(Math.random() * 9) + 1;
        } while (!this.unUsedInBox(grid, row, col, num));
        grid[row + i][col + j] = num;
      }
    }
  }

  /**
   * Check if a number is not used in a row
   */
  static unUsedInRow(grid, i, num) {
    return !grid[i].includes(num);
  }

  /**
   * Check if a number is not used in a column
   */
  static unUsedInCol(grid, j, num) {
    for (let i = 0; i < 9; i++) {
      if (grid[i][j] === num) {
        return false;
      }
    }
    return true;
  }

  /**
   * Check if it's safe to place a number at position (i, j)
   */
  static checkIfSafe(grid, i, j, num) {
    return (
      this.unUsedInRow(grid, i, num) &&
      this.unUsedInCol(grid, j, num) &&
      this.unUsedInBox(grid, Math.floor(i / 3) * 3, Math.floor(j / 3) * 3, num)
    );
  }

  /**
   * Fill the three diagonal 3x3 boxes
   */
  static fillDiagonal(grid) {
    for (let i = 0; i < 9; i += 3) {
      this.fillBox(grid, i, i);
    }
  }

  /**
   * Recursively fill the remaining cells
   */
  static fillRemaining(grid, i, j) {
    if (i === 9) return true;
    if (j === 9) return this.fillRemaining(grid, i + 1, 0);
    if (grid[i][j] !== 0) return this.fillRemaining(grid, i, j + 1);

    for (let num = 1; num <= 9; num++) {
      if (this.checkIfSafe(grid, i, j, num)) {
        grid[i][j] = num;
        if (this.fillRemaining(grid, i, j + 1)) return true;
        grid[i][j] = 0;
      }
    }
    return false;
  }

  /**
   * Remove K digits from the completed grid to create a puzzle
   */
  static removeKDigits(grid, k) {
    const puzzleGrid = grid.map(row => [...row]);
    let count = k;
    
    while (count > 0) {
      const cellId = Math.floor(Math.random() * 81);
      const i = Math.floor(cellId / 9);
      const j = cellId % 9;
      
      if (puzzleGrid[i][j] !== 0) {
        puzzleGrid[i][j] = 0;
        count--;
      }
    }
    
    return puzzleGrid;
  }

  /**
   * Generate a Sudoku puzzle with k empty cells
   * @param {number} k - Number of cells to remove (difficulty: 30=easy, 40=medium, 50=hard)
   * @returns {object} Object containing puzzle and solution grids
   */
  static generate(k = 40) {
    // Create empty 9x9 grid
    const grid = Array(9).fill(null).map(() => Array(9).fill(0));
    
    // Fill diagonal 3x3 boxes
    this.fillDiagonal(grid);
    
    // Fill remaining cells
    this.fillRemaining(grid, 0, 0);
    
    // Store the complete solution
    const solutionGrid = grid.map(row => [...row]);
    
    // Remove k digits to create the puzzle
    const puzzleGrid = this.removeKDigits(grid, k);
    
    return {
      puzzle: puzzleGrid,
      solution: solutionGrid
    };
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SudokuGenerator;
}