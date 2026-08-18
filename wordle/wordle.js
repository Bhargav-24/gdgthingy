const ANSWER = 'SPLIT';
const ROWS = 6;
const COLS = 5;
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const boardEl = document.getElementById('board');
const keyboardEl = document.getElementById('keyboard');
const messageEl = document.getElementById('message');
const triesCounterEl = document.getElementById('triesCounter');
const newGameButton = document.getElementById('newGameButton');
const helpButton = document.getElementById('helpButton');
const closeButton = document.getElementById('closeButton');
const dialogBackdrop = document.getElementById('dialogBackdrop');
const dialogClose = document.getElementById('dialogClose');

let board = [];
let currentRow = 0;
let currentCol = 0;
let gameOver = false;
let locked = false;

function buildBoard() {
  boardEl.innerHTML = '';
  board = Array.from({ length: ROWS }, () => Array(COLS).fill(''));

  for (let row = 0; row < ROWS; row += 1) {
    const rowEl = document.createElement('div');
    rowEl.className = 'board-row';

    for (let col = 0; col < COLS; col += 1) {
      const tile = document.createElement('div');
      tile.className = 'tile';
      tile.dataset.row = row;
      tile.dataset.col = col;
      rowEl.appendChild(tile);
    }

    boardEl.appendChild(rowEl);
  }
}

function buildKeyboard() {
  keyboardEl.innerHTML = '';
  const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

  rows.forEach((letters, rowIndex) => {
    for (const letter of letters) {
      keyboardEl.appendChild(makeKey(letter));
    }
    if (rowIndex === 1) {
      const enter = makeKey('ENTER', true);
      enter.style.order = '0';
      keyboardEl.insertBefore(enter, keyboardEl.children[keyboardEl.children.length - 0]);
    }
    if (rowIndex === 2) {
      keyboardEl.appendChild(makeKey('BACK', true));
    }
  });

  // Rebuild with a simpler visual row grouping via flex line breaks.
  keyboardEl.innerHTML = '';
  const layout = [
    ['Q','W','E','R','T','Y','U','I','O','P'],
    ['A','S','D','F','G','H','J','K','L'],
    ['ENTER','Z','X','C','V','B','N','M','BACK']
  ];

  layout.forEach(row => {
    row.forEach(key => keyboardEl.appendChild(makeKey(key, key === 'ENTER' || key === 'BACK')));
    const spacer = document.createElement('span');
    spacer.style.flexBasis = '100%';
    spacer.style.height = '0';
    keyboardEl.appendChild(spacer);
  });
}

function makeKey(key, wide = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `keyboard-key${wide ? ' wide' : ''}`;
  button.dataset.key = key;
  button.textContent = key === 'BACK' ? '←' : key;
  button.addEventListener('click', () => handleInput(key));
  return button;
}

function tileAt(row, col) {
  return boardEl.querySelector(`.tile[data-row="${row}"][data-col="${col}"]`);
}

function refreshRow(row) {
  for (let col = 0; col < COLS; col += 1) {
    const tile = tileAt(row, col);
    tile.textContent = board[row][col];
    tile.classList.toggle('filled', Boolean(board[row][col]));
    if (board[row][col]) {
      tile.classList.remove('bounce');
      void tile.offsetWidth;
      tile.classList.add('bounce');
    }
  }
}

function handleInput(key) {
  if (gameOver || locked) return;

  if (key === 'ENTER') {
    submitGuess();
    return;
  }

  if (key === 'BACK') {
    if (currentCol > 0) {
      currentCol -= 1;
      board[currentRow][currentCol] = '';
      refreshRow(currentRow);
    }
    return;
  }

  if (ALPHABET.includes(key) && currentCol < COLS) {
    board[currentRow][currentCol] = key;
    currentCol += 1;
    refreshRow(currentRow);
  }
}

function submitGuess() {
  if (currentCol !== COLS) {
    setMessage('TYPE A 5-LETTER WORD FIRST.');
    return;
  }

  const guess = board[currentRow].join('');
  locked = true;
  revealGuess(guess, currentRow);
}

function evaluateGuess(guess) {
  const result = Array(COLS).fill('absent');
  const remaining = ANSWER.split('');

  for (let i = 0; i < COLS; i += 1) {
    if (guess[i] === ANSWER[i]) {
      result[i] = 'correct';
      remaining[i] = null;
    }
  }

  for (let i = 0; i < COLS; i += 1) {
    if (result[i] === 'correct') continue;
    const matchIndex = remaining.indexOf(guess[i]);
    if (matchIndex !== -1) {
      result[i] = 'present';
      remaining[matchIndex] = null;
    }
  }

  return result;
}

function revealGuess(guess, row) {
  const result = evaluateGuess(guess);
  const tiles = [...boardEl.querySelectorAll(`.tile[data-row="${row}"]`)];
  const buttons = new Map([...keyboardEl.querySelectorAll('.keyboard-key')]
    .map(button => [button.dataset.key, button]));

  result.forEach((state, index) => {
    window.setTimeout(() => {
      tiles[index].classList.add(state);
      const key = buttons.get(guess[index]);
      if (key) {
        // Correct always wins over a prior weaker result.
        if (state === 'correct' || !key.classList.contains('correct')) {
          key.classList.remove('present', 'absent');
          key.classList.add(state);
        }
      }
    }, index * 170);
  });

  window.setTimeout(() => {
    triesCounterEl.textContent = `${Math.min(currentRow + 1, ROWS)}/${ROWS}`;

    if (guess === ANSWER) {
      setMessage('SYSTEM ACCEPTED: SPLIT', 1800);
      gameOver = true;
    } else if (currentRow === ROWS - 1) {
      setMessage('GAME OVER — THE WORD WAS SPLIT.', 2200);
      gameOver = true;
    } else {
      currentRow += 1;
      currentCol = 0;
      locked = false;
      setMessage('');
    }
  }, COLS * 170 + 220);
}

function setMessage(text, clearAfter = 0) {
  messageEl.textContent = text;
  if (clearAfter) {
    window.setTimeout(() => {
      if (!gameOver) messageEl.textContent = '';
    }, clearAfter);
  }
}

function resetGame() {
  currentRow = 0;
  currentCol = 0;
  gameOver = false;
  locked = false;
  triesCounterEl.textContent = '0/6';
  setMessage('');
  buildBoard();
  buildKeyboard();
}

function openHelp() {
  dialogBackdrop.classList.remove('hidden');
}

function closeHelp() {
  dialogBackdrop.classList.add('hidden');
}

document.addEventListener('keydown', (event) => {
  if (!dialogBackdrop.classList.contains('hidden') && event.key === 'Escape') {
    closeHelp();
    return;
  }

  if (event.key === 'Enter') {
    event.preventDefault();
    handleInput('ENTER');
  } else if (event.key === 'Backspace') {
    event.preventDefault();
    handleInput('BACK');
  } else if (/^[a-zA-Z]$/.test(event.key)) {
    handleInput(event.key.toUpperCase());
  }
});

newGameButton.addEventListener('click', resetGame);
helpButton.addEventListener('click', openHelp);
dialogClose.addEventListener('click', closeHelp);
dialogBackdrop.addEventListener('click', (event) => {
  if (event.target === dialogBackdrop) closeHelp();
});
closeButton.addEventListener('click', () => {
  window.location.href = '../index.html';
});

resetGame();
