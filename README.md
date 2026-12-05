# Horde Chess

Thirty-six white pawns against a full black army. The horde has no king: Black has to wipe it out before it breaks through.

**Live:** https://horde-chess.vercel.app

**Status:** v1.1 (2026-12-04). The full horde rules (checked against the reference perft counts), a bot for either side, pass-and-play, an offline-installable app and a phone layout.

![A game in progress, with the horde panel](docs/screenshots/game.webp)

**In short:** White is a wall of pawns with no king, so it can never be checked. It wins by checkmate. Black wins by capturing every white piece.

![Home screen](docs/screenshots/home.webp)

<img src="docs/screenshots/phone-game.webp" alt="Phone layout" width="300" />

## How to play

1. **The horde.** White has 36 pawns and nothing else. They fill ranks 1 to 4, plus b5, c5, f5 and g5. Black has the normal army.
2. **How each side wins.** White wins by checkmating the black king. Black wins by capturing every white piece, including anything a pawn has promoted to. White has no king, so White is never in check.
3. **First-rank pawns.** White pawns on the first rank may move one or two squares, just like pawns on the second rank. Everything else is normal chess: promotion, en passant, and castling for Black.
4. **Draws.** Stalemate (no legal move for the side to move), threefold repetition and the fifty-move rule. There is no insufficient-material draw: even a lone white bishop can still be hunted down.

The side panel tracks how much of the horde is left and warns when a pawn is closing in. A pawn that reaches the sixth rank glows as the horde's spearhead. White's player icon is a pawn, because the horde has no king.

Modes: **Play a Bot** (Easy, Medium, Hard, Expert, as either colour) or **Pass & Play** on one device.

## Move list, review and polish (v1.3)

- **Review any move.** Click a move in the list, or use the ← and → keys (each step is one move by one side), to see the board as it stood then. Escape or "Back to the game" returns to the live position. You can't move while looking back.
- **Undo** takes back your last move, and against the bot it takes back the bot's reply too.
- **Rules overlay.** The rules open by themselves on your first visit. After that, press ? or tap Rules.
- **Captured pieces.** Each player bar shows the enemy pieces that are gone, and the lead counted from the starting material. So the Horde's 36-pawn army doesn't show as a head start.
- **Sound and motion.** There are soft clicks for picking up a piece and for undo, and the newest move and freshly captured pieces animate in. All motion respects reduced-motion settings.
- **Final play-test (v1.3, 2026-12-04):** a Claude Haiku tester played the GitHub Pages build. Against Medium as Black, it confirmed there is no lead at the start despite the 36 pawns, the counts after exchanges were correct, and review, undo and phone width all worked. Its finding: the "?" key now also works when it arrives as Shift+/.

## Hints and Expert (v1.4)

- **Hint** (button or H) asks the Hard bot for a move and marks it with a teal ring on the piece and a pulsing target. The status line names the move, and the button counts how many hints you've used.
- **Expert** is a fourth bot level. It thinks about three seconds a move and searches deeper than Hard. The difficulty picker is now a 2×2 grid.
- **Live play-test (v1.4, 2026-12-04):** Claude Haiku testers played the GitHub Pages build against Expert. Hints appeared within about four seconds, every hinted move was accepted, the H key and the disabled state during the bot's turn and review both worked, Expert replied in under three seconds, and the console stayed clean. They found no bugs.

## Run it locally

```powershell
npm install
npm run dev        # http://127.0.0.1:5173
npm test           # engine, perft, bot and Horde rule tests
npm run build      # type-check and build to dist/ (with the offline service worker)
```

Build for a sub-path (what the Foundry Arcade does): `npx vite build --base=/play/horde-chess/`, or set `$env:BASE_PATH="/play/horde-chess/"` before `npm run build`.

## How it works

The game was copied from the Foundry [chess starter](https://github.com/Zach-Shirley/chess-starter) and adds one variant file on top of it: [`src/variant/horde.ts`](src/variant/horde.ts).

- `startFen` sets up the horde. White has no king, so the starter's check rules never apply to White.
- `pieceMoves` adds the two-square step for first-rank white pawns.
- `outcome` declares the win for Black when no white piece is left. It also drops the standard insufficient-material draw.
- `evaluate` adds a bonus for advanced white pawns, so the bot pushes the horde and Black takes the breakthrough seriously.
- **The bot** (`src/bot.ts`) is an iterative-deepening alpha-beta search with quiescence. v1.1 added a transposition table, killer moves, a history score and principal variation search, so it reaches deeper in the same time. In an 8-game match at 0.3 s a move, no game finished within 120 plies. Scored on the position at the cut-off, the v1.1 search was clearly ahead in 5, behind in 1 and level in 2.
- The panel and the glow are in [`src/variant/hordeUi.tsx`](src/variant/hordeUi.tsx) and [`src/theme/variant.css`](src/theme/variant.css).

## Verification

- **Automated (`npm test`, 115 tests):** the starter's perft, rules and bot suites, plus 11 Horde tests:
  - **Perft from the start position:** 8, 128, 1,274, 23,310, the published horde reference counts.
  - **Setup:** 36 white pawns, no white king, a full black army.
  - **Rules:** first-rank double steps work, but not through a piece. White is never in check. Black wins by taking the last white piece, and White wins by checkmate. A lone white minor piece is not a draw. Stalemate is a draw.
  - **Bot:** it takes the last white piece, and it mates when it can. Bot-vs-bot games stay legal and plain JSON.
- **Browser:**
  - The starter's `npm run e2e` played a full UI game against the Hard bot.
  - `node scripts/screenshots.mjs` played games at desktop and phone width with no console errors.
  - A Claude Haiku browser tester played the live site and found no bugs:
    - It verified the starting position: 36 pawns, no white king.
    - It played 22 moves as White and 8 as Black against the Easy bot, through captures, promotion and check.
    - It used a first-rank double step (a1-a3).
    - It watched the horde counter fall from 36 to 23, matching the board.
    - Phone width played fine, and there were no console errors.
    - It did not play a game to its end. The end-of-game rules are covered by the unit tests.
    - From its notes, the rules card now says that promoted pieces count toward the horde and that White never castles.
- **Second play-test (v1.1, 2026-12-04):** a Claude Haiku tester played the live site again: a 19-move game as Black against Hard, a game as White against Medium, Pass & Play and phone width. It found no bugs. Nothing illegal was accepted, en passant worked, and the game survived a reload. From its notes:
  - The "+N" material badge now says what it measures.
  - Dialogs on a phone now scroll inside the screen.
- **Not tested:** real phones and tablets, and installing the app on iOS.

## Known limitations

- No online play yet. The engine is ready for it (see the chess starter's notes).
- The bot is a general chess search with a horde-aware evaluation. It does not know horde opening theory.

## Story

Zach is building a family of chess variants for the Foundry Arcade, one repo per variant, all copied from a shared starter. Horde Chess was built on 2026-12-03, after Amnesia, Atomic and Fog of War Chess.

## AI assistance and Zach's role

Built by Claude (Anthropic) coding agents working in Zach's Foundry workflow. Zach chose the variant and set the requirements: tests, a bot that plays the variant, a rules card, an offline app with a configurable base path, a browser play-test and the publication standard. The agent wrote the rules, tests, evaluation, panel and docs. An AI browser tester played the live build.

## Attribution

- **Horde chess** is a traditional chess variant, made popular on online chess servers, which use this 36-pawn starting position. This app is an independent implementation.
- The chess engine, bot, UI and art come from the Foundry chess starter. The renders are original three.js work. The bot's evaluation tables come from Tomasz Michniewski's "Simplified Evaluation Function" (Chess Programming Wiki).
- Fonts: Inter and Unbounded (SIL Open Font License), bundled via Fontsource.
- Icons: Lucide (ISC License).

## License

None. All rights reserved; source is public to read.
