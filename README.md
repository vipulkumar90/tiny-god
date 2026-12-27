# 小さな神様 / Tiny God

A pixel-art god game for learning Japanese. Tap two kanji to make a real word, and it happens to a tiny island.

![The island, with its volcano, village and railway](screenshot.png)

- 60 kanji and 100 words in five chapters, each ending in a boss that tests recall
- Islanders ask for words with one-line wishes; tap a line for its reading, English and a hint
- Laws built from のたびに, の間は, ない限り and 次第, which everyone obeys literally
- 87 bonus words to stumble on

## Play

Play in the browser: https://vipulkumar90.github.io/tiny-god/

Or download the folder and open `index.html`. There is nothing to install or build. Progress is saved in your browser.

## Test

```
node test.js
```

## Files

| File | What it holds |
| --- | --- |
| `words.js` | Kanji, words, wishes, laws and characters |
| `extra.js` | Bonus and rare words, from JMdict |
| `sim.js` | The rules, with no drawing |
| `world.js` | Draws the island |
| `ui.js` | Buttons, messages and sound |

## Credits

Art and audio: [Ninja Adventure](https://pixel-boy.itch.io/ninja-adventure-asset-pack) by Pixel-Boy and AAA (CC0). Dictionary data: [JMdict](https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project), EDRDG (CC BY-SA 4.0). Font: M PLUS Rounded 1c (OFL). Details are in [CREDITS.txt](CREDITS.txt).

The Japanese sentences have not been checked by a native speaker. Corrections are welcome.
