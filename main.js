let tiles = []
const grid = document.getElementById("word-grid");
const WORDLENGTH = 5;
const GUESSLIMIT = 8;
const words = await fetchJSONData();
const wordset = words.fiveLetterWords;
let keyboardInitialized = false;

const allowed = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", "Ä", "Ö"];
const colors = ["green", "yellow", "red"];

let state = {
  x: 0,
  y: 0,
  gameEnded: true,
  word: "",
};

function generateWordTiles(width, height) {
  for (let y = 0; y < height; ++y) {
    tiles[y] = [];
    for (let x = 0; x < width; ++x) {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.id = `${y}-${x}`;
      tile.setAttribute("class", "letter-tile tile default");
      tile.setAttribute("tabindex", "-1");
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

      const color = colors[x - width];
      tile.setAttribute("class", `indicator-tile tile ${color}`);

      const textBox = document.createElement("p");
      tile.append(textBox);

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
  let currentColor = colors.length - 1;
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
  let word = wordset[Math.floor(Math.random() * wordset.length)]
  localStorage.setItem("word", word);
  state.word = word;

  console.log(getWord());
}

function getWord() {
  return state.word;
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

function createLetterMap(word) {
  const map = new Map();

  for (const letter of word) {
    map.set(letter, (map.get(letter) || 0) + 1);
  }

  return map;
}

function setIndicatorValues(values) {
  const y = state.y;
  for (let i = 0; i < 3; ++i) {
    const x = WORDLENGTH + i;
    const tile = getTile(x, y);
    tile.style.animationDelay = `${i * 100}ms`;
    tile.classList.add("tile-show");
    const textBox = tile.children[0];
    textBox.classList.add("text-show");
    textBox.textContent = values[i].toString();
    textBox.style.animationDelay = `${i*100}ms`;
  }
}

function evaluateGuess(guess) {
  guess = guess.toLowerCase();
  const answer = state.word.toLowerCase();
  if (answer.length !== guess.length) return;

  let correct = 0;
  let contains = 0;

  let letters = createLetterMap(answer);

  for (let i = 0; i < answer.length; ++i) {
    if (answer[i] === guess[i]) {
      ++correct;
      letters.set(guess[i], (letters.get(guess[i]) - 1));
    }
  }

  for (let i = 0; i < answer.length; ++i) {
    if (answer[i] === guess[i]) continue; 
  
    const letter = guess[i];
    if (letters.has(letter) && letters.get(letter) > 0) {
      ++contains;
      letters.set(letter, (letters.get(letter) - 1));
    }
  }

  let wrong = WORDLENGTH - (correct + contains);

  if (wrong === WORDLENGTH) {
    changeRowColor(state.y, "red");
  }
  
  const values = [correct, contains, wrong];
  setIndicatorValues(values);

  if (answer === guess) {
    correctAnswer();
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

function updateEnter() {
  const enter = document.getElementById("enter");
  if (state.gameEnded) {
    enter.textContent = "Uusi?";
  } else {
    enter.textContent = "Enter";
  }
}

function initializeMessageBox() {
  const messageBox = document.getElementById("message-box");
  messageBox.textContent = "";
  messageBox.classList.add("hidden");
}

function correctAnswer() {
  changeRowColor(state.y, "green");
  showMessage("RATKAISIT SANAN!");
  state.gameEnded = true;
  updateEnter();
}

function isRealWord(word) {
  return wordset.includes(word.toLowerCase());
}

function submitAnswer() {
  if (state.x < WORDLENGTH) {
    return;
  }
  
  const y = state.y; 

  let guess = "";
  for (let x = 0; x < WORDLENGTH; ++x) {
    const tile = getTile(x, y);
    tile.classList.add("final");
    guess += tile.textContent;
  }

  if (!isRealWord(guess)) {
    setLetterColor();
    return;
  }

  evaluateGuess(guess);
  resetX();
  incrementY();

  if (state.y === GUESSLIMIT) {
    outOfGuesses();
    return;
  }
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
  state.gameEnded = true;
  showMessage(`SANA OLI "${state.word.toUpperCase()}"`);
  updateEnter();
}

function eraseLetter() {
  resetTileTextColor();
  decrementX();
  const x = state.x;
  const y = state.y;
  const tile = getTile(x, y);
  tile.textContent = "";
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

function initializeKeyboard() {
  if (keyboardInitialized) return;
  const elements = document.getElementsByClassName("keyboard-key");
  for (let element of elements) {
    element.addEventListener("click", (event) => {
      const key = event.currentTarget.id;
      event.currentTarget.blur();
      document.dispatchEvent(new CustomEvent("keyPressed", {
        detail: { key }
      }));
    })

    // element.addEventListener("contextmenu", (event) => {
    //   event.preventDefault();
    //   cycleColor(event);
    // })
  }
  keyboardInitialized = true;
}

function initializeGrid() {
  grid.replaceChildren();
  generateWordTiles(WORDLENGTH, GUESSLIMIT);
  generateIndicatorTiles(WORDLENGTH, GUESSLIMIT);

  for (let i = 0; i < tiles.length; ++i) {
    for (let j = 0; j < tiles[0].length; ++j) {
      const tile = tiles[i][j];
      grid.append(tile);
    }
  }
}

function initializeState() {
  resetX();
  resetY();
  state.gameEnded = false;
}

function newGame() {
  initializeGrid();
  setWord();
  initializeState();
  initializeMessageBox();
  updateEnter();
}

initializeKeyboard();
newGame();

document.addEventListener("keyPressed", (event) => {
  const key = event.detail.key;
  if (key.toUpperCase() === "ENTER") {
    if (!state.gameEnded) {
      submitAnswer();
    } else {
      newGame();
    }
    return;
  } else if (key.toUpperCase() === "BACKSPACE") {
    eraseLetter();
    return;
  }

  if (state.gameEnded) return;

  const x = state.x;
  const y = state.y;

  if (x === WORDLENGTH) {
    return;
  }

  if (!allowed.includes(key)) return;
  const tile = getTile(x, y);
  tile.textContent = event.detail.key;
  incrementX();
})

document.addEventListener("keydown", (event) => {
  const key = event.key.toUpperCase();
  document.dispatchEvent(new CustomEvent("keyPressed", {
    detail: { key }
  }));
})

const helpBox = document.getElementById("help");

const showHelpButton = document.getElementById("show-help-button");
showHelpButton.addEventListener("click", (event) => {
  helpBox.style.display = "flex";
})

const closeHelpButton = document.getElementById("close-help-button");
closeHelpButton.addEventListener("click", (event) => {
  helpBox.style.display = "none";
})


