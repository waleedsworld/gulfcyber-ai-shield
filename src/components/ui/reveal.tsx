import * as React from "react"
import { cn } from "@/lib/utils"

interface RevealProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Delay in ms before the entrance animation starts once in view */
  delay?: number
  /** Render as a different element while keeping the reveal behaviour */
  as?: React.ElementType
}

/**
 * Lightweight scroll-triggered entrance wrapper.
 * Fades + lifts its children into view the first time they intersect
 * the viewport. Respects prefers-reduced-motion (renders instantly).
 */
const Reveal = React.forwardRef<HTMLDivElement, RevealProps>(
  ({ className, style, delay = 0, as: Tag = "div", children, ...props }, ref) => {
    const innerRef = React.useRef<HTMLDivElement | null>(null)
    const [visible, setVisible] = React.useState(false)

    React.useEffect(() => {
      const node = innerRef.current
      if (!node) return

      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
      if (prefersReduced) {
        setVisible(true)
        return
      }

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setVisible(true)
              observer.disconnect()
            }
          })
        },
        { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
      )
      observer.observe(node)
      return () => observer.disconnect()
    }, [])

    return (
      <Tag
        ref={(n: HTMLDivElement) => {
          innerRef.current = n
          if (typeof ref === "function") ref(n)
          else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = n
        }}
        className={cn(
          "transition-all duration-700 motion-reduce:transition-none",
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8",
          className
        )}
        style={{
          transitionDelay: `${delay}ms`,
          transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
          ...style,
        }}
        {...props}
      >
        {children}
      </Tag>
    )
  }
)
Reveal.displayName = "Reveal"

export { Reveal }
