function generateGrid() {
  const grid = document.getElementById("word-grid");
  for (let i = 0; i < 8; ++i) {
    for (let j = 0; j < 5; ++j) {
      const tile = document.createElement("div");
      tile.setAttribute("id", `${i}-${j}`);
      tile.setAttribute("class", "letter-tile tile");

      grid.append(tile);
    }

    const colors = ["green", "yellow", "red"];
    for (let j = 0; j < 3; ++j) {
      const tile = document.createElement("div");
      tile.setAttribute("id", `${i}, ${j + 5}`);

      const color = colors[j];
      tile.setAttribute("class", `${color}-tile tile`);

      grid.append(tile);
    }
  }
}

function handleClick(key) {
  console.debug(key);
  document.dispatchEvent(new CustomEvent("keyPressed", {
    detail: { key }
  }));
}



const WORDLENGTH = 5;
const words = (await fetchJSONData())[0];
const wordset = words.fiveLetterWords;

setWord();


function setWord() {
  if (!localStorage.getItem("word")) {
    let word = wordset[Math.floor(Math.random() * wordset.length)]
    localStorage.setItem("word", word);
  }
  console.log(localStorage.getItem("word"));
}

let state = {
  x: 0,
  y: 0
};

function submitAnswer() {
  const y = state.y;
  let word = "";
  for (let x = 0; x < 5; ++x) {
    tile = document.getElementById(`${y}-${x}`);
    word += tile.textContent;
  }

  console.log(word);

  state.x = 0;
  ++state.y;
}

function incrementX() {
  if (state.x < WORDLENGTH) {
    state.x += 1;
  }
}

function incrementY() {
  state.y += 1;
}

function decrementX() {
  if (state.x > 0) {
    state.x -= 1;
  }
}

function resetX() {
  state.x = 0;
}

document.addEventListener("keyPressed", (event) => {
  const x = state.x;
  const y = state.y;

  const key = event.detail.key;
  console.log(key);

  const tile = document.getElementById(`${y}-${x}`);
  tile.setAttribute("class", "letter-tile tile set");
  tile.textContent = event.detail.key;
  if (state.x < 4) {
    ++state.x;
  } else {
    if (key == "ENTER") {
      submitAnswer();
    }
  }
})

document.addEventListener("keydown", (event) => {
  const key = event.key.toUpperCase();
  document.dispatchEvent(new CustomEvent("keyPressed", {
    detail: { key }
  }));
})

generateGrid();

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

