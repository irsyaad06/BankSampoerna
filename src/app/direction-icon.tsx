export type Direction = "up-right" | "right" | "down" | "left" | "up" | "enter";

/** Vector geometry, not a font glyph: identical on iOS, Android, and desktop. */
export function DirectionIcon({ direction = "up-right", className = "" }: { direction?: Direction; className?: string }) {
  const paths: Record<Direction, string> = {
    "up-right": "M6 18 18 6M6 6h12v12",
    right: "M4 12h16m-6-6 6 6-6 6",
    down: "M12 4v16m-6-6 6 6 6-6",
    left: "M20 12H4m6-6-6 6 6 6",
    up: "M12 20V4m-6 6 6-6 6 6",
    enter: "M20 5v9H4m6-6-6 6 6 6",
  };
  return <svg className={`direction-icon ${className}`.trim()} width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={paths[direction]} /></svg>;
}
