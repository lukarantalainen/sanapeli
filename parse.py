import json

with open("nykysuomensanalista2024.txt", "r") as f:
  raw_words = f.readlines()

allowed = "a, b, c, d, e, f, g, h, i, j, k, l, m, n, o, p, q, r, s, t, u, v, w, x, y, z, ä, ö"

wordlist = []

wordend = [" ", "\t"]
for line in raw_words:
  valid = True
  current = ""
  if len(line) < 6:
    continue
  current = line[0:5]

  if line[5] not in wordend:
      continue
  
  for char in current:
    if char not in allowed:
      valid = False
      break

  if not valid:
    continue
  
  wordlist.append(current)

data = [{
  "fiveLetterWords": wordlist
}]

with open("words.json", "w", encoding="utf-8") as f:
  json.dump(data, f, ensure_ascii=False, indent=4)
