// Optional UI plug points for the active variant. Rules never live here: only presentation the
// generic board cannot express (a status badge on a piece, a highlighted goal square, an extra
// info panel). Leave a field out to get nothing.
import type { ReactNode } from "react";
import type { GameState, Piece, Player, PlayerView, Square } from "../engine";
import { HordePanel } from "./hordeUi";

export type VariantUi = {
  // A small marker drawn over a piece (e.g. a cooldown number).
  pieceBadge?: (view: PlayerView, piece: Piece, square: Square) => ReactNode;
  // Extra class names for a square (style them in src/theme/variant.css).
  squareClassName?: (view: PlayerView, square: Square, piece: Piece | null) => string;
  // Extra content in the side panel under the turn status (e.g. "needs a queen beside the diplomat").
  panel?: (state: GameState, view: PlayerView, viewer: Player | null) => ReactNode;
};

// Horde Chess: a panel tracking the horde, and its front line marked on the board.
export const VARIANT_UI: VariantUi = {
  panel: (_state, view) => <HordePanel view={view} />,
  squareClassName: (view, square, piece) =>
    piece && piece.player === "white" && piece.kind === "pawn" && square.row <= 2 ? "horde-front" : ""
};
