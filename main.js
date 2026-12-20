function generateGrid() {
  const grid = document.getElementById("word-grid");
  for (let i = 0; i < GUESSLIMIT; ++i) {
    for (let j = 0; j < WORDLENGTH; ++j) {
      const tile = document.createElement("button");
      tile.setAttribute("id", `${i}-${j}`);
      tile.setAttribute("class", "letter-tile tile");
      tile.addEventListener("click", cycleColor);

      grid.append(tile);
    }

    const colors = ["green", "yellow", "red"];
    for (let j = 0; j < 3; ++j) {
      const tile = document.createElement("div");
      tile.setAttribute("id", `${i}-${j + WORDLENGTH}`);

      const color = colors[j];
      tile.setAttribute("class", `tile ${color}`);

      grid.append(tile);
    }
  }
}

function resetGrid() {
  for (let i = 0; i < GUESSLIMIT; ++i) {
    for (let j = 0; j < WORDLENGTH; ++j) {
      const x = j;
      const y = i;
      const tile = getTile(x, y);
      tile.textContent = "";
      tile.setAttribute("class", "letter-tile tile");
    }
  }

  const colors = ["green", "yellow", "red"];
  for (let y = 0; y < GUESSLIMIT; ++y) {
    for (let x = 0; x < 3; ++x) {
      const tile = getTile(x + WORDLENGTH, y);
      const color = colors[x];
      tile.setAttribute("class", `tile ${color}`);
      tile.textContent = "";
    }
  }
}

function newGame() {
  setWord(true);
  resetState();
  resetGrid();
  cycleEnterAndNewGame();
  resetMessageBox();
}

function resetState() {
  resetX();
  resetY();
}

function initializeKeyboard() {
  const elements = document.getElementsByClassName("keyboard-key");
  for (let element of elements) {
    element.addEventListener("click", (event) => {
      const key = event.currentTarget.id;
      document.dispatchEvent(new CustomEvent("keyPressed", {
        detail: { key }
      }));
    })
  }
}

function cycleColor(event) {
  const tile = event.currentTarget;
  if (!tile.className.includes("final")) return;
  const colors = ["green", "yellow", "red", "default"];
  let currentColor = -1;
  for (let i = 0; i < colors.length; ++i) {
    if (tile.className.includes(colors[i])) {
      currentColor = i;
    }
  }
  if (currentColor == -1) {
    tile.setAttribute("class", "letter-tile tile final green")
  } else {
    const colorNum = (currentColor + 1) % 4;
    const newColor = colors[colorNum];
    this.setAttribute("class", `letter-tile tile final ${newColor}`);
  }
}

const WORDLENGTH = 5;
const GUESSLIMIT = 8;
const words = (await fetchJSONData())[0];
const wordset = words.fiveLetterWords;

setWord();


function setWord(override) {
  if (!localStorage.getItem("word") || override) {
    let word = wordset[Math.floor(Math.random() * wordset.length)]
    localStorage.setItem("word", word);
  }
  console.log(localStorage.getItem("word"));
}

function getWord() {
  return localStorage.getItem("word");
}

let state = {
  x: 0,
  y: 0
};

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
  ++state.y;
}

function resetX() {
  state.x = 0;
}

function resetY() {
  state.y = 0;
}

function getTile(x, y) {
  const tile = document.getElementById(`${y}-${x}`);
  return tile;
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
    tile.setAttribute("class", `letter-tile tile final ${color}`)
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
  if (wordset.includes(word)) {
    return true;
  } else {
    return false;
  }
}

function submitAnswer() {
  if (state.x < WORDLENGTH) {
    return;
  }
  const y = state.y;
  if (y === GUESSLIMIT - 1) {
    outOfGuesses();
  }
  let guess = "";
  for (let x = 0; x < 5; ++x) {
    const tile = getTile(x, y);
    tile.setAttribute("class", "letter-tile tile final")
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

function resetTileColor() {
  const y = state.y;
  for (let x = 0; x < WORDLENGTH; ++x) {
    const tile = getTile(x, y);
    tile.setAttribute("class", "letter-tile tile");
  }
}

function setLetterColor() {
  const y = state.y;
  for (let x = 0; x < WORDLENGTH; ++x) {
    const tile = getTile(x, y);
    tile.setAttribute("class", "letter-tile tile red-text");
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
  resetTileColor();
  decrementX();
  const x = state.x;
  const y = state.y;
  const tile = getTile(x, y);
  tile.textContent = "";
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
  incrementX();
}
)

document.addEventListener("keydown", (event) => {
  const key = event.key.toUpperCase();
  document.dispatchEvent(new CustomEvent("keyPressed", {
    detail: { key }
  }));
})

generateGrid();
initializeKeyboard();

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

