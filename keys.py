row1 = ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"]
row2 = ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ö", "Ä"]
row3 = ["Z", "X", "C", "V", "B", "N", "M"]

rows = [row1, row2, row3]

string = ""

num = 1
for row in rows:
  string += f"""<div class="row{num} key-row">"""
  for l in row:
    string += f"""<button onclick="handleClick('{l}')" id="{l}" class="keyboard-key" tabindex="-1">
      <span>{l}</span>
    </button>"""
  string += "</div>"
  num += 1

with open ("keys.html", "w") as f:
  f.write(string)

"""special buttons 


<button id="enter" class="keyboard-key">
            <span class="material-symbols-outlined">
              input
            </span>
          </button>

<button id="backspace" class="keyboard-key">
            <span class="material-symbols-outlined">
              keyboard_backspace
            </span>
          </button>





"""
