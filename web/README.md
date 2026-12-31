# PrattPuzzle Frontend (React)

## Prerequisites

- Node.js 20.x starting at 20.19, or 22.12 and newer
- Built engine executable at `engine/build/pratt_eval`

Build the engine from the repository root.

```bash
cmake -S engine -B engine/build
cmake --build engine/build
```

## Run

```bash
cd web
npm install
npm run dev
```

- React app: `http://localhost:5173`
- API server: `http://localhost:3001`

## Development notes

- Run `npm test` from `web/` to check the engine and API.
- Run `npm run build` to type-check and build both parts of the web app.
- The API caches successful evaluations in memory by puzzle ID and operator order. Restart the API after rebuilding the C++ engine to clear cached results.

## Screens

- Home
- How to play
- Puzzle selection with 30 puzzles per page and arrow page controls
- Puzzle gameplay with drag/drop precedence and solved modal

Solved puzzle state is stored in browser `localStorage`.
