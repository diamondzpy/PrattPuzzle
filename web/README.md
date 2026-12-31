# Developing PrattPuzzle

Follow the [local setup](../README.md#run-locally) first. From this directory, run `npm run dev` for Vite and Express, `npm test` for the regression suite and `npm run build` for the production build. Set `NODE_ENV=production` when running `npm start` to serve the built React app from Express.

During development, **Skip level** opens the next board in preview. You can also visit [Level 21](http://localhost:5173/play?preview=21) and change the number in the URL. Skipping and solving in preview leave your campaign save untouched. **Back** returns to your saved board. Only the development API script enables `POST /api/dev/preview`.

## Adding a level

Append a call to `level(expression, target, order, options)` in [server/puzzles.ts](server/puzzles.ts). The order string contains each active symbol once, highest priority first. For example, this board starts at 26 and reaches 40 when blue moves ahead of green.

```ts
level("8*3+2", 40, "*+", { colors: "GB", paint: "GB", fixed: "operators" })
```

- `paint` assigns one color per **occurrence** of a binary operator, from left to right. `colors` orders the colors. B, G and V correspond to blue circles, green triangles and violet diamonds. Color always wins over symbol priority.
- `fixed` freezes the entire color or operator row. Omit it to let both move. `locked` fixes a single operator at its starting index. `limit` bounds the number of operator drags from reset.
- `amp` defines `&` and `diamond` defines `@` (shown as ◇). Variables `a` and `b` are the evaluated left and right values. Definitions use ordinary multiplication, division and remainder before addition and subtraction. Only the built-in arithmetic grammar is accepted, with no recursive definitions.
- For editable definitions, put `?` at each editable operator, supply one initial character per slot in `slots` and give the allowed symbols in `choices`. Operators can be reused. Slots are filled left to right, starting with the ampersand definition.
- `second` takes another expression, target and optional paint string. Both equations use the same controls and must match simultaneously.
- `allowRight` switches the direction of equal-priority operations. `allowTie` joins adjacent priorities in a fixed row. `allowGroup` puts parentheses around one adjacent pair in a flat expression. Postfix `!` binds before binary operations.
- `intro` selects a short milestone animation. After the opening tutorials, each introduction adds an entry to the [hint list](src/components/Introduction.tsx). Leave it unset for smaller variations. Put optional guidance in [Guide.tsx](src/components/Guide.tsx).

Keep the number of keys and slots small. Each movable row contributes a factorial number of permutations and each slot multiplies the total by its number of choices. Test the starting state, solvability, necessity of each control and independence of multiple targets with `npm test`.

## Evaluation and saves

The server enumerates legal positions lazily and passes one batch per level to `engine/build/pratt_eval --batch`. Each tab-separated record contains an expression, priority order, paint, color order, two resolved formulas and a direction. An equals sign ties adjacent priorities. The API caches the evaluated table per level and uses the position as a lookup key. Restart the API after rebuilding the engine.

Results are reduced fractions. Modulus returns the nonnegative remainder for integers with a nonzero divisor. Division by zero, invalid modulus, invalid factorials and out-of-range intermediate arithmetic yield `Undefined`. A player can keep moving keys after an undefined result.

The production game endpoint is `POST /api/play`. Send `{ "history": [] }` to begin. Each entry in `history` is a winning position for the corresponding level. Pass an optional `position` for the current attempt. The server checks every prior win, enforces the level's available states and verifies the drag sequence for move-limited levels. It returns the current level, results and unlocked hints, or a null level after the last win.

The browser stores the history and current attempt under `pratt-campaign-v1`. A damaged save resumes from its valid prefix. The old selector save is untouched. Appending levels preserves earlier progress. Changing earlier levels may invalidate existing solutions. No account or server-side session is required.
