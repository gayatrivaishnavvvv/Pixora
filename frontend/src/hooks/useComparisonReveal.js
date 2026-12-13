import { useCallback, useEffect, useRef, useState } from "react"

export const COMPARISON_REVEAL_DURATION_MS = 1400

export default function useComparisonReveal() {
  const [isRevealing, setIsRevealing] = useState(false)
  const animationFrameRef = useRef(null)
  const timeoutRef = useRef(null)

  const cancelReveal = useCallback(() => {
    if (animationFrameRef.current !== null) {
      window.cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }, [])

  const revealToEnd = useCallback(
    (setComparison) => {
      cancelReveal()
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setIsRevealing(false)
        setComparison(100)
        return
      }

      setIsRevealing(true)
      animationFrameRef.current = window.requestAnimationFrame(() =>
        setComparison(100),
      )
      timeoutRef.current = window.setTimeout(() => {
        animationFrameRef.current = null
        timeoutRef.current = null
        setIsRevealing(false)
      }, COMPARISON_REVEAL_DURATION_MS)
    },
    [cancelReveal],
  )

  const stopReveal = useCallback(() => {
    cancelReveal()
    setIsRevealing(false)
  }, [cancelReveal])

  useEffect(
    () => () => {
      cancelReveal()
    },
    [cancelReveal],
  )

  return { isRevealing, revealToEnd, stopReveal }
}
