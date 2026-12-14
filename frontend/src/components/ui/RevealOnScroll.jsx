import { useEffect, useRef, useState } from "react"

export default function RevealOnScroll({
  as: Element = "div",
  children,
  className = "",
  ...props
}) {
  const elementRef = useRef(null)
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof window === "undefined") return true
    return (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    )
  })

  useEffect(() => {
    if (isVisible) return
    const element = elementRef.current
    if (!element) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.unobserve(element)
        }
      },
      { rootMargin: "0px 0px -24px 0px", threshold: 0.1 },
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [isVisible])

  return (
    <Element
      ref={elementRef}
      className={`motion-reveal ${className}`.trim()}
      data-visible={isVisible ? "true" : "false"}
      {...props}
    >
      {children}
    </Element>
  )
}
