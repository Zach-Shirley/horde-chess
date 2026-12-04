// HORDE CHESS. White has 36 pawns and nothing else; Black has the usual army.
//
// Rules as played on the main chess servers:
// - Start: White pawns fill ranks 1 to 4 plus b5, c5, f5 and g5. Black is set up as usual.
// - White has no king, so White can never be in check. White wins by checkmating Black.
// - Black wins by capturing every White piece (pawns and anything they promoted to).
// - White pawns on the first rank may move two squares, like pawns on the second rank.
// - Stalemate is a draw (either side with no legal move). Repetition and the fifty-move rule also
//   draw. There is no insufficient-material draw: Black can always still capture the last piece.
import { defineVariant, type GameState, type Move, type Player } from "../engine";

export const HORDE_FEN = "rnbqkbnr/pppppppp/8/1PP2PP1/PPPPPPPP/PPPPPPPP/PPPPPPPP/PPPPPPPP w kq - 0 1";

export const countPieces = (state: GameState, player: Player) =>
  state.board.reduce((sum, row) => sum + row.filter((piece) => piece && piece.player === player).length, 0);

export const hordeChess = defineVariant({
  id: "horde-chess",
  name: "Horde Chess",
  tagline: "Foundry Chess",
  summary: "Thirty-six white pawns against a full black army. The horde has no king: Black must wipe it out before it breaks through.",
  rules: [
    {
      title: "The horde",
      text: "White has 36 pawns and no other pieces, filling the first four ranks plus four pawns on the fifth. Black has the normal army."
    },
    {
      title: "How each side wins",
      text: "White wins by checkmating the black king. Black wins by capturing every white piece, including anything a pawn has promoted to (the panel counts those as part of the horde). White has no king, so White is never in check and never castles."
    },
    {
      title: "First-rank pawns",
      text: "White pawns on the first rank may move one or two squares forward, just like pawns on the second rank. Everything else is normal chess: promotion, en passant and castling for Black."
    },
    {
      title: "Draws",
      text: "Stalemate (no legal move for the side to move) is a draw, and so are threefold repetition and the fifty-move rule."
    }
  ],
  credit:
    "Horde chess is a traditional chess variant, made popular on online chess servers, where it is played from this starting position. This app is an independent implementation by Foundry.",

  startFen: HORDE_FEN,

  // First-rank pawns of the horde may step two squares, like second-rank pawns.
  pieceMoves(state, piece, from, std, options) {
    const moves = std.pieceMoves(state, piece, from, options);
    if (piece.kind !== "pawn" || piece.player !== "white" || from.row !== 7 || options.tacticalOnly) return moves;
    const single = moves.find((move) => move.to.col === from.col && move.to.row === 6 && !move.captures.length);
    if (single && !state.board[5][from.col]) {
      const to = { row: 5, col: from.col };
      const double: Move = { ...single, to, id: `${String.fromCharCode(97 + from.col)}1${String.fromCharCode(97 + from.col)}3` };
      moves.push(double);
    }
    return moves;
  },

  outcome(state, context, std) {
    if (countPieces(state, "white") === 0) {
      return { winner: "black", reason: "horde-destroyed", message: "The horde is wiped out. Black wins" };
    }
    const result = std.outcome(state, context);
    // A lone bishop or knight left in the horde can still be captured, so this is never a draw.
    if (result?.reason === "insufficient-material") return null;
    return result;
  },

  // Material and position as usual, plus a push for the horde: White's most advanced pawns are
  // its real threat, and Black should value thinning the horde.
  evaluate(state, me, std) {
    let push = 0;
    state.board.forEach((row, r) =>
      row.forEach((piece) => {
        if (piece && piece.player === "white" && piece.kind === "pawn") push += Math.max(0, 4 - r) * 6;
      })
    );
    const base = std.evaluate(state, me);
    return base + (me === "white" ? push : -push);
  }
});
