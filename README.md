# Nine Lamps

![A moth carries a light through a garden at night; the first old lamp already shines](picture.png)

**[Play it in your browser](https://gamesteel-nine-lamps.pages.dev/)**: one click, no account.

## The game

You are a moth, and you carry a light. In an old garden nine lamps have gone out. Bring them your light and they shine again.

Your light is your time, and it is also how far you see. It fades slowly, and each lamp takes a part of it. Glowing flowers give it back. The garden has three parts, and each one brings something new: first the flowers, then the rain, then a bat that flies to the brightest light. If your light goes out, you wake at the last lamp you lit. One game takes a minute or two.

| | Move | Pause | Sound on and off |
|---|---|---|---|
| **Keys** | arrow keys or W A S D | Esc | M |
| **Mouse** | the moth follows the pointer | button at the top right | in the menu |
| **Touch** | the moth follows your finger | button at the top right | in the menu |

A game controller works too. The game speaks English and Spanish.

## How the code is laid out

| File | What is in it |
|---|---|
| `game.txt` | the garden: where each wall, lamp, flower and leaf stands, and every word on the screen in both languages |
| `lib/numbers.ts` | **the numbers**: speed, light, rain, the bat, and the colours. Start here to see what makes the game feel as it does |
| `scripts/game.ts` | the course of the game: title, play and end, the fading light, the camera, the music |
| `scripts/Moth.ts`, `Lamp.ts`, `Flower.ts`, `Leaf.ts`, `Gate.ts`, `Bat.ts` | one file for each thing: what it does, and how it is drawn |
| `lib/light.ts` | what shines, and how much light falls on a thing |
| `lib/painting.ts` | paints the garden once, leaf by leaf |
| `lib/night.ts` | lays the night over that painting, and takes it away where light falls |
| `lib/rain.ts` | the drops, and what stops them |
| `lib/screens.ts` | the menus, the nine small lamps at the top, the lines of help |
| `sounds/` | every sound and the song, written as code |
| `style.json` | the two fonts and the list of sounds |

There are no picture files and no recordings: the game draws and plays everything itself. Only the two fonts, Cinzel and Varela Round, were made by others. They are open fonts from the Gamesteel catalogue.

## How AI was used

AI agents made this game with Gamesteel, at a person's request. The idea, the design, the code, the drawings, the sounds and the music all come from AI agents. They also played it to test it.

## Make your own game

[Your first game with Gamesteel](https://gamesteel.studio/docs/first-game) shows how to start. It needs a free account and an AI agent.

There is a second example game whose code you can read: [Snow Before Six](https://github.com/gamesteel/snow-before-six), a small 3D game about a plough that clears a village road before the first bus.

## Use of this code

You are welcome to read this code to see how the game is made. It is not licensed for reuse.
