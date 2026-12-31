# PrattPuzzle

Change the order of arithmetic operations to hit a target. Each solved level leads straight to the next.

[Play the live demo](https://prattpuzzle.onrender.com/)

## Playing

Start at Level 1. Drag a key farther left to give it higher priority. For keyboard play, focus a key, press Space, use the arrow keys, then press Space again. Escape cancels a drag.

The game saves your progress in this browser. **Continue** resumes your current level and arrangement. **Reset** restores just that level. Open **How to play** during a level for its rules.

From Level 9 onward, the lightbulb below **Back** collects hints. A red dot marks a new hint.

| Levels | What changes |
| --- | --- |
| 1–3 | Reorder addition and subtraction |
| 4–8 | Use all four arithmetic operators |
| 9–13 | Work with remainders |
| 14–18 | Apply color priority before symbol priority |
| 19–23 | Reorder colors, then both rows |
| 24–33 | Use custom operators, then combine two definitions |
| 34–38 | Build definitions by placing operators in slots |
| 39–45 | Match two targets with one arrangement |
| 46–52 | Solve variations with locks, move limits, associativity, ties, parentheses and factorials |

## Screenshots

![Home](screenshots/home.png)
![Introducing all four operators](screenshots/puzzle.png)
![Color priority](screenshots/colors.png)
![Custom definitions and two targets](screenshots/definitions.png)

## Run locally

Use Node.js 20.19+ in the 20.x line or 22.12+, npm, CMake 3.16+ and a C++17 compiler with checked arithmetic builtins such as Clang or GCC.

From the repository root, build the engine first.

```bash
cmake -S engine -B engine/build
cmake --build engine/build
cd web
npm ci
npm run dev
```

Open `http://localhost:5173`. Vite proxies requests to the Express API on port 3001.

## Verify

Run these commands from `web/` after rebuilding the C++ engine.

```bash
npm test
npm run build
```

The tests enumerate legal positions, check every level for unintended shortcuts and play through the campaign using the API. The build type-checks the React app and server.

## Project structure

```text
engine/        C++ Pratt parser and exact rational arithmetic
web/server/    Campaign, validation and Express API
web/shared/    Board state and rules shared by the client and server
web/src/       React screens and drag-and-drop controls
web/tests/     Engine, campaign and API regression tests
```

See [the development guide](web/README.md) for the level format, evaluation rules and save model.
