# PrattPuzzle

PrattPuzzle is a puzzle game where you solve arithmetic expressions by changing operator precedence.

## Live demo

The live project demo is available at https://prattpuzzle.onrender.com/

## Overview

- Math expressions are usually evaluated by order of "PEMDAS" or "BEDMAS"
- In PrattPuzzle, you control the order of evaluation
- Drag operators (`+`, `-`, `*`, `/`) to set custom precedence
- Instant result updates as you reorder operators
- A variety of puzzles with unique targets

## Gameplay

1. Open the game and click `Start`
2. Choose a puzzle from the list
3. Drag operator chips to reorder precedence
4. Check the result shown under `Current`
5. Match the `Target` to solve

## Screenshots

![Home](screenshots/home.png)
![Puzzle Select](screenshots/puzzle_select.png)
![Puzzle Screen](screenshots/puzzle.png)

## Install

Prerequisites

- Node.js 20.x starting at 20.19, or 22.12 and newer
- npm
- CMake 3.16+
- C++17 compiler

Run these commands from the repository root.

```bash
cmake -S engine -B engine/build
cmake --build engine/build
cd web
npm install
npm run dev
```

Open `http://localhost:5173`.

## Verification

After building the engine and installing dependencies, run these commands in `web/`.

```bash
npm test
npm run build
```

The tests exercise the C++ executable and start a temporary API server on localhost. The build type-checks both the React app and the API.

## Tech Stack

- React + TypeScript + Vite
- Express API (Node.js)
- C++ Pratt parser/evaluator engine
- `@dnd-kit` drag-and-drop

## Project Structure

```text
engine/        C++ parsing/evaluation engine
web/src/       React frontend
web/server/    API server + puzzle data
web/tests/     Engine and API regression tests
```
