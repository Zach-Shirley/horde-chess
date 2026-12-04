// Horde Chess side panel: how much of the horde is left, and how close it is to breaking through.
// Presentation only.
import type { PlayerView } from "../engine";

export function HordePanel({ view }: { view: PlayerView }) {
  let white = 0;
  let pawns = 0;
  let front = 0; // highest rank (1 to 8) reached by a white pawn
  let black = 0;
  view.board.forEach((row, r) =>
    row.forEach((piece) => {
      if (!piece) return;
      if (piece.player === "black") {
        black += 1;
        return;
      }
      white += 1;
      if (piece.kind === "pawn") {
        pawns += 1;
        front = Math.max(front, 8 - r);
      }
    })
  );
  const promoted = white - pawns;
  const strength = Math.round((white / 36) * 100);
  const alert = front >= 7 ? "A pawn is one step from promoting!" : front === 6 ? "The horde is closing in." : null;
  return (
    <div className="horde-panel">
      <div className="horde-row">
        <span>
          <strong>{white}</strong> of 36 in the horde{promoted > 0 ? ` (${promoted} promoted)` : ""}
        </span>
        <span className="horde-black">
          <strong>{black}</strong> black pieces
        </span>
      </div>
      <div className="horde-bar" role="img" aria-label={`Horde strength ${strength}%`}>
        <span style={{ width: `${strength}%` }} />
      </div>
      {alert ? <p className={`horde-alert ${front >= 7 ? "urgent" : ""}`}>{alert}</p> : null}
    </div>
  );
}
