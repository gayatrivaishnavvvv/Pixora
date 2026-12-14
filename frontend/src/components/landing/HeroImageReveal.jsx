import { useEffect, useState } from "react"
import originalOne from "../../assets/hero-original-one.webp"
import cutoutOne from "../../assets/hero-cutout-one.webp"
import originalTwo from "../../assets/hero-original-two.webp"
import cutoutTwo from "../../assets/hero-cutout-two.webp"

const examples = [
  { original: originalOne, cutout: cutoutOne },
  { original: originalTwo, cutout: cutoutTwo },
]

export default function HeroImageReveal() {
  const [activeIndex, setActiveIndex] = useState(0)
  const example = examples[activeIndex]

  useEffect(() => {
    for (const { original, cutout } of examples) {
      for (const source of [original, cutout]) {
        const image = new Image()
        image.decoding = "async"
        image.src = source
      }
    }
  }, [])

  function showNextExample() {
    setActiveIndex((index) => (index + 1) % examples.length)
  }

  return (
    <figure className="motion-enter motion-delay-2 overflow-hidden rounded-2xl border border-line bg-surface">
      <div
        role="img"
        aria-label="Pixora background-removal demo. Two original photos wipe into transparent cutouts."
        className="checkerboard relative aspect-video overflow-hidden"
      >
        <img
          src={example.original}
          alt=""
          aria-hidden="true"
          className="hero-original-wipe absolute inset-0 h-full w-full object-contain"
        />
        <img
          src={example.cutout}
          alt=""
          aria-hidden="true"
          className="hero-cutout-wipe absolute inset-0 h-full w-full object-contain"
        />
        <span className="hero-original-label absolute left-3 top-3 rounded-md bg-canvas/90 px-2.5 py-1.5 text-xs text-ink">
          Original
        </span>
        <span className="hero-cutout-label absolute left-3 top-3 rounded-md bg-canvas/90 px-2.5 py-1.5 text-xs text-ink">
          Transparent cutout
        </span>
        <span
          className="hero-wipe-line pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow"
          onAnimationIteration={showNextExample}
          aria-hidden="true"
        />
      </div>
      <figcaption className="sr-only">
        The background is removed from each original photo with a left-to-right
        wipe.
      </figcaption>
    </figure>
  )
}
