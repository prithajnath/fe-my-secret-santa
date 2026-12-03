import { ARTWORK_INK, type Artwork } from "./artwork"

// One built-in illustration. The markup is our own static drawing (artwork.ts), never user input.
export default function ArtworkImage({ artwork, className }: { artwork: Artwork; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label={artwork.label}>
      <g
        stroke={ARTWORK_INK}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
        dangerouslySetInnerHTML={{ __html: artwork.svg }}
      />
    </svg>
  )
}
