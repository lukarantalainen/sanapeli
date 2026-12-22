let tiles = []
const grid = document.getElementById("word-grid");
const WORDLENGTH = 5;
const GUESSLIMIT = 8;
const words = await fetchJSONData();
const wordset = words.fiveLetterWords;
let keyboardInitialized = false;

const colors = ["green", "yellow", "red"];

let state = {
  x: 0,
  y: 0,
  gameStarted: false,
};

function generateWordTiles(width, height) {
  for (let y = 0; y < height; ++y) {
    tiles[y] = [];
    for (let x = 0; x < width; ++x) {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.id = `${y}-${x}`;
      tile.setAttribute("class", "letter-tile tile default");
      tile.addEventListener("click", cycleColor);

      tiles[y][x] = tile;
    }
  }
}

function generateIndicatorTiles(width, height) {
  for (let y = 0; y < height; ++y) {
    for (let x = width; x < width + 3; ++x) {
      const tile = document.createElement("div");
      tile.id = `${y}-${x}`;
      
      const color = colors[x-width];
      tile.setAttribute("class", `tile ${color}`);
    
      tiles[y][x] = tile;    
    }
  }
}

function getTile(x, y) {
  return tiles[y][x];
}

function cycleColor(event) {
  const tile = event.currentTarget;
  if (!tile.className.includes("final")) return;
  const colors = ["green", "yellow", "red", "default"];
  let currentColor = 0;
  for (let i = 0; i < colors.length; ++i) {
    if (tile.className.includes(colors[i])) {
      currentColor = i;
    }
  }

  const colorNum = (currentColor + 1) % colors.length;
  const newColor = colors[colorNum];
  tile.classList.remove(...colors);
  tile.classList.add(newColor);
}

function setWord() {
  if (!state.gameStarted) {
    let word = wordset[Math.floor(Math.random() * wordset.length)]
    localStorage.setItem("word", word);
  }
  console.log(getWord());
}

function getWord() {
  return localStorage.getItem("word");
}

function incrementX() {
  if (state.x < WORDLENGTH) {
    ++state.x;
  }
}

function decrementX() {
  if (0 < state.x) {
    --state.x;
  }
}

function incrementY() {
  if (state.y < GUESSLIMIT) {
    ++state.y;
  }
}

function resetX() {
  state.x = 0;
}

function resetY() {
  state.y = 0;
}

function setIndicators(answer, guess) {
  if (answer.length != guess.length) return;

  let correct = 0;
  let contains = 0;
  let wrong = 0;

  for (let i = 0; i < answer.length; ++i) {
    if (answer[i] == guess[i]) {
      ++correct;
    } else if (answer.includes(guess[i])) {
      ++contains;
      if (i < guess.length - 1) {
        guess = guess.substring(0, i) + "-" + guess.substring(i + 1);
      } else {
        guess = guess.substring(0, i) + "-";
      }
    } else {
      ++wrong;
    }
  }

  const values = [correct, contains, wrong];

  const y = state.y;
  for (let i = 0; i < 3; ++i) {
    const x = WORDLENGTH + i;
    const tile = getTile(x, y);
    tile.textContent = values[i].toString();
  }

  if (correct === WORDLENGTH) {
    correctAnswer();
  } else if (wrong === WORDLENGTH) {
    changeRowColor(state.y, "red");
  }
}

function changeRowColor(row, color) {
  for (let i = 0; i < WORDLENGTH; ++i) {
    const x = i;
    const y = row;
    const tile = getTile(x, y);
    tile.classList.remove(...colors);
    tile.classList.add(color);
  }
}

function cycleEnterAndNewGame() {
  const enter = document.getElementById("enter");
  const newGame = document.getElementById("new-game");
  if (enter) {
    enter.setAttribute("id", "new-game");
    enter.textContent = "Uusi?";
  } else {
    newGame.setAttribute("id", "enter");
    newGame.textContent = "Enter";
  }
}

function resetMessageBox() {
  const messageBox = document.getElementById("message-box");
  messageBox.textContent = "";
  messageBox.setAttribute("class", "hidden");
}

function correctAnswer() {
  changeRowColor(state.y, "green");
  showMessage("Onnittelut, ratkaisit sanan!");

  cycleEnterAndNewGame();
}

function isRealWord(word) {
  return wordset.includes(word);
}

function submitAnswer() {
  if (state.x < WORDLENGTH) {
    return;
  }

  const y = state.y;
  if (y === GUESSLIMIT - 1) {
    outOfGuesses();
    return;
  }

  let guess = "";
  for (let x = 0; x < 5; ++x) {
    const tile = getTile(x, y);
    tile.classList.add("final");
    guess += tile.textContent;
  }
  guess = guess.toLowerCase();

  if (!isRealWord(guess)) {
    setLetterColor();
    return;
  }


  const answer = getWord();

  setIndicators(answer, guess);

  resetX();
  incrementY();
}

function resetTileTextColor() {
  const y = state.y;
  for (let x = 0; x < WORDLENGTH; ++x) {
    const tile = getTile(x, y);
    tile.classList.remove("red-text");
  }
}

function setLetterColor() {
  const y = state.y;
  for (let x = 0; x < WORDLENGTH; ++x) {
    const tile = getTile(x, y);
    tile.classList.add("red-text");
  }
}

function showMessage(message) {
  const messageBox = document.getElementById("message-box");
  messageBox.setAttribute("class", "");
  messageBox.textContent = message;
}

function outOfGuesses() {
  showMessage("Yritykset loppuivat kesken.");
  cycleEnterAndNewGame();
}

function eraseLetter() {
  resetTileTextColor();
  decrementX();
  const x = state.x;
  const y = state.y;
  const tile = getTile(x, y);
  tile.textContent = "";
}

function generateGrid() {
  generateWordTiles(WORDLENGTH, GUESSLIMIT);
  generateIndicatorTiles(WORDLENGTH, GUESSLIMIT);
  
  for (let i = 0; i < tiles.length; ++i) {
    for (let j = 0; j < tiles[0].length; ++j) {
      const tile = tiles[i][j];
      grid.append(tile);
    }
  }
}

async function fetchJSONData() {
  try {
    const response = await fetch("./words.json");

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json()

    return data;
  }
  catch (error) {
    console.error("Failed to load fetch data:", error);
  }
}

document.addEventListener("keyPressed", (event) => {
  const key = event.detail.key;
  if (key.toUpperCase() === "ENTER") {
    submitAnswer();
    return;
  } else if (key.toUpperCase() === "BACKSPACE") {
    eraseLetter();
    return;
  } else if (key.toUpperCase() === "NEW-GAME") {
    newGame();
  }

  const x = state.x;
  const y = state.y;
  const allowed = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", "Ä", "Ö"];

  if (x === WORDLENGTH) {
    return;
  }

  if (!allowed.includes(key)) return;
  const tile = getTile(x, y);
  tile.textContent = event.detail.key;
  localStorage.setItem("tiles", JSON.stringify(tiles));
  incrementX();
}
)

document.addEventListener("keydown", (event) => {
  const key = event.key.toUpperCase();
  document.dispatchEvent(new CustomEvent("keyPressed", {
    detail: { key }
  }));
})

function initializeKeyboard() {
  if (keyboardInitialized) return;
  const elements = document.getElementsByClassName("keyboard-key");
  for (let element of elements) {
    element.addEventListener("click", (event) => {
      const key = event.currentTarget.id;
      document.dispatchEvent(new CustomEvent("keyPressed", {
        detail: { key }
      }));
    })
  }
  keyboardInitialized = true;
}

function resetGrid() {
  grid.replaceChildren();
  generateGrid();
}

function resetState() {
  resetX();
  resetY();
  state.gameStarted = false;
}

function newGame() {
  resetGrid();
  setWord();
  resetState();
  resetMessageBox();
}

initializeKeyboard();
newGame();
