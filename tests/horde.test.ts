// Horde Chess: setup, first-rank double steps, how each side wins, and perft against published
// reference counts.
import { describe, expect, it } from "vitest";
import { chooseBotMove } from "../src/bot";
import { createEngine, type GameState } from "../src/engine";
import { countPieces, hordeChess } from "../src/variant/horde";

const engine = createEngine(hordeChess);
const ids = (s: GameState) => engine.legalMoves(s).map((m) => m.id);

function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
}

describe("setup", () => {
  it("36 white pawns and no white king against the full black army", () => {
    const s = engine.createInitialState();
    expect(countPieces(s, "white")).toBe(36);
    expect(s.board.flat().filter((p) => p?.player === "white" && p.kind !== "pawn")).toHaveLength(0);
    expect(countPieces(s, "black")).toBe(16);
    expect(s.currentPlayer).toBe("white");
  });
});

describe("rules", () => {
  it("first-rank pawns may step two squares", () => {
    const s = engine.fromFen("4k3/8/8/8/8/8/8/P7 w - - 0 1");
    expect(ids(s).sort()).toEqual(["a1a2", "a1a3"]);
    // Not through a piece.
    expect(ids(engine.fromFen("4k3/8/8/8/8/8/p7/P7 w - - 0 1"))).toEqual([]);
  });

  it("White is never in check: it has no king", () => {
    const s = engine.fromFen("4k3/8/8/8/8/8/3q4/P7 w - - 0 1");
    expect(engine.std.isInCheck(s, "white")).toBe(false);
    expect(ids(s)).toContain("a1a3");
  });

  it("Black wins by capturing the last white piece", () => {
    const s = engine.apply(engine.fromFen("4k3/8/8/8/8/8/1q6/P7 b - - 0 1"), "b2a1");
    expect(s.status).toMatchObject({ phase: "won", winner: "black", reason: "horde-destroyed" });
  });

  it("White wins by checkmate", () => {
    // b7 is guarded by c6, b8 by c7, and a7 is Black's own pawn.
    const s = engine.apply(engine.fromFen("k7/p1P5/1PP5/8/8/8/8/8 w - - 0 1"), "b6b7");
    expect(s.status).toMatchObject({ phase: "won", winner: "white", reason: "checkmate" });
  });

  it("a lone white minor piece is not a draw by insufficient material", () => {
    const s = engine.apply(engine.fromFen("4k3/8/8/8/8/8/8/1B6 w - - 0 1"), "b1c2");
    expect(s.status.phase).toBe("playing");
  });

  it("stalemate is a draw", () => {
    // White's only pawn is blocked and White has nothing else: no legal move.
    const s = engine.apply(engine.fromFen("4k3/8/8/8/8/8/p7/P6r b - - 0 1"), "h1h2");
    expect(s.status).toMatchObject({ phase: "draw", reason: "stalemate" });
  });
});

describe("perft (reference counts for horde)", () => {
  it("start position, depths 1 to 4", () => {
    const start = engine.createInitialState();
    expect([1, 2, 3, 4].map((d) => engine.perft(start, d))).toEqual([8, 128, 1274, 23310]);
  }, 120_000);
});

describe("bot", () => {
  it("Black takes the last white piece when it can", () => {
    const s = engine.fromFen("4k3/8/8/8/8/8/1q6/P7 b - - 0 1");
    expect(chooseBotMove(engine, s, "hard", { random: seeded(1), timeLimitMs: 300 })).toBe("b2a1");
  });

  it("White mates when it can", () => {
    // b7 and c8=Q both mate here.
    const s = engine.fromFen("k7/p1P5/1PP5/8/8/8/8/8 w - - 0 1");
    const id = chooseBotMove(engine, s, "hard", { random: seeded(1), timeLimitMs: 300 })!;
    expect(engine.apply(s, id).status).toMatchObject({ phase: "won", winner: "white" });
  });

  it("plays whole bot-vs-bot games with legal, serializable states", () => {
    const random = seeded(11);
    let state: GameState = engine.createInitialState();
    for (let ply = 0; ply < 120 && state.status.phase === "playing"; ply += 1) {
      const id = chooseBotMove(engine, state, ply % 2 ? "easy" : "medium", { random, timeLimitMs: 30 });
      expect(engine.legalMoves(state).map((m) => m.id)).toContain(id);
      state = engine.apply(state, id!);
      expect(JSON.parse(JSON.stringify(state))).toEqual(state);
    }
    expect(state.moveLog.length).toBeGreaterThan(4);
  }, 90_000);
});

describe("captured pieces in the player bars", () => {
  it("shows no lead and no captures at the uneven start", async () => {
    const { materialChange, piecesLost } = await import("../src/captures");
    const s = engine.createInitialState();
    expect(piecesLost(s.board, "white")).toEqual([]);
    expect(piecesLost(s.board, "black")).toEqual([]);
    expect(materialChange(s.board, "white") - materialChange(s.board, "black")).toBe(0);
  });

  it("counts a pawn taken from the horde", async () => {
    const { materialChange, piecesLost } = await import("../src/captures");
    // White pushes into the black pawns; Black takes one.
    let s = engine.apply(engine.createInitialState(), "b5b6");
    s = engine.apply(s, "a7b6");
    expect(piecesLost(s.board, "white")).toEqual(["pawn"]);
    expect(materialChange(s.board, "black") - materialChange(s.board, "white")).toBe(1);
  });
});
